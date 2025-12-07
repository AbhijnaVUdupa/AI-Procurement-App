using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RfpManagement.Data;
using RfpManagement.Models;
using RfpManagement.Services;
using System.Text.Json;

namespace RfpManagement.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RfpsController : ControllerBase
    {
        private readonly GroqService _groqService;
        private readonly AppDbContext _db;

        public RfpsController(GroqService groqService, AppDbContext db)
        {
            _groqService = groqService;
            _db = db;
        }

        // STEP 1: Parse NL → AI JSON string
        [HttpPost("create-from-nl")]
        public async Task<IActionResult> CreateFromNl([FromBody] JsonElement body)
        {
            try
            {
                if (!body.TryGetProperty("nlText", out var nlProp))
                    return BadRequest(new { error = "nlText is required" });

                string nlText = nlProp.GetString() ?? "";

                // calling AI to return json response
                string aiJson = await _groqService.ParseRfpFromNlAsync(nlText);

                return Ok(new { aiResult = aiJson });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

     //save rfp
        [HttpPost("save")]
        public async Task<IActionResult> SaveRfp([FromBody] JsonElement body)
        {
            try
            {
                // read the aiResult field (string)
                if (!body.TryGetProperty("aiResult", out var aiResultProp))
                    return BadRequest(new { error = "aiResult is required" });

                string aiJson = aiResultProp.GetString() ?? "";
                if (string.IsNullOrWhiteSpace(aiJson))
                    return BadRequest(new { error = "aiResult cannot be empty" });

                // Now convert the AI-generated JSON string → RFP model
                var rfp = JsonSerializer.Deserialize<Rfp>(aiJson, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                if (rfp == null)
                    return BadRequest(new { error = "Invalid RFP JSON" });

                await _db.Rfps.AddAsync(rfp);
                await _db.SaveChangesAsync();

                return Ok(new { rfpId = rfp.Id });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        //get all
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var rfps = await _db.Rfps
                .Select(r => new
                {
                    id = r.Id,
                    title = r.Title,
                    description = r.Description,
                    budget = r.Budget
                    // add other minimal fields if needed
                })
                .ToListAsync();

            return Ok(rfps);
        }

    }


}
