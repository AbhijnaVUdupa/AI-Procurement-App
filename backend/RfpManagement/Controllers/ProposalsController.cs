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
    public async Task<IActionResult> SendRfp([FromBody] JsonElement body)
    {
        if (!body.TryGetProperty("rfpId", out var rfpIdElement) ||
            !body.TryGetProperty("vendorIds", out var vendorIdsElement))
        {
            return BadRequest(new { error = "RFP ID and vendor IDs are required." });
        }

        int rfpId = rfpIdElement.GetInt32();

        var vendorIds = vendorIdsElement
            .EnumerateArray()
            .Select(v => v.GetInt32())
            .Distinct()
            .ToList();

        if (vendorIds.Count == 0)
            return BadRequest(new { error = "Select at least one vendor." });

        var rfpExists = await _db.Rfps.AnyAsync(r => r.Id == rfpId);

        if (!rfpExists)
            return NotFound(new { error = "RFP not found." });

        var existingVendorIds = await _db.RfpVendors
            .Where(rv => rv.RfpId == rfpId)
            .Select(rv => rv.VendorId)
            .ToListAsync();

        var validVendorIds = await _db.Vendors
            .Where(v => vendorIds.Contains(v.Id))
            .Select(v => v.Id)
            .ToListAsync();

        if (validVendorIds.Count != vendorIds.Count)
            return BadRequest(new { error = "One or more vendors were not found." });

        var newInvitations = validVendorIds
            .Except(existingVendorIds)
            .Select(vendorId => new RfpVendor
            {
                RfpId = rfpId,
                VendorId = vendorId
            })
            .ToList();

        if (newInvitations.Count > 0)
        {
            _db.RfpVendors.AddRange(newInvitations);
            await _db.SaveChangesAsync();
        }

        return Ok(new
        {
            success = true,
            rfpId,
            totalSelected = validVendorIds.Count,
            newlyInvited = newInvitations.Count,
            alreadyInvited = validVendorIds.Count - newInvitations.Count
        });
    }



    [HttpGet("invited-vendors/{rfpId}")]
    public async Task<IActionResult> GetInvitedVendors(int rfpId)
    {
        var vendors = await _db.RfpVendors
            .Where(rv => rv.RfpId == rfpId)
            .Select(rv => new
            {
                id = rv.Vendor.Id,
                vendorName = rv.Vendor.VendorName,
                email = rv.Vendor.Email
            })
            .ToListAsync();

        return Ok(vendors);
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
        if (!body.TryGetProperty("rfpId", out var rfpIdProp))
            return BadRequest(new { error = "rfpId is required" });

        int rfpId = rfpIdProp.GetInt32();

        var rfp = await _db.Rfps
            .Include(r => r.Items)
            .FirstOrDefaultAsync(r => r.Id == rfpId);

        if (rfp == null)
            return NotFound(new { error = "RFP not found" });

        // Get all vendors invited to this RFP
        var invitedVendors = await _db.RfpVendors
            .Where(rv => rv.RfpId == rfpId)
            .Select(rv => rv.Vendor)
            .ToListAsync();

        if (invitedVendors.Count == 0)
            return BadRequest(new { error = "No vendors invited to this RFP." });

        // Find vendors who already have proposals
        var existingVendorIds = await _db.Proposals
            .Where(p => p.RfpId == rfpId)
            .Select(p => p.VendorId)
            .ToListAsync();

        var generatedCount = 0;
        var skippedCount = 0;
        var errors = new List<string>();

        string itemsBlock = string.Join("\n", rfp.Items.Select(i =>
            $"- Name: {i.ItemName}\n  Specs: {i.Specs}\n  Quantity: {i.Quantity}"
        ));

        // Generate proposal for every invited vendor
        foreach (var vendor in invitedVendors)
        {
            if (existingVendorIds.Contains(vendor.Id))
            {
                skippedCount++;
                continue;
            }

            try
            {
                string prompt = $@"
You are an AI that MUST return strict JSON only.

Generate a realistic vendor proposal for this RFP.
Use meaningful item names and realistic prices.
Make the proposal commercially distinct for this vendor.
Ensure totalPrice equals the sum of item prices.

Return JSON in this format:

{{
  ""totalPrice"": number,
  ""paymentTerms"": ""string"",
  ""warranty"": ""string"",
  ""items"": [
    {{ ""name"": ""string"", ""price"": number }}
  ]
}}

Rules:
- Return JSON only.
- Do not include markdown or commentary.
- Do not leave fields empty.
- Include EACH RFP item.
- Every item price must be greater than zero.
- totalPrice must equal the sum of item prices.

RFP Title: {rfp.Title}
Description: {rfp.Description}
Budget: {rfp.Budget}

Items:
{itemsBlock}

Vendor: {vendor.VendorName}

Return ONLY JSON.";

                string aiJson = await _ai.ParseProposalFromTextAsync(prompt);
                aiJson = aiJson.Trim()
                    .Replace("```json", "")
                    .Replace("```", "")
                    .Trim();

                var parsed = JsonSerializer.Deserialize<ParsedProposalDto>(aiJson);

                if (parsed?.Items == null ||
                    parsed.Items.Count == 0 ||
                    parsed.Items.Any(i =>
                        string.IsNullOrWhiteSpace(i.Name) || i.Price <= 0))
                {
                    errors.Add($"{vendor.VendorName}: Invalid AI proposal.");
                    continue;
                }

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

                generatedCount++;
            }
            catch (Exception ex)
            {
                errors.Add($"{vendor.VendorName}: {ex.Message}");
            }
        }

        // Fetch all proposals for this RFP
        var allProposals = await _db.Proposals
            .Where(p => p.RfpId == rfpId)
            .Select(p => new
            {
                id = p.Id,
                vendorId = p.VendorId,
                vendorName = p.Vendor.VendorName,
                totalPrice = p.TotalPrice,
                paymentTerms = p.PaymentTerms,
                warranty = p.Warranty,
                items = p.Items.Select(i => new
                {
                    itemName = i.ItemName,
                    price = i.Price
                }).ToList()
            })
            .ToListAsync();

        return Ok(new
        {
            rfpId,
            totalInvited = invitedVendors.Count,
            generatedCount,
            skippedCount,
            errors,
            proposals = allProposals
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

        // Return previously saved comparison if available
        if (!string.IsNullOrWhiteSpace(rfp.AiComparisonResult))
        {
            try
            {
                using var savedDocument = JsonDocument.Parse(rfp.AiComparisonResult);
                return Ok(savedDocument.RootElement.Clone());
            }
            catch (JsonException)
            {
                // Generate a fresh comparison if saved JSON is invalid
            }
        }

        var proposals = await _db.Proposals
            .Include(p => p.Vendor)
            .Include(p => p.Items)
            .Where(p => p.RfpId == rfpId)
            .Where(p => p.TotalPrice > 0 &&
                        p.Items.Count > 0 &&
                        p.Items.All(i =>
                            !string.IsNullOrWhiteSpace(i.ItemName) &&
                            i.Price > 0))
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

        string aiResult = await _ai.CompareProposalsAsync(
            proposalDtos, rfpItemsDto);

        string clean = aiResult
            .Replace("```json", "")
            .Replace("```", "")
            .Trim();

        try
        {
            using var document = JsonDocument.Parse(clean);
            var result = document.RootElement.Clone();

            // Extract and validate the recommended vendor
            if (result.TryGetProperty("recommendedVendor", out var vendorElement))
            {
                string? recommendedVendor = vendorElement.GetString();

                rfp.BestVendorName = proposals
                    .Select(p => p.Vendor?.VendorName)
                    .FirstOrDefault(name =>
                        !string.IsNullOrWhiteSpace(name) &&
                        string.Equals(
                            name,
                            recommendedVendor,
                            StringComparison.OrdinalIgnoreCase));
            }

            // Save the complete AI comparison
            rfp.AiComparisonResult = clean;

            await _db.SaveChangesAsync();

            return Ok(result);
        }
        catch (JsonException)
        {
            return Ok(new { text = clean });
        }
    }


    [HttpGet("history")]
    public async Task<IActionResult> GetHistory()
    {
        var history = await _db.Rfps
            .Where(r => r.IsVisibleInHistory)
            .OrderByDescending(r => r.CreatedAt)
            .ThenByDescending(r => r.Id)
            .Select(r => new
            {
                id = r.Id,
                title = r.Title,
                requestedDate = r.CreatedAt,
                vendorsInvited = _db.RfpVendors
                    .Count(rv => rv.RfpId == r.Id),
                bestVendor = r.BestVendorName
            })
            .ToListAsync();

        return Ok(history);
    }

}
