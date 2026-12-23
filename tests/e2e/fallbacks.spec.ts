import { test, expect } from './base';
import { content } from './data';

test.describe('static HTML and meta', () => {
  test('the raw HTML contains the hidden semantic content and meta tags', async ({ request }) => {
    const html = (await (await request.get('/')).text()).replace(/\s+/g, ' ');
    expect(html).toContain('<main');
    expect(html).toContain(content.profile.fullName);
    expect(html).toContain(content.experience.companies[3].stages[0].name);
    expect(html).toMatch(/<meta name="description" content="[^"]{40,}"/);
    expect(html).toContain('Senior Software Engineer');
    expect(html).not.toMatch(/Backend and platform engineer/i);
    expect(html).toMatch(/<meta property="og:title"/);
    expect(html).toMatch(/<meta property="og:description"/);
    expect(html).toMatch(
      new RegExp(`<meta property="og:image" content="${content.site.url}og-image\\.png"`),
    );
    expect(html).toContain(`<link rel="canonical" href="${content.site.url}"`);
    expect(html).toMatch(/<meta name="twitter:card"/);
    expect(html).not.toMatch(/mailto:/);
  });

  test('robots.txt and og-image are served', async ({ request }) => {
    expect((await request.get('/robots.txt')).ok()).toBe(true);
    const og = await request.get('/og-image.png');
    expect(og.ok()).toBe(true);
  });

  test('semantic main is visually hidden, exposes an email link built in JS, and goes inert behind a panel', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    const main = page.locator('main');
    const box = (await main.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(2);
    expect(box.height).toBeLessThanOrEqual(2);
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(content.profile.name);
    await expect(main.locator('a[href^="mailto:"]')).toHaveCount(1);
    await page.goto('/#about');
    await expect(main).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(main).not.toHaveAttribute('inert');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('uses the poster only: no video, no pulse, no animation', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#poster')).toBeVisible();
    await expect(page.locator('#cafe-video')).toHaveCount(0);
    await page.waitForTimeout(1200);
    await expect(page.locator('#hotspots')).not.toHaveClass(/is-pulsing/);
    await page.goto('/#about');
    const duration = await page
      .locator('.panel')
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
    expect(duration).toBeLessThan(0.01);
  });
});

test.describe('list mode (phones and portrait)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('shows the poster header, a scrollable nav strip and the tab content, and scrolls', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('#cafe-video')).toHaveCount(0);
    await expect(page.locator('#hotspots')).toBeHidden();
    const poster = (await page.locator('#poster').boundingBox())!;
    expect(poster.width).toBeCloseTo(390, 0);
    expect(poster.y).toBeGreaterThanOrEqual(0);

    const strip = await page.locator('#nav').evaluate((el) => ({
      scrollW: el.scrollWidth,
      clientW: el.clientWidth,
      overflowX: getComputedStyle(el).overflowX,
    }));
    expect(strip.overflowX).toBe('auto');
    expect(strip.scrollW).toBeGreaterThan(strip.clientW);

    await expect(page.getByRole('region', { name: 'About' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const scrolls = await page.evaluate(
      () => document.documentElement.scrollHeight > window.innerHeight,
    );
    expect(scrolls).toBe(true);
  });

  test('nav tabs switch the content in place', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Skills' })
      .click();
    await expect(page.getByRole('region', { name: 'Skills' })).toBeVisible();
    await expect(page.locator('.chalkboard')).toBeVisible();
    await page.goto('/#experience');
    await expect(page.locator('.timeline')).toBeVisible();
  });

  test('a desktop-size viewport returns to the stage', async ({ page }) => {
    await page.goto('/');
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('#cafe-video')).toHaveCount(1);
    await expect(page.locator('#hotspots')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test('list mode still has exactly one main landmark, holding the visible content', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  // The hidden semantic <main> is inert here, so it is not a landmark for assistive tech.
  const live = page.locator('main:not([inert]), [role="main"]:not([inert])');
  await expect(live).toHaveCount(1);
  await expect(live.getByRole('region', { name: 'About' })).toBeVisible();
});

test('portrait tablets also get list mode', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 1200 });
  await page.goto('/');
  await expect(page.locator('#hotspots')).toBeHidden();
  await expect(page.getByRole('region', { name: 'About' })).toBeVisible();
});

test('a narrow or portrait desktop window never gets the rotate pop-up (mouse, not touch)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'About' })).toBeVisible();
  await expect(page.locator('#rotate')).toBeHidden();
  await expect(page.locator('#stage')).not.toHaveAttribute('inert');
});
