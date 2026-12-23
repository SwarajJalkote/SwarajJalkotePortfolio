import { defineConfig, devices } from '@playwright/test';

// Chromium runs everything. WebKit (Safari's engine) and Firefox run the core user journeys,
// and two phone profiles run the list-layout checks. Chromium-only: 4K playback, downloads, audio.
const CORE =
  /(csp|stage|nav-hotspots|panels|home|fallbacks|experience|launch|impact-projects)\.spec/;
const PHONES = /(devices|rotate)\.spec/;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  outputDir: 'node_modules/.cache/playwright',
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: PHONES },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: CORE },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: CORE },
    { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: PHONES },
    { name: 'android', use: { ...devices['Pixel 7'] }, testMatch: PHONES },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
