import keycloak from '@/lib/keycloak';

import { rememberReturnTo } from '@/auth/utils/return-to';

// ----------------------------------------------------------------------
// Every trip to Keycloak comes back to one fixed, exact URL: VITE_REDIRECT_URI,
// the app origin. The page the admin was on is parked in the tab first
// (`return-to.ts`) and restored by the landing route.
//
// Handing Keycloak `window.location.href` instead would need a wildcard
// (`<origin>/*`) in the client's valid redirect URIs, which OAuth's security
// best practice (RFC 9700: exact string matching) and Keycloak's own docs both
// advise against. With a fixed URL the client can allow exactly one redirect,
// and the flow still works if it happens to allow more.
//
// Always leave through one of these helpers — a bare `keycloak.logout()` falls
// back to the current deep link as its post-logout redirect, which an
// exact-match client rejects.

const LANDING_URL = import.meta.env.VITE_REDIRECT_URI;

/** Signs in through the SSO and brings the admin back to the page they are on. */
export const loginAndReturn = () => {
  rememberReturnTo();
  return keycloak.login({ redirectUri: LANDING_URL });
};

/**
 * Ends a session that could no longer be refreshed. The page is parked first,
 * so signing in again lands the admin back where the session ran out.
 */
export const expireSession = () => {
  rememberReturnTo();
  return keycloak.logout({ redirectUri: LANDING_URL });
};

/** Explicit sign-out: there is nothing to come back to, so it ends on the landing page. */
export const signOut = () => keycloak.logout({ redirectUri: LANDING_URL });
