import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Words that must never appear on the site (the client and product names, and the author's middle name). They are kept
 * out of the repository on purpose: a git-ignored `.denylist.txt` (one per line) locally, and the CLIENT_DENYLIST secret
 * (comma separated) in CI.
 */
export function parseDenylist(fileText: string, envText: string): string[] {
  const all = [...fileText.split('\n'), ...envText.split(',')]
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(all)];
}

/** In CI an empty list is an error, not a reason to skip the scan. */
export function requireTerms(terms: string[], ci: boolean): string[] {
  if (ci && terms.length === 0) {
    throw new Error(
      'CLIENT_DENYLIST is empty in CI: set the repository secret so the client-name scan really runs.',
    );
  }
  return terms;
}

export function loadDenylist(): string[] {
  const file = resolve(import.meta.dirname, '../.denylist.txt');
  const terms = parseDenylist(
    existsSync(file) ? readFileSync(file, 'utf8') : '',
    process.env.CLIENT_DENYLIST ?? '',
  );
  return requireTerms(terms, Boolean(process.env.CI));
}
