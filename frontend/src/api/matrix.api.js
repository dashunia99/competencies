import { apiFetch, apiJson } from './client';

export function getMatrixBlocksApi() {
  return apiFetch('/matrices/blocks');
}

export function createMatrixBlockApi(block) {
  return apiJson('/matrices/blocks', 'POST', block);
}

export function updateMatrixBlockApi(blockId, updates) {
  return apiJson(`/matrices/blocks/${encodeURIComponent(blockId)}`, 'PUT', updates);
}

export function deleteMatrixBlockApi(blockId) {
  return apiFetch(`/matrices/blocks/${encodeURIComponent(blockId)}`, { method: 'DELETE' });
}

export function createMatrixCompetencyApi(competency) {
  return apiJson('/matrices/competencies', 'POST', competency);
}

export function getMatrixCompetenciesApi(stackId) {
  const query = stackId == null ? '' : `?stack_id=${encodeURIComponent(stackId)}`;
  return apiFetch(`/matrices/competencies${query}`);
}

export function getDirectionsApi() {
  return apiFetch('/directions');
}

export function getCompetencyMatrixApi(directionId) {
  return apiFetch(`/directions/${encodeURIComponent(directionId)}/competency-matrix`);
}
