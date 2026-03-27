"use client";
import React from 'react';
import { DndContext, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { useKanbanStore } from '../../lib/store';

type Props = { children: React.ReactNode };

export default function DragDropContext({ children }: Props) {
  const moveTask = useKanbanStore((s) => s.moveTask);
  const setDragOver = useKanbanStore((s) => s._setDragOver ?? (() => {}));

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) return;
    const overId = String(over.id ?? '');
    // compute tentative toIndex when dragging over a task id pattern
    const taskOverMatch = overId.match(/^col-(\d+)-task-(\d+)$/);
    if (taskOverMatch) {
      const toCol = Number(taskOverMatch[1]);
      const toTaskIndex = Number(taskOverMatch[2]);
      setDragOver({ toCol, toIndex: toTaskIndex });
      return;
    }
    const colOverMatch = overId.match(/^col-(\d+)$/);
    if (colOverMatch) {
      const toCol = Number(colOverMatch[1]);
      setDragOver({ toCol, toIndex: undefined });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id ?? '');
    const overId = String(over.id ?? '');

    // Active id: col-{colIndex}-task-{taskIndex}
    const activeMatch = activeId.match(/^col-(\d+)-task-(\d+)$/);
    if (!activeMatch) return;
    const fromCol = Number(activeMatch[1]);
    const taskIndex = Number(activeMatch[2]);

    // Over can be either a task id or a column id (col-{colIndex})
    const taskOverMatch = overId.match(/^col-(\d+)-task-(\d+)$/);
    const colOverMatch = overId.match(/^col-(\d+)$/);

    let toCol: number | null = null;
    if (taskOverMatch) {
      toCol = Number(taskOverMatch[1]);
      const toTaskIndex = Number(taskOverMatch[2]);
      if (Number.isNaN(toCol) || Number.isNaN(toTaskIndex)) return;
      if (fromCol === toCol && toTaskIndex === taskIndex) return;
      // When dropped onto a task, insert at that task's index
      moveTask(fromCol, toCol, taskIndex, toTaskIndex);
      setDragOver({ toCol: undefined, toIndex: undefined });
      return;
    }

    if (colOverMatch) {
      toCol = Number(colOverMatch[1]);
      if (Number.isNaN(toCol)) return;
      if (fromCol === toCol) return;
      // When dropped onto column container, move task to end
      // move to end
      moveTask(fromCol, toCol, taskIndex, undefined);
      setDragOver({ toCol: undefined, toIndex: undefined });
      return;
    }
  };

  return <DndContext onDragEnd={handleDragEnd}>{children}</DndContext>;
}
