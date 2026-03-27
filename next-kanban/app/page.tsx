'use client';

import { useState, useCallback, memo } from 'react';
import { useBoards } from '@/hooks/useBoards';
import dynamic from 'next/dynamic';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { SidebarToggle } from '@/components/sidebar/SidebarToggle';
import { BoardView } from '@/components/board/BoardView';
import type { Task } from '@/types';

// Dynamic imports for modals (Rule 2.4) - code splitting
const BoardModal = dynamic(() =>
  import('@/components/modals/BoardModal').then(m => ({ default: m.BoardModal })), {
  loading: () => <ModalLoadingSpinner />,
  ssr: false
});

const TaskModal = dynamic(() =>
  import('@/components/modals/TaskModal').then(m => ({ default: m.TaskModal })), {
  loading: () => <ModalLoadingSpinner />,
  ssr: false
});

const ViewTaskModal = dynamic(() =>
  import('@/components/modals/ViewTaskModal').then(m => ({ default: m.ViewTaskModal })), {
  loading: () => <ModalLoadingSpinner />,
  ssr: false
});

const DeleteModal = dynamic(() =>
  import('@/components/modals/DeleteModal').then(m => ({ default: m.DeleteModal })), {
  ssr: false
});

const ColumnModal = dynamic(() =>
  import('@/components/modals/ColumnModal').then(m => ({ default: m.ColumnModal })), {
  loading: () => <ModalLoadingSpinner />,
  ssr: false
});

// Loading fallback for dynamic imports
function ModalLoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-6">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
}

// Memoized Navbar component (Rule 5.5) - prevents re-renders when parent state changes
const Navbar = memo(function Navbar({ activeBoard, onEditBoard, onAddTask }: {
  activeBoard: { name: string } | null;
  onEditBoard: () => void;
  onAddTask: () => void;
}) {
  return (
    <nav className="flex items-center justify-between bg-background border-b border-border px-6 py-4">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-foreground">
          {activeBoard?.name || 'No Board Selected'}
        </h1>
        {activeBoard && (
          <>
            <button
              onClick={onEditBoard}
              className="px-3 py-1.5 text-sm font-medium bg-foreground/10 hover:bg-foreground/20 rounded-md transition-colors"
            >
              Edit Board
            </button>
            <button
              onClick={onAddTask}
              className="px-3 py-1.5 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Add Task
            </button>
          </>
        )}
      </div>
    </nav>
  );
});

