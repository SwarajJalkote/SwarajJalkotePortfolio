import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../src/content');
const read = (f: string) => JSON.parse(readFileSync(resolve(dir, f), 'utf8'));

export const content = read('content.json');
export const hotspots = read('hotspots.json');
