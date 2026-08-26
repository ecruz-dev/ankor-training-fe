import { defineConfig, devices } from '@playwright/test';
import { e2eOrigins } from './fixtures/e2eOrigins.ts';
import { isApiReady } from './scripts/isApiReady.ts';
import { isAppReady } from './scripts/isAppReady.ts';
import { e2ePaths } from './scripts/e2ePaths.ts';

const [appReady, apiReady] = await Promise.all([isAppReady(), isApiReady()]);
const reuseExistingServer = process.env.CI !== 'true' && appReady && apiReady;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: 'list',
  globalSetup: './globalSetup.ts',
  use: {
    baseURL: e2eOrigins.app,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'node e2e/scripts/serveApp.ts',
    cwd: e2ePaths.repoRoot,
    url: e2eOrigins.app,
    reuseExistingServer,
    timeout: 180_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
