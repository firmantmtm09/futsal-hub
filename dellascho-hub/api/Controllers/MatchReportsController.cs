using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MatchReportsController : ControllerBase
{
    private readonly AppDbContext _context;

    public MatchReportsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MatchReport>>> GetAll([FromQuery] int? tournamentId)
    {
        var query = _context.MatchReports
            .Include(m => m.Stats)
            .AsQueryable();

        if (tournamentId.HasValue)
            query = query.Where(m => m.TournamentId == tournamentId.Value);

        return await query
            .OrderByDescending(m => m.Date)
            .ThenByDescending(m => m.Id)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<MatchReport>> Create(MatchReport report)
    {
        _context.MatchReports.Add(report);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new { id = report.Id }, report);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var report = await _context.MatchReports
            .Include(m => m.Stats)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (report is null) return NotFound();

        _context.MatchReports.Remove(report);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}