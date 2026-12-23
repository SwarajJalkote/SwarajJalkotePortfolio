import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';
import { content } from '../../src/content';
import { fillTokens } from '../../src/lib/tokens';
import { formatRange } from '../../src/lib/dates';

const src = resolve(import.meta.dirname, '../../src');
const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? sources(p) : extname(p) === '.ts' ? [p] : [];
  });

const flatten = (v: unknown): string[] =>
  typeof v === 'string'
    ? [v]
    : Array.isArray(v)
      ? v.flatMap(flatten)
      : v && typeof v === 'object'
        ? Object.values(v).flatMap(flatten)
        : [];

describe('visible labels live in content.json, not in code (BUILD_SPEC section 1)', () => {
  const labels = flatten(content.ui.labels);
  const code = sources(src).map((f) => ({ f, text: readFileSync(f, 'utf8') }));

  it('has labels, none empty', () => {
    expect(labels.length).toBeGreaterThan(30);
    for (const l of labels) expect(l.trim().length).toBeGreaterThan(0);
  });

  it('no label text appears as a string literal in the source', () => {
    for (const l of labels) {
      for (const { f, text } of code) {
        for (const q of ["'", '"', '`']) {
          expect(
            text.includes(`${q}${l}${q}`),
            `"${l}" is hard-coded in ${f.replace(src, 'src')}`,
          ).toBe(false);
        }
      }
    }
  });
});

describe('labels are wired in', () => {
  it('the open-ended date range uses the configured word', () => {
    expect(formatRange('2025-08', null, content.ui.labels.present)).toBe('Aug 2025 – Present');
    expect(formatRange('2025-08', null, 'Now')).toBe('Aug 2025 – Now');
  });

  it('the 404 page text comes from content', () => {
    const html = fillTokens(
      '<h1>{{NOT_FOUND_TITLE}}</h1><p>{{NOT_FOUND_BODY}}</p>',
      content,
      '2026-12-23',
    );
    expect(html).toContain(content.ui.labels.notFound.title);
    expect(html).toContain(content.ui.labels.notFound.body);
  });
});
