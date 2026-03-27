'use client';

import React from 'react';
import { Column } from '@/types';
import { TaskCard } from './task-card';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { columnColors } from '@/data/initial-data';

interface KanbanColumnProps {
  column: Column;
  columnIndex: number;
}

export function KanbanColumn({ column, columnIndex }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.name,
    data: { type: 'column', columnName: column.name },
  });

  const taskIds = column.tasks.map((task) => task.title);
  const columnColor = columnColors[columnIndex % columnColors.length];

  return (
    <div className="flex min-w-[280px] flex-col rounded-xl bg-gray-100/50 p-4 dark:bg-kanban-dark-grey/50">
      {/* Column Header */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: columnColor }}
        />
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900 dark:text-white">
          {column.name} ({column.tasks.length})
        </h3>
      </div>

      {/* Tasks Container */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex flex-col gap-3">
          {column.tasks.map((task) => (
            <TaskCard key={task.title} task={task} columnName={column.name} />
          ))}
        </div>
      </SortableContext>

      {/* Add New Task Button */}
      <button
        type="button"
        onClick={() => {
          /* Will open add task modal */
        }}
        aria-label={`Add new task to ${column.name}`}
        className="mt-3 flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-200/50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-kanban-lines-dark dark:hover:text-white"
      >
        <Plus size={16} />
        <span>Add New Task</span>
      </button>
    </div>
  );
}
