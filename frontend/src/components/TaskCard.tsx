import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { TaskItem } from '../types';
import { Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TaskCardProps {
  task: TaskItem;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { type: 'TASK', task },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={twMerge(clsx(
        "bg-card text-card-foreground p-3 rounded-md shadow-sm border border-border group relative hover:shadow-md transition-shadow touch-none select-none my-2",
        isDragging && "opacity-50 ring-2 ring-primary"
      ))}
    >
        <div className="flex justify-between items-start">
            <h3 className="font-medium text-sm">{task.title}</h3>
            <button 
                onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <Trash2 size={14} />
            </button>
        </div>
        {task.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>}
        {task.dueDate && <div className="mt-2 text-[10px] text-muted-foreground bg-secondary inline-block px-1 rounded">{task.dueDate}</div>}
    </div>
  );
};
