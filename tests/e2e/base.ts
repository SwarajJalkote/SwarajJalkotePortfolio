import { test as base } from '@playwright/test';

export * from '@playwright/test';

/**
 * The cafe follows the visitor's clock (night from 19:00), so every test starts at midday unless it says otherwise.
 * Set `clockTime` to another time, or to null to leave the clock alone.
 */
export const test = base.extend<{ clockTime: string | null }>({
  clockTime: ['2026-06-01T12:00:00', { option: true }],
  page: async ({ page, clockTime }, use) => {
    if (clockTime) await page.clock.setFixedTime(new Date(clockTime));
    await use(page);
  },
});
