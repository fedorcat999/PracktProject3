using Microsoft.AspNetCore.Mvc;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MessageController : ControllerBase
    {
        private static readonly List<Message> _databaseMock = new List<Message>();

        // Серверна пагінація: видача порціями через Skip та Take
        [HttpGet("room/{roomId}")]
        public IActionResult GetPagedMessages(string roomId, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
        {
            var messages = _databaseMock
                .Where(m => m.RoomId == roomId)
                .OrderByDescending(m => m.Timestamp)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return Ok(messages);
        }

        // Прийом текстових та бінарних мультимедіа файлів
        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromForm] string text, [FromForm] string roomId, [FromForm] string username, IFormFile? file)
        {
            string? fileUrl = null;

            if (file != null && file.Length > 0)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "media");
                if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = Guid.NewGuid().ToString() + "_" + file.FileName;
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var fileStream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(fileStream);
                }
                fileUrl = $"/media/{uniqueFileName}";
            }

            var newMessage = new Message
            {
                Text = text,
                RoomId = roomId,
                Username = username,
                MediaUrl = fileUrl,
                Timestamp = DateTime.UtcNow
            };

            _databaseMock.Add(newMessage);
            return Ok(newMessage);
        }
    }
}