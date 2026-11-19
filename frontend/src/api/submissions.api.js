import { apiFetch } from './client';

export async function uploadSubmissionFileApi(file, entityId, entityType = 'submission') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('entity_type', entityType);
  formData.append('entity_id', String(entityId));

  const uploaded = await apiFetch('/content/upload', {
    method: 'POST',
    body: formData,
  });

  const fileKey = uploaded.file_key || uploaded.object_key;
  const filename = uploaded.filename || uploaded.original_name;
  if (!fileKey || !filename) {
    throw new Error('Сервер загрузил файл, но не вернул его ключ и имя.');
  }

  return { ...uploaded, file_key: fileKey, filename };
}

export function getFileDownloadUrlApi(fileId) {
  return apiFetch(`/content/files/${fileId}/download-url`);
}

export function getSubmissionFilesApi() {
  return apiFetch('/content/submission-files');
}

export function submitTaskApi(taskId, { content, link, fileKey, fileKeys } = {}) {
  return apiFetch('/submissions', {
    method: 'POST',
    body: JSON.stringify({
      task_id: taskId,
      content,
      link,
      file_key: fileKey,
      file_keys: fileKeys,
    }),
  });
}

export function startAssignmentApi(taskId) {
  return apiFetch(`/assignments/${encodeURIComponent(taskId)}/start`, { method: 'POST' });
}

export function reviewSubmissionApi(submissionId, status, comment) {
  return apiFetch(`/submissions/${encodeURIComponent(submissionId)}/review`, {
    method: 'POST',
    body: JSON.stringify({
      decision: status === 'approved' ? 'accepted' : 'returned',
      comment,
    }),
  });
}

export function getExpertSubmissionsApi(status = 'on_review') {
  return apiFetch(`/expert/submissions?status_filter=${encodeURIComponent(status)}`);
}
