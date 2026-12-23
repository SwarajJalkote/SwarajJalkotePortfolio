import { test, expect, type Page } from './base';
import { content } from './data';

/** Collects Content-Security-Policy violations in the page (works in every engine). */
async function watch(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      (window as unknown as { __csp: string[] }).__csp.push(
        `${e.violatedDirective} ${e.blockedURI}`,
      );
    });
  });
}
const violations = (page: Page) =>
  page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);

test('the cafe, every tab, the audio and the cats run without a single CSP violation', async ({
  page,
}) => {
  await watch(page);
  await page.goto('/');
  await page.waitForSelector('#nav');
  for (const tab of content.ui.tabs as { id: string }[]) {
    await page.goto(`/#${tab.id}`);
    await expect(page.getByRole('dialog')).toBeVisible();
  }
  await page.goto('/#links/contact');
  await page.keyboard.press('Escape');
  await page.locator('[data-hotspot="cats"]').click();
  await page.locator('[data-hotspot="lamps"]').click();
  await page.locator('#audio-toggle').click();
  await page.waitForTimeout(500);
  expect(await violations(page)).toEqual([]);
});

test('the plain page and the 404 page run without CSP violations', async ({ page }) => {
  await watch(page);
  await page.goto('/plain.html');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await violations(page)).toEqual([]);
});

test('an injected inline script is blocked by the policy', async ({ page }) => {
  await watch(page);
  await page.goto('/');
  const ran = await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = '(window).__pwned = true';
    document.head.append(s);
    return Boolean((window as unknown as { __pwned?: boolean }).__pwned);
  });
  expect(ran).toBe(false);
  expect((await violations(page)).some((v) => v.startsWith('script-src'))).toBe(true);
});
