using Microsoft.AspNetCore.Mvc;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RoomController : ControllerBase
    {
        [HttpGet]
        public IActionResult GetRooms()
        {
            var defaultRooms = new List<Room>
            {
                new Room { Id = "1", Name = "Загальний чат" },
                new Room { Id = "2", Name = "Обмін Мультимедіа" },
                new Room { Id = "3", Name = "Horting Dream Team" }
            };
            return Ok(defaultRooms);
        }
    }
}