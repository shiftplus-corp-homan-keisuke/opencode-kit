"use client";

import { Task, SubTask, Column } from "@/types";
import { useState } from "react";

interface TaskModalProps {
  task: Task | null;
  darkMode: boolean;
  columns: Column[];
  editMode: boolean;
  onClose: (task: Task | null) => void;
}

interface SubtaskForm {
  title: string;
  isCompleted: boolean;
}

export default function TaskModal({ task, darkMode, columns, editMode, onClose }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [status, setStatus] = useState(task?.status || columns[0]?.name || "");
  const [subtasks, setSubtasks] = useState<SubtaskForm[]>(
    task?.subtasks?.length
      ? task.subtasks.map((s) => ({ title: s.title, isCompleted: s.isCompleted }))
      : [{ title: "", isCompleted: false }, { title: "", isCompleted: false }]
  );
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const addSubtask = () => setSubtasks([...subtasks, { title: "", isCompleted: false }]);

  const removeSubtask = (idx: number) => setSubtasks(subtasks.filter((_, i) => i !== idx));

  const updateSubtask = (idx: number, value: string) => {
    const next = [...subtasks];
    next[idx] = { ...next[idx], title: value };
    setSubtasks(next);
  };

  const submit = () => {
    const newErrors: Record<string, boolean> = {};
    if (!title.trim()) newErrors.title = true;
    subtasks.forEach((s, i) => {
      if (!s.title.trim()) newErrors[`sub_${i}`] = true;
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const result: Task = {
      title,
      description,
      status,
      subtasks: subtasks.map((s) => ({ title: s.title, isCompleted: s.isCompleted })),
    };

    if (editMode && task) {
      onClose({ ...task, ...result });
    } else {
      onClose(result);
    }
  };

  return (
    <div className={`modal ${darkMode ? "bg-grey-dark" : "bg-white"}`}>
      <h4 className={`text-lg font-bold ${darkMode ? "text-white" : "text-black"}`}>
        {editMode ? "Edit Task" : "Add New Task"}
      </h4>

      <div className="flex flex-col">
        <h5 className={`mb-0.8 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>Title</h5>
        <div className="relative">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g Take coffee break"
            className={`main-control h-16 ${darkMode ? "text-white" : "text-black"} ${errors.title ? "main-control-error" : ""}`}
          />
          {errors.title && <span className="main-error">Can&apos;t be empty</span>}
        </div>
      </div>

      <div className="flex flex-col">
        <h5 className={`mb-0.8 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>Description</h5>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. It's always good to take a break. This 15 minute break will recharge the batteries a little."
          className={`main-control h-[11.2rem] resize-none ${darkMode ? "text-white" : "text-black"}`}
        />
      </div>

      <div>
        <h5 className={`mb-0.8 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>Subtasks</h5>
        <div className="flex flex-col gap-1.2">
          {subtasks.map((sub, i) => (
            <div key={i} className="flex gap-1.6">
              <div className="relative flex-1">
                <input
                  value={sub.title}
                  onChange={(e) => updateSubtask(i, e.target.value)}
                  className={`main-control h-16 ${darkMode ? "text-white" : "text-black"} ${errors[`sub_${i}`] ? "main-control-error" : ""}`}
                />
                {errors[`sub_${i}`] && <span className="main-error">Can&apos;t be empty</span>}
              </div>
              <button type="button" className="marker" onClick={() => removeSubtask(i)}>
                <img src="/images/icon-cross.svg" alt="remove" className="idle h-6 w-6" />
                <img src="/images/icon-cross-hover.svg" alt="remove" className="cover h-6 w-6" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addSubtask}
            className={`btn btn-sm ${darkMode ? "btn-secondary-dark" : "btn-secondary"}`}
          >
            + Add New Subtask
          </button>
        </div>
      </div>

      <div>
        <h5 className={`mb-1.6 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>Current Status</h5>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`w-full rounded-lg border border-grey-medium/25 px-2 py-4 text-sm ${darkMode ? "bg-grey-vdark text-white" : "bg-white text-black"}`}
        >
          {columns.map((col) => (
            <option key={col.name} value={col.name}>{col.name}</option>
          ))}
        </select>
      </div>

      <button onClick={submit} className="btn btn-sm btn-primary">
        {editMode ? "Save Changes" : "Create Task"}
      </button>
    </div>
  );
}
