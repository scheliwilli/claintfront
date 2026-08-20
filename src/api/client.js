import { getApiUrl } from './config';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  isTokenExpired,
  setTokens,
} from './tokens';

let refreshPromise = null;

async function refreshTokens() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    throw new Error('Нет refresh токена');
  }

  const response = await fetch(`${getApiUrl()}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!response.ok) {
    clearTokens();
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Не удалось обновить токен');
  }

  const data = await response.json();
  setTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

async function ensureAccessToken() {
  const access = getAccessToken();
  if (access && !isTokenExpired(access)) {
    return access;
  }

  if (!refreshPromise) {
    refreshPromise = refreshTokens().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function apiRequest(path, options = {}, auth = true) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (auth) {
    const token = await ensureAccessToken();
    headers.Authorization = `Bearer ${token}`;
  }

  let response = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    headers,
  });

  if (auth && response.status === 401) {
    const token = await refreshTokens();
    headers.Authorization = `Bearer ${token}`;
    response = await fetch(`${getApiUrl()}${path}`, {
      ...options,
      headers,
    });
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Ошибка запроса (${response.status})`);
  }

  return data;
}
