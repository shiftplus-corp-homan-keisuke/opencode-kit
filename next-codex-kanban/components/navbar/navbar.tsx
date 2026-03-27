'use client';

import React from 'react';
import { Menu } from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { activeBoard } = useKanban();

  return (
    <nav className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-kanban-lines-dark dark:bg-kanban-dark-grey lg:hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-kanban-lines-dark"
        >
          <Menu size={24} />
        </button>
        {activeBoard && (
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            {activeBoard.name}
          </h1>
        )}
      </div>
    </nav>
  );
}

import { useKanban } from '@/lib/kanban-context';
