export interface Section {
  id: string;
  boardId: string;
  name: string;
  position: number;
}

export interface TaskItem {
  id: string;
  sectionId: string;
  title: string;
  description?: string;
  priority: number; // 0, 1, 2
  dueDate?: string;
  position: number;
}

export interface CreateSectionDto {
  boardId: string;
  name: string;
}

export interface CreateTaskDto {
  sectionId: string;
  title: string;
  description?: string;
  priority: number;
  dueDate?: string;
}

export interface UpdateTaskDto {
  title: string;
  description?: string;
  priority: number;
  dueDate?: string;
}

export interface MoveTaskDto {
  targetSectionId: string;
  newPosition: number;
}
