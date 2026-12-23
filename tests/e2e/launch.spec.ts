import { test, expect } from './base';
import { content } from './data';

const SITE = content.site.url as string;

test.describe('plain page', () => {
  test('is a normal readable, scrolling page with all the content', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    await page.goto('/plain.html');
    await expect(page.locator('#stage')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(content.profile.name);
    const box = (await page.locator('main').boundingBox())!;
    expect(box.width).toBeGreaterThan(300);
    for (const h2 of ['About', 'Skills', 'Experience', 'Projects', 'Certifications', 'Links']) {
      await expect(page.getByRole('heading', { level: 2, name: h2, exact: true })).toBeVisible();
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight),
    ).toBe(true);
    expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).not.toBe('hidden');
  });

  test('links back to the cafe and to the CV; the email is added by JS', async ({
    page,
    request,
  }) => {
    const raw = await (await request.get('/plain.html')).text();
    expect(raw).not.toMatch(/mailto:/);
    await page.goto('/plain.html');
    await expect(page.getByRole('link', { name: /Back to the cafe/ }).first()).toHaveAttribute(
      'href',
      '/',
    );
    await expect(page.getByRole('link', { name: content.links.resume.label })).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
    // one inline row, email added last by JS
    const labels = (content.links.items as { id: string; label: string }[]).map((l) =>
      l.id === 'email' ? 'Email' : l.label,
    );
    await expect(page.locator('#sr-links')).toHaveText(labels.join(' | '));
    const ys = await page
      .locator('#sr-links a')
      .evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().top)));
    expect(new Set(ys).size, 'all links on one line at a normal width').toBe(1);
  });

  test('points search engines at the main page and states privacy and freshness', async ({
    page,
  }) => {
    await page.goto('/plain.html');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE);
    await expect(page.locator('footer')).toContainText(content.ui.privacy);
    await expect(page.locator('footer')).toContainText(
      new RegExp(`${content.ui.updated} \\w{3} 20\\d\\d`),
    );
    // CC BY 4.0 asks for attribution: the music credit lives in the plain page footer.
    await expect(
      page.locator('footer').getByRole('link', { name: content.ui.credits.music }),
    ).toHaveAttribute('href', content.ui.credits.musicUrl);
  });
});

test.describe('404 page', () => {
  test('is themed, not indexed and links home', async ({ page, request }) => {
    expect((await request.get('/404.html')).ok()).toBe(true);
    await page.goto('/404.html');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('link', { name: /Back to the cafe/ })).toHaveAttribute('href', '/');
  });
});

test.describe('discoverability files', () => {
  test('CNAME names the custom domain, so Pages serves it', async ({ request }) => {
    const res = await request.get('/CNAME');
    expect(res.ok()).toBe(true);
    expect((await res.text()).trim()).toBe(new URL(SITE).hostname);
  });

  test('sitemap lists the site and robots.txt points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain(`<loc>${SITE}</loc>`);
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain(`Sitemap: ${SITE}sitemap.xml`);
  });

  test('apple touch icon exists and is linked; social image is 1200x630', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      'href',
      '/apple-touch-icon.png',
    );
    const icon = await request.get('/apple-touch-icon.png');
    expect(icon.ok()).toBe(true);
    const og = await (await request.get('/og-image.png')).body();
    expect([og.readUInt32BE(16), og.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});
