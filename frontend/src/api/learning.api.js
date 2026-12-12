import { apiFetch } from './client';

export function getMyOverviewApi() {
  return apiFetch('/users/me/overview');
}

export function getUserProgressApi(userId) {
  return apiFetch(`/users/${encodeURIComponent(userId)}/progress`);
}
