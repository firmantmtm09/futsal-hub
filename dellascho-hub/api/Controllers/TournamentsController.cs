using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TournamentsController : ControllerBase
{
    private readonly AppDbContext _context;

    public TournamentsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Tournament>>> GetAll()
    {
        return await _context.Tournaments
            .OrderByDescending(t => t.Date)
            .ThenByDescending(t => t.Id)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<Tournament>> Create(Tournament tournament)
    {
        _context.Tournaments.Add(tournament);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new { id = tournament.Id }, tournament);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var tournament = await _context.Tournaments.FindAsync(id);
        if (tournament is null) return NotFound();

        _context.Tournaments.Remove(tournament);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}