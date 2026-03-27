"use client";
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Task } from '../../lib/types';

type Props = { task: Task; id: string };

export default function TaskCard({ task, id }: Props) {
  const completed = task.subtasks.filter((s) => s.isCompleted).length;
  const total = task.subtasks.length;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });

  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} aria-grabbed={isDragging}>
      <article
        role="article"
        aria-label={task.title}
        className={`bg-white dark:bg-slate-900 p-3 rounded shadow-sm ${isDragging ? 'opacity-80' : ''}`}
      >
        <h5 className="font-medium">{task.title}</h5>
        {task.description ? <p className="text-sm text-slate-500 mt-1">{task.description}</p> : null}
        <div className="text-xs text-slate-400 mt-2">{completed} of {total} subtasks</div>
      </article>
    </div>
  );
}
