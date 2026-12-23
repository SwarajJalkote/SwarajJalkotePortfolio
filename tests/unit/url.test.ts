import { describe, it, expect } from 'vitest';
import { safeHref } from '../../src/lib/url';
import content from '../../src/content/content.json';

describe('safeHref', () => {
  it('keeps https, http, mailto and relative links', () => {
    expect(safeHref('https://github.com/SwarajJalkote')).toBe('https://github.com/SwarajJalkote');
    expect(safeHref('http://example.com/a?b=1')).toBe('http://example.com/a?b=1');
    expect(safeHref('mailto:someone@example.com')).toBe('mailto:someone@example.com');
    expect(safeHref('/assets/cv.pdf')).toBe('/assets/cv.pdf');
    expect(safeHref('#about')).toBe('#about');
  });

  it('replaces script-capable schemes with an inert link, however they are disguised', () => {
    for (const bad of [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      '  javascript:alert(1)',
      'java\nscript:alert(1)',
      'java\tscript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      'file:///etc/passwd',
      'blob:https://x/1',
      '//evil.example/x',
    ]) {
      expect(safeHref(bad), bad).toBe('#');
    }
  });

  it('every link in content.json is safe (so a bad URL fails CI, not production)', () => {
    const urls = [
      ...content.links.items.map((l) => l.url),
      ...content.certifications.items.map((c) => c.verifyUrl).filter((u): u is string => !!u),
      ...content.projects.items
        .flatMap((p: { repoUrl: string; demoUrl: string | null }) => [p.repoUrl, p.demoUrl])
        .filter((u): u is string => !!u),
      content.ui.credits.musicUrl,
    ];
    for (const u of urls) expect(safeHref(u), u).toBe(u);
  });
});
