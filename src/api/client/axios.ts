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

    // ✅ اگر 401 و هنوز retry نکردیم: تلاش مجدد با refresh token
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await keycloak.updateToken(30);
        originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
        return _axios(originalRequest);
      } catch {
        keycloak.logout();
        return Promise.reject(new Error('Session expired. Please login again.'));
      }
    }

    // ✅ Don't show toast if the error is due to Axios cancellation
    if (!error.__CANCEL__) {
      toast.error('مشکلی پیش آمده است.');
    }

    // ✅ نمایش toast برای خطاهای 401، 409، 500 و 503 با پیام‌های چندزبانه
    if ([400, 401, 409, 500, 503].includes(status)) {
      const currentLang = localStorage.getItem('i18nextLng') || 'fa';

      // پیام‌های پیشفرض
      const defaultMessages = {
        fa: 'متاسفانه مشکلی پیش آمده است',
        en: 'An error occurred',
      };

      let message = defaultMessages.fa; // پیشفرض فارسی

      if (errorData?.detail) {
        if (currentLang === 'en' && errorData.detail.message_en) {
          message = errorData.detail.message_en;
        } else if (errorData.detail.message_fa) {
          message = errorData.detail.message_fa;
        } else if (errorData.detail.message_en) {
          message = errorData.detail.message_en;
        } else {
          message = currentLang === 'en' ? defaultMessages.en : defaultMessages.fa;
        }
      } else {
        message = currentLang === 'en' ? defaultMessages.en : defaultMessages.fa;
      }

      toast.error(message);
    }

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
