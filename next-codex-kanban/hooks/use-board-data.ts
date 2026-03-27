'use client';

import { useState, useEffect } from 'react';
import { Board, BoardData } from '@/types';
import { initialData } from '@/data/initial-data';

const STORAGE_KEY = 'kanban-data';

/**
 * Custom hook for managing board data in localStorage with SSR guard
 */
export function useBoardData() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [activeBoardIndex, setActiveBoardIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load data from localStorage on mount (client-side only)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: BoardData = JSON.parse(stored);
        setBoards(parsed.boards);
      } else {
        setBoards(initialData.boards);
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      setBoards(initialData.boards);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever boards change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ boards }));
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      }
    }
  }, [boards, isLoaded]);

  const activeBoard = boards[activeBoardIndex] || null;

  const updateBoards = (newBoards: Board[]) => {
    setBoards(newBoards);
  };

  const addBoard = (board: Board) => {
    setBoards([...boards, board]);
  };

  const updateBoard = (index: number, board: Board) => {
    const newBoards = [...boards];
    newBoards[index] = board;
    setBoards(newBoards);
  };

  const deleteBoard = (index: number) => {
    const newBoards = boards.filter((_, i) => i !== index);
    setBoards(newBoards);
    if (activeBoardIndex >= newBoards.length && newBoards.length > 0) {
      setActiveBoardIndex(newBoards.length - 1);
    }
  };

  return {
    boards,
    activeBoard,
    activeBoardIndex,
    setActiveBoardIndex,
    updateBoards,
    addBoard,
    updateBoard,
    deleteBoard,
    isLoaded,
  };
}
