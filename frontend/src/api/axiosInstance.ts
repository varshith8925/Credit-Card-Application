import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { TokenResponse } from '@/types/api';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080/api/v1';

const REFRESH_STORAGE_KEY = 'aurelia_rt';

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let sessionExpiredHandler: (() => void) | null = null;

export const tokenStore = {
  getAccessToken: () => inMemoryAccessToken,
  setAccessToken: (token: string | null) => {
    inMemoryAccessToken = token;
  },
  getRefreshToken: (): string | null => {
    try {
      return window.sessionStorage.getItem(REFRESH_STORAGE_KEY);
    } catch {
      return null;
    }
  },
  setRefreshToken: (token: string | null) => {
    try {
      if (token) {
        window.sessionStorage.setItem(REFRESH_STORAGE_KEY, token);
      } else {
        window.sessionStorage.removeItem(REFRESH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  },
  clear: () => {
    inMemoryAccessToken = null;
    try {
      window.sessionStorage.removeItem(REFRESH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};

export function registerSessionExpiredHandler(handler: () => void): () => void {
  sessionExpiredHandler = handler;
  return () => {
    if (sessionExpiredHandler === handler) {
      sessionExpiredHandler = null;
    }
  };
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

async function executeCoordinatedRefresh(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const currentRefreshToken = tokenStore.getRefreshToken();
  if (!currentRefreshToken) {
    return null;
  }

  refreshPromise = axios
    .post<TokenResponse>(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken: currentRefreshToken },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        timeout: 15000,
      },
    )
    .then((response) => {
      tokenStore.setAccessToken(response.data.accessToken);
      tokenStore.setRefreshToken(response.data.refreshToken);
      return response.data.accessToken;
    })
    .catch(() => {
      tokenStore.clear();
      sessionExpiredHandler?.();
      return null;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export function refreshSessionWithStoredToken(): Promise<string | null> {
  return executeCoordinatedRefresh();
}

apiClient.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url || '';
    const shouldSkip = AUTH_SKIP_REFRESH_PATHS.some((path) => requestUrl.includes(path));

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkip
    ) {
      originalRequest._retry = true;
      const newAccessToken = await executeCoordinatedRefresh();
      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);
