"use client";

import { useBoardStore } from "@/store/boardStore";
import Modal from "@/components/ui/Modal";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  isBoard: boolean;
  onConfirm: () => void;
}

export default function DeleteModal({
  isOpen,
  onClose,
  name,
  isBoard,
  onConfirm,
}: DeleteModalProps) {
  const { darkMode } = useBoardStore();

  const handleDelete = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div
        className={`flex w-34.3 flex-col gap-2.4 rounded-lg p-3.2 sm:w-48 ${
          darkMode ? "bg-grey-dark" : "bg-white"
        }`}
      >
        <h4 className="text-lg font-bold leading-lg text-red">
          Delete this {isBoard ? "board" : "task"}?
        </h4>
        <p className="text-ms font-medium leading-ms text-grey-medium">
          {isBoard ? (
            <>
              Are you sure you want to delete the &apos;{name}&apos; board? This
              action will remove all columns and tasks and cannot be reversed.
            </>
          ) : (
            <>
              Are you sure you want to delete the &apos;{name}&apos; task and its
              subtasks? This action cannot be reversed.
            </>
          )}
        </p>
        <div className="flex h-[9.6rem] flex-col gap-1.6 sm:h-auto sm:flex-row">
          <button
            onClick={handleDelete}
            className="btn btn-sm btn-destructive flex-1"
          >
            Delete
          </button>
          <button
            onClick={onClose}
            className={`btn btn-sm flex-1 ${
              darkMode ? "btn-secondary-dark" : "btn-secondary"
            }`}
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
