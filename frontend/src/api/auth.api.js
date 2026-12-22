import { apiFetch, apiJson, removeToken, setToken } from './client';

export async function loginApi(email, password) {
  const data = await apiJson('/auth/login', 'POST', { email, password });
  if (data.access_token) setToken(data.access_token);
  return data;
}

export function getMeApi() {
  return apiFetch('/auth/me');
}

export { removeToken };
