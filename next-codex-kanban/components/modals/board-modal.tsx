'use client';

import React, { useState, useEffect } from 'react';
import { useKanban } from '@/lib/kanban-context';
import { Board } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BoardModal() {
  const { modal, closeModal, addBoard, updateBoard, boards } = useKanban();
  const [name, setName] = useState('');
  const [columns, setColumns] = useState<string[]>(['Todo', 'Doing', 'Done']);
  const [columnInput, setColumnInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEdit = modal.type === 'board' && modal.board;

  useEffect(() => {
    if (isEdit && modal.board) {
      setName(modal.board.name);
      setColumns(modal.board.columns.map((c) => c.name));
    } else if (modal.type === 'create') {
      setName('');
      setColumns(['Todo', 'Doing', 'Done']);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal.type, modal.board]);

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Board name is required';
    }

    if (columns.length === 0) {
      newErrors.columns = 'At least one column is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const board: Board = {
      name: name.trim(),
      columns: columns.map((colName) => ({ name: colName, tasks: [] })),
    };

    if (isEdit && modal.board) {
      const boardIndex = boards.findIndex((b) => b.name === modal.board?.name);
      if (boardIndex !== -1) {
        // Preserve tasks when editing
        const existingTasks = boards[boardIndex].columns;
        const updatedColumns = board.columns.map((newCol, idx) => ({
          ...newCol,
          tasks: existingTasks[idx]?.tasks || [],
        }));
        updateBoard(boardIndex, { ...board, columns: updatedColumns });
      }
    } else {
      addBoard(board);
    }

    closeModal();
  };

  const handleAddColumn = () => {
    if (columnInput.trim()) {
      setColumns([...columns, columnInput.trim()]);
      setColumnInput('');
    }
  };

  const handleRemoveColumn = (index: number) => {
    if (columns.length > 1) {
      setColumns(columns.filter((_, i) => i !== index));
    }
  };

  const isOpen = modal.type === 'board' || modal.type === 'create';

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-h-[90vh] w-full overflow-auto bg-white dark:bg-kanban-dark-grey sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-gray-900 dark:text-white">
            {isEdit ? 'Edit Board' : 'Add New Board'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Board Name */}
          <div className="space-y-2">
            <Label htmlFor="board-name" className="text-gray-600 dark:text-gray-400">
              Board Name
            </Label>
            <Input
              id="board-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="e.g. Marketing Plan"
              className={cn(
                'border-gray-300 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey dark:text-white',
                errors.name && 'border-red-500'
              )}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Columns */}
          <div className="space-y-3">
            <Label className="text-gray-600 dark:text-gray-400">
              Board Columns
            </Label>
            <div className="space-y-2">
              {columns.map((column, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white p-3 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey"
                >
                  <Input
                    value={column}
                    onChange={(e) => {
                      const newColumns = [...columns];
                      newColumns[index] = e.target.value;
                      setColumns(newColumns);
                    }}
                    aria-label={`Column name ${index + 1}`}
                    className="border-none bg-transparent shadow-none dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveColumn(index)}
                    disabled={columns.length <= 1}
                    aria-label={`Remove column ${index + 1}`}
                    className={cn(
                      'rounded p-1 transition-colors',
                      columns.length <= 1
                        ? 'cursor-not-allowed opacity-25'
                        : 'text-gray-400 hover:bg-gray-200 dark:hover:bg-kanban-lines-dark'
                    )}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Column */}
            <div className="flex items-center gap-2 rounded-lg border border-gray-300 p-3 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey">
              <Input
                value={columnInput}
                onChange={(e) => setColumnInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddColumn();
                  }
                }}
                placeholder="New column name"
                aria-label="New column name"
                className="border-none bg-transparent shadow-none dark:text-white"
              />
              <Button
                onClick={handleAddColumn}
                size="sm"
                variant="ghost"
                className="text-kanban-purple hover:bg-gray-100 dark:hover:bg-kanban-lines-dark"
              >
                <Plus size={16} />
              </Button>
            </div>

            {errors.columns && <p className="text-sm text-red-500">{errors.columns}</p>}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            onClick={closeModal}
            variant="secondary"
            className="bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-kanban-dark-grey dark:text-white dark:hover:bg-kanban-lines-dark"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-kanban-purple text-white hover:bg-kanban-light-purple"
          >
            {isEdit ? 'Save Changes' : 'Create New Board'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
