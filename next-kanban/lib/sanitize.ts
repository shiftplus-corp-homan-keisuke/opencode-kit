import DOMPurify from 'dompurify';

/**
 * Sanitization utilities for user input.
 * Provides defense-in-depth against XSS attacks.
 */

// Configuration for DOMPurify
const PURIFY_CONFIG = {
  // Allow no tags by default - text only
  ALLOWED_TAGS: [],
  // Allow no attributes by default
  ALLOWED_ATTR: [],
  // Keep HTML entities in their encoded form
  KEEP_CONTENT: true,
  // Return the input if it contains malicious content (stripped)
  RETURN_TRUSTED_TYPE: false,
};

/**
 * Sanitizes a string input by removing all HTML tags and potentially malicious content.
 * This is used as a defense-in-depth measure alongside React's built-in escaping.
 *
 * @param input - The raw user input string
 * @returns The sanitized string with all HTML removed
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  // DOMPurify removes all HTML and potentially malicious content
  const sanitized = DOMPurify.sanitize(input, PURIFY_CONFIG);

  // Additional safety: remove any script-like patterns that might have slipped through
  return sanitized
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '') // Remove event handlers like onclick=
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim();
}

/**
 * Sanitizes an array of strings.
 *
 * @param inputs - Array of strings to sanitize
 * @returns Array of sanitized strings
 */
export function sanitizeArray(inputs: string[]): string[] {
  if (!Array.isArray(inputs)) {
    return [];
  }

  return inputs.map(sanitizeInput);
}

/**
 * Validates and sanitizes a board name.
 *
 * @param name - The board name to validate
 * @returns Sanitized board name
 */
export function sanitizeBoardName(name: string): string {
  const sanitized = sanitizeInput(name);
  // Enforce length limits
  return sanitized.slice(0, 50);
}

/**
 * Validates and sanitizes a column name.
 *
 * @param name - The column name to validate
 * @returns Sanitized column name
 */
export function sanitizeColumnName(name: string): string {
  const sanitized = sanitizeInput(name);
  // Enforce length limits
  return sanitized.slice(0, 50);
}

/**
 * Validates and sanitizes a task title.
 *
 * @param title - The task title to validate
 * @returns Sanitized task title
 */
export function sanitizeTaskTitle(title: string): string {
  const sanitized = sanitizeInput(title);
  // Enforce length limits
  return sanitized.slice(0, 100);
}

/**
 * Validates and sanitizes a task description.
 *
 * @param description - The task description to validate
 * @returns Sanitized task description
 */
export function sanitizeTaskDescription(description: string): string {
  const sanitized = sanitizeInput(description);
  // Enforce length limits
  return sanitized.slice(0, 1000);
}

/**
 * Sanitizes an object's string values recursively.
 * Useful for sanitizing entire data structures.
 *
 * @param obj - The object to sanitize
 * @returns A new object with all string values sanitized
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized = {} as T;

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      (sanitized as Record<string, unknown>)[key] = sanitizeInput(value);
    } else if (Array.isArray(value)) {
      (sanitized as Record<string, unknown>)[key] = value.map(item =>
        typeof item === 'string' ? sanitizeInput(item) : item
      );
    } else if (typeof value === 'object' && value !== null) {
      (sanitized as Record<string, unknown>)[key] = sanitizeObject(value as Record<string, unknown>);
    } else {
      (sanitized as Record<string, unknown>)[key] = value;
    }
  }

  return sanitized;
}
