'use client';

import React from 'react';
import { Task } from '@/types';
import { useKanban } from '@/lib/kanban-context';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TaskCardProps {
  task: Task;
  columnName: string;
}

export function TaskCard({ task, columnName }: TaskCardProps) {
  const { openModal } = useKanban();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.title,
    data: { type: 'task', columnName },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const completedSubtasks = task.subtasks.filter((st) => st.isCompleted).length;

  const handleClick = () => {
    openModal({ type: 'view', task, columnName });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      type="button"
      aria-label={`View task: ${task.title}`}
      className="cursor-grab active:cursor-grabbing w-full rounded-lg bg-white p-4 shadow-sm hover:bg-gray-50 dark:bg-kanban-dark-grey dark:hover:bg-kanban-lines-dark transition-colors text-left"
    >
      <h4 className="mb-3 text-sm font-medium text-gray-900 dark:text-white">
        {task.title}
      </h4>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {completedSubtasks} of {task.subtasks.length} subtasks
      </p>
    </button>
  );
}
