namespace Cinema.Api.Data;

public class Hall
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Address { get; set; }
    public int Rows { get; set; }
    public int SeatsInRow { get; set; }
}

public class Event
{
    public int Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public string Genre { get; set; }
    public int Duration { get; set; }
    public int AgeRating { get; set; }
    public string Color { get; set; }
    public List<Session> Sessions { get; set; } = new();
}

public class Session
{
    public int Id { get; set; }
    public int EventId { get; set; }
    public Event Event { get; set; }
    public int HallId { get; set; }
    public Hall Hall { get; set; }
    public DateTime StartsAt { get; set; }
    public int Price { get; set; }
}

public class Booking
{
    public int Id { get; set; }
    public string Code { get; set; }
    public int SessionId { get; set; }
    public Session Session { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
    public string Places { get; set; }
    public int Total { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool Cancelled { get; set; }
    public List<BookingSeat> Seats { get; set; } = new();
}

public class BookingSeat
{
    public int Id { get; set; }
    public int BookingId { get; set; }
    public Booking Booking { get; set; }
    public int SessionId { get; set; }
    public int Row { get; set; }
    public int Number { get; set; }
}

public class AdminUser
{
    public int Id { get; set; }
    public string Login { get; set; }
    public string PasswordHash { get; set; }
}
