import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { BoardsArraySchema } from '@/lib/schemas';
import type { Board, Column, Task } from '@/types';

const STORAGE_KEYS = {
  BOARDS: 'kanban-boards',
  ACTIVE_BOARD_ID: 'kanban-active-board-id',
} as const;

const DEFAULT_BOARDS: Board[] = [
  {
    id: 'default-board-1',
    name: 'Platform Launch',
    columns: [
      {
        id: 'column-todo',
        name: 'Todo',
        tasks: [
          {
            id: 'task-1',
            title: 'Build UI for onboarding flow',
            description: '',
            status: 'Todo',
            subtasks: [
              { title: 'Sign up page', isCompleted: true },
              { title: 'Sign in page', isCompleted: false },
              { title: 'Welcome page', isCompleted: false },
            ],
          },
          {
            id: 'task-2',
            title: 'Build UI for search',
            description: '',
            status: 'Todo',
            subtasks: [{ title: 'Search page', isCompleted: false }],
          },
        ],
      },
      {
        id: 'column-doing',
        name: 'Doing',
        tasks: [
          {
            id: 'task-3',
            title: 'Design settings and search pages',
            description: '',
            status: 'Doing',
            subtasks: [
              { title: 'Settings - Account page', isCompleted: true },
              { title: 'Settings - Billing page', isCompleted: true },
              { title: 'Search page', isCompleted: false },
            ],
          },
        ],
      },
      {
        id: 'column-done',
        name: 'Done',
        tasks: [
          {
            id: 'task-4',
            title: 'Conduct 5 wireframe tests',
            description: 'Ensure the layout continues to make sense and we have strong buy-in from potential users.',
            status: 'Done',
            subtasks: [{ title: 'Complete 5 wireframe prototype tests', isCompleted: true }],
          },
        ],
      },
    ],
  },
];

export function useBoards() {
  // Use schema validation for boards data (CRITICAL security fix)
  const [boards, setBoards] = useLocalStorage<Board[]>(
    STORAGE_KEYS.BOARDS,
    DEFAULT_BOARDS,
    BoardsArraySchema
  );
  const [activeBoardId, setActiveBoardId] = useLocalStorage<string | null>(
    STORAGE_KEYS.ACTIVE_BOARD_ID,
    null
  );

  const activeBoard = useMemo(
    () => boards.find((board) => board.id === activeBoardId) || null,
    [boards, activeBoardId]
  );

  const addBoard = useCallback((boardData: Omit<Board, 'id'>): void => {
    const newBoard: Board = {
      ...boardData,
      id: crypto.randomUUID(),
    };
    // Use functional state update (Rule 5.9) - prevents stale closures
    setBoards(prev => [...prev, newBoard]);
    setActiveBoardId(newBoard.id);
  }, [setBoards, setActiveBoardId]);

  const editBoard = useCallback((boardId: string, updatedData: Partial<Board>): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) =>
        board.id === boardId ? { ...board, ...updatedData } : board
      )
    );
  }, [setBoards]);

  const deleteBoard = useCallback((boardId: string): void => {
    // Use functional state update (Rule 5.9) - prevents dependency on boards and activeBoardId
    setBoards(prev => {
      const filteredBoards = prev.filter((board) => board.id !== boardId);

      // Update active board if needed
      if (filteredBoards.length > 0 && activeBoardId === boardId) {
        setActiveBoardId(filteredBoards[0].id);
      } else if (filteredBoards.length === 0) {
        setActiveBoardId(null);
      }

      return filteredBoards;
    });
  }, [setBoards, setActiveBoardId, activeBoardId]);

  const addTask = useCallback((boardId: string, task: Omit<Task, 'id'>): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) => {
        if (board.id === boardId) {
          return {
            ...board,
            columns: board.columns.map((column) =>
              column.name === task.status
                ? { ...column, tasks: [...column.tasks, { ...task, id: crypto.randomUUID() }] }
                : column
            ),
          };
        }
        return board;
      })
    );
  }, [setBoards]);

  const updateTask = useCallback((boardId: string, task: Task, newStatus?: string): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) => {
        if (board.id !== boardId) return board;

        const oldStatus = task.status;
        const targetStatus = newStatus || oldStatus;

        if (oldStatus === targetStatus) {
          return {
            ...board,
            columns: board.columns.map((column) => ({
              ...column,
              tasks: column.tasks.map((t) => (t.id === task.id ? task : t)),
            })),
          };
        }

        return {
          ...board,
          columns: board.columns.map((column) => {
            if (column.name === oldStatus) {
              return {
                ...column,
                tasks: column.tasks.filter((t) => t.id !== task.id),
              };
            }
            if (column.name === targetStatus) {
              return {
                ...column,
                tasks: [...column.tasks, { ...task, status: targetStatus }],
              };
            }
            return column;
          }),
        };
      })
    );
  }, [setBoards]);

  const deleteTask = useCallback((boardId: string, taskId: string): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) => {
        if (board.id === boardId) {
          return {
            ...board,
            columns: board.columns.map((column) => ({
              ...column,
              tasks: column.tasks.filter((task) => task.id !== taskId),
            })),
          };
        }
        return board;
      })
    );
  }, [setBoards]);

  const addColumn = useCallback((boardId: string, columnName: string): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) => {
        if (board.id === boardId) {
          const newColumn: Column = {
            id: crypto.randomUUID(),
            name: columnName,
            tasks: [],
          };
          return {
            ...board,
            columns: [...board.columns, newColumn],
          };
        }
        return board;
      })
    );
  }, [setBoards]);

  const deleteColumn = useCallback((boardId: string, columnId: string): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) => {
        if (board.id === boardId) {
          return {
            ...board,
            columns: board.columns.filter((column) => column.id !== columnId),
          };
        }
        return board;
      })
    );
  }, [setBoards]);

  const reorderTasks = useCallback((
    boardId: string,
    sourceColumnId: string,
    destinationColumnId: string,
    taskId: string,
    newIndex: number
  ): void => {
    // Use functional state update (Rule 5.9)
    setBoards(prev =>
      prev.map((board) => {
        if (board.id !== boardId) return board;

        let taskToMove: Task | null = null;
        const columnsWithoutTask = board.columns.map((column) => {
          if (column.id === sourceColumnId) {
            const taskIndex = column.tasks.findIndex((t) => t.id === taskId);
            if (taskIndex !== -1) {
              taskToMove = column.tasks[taskIndex];
              return {
                ...column,
                tasks: column.tasks.filter((t) => t.id !== taskId),
              };
            }
          }
          return column;
        });

        if (!taskToMove) return board;

        return {
          ...board,
          columns: columnsWithoutTask.map((column) => {
            if (column.id === destinationColumnId) {
              const updatedTask = { ...taskToMove!, status: column.name };
              const newTasks = [...column.tasks];
              newTasks.splice(newIndex, 0, updatedTask);
              return {
                ...column,
                tasks: newTasks,
              };
            }
            return column;
          }),
        };
      })
    );
  }, [setBoards]);

  return {
    boards,
    activeBoard,
    activeBoardId,
    setActiveBoardId,
    addBoard,
    editBoard,
    deleteBoard,
    addTask,
    updateTask,
    deleteTask,
    addColumn,
    deleteColumn,
    reorderTasks,
  };
}