export default function Home() {
  const {
    boards,
    activeBoard,
    activeBoardId,
    setActiveBoardId,
    addBoard,
    deleteBoard,
    editBoard,
    addTask,
    updateTask,
    deleteTask,
    addColumn,
    reorderTasks,
  } = useBoards();

  // Consolidated modal state - single state object instead of 13 separate useState calls
  const [modals, setModals] = useState({
    sidebarOpen: false,
    boardModalOpen: false,
    taskModalOpen: false,
    viewTaskModalOpen: false,
    deleteModalOpen: false,
    columnModalOpen: false,
  });

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [pendingDeleteBoardId, setPendingDeleteBoardId] = useState<string | null>(null);
  const [isPendingDeleteTask, setIsPendingDeleteTask] = useState(false);

  // Toast state - derived from modal state
  const [toast, setToast] = useState({
    open: false,
    title: '',
    description: '',
  });

  // Stable callbacks with functional updates (Rule 5.9)
  const handleSelectBoard = useCallback((boardId: string) => {
    setActiveBoardId(boardId);
    setModals(prev => ({ ...prev, sidebarOpen: false }));
  }, [setActiveBoardId]);

  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task);
    setModals(prev => ({ ...prev, viewTaskModalOpen: true }));
  }, []);

  const handleAddColumn = useCallback(() => {
    if (activeBoard) {
      setModals(prev => ({ ...prev, columnModalOpen: true }));
    }
  }, [activeBoard]);

  const handleColumnSubmit = useCallback((columnName: string) => {
    if (activeBoard) {
      addColumn(activeBoard.id, columnName);
      setModals(prev => ({ ...prev, columnModalOpen: false }));
    }
  }, [activeBoard, addColumn]);

  const handleEditBoard = useCallback(() => {
    setModals(prev => ({ ...prev, boardModalOpen: true }));
  }, []);

  const handleAddBoard = useCallback(() => {
    setSelectedTask(null);
    setModals(prev => ({ ...prev, boardModalOpen: true }));
  }, []);

  const handleBoardSubmit = useCallback((data: { name: string; columns: string[] }) => {
    const columnData = data.columns.map((name) => ({
      id: crypto.randomUUID(),
      name,
      tasks: [],
    }));

    if (activeBoard) {
      editBoard(activeBoard.id, {
        name: data.name,
        columns: columnData,
      });
    } else {
      addBoard({
        name: data.name,
        columns: columnData,
      });
    }
    setModals(prev => ({ ...prev, boardModalOpen: false }));
  }, [activeBoard, editBoard, addBoard]);

  const handleDeleteBoard = useCallback((boardId: string) => {
    if (boards.length === 1) {
      setToast({
        open: true,
        title: 'Cannot Delete Last Board',
        description: 'You must have at least one board.',
      });
      return;
    }
    setSelectedTask(null);
    setPendingDeleteBoardId(boardId);
    setIsPendingDeleteTask(false);
    setModals(prev => ({ ...prev, deleteModalOpen: true }));
  }, [boards.length]);

  const confirmDeleteBoard = useCallback(() => {
    if (pendingDeleteBoardId) {
      deleteBoard(pendingDeleteBoardId);
      setPendingDeleteBoardId(null);
    }
    setModals(prev => ({ ...prev, deleteModalOpen: false }));
  }, [pendingDeleteBoardId, deleteBoard]);

  const handleAddTask = useCallback(() => {
    if (activeBoard) {
      setSelectedTask(null);
      setModals(prev => ({ ...prev, taskModalOpen: true }));
    }
  }, [activeBoard]);

  const handleTaskSubmit = useCallback((data: Omit<Task, 'id'>) => {
    if (activeBoard) {
      if (selectedTask) {
        updateTask(activeBoard.id, { ...data, id: selectedTask.id });
      } else {
        addTask(activeBoard.id, data);
      }
    }
    setModals(prev => ({ ...prev, taskModalOpen: false }));
    setSelectedTask(null);
  }, [activeBoard, selectedTask, updateTask, addTask]);

  const handleUpdateTaskFromModal = useCallback((task: Task) => {
    if (activeBoard) {
      updateTask(activeBoard.id, task);
    }
  }, [activeBoard, updateTask]);

  const handleEditTask = useCallback(() => {
    setModals(prev => ({
      ...prev,
      viewTaskModalOpen: false,
      taskModalOpen: true,
    }));
  }, []);

  const handleDeleteTask = useCallback(() => {
    setModals(prev => ({
      ...prev,
      viewTaskModalOpen: false,
      deleteModalOpen: true,
    }));
    setIsPendingDeleteTask(true);
  }, []);

  const confirmDeleteTask = useCallback(() => {
    if (activeBoard && selectedTask) {
      deleteTask(activeBoard.id, selectedTask.id);
    }
    setModals(prev => ({ ...prev, deleteModalOpen: false }));
    setSelectedTask(null);
    setIsPendingDeleteTask(false);
  }, [activeBoard, selectedTask, deleteTask]);

  const handleReorderTasks = useCallback((
    sourceColumnId: string,
    destinationColumnId: string,
    taskId: string,
    newIndex: number
  ) => {
    if (activeBoardId) {
      reorderTasks(activeBoardId, sourceColumnId, destinationColumnId, taskId, newIndex);
    }
  }, [activeBoardId, reorderTasks]);

  // Derived state - compute active board name for Navbar (Rule 5.1)
  const activeBoardName = activeBoard ? { name: activeBoard.name } : null;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        boards={boards}
        activeBoardId={activeBoardId}
        isOpen={modals.sidebarOpen}
        onClose={() => setModals(prev => ({ ...prev, sidebarOpen: false }))}
        onSelectBoard={handleSelectBoard}
        onDeleteBoard={handleDeleteBoard}
        onAddBoard={handleAddBoard}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden">
          <SidebarToggle
            isOpen={modals.sidebarOpen}
            onToggle={() => setModals(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen }))}
          />
        </div>

        <Navbar
          activeBoard={activeBoardName}
          onEditBoard={handleEditBoard}
          onAddTask={handleAddTask}
        />

        <main className="flex-1 overflow-hidden">
          {activeBoard ? (
            <BoardView
              board={activeBoard}
              onAddColumn={handleAddColumn}
              onTaskClick={handleTaskClick}
              onReorderTasks={handleReorderTasks}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  No Board Selected
                </h2>
                <p className="text-muted-foreground mb-4">
                  Create or select a board to get started
                </p>
                <button
                  onClick={handleAddBoard}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Create Board
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <BoardModal
        open={modals.boardModalOpen}
        onClose={() => setModals(prev => ({ ...prev, boardModalOpen: false }))}
        onSubmit={handleBoardSubmit}
        board={activeBoard}
      />

      <TaskModal
        open={modals.taskModalOpen}
        onClose={() => {
          setModals(prev => ({ ...prev, taskModalOpen: false }));
          setSelectedTask(null);
        }}
        onSubmit={handleTaskSubmit}
        task={selectedTask}
        columns={activeBoard?.columns || []}
      />

      <ViewTaskModal
        open={modals.viewTaskModalOpen}
        onClose={() => {
          setModals(prev => ({ ...prev, viewTaskModalOpen: false }));
          setSelectedTask(null);
        }}
        task={selectedTask}
        columns={activeBoard?.columns || []}
        onUpdateTask={handleUpdateTaskFromModal}
        onEditTask={handleEditTask}
        onDeleteTask={handleDeleteTask}
      />

      <DeleteModal
        open={modals.deleteModalOpen}
        onClose={() => setModals(prev => ({ ...prev, deleteModalOpen: false }))}
        onConfirm={isPendingDeleteTask ? confirmDeleteTask : confirmDeleteBoard}
        title={isPendingDeleteTask ? 'Delete this task?' : 'Delete this board?'}
        message="This action cannot be undone."
      />

      <ColumnModal
        open={modals.columnModalOpen}
        onClose={() => setModals(prev => ({ ...prev, columnModalOpen: false }))}
        onConfirm={handleColumnSubmit}
      />

      {/* Inline Toast - better performance than separate component */}
      {toast.open && (
        <div className="fixed bottom-4 right-4 bg-destructive text-destructive-foreground px-4 py-3 rounded-lg shadow-lg z-50 animate-in slide-in-from-bottom-2">
          <p className="font-medium">{toast.title}</p>
          <p className="text-sm opacity-90">{toast.description}</p>
          <button
            onClick={() => setToast({ ...toast, open: false })}
            className="mt-2 text-sm underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
