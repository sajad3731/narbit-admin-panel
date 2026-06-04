import type { AxiosError } from 'axios';
import type { TFunction } from 'i18next';

// ----------------------------------------------------------------------

/**
 * Extract a backend error code from an AxiosError response shape.
 * Backend returns: { detail: { code: 'CONTENT_*', message_fa, message_en, http_status } }
 */
export const getContentErrorCode = (error: unknown): string | null => {
  const axiosError = error as AxiosError<{ detail?: { code?: string } }> | undefined;
  return axiosError?.response?.data?.detail?.code ?? null;
};

/**
 * Resolve a translated message for a known content error code, falling back to
 * the localized backend message and finally to a generic toast.
 */
export const getContentErrorMessage = (
  error: unknown,
  t: TFunction,
  fallbackKey = 'request-failed'
): string => {
  const code = getContentErrorCode(error);
  if (code) {
    // The interceptor already surfaces backend message_fa/en for known statuses.
    // Prefer a curated translation when available, otherwise let the backend
    // message win (returned via .detail.message_fa/en).
    const key = `content.errors.${code}`;
    const translated = t(key, { defaultValue: '' });
    if (translated && translated !== key) return translated;
  }
  return t(fallbackKey, { defaultValue: '' });
};
