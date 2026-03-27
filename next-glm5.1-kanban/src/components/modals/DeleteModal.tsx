"use client";

interface DeleteModalProps {
  name: string;
  isBoard: boolean;
  darkMode: boolean;
  onClose: (confirmed: boolean) => void;
}

export default function DeleteModal({ name, isBoard, darkMode, onClose }: DeleteModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={() => onClose(false)}>
      <div className={`flex w-34.3 flex-col gap-2.4 rounded-lg p-3.2 sm:w-48 ${darkMode ? "bg-grey-dark" : "bg-white"}`} onClick={(e) => e.stopPropagation()}>
        <h4 className="text-lg font-bold text-red">
          Delete this {isBoard ? "board" : "task"}?
        </h4>
        <p className="text-ms font-medium text-grey-medium">
          {isBoard
            ? `Are you sure you want to delete the '${name}' board? This action will remove all columns and tasks and cannot be reversed.`
            : `Are you sure you want to delete the '${name}' task and its subtasks? This action cannot be reversed.`}
        </p>
        <div className="flex h-[9.6rem] flex-col gap-1.6 sm:h-auto sm:flex-row">
          <button onClick={() => onClose(true)} className="btn btn-sm btn-destructive flex-1">
            Delete
          </button>
          <button
            onClick={() => onClose(false)}
            className={`btn btn-sm flex-1 ${darkMode ? "btn-secondary-dark" : "btn-secondary"}`}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
