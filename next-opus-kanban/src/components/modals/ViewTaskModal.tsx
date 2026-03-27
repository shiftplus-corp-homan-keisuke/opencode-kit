"use client";

import { useState } from "react";
import { useBoardStore } from "@/store/boardStore";
import { Task, SubTask, Column } from "@/types";
import Modal from "@/components/ui/Modal";
import Dropdown from "@/components/ui/Dropdown";

interface ViewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  columns: Column[];
  onEdit: () => void;
  onDelete: () => void;
}

export default function ViewTaskModal({
  isOpen,
  onClose,
  task,
  columns,
  onEdit,
  onDelete,
}: ViewTaskModalProps) {
  const { darkMode, updateTask } = useBoardStore();
  const [localTask, setLocalTask] = useState<Task | null>(null);
  const [status, setStatus] = useState("");

  if (!task) return null;

  const currentTask = localTask || task;
  const currentStatus = status || task.status;

  const calculateCompleted = (subtasks: SubTask[]): number => {
    return subtasks.filter((s) => s.isCompleted).length;
  };

  const handleSubtaskToggle = (subtaskIndex: number) => {
    const updatedTask = {
      ...currentTask,
      subtasks: currentTask.subtasks.map((st, i) =>
        i === subtaskIndex ? { ...st, isCompleted: !st.isCompleted } : st
      ),
    };
    setLocalTask(updatedTask);
    updateTask(updatedTask, currentStatus);
  };

  const handleStatusChange = (newStatus: string) => {
    const updatedTask = { ...currentTask, status: newStatus };
    setLocalTask(updatedTask);
    setStatus(newStatus);
    updateTask(updatedTask, newStatus);
  };

  const handleClose = () => {
    setLocalTask(null);
    setStatus("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className={`modal ${darkMode ? "bg-grey-dark" : "bg-white"}`}>
        <div className="flex gap-2.4">
          <h4
            className={`flex-1 text-lg font-bold leading-lg ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            {currentTask.title}
          </h4>
          <Dropdown
            align="right"
            trigger={
              <button className="self-center outline-none">
                <img
                  src="/images/icon-vertical-ellipsis.svg"
                  alt="options"
                  className="h-8 w-2"
                />
              </button>
            }
          >
            <div
              className={`flex w-[19.2rem] flex-col gap-1.6 rounded-xl p-1.6 shadow-lg ${
                darkMode ? "bg-grey-vdark" : "bg-white"
              }`}
            >
              <button
                onClick={() => {
                  handleClose();
                  onEdit();
                }}
                className="text-left text-ms font-medium leading-ms text-grey-medium"
              >
                Edit Task
              </button>
              <button
                onClick={() => {
                  handleClose();
                  onDelete();
                }}
                className="text-left text-ms font-medium leading-ms text-red"
              >
                Delete Task
              </button>
            </div>
          </Dropdown>
        </div>

        {currentTask.description && (
          <p className="text-ms font-medium leading-ms text-grey-medium">
            {currentTask.description}
          </p>
        )}

        <div>
          <h5
            className={`mb-1.6 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Subtasks ({calculateCompleted(currentTask.subtasks)} of{" "}
            {currentTask.subtasks.length})
          </h5>
          <div className="flex flex-col gap-3">
            {currentTask.subtasks.map((subtask, i) => (
              <button
                key={i}
                onClick={() => handleSubtaskToggle(i)}
                className={`flex items-center gap-1.6 rounded-md p-1.2 hover:bg-purple/25 ${
                  darkMode ? "bg-grey-vdark" : "bg-grey-light"
                }`}
              >
                <input
                  type="checkbox"
                  checked={subtask.isCompleted}
                  readOnly
                  className={`h-1.6 w-1.6 rounded border-grey-medium/25 checked:text-purple focus:ring-transparent focus:ring-offset-0 ${
                    darkMode ? "bg-grey-dark" : ""
                  }`}
                />
                <span
                  className={`text-left text-sm font-bold leading-sm ${
                    darkMode ? "text-white" : "text-black"
                  } ${subtask.isCompleted ? "line-through opacity-50" : ""}`}
                >
                  {subtask.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col space-y-3">
          <h5
            className={`mb-1.6 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Current Status
          </h5>
          <select
            value={currentStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            className={`block w-full rounded-lg border border-grey-medium/25 px-2 py-4 text-sm ${
              darkMode ? "bg-grey-vdark text-white" : "bg-white"
            }`}
          >
            {columns.map((col) => (
              <option key={col.name} value={col.name}>
                {col.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Modal>
  );
}
