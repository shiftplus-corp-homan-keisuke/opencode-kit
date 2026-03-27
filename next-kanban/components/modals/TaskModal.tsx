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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus } from 'lucide-react';
import type { Task, Column } from '@/types';
import { sanitizeTaskTitle, sanitizeTaskDescription } from '@/lib/sanitize';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Task, 'id'>) => void;
  task?: Task | null;
  columns: Column[];
}

export const TaskModal = memo(function TaskModal({ open, onClose, onSubmit, task, columns }: TaskModalProps) {
  const isEditMode = Boolean(task);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState(task?.status || columns[0]?.name || '');
  const [subtasks, setSubtasks] = useState<Array<{ title: string; isCompleted: boolean }>>(
    task?.subtasks.length ? task.subtasks : [{ title: '', isCompleted: false }]
  );

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setStatus(columns[0]?.name || '');
    setSubtasks([{ title: '', isCompleted: false }]);
  }, [columns]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    // Validate title length
    if (!trimmedTitle || trimmedTitle.length > 100) {
      return;
    }

    // Validate description length
    if (description.length > 1000) {
      return;
    }

    // Sanitize inputs
    const sanitizedTitle = sanitizeTaskTitle(trimmedTitle);
    const sanitizedDescription = sanitizeTaskDescription(description.trim());

    // Sanitize subtasks
    const sanitizedSubtasks = subtasks
      .filter((st) => st.title.trim())
      .map((st) => ({
        title: st.title.trim().slice(0, 200), // Limit subtask title to 200 chars
        isCompleted: st.isCompleted,
      }));

    if (sanitizedTitle) {
      onSubmit({
        title: sanitizedTitle,
        description: sanitizedDescription,
        status,
        subtasks: sanitizedSubtasks,
      });
      resetForm();
      onClose();
    }
  }, [title, description, status, subtasks, onSubmit, onClose, resetForm]);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const addSubtask = useCallback(() => {
    setSubtasks(prev => [...prev, { title: '', isCompleted: false }]);
  }, []);

  const removeSubtask = useCallback((index: number) => {
    setSubtasks(prev => {
      if (prev.length > 1) {
        return prev.filter((_, i) => i !== index);
      }
      return prev;
    });
  }, []);

  const updateSubtask = useCallback((index: number, value: string) => {
    setSubtasks(prev => {
      const newSubtasks = [...prev];
      newSubtasks[index] = { ...newSubtasks[index], title: value };
      return newSubtasks;
    });
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle data-testid="task-modal">{isEditMode ? 'Edit Task' : 'Add New Task'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                data-testid="task-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Research competitors"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                data-testid="task-description-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus} required>
                <SelectTrigger data-testid="task-status-select">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((column) => (
                    <SelectItem key={column.id} value={column.name}>
                      {column.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Subtasks</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addSubtask}
                  data-testid="add-subtask-button"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Subtask
                </Button>
              </div>

              <div className="space-y-2">
                {subtasks.map((subtask, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      data-testid={`subtask-input-${index}`}
                      value={subtask.title}
                      onChange={(e) => updateSubtask(index, e.target.value)}
                      placeholder="Subtask title"
                      required={index === 0}
                    />
                    {subtasks.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        data-testid={`remove-subtask-button-${index}`}
                        onClick={() => removeSubtask(index)}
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
            <Button type="submit" data-testid="submit-task-button">
              {isEditMode ? 'Save Changes' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
