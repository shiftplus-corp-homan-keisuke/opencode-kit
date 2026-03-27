'use client';

import React from 'react';
import { useKanban } from '@/lib/kanban-context';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export function DeleteModal() {
  const { modal, closeModal, deleteTask } = useKanban();

  const handleDelete = () => {
    if (modal.task) {
      deleteTask(modal.task);
    }
    closeModal();
  };

  const isOpen = modal.type === 'delete';

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-md bg-white dark:bg-kanban-dark-grey">
        <DialogHeader>
          <DialogTitle className="text-gray-900 dark:text-white">
            Delete this task?
          </DialogTitle>
          <DialogDescription className="text-gray-500 dark:text-gray-400">
            Are you sure you want to delete the &apos;{modal.task?.title}&apos; task? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            onClick={closeModal}
            variant="secondary"
            className="bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-kanban-dark-grey dark:text-white dark:hover:bg-kanban-lines-dark"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            variant="destructive"
            className="bg-kanban-red text-white hover:bg-kanban-light-red"
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
