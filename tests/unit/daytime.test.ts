import { describe, it, expect } from 'vitest';
import { isNightTime, msUntilSwitch } from '../../src/lib/daytime';

const at = (h: number, m = 0, s = 0) => new Date(2026, 5, 1, h, m, s);

describe('isNightTime', () => {
  it('is night from 19:00 until 06:00, by the local clock', () => {
    expect(isNightTime(at(5, 59))).toBe(true);
    expect(isNightTime(at(6, 0))).toBe(false);
    expect(isNightTime(at(12))).toBe(false);
    expect(isNightTime(at(18, 59))).toBe(false);
    expect(isNightTime(at(19, 0))).toBe(true);
    expect(isNightTime(at(23, 30))).toBe(true);
    expect(isNightTime(at(0, 0))).toBe(true);
  });
});

describe('msUntilSwitch', () => {
  const hours = (n: number) => n * 60 * 60 * 1000;

  it('counts down to 19:00 during the day', () => {
    expect(msUntilSwitch(at(12))).toBe(hours(7));
    expect(msUntilSwitch(at(18, 59, 30))).toBe(30_000);
  });

  it('counts down to 06:00 at night, across midnight too', () => {
    expect(msUntilSwitch(at(20))).toBe(hours(10));
    expect(msUntilSwitch(at(23))).toBe(hours(7));
    expect(msUntilSwitch(at(5, 30))).toBe(30 * 60 * 1000);
  });

  it('is never zero, so a timer set at the boundary cannot spin', () => {
    expect(msUntilSwitch(at(19, 0))).toBe(hours(11));
    expect(msUntilSwitch(at(6, 0))).toBe(hours(13));
  });
});
