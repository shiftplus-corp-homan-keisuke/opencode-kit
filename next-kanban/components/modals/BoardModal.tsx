'use client';

import { useState, useCallback, memo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus } from 'lucide-react';
import type { Board } from '@/types';
import { sanitizeBoardName, sanitizeColumnName } from '@/lib/sanitize';

interface BoardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; columns: string[] }) => void;
  board?: Board | null;
}

export const BoardModal = memo(function BoardModal({ open, onClose, onSubmit, board }: BoardModalProps) {
  const isEditMode = Boolean(board);
  const [name, setName] = useState(board?.name || '');
  const [columns, setColumns] = useState<string[]>(
    board?.columns.map((col) => col.name) || ['Todo', 'Doing', 'Done']
  );

  const resetForm = useCallback(() => {
    setName('');
    setColumns(['Todo', 'Doing', 'Done']);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    // Validate name length
    if (!trimmedName || trimmedName.length > 50) {
      return;
    }

    // Sanitize board name and column names
    const sanitizedName = sanitizeBoardName(trimmedName);
    const sanitizedColumns = columns
      .filter((col) => col.trim())
      .map((col) => sanitizeColumnName(col.trim()))
      .filter((col) => col.length > 0);

    if (sanitizedName && sanitizedColumns.length > 0) {
      onSubmit({
        name: sanitizedName,
        columns: sanitizedColumns,
      });
      resetForm();
      onClose();
    }
  }, [name, columns, onSubmit, onClose, resetForm]);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const addColumn = useCallback(() => {
    setColumns(prev => [...prev, '']);
  }, []);

  const removeColumn = useCallback((index: number) => {
    setColumns(prev => {
      if (prev.length > 1) {
        return prev.filter((_, i) => i !== index);
      }
      return prev;
    });
  }, []);

  const updateColumn = useCallback((index: number, value: string) => {
    setColumns(prev => {
      const newColumns = [...prev];
      newColumns[index] = value;
      return newColumns;
    });
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit} data-testid="board-form">
          <DialogHeader>
            <DialogTitle data-testid="board-modal">{isEditMode ? 'Edit Board' : 'Create New Board'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Board Name</Label>
              <Input
                id="name"
                data-testid="board-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Marketing Plan"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Columns</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addColumn}
                  data-testid="add-column-button"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Column
                </Button>
              </div>

              <div className="space-y-2">
                  {columns.map((column, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        data-testid={`column-input-${index}`}
                        value={column}
                        onChange={(e) => updateColumn(index, e.target.value)}
                        placeholder="Column name"
                        required
                      />
                      {columns.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeColumn(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" data-testid="submit-board-button">
              {isEditMode ? 'Save Changes' : 'Create Board'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
