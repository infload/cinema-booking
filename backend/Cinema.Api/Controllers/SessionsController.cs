using Cinema.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cinema.Api.Controllers;

public record SessionIn(int EventId, int HallId, DateTime StartsAt, int Price);

[ApiController]
public class SessionsController : ControllerBase
{
    private readonly AppDb db;

    public SessionsController(AppDb db)
    {
        this.db = db;
    }

    [HttpGet("api/sessions/{id:int}/seats")]
    public async Task<IActionResult> Seats(int id)
    {
        var s = await db.Sessions
            .Include(x => x.Hall)
            .Include(x => x.Event)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (s == null) return NotFound(new { error = "Сеанс не найден" });

        var taken = await db.BookingSeats
            .Where(x => x.SessionId == id)
            .Select(x => new { x.Row, x.Number })
            .ToListAsync();

        return Ok(new
        {
            s.Id,
            s.EventId,
            s.StartsAt,
            s.Price,
            Event = s.Event.Title,
            Hall = s.Hall.Name,
            s.Hall.Address,
            s.Hall.Rows,
            s.Hall.SeatsInRow,
            Taken = taken
        });
    }

    [Authorize]
    [HttpGet("api/halls")]
    public async Task<IActionResult> Halls()
    {
        return Ok(await db.Halls.OrderBy(x => x.Id).ToListAsync());
    }

    [Authorize]
    [HttpPost("api/sessions")]
    public async Task<IActionResult> Create(SessionIn d)
    {
        var error = await Check(d);
        if (error != null) return BadRequest(new { error });

        var s = new Session { EventId = d.EventId, HallId = d.HallId, StartsAt = d.StartsAt, Price = d.Price };
        db.Sessions.Add(s);
        await db.SaveChangesAsync();
        return Created("api/sessions/" + s.Id, new { s.Id });
    }

    [Authorize]
    [HttpPut("api/sessions/{id:int}")]
    public async Task<IActionResult> Update(int id, SessionIn d)
    {
        var error = await Check(d);
        if (error != null) return BadRequest(new { error });

        var s = await db.Sessions.FindAsync(id);
        if (s == null) return NotFound(new { error = "Сеанс не найден" });

        var hasBookings = await db.BookingSeats.AnyAsync(x => x.SessionId == id);
        if (hasBookings && s.HallId != d.HallId)
        {
            return Conflict(new { error = "Нельзя менять зал: на сеанс уже есть бронирования" });
        }

        s.EventId = d.EventId;
        s.HallId = d.HallId;
        s.StartsAt = d.StartsAt;
        s.Price = d.Price;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("api/sessions/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var s = await db.Sessions.FindAsync(id);
        if (s == null) return NotFound(new { error = "Сеанс не найден" });

        db.Sessions.Remove(s);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<string> Check(SessionIn d)
    {
        if (d.Price < 0) return "Цена не может быть отрицательной";
        if (!await db.Events.AnyAsync(x => x.Id == d.EventId)) return "Мероприятие не найдено";
        if (!await db.Halls.AnyAsync(x => x.Id == d.HallId)) return "Зал не найден";
        return null;
    }
}
