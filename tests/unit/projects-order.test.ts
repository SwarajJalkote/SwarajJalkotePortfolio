import { describe, it, expect } from 'vitest';
import { newestFirst } from '../../src/lib/order';
import { content } from '../../src/content';
import { renderSemantic } from '../../src/content/semantic';

describe('newestFirst', () => {
  it('sorts by year, newest first, and keeps the authored order for equal years', () => {
    const items = [
      { id: 'a', year: 2022 },
      { id: 'b', year: 2025 },
      { id: 'c', year: 2022 },
      { id: 'd', year: 2026 },
    ];
    expect(newestFirst(items).map((i) => i.id)).toEqual(['d', 'b', 'a', 'c']);
  });

  it('does not change the original array', () => {
    const items = [
      { id: 'a', year: 1 },
      { id: 'b', year: 2 },
    ];
    newestFirst(items);
    expect(items.map((i) => i.id)).toEqual(['a', 'b']);
  });
});

describe('projects section order', () => {
  it('lists personal projects before selected work in the page text', () => {
    const html = renderSemantic(content);
    const personalPos = html.indexOf(`<h3>${content.ui.labels.personalProjects}</h3>`);
    const workPos = html.indexOf(`<h3>${content.ui.labels.selectedWork}</h3>`);
    expect(personalPos).toBeGreaterThan(0);
    expect(workPos).toBeGreaterThan(personalPos);
  });

  it('includes TrackMyParcel and Wordsmith under personal projects, newest first', () => {
    const html = renderSemantic(content);
    const tmpPos = html.indexOf('https://github.com/SwarajJalkote/TrackMyParcel');
    const wsPos = html.indexOf('https://github.com/SwarajJalkote/Wordsmith');
    expect(tmpPos).toBeGreaterThan(0);
    expect(wsPos).toBeGreaterThan(tmpPos);
    expect(html).toContain('https://swarajjalkote.github.io/Wordsmith/');
  });

  it('lists the case studies newest first in the page text too', () => {
    const html = renderSemantic(content);
    const positions = newestFirst(content.projects.caseStudies).map((c) => html.indexOf(c.title));
    expect(positions.every((p) => p > 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('puts the FIX to Protobuf study third', () => {
    const ids = newestFirst(content.projects.caseStudies).map((c) => c.id);
    expect(ids.indexOf('fix-protobuf')).toBe(2);
  });
});
