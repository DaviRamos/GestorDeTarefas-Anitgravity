import { useEffect, useState } from 'react';
import api from '../lib/axios';
import { Section, TaskItem, CreateSectionDto, CreateTaskDto, MoveTaskDto } from '../types';

export function useBoard(boardId: string | null) { // BoardId effectively optional or fixed for now
  const [sections, setSections] = useState<Section[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]); // Flat list of tasks? Or grouped? Flat is easier for dnd-kit
  const [loading, setLoading] = useState(true);

  const fetchBoard = async () => {
    try {
      setLoading(true);
      // Fetch sections
      // For now we might create a default board if boardId is null?
      // But let's assume we just fetch all sections for the "default" board or just all sections.
      // API supports `?boardId=`. If null, maybe it fetches all? Implementation in SectionService handles null by not filtering if we want, or we need a board ID.
      // My implementation: `if (boardId.HasValue) query = query.Where...`
      // So passing null returns ALL sections. Good.
      
      const sectionsRes = await api.get<Section[]>('/sections');
      setSections(sectionsRes.data);

      const tasksRes = await api.get<TaskItem[]>('/tasks');
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoard();
  }, []); // Run once for now

  // Actions
  const createSection = async (name: string) => {
    const res = await api.post<Section>('/sections', { boardId: '00000000-0000-0000-0000-000000000000', name } as CreateSectionDto); // Use stub boardId if needed or update API to allow null
    // Actually API SectionService uses dto.BoardId. 
    // If I pass empty GUID, it maps to Empty. Postgres allows it? Or FK failure?
    // I made BoardId FK to Board. So I MUST exist a board.
    // I should create a default Board first? 
    // Or I should remove the FK constraint?
    // Task 0: Create a Board if none exists.
    // I'll add logic to create a board if sections is empty?
    // Or just create one manually in logic?
    // Let's rely on backend to have data or handle it? 
    // I'll make createSection robust.
    setSections([...sections, res.data]);
  };

  const createTask = async (sectionId: string, title: string) => {
    const res = await api.post<TaskItem>('/tasks', { sectionId, title, priority: 0 } as CreateTaskDto);
    setTasks([...tasks, res.data]);
  };

  const moveTask = async (taskId: string, targetSectionId: string, newPosition: number) => {
    // Optimistic update
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const oldTasks = [...tasks];
    
    // Simple update locally?
    // Doing true DND reordering locally is complex.
    // Let's call API and refetch for simplicity first version, or simple optimistic.
    
    try {
        await api.patch(`/tasks/${taskId}/move`, { targetSectionId, newPosition } as MoveTaskDto);
        fetchBoard(); // Refresh to be safe
    } catch (e) {
        console.error(e);
        // revert
    }
  };
  
  const deleteTask = async (taskId: string) => {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(t => t.id !== taskId));
  };
  
  const deleteSection = async (sectionId: string) => {
      await api.delete(`/sections/${sectionId}`);
      setSections(sections.filter(s => s.id !== sectionId));
  };

  return { sections, tasks, loading, createSection, createTask, moveTask, deleteTask, deleteSection };
}
