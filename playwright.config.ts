import { defineConfig, devices } from '@playwright/test';

/**
 * Phase 1 test setup (TC5): Playwright + axe from the start.
 * Tests run against the PREVIEW build (dist-preview, with /styleguide) served by `astro preview`.
 * build.spec.ts inspects the PRODUCTION build (dist) on disk.
 * Run everything with `npm run test:all` (builds both, then tests).
 */
const PORT = 4322;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node tools/run-with-env.mjs ENABLE_STYLEGUIDE=true -- astro preview --host 127.0.0.1 --port ${PORT}`,
    url: `${BASE_URL}/styleguide/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'chromium-mobile',
      use: { ...devices['Pixel 7'] },
      testIgnore: [/build\.spec/, /visual\.spec/, /fonts\.spec/, /concepts\.spec/],
    },
    {
      name: 'firefox-desktop',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } },
      testIgnore: [/build\.spec/, /visual\.spec/, /fonts\.spec/, /concepts\.spec/],
    },
    {
      name: 'webkit-desktop',
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
      testIgnore: [/build\.spec/, /visual\.spec/, /fonts\.spec/, /concepts\.spec/],
    },
  ],
});
