'use client';

import React, { useState, useEffect } from 'react';
import { useKanban } from '@/lib/kanban-context';
import { Task } from '@/types';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TaskModal() {
  const { modal, closeModal, updateTask, addTask, activeBoard, openModal } = useKanban();
  const [task, setTask] = useState<Task>({
    title: '',
    description: '',
    status: '',
    subtasks: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (modal.task) {
      setTask({ ...modal.task });
      if (!modal.task.status && activeBoard?.columns.length) {
        setTask((prev) => ({ ...prev, status: activeBoard.columns[0].name }));
      }
    } else if (modal.type === 'create') {
      setTask({
        title: '',
        description: '',
        status: modal.columnName || activeBoard?.columns[0]?.name || '',
        subtasks: [{ title: '', isCompleted: false }, { title: '', isCompleted: false }],
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal.type, modal.task, modal.columnName]);

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {};

    if (!task.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const cleanedTask: Task = {
      ...task,
      subtasks: task.subtasks.filter((st) => st.title.trim()),
    };

    if (modal.type === 'edit') {
      updateTask(cleanedTask, task.status);
    } else if (modal.type === 'create' && modal.columnName) {
      addTask(modal.columnName, cleanedTask);
    }

    closeModal();
  };

  const handleAddSubtask = () => {
    setTask((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: '', isCompleted: false }],
    }));
  };

  const handleRemoveSubtask = (index: number) => {
    setTask((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index),
    }));
  };

  const handleSubtaskChange = (index: number, value: string) => {
    setTask((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((st, i) =>
        i === index ? { ...st, title: value } : st
      ),
    }));
  };

  const toggleSubtask = (index: number) => {
    setTask((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((st, i) =>
        i === index ? { ...st, isCompleted: !st.isCompleted } : st
      ),
    }));
  };

  const isOpen = modal.type === 'edit' || modal.type === 'create' || modal.type === 'view';
  const isViewMode = modal.type === 'view';

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-h-[90vh] w-full overflow-auto bg-white dark:bg-kanban-dark-grey sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-gray-900 dark:text-white">
            {isViewMode ? task.title : modal.type === 'edit' ? 'Edit Task' : 'Add New Task'}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4">
            {/* Title */}
            {!isViewMode && (
              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-600 dark:text-gray-400">
                  Title
                </Label>
                <Input
                  id="title"
                  value={task.title}
                  onChange={(e) => {
                    setTask((prev) => ({ ...prev, title: e.target.value }));
                    setErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  placeholder="e.g. Take coffee break"
                  className={cn(
                    'border-gray-300 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey dark:text-white',
                    errors.title && 'border-red-500'
                  )}
                />
                {errors.title && (
                  <p className="text-sm text-red-500">{errors.title}</p>
                )}
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-gray-600 dark:text-gray-400">
                Description
              </Label>
              <Textarea
                id="description"
                value={task.description}
                onChange={(e) => setTask((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="e.g. It's always good to take a break. This 15 minute break will recharge the batteries a little."
                className="min-h-[100px] resize-none border-gray-300 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey dark:text-white"
                disabled={isViewMode}
              />
            </div>

            {/* Subtasks */}
            <div className="space-y-3">
              <Label className="text-gray-600 dark:text-gray-400">
                Subtasks
              </Label>
              <div className="space-y-2">
                {task.subtasks.map((subtask, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 p-3 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey"
                  >
                    {isViewMode ? (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleSubtask(index)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleSubtask(index);
                            }
                          }}
                          aria-label={subtask.isCompleted ? `Mark ${subtask.title} as incomplete` : `Mark ${subtask.title} as complete`}
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                            subtask.isCompleted
                              ? 'bg-kanban-purple border-kanban-purple'
                              : 'border-gray-400 dark:border-gray-500'
                          )}
                        >
                          {subtask.isCompleted && <Check size={14} className="text-white" />}
                        </button>
                        <span
                          className={cn(
                            'flex-1 text-sm',
                            subtask.isCompleted && 'text-gray-400 line-through'
                          )}
                        >
                          {subtask.title}
                        </span>
                      </>
                    ) : (
                      <>
                        <Input
                          value={subtask.title}
                          onChange={(e) => handleSubtaskChange(index, e.target.value)}
                          placeholder="e.g. Make coffee"
                          aria-label={`Subtask ${index + 1} title`}
                          className="border-none bg-transparent shadow-none dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSubtask(index)}
                          aria-label={`Remove subtask ${index + 1}`}
                          className="rounded p-1 text-gray-400 hover:bg-gray-200 dark:hover:bg-kanban-lines-dark"
                        >
                          <X size={16} />
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {!isViewMode && (
                <Button
                  onClick={handleAddSubtask}
                  variant="secondary"
                  className="w-full bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-kanban-dark-grey dark:text-gray-400 dark:hover:bg-kanban-lines-dark"
                >
                  + Add New Subtask
                </Button>
              )}
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status" className="text-gray-600 dark:text-gray-400">
                Status
              </Label>
              <Select
                value={task.status}
                onValueChange={(value) => setTask((prev) => ({ ...prev, status: value }))}
                disabled={isViewMode}
              >
                <SelectTrigger className="border-gray-300 dark:border-kanban-lines-dark dark:bg-kanban-very-dark-grey dark:text-white">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-kanban-dark-grey">
                  {activeBoard?.columns.map((column) => (
                    <SelectItem
                      key={column.name}
                      value={column.name}
                      className="dark:text-white"
                    >
                      {column.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 sm:gap-0">
          {isViewMode ? (
            <>
              <Button
                onClick={() => {
                  if (modal.task) {
                    openModal({ type: 'edit', task: modal.task, columnName: modal.columnName });
                  }
                }}
                variant="secondary"
                className="bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-kanban-dark-grey dark:text-white dark:hover:bg-kanban-lines-dark"
              >
                Edit
              </Button>
            </>
          ) : (
            <>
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
                {modal.type === 'edit' ? 'Save Changes' : 'Create Task'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
