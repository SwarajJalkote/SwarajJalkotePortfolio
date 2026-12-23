import { describe, it, expect } from 'vitest';
import { safeStorage } from '../../src/lib/storage';

describe('safeStorage', () => {
  it('uses the real storage when it works', () => {
    const real = new Map<string, string>();
    const backing = {
      getItem: (k: string) => real.get(k) ?? null,
      setItem: (k: string, v: string) => void real.set(k, v),
      removeItem: (k: string) => void real.delete(k),
    };
    const s = safeStorage(() => backing);
    s.setItem('a', '1');
    expect(real.get('a')).toBe('1');
    expect(s.getItem('a')).toBe('1');
    s.removeItem('a');
    expect(real.has('a')).toBe(false);
  });

  it('falls back to memory when the browser refuses access (blocked site data)', () => {
    const s = safeStorage(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    expect(s.getItem('a')).toBeNull();
    s.setItem('a', '1');
    expect(s.getItem('a')).toBe('1');
    s.removeItem('a');
    expect(s.getItem('a')).toBeNull();
  });

  it('keeps working in memory when writes fail (quota, private mode)', () => {
    const backing = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
      removeItem: () => {},
    };
    const s = safeStorage(() => backing);
    expect(() => s.setItem('a', '1')).not.toThrow();
    expect(s.getItem('a')).toBe('1');
  });
});
