/** The public address must be a bare https origin ("https://example.dev/"), so every derived URL is predictable. */
export function siteHost(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error(`site.url is not a URL: "${url}"`);
  }
  if (
    u.protocol !== 'https:' ||
    u.username ||
    u.password ||
    u.pathname !== '/' ||
    u.search ||
    u.hash ||
    !url.endsWith('/')
  ) {
    throw new Error(`site.url must be a bare https origin with a trailing slash, got "${url}"`);
  }
  return u.hostname;
}

export const renderSitemap = (url: string, lastmod?: string): string => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
  </url>
</urlset>
`;

export const renderRobots = (url: string): string => `User-agent: *
Allow: /

Sitemap: ${url}sitemap.xml
`;
