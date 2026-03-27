import { renderHook, act, waitFor } from '@testing-library/react';
import { useBoards } from '../useBoards';
import type { Board, Task, Column } from '@/types';

// Mock useLocalStorage
jest.mock('../useLocalStorage', () => ({
  useLocalStorage: jest.fn(),
}));

import { useLocalStorage } from '../useLocalStorage';

describe('useBoards Integration Tests', () => {
  let mockSetBoards: ReturnType<typeof vi.fn>;
  let mockSetActiveBoardId: ReturnType<typeof vi.fn>;

  const createMockBoard = (name: string): Board => ({
    id: `board-${Date.now()}`,
    name,
    columns: [
      { id: 'col-1', name: 'Todo', tasks: [] },
      { id: 'col-2', name: 'Doing', tasks: [] },
      { id: 'col-3', name: 'Done', tasks: [] },
    ],
  });

  beforeEach(() => {
    mockSetBoards = jest.fn();
    mockSetActiveBoardId = jest.fn();

    (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
      if (key === 'kanban-boards') {
        return [[], mockSetBoards];
      }
      if (key === 'kanban-active-board-id') {
        return [null, mockSetActiveBoardId];
      }
      return [initial, jest.fn()];
    });
  });

  describe('Board CRUD workflows', () => {
    it('should complete full board lifecycle', async () => {
      const { result } = renderHook(() => useBoards());

      // Create board
      await act(async () => {
        result.current.addBoard({
          name: 'New Project',
          columns: [
            { id: 'col-1', name: 'Backlog', tasks: [] },
            { id: 'col-2', name: 'In Progress', tasks: [] },
          ],
        });
      });

      expect(mockSetBoards).toHaveBeenCalled();
      const createdBoard = mockSetBoards.mock.calls[0][0][0];
      expect(createdBoard.name).toBe('New Project');

      // Update board
      await act(async () => {
        result.current.editBoard(createdBoard.id, { name: 'Updated Project' });
      });

      const updatedBoard = mockSetBoards.mock.calls[1][0][0];
      expect(updatedBoard.name).toBe('Updated Project');

      // Delete board
      await act(async () => {
        result.current.deleteBoard(createdBoard.id);
      });

      expect(mockSetBoards).toHaveBeenCalledTimes(3);
    });
  });

  describe('Task management workflows', () => {
    it('should complete full task lifecycle', async () => {
      const mockBoard = createMockBoard('Test Board');
      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [[mockBoard], mockSetBoards];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      // Add task
      const newTask: Omit<Task, 'id'> = {
        title: 'Implement feature',
        description: 'Description',
        status: 'Todo',
        subtasks: [],
      };

      await act(async () => {
        result.current.addTask(mockBoard.id, newTask);
      });

      const boardWithTask = mockSetBoards.mock.calls[0][0][0];
      const taskId = boardWithTask.columns[0].tasks[0].id;
      expect(taskId).toBeDefined();

      // Update task
      const updatedTask: Task = {
        ...newTask,
        id: taskId,
        title: 'Updated feature',
      };

      await act(async () => {
        result.current.updateTask(mockBoard.id, updatedTask);
      });

      // Move task to different column
      await act(async () => {
        result.current.updateTask(mockBoard.id, updatedTask, 'Doing');
      });

      const boardAfterMove = mockSetBoards.mock.calls[2][0][0];
      expect(boardAfterMove.columns[1].tasks).toHaveLength(1);

      // Delete task
      await act(async () => {
        result.current.deleteTask(mockBoard.id, taskId);
      });

      const boardAfterDelete = mockSetBoards.mock.calls[3][0][0];
      expect(boardAfterDelete.columns[0].tasks).toHaveLength(0);
      expect(boardAfterDelete.columns[1].tasks).toHaveLength(0);
    });
  });

  describe('Drag and drop workflows', () => {
    it('should handle task reordering within same column', async () => {
      const mockBoard: Board = {
        id: 'board-1',
        name: 'Test Board',
        columns: [
          {
            id: 'col-1',
            name: 'Todo',
            tasks: [
              { id: 'task-1', title: 'Task 1', description: '', status: 'Todo', subtasks: [] },
              { id: 'task-2', title: 'Task 2', description: '', status: 'Todo', subtasks: [] },
              { id: 'task-3', title: 'Task 3', description: '', status: 'Todo', subtasks: [] },
            ],
          },
          { id: 'col-2', name: 'Doing', tasks: [] },
        ],
      };

      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [[mockBoard], mockSetBoards];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      // Move task-1 from index 0 to index 2
      await act(async () => {
        result.current.reorderTasks('board-1', 'col-1', 'col-1', 'task-1', 2);
      });

      const reorderedBoard = mockSetBoards.mock.calls[0][0][0];
      expect(reorderedBoard.columns[0].tasks[0].id).toBe('task-2');
      expect(reorderedBoard.columns[0].tasks[1].id).toBe('task-3');
      expect(reorderedBoard.columns[0].tasks[2].id).toBe('task-1');
    });

    it('should handle task moving between columns', async () => {
      const mockBoard: Board = {
        id: 'board-1',
        name: 'Test Board',
        columns: [
          {
            id: 'col-1',
            name: 'Todo',
            tasks: [
              { id: 'task-1', title: 'Task 1', description: '', status: 'Todo', subtasks: [] },
            ],
          },
          {
            id: 'col-2',
            name: 'Doing',
            tasks: [
              { id: 'task-2', title: 'Task 2', description: '', status: 'Doing', subtasks: [] },
            ],
          },
        ],
      };

      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [[mockBoard], mockSetBoards];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      // Move task-1 from Todo to Doing at index 0
      await act(async () => {
        result.current.reorderTasks('board-1', 'col-1', 'col-2', 'task-1', 0);
      });

      const updatedBoard = mockSetBoards.mock.calls[0][0][0];
      expect(updatedBoard.columns[0].tasks).toHaveLength(0);
      expect(updatedBoard.columns[1].tasks).toHaveLength(2);
      expect(updatedBoard.columns[1].tasks[0].id).toBe('task-1');
      expect(updatedBoard.columns[1].tasks[0].status).toBe('Doing');
    });
  });

  describe('Column management workflows', () => {
    it('should handle adding and deleting columns', async () => {
      const mockBoard = createMockBoard('Test Board');
      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [[mockBoard], mockSetBoards];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      // Add column
      await act(async () => {
        result.current.addColumn(mockBoard.id, 'Review');
      });

      const boardWithNewColumn = mockSetBoards.mock.calls[0][0][0];
      expect(boardWithNewColumn.columns).toHaveLength(4);
      expect(boardWithNewColumn.columns[3].name).toBe('Review');

      // Delete column
      await act(async () => {
        result.current.deleteColumn(mockBoard.id, boardWithNewColumn.columns[3].id);
      });

      const boardAfterDelete = mockSetBoards.mock.calls[1][0][0];
      expect(boardAfterDelete.columns).toHaveLength(3);
    });
  });

  describe('Complex workflows', () => {
    it('should handle multi-board operations', async () => {
      const mockBoards: Board[] = [
        createMockBoard('Board 1'),
        createMockBoard('Board 2'),
      ];

      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [mockBoards, mockSetBoards];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      // Switch active board
      await act(async () => {
        result.current.setActiveBoardId(mockBoards[1].id);
      });

      expect(mockSetActiveBoardId).toHaveBeenCalledWith(mockBoards[1].id);

      // Add task to active board
      await act(async () => {
        result.current.addTask(mockBoards[1].id, {
          title: 'Task on Board 2',
          description: '',
          status: 'Todo',
          subtasks: [],
        });
      });

      const updatedBoards = mockSetBoards.mock.calls[0][0];
      expect(updatedBoards[1].columns[0].tasks).toHaveLength(1);
    });

    it('should handle cascading deletions', async () => {
      const mockBoard: Board = {
        id: 'board-1',
        name: 'Test Board',
        columns: [
          {
            id: 'col-1',
            name: 'Todo',
            tasks: [
              {
                id: 'task-1',
                title: 'Task with subtasks',
                description: '',
                status: 'Todo',
                subtasks: [
                  { title: 'Subtask 1', isCompleted: true },
                  { title: 'Subtask 2', isCompleted: false },
                ],
              },
            ],
          },
        ],
      };

      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [[mockBoard], mockSetBoards];
        }
        if (key === 'kanban-active-board-id') {
          return [mockBoard.id, mockSetActiveBoardId];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      // Delete board with tasks
      await act(async () => {
        result.current.deleteBoard(mockBoard.id);
      });

      expect(mockSetBoards).toHaveBeenCalled();
      const emptyBoards = mockSetBoards.mock.calls[0][0];
      expect(emptyBoards).toHaveLength(0);
      expect(mockSetActiveBoardId).toHaveBeenCalledWith(null);
    });
  });

  describe('Edge cases and error handling', () => {
    it('should handle operations on non-existent board', async () => {
      const { result } = renderHook(() => useBoards());

      // Try to edit non-existent board
      await act(async () => {
        result.current.editBoard('non-existent', { name: 'Updated' });
      });

      // Should not throw error
      expect(mockSetBoards).toHaveBeenCalled();
    });

    it('should handle adding task to non-existent board', async () => {
      const { result } = renderHook(() => useBoards());

      await act(async () => {
        result.current.addTask('non-existent', {
          title: 'Task',
          description: '',
          status: 'Todo',
          subtasks: [],
        });
      });

      // Should not throw error
      expect(mockSetBoards).toHaveBeenCalled();
    });

    it('should handle deleting last column', async () => {
      const mockBoard: Board = {
        id: 'board-1',
        name: 'Test Board',
        columns: [
          { id: 'col-1', name: 'Only Column', tasks: [] },
        ],
      };

      (useLocalStorage as vi.Mock).mockImplementation((key, initial) => {
        if (key === 'kanban-boards') {
          return [[mockBoard], mockSetBoards];
        }
        return [initial, jest.fn()];
      });

      const { result } = renderHook(() => useBoards());

      await act(async () => {
        result.current.deleteColumn('board-1', 'col-1');
      });

      const updatedBoard = mockSetBoards.mock.calls[0][0][0];
      expect(updatedBoard.columns).toHaveLength(0);
    });
  });
});
