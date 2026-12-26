import { test, expect } from './base';
import { content } from './data';

type Stat = { value: number; prefix: string; suffix: string; label: string };
const stats = content.about.impact as Stat[];

test('About shows the impact numbers, counting up to the final values', async ({ page }) => {
  await page.goto('/#about');
  const section = page.locator('#impact');
  await expect(section).toBeVisible();
  const items = section.locator('.stat');
  await expect(items).toHaveCount(stats.length);
  for (const [i, s] of stats.entries()) {
    await expect(items.nth(i).locator('.stat__label')).toHaveText(s.label);
    await expect(items.nth(i).locator('.stat__value')).toHaveText(
      `${s.prefix}${s.value}${s.suffix}`,
      {
        timeout: 5000,
      },
    );
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('impact numbers are final straight away', async ({ page }) => {
    await page.goto('/#about');
    const first = stats[0];
    await expect(page.locator('#impact .stat__value').first()).toHaveText(
      `${first.prefix}${first.value}${first.suffix}`,
      { timeout: 500 },
    );
  });
});

test('Projects shows personal projects first, then selected work newest first as a carousel', async ({
  page,
}) => {
  await page.goto('/#projects');
  const dialog = page.getByRole('dialog');

  const sectionIds = await dialog
    .locator('.tab--projects > section')
    .evaluateAll((els) => els.map((el) => el.id));
  expect(sectionIds).toEqual(['personal-projects', 'selected-work']);

  const personal = dialog.locator('#personal-projects');
  const items = [
    ...(content.projects.items as {
      name: string;
      year: number;
      summary: string;
      repoUrl: string;
      demoUrl: string | null;
    }[]),
  ].sort((a, b) => b.year - a.year);
  expect(items.length).toBeGreaterThan(0);
  const personalSlides = personal.locator('.carousel__slide');
  const personalNext = personal.getByRole('button', { name: content.ui.labels.nextProject });
  const personalPrev = personal.getByRole('button', { name: content.ui.labels.previousProject });
  await expect(personalSlides).toHaveCount(items.length);
  if (items.length > 1) await expect(personalPrev).toBeDisabled();

  for (const [i, p] of items.entries()) {
    const slide = personalSlides.nth(i);
    await expect(slide.getByRole('heading', { name: p.name })).toBeVisible();
    await expect(slide).toContainText(p.summary);
    await expect(slide.getByRole('link', { name: content.ui.labels.repository })).toHaveAttribute(
      'href',
      p.repoUrl,
    );
    if (p.demoUrl) {
      await expect(slide.getByRole('link', { name: content.ui.labels.demo })).toHaveAttribute(
        'href',
        p.demoUrl,
      );
    } else {
      await expect(slide.getByRole('link', { name: content.ui.labels.demo })).toHaveCount(0);
    }
    await expect(personal.locator('.carousel__slide:not([inert])')).toHaveCount(1);
    await expect(personal.locator('.carousel__slide:not([inert])').first()).toContainText(p.name);
    if (i < items.length - 1) await personalNext.click();
  }
  if (items.length > 1) await expect(personalNext).toBeDisabled();

  const work = dialog.locator('#selected-work');
  const cases = [
    ...(content.projects.caseStudies as { title: string; year: number; problem: string }[]),
  ].sort((a, b) => b.year - a.year);
  const slides = work.locator('.case');
  const next = work.getByRole('button', { name: content.ui.labels.nextProject });
  const prev = work.getByRole('button', { name: content.ui.labels.previousProject });
  await expect(slides).toHaveCount(cases.length);
  await expect(prev).toBeDisabled();

  for (const [i, c] of cases.entries()) {
    await expect(slides.nth(i).getByRole('heading', { name: c.title })).toBeVisible();
    await expect(slides.nth(i)).toContainText(c.problem);
    // Only the current slide can be reached; the others are inert.
    await expect(work.locator('.carousel__slide:not([inert]) .case')).toHaveCount(1);
    await expect(work.locator('.carousel__slide:not([inert])').first()).toContainText(c.title);
    if (i < cases.length - 1) await next.click();
  }
  await expect(next).toBeDisabled();
  await prev.click();
  await expect(work.locator('.carousel__slide:not([inert])').first()).toContainText(
    cases[cases.length - 2].title,
  );
});

test('the carousel also moves with the arrow keys', async ({ page }) => {
  await page.goto('/#projects');
  const work = page.getByRole('dialog').locator('#selected-work');
  await work.getByRole('button', { name: content.ui.labels.nextProject }).focus();
  await page.keyboard.press('ArrowRight');
  const second = [...(content.projects.caseStudies as { title: string; year: number }[])].sort(
    (a, b) => b.year - a.year,
  )[1];
  await expect(work.locator('.carousel__slide:not([inert])').first()).toContainText(second.title);
});
