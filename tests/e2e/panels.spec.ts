import { test, expect } from './base';
import { content, hotspots } from './data';

type H = { id: string; action: { type: string; id?: string; section?: string } };
const tabHotspots = (hotspots.hotspots as H[]).filter((h) => h.action.type === 'tab');
const tabLabel = (id: string) =>
  (content.ui.tabs as { id: string; label: string }[]).find((t) => t.id === id)!.label;

const dialog = (page: import('@playwright/test').Page) => page.getByRole('dialog');

for (const h of tabHotspots) {
  test(`hotspot ${h.id} opens the ${h.action.id} panel`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`[data-hotspot="${h.id}"]`).click();
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText(
      tabLabel(h.action.id!),
    );
    const expected = h.action.section ? `#${h.action.id}/${h.action.section}` : `#${h.action.id}`;
    expect(new URL(page.url()).hash).toBe(expected);
  });
}

test('closing slides the panel away, and reopening at once leaves a single panel', async ({
  page,
}) => {
  await page.goto('/#about');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel-layer')).toHaveCount(0);
  await page.keyboard.press('2');
  await page.keyboard.press('Escape');
  await page.keyboard.press('3');
  await expect(page.locator('#panel-layer')).toHaveCount(1);
  await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('Experience');
});

test('nav tabs swap panel content in place and mark the active tab', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'About' }).click();
  await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('About');
  await nav.getByRole('link', { name: 'Skills' }).click();
  await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('Skills');
  await expect(nav.getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
  await expect(dialog(page)).toHaveCount(1);
});

test('no hash shows the plain cafe, and the video keeps playing behind a panel', async ({
  page,
}) => {
  await page.goto('/');
  await expect(dialog(page)).toHaveCount(0);
  await page.goto('/#about');
  await expect(dialog(page)).toBeVisible();
  const paused = await page.locator('#cafe-video').evaluate((v: HTMLVideoElement) => v.paused);
  expect(paused).toBe(false);
});

test('Escape and the close button close the panel and restore focus', async ({ page }) => {
  await page.goto('/');
  const opener = page.locator('[data-hotspot="about-sign"]');
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe('');
  await expect(opener).toBeFocused();

  await opener.click();
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(dialog(page)).toHaveCount(0);
});

test('browser back and forward move between panel states', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-hotspot="skills-chalkboard"]').click();
  await expect(dialog(page)).toBeVisible();
  await page.goBack();
  await expect(dialog(page)).toHaveCount(0);
  await page.goForward();
  await expect(dialog(page).getByRole('heading', { level: 1 })).toHaveText('Skills');
});

test('focus stays inside the open dialog and nav', async ({ page }) => {
  await page.goto('/#about');
  await expect(dialog(page)).toBeVisible();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => {
      const a = document.activeElement;
      return !!a && (!!a.closest('[role="dialog"]') || !!a.closest('#nav'));
    });
    expect(inside).toBe(true);
  }
});

test('dialog is modal and hotspots are inert while it is open', async ({ page }) => {
  await page.goto('/#about');
  await expect(dialog(page)).toHaveAttribute('aria-modal', 'true');
  await expect(page.locator('#hotspots')).toHaveAttribute('inert', '');
});

test('deep links open the section', async ({ page }) => {
  await page.goto('/#links/contact');
  await expect(page.locator('#contact')).toBeInViewport();
});

test('editorial notes are never rendered', async ({ page }) => {
  for (const tab of content.ui.tabs as { id: string }[]) {
    await page.goto(`/#${tab.id}`);
    await expect(dialog(page)).toBeVisible();
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/REVISIT|DRAFT|_review|_status/);
  }
});

test('panel content scrolls inside the panel, never the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#skills');
  const overflow = await page.evaluate(() => ({
    page: document.documentElement.scrollHeight > window.innerHeight,
    body: (document.querySelector('.panel__body') as HTMLElement).scrollHeight,
    client: (document.querySelector('.panel__body') as HTMLElement).clientHeight,
  }));
  expect(overflow.page).toBe(false);
  expect(overflow.body).toBeGreaterThan(overflow.client);
});

test('tab content: about, skills, projects and links', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.locator('#impact')).toBeVisible();
  await expect(page.locator('#quick-facts')).toBeVisible();
  // Kept short: languages and education are folded into the quick facts, and there is no "now" list.
  await expect(dialog(page).getByText(content.about.education[0].degree)).toBeVisible();
  await expect(dialog(page)).toContainText(content.about.languages.join(', '));
  await expect(page.locator('#now, #languages, #education')).toHaveCount(0);

  await page.goto('/#skills');
  await expect(dialog(page).getByText(content.skills.groups[0].name)).toBeVisible();
  await expect(page.locator('.tab--skills .cert-table')).toHaveCount(0);

  await page.goto('/#certifications');
  await expect(dialog(page).locator('table.cert-table')).toBeVisible();

  await page.goto('/#projects');
  await expect(dialog(page).getByText(content.ui.projectsEmpty.title)).toBeVisible();

  await page.goto('/#links');
  for (const l of (content.links.items as { id: string; label: string }[]).filter(
    (x) => x.id !== 'email',
  )) {
    await expect(
      dialog(page)
        .getByRole('link', { name: new RegExp(l.label) })
        .first(),
    ).toBeVisible();
  }
});

test('body text uses the readable pixel font at a comfortable size', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#about');
  const style = await page
    .locator('.panel__body p')
    .nth(1)
    .evaluate((el) => {
      const cs = getComputedStyle(el);
      return { font: cs.fontFamily, size: parseFloat(cs.fontSize), upper: cs.textTransform };
    });
  expect(style.font).toContain('VT323');
  expect(style.size).toBeGreaterThanOrEqual(16);
  expect(style.upper).toBe('none');
});

test('the same link is not repeated within the Links panel', async ({ page }) => {
  await page.goto('/#links');
  const hrefs = await dialog(page)
    .locator('a[href]')
    .evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  expect(hrefs.filter((h, i) => hrefs.indexOf(h) !== i)).toEqual([]);
});
