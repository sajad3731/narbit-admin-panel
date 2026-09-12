// Keycloak sends every login back to VITE_REDIRECT_URI, which is the app origin
// — the deep link the user was on is gone by the time we land. So we park it
// before handing off to the SSO and pick it up again on the landing route.
// The hand-offs themselves live in `keycloak-redirect.ts`.
//
// sessionStorage (not localStorage): it must not outlive the tab, otherwise a
// week-old URL would hijack a fresh login.

const KEY = 'auth-return-to';

/** Remembers the current location so the post-login landing can restore it. */
export const rememberReturnTo = () => {
  const { pathname, search } = window.location;

  // Nothing to restore for the landing route itself.
  if (pathname === '/') return;

  window.sessionStorage.setItem(KEY, `${pathname}${search}`);
};

/**
 * Reads and clears the parked location. One-shot on purpose: a second landing
 * on `/` is the user actually asking for the home route.
 */
export const consumeReturnTo = (): string | null => {
  const value = window.sessionStorage.getItem(KEY);
  window.sessionStorage.removeItem(KEY);

  // Only same-app absolute paths — never an "//evil.com" style value.
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;

  return value;
};
