import { test, expect, type Page } from './base';
import { content } from './data';

type Company = { id: string; company: string; role: string; stages?: { name: string }[] };
const companies = content.experience.companies as Company[];
const tab = (page: Page) => page.locator('.tab--experience');
const card = (page: Page) => page.getByRole('tabpanel');
const node = (page: Page, id: string) => page.locator(`[data-company="${id}"]`);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/#experience');
  await expect(tab(page)).toBeVisible();
});

test('rail lists companies oldest to newest, left to right, and starts on the newest', async ({
  page,
}) => {
  const xs: number[] = [];
  for (const c of companies) xs.push((await node(page, c.id).boundingBox())!.x);
  expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  await expect(node(page, 'thoughtworks')).toHaveAttribute('aria-selected', 'true');
  await expect(card(page).getByRole('heading', { name: 'Thoughtworks' })).toBeVisible();
  await expect(card(page)).toContainText('Aug 2025 – Present');
  await expect(card(page)).toContainText('Senior Software Engineer');
});

test('Prev and Next buttons walk the rail and disable at the ends', async ({ page }) => {
  const prev = page.getByRole('button', { name: 'Previous role' });
  const next = page.getByRole('button', { name: 'Next role' });
  await expect(next).toBeDisabled();
  await prev.click();
  await expect(card(page).getByRole('heading', { name: 'Pluralsight' })).toBeVisible();
  await prev.click();
  await prev.click();
  await expect(
    card(page).getByRole('heading', { name: 'Tata Consultancy Services' }),
  ).toBeVisible();
  await expect(prev).toBeDisabled();
  await next.click();
  await expect(
    card(page).getByRole('heading', { name: 'Deloitte India (Offices of the US)' }),
  ).toBeVisible();
});

test('arrow keys, Home and End move the selection', async ({ page }) => {
  await node(page, 'thoughtworks').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(node(page, 'pluralsight')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(node(page, 'tcs')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(node(page, 'deloitte')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(node(page, 'thoughtworks')).toHaveAttribute('aria-selected', 'true');
});

test('clicking a node selects it', async ({ page }) => {
  await node(page, 'deloitte').click();
  await expect(node(page, 'deloitte')).toHaveAttribute('aria-selected', 'true');
  await expect(card(page)).toContainText('Financial Services');
});

test('mouse wheel over the rail moves the selection', async ({ page }) => {
  const rail = page.locator('.timeline__rail');
  await rail.hover();
  await page.mouse.wheel(0, -300);
  await expect(node(page, 'pluralsight')).toHaveAttribute('aria-selected', 'true');
});

test('dragging along the rail moves the selection', async ({ page }) => {
  const rail = (await page.locator('.timeline__rail').boundingBox())!;
  const y = rail.y + rail.height / 2;
  await page.mouse.move(rail.x + rail.width - 4, y);
  await page.mouse.down();
  await page.mouse.move(rail.x + rail.width / 2, y, { steps: 6 });
  await page.mouse.move(rail.x + 4, y, { steps: 6 });
  await page.mouse.up();
  await expect(node(page, 'tcs')).toHaveAttribute('aria-selected', 'true');
});

test('the marker slides to the active node', async ({ page }) => {
  await node(page, 'tcs').click();
  const marker = page.locator('.timeline__marker');
  await expect
    .poll(async () => {
      const m = (await marker.boundingBox())!;
      const n = (await node(page, 'tcs').boundingBox())!;
      return Math.abs(m.x + m.width / 2 - (n.x + n.width / 2));
    })
    .toBeLessThan(4);
});

test('Thoughtworks shows one anonymised client engagement with what the client does', async ({
  page,
}) => {
  const tw = companies.find((c) => c.id === 'thoughtworks')!;
  expect(tw.stages).toHaveLength(1);
  const items = card(page).locator('.stages > li');
  await expect(items).toHaveCount(1);
  await expect(items.locator('h4')).toHaveText('Client A: a CloudOps company');
  await expect(items).toContainText('Aug 2025 – Dec 2026');
  await expect(items).toContainText(/AWS/);
  expect(await items.locator('ul.highlights li').count()).toBeGreaterThanOrEqual(4);
});

test('other companies list highlights and skills', async ({ page }) => {
  await node(page, 'tcs').click();
  await expect(card(page).locator('.highlights li').first()).toBeVisible();
  await expect(card(page).locator('.chips li').first()).toBeVisible();
});

test('rail turns vertical under 768px', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  // The panel re-renders when the layout mode flips, so nodes can briefly be detached.
  await expect
    .poll(async () => {
      const a = await node(page, 'tcs')
        .boundingBox({ timeout: 500 })
        .catch(() => null);
      const b = await node(page, 'thoughtworks')
        .boundingBox({ timeout: 500 })
        .catch(() => null);
      return !!a && !!b && b.y > a.y + 20 && Math.abs(b.x - a.x) < 5;
    })
    .toBe(true);
});

test('the wheel only takes over the rail when it actually moves the selection', async ({
  page,
}) => {
  const wheel = (deltaY: number) =>
    page.locator('.timeline__rail').evaluate((el, dy) => {
      const e = new WheelEvent('wheel', { deltaY: dy, bubbles: true, cancelable: true });
      el.dispatchEvent(e);
      return e.defaultPrevented;
    }, deltaY);
  // starts on the newest role: scrolling forward has nowhere to go, so the page may scroll
  expect(await wheel(120)).toBe(false);
  // scrolling back moves to the previous role, so the rail takes the event
  expect(await wheel(-120)).toBe(true);
});

test('in the vertical layout the wheel never captures page scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await expect(node(page, 'tcs')).toBeVisible();
  const prevented = await page.locator('.timeline__rail').evaluate((el) => {
    const e = new WheelEvent('wheel', { deltaY: -120, bubbles: true, cancelable: true });
    el.dispatchEvent(e);
    return e.defaultPrevented;
  });
  expect(prevented).toBe(false);
});
