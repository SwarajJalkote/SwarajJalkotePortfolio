import { test, expect } from './base';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, extname, join } from 'node:path';
import { loadDenylist } from '../denylist';

const dist = resolve(import.meta.dirname, '../../dist');
const TEXT = new Set(['.html', '.js', '.css', '.json', '.txt', '.svg', '.xml', '.webmanifest']);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

const PHONE = [
  /\+\d{1,3}[\s-]?\(?\d{2,5}\)?[\s-]?\d{3,5}[\s-]?\d{3,5}/,
  /\b\d{5}[\s-]\d{5}\b/,
  /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/,
];

const textFiles = () => files(dist).filter((f) => TEXT.has(extname(f)));

test('built output contains no phone number', () => {
  expect(existsSync(dist)).toBe(true);
  for (const f of textFiles()) {
    const text = readFileSync(f, 'utf8');
    for (const re of PHONE) expect(text, `${f} matches ${re}`).not.toMatch(re);
  }
});

test('built output contains no denylisted client or product name', () => {
  const terms = loadDenylist();
  test.skip(
    terms.length === 0,
    'No denylist configured locally (.denylist.txt); CI requires CLIENT_DENYLIST',
  );
  for (const f of textFiles()) {
    const text = readFileSync(f, 'utf8').toLowerCase();
    for (const t of terms) expect(text.includes(t), `${f} contains a denylisted term`).toBe(false);
  }
});

test('no denylisted word appears in any built file name', () => {
  const terms = loadDenylist();
  test.skip(
    terms.length === 0,
    'No denylist configured locally (.denylist.txt); CI requires CLIENT_DENYLIST',
  );
  for (const f of files(dist)) {
    for (const t of terms)
      expect(f.toLowerCase().includes(t), `${f} has a denylisted word in its path`).toBe(false);
  }
});

test('every built page ships a strict Content-Security-Policy and referrer policy', () => {
  for (const page of ['index.html', 'plain.html', '404.html']) {
    const html = readFileSync(join(dist, page), 'utf8');
    const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    expect(csp, `${page} has no CSP`).toBeTruthy();
    expect(csp).toMatch(/default-src 'self'/);
    expect(csp).toMatch(/script-src 'self'/);
    expect(csp).toMatch(/object-src 'none'/);
    expect(csp).toMatch(/base-uri 'self'/);
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(html).toMatch(/<meta name="referrer" content="strict-origin-when-cross-origin"/);
    // the policy only works if the page has no inline script or inline style block
    expect(html.replace(/<noscript>[\s\S]*?<\/noscript>/g, '')).not.toMatch(
      /<script(?![^>]*\bsrc=)[^>]*>/,
    );
    expect(html).not.toMatch(/<style[\s>]/);
  }
});

test('the published PDFs carry no client name, middle name, phone number or personal metadata', async () => {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdfs = files(dist).filter((f) => extname(f) === '.pdf');
  expect(pdfs.length).toBeGreaterThan(0);
  const terms = loadDenylist();
  for (const f of pdfs) {
    const doc = await getDocument({ data: new Uint8Array(readFileSync(f)), useSystemFonts: true })
      .promise;
    let text = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      text +=
        (await page.getTextContent()).items.map((it) => ('str' in it ? it.str : '')).join(' ') +
        ' ';
    }
    const lower = text.toLowerCase();
    expect(lower.length, `${f} has no extractable text`).toBeGreaterThan(200);
    for (const t of terms) expect(lower.includes(t), `${f} contains "${t}"`).toBe(false);
    for (const re of PHONE) expect(text, `${f} matches ${re}`).not.toMatch(re);
    const meta = ((await doc.getMetadata()).info ?? {}) as Record<string, unknown>;
    expect(String(meta.Author ?? ''), 'PDF author metadata').not.toMatch(/\S/);
  }
});

test('the public title is Senior Software Engineer everywhere, in every built text file and the PDF', async () => {
  for (const f of textFiles()) {
    expect(readFileSync(f, 'utf8'), `${f} still uses the old title`).not.toMatch(
      /Senior Consultant/i,
    );
  }
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  for (const f of files(dist).filter((x) => extname(x) === '.pdf')) {
    const doc = await getDocument({ data: new Uint8Array(readFileSync(f)), useSystemFonts: true })
      .promise;
    let text = '';
    for (let i = 1; i <= doc.numPages; i++) {
      text += (await (await doc.getPage(i)).getTextContent()).items
        .map((it) => ('str' in it ? it.str : ''))
        .join(' ');
    }
    expect(text, `${f} still uses the old title`).not.toMatch(/Senior Consultant/i);
    expect(text).toMatch(/Senior Software Engineer/);
    // skills read as one line per group, as on the resume (the PDF text wraps, so compare with spaces collapsed)
    const flat = text.replace(/\s+/g, ' ');
    expect(flat).toContain(
      'Languages & Backend: Python, SQL, FastAPI, Django (DRF), Flask, Pydantic, SQLAlchemy',
    );
    expect(flat).toContain('Cloud (AWS): Lambda, ECS, EKS, Fargate, EC2, API Gateway, S3');
    expect(flat).toContain('GitHub | LinkedIn | Credly | Email');
    expect(flat).not.toContain('Download CV');
  }
});
