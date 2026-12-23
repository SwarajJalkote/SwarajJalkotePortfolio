import { test, expect } from './base';
import { content } from './data';

// Runs only in the phone projects (iPhone 14 on WebKit, Pixel 7 on Chromium). The rotate pop-up has its own spec,
// so here it is dismissed for the visit and these tests keep checking the list layout itself.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('cafe:rotate-dismissed', '1'));
});

test('phones get the list layout with no sideways scrolling', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hotspots')).toBeHidden();
  await expect(page.locator('#cafe-video')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'About' })).toBeVisible();
  const overflow = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  expect(overflow.scrollW).toBeLessThanOrEqual(overflow.innerW + 1);
});

test('tabs are easy to tap and switch content', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  const skills = nav.getByRole('link', { name: 'Skills' });
  const box = (await skills.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(40);
  await skills.tap();
  await expect(page.getByRole('region', { name: 'Skills' })).toBeVisible();
  await expect(page.locator('.chalkboard')).toBeVisible();
});

test('every tab fits the screen width', async ({ page }) => {
  for (const tab of content.ui.tabs as { id: string }[]) {
    await page.goto(`/#${tab.id}`);
    await expect(page.locator('.panel')).toBeVisible();
    const fits = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(fits, `${tab.id} overflows sideways`).toBe(true);
  }
});

test('body text is a readable size', async ({ page }) => {
  await page.goto('/#about');
  const size = await page
    .locator('.panel__body p')
    .nth(1)
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size).toBeGreaterThanOrEqual(16);
});
