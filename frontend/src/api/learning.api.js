import { apiFetch } from './client';

export function getMyOverviewApi() {
  return apiFetch('/users/me/overview');
}
