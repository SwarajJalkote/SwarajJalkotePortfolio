import { test, expect, type Page } from './base';
import { content } from './data';

// Runs only in the phone projects (iPhone 14 on WebKit, Pixel 7 on Chromium): touch screens held upright.
const ui = content.ui.rotate as { title: string; body: string; dismiss: string };
const prompt = (page: Page) => page.getByRole('dialog', { name: ui.title });

test('opening the cafe upright asks the visitor to turn the phone sideways', async ({ page }) => {
  await page.goto('/');
  await expect(prompt(page)).toBeVisible();
  await expect(prompt(page)).toContainText(ui.body);
  await expect(prompt(page).getByRole('button', { name: ui.dismiss })).toBeFocused();
  await expect(prompt(page)).toHaveAttribute('aria-modal', 'true');
});

test('the page behind it is softly blurred, dimmed a little and cannot be used', async ({
  page,
}) => {
  await page.goto('/');
  await expect(prompt(page)).toBeVisible();
  const blur = await page.locator('#rotate').evaluate((el) => {
    const cs = getComputedStyle(el);
    const raw =
      cs.getPropertyValue('backdrop-filter') || cs.getPropertyValue('-webkit-backdrop-filter');
    return parseFloat(/blur\(([\d.]+)px\)/.exec(raw)?.[1] ?? '0');
  });
  expect(blur, 'soft blur, not frosted glass').toBeGreaterThanOrEqual(3);
  expect(blur).toBeLessThanOrEqual(10);
  const box = (await page.locator('#rotate').boundingBox())!;
  const vp = page.viewportSize()!;
  expect(box.width).toBeGreaterThanOrEqual(vp.width - 1);
  expect(box.height).toBeGreaterThanOrEqual(vp.height - 1);
  await expect(page.locator('#stage')).toHaveAttribute('inert', '');
});

test('"Continue anyway" and Escape both close it and give the page back', async ({ page }) => {
  await page.goto('/');
  await prompt(page).getByRole('button', { name: ui.dismiss }).click();
  await expect(prompt(page)).toBeHidden();
  await expect(page.locator('#stage')).not.toHaveAttribute('inert');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Skills' }).tap();
  await expect(page.getByRole('region', { name: 'Skills' })).toBeVisible();

  await page.reload();
  await expect(prompt(page)).toBeHidden(); // remembered for this visit
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await expect(prompt(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(prompt(page)).toBeHidden();
});

test('turning the phone sideways removes it and shows the cafe; turning back asks again', async ({
  page,
}) => {
  await page.goto('/');
  await prompt(page).getByRole('button', { name: ui.dismiss }).click();
  await expect(prompt(page)).toBeHidden();

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(prompt(page)).toBeHidden();
  await expect(page.locator('#hotspots')).toBeVisible();
  await expect(page.locator('#cafe-video')).toHaveCount(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(prompt(page)).toBeVisible(); // dismissal does not outlive a rotation
});

test('sideways from the start: no pop-up at all', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  await expect(page.locator('#hotspots')).toBeVisible();
  await expect(page.locator('#rotate')).toBeHidden();
});
