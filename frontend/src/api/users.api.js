import { apiFetch } from './client';

export function getUsersApi() {
  return apiFetch('/users/');
}

export function getStacksApi() {
  return apiFetch('/users/stacks');
}

export function getProgramsApi() {
  return apiFetch('/programs/');
}

export function assignProgramToUserApi(userId, programId) {
  return apiFetch(`/users/${encodeURIComponent(userId)}/programs`, {
    method: 'POST',
    body: JSON.stringify({ program_id: programId }),
  });
}

export function updateUserProfileApi(userId, updates) {
  return apiFetch(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function blockUserApi(userId) {
  return apiFetch(`/users/${userId}/block`, { method: 'POST' });
}
