using GestorDeTarefa.API.Contracts.DTOs;
using GestorDeTarefa.API.Domain.Entities;
using GestorDeTarefa.API.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestorDeTarefa.API.Application.Services;

public interface ISectionService
{
    Task<IEnumerable<SectionDto>> GetAllAsync(Guid? boardId);
    Task<SectionDto> CreateAsync(CreateSectionDto dto);
    Task<SectionDto?> UpdateAsync(Guid id, UpdateSectionDto dto);
    Task<bool> DeleteAsync(Guid id);
}

public class SectionService : ISectionService
{
    private readonly AppDbContext _context;

    public SectionService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<SectionDto>> GetAllAsync(Guid? boardId)
    {
        var query = _context.Sections.AsQueryable();
        if (boardId.HasValue)
        {
            query = query.Where(s => s.BoardId == boardId.Value);
        }

        return await query.OrderBy(s => s.Position)
                          .Select(s => new SectionDto(s.Id, s.BoardId, s.Name, s.Position))
                          .ToListAsync();
    }

    public async Task<SectionDto> CreateAsync(CreateSectionDto dto)
    {
        // For simplicity, we create a default Board if none exists or use the provided one.
        // Assuming BoardId is valid or we handle it.
        // If boardId is empty/null which it isn't in struct, we check DB.
        
        var section = new Section
        {
            BoardId = dto.BoardId,
            Name = dto.Name,
            Position = await _context.Sections.CountAsync(s => s.BoardId == dto.BoardId)
        };

        _context.Sections.Add(section);
        await _context.SaveChangesAsync();

        return new SectionDto(section.Id, section.BoardId, section.Name, section.Position);
    }

    public async Task<SectionDto?> UpdateAsync(Guid id, UpdateSectionDto dto)
    {
        var section = await _context.Sections.FindAsync(id);
        if (section == null) return null;

        section.Name = dto.Name;
        section.UpdatedAt = DateTime.UtcNow;

        _context.Entry(section).State = EntityState.Modified;
        await _context.SaveChangesAsync();

        return new SectionDto(section.Id, section.BoardId, section.Name, section.Position);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var section = await _context.Sections.FindAsync(id);
        if (section == null) return false;

        _context.Sections.Remove(section);
        await _context.SaveChangesAsync();
        return true;
    }
}
