// Run by hand: `npm run pipeline:label`. Renders pipeline/cert-label.png, the clean "CERTIFICATES" text
// that build-cafe-video.sh pastes over the garbled wall tag. 110x38 px (4K size); the script scales it down.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const font = pathToFileURL(resolve(root, 'src/fonts/vt323-400.woff2')).href;
const html = `<style>
  @font-face { font-family: 'VT323'; src: url('${font}'); }
  html, body { margin: 0; background: transparent; }
  div { width: 110px; height: 38px; display: grid; place-items: center; font: 21px/1 'VT323'; color: #4b2a17; letter-spacing: 0.2px; }
</style><div>CERTIFICATES</div>`;

const tmp = await mkdtemp(resolve(tmpdir(), 'label-'));
const file = resolve(tmp, 'label.html');
await writeFile(file, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 110, height: 38 } });
await page.goto(pathToFileURL(file).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: resolve(root, 'pipeline/cert-label.png'), omitBackground: true });
await browser.close();
await rm(tmp, { recursive: true, force: true });
console.log('wrote pipeline/cert-label.png');
