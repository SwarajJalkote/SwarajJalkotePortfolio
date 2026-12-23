import { describe, it, expect } from 'vitest';
import { loadDenylist } from '../denylist';
import { stripNotes } from '../../src/content/strip';
import rawContent from '../../src/content/content.json';
import rawHotspots from '../../src/content/hotspots.json';

describe('stripNotes', () => {
  it('removes underscore keys at every depth, including inside arrays', () => {
    const input = { a: 1, _note: 'x', b: { _review: 'y', c: [{ _n: 1, d: 2 }, 3] } };
    expect(stripNotes(input)).toEqual({ a: 1, b: { c: [{ d: 2 }, 3] } });
  });

  it('leaves primitives and null untouched', () => {
    expect(stripNotes(null)).toBeNull();
    expect(stripNotes('s')).toBe('s');
    expect(stripNotes(4)).toBe(4);
  });
});

describe('content integrity', () => {
  it('Thoughtworks work is one anonymised client engagement', () => {
    const tw = rawContent.experience.companies.find((c) => c.id === 'thoughtworks')!;
    expect(tw.stages).toHaveLength(1);
    expect(tw.stages![0].name).toMatch(/^Client A/);
    const text = JSON.stringify(rawContent).toLowerCase();
    expect(text).not.toMatch(/\bmsp\b/);
    for (const term of loadDenylist())
      expect(text.includes(term), 'a denylisted word is in content.json').toBe(false);
  });

  const tabIds = rawContent.ui.tabs.map((t) => t.id);

  it('every tab hotspot points at an existing tab', () => {
    for (const h of rawHotspots.hotspots) {
      if (h.action.type === 'tab') expect(tabIds).toContain(h.action.id);
    }
  });

  it('hotspot boxes sit inside the stage', () => {
    for (const h of rawHotspots.hotspots) {
      expect(h.x).toBeGreaterThanOrEqual(0);
      expect(h.y).toBeGreaterThanOrEqual(0);
      expect(h.x + h.w).toBeLessThanOrEqual(100);
      expect(h.y + h.h).toBeLessThanOrEqual(100);
    }
  });

  it('no two hotspots lead to the same destination', () => {
    const dest = (h: (typeof rawHotspots.hotspots)[number]) => {
      const a = h.action as { type: string; id?: string; section?: string };
      return [a.type, a.id, a.section].filter(Boolean).join('/');
    };
    const keys = rawHotspots.hotspots.map(dest).filter((k) => k !== 'none');
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });

  it('every tab is reachable from the scene except where the nav is the only way', () => {
    const reachable = new Set(
      rawHotspots.hotspots
        .filter((h) => h.action.type === 'tab')
        .map((h) => (h.action as { id: string }).id),
    );
    expect(reachable.has('certifications')).toBe(true);
    expect(reachable.has('experience')).toBe(true);
  });

  it('hotspot ids are unique', () => {
    const ids = rawHotspots.hotspots.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
