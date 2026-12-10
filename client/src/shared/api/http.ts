import axios, { type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore, type AuthSession } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { getApiError } from './errors';
import type { ApiResponse } from './types';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const http = axios.create({
  baseURL: API_URL,
  withCredentials: true, // send/receive the HttpOnly refresh cookie
});

// ---------- Request: add language + access token ----------

http.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  config.headers['Accept-Language'] = useUiStore.getState().language;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ---------- Refresh the access token ----------

let refreshPromise: Promise<AuthSession> | null = null;

// "Single-flight": if 5 requests need a refresh at the same time (or React StrictMode
// runs an effect twice), only ONE /auth/refresh request is sent and all of them wait for it.
export function refreshSession(): Promise<AuthSession> {
  if (!refreshPromise) {
    refreshPromise = requestRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function requestRefresh(canRetry = true): Promise<AuthSession> {
  try {
    // Plain axios (not `http`) so this call doesn't go through our interceptors
    const res = await axios.post<ApiResponse<AuthSession>>(`${API_URL}/auth/refresh`, null, {
      withCredentials: true,
      headers: { 'Accept-Language': useUiStore.getState().language },
    });
    const { user, accessToken } = res.data.data;
    useAuthStore.getState().setAuth(user, accessToken);
    return res.data.data;
  } catch (error) {
    // Another tab refreshed at the same moment -> the browser already has the new
    // cookie, so just try once more.
    if (canRetry && getApiError(error)?.code === 'AUTH_REFRESH_CONFLICT') {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return requestRefresh(false);
    }
    throw error;
  }
}

// ---------- Response: refresh & retry when the access token expired ----------

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const REFRESHABLE_CODES = ['AUTH_TOKEN_EXPIRED', 'AUTH_REQUIRED'];

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest: RetryableConfig | undefined = error.config;
    const code = getApiError(error)?.code;

    const shouldRefresh =
      originalRequest && !originalRequest._retry && code && REFRESHABLE_CODES.includes(code);

    if (!shouldRefresh) {
      return Promise.reject(error);
    }

    originalRequest._retry = true; // retry only once (no infinite loop)

    try {
      const { accessToken } = await refreshSession();
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return http(originalRequest);
    } catch (refreshError) {
      useAuthStore.getState().clearAuth(); // ProtectedRoute will redirect to /login
      return Promise.reject(refreshError);
    }
  }
);
