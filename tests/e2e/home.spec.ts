import { test, expect } from './base';
import { content, hotspots } from './data';

const dialog = (page: import('@playwright/test').Page) => page.getByRole('dialog');

test.describe('home screen', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
  });

  test('introduces who this is and offers a way to get in touch', async ({ page }) => {
    const plate = page.locator('#plate');
    await expect(plate).toBeVisible();
    await expect(plate).toContainText(content.profile.name);
    await expect(plate).toContainText(content.profile.headline);
    await expect(plate.locator('.plate__headline')).toHaveText(
      'Senior Software Engineer · AI Architect',
    );
    await plate.getByRole('button', { name: content.ui.plate.cta }).click();
    await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('Links & Contact');
    await expect(page.locator('#contact')).toBeInViewport();
  });

  test('links to the plain page', async ({ page }) => {
    await expect(
      page.locator('#plate').getByRole('link', { name: content.ui.plate.plain }),
    ).toHaveAttribute('href', '/plain.html');
  });

  test('does not sit on top of any hotspot', async ({ page }) => {
    const plate = (await page.locator('#plate').boundingBox())!;
    for (const h of hotspots.hotspots as { id: string }[]) {
      const b = (await page.locator(`[data-hotspot="${h.id}"]`).boundingBox())!;
      const overlap =
        b.x < plate.x + plate.width &&
        b.x + b.width > plate.x &&
        b.y < plate.y + plate.height &&
        b.y + b.height > plate.y;
      expect(overlap, `${h.id} overlaps the plate`).toBe(false);
    }
  });

  test('is not reachable while a panel is open', async ({ page }) => {
    await page.goto('/#about');
    await expect(page.locator('#hotspots')).toHaveAttribute('inert', '');
  });
});

test('the plate is not part of the phone layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#plate')).toBeHidden();
});

test('shows an opening state until the video plays, then clears it', async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver(() => {
      const el = document.querySelector('#loading');
      if (el) (window as unknown as { __loading: string }).__loading = el.textContent ?? '';
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/');
  await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
  const seen = await page.evaluate(() => (window as unknown as { __loading?: string }).__loading);
  expect(seen).toBe(content.ui.loading);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('has no opening state because there is no video', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await expect(page.locator('#loading')).toHaveCount(0);
  });
});

test.describe('keyboard shortcuts', () => {
  test('number keys open tabs in nav order and Escape returns home', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('3');
    await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('Experience');
    await page.keyboard.press('4');
    await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('Certifications');
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await page.keyboard.press('9');
    await expect(dialog(page)).toHaveCount(0);
  });

  test('modifier combinations are left to the browser', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+1');
    await expect(dialog(page)).toHaveCount(0);
  });
});

test('if the video cannot load the poster stays, the opening label goes away quickly and everything still works', async ({
  page,
}) => {
  await page.route(/cafe-loop.*\.(webm|mp4)/, (route) => route.abort());
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await expect(page.locator('#loading')).toHaveCount(0, { timeout: 4000 });
  await expect(page.locator('#poster')).toBeVisible();
  await page.locator('[data-hotspot="about-sign"]').click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
