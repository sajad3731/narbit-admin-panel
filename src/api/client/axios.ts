import type { AxiosRequestConfig } from 'axios';

import axios from 'axios';
import { toast } from 'sonner';

import keycloak from 'src/lib/keycloak';
import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

const _axios = axios.create({
  baseURL: `${CONFIG.serverUrl}/api/v1`,
  paramsSerializer: {
    indexes: null,
  },
  // headers: {
  //   'Content-Type': 'application/json',
  // },
});

// ----------------------------------------------------------------------
// Request interceptor: token رو از keycloak می‌خونیم (نه localStorage)
_axios.interceptors.request.use(async (config) => {
  if (keycloak.isTokenExpired(30)) {
    try {
      await keycloak.updateToken(30);
    } catch {
      keycloak.logout();
      return Promise.reject(new Error('Session expired. Please login again.'));
    }
  }

  if (keycloak.token) {
    config.headers.Authorization = `Bearer ${keycloak.token}`;
  }

  // ✅ فقط برای non-FormData درخواست‌ها
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  // در غیر این صورت، Axios خودش Content-Type رو برای FormData تنظیم می‌کنه

  return config;
});

// ----------------------------------------------------------------------
// Response interceptor
_axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    const errorData = error?.response?.data;

    // 1) Cancelled request => no toast
    if (error.__CANCEL__) {
      return Promise.reject(error);
    }

    // 2) 401 retry flow (no toast unless refresh fails)
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await keycloak.updateToken(30);
        originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
        return _axios(originalRequest);
      } catch {
        // Here you can show ONE toast (optional)
        toast.error('جلسه شما منقضی شده است. لطفاً دوباره وارد شوید.');
        keycloak.logout();
        return Promise.reject(new Error('Session expired. Please login again.'));
      }
    }

    // 3) Decide toast message (show only one)
    const currentLang = localStorage.getItem('i18nextLng') || 'fa';

    const defaultMessages = {
      fa: 'متاسفانه مشکلی پیش آمده است',
      en: 'An error occurred',
    };

    const getBackendMessage = () => {
      const detail = errorData?.detail;

      if (!detail) return null;

      if (currentLang === 'en') {
        return detail.message_en || detail.message_fa || null;
      }
      return detail.message_fa || detail.message_en || null;
    };

    const backendMessage = getBackendMessage();

    // Status codes that should NOT show a toast (handled by UI)
    const silentStatusCodes = new Set([404]);

    // Status codes where backend message takes priority
    const showBackendMessageFor = new Set([400, 401, 403, 409, 422, 429, 500, 503]);

    let toastMessage: string;

    // Network / no response (timeout, DNS, etc.)
    if (!status) {
      toastMessage =
        currentLang === 'en'
          ? 'Network error. Please check your connection.'
          : 'خطای شبکه. اتصال اینترنت را بررسی کنید.';
    } else if (silentStatusCodes.has(status)) {
      // ✅ 404 and similar — let the UI handle it, no toast
      return Promise.reject(error);
    } else if (backendMessage && showBackendMessageFor.has(status)) {
      toastMessage = backendMessage;
    } else {
      toastMessage = currentLang === 'en' ? defaultMessages.en : defaultMessages.fa;
    }

    toast.error(toastMessage);

    const message = error?.response?.data?.message || error?.message || 'Something went wrong!';
    console.error('Axios error:', message);

    return Promise.reject(error);
  }
);

// ----------------------------------------------------------------------
// ✅ mutator مورد استفاده توسط orval
export const axiosInstance = <T>(config: AxiosRequestConfig): Promise<T> =>
  _axios(config)
    .then((res) => res.data as T)
    .catch((err) => {
      throw err;
    });

// ----------------------------------------------------------------------

export const fetcher = async <T = unknown>(
  args: string | [string, AxiosRequestConfig]
): Promise<T> => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args, {}];
    const res = await _axios.get<T>(url, config);
    return res.data;
  } catch (error) {
    console.error('Fetcher failed:', error);
    throw error;
  }
};

export default _axios;
