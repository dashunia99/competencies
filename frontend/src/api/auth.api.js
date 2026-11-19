import { apiFetch, removeToken, setToken } from './client';

export async function loginApi(email, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.access_token) setToken(data.access_token);
  return data;
}

export function getMeApi() {
  return apiFetch('/auth/me');
}

export { removeToken };
