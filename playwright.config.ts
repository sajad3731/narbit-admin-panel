import { defineConfig, devices } from '@playwright/test';

import { AUTH_FILE } from './e2e/env';

// ----------------------------------------------------------------------
// End-to-end tests against a running admin panel and the real backend.
//
//   E2E_USERNAME / E2E_PASSWORD  an admin with announcement permissions on the
//                                Keycloak realm from .env (required)
//   E2E_BASE_URL                 defaults to the local dev server, started here
//
// `yarn test:e2e` — the `setup` project signs in once and saves the session.

const baseURL = process.env.E2E_BASE_URL ?? 'https://localhost:8080';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'list' : 'html',
  use: {
    baseURL,
    // The dev server runs on a self-signed certificate (plugin-basic-ssl).
    ignoreHTTPSErrors: true,
    trace: 'retain-on-failure',
    locale: 'en-US',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
      dependencies: ['setup'],
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'yarn dev',
        url: baseURL,
        ignoreHTTPSErrors: true,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
