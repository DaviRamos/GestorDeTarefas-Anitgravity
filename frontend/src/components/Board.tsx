import React, { useState } from 'react';
import { DndContext, DragOverlay, DragStartEvent, DragEndEvent, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { useBoard } from '../hooks/useBoard';
import { SectionColumn } from './SectionColumn';
import { TaskCard } from './TaskCard';
import { TaskItem } from '../types';
import { Plus } from 'lucide-react';

export const Board: React.FC = () => {
    // Hardcoded default board ID for now, matches the seed
    const boardId = '11111111-1111-1111-1111-111111111111';
    const { sections, tasks, loading, createSection, createTask, moveTask, deleteSection, deleteTask } = useBoard(boardId);
    
    const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
    const [newSectionName, setNewSectionName] = useState('');

    const sensors = useSensors(useSensor(PointerSensor, {
        activationConstraint: { distance: 5 }
    }));

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const task = tasks.find(t => t.id === active.id);
        if (task) setActiveTask(task);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        
        if (!over) {
            setActiveTask(null);
            return;
        }

        const taskId = active.id as string;
        // active is task. over could be a column (section) or another task.
        
        let targetSectionId = '';
        let newPosition = 0;

        // If dropped over a section
        if (over.data.current?.type === 'SECTION') {
            targetSectionId = over.id as string;
            // append to end? or find max position
            // Simplified: append
            const sectionTasks = tasks.filter(t => t.sectionId === targetSectionId);
            newPosition = sectionTasks.length; 
        } 
        // If dropped over another task
        else if (over.data.current?.type === 'TASK') {
            const overTask = over.data.current.task as TaskItem;
            targetSectionId = overTask.sectionId;
            // Place before or after?
            // Simplified: place at the position of the over task (insert before) or after?
            // dnd-kit sortable is better for this reordering logic.
            // But implementing free drag reordering without sortable requires calculating position.
            // Let's assume insert relative to index.
            // For now, let's just use the overTask position.
            newPosition = overTask.position; // Collision logic is complex without sortable.
            // But let's try.
        }

        if (targetSectionId) {
             moveTask(taskId, targetSectionId, newPosition);
        }

        setActiveTask(null);
    };
    
    const handleAddSection = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newSectionName.trim()) return;
        createSection(newSectionName);
        setNewSectionName('');
    }

    if (loading) return <div className="flex items-center justify-center h-screen">Loading Board...</div>;

    return (
        <div className="h-screen w-full flex flex-col bg-background text-foreground">
            <header className="h-14 border-b px-4 flex items-center justify-between bg-card">
                <h1 className="font-bold text-lg">O GestorDeTarefa</h1>
                
                <form onSubmit={handleAddSection} className="flex gap-2">
                    <input 
                        className="bg-muted px-2 py-1 rounded text-sm focus:outline-none ring-1 ring-transparent focus:ring-primary"
                        placeholder="New Section Name"
                        value={newSectionName}
                        onChange={e => setNewSectionName(e.target.value)}
                    />
                    <button type="submit" className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm hover:bg-primary/90">Add Section</button>
                </form>
            </header>
            
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                <div className="flex-1 overflow-x-auto p-4 flex gap-4 items-start">
                    {sections.map(section => (
                        <SectionColumn 
                            key={section.id} 
                            section={section} 
                            tasks={tasks.filter(t => t.sectionId === section.id).sort((a,b) => a.position - b.position)} 
                            onAddTask={createTask}
                            onDeleteTask={deleteTask}
                            onDeleteSection={deleteSection}
                        />
                    ))}
                    
                    {sections.length === 0 && (
                        <div className="text-muted-foreground m-auto">No sections yet. Create one above!</div>
                    )}
                </div>

                <DragOverlay>
                    {activeTask ? <TaskCard task={activeTask} onDelete={()=>{}} /> : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
};
