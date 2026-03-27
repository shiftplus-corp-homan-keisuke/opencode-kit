'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { Board, ModalState, Task } from '@/types';
import { useBoardData } from '@/hooks/use-board-data';

interface KanbanContextType {
  boards: Board[];
  activeBoard: Board | null;
  activeBoardIndex: number;
  setActiveBoardIndex: (index: number) => void;
  updateBoards: (boards: Board[]) => void;
  addBoard: (board: Board) => void;
  updateBoard: (index: number, board: Board) => void;
  deleteBoard: (index: number) => void;
  modal: ModalState;
  openModal: (modal: ModalState) => void;
  closeModal: () => void;
  updateTask: (task: Task, columnName: string) => void;
  deleteTask: (task: Task) => void;
  addTask: (columnName: string, task: Task) => void;
  addColumn: (name: string) => void;
  isLoaded: boolean;
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

export function KanbanProvider({ children }: { children: ReactNode }) {
  const boardData = useBoardData();
  const [modal, setModal] = React.useState<ModalState>({ type: null });

  const openModal = (state: ModalState) => setModal(state);
  const closeModal = () => setModal({ type: null });

  const updateTask = (task: Task, columnName: string) => {
    if (!boardData.activeBoard) return;

    const newBoard = { ...boardData.activeBoard };
    const columnIndex = newBoard.columns.findIndex((c) => c.name === columnName);

    if (columnIndex === -1) return;

    // Find and update the task
    const taskIndex = newBoard.columns[columnIndex].tasks.findIndex(
      (t) => t.title === task.title
    );

    if (taskIndex !== -1) {
      newBoard.columns[columnIndex].tasks[taskIndex] = task;
      boardData.updateBoard(boardData.activeBoardIndex, newBoard);
    }
  };

  const deleteTask = (task: Task) => {
    if (!boardData.activeBoard) return;

    const newBoard = { ...boardData.activeBoard };

    newBoard.columns = newBoard.columns.map((column) => ({
      ...column,
      tasks: column.tasks.filter((t) => t.title !== task.title),
    }));

    boardData.updateBoard(boardData.activeBoardIndex, newBoard);
  };

  const addTask = (columnName: string, task: Task) => {
    if (!boardData.activeBoard) return;

    const newBoard = { ...boardData.activeBoard };
    const columnIndex = newBoard.columns.findIndex((c) => c.name === columnName);

    if (columnIndex !== -1) {
      newBoard.columns[columnIndex].tasks.push(task);
      boardData.updateBoard(boardData.activeBoardIndex, newBoard);
    }
  };

  const addColumn = (name: string) => {
    if (!boardData.activeBoard) return;

    const newBoard = { ...boardData.activeBoard };
    newBoard.columns.push({ name, tasks: [] });
    boardData.updateBoard(boardData.activeBoardIndex, newBoard);
  };

  return (
    <KanbanContext.Provider
      value={{
        ...boardData,
        modal,
        openModal,
        closeModal,
        updateTask,
        deleteTask,
        addTask,
        addColumn,
      }}
    >
      {children}
    </KanbanContext.Provider>
  );
}

export function useKanban() {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error('useKanban must be used within KanbanProvider');
  }
  return context;
}
