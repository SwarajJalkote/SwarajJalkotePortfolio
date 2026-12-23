import { describe, it, expect } from 'vitest';
import { renderSemantic, escapeHtml } from '../../src/content/semantic';
import { content } from '../../src/content';

describe('escapeHtml', () => {
  it('escapes markup characters', () => {
    expect(escapeHtml(`<a href="x">&'`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  });
});

describe('renderSemantic', () => {
  const html = renderSemantic(content);

  it('has one h1 and headings for every section', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    for (const heading of [
      'About',
      'Skills',
      'Experience',
      'Projects',
      'Certifications',
      'Links',
    ]) {
      expect(html).toContain(`>${heading}</h2>`);
    }
  });

  it('includes companies, stages, skills, certifications and links', () => {
    for (const c of content.experience.companies) {
      expect(html).toContain(escapeHtml(c.company));
      for (const s of c.stages ?? []) {
        expect(html).toContain(escapeHtml(s.name));
        for (const hl of s.highlights ?? []) expect(html).toContain(escapeHtml(hl));
      }
    }
    for (const g of content.skills.groups) expect(html).toContain(escapeHtml(g.name));
    for (const c of content.certifications.items) expect(html).toContain(escapeHtml(c.name));
    expect(html).toContain('https://github.com/SwarajJalkote');
  });

  it('writes each skill group as one inline line, like the resume', () => {
    for (const g of content.skills.groups) {
      expect(html).toContain(
        `<p><strong>${escapeHtml(g.name)}:</strong> ${g.items.map(escapeHtml).join(', ')}</p>`,
      );
    }
    expect(html).not.toMatch(/<h3>Languages &amp; Backend<\/h3>/);
  });

  it('writes the links as one inline row, with the CV download kept out of it', () => {
    const labels = content.links.items
      .filter((l) => !l.url.startsWith('mailto:'))
      .map((l) => l.label);
    const row = html.match(/<p id="sr-links">(.*?)<\/p>/s)![1];
    expect(row.replace(/<[^>]+>/g, '')).toBe(labels.join(' | '));
    expect(row).not.toMatch(/mailto:|download/);
    expect(html).toMatch(/<p class="no-print"><a href="\/[^"]+\.pdf" download>/);
  });

  it('includes the education grades from the resume', () => {
    expect(html).toContain('CGPA 8.82');
    expect(html).toContain('Aggregate 74.24%');
  });

  it('includes the impact numbers and the selected-work case studies', () => {
    for (const s of content.about.impact) expect(html).toContain(escapeHtml(s.label));
    for (const c of content.projects.caseStudies) expect(html).toContain(escapeHtml(c.title));
  });

  it('never writes the email address into the static HTML', () => {
    expect(html).not.toMatch(/mailto:|@gmail\.com/i);
  });

  it('escapes content', () => {
    const evil = structuredClone(content);
    evil.profile.tagline = '<script>alert(1)</script>';
    expect(renderSemantic(evil)).not.toContain('<script>');
  });

  it('gives external links rel=noopener noreferrer', () => {
    expect(html).toMatch(
      /<a href="https:\/\/github\.com\/SwarajJalkote" rel="noopener noreferrer">/,
    );
  });
});
