using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RfpManagement.Data;
using RfpManagement.Models;

namespace RfpManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VendorsController : ControllerBase
{
    private readonly AppDbContext _db;
    public VendorsController(AppDbContext db) { _db = db; }

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _db.Vendors.ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Vendor v)
    {
        await _db.Vendors.AddAsync(v);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = v.Id }, v);
    }
}
