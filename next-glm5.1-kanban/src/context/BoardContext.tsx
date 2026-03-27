"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { Board, Task } from "@/types";
import initialData from "@/data/data.json";

interface BoardContextType {
  boards: Board[];
  currentIdx: number;
  activeBoard: Board | null;
  selectBoard: (idx: number) => void;
  addBoard: (board: Board) => void;
  editBoard: (board: Board) => void;
  deleteBoard: () => void;
  addTask: (task: Task) => void;
  updateTask: (data: { task: Task; columnName: string }) => void;
  deleteTask: (task: Task) => void;
}

const BoardContext = createContext<BoardContextType | null>(null);

export function useBoardContext() {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error("useBoardContext must be used within BoardProvider");
  return ctx;
}

export function BoardProvider({ children }: { children: ReactNode }) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("boards");
    if (stored) {
      setBoards(JSON.parse(stored));
    } else {
      setBoards(initialData.boards);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("boards", JSON.stringify(boards));
    }
  }, [boards, loaded]);

  const activeBoard = boards.length > 0 ? boards[currentIdx] : null;

  const selectBoard = useCallback((idx: number) => setCurrentIdx(idx), []);

  const addBoard = useCallback((board: Board) => {
    setBoards((prev) => {
      const next = [...prev, board];
      setCurrentIdx(next.length - 1);
      return next;
    });
  }, []);

  const editBoard = useCallback((updated: Board) => {
    setBoards((prev) =>
      prev.map((b, i) => (i === currentIdx ? { ...updated } : b))
    );
  }, [currentIdx]);

  const deleteBoard = useCallback(() => {
    setBoards((prev) => {
      const next = prev.filter((_, i) => i !== currentIdx);
      if (next.length > 0) setCurrentIdx(0);
      return next;
    });
  }, [currentIdx]);

  const addTask = useCallback((task: Task) => {
    setBoards((prev) =>
      prev.map((b, i) =>
        i === currentIdx
          ? {
              ...b,
              columns: b.columns.map((col) => ({
                ...col,
                tasks: col.name === task.status ? [...col.tasks, task] : col.tasks,
              })),
            }
          : b
      )
    );
  }, [currentIdx]);

  const updateTask = useCallback(({ task, columnName }: { task: Task; columnName: string }) => {
    setBoards((prev) =>
      prev.map((b, i) => {
        if (i !== currentIdx) return b;

        const currentColName = b.columns
          .map((col) => ({ ...col, tasks: col.tasks.filter((t) => t.title === task.title) }))
          .filter((col) => col.tasks.length > 0)
          .map((col) => col.name)[0];

        if (currentColName === columnName) {
          return {
            ...b,
            columns: b.columns.map((col) => ({
              ...col,
              tasks: col.tasks.map((t) => (t.title === task.title ? { ...task } : t)),
            })),
          };
        }

        return {
          ...b,
          columns: b.columns.map((col) => {
            if (col.name === columnName) {
              return { ...col, tasks: [...col.tasks, task] };
            }
            if (col.name === currentColName) {
              return { ...col, tasks: col.tasks.filter((t) => t.title !== task.title) };
            }
            return col;
          }),
        };
      })
    );
  }, [currentIdx]);

  const deleteTask = useCallback((task: Task) => {
    setBoards((prev) =>
      prev.map((b, i) =>
        i === currentIdx
          ? {
              ...b,
              columns: b.columns.map((col) => ({
                ...col,
                tasks: col.tasks.filter((t) => t !== task),
              })),
            }
          : b
      )
    );
  }, [currentIdx]);

  if (!loaded) return null;

  return (
    <BoardContext.Provider
      value={{
        boards,
        currentIdx,
        activeBoard,
        selectBoard,
        addBoard,
        editBoard,
        deleteBoard,
        addTask,
        updateTask,
        deleteTask,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}
