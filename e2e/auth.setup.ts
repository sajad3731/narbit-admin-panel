import { test as setup, expect } from '@playwright/test';

import { AUTH_FILE, hasCredentials } from './env';

// ----------------------------------------------------------------------
// Signs in through Keycloak once and stores the session (and the English UI)
// for every other spec.

setup('sign in', async ({ page, baseURL }) => {
  setup.skip(!hasCredentials(), 'Set E2E_USERNAME and E2E_PASSWORD to run the E2E tests');
  const adminOrigin = new URL(baseURL!).origin;

  // English copy, so specs can find controls by their labels.
  await page.addInitScript(() => window.localStorage.setItem('i18nextLng', 'en'));
  await page.goto('/');

  await page.locator('#username').fill(process.env.E2E_USERNAME!);
  await page.locator('#password').fill(process.env.E2E_PASSWORD!);
  await page.locator('#kc-login').click();

  await page.waitForURL((url) => url.origin === adminOrigin);
  await expect(page.locator('#root')).not.toBeEmpty();

  await page.context().storageState({ path: AUTH_FILE });
});
