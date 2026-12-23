using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using Cinema.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cinema.Api.Controllers;

public record SeatIn(int Row, int Number);

public record BookingIn(int SessionId, string Name, string Email, string Phone, List<SeatIn> Seats);

[ApiController]
[Route("api/bookings")]
public class BookingsController : ControllerBase
{
    private const int MaxSeats = 5;

    private static readonly Expression<Func<Booking, object>> View = x => new
    {
        x.Id,
        x.Code,
        x.Name,
        x.Email,
        x.Phone,
        x.Places,
        x.Total,
        x.CreatedAt,
        x.Cancelled,
        x.SessionId,
        EventId = x.Session.EventId,
        Event = x.Session.Event.Title,
        StartsAt = x.Session.StartsAt,
        Hall = x.Session.Hall.Name,
        Address = x.Session.Hall.Address
    };

    private readonly AppDb db;

    public BookingsController(AppDb db)
    {
        this.db = db;
    }

    [HttpPost]
    public async Task<IActionResult> Create(BookingIn d)
    {
        if (d.Seats == null || d.Seats.Count == 0) return BadRequest(new { error = "Выберите хотя бы одно место" });
        if (d.Seats.Count > MaxSeats) return BadRequest(new { error = "В одной брони не больше " + MaxSeats + " мест" });
        if (string.IsNullOrWhiteSpace(d.Name)) return BadRequest(new { error = "Укажите имя" });
        if (string.IsNullOrWhiteSpace(d.Email) || !new EmailAddressAttribute().IsValid(d.Email))
            return BadRequest(new { error = "Укажите корректный email" });
        var digits = (d.Phone ?? "").Count(char.IsDigit);
        if (digits < 10 || digits > 15) return BadRequest(new { error = "Укажите корректный номер телефона" });

        var s = await db.Sessions.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == d.SessionId);
        if (s == null) return NotFound(new { error = "Сеанс не найден" });
        if (s.StartsAt < DateTime.Now) return BadRequest(new { error = "Сеанс уже начался" });

        foreach (var seat in d.Seats)
        {
            if (seat.Row < 1 || seat.Row > s.Hall.Rows || seat.Number < 1 || seat.Number > s.Hall.SeatsInRow)
                return BadRequest(new { error = "Такого места нет в зале" });
        }
        if (d.Seats.Select(x => x.Row * 1000 + x.Number).Distinct().Count() != d.Seats.Count)
            return BadRequest(new { error = "Места повторяются" });

        var seats = d.Seats.OrderBy(x => x.Row).ThenBy(x => x.Number).ToList();

        var b = new Booking
        {
            Code = Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper(),
            SessionId = s.Id,
            Name = d.Name.Trim(),
            Email = d.Email.Trim(),
            Phone = d.Phone.Trim(),
            Places = string.Join("; ", seats.Select(x => "ряд " + x.Row + ", место " + x.Number)),
            Total = s.Price * seats.Count,
            CreatedAt = DateTime.Now
        };
        foreach (var seat in seats)
        {
            b.Seats.Add(new BookingSeat { SessionId = s.Id, Row = seat.Row, Number = seat.Number });
        }

        db.Bookings.Add(b);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { error = "Место занято. Выберите другие места" });
        }

        var view = await db.Bookings.Where(x => x.Id == b.Id).Select(View).FirstAsync();
        return CreatedAtAction(nameof(Get), new { code = b.Code }, view);
    }

    [HttpGet("{code}")]
    public async Task<IActionResult> Get(string code)
    {
        var b = await db.Bookings.Where(x => x.Code == code.ToUpper()).Select(View).FirstOrDefaultAsync();
        if (b == null) return NotFound(new { error = "Бронь не найдена" });
        return Ok(b);
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> List(int? eventId, int? sessionId, DateTime? date)
    {
        var q = db.Bookings.AsQueryable();

        if (eventId != null) q = q.Where(x => x.Session.EventId == eventId);
        if (sessionId != null) q = q.Where(x => x.SessionId == sessionId);
        if (date != null)
        {
            var from = date.Value.Date;
            var to = from.AddDays(1);
            q = q.Where(x => x.Session.StartsAt >= from && x.Session.StartsAt < to);
        }

        var list = await q.OrderByDescending(x => x.CreatedAt).Select(View).ToListAsync();
        return Ok(list);
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var b = await db.Bookings.Include(x => x.Seats).FirstOrDefaultAsync(x => x.Id == id);
        if (b == null) return NotFound(new { error = "Бронь не найдена" });
        if (b.Cancelled) return NoContent();

        db.BookingSeats.RemoveRange(b.Seats);
        b.Cancelled = true;
        await db.SaveChangesAsync();
        return NoContent();
    }
}
