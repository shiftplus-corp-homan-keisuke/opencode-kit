"use client";

import { useState, useEffect, useCallback, memo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { sanitizeColumnName } from "@/lib/sanitize";

interface ColumnModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (columnName: string) => void;
  title?: string;
  description?: string;
  placeholder?: string;
}

export const ColumnModal = memo(function ColumnModal({
  open,
  onClose,
  onConfirm,
  title = "Add New Column",
  description = "Enter a name for the new column",
  placeholder = "e.g., In Progress",
}: ColumnModalProps) {
  // Using a key prop pattern - reset state when dialog closes
  const [columnName, setColumnName] = useState("");
  const [error, setError] = useState("");

  const handleClose = useCallback(() => {
    setColumnName("");
    setError("");
    onClose();
  }, [onClose]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    const trimmedName = columnName.trim();
    if (!trimmedName) {
      setError("Column name is required");
      return;
    }

    if (trimmedName.length > 50) {
      setError("Column name must be less than 50 characters");
      return;
    }

    // Sanitize input
    const sanitizedName = sanitizeColumnName(trimmedName);

    if (!sanitizedName) {
      setError("Invalid column name");
      return;
    }

    onConfirm(sanitizedName);
    handleClose();
  }, [columnName, onConfirm, handleClose]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  }, [handleSubmit]);

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              id="columnName"
              type="text"
              value={columnName}
              onChange={(e) => {
                setColumnName(e.target.value);
                setError("");
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              maxLength={50}
              autoFocus
              aria-invalid={!!error}
              aria-describedby={error ? "column-error" : undefined}
            />
            {error && (
              <p id="column-error" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Add Column</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});

// Toast component for alerts
interface ToastProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

export const Toast = memo(function Toast({ open, onClose, title, description, variant = "default" }: ToastProps) {
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-4">
      <div
        className={`rounded-lg border px-4 py-3 shadow-lg ${
          variant === "destructive"
            ? "bg-destructive text-destructive-foreground border-destructive"
            : "bg-background text-foreground border-border"
        }`}
        role="alert"
        aria-live="assertive"
      >
        <p className="font-medium">{title}</p>
        {description && <p className="text-sm opacity-90">{description}</p>}
      </div>
    </div>
  );
});
