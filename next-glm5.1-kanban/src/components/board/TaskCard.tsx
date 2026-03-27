"use client";

import { Task, SubTask } from "@/types";

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const completed = task.subtasks.filter((s: SubTask) => s.isCompleted).length;

  return (
    <div
      onClick={onClick}
      className="relative cursor-pointer rounded-xl bg-white px-1.6 py-[2.3rem] text-black shadow-md hover:text-purple dark:bg-grey-dark dark:text-white hover:dark:text-purple"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") onClick(); }}
    >
      <h2 className="mb-3 w-96 text-md font-bold">{task.title}</h2>
      <p className="text-sm font-bold text-grey-medium">
        {completed} of {task.subtasks.length} subtask{task.subtasks.length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
