"use client";

import { Task, SubTask } from "@/types";

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const calculateCompleted = (subtasks: SubTask[]): number => {
    return subtasks.filter((s) => s.isCompleted).length;
  };

  return (
    <div
      onClick={onClick}
      onKeyUp={(e) => e.key === "Enter" && onClick()}
      tabIndex={0}
      className="relative cursor-pointer rounded-xl bg-white px-1.6 py-[2.3rem] text-black shadow-md hover:text-purple dark:bg-grey-dark dark:text-white hover:dark:text-purple"
    >
      <h2 className="mb-3 w-96 text-md font-bold leading-md">{task.title}</h2>
      <p className="text-sm font-bold leading-sm text-grey-medium">
        {calculateCompleted(task.subtasks)} of {task.subtasks.length} subtask
        {task.subtasks.length > 1 ? "s" : ""}
      </p>
    </div>
  );
}
