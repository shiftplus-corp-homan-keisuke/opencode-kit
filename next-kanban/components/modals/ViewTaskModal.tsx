'use client';

import { useState, useCallback, memo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Pencil, Trash2 } from 'lucide-react';
import type { Task, Column } from '@/types';

interface ViewTaskModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  columns: Column[];
  onUpdateTask: (task: Task) => void;
  onEditTask: () => void;
  onDeleteTask: () => void;
}

export const ViewTaskModal = memo(function ViewTaskModal({
  open,
  onClose,
  task,
  columns,
  onUpdateTask,
  onEditTask,
  onDeleteTask,
}: ViewTaskModalProps) {
  const [currentStatus, setCurrentStatus] = useState(task?.status || '');

  const handleToggleSubtask = useCallback((index: number) => {
    if (!task) return;
    const updatedSubtasks = [...task.subtasks];
    updatedSubtasks[index] = {
      ...updatedSubtasks[index],
      isCompleted: !updatedSubtasks[index].isCompleted,
    };
    onUpdateTask({ ...task, subtasks: updatedSubtasks });
  }, [task, onUpdateTask]);

  const handleStatusChange = useCallback((newStatus: string) => {
    setCurrentStatus(newStatus);
    if (task && newStatus !== task.status) {
      onUpdateTask({ ...task, status: newStatus });
    }
  }, [task, onUpdateTask]);

  if (!task) return null;

  const completedCount = task.subtasks.filter((st) => st.isCompleted).length;
  const totalCount = task.subtasks.length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg">{task.title}</DialogTitle>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={onEditTask}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onDeleteTask}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{task.description || 'No description'}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                Subtasks ({completedCount}/{totalCount})
              </h3>
            </div>

            <div className="space-y-2">
              {task.subtasks.map((subtask, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                  <Checkbox
                    id={`subtask-${index}`}
                    checked={subtask.isCompleted}
                    onCheckedChange={() => handleToggleSubtask(index)}
                  />
                  <label
                    htmlFor={`subtask-${index}`}
                    className={`flex-1 text-sm cursor-pointer ${
                      subtask.isCompleted ? 'line-through text-muted-foreground' : ''
                    }`}
                  >
                    {subtask.title}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">Current Status</h3>
            <div className="flex flex-wrap gap-2">
              {columns.map((column) => (
                <button
                  key={column.id}
                  onClick={() => handleStatusChange(column.name)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    currentStatus === column.name
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted-foreground/10'
                  }`}
                >
                  {column.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});
