import axios from 'axios';

import keycloak from '@/lib/keycloak';
import { axiosInstance, isSessionExpiredError } from '@/api/client/axios';

// ----------------------------------------------------------------------

export const ME_PERMISSIONS_URL = '/api/v1/admin/me/permissions';

// *Axios sets no timeout by default; the splash screen waits on this request
const ME_PERMISSIONS_TIMEOUT = 10_000;

type MePermissionsResponse = { username: string; roles: string[] };

/**
 * The admin's effective realm roles (composites already expanded). They are
 * not in the access token any more — it would be ~40 KB — so they are read
 * from the backend. Rejects like any API call; the caller decides the fallback.
 */
export const fetchMyRoles = async (): Promise<string[]> => {
  try {
    const response = await axiosInstance<MePermissionsResponse>({
      url: ME_PERMISSIONS_URL,
      method: 'GET',
      timeout: ME_PERMISSIONS_TIMEOUT,
    });

    // *A different shape would reach `roles.includes(...)` as undefined and
    // crash the whole layout; reject instead so the caller's fallback applies
    if (!Array.isArray(response?.roles)) {
      throw new Error('Unexpected /me/permissions response: `roles` is not an array');
    }
    return response.roles;
  } catch (error) {
    // TODO: remove once backoffice-serve ships /me/permissions everywhere and the
    // Keycloak roles mapper is gone. Until then the endpoint may be missing (404)
    // while the token still carries the roles, so either deploy order works.
    const tokenRoles = keycloak.tokenParsed?.realm_access?.roles;
    if (axios.isAxiosError(error) && error.response?.status === 404 && tokenRoles) {
      return tokenRoles;
    }
    throw error;
  }
};

/**
 * Worth retrying: no response (network, timeout) or a 5xx. A 4xx, an expired
 * session or a malformed body will fail the same way again.
 */
const isRetryable = (error: unknown): boolean => {
  if (isSessionExpiredError(error) || !axios.isAxiosError(error)) return false;
  const status = error.response?.status;
  return !status || status >= 500;
};

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

/** `fetchMyRoles`, retried after each delay in turn on a transient failure. */
export const fetchMyRolesWithRetry = async (retryDelays: readonly number[]): Promise<string[]> => {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await fetchMyRoles();
    } catch (error) {
      if (attempt >= retryDelays.length || !isRetryable(error)) throw error;
      await wait(retryDelays[attempt]);
    }
  }
};
