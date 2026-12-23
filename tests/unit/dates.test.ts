import { describe, it, expect } from 'vitest';
import { formatMonth, formatRange } from '../../src/lib/dates';

describe('formatMonth', () => {
  it('formats YYYY-MM and YYYY-MM-DD as Mon YYYY', () => {
    expect(formatMonth('2025-08')).toBe('Aug 2025');
    expect(formatMonth('2026-11-14')).toBe('Nov 2026');
    expect(formatMonth('2019-06')).toBe('Jun 2019');
  });
});

describe('formatRange', () => {
  it('shows Present for an open end', () => {
    expect(formatRange('2025-08', null, 'Present')).toBe('Aug 2025 – Present');
  });

  it('shows both ends otherwise', () => {
    expect(formatRange('2019-06', '2022-03', 'Present')).toBe('Jun 2019 – Mar 2022');
  });
});
