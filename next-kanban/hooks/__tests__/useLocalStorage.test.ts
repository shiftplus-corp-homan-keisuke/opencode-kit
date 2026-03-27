import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '../useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Mock window object
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(),
        setItem: jest.fn(),
        clear: jest.fn(),
        removeItem: jest.fn(),
      },
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should return initial value when localStorage is empty', () => {
      const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

      expect(result.current[0]).toBe('default');
    });

    it('should return stored value from localStorage', () => {
      const storedValue = { name: 'Test', count: 42 };
      (localStorage.getItem as vi.Mock).mockReturnValueOnce(JSON.stringify(storedValue));

      const { result } = renderHook(() => useLocalStorage('test-key', { name: '', count: 0 }));

      expect(result.current[0]).toEqual(storedValue);
    });

    it('should handle JSON parse errors gracefully', () => {
      (localStorage.getItem as vi.Mock).mockReturnValueOnce('invalid-json');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { result } = renderHook(() => useLocalStorage('test-key', 'fallback'));

      expect(result.current[0]).toBe('fallback');
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('setValue', () => {
    it('should update value and store in localStorage', () => {
      const { result } = renderHook(() => useLocalStorage<string>('test-key', 'initial'));

      act(() => {
        result.current[1]('updated');
      });

      expect(result.current[0]).toBe('updated');
      expect(localStorage.setItem).toHaveBeenCalledWith('test-key', JSON.stringify('updated'));
    });

    it('should handle localStorage setItem errors', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      (localStorage.setItem as vi.Mock).mockImplementationOnce(() => {
        throw new Error('Storage quota exceeded');
      });

      const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

      act(() => {
        result.current[1]('updated');
      });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('type safety', () => {
    it('should handle complex objects', () => {
      const complexValue = { nested: { value: [1, 2, 3] } };
      const { result } = renderHook(() => useLocalStorage('complex', complexValue));

      expect(result.current[0]).toEqual(complexValue);
    });

    it('should handle arrays', () => {
      const arrayValue = [1, 2, 3, 4, 5];
      const { result } = renderHook(() => useLocalStorage('array', arrayValue));

      expect(result.current[0]).toEqual(arrayValue);
    });

    it('should handle boolean values', () => {
      const { result } = renderHook(() => useLocalStorage('bool', false));

      act(() => {
        result.current[1](true);
      });

      expect(result.current[0]).toBe(true);
    });
  });

  describe('SSR compatibility', () => {
    it('should work when window is undefined (SSR)', () => {
      const originalWindow = global.window;
      // @ts-ignore - Simulating SSR environment
      delete global.window;

      const { result } = renderHook(() => useLocalStorage('ssr-test', 'initial'));

      expect(result.current[0]).toBe('initial');

      global.window = originalWindow;
    });
  });
});
