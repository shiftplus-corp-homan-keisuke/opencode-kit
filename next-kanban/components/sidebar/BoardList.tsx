'use client';

import { memo } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Board } from '@/types';
import { ThemeToggle } from './ThemeToggle';

interface BoardListProps {
  boards: Board[];
  activeBoardId: string | null;
  onSelectBoard: (boardId: string) => void;
  onDeleteBoard: (boardId: string) => void;
  onAddBoard: () => void;
}

// Memoized BoardList component (Rule 5.5) - prevents re-renders when parent state changes
export const BoardList = memo(function BoardList({
  boards,
  activeBoardId,
  onSelectBoard,
  onDeleteBoard,
  onAddBoard,
}: BoardListProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-bold text-foreground mb-4">All Boards ({boards.length})</h2>
        <Button onClick={onAddBoard} className="w-full justify-start" data-testid="add-board-button">
          + Add New Board
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {boards.map((board) => (
            <li
              key={board.id}
              data-testid={`board-item-${board.id}`}
              className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                activeBoardId === board.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
              onClick={() => onSelectBoard(board.id)}
            >
              <span className="font-medium truncate flex-1">{board.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                data-testid={`delete-board-button-${board.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteBoard(board.id);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-6 border-t border-border">
        <ThemeToggle data-testid="theme-toggle-button" />
      </div>
    </div>
  );
});
