import { describe, it, expect } from 'vitest';
import { moveIndex, indexFromRatio, positionPercent } from '../../src/ui/tabs/timeline-math';

describe('moveIndex', () => {
  it('moves and clamps at both ends', () => {
    expect(moveIndex(1, 1, 4)).toBe(2);
    expect(moveIndex(3, 1, 4)).toBe(3);
    expect(moveIndex(0, -1, 4)).toBe(0);
    expect(moveIndex(0, 10, 4)).toBe(3);
  });
});

describe('positionPercent', () => {
  it('spreads nodes evenly from 0 to 100', () => {
    const pos = [0, 1, 2, 3].map((i) => positionPercent(i, 4));
    expect(pos[0]).toBe(0);
    expect(pos[1]).toBeCloseTo(33.33, 1);
    expect(pos[2]).toBeCloseTo(66.67, 1);
    expect(pos[3]).toBe(100);
  });

  it('centres a single node', () => {
    expect(positionPercent(0, 1)).toBe(50);
  });
});

describe('indexFromRatio', () => {
  it('snaps a pointer ratio to the nearest node and clamps outside the rail', () => {
    expect(indexFromRatio(0, 4)).toBe(0);
    expect(indexFromRatio(0.4, 4)).toBe(1);
    expect(indexFromRatio(0.9, 4)).toBe(3);
    expect(indexFromRatio(-2, 4)).toBe(0);
    expect(indexFromRatio(5, 4)).toBe(3);
  });
});
