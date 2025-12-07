using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RfpManagement.Data;
using RfpManagement.Models;
using RfpManagement.Services;
using System.Text.Json;

namespace RfpManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProposalsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly GroqService _ai;

    public ProposalsController(AppDbContext db, GroqService ai)
    {
        _db = db;
        _ai = ai;
    }

    // ------------------ Send RFP to multiple vendors ------------------
    [HttpPost("send-rfp")]
    public async Task<IActionResult> SendRfp([FromBody] JsonElement body, [FromServices] EmailService emailService)
    {
        // Validate RFP ID
        if (!body.TryGetProperty("rfpId", out var rfpIdProp))
            return BadRequest(new { error = "rfpId is required" });

        int rfpId = rfpIdProp.GetInt32();

        // Validate vendor IDs
        if (!body.TryGetProperty("vendorIds", out var vendorIdsProp))
            return BadRequest(new { error = "vendorIds is required" });

        var vendorIds = vendorIdsProp.EnumerateArray().Select(v => v.GetInt32()).ToList();
        if (vendorIds.Count == 0)
            return BadRequest(new { error = "At least one vendor must be selected" });

        // Load RFP
        var rfp = await _db.Rfps.FindAsync(rfpId);
        if (rfp == null)
            return NotFound(new { error = "RFP not found" });

        // Load vendors
        var vendors = await _db.Vendors
            .Where(v => vendorIds.Contains(v.Id))
            .ToListAsync();

        if (vendors.Count == 0)
            return BadRequest(new { error = "No valid vendors found" });

        //string subject = $"New RFP: {rfp.Title}";
        string subject = $"RFP #{rfp.Id}: {rfp.Title}";
        string html = $"<h2>{rfp.Title}</h2><p>{rfp.Description}</p>";

        int sentCount = 0;

        foreach (var vendor in vendors)
        {
            if (string.IsNullOrWhiteSpace(vendor.Email))
            {
                // Skip vendors without email and log
                Console.WriteLine($"Skipping Vendor Id {vendor.Id}, Name: {vendor.VendorName} — Email is null or empty");
                continue;
            }

            try
            {
                await emailService.SendRfpEmailAsync(vendor.Email, subject, html);
                sentCount++;
            }
            catch (Exception ex)
            {
                // Log the failure but don't crash
                Console.WriteLine($"Failed to send email to {vendor.Email}: {ex.Message}");
            }
        }

        return Ok(new
        {
            success = true,
            totalVendors = vendors.Count,
            emailsSent = sentCount
        });
    }

    // ------------------ Simulate vendor proposal ------------------
    //[HttpPost("simulate")]
    //public async Task<IActionResult> Simulate([FromBody] JsonElement body)
    //{
    //    if (!body.TryGetProperty("rfpId", out var rfpIdProp) ||
    //        !body.TryGetProperty("vendorId", out var vendorIdProp) ||
    //        !body.TryGetProperty("rawText", out var rawTextProp))
    //        return BadRequest("rfpId, vendorId, rawText required");

    //    int rfpId = rfpIdProp.GetInt32();
    //    int vendorId = vendorIdProp.GetInt32();
    //    string rawText = rawTextProp.GetString() ?? "";

    //    // Parse proposal using AI
    //    var aiJson = await _ai.ParseProposalFromTextAsync(rawText);

    //    // Store proposal
    //    var proposal = new Proposal
    //    {
    //        RfpId = rfpId,
    //        VendorId = vendorId,
    //        TotalPrice = 0,
    //        PaymentTerms = "N/A",
    //        Warranty = "N/A",
    //        Items = new List<ProposalItem>(),
    //        Attachments = new List<Attachment>()
    //    };

    //    await _db.Proposals.AddAsync(proposal);
    //    await _db.SaveChangesAsync();

    //    return Ok(new { storedProposalId = proposal.Id, aiRaw = aiJson });
    //}




    [HttpPost("simulate-ai")]
    public async Task<IActionResult> SimulateAi([FromBody] JsonElement body)
    {
        if (!body.TryGetProperty("rfpId", out var rfpIdProp) ||
            !body.TryGetProperty("vendorId", out var vendorIdProp))
            return BadRequest(new { error = "rfpId and vendorId are required" });

        int rfpId = rfpIdProp.GetInt32();
        int vendorId = vendorIdProp.GetInt32();

        var rfp = await _db.Rfps
            .Include(r => r.Items)
            .FirstOrDefaultAsync(r => r.Id == rfpId);

        if (rfp == null)
            return NotFound(new { error = "RFP not found" });

        var vendor = await _db.Vendors.FindAsync(vendorId);
        if (vendor == null)
            return NotFound(new { error = "Vendor not found" });

        // ------------------ BUILD ITEM DESCRIPTION ------------------
        string itemsBlock = string.Join("\n", rfp.Items.Select(i =>
            $"- Name: {i.ItemName}\n  Specs: {i.Specs}\n  Quantity: {i.Quantity}"
        ));

        // ------------------ STRONG JSON-ONLY PROMPT ------------------
        string prompt = $@"
                You are an AI that MUST return strict JSON only.

                Generate a vendor proposal for this RFP.
                Use meaningful item names, realistic prices, and ensure totalPrice equals the sum of item prices.

                Return JSON EXACTLY in this format:

                {{
                  ""totalPrice"": number,
                  ""paymentTerms"": ""string"",
                  ""warranty"": ""string"",
                  ""items"": [
                    {{ ""name"": ""string"", ""price"": number }}
                  ]
                }}

                Rules:
                - DO NOT include markdown.
                - DO NOT include ```json.
                - DO NOT include commentary.
                - DO NOT leave fields empty.
                - Use EACH RFP item to generate a corresponding priced item.
                - Price must be > 0.
                - totalPrice must be the sum of all item prices.

                RFP Title: {rfp.Title}
                Description: {rfp.Description}
                Budget: {rfp.Budget}

                Items:
                {itemsBlock}

                Vendor: {vendor.VendorName}

                Return ONLY the JSON. Nothing else.
                ";

        // ------------------ AI CALL ------------------
        string aiJson = await _ai.ParseProposalFromTextAsync(prompt);
        aiJson = aiJson.Trim();

        // Remove accidental code fences
        if (aiJson.StartsWith("```"))
        {
            aiJson = aiJson.Replace("```json", "")
                           .Replace("```", "")
                           .Trim();
        }

        // ------------------ JSON PARSE ------------------
        ParsedProposalDto parsed;
        try
        {
            parsed = JsonSerializer.Deserialize<ParsedProposalDto>(aiJson)!;
        }
        catch (Exception ex)
        {
            return BadRequest(new
            {
                error = "AI returned invalid JSON",
                aiJson,
                exception = ex.Message
            });
        }

        // ------------------ FALLBACK VALIDATION ------------------
        if (parsed.Items == null || parsed.Items.Count == 0)
            return BadRequest(new { error = "AI returned empty items", aiJson });

        if (parsed.Items.Any(i => string.IsNullOrWhiteSpace(i.Name)))
            return BadRequest(new { error = "AI returned empty item names", aiJson });

        if (parsed.Items.Any(i => i.Price <= 0))
            return BadRequest(new { error = "AI returned invalid item prices", aiJson });

        // ------------------ SAVE TO DATABASE ------------------
        var proposal = new Proposal
        {
            RfpId = rfp.Id,
            VendorId = vendor.Id,
            TotalPrice = parsed.TotalPrice,
            PaymentTerms = parsed.PaymentTerms,
            Warranty = parsed.Warranty,
            Items = parsed.Items.Select(i => new ProposalItem
            {
                ItemName = i.Name,
                Price = i.Price
            }).ToList()
        };

        _db.Proposals.Add(proposal);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            storedProposalId = proposal.Id,
            parsed
        });
    }

    // ------------------ Get proposals by RFP ------------------

    [HttpGet("by-rfp/{rfpId}")]
    public async Task<IActionResult> GetByRfp(int rfpId)
    {
        var proposals = await _db.Proposals
            .Where(p => p.RfpId == rfpId)
            .Select(p => new
            {
                id = p.Id,
                vendorId = p.VendorId,
                vendorName = p.Vendor.VendorName,
                totalPrice = p.TotalPrice,
                warranty = p.Warranty,
                paymentTerms = p.PaymentTerms,
                items = p.Items.Select(i => new { i.ItemName, i.Price }).ToList()
            })
            .ToListAsync();

        return Ok(proposals);
    }

    // ------------------ Compare proposals ------------------

    // ------------------ Compare proposals ------------------
    [HttpGet("compare/{rfpId}")]
    public async Task<IActionResult> Compare(int rfpId)
    {
        var rfp = await _db.Rfps
            .Include(r => r.Items)
            .FirstOrDefaultAsync(r => r.Id == rfpId);

        if (rfp == null)
            return NotFound(new { error = "RFP not found" });

        var proposals = await _db.Proposals
            .Include(p => p.Vendor)
            .Include(p => p.Items)
            .Where(p => p.RfpId == rfpId)
            .Where(p => p.TotalPrice > 0 &&
                        p.Items.Count > 0 &&
                        p.Items.All(i => !string.IsNullOrWhiteSpace(i.ItemName) && i.Price > 0))
            .ToListAsync();

        if (proposals.Count == 0)
            return NotFound(new { error = "No valid proposals available for comparison" });

        var proposalDtos = proposals.Select(p => new CompareProposalDto
        {
            ProposalId = p.Id,
            VendorName = p.Vendor?.VendorName ?? "Unknown",
            TotalPrice = p.TotalPrice,
            Items = p.Items.Select(i => new CompareProposalItemDto
            {
                ItemName = i.ItemName,
                Price = i.Price
            }).ToList()
        }).ToList();

        var rfpItemsDto = rfp.Items.Select(i => new CompareProposalItemDto
        {
            ItemName = i.ItemName,
            Price = 0
        }).ToList();

        string aiResult = await _ai.CompareProposalsAsync(proposalDtos, rfpItemsDto);

        // ---------------- CLEAN AI RESULT ----------------
        string clean = aiResult
            .Replace("```json", "")
            .Replace("```", "")
            .Trim();

        try
        {
            // parse as JSON
            var parsed = JsonSerializer.Deserialize<object>(clean);
            return Ok(parsed);
        }
        catch
        {
            // fallback plain text
            return Ok(new { text = clean });
        }
    }

}
