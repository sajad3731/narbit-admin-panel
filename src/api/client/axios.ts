import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

import i18n from 'i18next';
import axios from 'axios';
import { toast } from 'sonner';

import keycloak from '@/lib/keycloak';
import { expireSession } from '@/auth/utils/keycloak-redirect';
import { CONFIG } from '@/global-config';
import { IS_DEMO } from '@/demo/config';
import { toEnglishDigits, deepToEnglishDigits } from '@/utils/number/digits';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Statuses the caller handles itself: no toast and no console.error from here. */
    silentStatuses?: number[];
  }
}

// ----------------------------------------------------------------------

// Single source of truth for the API host. `/api/v1` is NOT appended here —
// it lives in the request paths (generated relative URLs already start with
// `/api/v1/...`, and manual calls below include it explicitly). VITE_SERVER_URL
// must therefore be host-only (no /api/v1, no trailing slash).
const _axios = axios.create({
  baseURL: CONFIG.serverUrl,
  paramsSerializer: {
    indexes: null,
  },
});

// Demo build: no backend, requests are answered in the browser. Loaded lazily so
// the mock server stays out of the real bundle.
if (IS_DEMO) {
  _axios.defaults.adapter = async (config) =>
    (await import('@/demo/server')).demoAdapter(config);
}

// ----------------------------------------------------------------------

/**
 * The session could not be refreshed and the app is already on its way back to
 * the SSO (`expireSession`). Nothing a retry or another toast could fix, so it
 * is rejected silently and react-query does not retry it (see main.tsx).
 */
export class SessionExpiredError extends Error {
  constructor() {
    super('Session expired. Please login again.');
    this.name = 'SessionExpiredError';
  }
}

export const isSessionExpiredError = (error: unknown): error is SessionExpiredError =>
  error instanceof SessionExpiredError;

// ----------------------------------------------------------------------
// Resolve a toast string from the `messages` namespace. A literal Persian
// fallback is provided so the message is still readable if i18next has not
// finished loading the namespace when an early request fails.
const tMsg = (key: string, fallback: string): string =>
  i18n.t(key, { ns: 'messages', defaultValue: fallback });

const isEnglish = (): boolean => (i18n.resolvedLanguage || i18n.language || 'fa').startsWith('en');

// One toast per message. A failed query is retried (see main.tsx) and several
// queries on a page often fail for the same reason, and every attempt comes
// through here; sharing the id replaces the visible toast instead of stacking
// copies of it.
const showErrorToast = (message: string) => toast.error(message, { id: message });

// ----------------------------------------------------------------------
// The backend only understands English digits, while Persian/Arabic ones come
// in from the keyboard and from pasted text. Every string the request carries —
// URL (path params), query params and body — is converted here, so no field can
// leak them. Only digits change: separators (٫ ٬) and keys are left alone.
// Payloads are rebuilt, never mutated, so form state and query keys keep their
// own values. Safe to run twice (the 401 retry sends the config through again).
const normalizeRequestDigits = (config: InternalAxiosRequestConfig) => {
  if (config.url) config.url = toEnglishDigits(config.url);

  if (config.params instanceof URLSearchParams) {
    config.params = new URLSearchParams(
      [...config.params].map(([key, value]) => [key, toEnglishDigits(value)])
    );
  } else {
    config.params = deepToEnglishDigits(config.params);
  }

  if (config.data instanceof FormData) {
    const formData = new FormData();
    // `append` (not `set`) keeps repeated keys; a File keeps its own name.
    config.data.forEach((value, key) => {
      formData.append(key, typeof value === 'string' ? toEnglishDigits(value) : value);
    });
    config.data = formData;
  } else if (config.data instanceof URLSearchParams) {
    config.data = new URLSearchParams(
      [...config.data].map(([key, value]) => [key, toEnglishDigits(value)])
    );
  } else {
    // Plain objects, arrays and strings; Blob/ArrayBuffer pass through untouched.
    config.data = deepToEnglishDigits(config.data);
  }
};

// ----------------------------------------------------------------------
// Request interceptor: read the token from keycloak (not localStorage)
_axios.interceptors.request.use(async (config) => {
  if (!IS_DEMO && keycloak.isTokenExpired(30)) {
    try {
      await keycloak.updateToken(30);
    } catch {
      expireSession();
      return Promise.reject(new SessionExpiredError());
    }
  }

  if (keycloak.token) {
    config.headers.Authorization = `Bearer ${keycloak.token}`;
  }

  normalizeRequestDigits(config);

  // Only set JSON content-type for non-FormData requests; axios sets the
  // correct multipart boundary itself for FormData.
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }

  return config;
});

// ----------------------------------------------------------------------
// Response interceptor — the single source of API error toasts for the whole
// app. Every request flows through here (orval calls the `axiosInstance`
// mutator below), so feature code does not need to toast API errors itself.
_axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    // 0) The request interceptor gave up on the session. Axios hands a request
    // interceptor's rejection to this handler as well, where — with no response
    // attached — it would otherwise be toasted as a network error.
    if (isSessionExpiredError(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    const status = error?.response?.status;
    const errorData = error?.response?.data;

    // 1) Cancelled request => no toast. Covers AbortSignal cancellations and
    // requests the browser aborts on a full-page navigation (keycloak
    // login/logout redirects, reloads), which axios rejects as ECONNABORTED
    // with no response. No request sets a timeout, so that pair means an abort.
    if (axios.isCancel(error) || (error?.code === 'ECONNABORTED' && !error?.response)) {
      return Promise.reject(error);
    }

    // 2) 401 retry flow (no toast unless the refresh itself fails)
    if (status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await keycloak.updateToken(30);
        originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
        return _axios(originalRequest);
      } catch {
        showErrorToast(
          tMsg('errors.session-expired', 'جلسه شما منقضی شده است. لطفاً دوباره وارد شوید.')
        );
        expireSession();
        return Promise.reject(new SessionExpiredError());
      }
    }

    // 3) Status codes handled by the UI itself (e.g. not-found views) — silent.
    const silentStatusCodes = new Set([404, ...(originalRequest?.silentStatuses ?? [])]);
    if (status && silentStatusCodes.has(status)) {
      return Promise.reject(error);
    }

    // 4) Decide which message to toast (exactly one).
    const getBackendMessage = (): string | null => {
      const detail = errorData?.detail;
      if (!detail) return null;
      // Most services send both languages; the card service sends one `message`,
      // already in the language of the request.
      return isEnglish()
        ? detail.message_en || detail.message || detail.message_fa || null
        : detail.message_fa || detail.message || detail.message_en || null;
    };

    // Status codes where a backend-provided message takes priority.
    const showBackendMessageFor = new Set([400, 401, 403, 409, 422, 429, 500, 503]);
    const backendMessage = getBackendMessage();

    let toastMessage: string;
    if (!status) {
      // Network / no response (timeout, DNS, offline, …)
      toastMessage = tMsg('errors.network', 'خطای شبکه. اتصال اینترنت را بررسی کنید.');
    } else if (backendMessage && showBackendMessageFor.has(status)) {
      toastMessage = backendMessage;
    } else {
      toastMessage = tMsg('errors.default', 'متاسفانه مشکلی پیش آمده است');
    }

    showErrorToast(toastMessage);
    console.error('Axios error:', error?.response?.data?.message || error?.message || toastMessage);

    return Promise.reject(error);
  }
);

// ----------------------------------------------------------------------
// Mutator used by orval-generated hooks.
export const axiosInstance = <T>(config: AxiosRequestConfig): Promise<T> =>
  _axios(config).then((res) => res.data as T);

// ----------------------------------------------------------------------

export default _axios;
