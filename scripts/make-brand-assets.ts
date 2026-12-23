// Run by hand: `npm run brand:assets`. Renders public/og-image.png (1200x630) and
// public/apple-touch-icon.png (180x180) with the site's own fonts. Commit the results.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const url = (p: string) => pathToFileURL(resolve(root, p)).href;
const content = JSON.parse(await readFile(resolve(root, 'src/content/content.json'), 'utf8'));

const fonts = `
  @font-face { font-family: 'Silkscreen'; src: url('${url('src/fonts/silkscreen-700.woff2')}'); font-weight: 700; }
  @font-face { font-family: 'VT323'; src: url('${url('src/fonts/vt323-400.woff2')}'); }
`;

// The poster has a navigation bar baked into its top 8.5%, so the crop starts below it.
const ogHtml = `<style>${fonts}
  body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #472817; }
  .scene { position: absolute; inset: 0; background: url('${url('src/media/cafe-poster.webp')}') -30px -62px / 1260px 709px no-repeat; }
  .plate { position: absolute; left: 40px; bottom: 40px; padding: 18px 28px; background: #f9e5c9; border: 6px solid #472817; box-shadow: 10px 10px 0 #472817; }
  .name { font: 700 46px 'Silkscreen'; text-transform: uppercase; color: #472817; }
  .role { margin-top: 6px; font: 34px 'VT323'; color: #37585f; }
  .url { position: absolute; right: 40px; bottom: 44px; padding: 6px 16px; background: #472817; font: 28px 'VT323'; color: #f8de94; }
</style>
<div class="scene"></div>
<div class="plate"><div class="name">${content.profile.name}</div><div class="role">${content.profile.headline}</div></div>
<div class="url">${new URL(content.site.url).hostname}</div>`;

const iconHtml = `<style>body{margin:0}img{display:block;width:180px;height:180px;image-rendering:pixelated}</style>
<img src="${url('public/favicon.svg')}" />`;

const browser = await chromium.launch();
const tmp = await mkdtemp(resolve(tmpdir(), 'brand-'));
const render = async (html: string, width: number, height: number, out: string) => {
  const page = await browser.newPage({ viewport: { width, height } });
  // A real file page (not setContent) so the file:// fonts and images are allowed to load.
  const file = resolve(tmp, `${Math.random().toString(36).slice(2)}.html`);
  await writeFile(file, html);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(root, out) });
  await page.close();
  console.log(`wrote ${out}`);
};

await render(ogHtml, 1200, 630, 'public/og-image.png');
await render(iconHtml, 180, 180, 'public/apple-touch-icon.png');
await browser.close();
await rm(tmp, { recursive: true, force: true });
