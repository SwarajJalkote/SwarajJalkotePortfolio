import { describe, it, expect } from 'vitest';
import { parseHash, formatRoute } from '../../src/ui/router';

const tabs = ['about', 'skills', 'experience', 'certifications', 'projects', 'links'];

describe('parseHash', () => {
  it('parses a tab', () => {
    expect(parseHash('#about', tabs)).toEqual({ tab: 'about' });
  });

  it('parses a tab with a section', () => {
    expect(parseHash('#links/contact', tabs)).toEqual({
      tab: 'links',
      section: 'contact',
    });
  });

  it('returns null for empty, bare hash and unknown tabs', () => {
    expect(parseHash('', tabs)).toBeNull();
    expect(parseHash('#', tabs)).toBeNull();
    expect(parseHash('#nope', tabs)).toBeNull();
  });

  it('ignores unsafe section characters', () => {
    expect(parseHash('#about/"><img>', tabs)).toEqual({ tab: 'about' });
  });
});

describe('formatRoute', () => {
  it('round-trips with parseHash', () => {
    for (const r of [{ tab: 'links' }, { tab: 'links', section: 'contact' }]) {
      expect(parseHash(formatRoute(r), tabs)).toEqual(r);
    }
  });
});
