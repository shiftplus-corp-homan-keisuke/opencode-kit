'use client';

import React from 'react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { KanbanColumn } from './kanban-column';
import { TaskCard } from './task-card';
import { useKanban } from '@/lib/kanban-context';
import { Column, Task } from '@/types';
import { Edit2, Plus } from 'lucide-react';

export function KanbanBoard() {
  const { activeBoard, updateBoard, activeBoardIndex, openModal, addColumn } = useKanban();
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = findTaskById(active.id as string);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !activeBoard) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the source and destination columns
    const activeColumn = findColumnByTaskId(activeId);
    const overColumn = findColumnByTaskId(overId) || findColumnByName(overId);

    if (!activeColumn || !overColumn || activeColumn === overColumn) return;

    // Find task indices
    const activeTaskIndex = activeColumn.tasks.findIndex((t) => t.title === activeId);
    const overTaskIndex = overColumn.tasks.findIndex((t) => t.title === overId);

    // Move task between columns
    const newBoard = { ...activeBoard };
    const [movedTask] = newBoard.columns[activeColumn.name === activeBoard.columns[0].name ? 0 : activeBoard.columns.findIndex(c => c.name === activeColumn.name)].tasks.splice(activeTaskIndex, 1);

    // Update task status
    movedTask.status = overColumn.name;

    const overColumnIndex = newBoard.columns.findIndex((c) => c.name === overColumn.name);
    if (overTaskIndex === -1) {
      newBoard.columns[overColumnIndex].tasks.push(movedTask);
    } else {
      newBoard.columns[overColumnIndex].tasks.splice(overTaskIndex, 0, movedTask);
    }

    updateBoard(activeBoardIndex, newBoard);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || !activeBoard) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeColumn = findColumnByTaskId(activeId);
    const overColumn = findColumnByTaskId(overId) || findColumnByName(overId);

    if (!activeColumn || !overColumn) return;

    // Same column reorder
    if (activeColumn.name === overColumn.name) {
      const activeTaskIndex = activeColumn.tasks.findIndex((t) => t.title === activeId);
      const overTaskIndex = overColumn.tasks.findIndex((t) => t.title === overId);

      if (activeTaskIndex === -1 || overTaskIndex === -1) return;

      const newBoard = { ...activeBoard };
      const columnIndex = newBoard.columns.findIndex((c) => c.name === activeColumn.name);
      newBoard.columns[columnIndex].tasks = arrayMove(
        newBoard.columns[columnIndex].tasks,
        activeTaskIndex,
        overTaskIndex
      );

      updateBoard(activeBoardIndex, newBoard);
    }
  };

  const findTaskById = (id: string): Task | null => {
    if (!activeBoard) return null;
    for (const column of activeBoard.columns) {
      const task = column.tasks.find((t) => t.title === id);
      if (task) return task;
    }
    return null;
  };

  const findColumnByTaskId = (id: string): Column | null => {
    if (!activeBoard) return null;
    return (
      activeBoard.columns.find((column) =>
        column.tasks.some((task) => task.title === id)
      ) || null
    );
  };

  const findColumnByName = (name: string): Column | null => {
    if (!activeBoard) return null;
    return activeBoard.columns.find((c) => c.name === name) || null;
  };

  const handleAddColumn = () => {
    const name = prompt('Enter column name:');
    if (name) {
      addColumn(name);
    }
  };

  const handleEditBoard = () => {
    if (activeBoard) {
      openModal({ type: 'board', board: activeBoard });
    }
  };

  if (!activeBoard) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">No board selected</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Board Header */}
      <div className="flex items-center justify-between px-8 py-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          {activeBoard.name}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddColumn}
            aria-label="Add new column"
            className="flex items-center gap-2 rounded-lg bg-kanban-purple px-4 py-2 text-sm font-medium text-white hover:bg-kanban-light-purple transition-colors"
          >
            <Plus size={16} />
            <span>Add Column</span>
          </button>
          <button
            type="button"
            onClick={handleEditBoard}
            aria-label="Edit board"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-kanban-lines-dark transition-colors"
          >
            <Edit2 size={20} />
          </button>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden px-8 pb-8">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6">
            {activeBoard.columns.map((column, index) => (
              <KanbanColumn key={column.name} column={column} columnIndex={index} />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard task={activeTask} columnName={activeTask.status} />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
