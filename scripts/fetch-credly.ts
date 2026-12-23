// Run by hand: `npm run fetch:badges`. Writes src/media/badges/<credlyBadgeId>.png. Commit the result.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  MAX_BADGE_BYTES,
  findBadge,
  imageUrlFromPage,
  isPng,
  isTrustedImageUrl,
  type CredlyList,
} from './credly.ts';

const root = resolve(import.meta.dirname, '..');
const PROFILE = 'https://www.credly.com/users/swaraj-jalkote.8e293837/badges.json';
const UA = { 'user-agent': 'Mozilla/5.0 (portfolio build script)' };
const force = process.argv.includes('--force');

const content = JSON.parse(await readFile(resolve(root, 'src/content/content.json'), 'utf8'));
const certs = content.certifications.items.filter(
  (c: { credlyBadgeId?: string }) => c.credlyBadgeId,
);
const outDir = resolve(root, 'src/media/badges');
await mkdir(outDir, { recursive: true });

const list = (await (await fetch(PROFILE, { headers: UA })).json()) as CredlyList;

for (const cert of certs) {
  const id: string = cert.credlyBadgeId;
  const out = resolve(outDir, `${id}.png`);
  if (existsSync(out) && !force) {
    console.log(`skip   ${cert.name} (exists)`);
    continue;
  }

  const entry = findBadge(list, id);
  let url = entry?.image_url ?? null;
  if (!url) {
    const page = await fetch(`https://www.credly.com/badges/${id}/public_url`, { headers: UA });
    url = imageUrlFromPage(await page.text());
  }
  if (!url) {
    console.warn(`MISSING ${cert.name}: no image found`);
    continue;
  }

  if (entry?.issued_at_date && cert.issued && entry.issued_at_date !== cert.issued) {
    console.warn(
      `WARN   ${cert.name}: issued ${entry.issued_at_date} on Credly, ${cert.issued} in content.json`,
    );
  }

  if (!isTrustedImageUrl(url)) {
    console.warn(`REFUSED ${cert.name}: image URL is not on https://images.credly.com`);
    continue;
  }
  const res = await fetch(url, { headers: UA });
  if (!res.ok) {
    console.warn(`MISSING ${cert.name}: ${url} returned ${res.status}`);
    continue;
  }
  // A redirect must not lead away from Credly's image host.
  if (!isTrustedImageUrl(res.url)) {
    console.warn(`REFUSED ${cert.name}: redirected to ${new URL(res.url).hostname}`);
    continue;
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length > MAX_BADGE_BYTES || !isPng(bytes)) {
    console.warn(`REFUSED ${cert.name}: the download is not a PNG under ${MAX_BADGE_BYTES} bytes`);
    continue;
  }
  await writeFile(out, bytes);
  console.log(`saved  ${cert.name} -> src/media/badges/${id}.png`);
}
