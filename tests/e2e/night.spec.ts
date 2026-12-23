import { test, expect } from './base';

const lamps = '[data-hotspot="lamps"]';

test('the night media is not downloaded until the lights go off', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(requested.some((u) => u.includes('night'))).toBe(false);
  await expect(page.locator('#cafe-video-night')).toHaveCount(0);
});

test('lights off shows the night poster and plays the night video in place of the day one', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  const day = page.locator('#cafe-video');
  await expect.poll(() => day.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);

  await page.locator(lamps).click();
  const night = page.locator('#cafe-video-night');
  await expect(night).toHaveCount(1);
  await expect(page.locator('#stage')).toHaveClass(/is-night/);
  await expect
    .poll(() => night.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15000 })
    .toBeGreaterThan(0);
  await expect(night).toHaveCSS('opacity', '1');
  await expect(page.locator('#poster-night')).toHaveCSS('opacity', '1');
  expect(await night.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(1920);
  // Only one video decodes at a time.
  await expect.poll(() => day.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);

  await page.locator(lamps).click();
  await expect(page.locator('#stage')).not.toHaveClass(/is-night/);
  await expect(night).toHaveCSS('opacity', '0');
  await expect.poll(() => day.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  await expect.poll(() => night.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test('the night video starts where the day video was, so the scene does not jump', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  const day = page.locator('#cafe-video');
  await expect.poll(() => day.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(2);
  await page.locator(lamps).click();
  const night = page.locator('#cafe-video-night');
  await expect
    .poll(() => night.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15000 })
    .toBeGreaterThan(2);
});

test.describe('big screens', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test('get the 4K night encodes, WebM first', async ({ page }) => {
    await page.goto('/');
    await page.locator(lamps).click();
    const srcs = await page
      .locator('#cafe-video-night source')
      .evaluateAll((s) => s.map((x) => x.getAttribute('src') ?? ''));
    expect(srcs[0]).toMatch(/cafe-night-loop-4k.*\.webm$/);
    expect(srcs[1]).toMatch(/cafe-night-loop-4k.*\.mp4$/);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('lights off shows the night poster only, with no video', async ({ page }) => {
    await page.goto('/');
    await page.locator(lamps).click();
    await expect(page.locator('#stage')).toHaveClass(/is-night/);
    await expect(page.locator('#poster-night')).toHaveCSS('opacity', '1');
    await expect(page.locator('video')).toHaveCount(0);
  });
});

test.describe('follows the visitor clock', () => {
  test.use({ clockTime: null });
  const stage = (page: import('@playwright/test').Page) => page.locator('#stage');

  test('an evening visit opens at night, and a midday visit in daylight', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-06-01T21:00:00'));
    await page.goto('/');
    await expect(stage(page)).toHaveClass(/is-night/);
    await expect(page.locator('#poster-night')).toHaveCSS('opacity', '1');

    await page.clock.setFixedTime(new Date('2026-06-01T12:00:00'));
    await page.reload();
    await expect(stage(page)).not.toHaveClass(/is-night/);
    await expect(page.locator('#poster-night')).toHaveCount(0);
  });

  test('switches by itself when evening arrives and again in the morning', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-06-01T18:59:00') });
    await page.goto('/');
    await expect(stage(page)).not.toHaveClass(/is-night/);
    await page.clock.runFor('00:02:00');
    await expect(stage(page)).toHaveClass(/is-night/);
    await page.clock.runFor('11:00:00');
    await expect(stage(page)).not.toHaveClass(/is-night/);
  });

  test('touching the lamps takes over for the rest of the visit', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-06-01T18:59:00') });
    await page.goto('/');
    await page.locator(lamps).click();
    await expect(stage(page)).toHaveClass(/is-night/);
    await page.clock.runFor('12:00:00'); // well past 06:00 the next day
    await expect(stage(page)).toHaveClass(/is-night/);
  });
});
