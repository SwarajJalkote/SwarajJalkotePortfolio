import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const workflow = readFileSync(resolve(root, '.github/workflows/deploy.yml'), 'utf8');

describe('deploy workflow hardening', () => {
  it('pins every third-party action to a full commit SHA', () => {
    const uses = [...workflow.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map((m) => m[1]);
    expect(uses.length).toBeGreaterThan(0);
    for (const u of uses) expect(u, u).toMatch(/@[0-9a-f]{40}$/);
  });

  it('grants write permissions only to the deploy job', () => {
    const top = workflow.split(/^jobs:/m)[0];
    expect(top).toMatch(/permissions:\s*\n\s+contents: read/);
    expect(top).not.toMatch(/(pages|id-token|contents):\s*write/);
    const deploy = workflow.split(/^\s{2}deploy:/m)[1];
    expect(deploy).toMatch(/pages: write/);
    expect(deploy).toMatch(/id-token: write/);
  });

  it('installs without running package scripts, and checks registry signatures', () => {
    expect(workflow).toMatch(/npm ci --ignore-scripts/);
    expect(workflow).toMatch(/npm audit signatures/);
  });

  it('does not run on pull requests, so secrets are never exposed to forks', () => {
    expect(workflow).not.toMatch(/pull_request/);
  });

  it('has Dependabot watching actions and npm', () => {
    const f = resolve(root, '.github/dependabot.yml');
    expect(existsSync(f)).toBe(true);
    const text = readFileSync(f, 'utf8');
    expect(text).toMatch(/package-ecosystem: github-actions/);
    expect(text).toMatch(/package-ecosystem: npm/);
  });
});
