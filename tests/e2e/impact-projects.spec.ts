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

test('Projects shows selected work newest first as a carousel, then the personal-projects note', async ({
  page,
}) => {
  await page.goto('/#projects');
  const dialog = page.getByRole('dialog');
  const cases = [
    ...(content.projects.caseStudies as { title: string; year: number; problem: string }[]),
  ].sort((a, b) => b.year - a.year);
  const slides = dialog.locator('.case');
  const next = dialog.getByRole('button', { name: content.ui.labels.nextProject });
  const prev = dialog.getByRole('button', { name: content.ui.labels.previousProject });
  await expect(slides).toHaveCount(cases.length);
  await expect(prev).toBeDisabled();

  for (const [i, c] of cases.entries()) {
    await expect(slides.nth(i).getByRole('heading', { name: c.title })).toBeVisible();
    await expect(slides.nth(i)).toContainText(c.problem);
    // Only the current slide can be reached; the others are inert.
    await expect(dialog.locator('.carousel__slide:not([inert]) .case')).toHaveCount(1);
    await expect(dialog.locator('.carousel__slide:not([inert])').first()).toContainText(c.title);
    if (i < cases.length - 1) await next.click();
  }
  await expect(next).toBeDisabled();
  await prev.click();
  await expect(dialog.locator('.carousel__slide:not([inert])').first()).toContainText(
    cases[cases.length - 2].title,
  );
  await expect(dialog.getByText(content.ui.projectsEmpty.title)).toBeVisible();
});

test('the carousel also moves with the arrow keys', async ({ page }) => {
  await page.goto('/#projects');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: content.ui.labels.nextProject }).focus();
  await page.keyboard.press('ArrowRight');
  const second = [...(content.projects.caseStudies as { title: string; year: number }[])].sort(
    (a, b) => b.year - a.year,
  )[1];
  await expect(dialog.locator('.carousel__slide:not([inert])').first()).toContainText(second.title);
});
