SELECT "Id", "BoardId", "Name", "Position", "CreatedAt", "UpdatedAt"
FROM public.sections;

SELECT "Id", "Name", "CreatedAt", "UpdatedAt"
FROM public.boards;

SELECT "Id", "SectionId", "Title", "Description", "Priority", "DueDate", "Position", "CreatedAt", "UpdatedAt"
FROM public.tasks;