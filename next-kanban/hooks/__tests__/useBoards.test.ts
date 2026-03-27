import { renderHook, act } from '@testing-library/react';
import { useBoards } from '../useBoards';
import type { Board, Task } from '@/types';

// Mock useLocalStorage
jest.mock('../useLocalStorage', () => ({
  useLocalStorage: jest.fn(),
}));

import { useLocalStorage } from '../useLocalStorage';

describe('useBoards', () => {
  const mockSetBoards = jest.fn();
  const mockSetActiveBoardId = jest.fn();

  const mockBoards: Board[] = [
    {
      id: 'board-1',
      name: 'Test Board 1',
      columns: [
        {
          id: 'col-1',
          name: 'Todo',
          tasks: [],
        },
        {
          id: 'col-2',
          name: 'Doing',
          tasks: [],
        },
      ],
    },
    {
      id: 'board-2',
      name: 'Test Board 2',
      columns: [],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
      if (key === 'kanban-boards') {
        return [mockBoards, mockSetBoards];
      }
      if (key === 'kanban-active-board-id') {
        return ['board-1', mockSetActiveBoardId];
      }
      return [initial, jest.fn()];
    });
  });

  describe('initialization', () => {
    it('should return boards and active board', () => {
      const { result } = renderHook(() => useBoards());

      expect(result.current.boards).toEqual(mockBoards);
      expect(result.current.activeBoard).toEqual(mockBoards[0]);
      expect(result.current.activeBoardId).toBe('board-1');
    });

    it('should return null when no active board is set', () => {
      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [mockBoards, mockSetBoards];
        }
        if (key === 'kanban-active-board-id') {
          return [null, mockSetActiveBoardId];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      expect(result.current.activeBoard).toBeNull();
      expect(result.current.activeBoardId).toBeNull();
    });
  });

  describe('board operations', () => {
    describe('addBoard', () => {
      it('should add a new board', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.addBoard({
            name: 'New Board',
            columns: [{ id: 'col-new', name: 'New Column', tasks: [] }],
          });
        });

        expect(mockSetBoards).toHaveBeenCalled();
        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards).toHaveLength(3);
        expect(updatedBoards[2].name).toBe('New Board');
        expect(updatedBoards[2].id).toBeDefined();
        expect(mockSetActiveBoardId).toHaveBeenCalled();
      });

      it('should generate unique IDs for new boards', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.addBoard({
            name: 'Board A',
            columns: [],
          });
        });

        act(() => {
          result.current.addBoard({
            name: 'Board B',
            columns: [],
          });
        });

        const firstCallBoards = mockSetBoards.mock.calls[0][0];
        const secondCallBoards = mockSetBoards.mock.calls[1][0];

        expect(firstCallBoards[2].id).not.toBe(secondCallBoards[2].id);
      });
    });

    describe('editBoard', () => {
      it('should edit an existing board', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.editBoard('board-1', { name: 'Updated Board' });
        });

        expect(mockSetBoards).toHaveBeenCalled();
        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].name).toBe('Updated Board');
        expect(updatedBoards[1].name).toBe('Test Board 2');
      });

      it('should not affect other boards when editing', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.editBoard('board-1', { name: 'Updated' });
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[1]).toEqual(mockBoards[1]);
      });
    });

    describe('deleteBoard', () => {
      it('should delete a board', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.deleteBoard('board-1');
        });

        expect(mockSetBoards).toHaveBeenCalled();
        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards).toHaveLength(1);
        expect(updatedBoards[0].id).toBe('board-2');
      });

      it('should set active board to first available when deleting active board', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.deleteBoard('board-1');
        });

        expect(mockSetActiveBoardId).toHaveBeenCalledWith('board-2');
      });

      it('should set active board to null when deleting last board', () => {
        (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
          if (key === 'kanban-boards') {
            return [[mockBoards[0]], mockSetBoards];
          }
          if (key === 'kanban-active-board-id') {
            return [mockBoards[0].id, mockSetActiveBoardId];
          }
          return [initial, jest.fn()];
        });

        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.deleteBoard(mockBoards[0].id);
        });

        expect(mockSetActiveBoardId).toHaveBeenCalledWith(null);
      });
    });

    describe('setActiveBoardId', () => {
      it('should update active board ID', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.setActiveBoardId('board-2');
        });

        expect(mockSetActiveBoardId).toHaveBeenCalledWith('board-2');
      });
    });
  });

  describe('task operations', () => {
    const mockTask: Omit<Task, 'id'> = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'Todo',
      subtasks: [],
    };

    describe('addTask', () => {
      it('should add a task to the correct column', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.addTask('board-1', mockTask);
        });

        expect(mockSetBoards).toHaveBeenCalled();
        const updatedBoards = mockSetBoards.mock.calls[0][0];
        const todoColumn = updatedBoards[0].columns.find((col) => col.name === 'Todo');
        expect(todoColumn?.tasks).toHaveLength(1);
        expect(todoColumn?.tasks[0].title).toBe('Test Task');
      });

      it('should generate unique ID for new task', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.addTask('board-1', mockTask);
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        const taskId = updatedBoards[0].columns[0].tasks[0].id;
        expect(taskId).toBeDefined();
        expect(typeof taskId).toBe('string');
      });
    });

    describe('updateTask', () => {
      it('should update task within the same column', () => {
        const taskWithId: Task = { ...mockTask, id: 'task-1' };
        const boardWithTask: Board = {
          ...mockBoards[0],
          columns: [
            {
              ...mockBoards[0].columns[0],
              tasks: [taskWithId],
            },
          ],
        };

        (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
          if (key === 'kanban-boards') {
            return [[boardWithTask], mockSetBoards];
          }
          return [initial, jest.fn()];
        });

        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.updateTask('board-1', { ...taskWithId, title: 'Updated Task' });
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns[0].tasks[0].title).toBe('Updated Task');
      });

      it('should move task between columns when status changes', () => {
        const taskWithId: Task = { ...mockTask, id: 'task-1', status: 'Todo' };
        const boardWithTask: Board = {
          ...mockBoards[0],
          columns: [
            {
              ...mockBoards[0].columns[0],
              tasks: [taskWithId],
            },
            mockBoards[0].columns[1],
          ],
        };

        (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
          if (key === 'kanban-boards') {
            return [[boardWithTask], mockSetBoards];
          }
          return [initial, jest.fn()];
        });

        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.updateTask('board-1', taskWithId, 'Doing');
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns[0].tasks).toHaveLength(0);
        expect(updatedBoards[0].columns[1].tasks).toHaveLength(1);
        expect(updatedBoards[0].columns[1].tasks[0].status).toBe('Doing');
      });
    });

    describe('deleteTask', () => {
      it('should delete task from board', () => {
        const taskWithId: Task = { ...mockTask, id: 'task-1' };
        const boardWithTask: Board = {
          ...mockBoards[0],
          columns: [
            {
              ...mockBoards[0].columns[0],
              tasks: [taskWithId],
            },
          ],
        };

        (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
          if (key === 'kanban-boards') {
            return [[boardWithTask], mockSetBoards];
          }
          return [initial, jest.fn()];
        });

        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.deleteTask('board-1', 'task-1');
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns[0].tasks).toHaveLength(0);
      });
    });
  });

  describe('column operations', () => {
    describe('addColumn', () => {
      it('should add a new column to board', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.addColumn('board-1', 'New Column');
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns).toHaveLength(3);
        expect(updatedBoards[0].columns[2].name).toBe('New Column');
      });
    });

    describe('deleteColumn', () => {
      it('should delete column from board', () => {
        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.deleteColumn('board-1', 'col-1');
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns).toHaveLength(1);
        expect(updatedBoards[0].columns[0].id).toBe('col-2');
      });
    });
  });

  describe('drag and drop operations', () => {
    describe('reorderTasks', () => {
      it('should reorder tasks within same column', () => {
        const task1: Task = { ...mockTask, id: 'task-1', status: 'Todo' };
        const task2: Task = { ...mockTask, id: 'task-2', status: 'Todo' };
        const boardWithTasks: Board = {
          ...mockBoards[0],
          columns: [
            {
              ...mockBoards[0].columns[0],
              tasks: [task1, task2],
            },
          ],
        };

        (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
          if (key === 'kanban-boards') {
            return [[boardWithTasks], mockSetBoards];
          }
          return [initial, jest.fn()];
        });

        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.reorderTasks('board-1', 'col-1', 'col-1', 'task-1', 1);
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns[0].tasks[0].id).toBe('task-2');
        expect(updatedBoards[0].columns[0].tasks[1].id).toBe('task-1');
      });

      it('should move task between columns', () => {
        const task1: Task = { ...mockTask, id: 'task-1', status: 'Todo' };
        const boardWithTasks: Board = {
          ...mockBoards[0],
          columns: [
            {
              ...mockBoards[0].columns[0],
              tasks: [task1],
            },
            mockBoards[0].columns[1],
          ],
        };

        (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
          if (key === 'kanban-boards') {
            return [[boardWithTasks], mockSetBoards];
          }
          return [initial, jest.fn()];
        });

        const { result } = renderHook(() => useBoards());

        act(() => {
          result.current.reorderTasks('board-1', 'col-1', 'col-2', 'task-1', 0);
        });

        const updatedBoards = mockSetBoards.mock.calls[0][0];
        expect(updatedBoards[0].columns[0].tasks).toHaveLength(0);
        expect(updatedBoards[0].columns[1].tasks).toHaveLength(1);
        expect(updatedBoards[0].columns[1].tasks[0].status).toBe('Doing');
      });
    });
  });
});
