using System;

namespace GestorDeTarefa.API.Contracts.DTOs;

public record SectionDto(Guid Id, Guid BoardId, string Name, int Position);

public record CreateSectionDto(Guid BoardId, string Name);
public record UpdateSectionDto(string Name);

public record TaskItemDto(Guid Id, Guid SectionId, string Title, string? Description, int Priority, DateOnly? DueDate, int Position);

public record CreateTaskDto(Guid SectionId, string Title, string? Description, int Priority, DateOnly? DueDate);
public record UpdateTaskDto(string Title, string? Description, int Priority, DateOnly? DueDate);
public record MoveTaskDto(Guid TargetSectionId, int NewPosition);
