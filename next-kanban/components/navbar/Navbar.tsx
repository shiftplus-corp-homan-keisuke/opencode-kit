'use client';

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Board } from '@/types';

interface NavbarProps {
  activeBoard: Board | null;
  onEditBoard: () => void;
  onAddTask?: () => void;
}

export function Navbar({ activeBoard, onEditBoard, onAddTask }: NavbarProps) {
  return (
    <nav className="flex items-center justify-between bg-background border-b border-border px-6 py-4">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-foreground">
          {activeBoard?.name || 'No Board Selected'}
        </h1>
        {activeBoard && (
          <>
            <Button variant="ghost" size="sm" onClick={onEditBoard}>
              <Plus className="h-4 w-4 mr-1" />
              Edit Board
            </Button>
            {onAddTask && (
              <Button size="sm" onClick={onAddTask}>
                <Plus className="h-4 w-4 mr-1" />
                Add Task
              </Button>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
