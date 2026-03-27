import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Board, Column, Task, SubTask } from './types';

// =============================================================================
// Types & Constants
// =============================================================================
type PersistedState = Pick<KanbanStore, 'boards' | 'activeBoardIndex'>;

const STORAGE_KEY = 'kanban-storage';
const STORAGE_VERSION = 1;

interface KanbanStore {
  // State
  boards: Board[];
  activeBoardIndex: number;
  isLoading: boolean;
  error: string | null;
  hasInitialized: boolean;

  // Actions - State mutations
  loadBoards: (boards: Board[]) => void;
  setActiveBoard: (index: number) => void;
  addTask: (columnIndex: number, task: Task) => void;
  updateTask: (columnIndex: number, taskIndex: number, task: Partial<Task>) => void;
  deleteTask: (columnIndex: number, taskIndex: number) => void;
  moveTask: (fromColumn: number, toColumn: number, taskIndex: number) => void;
  toggleSubTask: (columnIndex: number, taskIndex: number, subTaskIndex: number) => void;
  clearError: () => void;

  // Actions - Async initialization
  initBoards: () => Promise<void>;
  // Drag state helper for computing target index while dragging
  _dragOver?: { toCol?: number; toIndex?: number } | null;
  _setDragOver?: (payload: { toCol?: number; toIndex?: number } | null) => void;
  // Internal helper to ensure ids
  _ensureIds?: () => void;
}

// =============================================================================
// Helper: Check if persisted storage is empty
// =============================================================================
const isStorageEmpty = (): boolean => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw);
    return !parsed?.state?.boards || parsed.state.boards.length === 0;
  } catch {
    return true;
  }
};

// =============================================================================
// Helper: Fetch boards from data.json
// =============================================================================
const fetchBoardsFromDataJson = async (): Promise<Board[]> => {
  const response = await fetch('/data.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch data.json: ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  return data.boards ?? [];
};

// =============================================================================
// Store Definition with Persistence
// =============================================================================
const createKanbanStore = () =>
  create<KanbanStore>()(
      persist(
        (set, get) => ({
        // Initial state
        boards: [],
        activeBoardIndex: 0,
        isLoading: false,
        error: null,
        hasInitialized: false,

        // State mutations
        loadBoards: (boards) => set({ boards, isLoading: false, error: null }),

        setActiveBoard: (index) =>
          set((state) => ({
            activeBoardIndex: index < 0 || index >= state.boards.length ? 0 : index,
          })),

  addTask: (columnIndex, task) =>
    set((state) => {
      const boards = [...state.boards];
      const activeBoard = boards[state.activeBoardIndex];
      if (activeBoard?.columns[columnIndex]) {
        // Ensure task has an id
        const taskWithId = { ...task, id: task.id ?? `t-${Date.now()}-${Math.random().toString(36).slice(2,8)}` };
        activeBoard.columns[columnIndex].tasks.push(taskWithId);
      }
      return { boards };
    }),

        updateTask: (columnIndex, taskIndex, updates) =>
          set((state) => {
            const boards = [...state.boards];
            const activeBoard = boards[state.activeBoardIndex];
            const task = activeBoard?.columns[columnIndex]?.tasks[taskIndex];
            if (task) {
              Object.assign(task, updates);
            }
            return { boards };
          }),

        deleteTask: (columnIndex, taskIndex) =>
          set((state) => {
            const boards = [...state.boards];
            const activeBoard = boards[state.activeBoardIndex];
            if (activeBoard?.columns[columnIndex]) {
              activeBoard.columns[columnIndex].tasks.splice(taskIndex, 1);
            }
            return { boards };
          }),

  moveTask: (fromColumn, toColumn, taskIndex, toIndex) =>
    set((state) => {
      const boards = state.boards.map((b) => ({
        ...b,
        columns: b.columns.map((c) => ({ ...c, tasks: [...c.tasks] })),
      }));
      const activeBoard = boards[state.activeBoardIndex];
      if (!activeBoard) return state;

      const fromCol = activeBoard.columns[fromColumn];
      const toCol = activeBoard.columns[toColumn];
      if (!fromCol || !toCol) return state;

      // Bounds check
      const fromIdx = Math.max(0, Math.min(taskIndex, fromCol.tasks.length - 1));
      const [task] = fromCol.tasks.splice(fromIdx, 1);
      if (!task) return { boards };

      if (typeof toIndex === 'number') {
        const insertAt = Math.max(0, Math.min(toIndex, toCol.tasks.length));
        toCol.tasks.splice(insertAt, 0, task);
      } else {
        toCol.tasks.push(task);
      }

      return { boards };
    }),

        toggleSubTask: (columnIndex, taskIndex, subTaskIndex) =>
          set((state) => {
            const boards = [...state.boards];
            const activeBoard = boards[state.activeBoardIndex];
            const subtask = activeBoard?.columns[columnIndex]?.tasks[taskIndex]?.subtasks[subTaskIndex];
            if (subtask) {
              subtask.isCompleted = !subtask.isCompleted;
            }
            return { boards };
          }),

        // Utility: assign stable ids to boards/columns/tasks when loading raw data
        _ensureIds: () =>
          set((state) => {
            const boards = state.boards.map((b, bi) => ({
              id: b.id ?? `b-${bi}-${Date.now()}`,
              ...b,
              columns: b.columns.map((c, ci) => ({
                id: c.id ?? `c-${bi}-${ci}-${Date.now()}`,
                ...c,
                tasks: c.tasks.map((t, ti) => ({ id: t.id ?? `t-${bi}-${ci}-${ti}-${Date.now()}`, ...t })),
              })),
            }));
            return { boards } as any;
          }),

        clearError: () => set({ error: null }),

        // Async initialization
        initBoards: async () => {
          const state = get();
          if (state.hasInitialized) return;

          // Only fetch if storage is empty
          if (!isStorageEmpty()) {
            set({ hasInitialized: true });
            return;
          }

          try {
            set({ isLoading: true, error: null });
            const boards = await fetchBoardsFromDataJson();
            set({ boards, isLoading: false, hasInitialized: true });
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to load boards';
            set({ error: message, isLoading: false, hasInitialized: true });
          }
        },
        _dragOver: null,
        _setDragOver: (payload) => set({ _dragOver: payload }),
      }),
      {
        name: STORAGE_KEY,
        storage: createJSONStorage(() => localStorage),
        version: STORAGE_VERSION,
        partialize: (state): PersistedState => ({
          boards: state.boards,
          activeBoardIndex: state.activeBoardIndex,
        }),
      }
    )
  );

export const useKanbanStore = createKanbanStore();
