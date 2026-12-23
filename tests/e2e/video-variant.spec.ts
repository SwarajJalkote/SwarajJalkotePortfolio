import { test, expect, type Page } from './base';

const sources = (page: Page) =>
  page.locator('#cafe-video source').evaluateAll((s) => s.map((x) => x.getAttribute('src') ?? ''));

test('screens below 1080p get only the 1080p encodes and never fetch the 4K ones', async ({
  page,
}) => {
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(requested.some((u) => u.includes('-4k'))).toBe(false);
  const srcs = await sources(page);
  expect(srcs).toHaveLength(2);
  expect(srcs.some((s) => s.includes('-4k'))).toBe(false);
});

test.describe('1080p and above', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test('get the 4K encodes, WebM first', async ({ page }) => {
    await page.goto('/');
    const srcs = await sources(page);
    expect(srcs).toHaveLength(2);
    expect(srcs[0]).toMatch(/cafe-loop-4k.*\.webm$/);
    expect(srcs[1]).toMatch(/cafe-loop-4k.*\.mp4$/);
  });

  test('the 4K video actually loads and plays', async ({ page }) => {
    await page.goto('/');
    const video = page.locator('#cafe-video');
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.videoWidth), { timeout: 15000 })
      .toBe(3840);
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  });
});

test.describe('dense laptop screens that reach 1080p device pixels', () => {
  test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });

  test('also get the 4K encodes', async ({ page }) => {
    await page.goto('/');
    expect((await sources(page))[0]).toMatch(/-4k/);
  });
});
