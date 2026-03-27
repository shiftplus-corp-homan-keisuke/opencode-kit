'use client';

import { memo } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BoardList } from './BoardList';
import type { Board } from '@/types';

interface SidebarProps {
  boards: Board[];
  activeBoardId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectBoard: (boardId: string) => void;
  onDeleteBoard: (boardId: string) => void;
  onAddBoard: () => void;
}

// Memoized Sidebar component (Rule 5.5) - prevents re-renders when parent state changes
export const Sidebar = memo(function Sidebar({
  boards,
  activeBoardId,
  isOpen,
  onClose,
  onSelectBoard,
  onDeleteBoard,
  onAddBoard,
}: SidebarProps) {
  return (
    <>
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-72 bg-background border-r border-border transform transition-transform duration-300 ease-in-out z-40 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="flex items-center justify-between p-6 border-b border-border md:hidden">
          <h2 className="text-lg font-bold text-foreground">Kanban Board</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <BoardList
          boards={boards}
          activeBoardId={activeBoardId}
          onSelectBoard={onSelectBoard}
          onDeleteBoard={onDeleteBoard}
          onAddBoard={onAddBoard}
        />
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
});
