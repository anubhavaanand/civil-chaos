import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
    // Matches astro.config.mjs: E2E=1 turns the dev toolbar off, so heading
    // locators match the page rather than dev chrome.
    env: { E2E: '1' },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        browserName: 'chromium',
        // The dev toolbar injects its own <h1> ("Audit", "Settings") into the
        // page, which breaks any locator that targets headings. It is a dev
        // artifact and is never present in a production build.
      },
    },
  ],
});
