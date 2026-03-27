"use client";

import { Task, SubTask, Column, TaskOption } from "@/types";
import { useState, useEffect } from "react";
import Image from "next/image";
import DropdownMenu from "../DropdownMenu";

interface ViewTaskModalProps {
  task: Task;
  columns: Column[];
  darkMode: boolean;
  onClose: (result: TaskOption | null, taskData?: Task, statusName?: string) => void;
}

export default function ViewTaskModal({ task, columns, darkMode, onClose }: ViewTaskModalProps) {
  const [taskData, setTaskData] = useState<Task>({ ...task, subtasks: [...task.subtasks] });
  const [activeStatus, setActiveStatus] = useState<string>(() => {
    const col = columns.find((c) => c.tasks.some((t) => t.title === task.title));
    return col?.name || task.status;
  });

  useEffect(() => {
    setTaskData({ ...task, subtasks: [...task.subtasks] });
    const col = columns.find((c) => c.tasks.some((t) => t.title === task.title));
    setActiveStatus(col?.name || task.status);
  }, [task, columns]);

  const toggleSubtask = (idx: number) => {
    setTaskData((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((s, i) =>
        i === idx ? { ...s, isCompleted: !s.isCompleted } : s
      ),
    }));
  };

  const changeStatus = (newStatus: string) => {
    setTaskData((prev) => ({ ...prev, status: newStatus }));
    setActiveStatus(newStatus);
  };

  const completed = taskData.subtasks.filter((s: SubTask) => s.isCompleted).length;

  const handleClose = () => {
    onClose(null, taskData, activeStatus);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={handleClose}>
      <div className={`modal ${darkMode ? "bg-grey-dark" : "bg-white"}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-2.4">
          <h4 className={`flex-1 text-lg font-bold ${darkMode ? "text-white" : "text-black"}`}>
            {taskData.title}
          </h4>
          <DropdownMenu>
            {(close) => (
              <>
                <button
                  onClick={() => { onClose(TaskOption.Edit); close(); }}
                  className="text-left text-ms font-medium text-grey-medium"
                >
                  Edit Task
                </button>
                <button
                  onClick={() => { onClose(TaskOption.Delete); close(); }}
                  className="text-left text-ms font-medium text-red"
                >
                  Delete Task
                </button>
              </>
            )}
          </DropdownMenu>
        </div>

        {taskData.description && (
          <p className="text-ms font-medium text-grey-medium">{taskData.description}</p>
        )}

        <div>
          <h5 className={`mb-1.6 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>
            Subtasks ({completed} of {taskData.subtasks.length})
          </h5>
          <div className="flex flex-col gap-[0.8rem]">
            {taskData.subtasks.map((subtask, i) => (
              <button
                key={i}
                onClick={() => toggleSubtask(i)}
                className={`flex items-center gap-1.6 rounded-md p-1.2 hover:bg-purple/25 ${darkMode ? "bg-grey-vdark" : "bg-grey-light"}`}
              >
                <input
                  type="checkbox"
                  checked={subtask.isCompleted}
                  onChange={() => {}}
                  className="h-[1.6rem] w-[1.6rem] rounded border-grey-medium/25 checked:text-purple focus:ring-transparent focus:ring-offset-0"
                />
                <span
                  className={`text-left text-sm font-bold ${
                    subtask.isCompleted ? "line-through opacity-50" : ""
                  } ${darkMode ? "text-white" : "text-black"}`}
                >
                  {subtask.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col space-y-3">
          <h5 className={`mb-1.6 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>
            Current Status
          </h5>
          <select
            value={activeStatus}
            onChange={(e) => changeStatus(e.target.value)}
            className={`w-full rounded-lg border border-grey-medium/25 px-2 py-4 text-sm ${darkMode ? "bg-grey-vdark text-white" : "bg-white text-black"}`}
          >
            {columns.map((col) => (
              <option key={col.name} value={col.name}>{col.name}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
