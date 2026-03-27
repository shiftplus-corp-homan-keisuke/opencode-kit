'use client';

import { memo, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Board, Column, Task } from '@/types';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

const COLUMN_COLORS = ['#49C4E5', '#8471F2', '#67E2AE'] as const;

interface BoardViewProps {
  board: Board;
  onAddColumn: () => void;
  onTaskClick: (task: Task) => void;
  onReorderTasks: (
    sourceColumnId: string,
    destinationColumnId: string,
    taskId: string,
    newIndex: number
  ) => void;
}

// Memoized BoardView to prevent re-renders when parent state changes
export const BoardView = memo(function BoardView({
  board,
  onAddColumn,
  onTaskClick,
  onReorderTasks
}: BoardViewProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Memoize sensors to prevent recreation (Rule 5.9)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Stable drag handlers with useCallback (Rule 5.9)
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const task = findTaskById(board, active.id as string);
    if (task) {
      setActiveTask(task);
    }
  }, [board]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeTaskId = active.id as string;
    const overColumnId = over.id as string;

    // Find source column
    const sourceColumn = board.columns.find((col) =>
      col.tasks.some((task) => task.id === activeTaskId)
    );

    if (!sourceColumn) return;

    // Find destination column
    const destinationColumn = board.columns.find((col) => col.id === overColumnId);

    if (!destinationColumn) return;

    let newIndex = destinationColumn.tasks.length;

    // Calculate new index
    if (activeTaskId !== overColumnId) {
      const overTask = destinationColumn.tasks.find((t) => t.id === overColumnId);
      if (overTask) {
        newIndex = destinationColumn.tasks.findIndex((t) => t.id === overTask.id);
      }
    } else {
      newIndex = destinationColumn.tasks.findIndex((t) => t.id === overColumnId);
    }

    onReorderTasks(sourceColumn.id, destinationColumn.id, activeTaskId, newIndex);
  }, [board, onReorderTasks]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 overflow-x-auto overflow-y-hidden bg-background">
        <div className="flex h-full gap-6 p-6 min-w-max">
          {board.columns.map((column, index) => (
            <SortableContext
              key={column.id}
              id={column.id}
              items={column.tasks.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <Column
                key={column.id}
                column={column}
                color={COLUMN_COLORS[index % COLUMN_COLORS.length]}
                onTaskClick={onTaskClick}
              />
            </SortableContext>
          ))}

          <Button
            variant="ghost"
            className="h-fit min-w-[280px] border-2 border-dashed border-border hover:border-primary"
            onClick={onAddColumn}
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Column
          </Button>
        </div>
      </div>

      <DragOverlay>
        {activeTask ? (
          <TaskCardInternal task={activeTask} onClick={() => {}} isDragging />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
});

// Helper function - moved outside component to avoid recreation
function findTaskById(board: Board, taskId: string): Task | null {
  for (const column of board.columns) {
    const task = column.tasks.find((t) => t.id === taskId);
    if (task) return task;
  }
  return null;
}

interface ColumnProps {
  column: Column;
  color: string;
  onTaskClick: (task: Task) => void;
}

// Memoized Column component (Rule 5.5)
const Column = memo(function Column({ column, color, onTaskClick }: ColumnProps) {
  return (
    <div className="flex flex-col min-w-[280px] max-w-[280px] h-full bg-muted rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: color }}
        />
        <h3 className="font-bold text-foreground uppercase tracking-wide">
          {column.name}
        </h3>
        <span className="text-muted-foreground text-sm">({column.tasks.length})</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {column.tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
          />
        ))}
      </div>
    </div>
  );
});

interface TaskCardProps {
  task: Task;
  onClick: () => void;
  isDragging?: boolean;
}

// Memoized TaskCard component (Rule 5.5)
// Note: React Compiler would handle this automatically, but manual memo is needed without compiler
const TaskCard = memo(function TaskCard({ task, onClick, isDragging = false }: TaskCardProps) {
  // Derived state - compute during render (Rule 5.1)
  const completedSubtasks = task.subtasks.filter((st) => st.isCompleted).length;
  const totalSubtasks = task.subtasks.length;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <div
      className={`bg-card hover:bg-accent rounded-lg p-4 cursor-pointer transition-colors shadow-sm ${
        isDragging ? 'opacity-50 rotate-3' : ''
      }`}
      onClick={onClick}
    >
      <h4 className="font-medium text-card-foreground mb-2">{task.title}</h4>
      {totalSubtasks > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs whitespace-nowrap">
            {completedSubtasks}/{totalSubtasks}
          </span>
        </div>
      )}
    </div>
  );
});

// Internal version for DragOverlay (no memo)
const TaskCardInternal = function TaskCardInternal({ task, onClick, isDragging = false }: TaskCardProps) {
  const completedSubtasks = task.subtasks.filter((st) => st.isCompleted).length;
  const totalSubtasks = task.subtasks.length;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <div
      className={`bg-card hover:bg-accent rounded-lg p-4 cursor-pointer transition-colors shadow-sm ${
        isDragging ? 'opacity-50 rotate-3' : ''
      }`}
      onClick={onClick}
    >
      <h4 className="font-medium text-card-foreground mb-2">{task.title}</h4>
      {totalSubtasks > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs whitespace-nowrap">
            {completedSubtasks}/{totalSubtasks}
          </span>
        </div>
      )}
    </div>
  );
};
