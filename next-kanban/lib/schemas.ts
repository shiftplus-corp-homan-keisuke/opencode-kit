import { z } from 'zod';

/**
 * Zod schemas for runtime validation of localStorage data.
 * This prevents prototype pollution, XSS, and invalid data.
 */

// SubTask schema - nested tasks within a task
export const SubTaskSchema = z.object({
  title: z.string()
    .min(1, 'Subtask title is required')
    .max(200, 'Subtask title must be less than 200 characters')
    .transform(sanitizeInput),
  isCompleted: z.boolean(),
});

// Task schema - individual task items
export const TaskSchema = z.object({
  id: z.string()
    .min(1, 'Task ID is required')
    .refine(val => !val.includes('__proto__'), 'Invalid task ID')
    .refine(val => !val.includes('constructor'), 'Invalid task ID')
    .refine(val => !val.includes('prototype'), 'Invalid task ID'),
  title: z.string()
    .min(1, 'Task title is required')
    .max(100, 'Task title must be less than 100 characters')
    .transform(sanitizeInput),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .transform(sanitizeInput)
    .optional()
    .default(''),
  status: z.string()
    .min(1, 'Status is required')
    .max(50, 'Status must be less than 50 characters')
    .transform(sanitizeInput),
  subtasks: z.array(SubTaskSchema).default([]),
});

// Column schema - columns that contain tasks
export const ColumnSchema = z.object({
  id: z.string()
    .min(1, 'Column ID is required')
    .refine(val => !val.includes('__proto__'), 'Invalid column ID')
    .refine(val => !val.includes('constructor'), 'Invalid column ID')
    .refine(val => !val.includes('prototype'), 'Invalid column ID'),
  name: z.string()
    .min(1, 'Column name is required')
    .max(50, 'Column name must be less than 50 characters')
    .transform(sanitizeInput),
  tasks: z.array(TaskSchema).default([]),
});

// Board schema - top-level board objects
export const BoardSchema = z.object({
  id: z.string()
    .min(1, 'Board ID is required')
    .refine(val => !val.includes('__proto__'), 'Invalid board ID')
    .refine(val => !val.includes('constructor'), 'Invalid board ID')
    .refine(val => !val.includes('prototype'), 'Invalid board ID'),
  name: z.string()
    .min(1, 'Board name is required')
    .max(50, 'Board name must be less than 50 characters')
    .transform(sanitizeInput),
  columns: z.array(ColumnSchema).default([]),
});

// Array of boards schema
export const BoardsArraySchema = z.array(BoardSchema);

// Helper function to sanitize string inputs
function sanitizeInput(value: string): string {
  // Remove any potential HTML/script tags (defense in depth)
  // React escapes by default, but this adds an extra layer
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

// Type exports inferred from schemas
export type SubTask = z.infer<typeof SubTaskSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type Column = z.infer<typeof ColumnSchema>;
export type Board = z.infer<typeof BoardSchema>;
