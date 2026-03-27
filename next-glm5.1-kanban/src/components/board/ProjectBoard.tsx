"use client";

import { Board, Task, Column, TaskOption } from "@/types";
import TaskCard from "./TaskCard";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useState } from "react";
import ViewTaskModal from "../modals/ViewTaskModal";

interface ProjectBoardProps {
  activeBoard: Board | null;
  darkMode: boolean;
  onColumnAdd: () => void;
  onBoardEdit: (board: Board) => void;
  onTaskUpdate: (data: { task: Task; columnName: string }) => void;
  onTaskEdit: (task: Task) => void;
  onTaskDelete: (task: Task) => void;
}

const COLORS = ["#49C4E5", "#8471F2", "#67E2AE"];

export default function ProjectBoard({
  activeBoard,
  darkMode,
  onColumnAdd,
  onBoardEdit,
  onTaskUpdate,
  onTaskEdit,
  onTaskDelete,
}: ProjectBoardProps) {
  const [viewingTask, setViewingTask] = useState<Task | null>(null);

  if (!activeBoard?.columns?.length) {
    return (
      <div className="board mt-24 h-screen overflow-auto bg-grey-light px-1.6 py-2.4 dark:bg-grey-vdark sm:mt-32 lg:mt-36">
        <div className="flex h-full flex-col items-center justify-center">
          <h3 className="mb-3.2 text-center text-lg font-bold text-grey-medium">
            This board is empty. Create a new <br className="sm:hidden" />column
            <br className="hidden sm:block lg:hidden" /> to get started.
          </h3>
          <button onClick={onColumnAdd} className="btn-primary btn-lg w-[17.4rem]">
            + Add New Column
          </button>
        </div>
      </div>
    );
  }

  const handleDrop = (result: DropResult) => {
    if (!result.destination || !activeBoard) return;

    const { source, destination } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const updatedBoard = { ...activeBoard, columns: activeBoard.columns.map((col) => ({ ...col, tasks: [...col.tasks] })) };
    const srcCol = updatedBoard.columns.find((c) => c.name === source.droppableId);
    const dstCol = updatedBoard.columns.find((c) => c.name === destination.droppableId);
    if (!srcCol || !dstCol) return;

    const [moved] = srcCol.tasks.splice(source.index, 1);
    moved.status = destination.droppableId;
    dstCol.tasks.splice(destination.index, 0, moved);

    onBoardEdit(updatedBoard);
  };

  const handleViewTaskClose = (result: TaskOption | null, taskData?: Task, statusName?: string) => {
    if (result === TaskOption.Edit && viewingTask) {
      onTaskEdit(viewingTask);
    } else if (result === TaskOption.Delete && viewingTask) {
      onTaskDelete(viewingTask);
    } else if (taskData && statusName) {
      onTaskUpdate({ task: taskData, columnName: statusName });
    }
    setViewingTask(null);
  };

  return (
    <>
      <div className="board mt-24 h-screen overflow-auto whitespace-nowrap bg-grey-light px-1.6 py-2.4 dark:bg-grey-vdark sm:mt-32 sm:px-2.4 lg:mt-36">
        <DragDropContext onDragEnd={handleDrop}>
          <div className="inline-block">
            {activeBoard.columns.map((column, i) => (
              <div key={column.name} className="mr-2.4 inline-block w-[28rem] whitespace-normal">
                <div className="flex flex-col">
                  <h3 className="mb-2.4 flex items-center text-sm font-bold uppercase tracking-sm text-grey-medium">
                    <span
                      style={{ background: COLORS[i % COLORS.length] }}
                      className="mr-1.2 h-[1.5rem] w-[1.5rem] rounded-full"
                    />
                    <span>{column.name} ({column.tasks?.length || 0})</span>
                  </h3>
                  <Droppable droppableId={column.name}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex min-h-[500px] flex-col gap-[0.8rem] ${
                          column.tasks?.length === 0 ? "rounded-md outline-dashed outline-2 outline-purple-medium" : ""
                        }`}
                      >
                        {column.tasks.map((task, j) => (
                          <Draggable key={task.title} draggableId={task.title} index={j}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <TaskCard task={task} onClick={() => setViewingTask(task)} />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              </div>
            ))}
            <div className="mr-2.4 inline-block h-[80vh] w-[28rem]">
              <div className="flex h-full flex-col rounded-md">
                <div className="mb-2.4 h-[1.5rem]" />
                <div className={`flex flex-1 justify-center rounded-lg ${darkMode ? "bg-grey-dark" : "bg-white"}`}>
                  <button
                    onClick={onColumnAdd}
                    className="self-center text-xl font-bold text-grey-medium hover:text-purple"
                  >
                    + New Column
                  </button>
                </div>
              </div>
            </div>
          </div>
        </DragDropContext>
      </div>

      {viewingTask && (
        <ViewTaskModal
          task={viewingTask}
          columns={activeBoard.columns}
          darkMode={darkMode}
          onClose={handleViewTaskClose}
        />
      )}
    </>
  );
}
