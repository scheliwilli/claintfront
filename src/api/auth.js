import { apiRequest } from './client';
import { clearTokens, setTokens } from './tokens';

export async function signUp({ email, password, name }) {
  return apiRequest(
    '/auth/sign-up',
    {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    },
    false
  );
}

export async function signIn({ email, password }) {
  const data = await apiRequest(
    '/auth/sign-in',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    false
  );
  setTokens(data.access_token, data.refresh_token);
  return data;
}

export async function refresh(refreshToken) {
  const data = await apiRequest(
    '/auth/refresh',
    {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    },
    false
  );
  setTokens(data.access_token, data.refresh_token);
  return data;
}

export function signOut() {
  clearTokens();
}

export async function getUser() {
  const data = await apiRequest('/api/user');
  return data.user;
}
