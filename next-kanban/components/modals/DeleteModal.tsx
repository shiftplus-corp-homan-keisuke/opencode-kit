'use client';

import { memo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

export const DeleteModal = memo(function DeleteModal({
  open,
  onClose,
  onConfirm,
  title = 'Delete this item?',
  message = 'This action cannot be undone.',
}: DeleteModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-lg" data-testid="delete-modal-title">{title}</DialogTitle>
          </div>
          <DialogDescription className="ml-9" data-testid="delete-modal-message">{message}</DialogDescription>
        </DialogHeader>

        <DialogFooter className="ml-9">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} data-testid="confirm-delete-button">
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
