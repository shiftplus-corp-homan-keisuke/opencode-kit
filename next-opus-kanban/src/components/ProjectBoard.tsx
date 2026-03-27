"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBoardStore } from "@/store/boardStore";
import { Board, Task, Column } from "@/types";
import TaskCard from "./TaskCard";

interface ProjectBoardProps {
  onAddColumn: () => void;
  onViewTask: (task: Task) => void;
}

const COLUMN_COLORS = ["#49C4E5", "#8471F2", "#67E2AE"];

interface SortableTaskProps {
  task: Task;
  onClick: () => void;
}

function SortableTask({ task, onClick }: SortableTaskProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.title });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} onClick={onClick} />
    </div>
  );
}

export default function ProjectBoard({
  onAddColumn,
  onViewTask,
}: ProjectBoardProps) {
  const { darkMode, getActiveBoard, reorderBoard } = useBoardStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const activeBoard = getActiveBoard();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (!activeBoard) return;

    for (const column of activeBoard.columns) {
      const task = column.tasks.find((t) => t.title === active.id);
      if (task) {
        setActiveTask(task);
        break;
      }
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !activeBoard) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    let sourceColumn: Column | undefined;
    let destColumn: Column | undefined;

    for (const column of activeBoard.columns) {
      if (column.tasks.some((t) => t.title === activeId)) {
        sourceColumn = column;
      }
      if (column.tasks.some((t) => t.title === overId) || column.name === overId) {
        destColumn = column;
      }
    }

    if (!sourceColumn || !destColumn || sourceColumn.name === destColumn.name) {
      return;
    }

    const updatedBoard: Board = {
      ...activeBoard,
      columns: activeBoard.columns.map((column) => {
        if (column.name === sourceColumn!.name) {
          return {
            ...column,
            tasks: column.tasks.filter((t) => t.title !== activeId),
          };
        }
        if (column.name === destColumn!.name) {
          const movedTask = sourceColumn!.tasks.find((t) => t.title === activeId);
          if (movedTask) {
            const overIndex = column.tasks.findIndex((t) => t.title === overId);
            const newTasks = [...column.tasks];
            const insertAt = overIndex >= 0 ? overIndex : newTasks.length;
            newTasks.splice(insertAt, 0, { ...movedTask, status: column.name });
            return { ...column, tasks: newTasks };
          }
        }
        return column;
      }),
    };

    reorderBoard(updatedBoard);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || !activeBoard) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    let sourceColumn: Column | undefined;

    for (const column of activeBoard.columns) {
      if (column.tasks.some((t) => t.title === activeId)) {
        sourceColumn = column;
        break;
      }
    }

    if (!sourceColumn) return;

    const oldIndex = sourceColumn.tasks.findIndex((t) => t.title === activeId);
    const newIndex = sourceColumn.tasks.findIndex((t) => t.title === overId);

    if (oldIndex !== -1 && newIndex !== -1) {
      const updatedBoard: Board = {
        ...activeBoard,
        columns: activeBoard.columns.map((column) => {
          if (column.name === sourceColumn!.name) {
            return {
              ...column,
              tasks: arrayMove(column.tasks, oldIndex, newIndex),
            };
          }
          return column;
        }),
      };

      reorderBoard(updatedBoard);
    }
  };

  if (!activeBoard?.columns?.length) {
    return (
      <div className="board-container mt-24 flex h-screen items-center justify-center overflow-auto whitespace-nowrap bg-grey-light px-1.6 py-2.4 dark:bg-grey-vdark sm:mt-32 sm:px-2.4 lg:mt-36">
        <div className="flex flex-col items-center justify-center">
          <h3 className="mb-3.2 text-center text-lg font-bold leading-lg text-grey-medium">
            This board is empty. Create a new <br className="sm:hidden" />
            column
            <br className="hidden sm:block lg:hidden" />
            to get started.
          </h3>
          <button onClick={onAddColumn} className="btn-primary btn-lg w-[17.4rem]">
            + Add New Column
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="board-container mt-24 h-screen overflow-auto whitespace-nowrap bg-grey-light px-1.6 py-2.4 dark:bg-grey-vdark sm:mt-32 sm:px-2.4 lg:mt-36">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="inline-block">
          {activeBoard.columns.map((column, i) => (
            <div
              key={column.name}
              className="mr-2.4 inline-block w-[28rem] whitespace-normal align-top"
            >
              <div className="flex flex-col">
                <h3 className="mb-2.4 flex items-center text-sm font-bold uppercase leading-sm tracking-sm text-grey-medium">
                  <span
                    className="mr-1.2 h-6 w-6 rounded-full"
                    style={{ background: COLUMN_COLORS[i % COLUMN_COLORS.length] }}
                  />
                  <span>
                    {column.name} ({column.tasks?.length || 0})
                  </span>
                </h3>
                <SortableContext
                  items={column.tasks.map((t) => t.title)}
                  strategy={verticalListSortingStrategy}
                >
                  <div
                    className={`flex min-h-[500px] flex-col gap-8 ${
                      column.tasks.length === 0
                        ? "rounded-md outline-dashed outline-2 outline-purple-medium"
                        : ""
                    }`}
                  >
                    {column.tasks.map((task) => (
                      <SortableTask
                        key={task.title}
                        task={task}
                        onClick={() => onViewTask(task)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </div>
            </div>
          ))}
        </div>

        <div className="mr-2.4 inline-block h-[80vh] w-[28rem] align-top">
          <div className="flex h-full flex-col rounded-md">
            <div className="mb-2.4 h-6" />
            <div
              className={`flex flex-1 justify-center rounded-lg ${
                darkMode ? "card-dark" : "card-light"
              }`}
            >
              <button
                onClick={onAddColumn}
                className="self-center text-xl font-bold leading-xl text-grey-medium hover:text-purple"
              >
                + New Column
              </button>
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeTask ? (
            <TaskCard task={activeTask} onClick={() => {}} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
