import { useState, useCallback } from 'react';
import type { z } from 'zod';

type StorageValue<T> = T | null;
type Schema<T> = z.ZodType<T>;

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  schema?: Schema<T>
): [T, (value: T | ((val: T) => T)) => void] {
  const isBrowser = typeof window !== 'undefined';

  // Parse and validate with Zod schema
  const parseStoredValue = useCallback((item: string | null): T => {
    if (!item) {
      return initialValue;
    }

    try {
      const parsed = JSON.parse(item);

      // If schema is provided, validate the parsed data
      if (schema) {
        const result = schema.safeParse(parsed);
        if (result.success) {
          return result.data;
        } else {
          console.error(
            `localStorage key "${key}": Validation failed`,
            result.error.flatten()
          );
          // Clear invalid data to prevent repeated errors
          window.localStorage.removeItem(key);
          return initialValue;
        }
      }

      // No schema, return parsed value as-is (less safe)
      return parsed as T;
    } catch (error) {
      console.error(`Error loading localStorage key "${key}":`, error);
      // Clear invalid/corrupted data
      if (isBrowser) {
        window.localStorage.removeItem(key);
      }
      return initialValue;
    }
  }, [initialValue, schema, key, isBrowser]);

  const [storedValue, setStoredValue] = useState<StorageValue<T>>(() => {
    if (!isBrowser) {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return parseStoredValue(item);
    } catch (error) {
      console.error(`Error loading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)): void => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue as T) : value;

      // Validate before storing if schema is provided
      if (schema) {
        const result = schema.safeParse(valueToStore);
        if (!result.success) {
          console.error(
            `localStorage key "${key}": Validation failed on save`,
            result.error.flatten()
          );
          throw new Error('Invalid data: Schema validation failed');
        }
      }

      setStoredValue(valueToStore);

      if (isBrowser) {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
      throw error;
    }
  }, [key, storedValue, schema, isBrowser]);

  return [storedValue as T, setValue];
}
