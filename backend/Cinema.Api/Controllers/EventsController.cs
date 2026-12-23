using Cinema.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cinema.Api.Controllers;

public record EventIn(string Title, string Description, string Genre, int Duration, int AgeRating, string Color);

[ApiController]
[Route("api/events")]
public class EventsController : ControllerBase
{
    private readonly AppDb db;

    public EventsController(AppDb db)
    {
        this.db = db;
    }

    [HttpGet]
    public async Task<IActionResult> List(DateTime? date, string genre, int? age, int page = 1, int pageSize = 8)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 50) pageSize = 8;

        var q = db.Events.AsQueryable();

        if (date != null)
        {
            var from = date.Value.Date;
            var to = from.AddDays(1);
            q = q.Where(x => x.Sessions.Any(s => s.StartsAt >= from && s.StartsAt < to));
        }
        if (!string.IsNullOrEmpty(genre))
        {
            q = q.Where(x => x.Genre == genre);
        }
        if (age != null)
        {
            q = q.Where(x => x.AgeRating <= age);
        }

        var now = DateTime.Now;
        if (date == null)
        {
            q = q.Where(x => x.Sessions.Any(s => s.StartsAt > now));
        }
        var total = await q.CountAsync();
        var items = await q
            .OrderBy(x => x.Title)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new
            {
                x.Id,
                x.Title,
                x.Genre,
                x.Duration,
                x.AgeRating,
                x.Color,
                Times = x.Sessions.Where(s => s.StartsAt > now).OrderBy(s => s.StartsAt)
                    .Take(3).Select(s => s.StartsAt).ToList()
            })
            .ToListAsync();

        return Ok(new { total, items });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id, bool all = false)
    {
        var now = DateTime.Now;
        var e = await db.Events
            .Where(x => x.Id == id)
            .Select(x => new
            {
                x.Id,
                x.Title,
                x.Description,
                x.Genre,
                x.Duration,
                x.AgeRating,
                x.Color,
                Sessions = x.Sessions
                    .Where(s => all || s.StartsAt > now)
                    .OrderBy(s => s.StartsAt)
                    .Select(s => new { s.Id, s.StartsAt, s.Price, s.HallId, Hall = s.Hall.Name, s.Hall.Address })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (e == null) return NotFound(new { error = "Мероприятие не найдено" });
        return Ok(e);
    }

    [HttpGet("/api/genres")]
    public async Task<IActionResult> Genres()
    {
        var list = await db.Events.Select(x => x.Genre).Distinct().OrderBy(x => x).ToListAsync();
        return Ok(list);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create(EventIn d)
    {
        var error = Check(d);
        if (error != null) return BadRequest(new { error });

        var e = new Event();
        Fill(e, d);
        db.Events.Add(e);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = e.Id }, new { e.Id });
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, EventIn d)
    {
        var error = Check(d);
        if (error != null) return BadRequest(new { error });

        var e = await db.Events.FindAsync(id);
        if (e == null) return NotFound(new { error = "Мероприятие не найдено" });

        Fill(e, d);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var e = await db.Events.FindAsync(id);
        if (e == null) return NotFound(new { error = "Мероприятие не найдено" });

        db.Events.Remove(e);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static string Check(EventIn d)
    {
        if (string.IsNullOrWhiteSpace(d.Title)) return "Укажите название";
        if (string.IsNullOrWhiteSpace(d.Genre)) return "Укажите жанр";
        if (d.Duration <= 0 || d.Duration > 600) return "Продолжительность должна быть от 1 до 600 минут";
        if (d.AgeRating < 0 || d.AgeRating > 21) return "Возрастной рейтинг указан неверно";
        return null;
    }

    private static void Fill(Event e, EventIn d)
    {
        e.Title = d.Title.Trim();
        e.Description = d.Description ?? "";
        e.Genre = d.Genre.Trim();
        e.Duration = d.Duration;
        e.AgeRating = d.AgeRating;
        e.Color = string.IsNullOrWhiteSpace(d.Color) ? "#ffd23f" : d.Color;
    }
}
