import { describe, it, expect } from 'vitest';
import { parseDenylist, requireTerms } from '../denylist';

describe('denylist', () => {
  it('merges the file and the comma separated env value, lowercased, without blanks or duplicates', () => {
    expect(parseDenylist('Alpha\n\n beta \n', 'Beta, GAMMA ,,')).toEqual([
      'alpha',
      'beta',
      'gamma',
    ]);
    expect(parseDenylist('', '')).toEqual([]);
  });

  it('is allowed to be empty on a developer machine', () => {
    expect(requireTerms([], false)).toEqual([]);
  });

  it('fails the run in CI when no terms are configured, so the client-name scan can never be silently skipped', () => {
    expect(() => requireTerms([], true)).toThrow(/CLIENT_DENYLIST/);
    expect(requireTerms(['x'], true)).toEqual(['x']);
  });
});
