import { cn } from '../utils';

describe('cn utility function', () => {
  describe('basic functionality', () => {
    it('should merge class names correctly', () => {
      expect(cn('foo', 'bar')).toBe('foo bar');
    });

    it('should handle single class name', () => {
      expect(cn('foo')).toBe('foo');
    });

    it('should handle empty input', () => {
      expect(cn()).toBe('');
    });

    it('should handle conditional classes', () => {
      expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
    });

    it('should handle undefined and null', () => {
      expect(cn('foo', undefined, null, 'bar')).toBe('foo bar');
    });
  });

  describe('tailwind merge behavior', () => {
    it('should handle conflicting tailwind classes', () => {
      expect(cn('p-4', 'p-2')).toBe('p-2');
    });

    it('should merge conflicting classes from right to left', () => {
      expect(cn('text-red-500 bg-blue-500', 'text-green-500')).toBe('bg-blue-500 text-green-500');
    });

    it('should handle responsive prefixes', () => {
      expect(cn('p-4 md:p-8', 'md:p-6')).toBe('p-4 md:p-6');
    });

    it('should handle hover, focus states', () => {
      expect(cn('bg-red-500 hover:bg-red-600', 'hover:bg-red-700')).toBe('bg-red-500 hover:bg-red-700');
    });
  });

  describe('conditional classes', () => {
    it('should include class when condition is true', () => {
      const isActive = true;
      expect(cn('base', isActive && 'active')).toBe('base active');
    });

    it('should exclude class when condition is false', () => {
      const isActive = false;
      expect(cn('base', isActive && 'active')).toBe('base');
    });

    it('should handle ternary operators', () => {
      const isActive = true;
      expect(cn('base', isActive ? 'active' : 'inactive')).toBe('base active');
    });
  });

  describe('complex scenarios', () => {
    it('should handle arrays of classes', () => {
      expect(cn(['foo', 'bar'], 'baz')).toBe('foo bar baz');
    });

    it('should handle objects with boolean values', () => {
      expect(cn({ foo: true, bar: false, baz: true })).toBe('foo baz');
    });

    it('should handle template literals', () => {
      const prefix = 'prefix-';
      expect(cn(`${prefix}foo`, 'bar')).toBe('prefix-foo bar');
    });

    it('should deduplicate classes', () => {
      expect(cn('foo', 'bar', 'foo')).toBe('bar foo');
    });
  });

  describe('real-world usage', () => {
    it('should handle button component classes', () => {
      const base = 'px-4 py-2 rounded';
      const variant = 'bg-blue-500 text-white';
      const size = 'text-lg';
      expect(cn(base, variant, size)).toBe('px-4 py-2 rounded bg-blue-500 text-white text-lg');
    });

    it('should handle conditional variants', () => {
      const isActive = true;
      const base = 'px-4 py-2';
      expect(cn(base, isActive ? 'bg-blue-500' : 'bg-gray-500')).toBe('px-4 py-2 bg-blue-500');
    });

    it('should handle multiple state classes', () => {
      const isDisabled = false;
      const isLoading = true;
      expect(
        cn(
          'btn',
          isDisabled && 'opacity-50 cursor-not-allowed',
          isLoading && 'animate-pulse'
        )
      ).toBe('btn animate-pulse');
    });
  });
});
