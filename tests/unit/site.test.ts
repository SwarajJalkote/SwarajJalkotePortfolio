import { describe, it, expect } from 'vitest';
import { siteHost, renderSitemap, renderRobots } from '../../src/lib/site';
import { fillTokens } from '../../src/lib/tokens';
import { content } from '../../src/content';

describe('site address', () => {
  it('is one https origin with a trailing slash, in content.json', () => {
    expect(content.site.url).toBe('https://swarajjalkote.github.io/');
    expect(siteHost(content.site.url)).toBe('swarajjalkote.github.io');
  });

  it('rejects anything that is not a plain https origin', () => {
    for (const bad of [
      'http://x.dev/',
      'https://x.dev',
      'https://x.dev/path/',
      'x.dev',
      'https://user@x.dev/',
      '',
    ]) {
      expect(() => siteHost(bad), bad).toThrow();
    }
  });

  it('writes the sitemap and robots.txt from that one address', () => {
    expect(renderSitemap(content.site.url)).toContain('<loc>https://swarajjalkote.github.io/</loc>');
    expect(renderSitemap(content.site.url, '2026-12-26')).toContain(
      '<lastmod>2026-12-26</lastmod>',
    );
    expect(renderRobots(content.site.url)).toContain(
      'Sitemap: https://swarajjalkote.github.io/sitemap.xml',
    );
    expect(renderRobots(content.site.url)).toMatch(/User-agent: \*\s+Allow: \//);
  });

  it('fills the address into page templates', () => {
    const html = fillTokens(
      '<link href="{{SITE_URL}}"><meta content="{{SITE_URL}}og-image.png">',
      content,
      '2026-12-23',
    );
    expect(html).toBe(
      '<link href="https://swarajjalkote.github.io/"><meta content="https://swarajjalkote.github.io/og-image.png">',
    );
  });
});
