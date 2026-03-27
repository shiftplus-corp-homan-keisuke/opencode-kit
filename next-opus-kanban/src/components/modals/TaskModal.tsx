"use client";

import { useState, useEffect } from "react";
import { useBoardStore } from "@/store/boardStore";
import { Task, SubTask, Column } from "@/types";
import Modal from "@/components/ui/Modal";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
  columns: Column[];
}

export default function TaskModal({
  isOpen,
  onClose,
  task,
  columns,
}: TaskModalProps) {
  const { darkMode, addTask, updateTask } = useBoardStore();
  const isEditMode = !!task;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [subtasks, setSubtasks] = useState<SubTask[]>([
    { title: "", isCompleted: false },
    { title: "", isCompleted: false },
  ]);
  const [errors, setErrors] = useState<{ title?: boolean; subtasks?: number[] }>(
    {}
  );

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setSubtasks(task.subtasks.length > 0 ? task.subtasks : [{ title: "", isCompleted: false }]);
    } else {
      setTitle("");
      setDescription("");
      setStatus(columns[0]?.name || "");
      setSubtasks([
        { title: "", isCompleted: false },
        { title: "", isCompleted: false },
      ]);
    }
    setErrors({});
  }, [task, isOpen, columns]);

  const addSubtask = () => {
    setSubtasks([...subtasks, { title: "", isCompleted: false }]);
  };

  const removeSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const updateSubtaskTitle = (index: number, value: string) => {
    setSubtasks(
      subtasks.map((st, i) => (i === index ? { ...st, title: value } : st))
    );
  };

  const validate = () => {
    const newErrors: { title?: boolean; subtasks?: number[] } = {};
    if (!title.trim()) newErrors.title = true;
    const subtaskErrors = subtasks
      .map((st, i) => (!st.title.trim() ? i : -1))
      .filter((i) => i >= 0);
    if (subtaskErrors.length > 0) newErrors.subtasks = subtaskErrors;
    setErrors(newErrors);
    return !newErrors.title && !newErrors.subtasks?.length;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const taskData: Task = {
      title,
      description,
      status,
      subtasks: subtasks.filter((st) => st.title.trim()),
    };

    if (isEditMode) {
      updateTask(taskData, status);
    } else {
      addTask(taskData);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        className={`modal ${darkMode ? "bg-grey-dark" : "bg-white"}`}
      >
        <h4
          className={`text-lg font-bold leading-lg ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          {isEditMode ? "Edit Task" : "Add New Task"}
        </h4>

        <div className="flex flex-col">
          <h5
            className={`mb-0.8 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Title
          </h5>
          <div className="relative">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g Take coffee break"
              className={`main-control h-16 ${
                darkMode ? "text-white" : "text-black"
              } ${errors.title ? "main-control-error" : ""}`}
            />
            {errors.title && (
              <span className="main-error">Can&apos;t be empty</span>
            )}
          </div>
        </div>

        <div className="flex flex-col">
          <h5
            className={`mb-0.8 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Description
          </h5>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. It's always good to take a break. This 15 minute break will recharge the batteries a little."
            className={`main-control h-[11.2rem] resize-none ${
              darkMode ? "text-white" : "text-black"
            }`}
          />
        </div>

        <div>
          <h5
            className={`mb-0.8 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Subtasks
          </h5>
          <div className="flex flex-col gap-1.2">
            {subtasks.map((st, i) => (
              <div key={i} className="flex gap-1.6">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={st.title}
                    onChange={(e) => updateSubtaskTitle(i, e.target.value)}
                    className={`main-control h-16 ${
                      darkMode ? "text-white" : "text-black"
                    } ${errors.subtasks?.includes(i) ? "main-control-error" : ""}`}
                  />
                  {errors.subtasks?.includes(i) && (
                    <span className="main-error">Can&apos;t be empty</span>
                  )}
                </div>
                <button
                  type="button"
                  className="marker"
                  onClick={() => removeSubtask(i)}
                >
                  <img
                    src="/images/icon-cross.svg"
                    alt="remove"
                    className="idle h-6 w-6"
                  />
                  <img
                    src="/images/icon-cross-hover.svg"
                    alt="remove"
                    className="cover h-6 w-6"
                  />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addSubtask}
              className={`btn btn-sm ${
                darkMode ? "btn-secondary-dark" : "btn-secondary"
              }`}
            >
              + Add New Subtask
            </button>
          </div>
        </div>

        <div>
          <h5
            className={`mb-1.6 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Status
          </h5>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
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

        <button type="submit" className="btn btn-sm btn-primary">
          {isEditMode ? "Save Changes" : "Create Task"}
        </button>
      </form>
    </Modal>
  );
}
