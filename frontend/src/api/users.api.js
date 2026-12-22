import { apiFetch, apiJson } from './client';

export function getUsersApi() {
  return apiFetch('/users/');
}

export function getStacksApi() {
  return apiFetch('/users/stacks');
}

export function getProgramsApi() {
  return apiFetch('/programs/');
}

export function getProgramDetailsApi(programId) {
  return apiFetch(`/programs/${encodeURIComponent(programId)}`);
}

export function assignProgramToUserApi(userId, programId) {
  return apiJson(`/users/${encodeURIComponent(userId)}/programs`, 'POST', { program_id: programId });
}

export function updateUserProfileApi(userId, updates) {
  return apiJson(`/users/${userId}`, 'PATCH', updates);
}

export function assignExpertToUserApi(userId, expertId) {
  return apiJson(`/users/${encodeURIComponent(userId)}`, 'PATCH', { expert_id: expertId });
}

export function blockUserApi(userId) {
  return apiFetch(`/users/${userId}/block`, { method: 'POST' });
}

export function unblockUserApi(userId) {
  return apiFetch(`/users/${userId}/unblock`, { method: 'POST' });
}

export function createUserApi(user) {
  return apiJson('/users/', 'POST', user);
}
