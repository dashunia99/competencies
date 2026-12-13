import { apiFetch } from '../../../api/client.js';

// Expert-only additions reuse the existing authenticated client and API contracts.
export const getSubmission = (id) => apiFetch(`/submissions/${encodeURIComponent(id)}`);
export const getAssignment = (id) => apiFetch(`/assignments/${encodeURIComponent(id)}`);
export const createTask = (task) => apiFetch('/content/tasks', { method: 'POST', body: JSON.stringify(task) });
export const createProgram = (program) => apiFetch('/programs/', { method: 'POST', body: JSON.stringify(program) });
export const updateProgram = (id, program) => apiFetch(`/programs/${id}`, { method: 'PATCH', body: JSON.stringify(program) });
export const setProgramItems = (id, items) => apiFetch(`/programs/${id}/items`, {
  method: 'PUT',
  body: JSON.stringify({ items: items.map((item, position) => ({
    [item.type === 'material' ? 'material_id' : 'task_id']: item.item_id,
    position: position + 1,
  })) }),
});

export const statusLabels = { on_review: 'На проверке', accepted: 'Принято', returned: 'Возвращено', needs_help: 'Требуется помощь' };
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('');
export function formatDate(value, short = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return short ? date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) : date.toLocaleString('ru-RU');
}

export function moveItem(items, index, offset) {
  const target = index + offset;
  if (target < 0 || target >= items.length) return items;
  const result = [...items];
  [result[index], result[target]] = [result[target], result[index]];
  return result;
}
