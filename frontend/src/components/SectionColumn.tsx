import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Section, TaskItem } from '../types';
import { TaskCard } from './TaskCard';
import { Trash2, Plus } from 'lucide-react';

interface SectionColumnProps {
  section: Section;
  tasks: TaskItem[];
  onAddTask: (sectionId: string, title: string) => void;
  onDeleteTask: (taskId: string) => void;
  onDeleteSection: (sectionId: string) => void;
}

export const SectionColumn: React.FC<SectionColumnProps> = ({ section, tasks, onAddTask, onDeleteTask, onDeleteSection }) => {
  const { setNodeRef } = useDroppable({
    id: section.id,
    data: { type: 'SECTION', section },
  });

  const [newTaskTitle, setNewTaskTitle] = React.useState('');

  const handleAddString = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(section.id, newTaskTitle);
    setNewTaskTitle('');
  };

  return (
    <div ref={setNodeRef} className="flex flex-col w-72 bg-muted/40 rounded-lg p-3 h-full max-h-full shrink-0 border border-border/50">
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="font-semibold text-sm tracking-tight">{section.name} <span className="text-xs text-muted-foreground ml-1">({tasks.length})</span></h2>
        <button onClick={() => onDeleteSection(section.id)} className="text-muted-foreground hover:text-destructive">
            <Trash2 size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[50px]">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
        ))}
        {tasks.length === 0 && (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground/50 italic py-4">
                Drop items here
            </div>
        )}
      </div>

      <form onSubmit={handleAddString} className="mt-3">
        <div className="flex items-center gap-2">
            <input 
                type="text" 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="New Task..." 
                className="flex-1 bg-background border border-input rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button type="submit" className="p-1 bg-primary text-primary-foreground rounded hover:bg-primary/90">
                <Plus size={14} />
            </button>
        </div>
      </form>
    </div>
  );
};
