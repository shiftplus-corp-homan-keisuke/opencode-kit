'use client';

import React from 'react';
import { useKanban } from '@/lib/kanban-context';
import { X, Plus, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { boards, activeBoardIndex, setActiveBoardIndex, openModal } = useKanban();

  const handleAddBoard = () => {
    openModal({ type: 'create' });
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-[264px] flex-col bg-white dark:bg-kanban-dark-grey transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-6 py-8">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-kanban-purple">
              <span className="text-xl font-bold text-white">K</span>
            </div>
            <span className="font-bold text-gray-900 dark:text-white">Kanban</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 lg:hidden dark:text-gray-400 dark:hover:bg-kanban-lines-dark"
          >
            <X size={24} />
          </button>
        </div>

        {/* Boards List */}
        <div className="flex-1 px-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
            All Boards ({boards.length})
          </p>
          <nav className="space-y-2">
            {boards.map((board, index) => (
              <button
                type="button"
                key={board.name}
                onClick={() => {
                  setActiveBoardIndex(index);
                  if (window.innerWidth < 1024) {
                    onClose();
                  }
                }}
                aria-label={`Select board: ${board.name}`}
                aria-pressed={activeBoardIndex === index}
                className={cn(
                  'w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors',
                  activeBoardIndex === index
                    ? 'bg-kanban-purple text-white'
                    : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-kanban-lines-dark'
                )}
              >
                {board.name}
              </button>
            ))}
            <button
              type="button"
              onClick={handleAddBoard}
              aria-label="Create new board"
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-kanban-lines-dark"
            >
              <Plus size={18} />
              <span>Create New Board</span>
            </button>
          </nav>
        </div>

        {/* Theme Toggle - Bottom */}
        <div className="border-t border-gray-200 px-6 py-4 dark:border-kanban-lines-dark">
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-kanban-lines-dark"
    >
      {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
      <span className="flex-1 text-left">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
    </button>
  );
}
