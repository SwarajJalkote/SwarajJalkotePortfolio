import { test, expect } from './base';
import { content, hotspots } from './data';

test('nav renders the tabs and a jazz control, with no brand button', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('button')).toHaveCount(1); // only the jazz control
  for (const tab of content.ui.tabs as { label: string }[]) {
    await expect(nav.getByRole('link', { name: tab.label })).toBeVisible();
  }
  await expect(nav.getByText(content.ui.audio.label, { exact: true })).toHaveCount(0);
  await expect(nav.getByRole('button', { name: content.ui.audio.play })).toBeVisible();
});

test('nav covers the top 8.5% of the stage', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  const box = (await page.locator('#nav').boundingBox())!;
  expect(box.y).toBeCloseTo(0, 0);
  expect(box.height).toBeCloseTo(1080 * 0.085, 0);
  expect(box.width).toBeCloseTo(1920, 0);
});

test('every hotspot renders as a button in the debug overlay', async ({ page }) => {
  await page.goto('/?debug=hotspots');
  for (const h of hotspots.hotspots as { id: string }[]) {
    const el = page.locator(`[data-hotspot="${h.id}"]`);
    await expect(el).toHaveCount(1);
    await expect(el).toHaveAttribute('data-debug-id', h.id);
  }
  await expect(page.locator('[data-hotspot]')).toHaveCount(hotspots.hotspots.length);
});

test('hotspots are positioned by percentage of the stage', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  const h = hotspots.hotspots[0];
  const box = (await page.locator(`[data-hotspot="${h.id}"]`).boundingBox())!;
  expect(box.x).toBeCloseTo((h.x / 100) * 1920, 0);
  expect(box.y).toBeCloseTo((h.y / 100) * 1080, 0);
  expect(box.width).toBeCloseTo((h.w / 100) * 1920, 0);
});

test('hover and focus show the hotspot label tooltip', async ({ page }) => {
  await page.goto('/');
  const el = page.locator('[data-hotspot="skills-chalkboard"]');
  const tip = page.locator('#tooltip');
  await expect(tip).toBeHidden();
  await el.hover();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText('Skills menu');
  await page.mouse.move(5, 5);
  await expect(tip).toBeHidden();
  await el.focus();
  await expect(tip).toBeVisible();
});

test('video is muted, loops, has a poster and webm before mp4', async ({ page }) => {
  await page.goto('/');
  const video = page.locator('#cafe-video');
  await expect(video).toHaveCount(1);
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
  expect(await video.evaluate((v: HTMLVideoElement) => v.loop)).toBe(true);
  expect(await video.getAttribute('poster')).toBeTruthy();
  const types = await video
    .locator('source')
    .evaluateAll((s) => s.map((x) => x.getAttribute('type')));
  expect(types).toEqual(['video/webm', 'video/mp4']);
});
