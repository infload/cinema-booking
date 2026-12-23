using Microsoft.EntityFrameworkCore;

namespace Cinema.Api.Data;

public class AppDb : DbContext
{
    public AppDb(DbContextOptions<AppDb> options) : base(options)
    {
    }

    public DbSet<Hall> Halls { get; set; }
    public DbSet<Event> Events { get; set; }
    public DbSet<Session> Sessions { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<BookingSeat> BookingSeats { get; set; }
    public DbSet<AdminUser> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<BookingSeat>().HasIndex(x => new { x.SessionId, x.Row, x.Number }).IsUnique();
        b.Entity<Booking>().HasIndex(x => x.Code).IsUnique();
        b.Entity<AdminUser>().HasIndex(x => x.Login).IsUnique();
        b.Entity<Session>().HasIndex(x => x.StartsAt);
        b.Entity<Event>().HasIndex(x => x.Genre);
    }
}
