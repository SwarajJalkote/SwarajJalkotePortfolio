import { describe, it, expect } from 'vitest';
import { countValue } from '../../src/ui/count';

describe('countValue', () => {
  it('starts at 0 and ends exactly on the target', () => {
    expect(countValue(90, 0)).toBe(0);
    expect(countValue(90, 1)).toBe(90);
    expect(countValue(90, 1.5)).toBe(90);
    expect(countValue(90, -1)).toBe(0);
  });

  it('only ever increases and returns whole numbers', () => {
    let prev = -1;
    for (let i = 0; i <= 20; i++) {
      const v = countValue(75, i / 20);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
});
