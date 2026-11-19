import { apiFetch } from './client';

export function getMatrixBlocksApi() {
  return apiFetch('/matrices/blocks');
}

export function createMatrixBlockApi(block) {
  return apiFetch('/matrices/blocks', {
    method: 'POST',
    body: JSON.stringify(block),
  });
}

export function updateMatrixBlockApi(blockId, updates) {
  return apiFetch(`/matrices/blocks/${encodeURIComponent(blockId)}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export function deleteMatrixBlockApi(blockId) {
  return apiFetch(`/matrices/blocks/${encodeURIComponent(blockId)}`, { method: 'DELETE' });
}

export function createMatrixCompetencyApi(competency) {
  return apiFetch('/matrices/competencies', {
    method: 'POST',
    body: JSON.stringify(competency),
  });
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
