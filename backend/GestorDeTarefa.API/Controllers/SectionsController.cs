using GestorDeTarefa.API.Application.Services;
using GestorDeTarefa.API.Contracts.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace GestorDeTarefa.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class SectionsController : ControllerBase
{
    private readonly ISectionService _service;

    public SectionsController(ISectionService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? boardId)
    {
        return Ok(await _service.GetAllAsync(boardId));
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateSectionDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetAll), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateSectionDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _service.DeleteAsync(id);
        if (!result) return NotFound();
        return NoContent();
    }
}
