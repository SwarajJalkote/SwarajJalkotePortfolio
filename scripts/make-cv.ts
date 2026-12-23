// Run by hand after a build: `npm run build && npm run cv:pdf`. Prints the site's plain page to
// public/assets/<resume file>, so the downloadable CV contains exactly the (anonymised) text on the site and
// nothing else. Commit the result. Replace the file with your own export if you prefer a designed CV, and
// `npm run test:e2e` will check that export for client names, the middle name, phone numbers and author metadata.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const root = resolve(import.meta.dirname, '..');
const content = JSON.parse(await readFile(resolve(root, 'src/content/content.json'), 'utf8'));
const out = resolve(root, 'public', content.links.resume.file);

const server = await preview({
  root,
  logLevel: 'error',
  preview: { port: 4179, strictPort: true, host: '127.0.0.1' },
});
try {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4179/plain.html');
  await page.emulateMedia({ media: 'print' });
  await page.evaluate((name) => (document.title = `${name}, CV`), content.profile.name);
  const pdf = await page.pdf({
    format: 'A4',
    margin: { top: '16mm', bottom: '16mm', left: '16mm', right: '16mm' },
    printBackground: false,
    displayHeaderFooter: false,
  });
  await writeFile(out, pdf);
  await browser.close();
  console.log(`wrote ${out} (${(pdf.length / 1024).toFixed(0)} KB)`);
} finally {
  await new Promise((r) => server.httpServer.close(r));
}
