import { test, expect, type Page } from './base';

/**
 * The generator's four-point sparkle sat on the kerb at the bottom right (stage px, 1920x1080). Its footprint
 * differs between the still (poster) and the video, so each has its own columns and rows.
 *
 * Measure: for every row through the footprint, how far the footprint's mean brightness is from the average of the
 * kerb just left and right of it. Before the fix this was about 57 (poster) and 60+ (video); clean kerb stays under 36.
 */
const LEFT: [number, number] = [1796, 1808];
const RIGHT: [number, number] = [1884, 1896];
const POSTER = { foot: [1824, 1846], rows: [978, 1012] };
const VIDEO = { foot: [1826, 1864], rows: [982, 1026] };
const LIMIT = 36;

async function rowDeviation(
  page: Page,
  selector: string,
  area: { foot: number[]; rows: number[] },
) {
  return page.evaluate(
    ({ selector, area, left, right }) => {
      const el = document.querySelector(selector) as HTMLImageElement | HTMLVideoElement;
      const c = document.createElement('canvas');
      c.width = 1920;
      c.height = 1080;
      const g = c.getContext('2d')!;
      g.drawImage(el, 0, 0, 1920, 1080);
      const mean = (y: number, x0: number, x1: number) => {
        const d = g.getImageData(x0, y, x1 - x0, 1).data;
        let s = 0;
        for (let i = 0; i < d.length; i += 4)
          s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        return s / (d.length / 4);
      };
      let worst = 0;
      for (let y = area.rows[0]; y < area.rows[1]; y++) {
        const dev = Math.abs(
          mean(y, area.foot[0], area.foot[1]) -
            (mean(y, left[0], left[1]) + mean(y, right[0], right[1])) / 2,
        );
        worst = Math.max(worst, dev);
      }
      return worst;
    },
    { selector, area, left: LEFT, right: RIGHT },
  );
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
});

test('the poster has no generator sparkle', async ({ page }) => {
  await page.waitForFunction(
    () => (document.querySelector('#poster') as HTMLImageElement).naturalWidth > 0,
  );
  expect(await rowDeviation(page, '#poster', POSTER)).toBeLessThan(LIMIT);
});

test('the video has no sparkle, at the start, middle and end of the loop', async ({ page }) => {
  await page.waitForFunction(
    () => (document.querySelector('#cafe-video') as HTMLVideoElement)?.readyState >= 3,
  );
  await page.evaluate(() => (document.querySelector('#cafe-video') as HTMLVideoElement).pause());
  for (const t of [0.3, 4.5, 8.5]) {
    await page.evaluate(async (time) => {
      const v = document.querySelector('#cafe-video') as HTMLVideoElement;
      v.currentTime = time;
      await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
    }, t);
    expect(await rowDeviation(page, '#cafe-video', VIDEO), `at ${t}s`).toBeLessThan(LIMIT);
  }
});

test('the patch leaves the rest of the scene alone: the kerb keeps its texture beside the star', async ({
  page,
}) => {
  await page.waitForFunction(
    () => (document.querySelector('#poster') as HTMLImageElement).naturalWidth > 0,
  );
  // the neighbouring kerb stone (left of the joint) must still have its highlight line, i.e. not be smeared flat
  const sd = await page.evaluate(() => {
    const el = document.querySelector('#poster') as HTMLImageElement;
    const c = document.createElement('canvas');
    c.width = 1920;
    c.height = 1080;
    const g = c.getContext('2d')!;
    g.drawImage(el, 0, 0, 1920, 1080);
    const d = g.getImageData(1700, 975, 100, 40).data;
    let s = 0;
    let s2 = 0;
    const n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      s += l;
      s2 += l * l;
    }
    return Math.sqrt(s2 / n - (s / n) ** 2);
  });
  expect(sd).toBeGreaterThan(8);
});
