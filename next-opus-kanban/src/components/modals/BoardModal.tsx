"use client";

import { useState, useEffect } from "react";
import { useBoardStore } from "@/store/boardStore";
import { Board, Column } from "@/types";
import Modal from "@/components/ui/Modal";

interface BoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  board?: Board | null;
}

export default function BoardModal({ isOpen, onClose, board }: BoardModalProps) {
  const { darkMode, addBoard, editBoard } = useBoardStore();
  const isEditMode = !!board?.name;

  const [name, setName] = useState("");
  const [columns, setColumns] = useState<{ name: string; tasks: never[] }[]>([
    { name: "Todo", tasks: [] },
    { name: "Doing", tasks: [] },
  ]);
  const [errors, setErrors] = useState<{ name?: boolean; columns?: number[] }>({});

  useEffect(() => {
    if (board?.name) {
      setName(board.name);
      setColumns(
        board.columns.map((col) => ({ name: col.name, tasks: [] }))
      );
    } else {
      setName("");
      setColumns([
        { name: "Todo", tasks: [] },
        { name: "Doing", tasks: [] },
      ]);
    }
    setErrors({});
  }, [board, isOpen]);

  const addColumn = () => {
    setColumns([...columns, { name: "", tasks: [] }]);
  };

  const removeColumn = (index: number) => {
    setColumns(columns.filter((_, i) => i !== index));
  };

  const updateColumn = (index: number, value: string) => {
    setColumns(columns.map((col, i) => (i === index ? { ...col, name: value } : col)));
  };

  const validate = () => {
    const newErrors: { name?: boolean; columns?: number[] } = {};
    if (!name.trim()) newErrors.name = true;
    const columnErrors = columns
      .map((col, i) => (!col.name.trim() ? i : -1))
      .filter((i) => i >= 0);
    if (columnErrors.length > 0) newErrors.columns = columnErrors;
    setErrors(newErrors);
    return !newErrors.name && !newErrors.columns?.length;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEditMode && board) {
      const updatedBoard: Board = {
        ...board,
        name,
        columns: columns.map((col, i) => ({
          name: col.name,
          tasks: board.columns[i]?.tasks || [],
        })),
      };
      editBoard(updatedBoard);
    } else {
      const newBoard: Board = {
        name,
        columns: columns.map((col) => ({ name: col.name, tasks: [] })),
      };
      addBoard(newBoard);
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
          {isEditMode ? "Edit Board" : "Add New Board"}
        </h4>

        <div className="flex flex-col">
          <h5
            className={`mb-0.8 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Board Name
          </h5>
          <div className="relative">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g Web Design"
              className={`main-control h-16 ${
                darkMode ? "text-white" : "text-black"
              } ${errors.name ? "main-control-error" : ""}`}
            />
            {errors.name && <span className="main-error">Can&apos;t be empty</span>}
          </div>
        </div>

        <div>
          <h5
            className={`mb-0.8 text-sm font-bold leading-sm ${
              darkMode ? "text-white" : "text-grey-medium"
            }`}
          >
            Board Columns
          </h5>
          <div className="flex flex-col gap-1.2">
            {columns.map((col, i) => (
              <div key={i} className="flex gap-1.6">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={col.name}
                    onChange={(e) => updateColumn(i, e.target.value)}
                    className={`main-control h-16 ${
                      darkMode ? "text-white" : "text-black"
                    } ${errors.columns?.includes(i) ? "main-control-error" : ""}`}
                  />
                  {errors.columns?.includes(i) && (
                    <span className="main-error">Can&apos;t be empty</span>
                  )}
                </div>
                {i !== 0 && (
                  <button type="button" className="marker" onClick={() => removeColumn(i)}>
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
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addColumn}
              className={`btn btn-sm ${
                darkMode ? "btn-secondary-dark" : "btn-secondary"
              }`}
            >
              + Add New Column
            </button>
          </div>
        </div>

        <button type="submit" className="btn btn-sm btn-primary">
          {isEditMode ? "Save Changes" : "Create New Board"}
        </button>
      </form>
    </Modal>
  );
}
