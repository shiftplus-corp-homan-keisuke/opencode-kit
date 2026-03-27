"use client";
import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { Column } from '../../lib/types';
import TaskCard from './TaskCard';

type Props = { column: Column };

export default function BoardColumn({ column }: Props) {
  const { isOver, setNodeRef } = useDroppable({ id: `col-${typeof column.id === 'number' ? column.id : column.id ?? column.name}` });

  return (
    <section className="w-80">
      <div
        ref={setNodeRef}
        id={String(column.id ?? `col-${column.name}`)}
        className={`bg-slate-50 dark:bg-slate-800 rounded p-3 min-h-[120px] ${isOver ? 'ring-2 ring-offset-2 ring-primary-500' : ''}`}
      >
        <h4 className="font-semibold mb-2">{column.name}</h4>
        <div className="space-y-3">
          {column.tasks.map((task, idx) => (
            <TaskCard key={task.id ?? `${task.title}-${idx}`} id={`col-${column.id ?? column.name}-task-${idx}`} task={task} />
          ))}
        </div>
      </div>
    </section>
  );
}
