import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vitest/config';
import { renderSemantic } from './src/content/semantic.ts';
import { stripNotes } from './src/content/strip.ts';
import { renderRobots, renderSitemap } from './src/lib/site.ts';
import { fillTokens } from './src/lib/tokens.ts';
import type { Content } from './src/content/types.ts';

const buildDate = new Date().toISOString().slice(0, 10);
/** Sub-path the site is served from ("/" for a root domain, "/Repo/" for a GitHub project page). */
const base = process.env.SITE_BASE ?? '/';

/** Everything the site loads comes from its own origin: no inline script or style, no plugins, no third parties. */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** Builds schema.org JSON-LD (Person, WebSite, and open-source projects) from content.json. */
function renderJsonLd(content: Content): string {
  const { profile, skills, certifications, projects, links, site } = content;
  const sameAs = links.items
    .filter((l) => l.url.startsWith('https://'))
    .map((l) => l.url);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: profile.name,
        url: site.url,
        description: profile.tagline,
      },
      {
        '@type': 'Person',
        name: profile.fullName,
        jobTitle: profile.title,
        worksFor: { '@type': 'Organization', name: profile.company },
        homeLocation: { '@type': 'Place', name: profile.location },
        url: site.url,
        description: profile.tagline,
        sameAs,
        knowsAbout: skills.groups.flatMap((g) => g.items),
        hasCredential: certifications.items.map((c) => ({
          '@type': 'EducationalOccupationalCredential',
          name: c.name,
          credentialCategory: 'certification',
          recognizedBy: { '@type': 'Organization', name: c.issuer },
          ...(c.verifyUrl ? { url: c.verifyUrl } : {}),
        })),
      },
      ...projects.items.map((p) => ({
        '@type': 'SoftwareSourceCode',
        name: p.name,
        description: p.summary,
        codeRepository: p.repoUrl,
        ...(p.demoUrl ? { url: p.demoUrl } : {}),
        author: { '@type': 'Person', name: profile.fullName },
        programmingLanguage: p.stack,
      })),
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/** Writes the semantic, no-JS version of the content and the shared tokens into every HTML page. */
function semanticContent(): Plugin {
  return {
    name: 'semantic-content',
    transformIndexHtml(html, ctx) {
      const raw = JSON.parse(readFileSync('./src/content/content.json', 'utf8'));
      const content = stripNotes(raw) as Content;
      const siteUrl = new URL(base, content.site.url).href;
      const siteContent = { ...content, site: { ...content.site, url: siteUrl } };
      let page = fillTokens(
        html.replace('<!--SEMANTIC_CONTENT-->', renderSemantic(siteContent)),
        siteContent,
        buildDate,
      );
      if (ctx.filename.endsWith('index.html')) {
        page = page.replace('</head>', `    ${renderJsonLd(siteContent)}\n  </head>`);
      }
      // The dev server injects inline styles for hot reload, so the policy is only applied to the built pages.
      return ctx.server
        ? page
        : page.replace(
            '<head>',
            `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
          );
    },
  };
}

/** sitemap.xml and robots.txt, from content.json's site.url. */
function siteFiles(): Plugin {
  const siteUrl = (): string =>
    (JSON.parse(readFileSync('./src/content/content.json', 'utf8')) as Content).site.url;
  return {
    name: 'site-files',
    generateBundle() {
      const url = new URL(base, siteUrl()).href;
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemap(url, buildDate),
      });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: renderRobots(url) });
    },
  };
}

export default defineConfig({
  base,
  plugins: [semanticContent(), siteFiles()],
  define: { __BUILD_DATE__: JSON.stringify(buildDate) },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: { input: { main: 'index.html', plain: 'plain.html', notFound: '404.html' } },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'jsdom',
  },
});
