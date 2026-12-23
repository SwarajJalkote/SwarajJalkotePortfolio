import { test, expect } from './base';

const viewports = [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1080 },
  { width: 1024, height: 768 },
];

for (const vp of viewports) {
  test(`stage is 16:9, fits and page does not scroll at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto('/');
    const stage = page.locator('#stage');
    await expect(stage).toBeVisible();

    const box = (await stage.boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
    expect(box.width).toBeLessThanOrEqual(vp.width + 0.5);
    expect(box.height).toBeLessThanOrEqual(vp.height + 0.5);
    // largest fit: touches either both horizontal or both vertical edges
    expect(Math.abs(box.width - vp.width) < 1 || Math.abs(box.height - vp.height) < 1).toBe(true);

    const overflow = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth > window.innerWidth,
      y: document.documentElement.scrollHeight > window.innerHeight,
    }));
    expect(overflow).toEqual({ x: false, y: false });
  });
}

test('stage shows the poster image', async ({ page }) => {
  await page.goto('/');
  const poster = page.locator('#stage [data-testid="poster"]');
  await expect(poster).toBeVisible();
  await expect
    .poll(() => poster.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
});

test('letterbox uses the ink colour', async ({ page }) => {
  await page.goto('/');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(71, 40, 23)');
});
