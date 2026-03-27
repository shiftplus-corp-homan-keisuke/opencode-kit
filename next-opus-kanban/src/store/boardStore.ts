"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Board, Task } from "@/types";

interface BoardState {
  boards: Board[];
  currentIdx: number;
  darkMode: boolean;
  isSidebarOpen: boolean;
  isLoaded: boolean;

  setBoards: (boards: Board[]) => void;
  selectBoard: (idx: number) => void;
  addBoard: (board: Board) => void;
  editBoard: (updatedBoard: Board) => void;
  deleteBoard: () => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task, columnName: string) => void;
  deleteTask: (task: Task) => void;
  reorderBoard: (board: Board) => void;
  toggleDarkMode: (enabled: boolean) => void;
  toggleSidebar: (open: boolean) => void;
  getActiveBoard: () => Board | null;
  setLoaded: () => void;
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      boards: [],
      currentIdx: 0,
      darkMode: false,
      isSidebarOpen: true,
      isLoaded: false,

      setLoaded: () => set({ isLoaded: true }),

      setBoards: (boards) => set({ boards }),

      selectBoard: (idx) => set({ currentIdx: idx }),

      getActiveBoard: () => {
        const { boards, currentIdx } = get();
        return boards.length > 0 ? boards[currentIdx] : null;
      },

      addBoard: (board) =>
        set((state) => ({
          boards: [...state.boards, board],
          currentIdx: state.boards.length,
        })),

      editBoard: (updatedBoard) =>
        set((state) => ({
          boards: state.boards.map((board, idx) =>
            idx === state.currentIdx ? updatedBoard : board
          ),
        })),

      deleteBoard: () =>
        set((state) => {
          const newBoards = state.boards.filter(
            (_, idx) => idx !== state.currentIdx
          );
          return {
            boards: newBoards,
            currentIdx: newBoards.length > 0 ? 0 : 0,
          };
        }),

      addTask: (task) =>
        set((state) => ({
          boards: state.boards.map((board, idx) =>
            idx === state.currentIdx
              ? {
                  ...board,
                  columns: board.columns.map((column) => ({
                    ...column,
                    tasks:
                      column.name === task.status
                        ? [...column.tasks, task]
                        : column.tasks,
                  })),
                }
              : board
          ),
        })),

      updateTask: (task, columnName) =>
        set((state) => {
          const activeBoard = state.boards[state.currentIdx];
          if (!activeBoard) return state;

          const currentColumnName = activeBoard.columns
            .filter((col) => col.tasks.some((t) => t.title === task.title))
            .map((col) => col.name)[0];

          return {
            boards: state.boards.map((board, idx) => {
              if (idx !== state.currentIdx) return board;

              if (currentColumnName === columnName) {
                return {
                  ...board,
                  columns: board.columns.map((column) => ({
                    ...column,
                    tasks: column.tasks.map((t) =>
                      t.title === task.title ? { ...task } : t
                    ),
                  })),
                };
              } else {
                return {
                  ...board,
                  columns: board.columns.map((column) => {
                    if (column.name === columnName) {
                      return {
                        ...column,
                        tasks: [...column.tasks, task],
                      };
                    } else if (column.name === currentColumnName) {
                      return {
                        ...column,
                        tasks: column.tasks.filter(
                          (t) => t.title !== task.title
                        ),
                      };
                    }
                    return column;
                  }),
                };
              }
            }),
          };
        }),

      deleteTask: (deleteTask) =>
        set((state) => ({
          boards: state.boards.map((board, idx) =>
            idx === state.currentIdx
              ? {
                  ...board,
                  columns: board.columns.map((column) => ({
                    ...column,
                    tasks: column.tasks.filter(
                      (task) => task.title !== deleteTask.title
                    ),
                  })),
                }
              : board
          ),
        })),

      reorderBoard: (updatedBoard) =>
        set((state) => ({
          boards: state.boards.map((board, idx) =>
            idx === state.currentIdx ? updatedBoard : board
          ),
        })),

      toggleDarkMode: (enabled) => set({ darkMode: enabled }),

      toggleSidebar: (open) => set({ isSidebarOpen: open }),
    }),
    {
      name: "kanban-storage",
      partialize: (state) => ({
        boards: state.boards,
        currentIdx: state.currentIdx,
        darkMode: state.darkMode,
      }),
    }
  )
);
