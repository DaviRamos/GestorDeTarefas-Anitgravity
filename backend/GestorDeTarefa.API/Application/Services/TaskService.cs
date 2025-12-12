using GestorDeTarefa.API.Contracts.DTOs;
using GestorDeTarefa.API.Domain.Entities;
using GestorDeTarefa.API.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestorDeTarefa.API.Application.Services;

public interface ITaskService
{
    Task<IEnumerable<TaskItemDto>> GetAllAsync(Guid? sectionId);
    Task<TaskItemDto> CreateAsync(CreateTaskDto dto);
    Task<TaskItemDto?> UpdateAsync(Guid id, UpdateTaskDto dto);
    Task<bool> MoveAsync(Guid id, MoveTaskDto dto);
    Task<bool> DeleteAsync(Guid id);
}

public class TaskService : ITaskService
{
    private readonly AppDbContext _context;

    public TaskService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<TaskItemDto>> GetAllAsync(Guid? sectionId)
    {
        var query = _context.Tasks.AsQueryable();
        if (sectionId.HasValue)
        {
            query = query.Where(t => t.SectionId == sectionId.Value);
        }

        return await query.OrderBy(t => t.Position)
                          .Select(t => new TaskItemDto(t.Id, t.SectionId, t.Title, t.Description, t.Priority, t.DueDate, t.Position))
                          .ToListAsync();
    }

    public async Task<TaskItemDto> CreateAsync(CreateTaskDto dto)
    {
        var maxPos = await _context.Tasks.Where(t => t.SectionId == dto.SectionId).MaxAsync(t => (int?)t.Position) ?? -1;

        var task = new TaskItem
        {
            SectionId = dto.SectionId,
            Title = dto.Title,
            Description = dto.Description,
            Priority = dto.Priority,
            DueDate = dto.DueDate,
            Position = maxPos + 1
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        return new TaskItemDto(task.Id, task.SectionId, task.Title, task.Description, task.Priority, task.DueDate, task.Position);
    }

    public async Task<TaskItemDto?> UpdateAsync(Guid id, UpdateTaskDto dto)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return null;

        task.Title = dto.Title;
        task.Description = dto.Description;
        task.Priority = dto.Priority;
        task.DueDate = dto.DueDate;
        task.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return new TaskItemDto(task.Id, task.SectionId, task.Title, task.Description, task.Priority, task.DueDate, task.Position);
    }

    public async Task<bool> MoveAsync(Guid id, MoveTaskDto dto)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return false;

        var targetSectionId = dto.TargetSectionId;
        var newPosition = dto.NewPosition;

        // If changing section
        if (task.SectionId != targetSectionId)
        {
            // Adjust old section positions
            var oldSectionTasks = await _context.Tasks.Where(t => t.SectionId == task.SectionId && t.Position > task.Position).ToListAsync();
            foreach (var t in oldSectionTasks) t.Position--;
            
            // Adjust new section positions
             var newSectionTasks = await _context.Tasks.Where(t => t.SectionId == targetSectionId && t.Position >= newPosition).ToListAsync();
             foreach (var t in newSectionTasks) t.Position++;

             task.SectionId = targetSectionId;
             task.Position = newPosition;
        }
        else
        {
            // Same section reorder
            // Not implemented robustly for simplicity, just setting position blindly if user handles conflict logic or simple swap
            // But let's do a simple shift
            if (task.Position != newPosition)
            {
                var tasks = await _context.Tasks.Where(t => t.SectionId == task.SectionId).OrderBy(t => t.Position).ToListAsync();
                tasks.Remove(task);
                tasks.Insert(Math.Clamp(newPosition, 0, tasks.Count), task);
                
                for(int i=0; i<tasks.Count; i++)
                {
                    tasks[i].Position = i;
                }
            }
        }

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return false;

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();
        return true;
    }
}
