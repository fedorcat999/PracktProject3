using Microsoft.AspNetCore.Mvc;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AccountController : ControllerBase
    {
        [HttpPost("login")]
        public IActionResult Login([FromBody] User loginData)
        {
            if (string.IsNullOrEmpty(loginData.Username)) 
                return BadRequest("Нікнейм не може бути пустим");

            return Ok(new User { Username = loginData.Username });
        }
    }
}
