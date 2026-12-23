import { test, expect } from './base';
import { content } from './data';

const toggle = (page: import('@playwright/test').Page) => page.locator('#audio-toggle');

test('nav Play/Pause toggles the jazz and the label follows', async ({ page }) => {
  await page.goto('/');
  await expect(toggle(page)).toHaveText(content.ui.audio.play);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await toggle(page).click();
  await expect(toggle(page)).toHaveText(content.ui.audio.pause);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.evaluate(() => (document.querySelector('audio') as HTMLAudioElement).paused),
  ).toBe(false);
  await toggle(page).click();
  await expect(toggle(page)).toHaveText(content.ui.audio.play);
});

test('the record player hotspot toggles the same audio', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-hotspot="record-player"]').click();
  await expect(toggle(page)).toHaveText(content.ui.audio.pause);
  await page.locator('[data-hotspot="record-player"]').click();
  await expect(toggle(page)).toHaveText(content.ui.audio.play);
});

test('audio is not downloaded until requested, and defaults to paused', async ({ page }) => {
  const audioRequests: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) audioRequests.push(r.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(audioRequests).toEqual([]);
});

test('a saved "on" choice persists and resumes on the first gesture', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await expect(toggle(page)).toHaveText(content.ui.audio.pause);
  await page.reload();
  await expect(toggle(page)).toHaveText(content.ui.audio.play);
  await page.mouse.click(600, 600);
  await expect(toggle(page)).toHaveText(content.ui.audio.pause);
});

test('a saved "off" choice stays off', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await toggle(page).click();
  await page.reload();
  await page.mouse.click(600, 600);
  await expect(toggle(page)).toHaveText(content.ui.audio.play);
});

test('clicking the cats raises hearts and a meow bubble, then they clear', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-hotspot="cats"]').click();
  expect(await page.locator('.heart').count()).toBeGreaterThanOrEqual(3);
  const meow = page.locator('.meow');
  await expect(meow).toBeVisible();
  expect(content.ui.meow).toContain(await meow.innerText());
  await expect(page.locator('.heart')).toHaveCount(0, { timeout: 5000 });
  await expect(meow).toHaveCount(0);
});

test('first visit pulses hotspots with a hint, once', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hint')).toHaveText(content.ui.hint, { timeout: 5000 });
  await expect(page.locator('#hotspots')).toHaveClass(/is-pulsing/);
  await expect(page.locator('#hint')).toHaveCount(0, { timeout: 8000 });

  await page.reload();
  await page.waitForTimeout(1500);
  await expect(page.locator('#hint')).toHaveCount(0);
  await expect(page.locator('#hotspots')).not.toHaveClass(/is-pulsing/);
});

test('the hanging lamps switch the cafe between day and night', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#stage');
  await expect(stage).not.toHaveClass(/is-night/);
  await page.locator('[data-hotspot="lamps"]').click();
  await expect(stage).toHaveClass(/is-night/);
  await expect(page.locator('#poster-night')).toHaveCSS('opacity', '1');
  await page.locator('[data-hotspot="lamps"]').click();
  await expect(stage).not.toHaveClass(/is-night/);
});

test('night mode never dims the panels', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-hotspot="lamps"]').click();
  await page.keyboard.press('1');
  const filter = await page.locator('.panel').evaluate((el) => getComputedStyle(el).filter);
  expect(filter).toBe('none');
});
