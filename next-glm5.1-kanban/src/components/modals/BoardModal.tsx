"use client";

import { Board } from "@/types";
import { useState } from "react";

interface BoardModalProps {
  board: Board | null;
  darkMode: boolean;
  onClose: (board: Board | null) => void;
}

interface ColumnForm {
  name: string;
  tasks: never[];
}

export default function BoardModal({ board, darkMode, onClose }: BoardModalProps) {
  const isEdit = !!board?.name;
  const [name, setName] = useState(board?.name || "");
  const [columns, setColumns] = useState<ColumnForm[]>(
    board?.columns?.length
      ? board.columns.map((c) => ({ name: c.name, tasks: [] }))
      : [{ name: "Todo", tasks: [] }, { name: "Doing", tasks: [] }]
  );
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const addColumn = () => setColumns([...columns, { name: "", tasks: [] }]);

  const removeColumn = (idx: number) => setColumns(columns.filter((_, i) => i !== idx));

  const updateColumn = (idx: number, value: string) => {
    const next = [...columns];
    next[idx] = { ...next[idx], name: value };
    setColumns(next);
  };

  const submit = () => {
    const newErrors: Record<string, boolean> = {};
    if (!name.trim()) newErrors.name = true;
    columns.forEach((col, i) => {
      if (!col.name.trim()) newErrors[`col_${i}`] = true;
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    if (isEdit && board) {
      onClose({
        name,
        columns: columns.map((col, i) => ({
          name: col.name,
          tasks: board.columns[i]?.tasks || [],
        })),
      });
    } else {
      onClose({ name, columns: columns.map((col) => ({ name: col.name, tasks: [] })) });
    }
  };

  return (
    <div className={`modal ${darkMode ? "bg-grey-dark" : "bg-white"}`}>
      <h4 className={`text-lg font-bold ${darkMode ? "text-white" : "text-black"}`}>
        {isEdit ? "Edit Board" : "Add New Board"}
      </h4>

      <div className="flex flex-col">
        <h5 className={`mb-0.8 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>Board Name</h5>
        <div className="relative">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g Web Design"
            className={`main-control h-16 ${darkMode ? "text-white" : "text-black"} ${errors.name ? "main-control-error" : ""}`}
          />
          {errors.name && <span className="main-error">Can&apos;t be empty</span>}
        </div>
      </div>

      <div>
        <h5 className={`mb-0.8 text-sm font-bold ${darkMode ? "text-white" : "text-grey-medium"}`}>Board Columns</h5>
        <div className="flex flex-col gap-1.2">
          {columns.map((col, i) => (
            <div key={i} className="flex gap-1.6">
              <div className="relative flex-1">
                <input
                  value={col.name}
                  onChange={(e) => updateColumn(i, e.target.value)}
                  className={`main-control h-16 ${darkMode ? "text-white" : "text-black"} ${errors[`col_${i}`] ? "main-control-error" : ""}`}
                />
                {errors[`col_${i}`] && <span className="main-error">Can&apos;t be empty</span>}
              </div>
              {i !== 0 && (
                <button type="button" className="marker" onClick={() => removeColumn(i)}>
                  <img src="/images/icon-cross.svg" alt="remove" className="idle h-6 w-6" />
                  <img src="/images/icon-cross-hover.svg" alt="remove" className="cover h-6 w-6" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addColumn}
            className={`btn btn-sm ${darkMode ? "btn-secondary-dark" : "btn-secondary"}`}
          >
            + Add New Column
          </button>
        </div>
      </div>

      <button onClick={submit} className="btn btn-sm btn-primary">
        {isEdit ? "Save Changes" : "Create New Board"}
      </button>
    </div>
  );
}
