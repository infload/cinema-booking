using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Cinema.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace Cinema.Api.Controllers;

public record LoginIn(string Login, string Password);

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDb db;
    private readonly IConfiguration cfg;

    public AuthController(AppDb db, IConfiguration cfg)
    {
        this.db = db;
        this.cfg = cfg;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginIn d)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => x.Login == d.Login);
        if (user == null || !BCrypt.Net.BCrypt.Verify(d.Password, user.PasswordHash))
        {
            return Unauthorized(new { error = "Неверный логин или пароль" });
        }

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(cfg["Jwt:Key"]));
        var token = new JwtSecurityToken(
            claims: new[] { new Claim(ClaimTypes.Name, user.Login) },
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return Ok(new { token = new JwtSecurityTokenHandler().WriteToken(token) });
    }
}
