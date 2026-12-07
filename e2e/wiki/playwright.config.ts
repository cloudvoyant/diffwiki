import { defineConfig, devices } from '@playwright/test';

const E2E_DEV_PORT = 3100;
const E2E_PROD_PORT = 4400;
const E2E_STATIC_PORT = 5055;

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${E2E_DEV_PORT}`;
export const PROD_URL = `http://127.0.0.1:${E2E_PROD_PORT}`;
export const STATIC_URL = process.env.STATIC_URL ?? `http://127.0.0.1:${E2E_STATIC_PORT}`;

const E2E_DIFFWIKI_HOME = '/tmp/diffwiki-e2e-home';

export default defineConfig({
  testDir: '.',
  outputDir: '../outputs/wiki',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  globalSetup: './global-setup.ts',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : [
        {
          command: 'bun run --cwd ../../apps/wiki dev:e2e',
          url: BASE_URL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: { DIFFWIKI_HOME: E2E_DIFFWIKI_HOME, DIFFWIKI_FORCE_BUILD: '1' },
        },
        {
          command: `node ../../apps/wiki/bin/wiki-server.mjs --port ${E2E_PROD_PORT}`,
          url: PROD_URL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: { DIFFWIKI_HOME: E2E_DIFFWIKI_HOME, HOST: '127.0.0.1' },
        },
        {
          command: `node seed-fixture.mjs && node ../../apps/wiki/bin/export.mjs --out ../../apps/wiki/dist-site-e2e --base / && node ../../apps/wiki/bin/serve-static.mjs ../../apps/wiki/dist-site-e2e --port ${E2E_STATIC_PORT}`,
          url: STATIC_URL,
          reuseExistingServer: !process.env.CI,
          timeout: 300_000,
          env: { DIFFWIKI_HOME: E2E_DIFFWIKI_HOME, DIFFWIKI_FORCE_BUILD: '1' },
        },
      ],
});
