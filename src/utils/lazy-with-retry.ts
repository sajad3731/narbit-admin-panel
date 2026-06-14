import type { ComponentType } from 'react';

import { lazy } from 'react';

// ----------------------------------------------------------------------

/**
 * Wraps `React.lazy` so a failed dynamic import (e.g. dev-server restart, or a
 * stale chunk after a new deploy) triggers a single full page reload instead of
 * crashing into the error boundary. A `sessionStorage` flag guards against an
 * infinite reload loop when the chunk is genuinely broken.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const storageKey = 'lazy-retry-refreshed';

    try {
      const component = await factory();
      // Successful import — clear the guard for future failures.
      window.sessionStorage.removeItem(storageKey);
      return component;
    } catch (error) {
      const alreadyRefreshed = window.sessionStorage.getItem(storageKey) === 'true';

      if (!alreadyRefreshed) {
        window.sessionStorage.setItem(storageKey, 'true');
        window.location.reload();
        // Return a never-resolving promise so React keeps showing the fallback
        // while the page reloads.
        return new Promise<{ default: T }>(() => {});
      }

      // Already retried once and still failing — surface the error.
      throw error;
    }
  });
}
