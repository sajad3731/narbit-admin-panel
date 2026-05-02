import type { AxiosRequestConfig } from 'axios';

import axios from 'axios';

import keycloak from 'src/lib/keycloak';
import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

const _axios = axios.create({
  baseURL: `${CONFIG.serverUrl}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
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

  return config;
});

// Response interceptor: اگه 401 گرفتیم، یه بار دیگه token refresh می‌کنیم
_axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error?.response?.status === 401 && !originalRequest._retry) {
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

    const message = error?.response?.data?.message || error?.message || 'Something went wrong!';
    console.error('Axios error:', message);
    return Promise.reject(new Error(message));
  }
);

// ----------------------------------------------------------------------

export default _axios;

// ✅ mutator مورد استفاده توسط orval
export const axiosInstance = <T>(config: AxiosRequestConfig): Promise<T> =>
  _axios(config).then((res) => res.data);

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
