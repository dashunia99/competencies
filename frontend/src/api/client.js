const API_BASE = '/api/v1';

export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

async function getErrorMessage(response) {
  let detail;
  try {
    detail = (await response.json()).detail;
  } catch {
    // Non-JSON responses use the status-based message below.
  }

  if (Array.isArray(detail)) {
    const messages = detail.map((issue) => issue.msg).filter(Boolean);
    if (messages.length) return messages.join('; ');
  }
  if (typeof detail === 'string') return detail;

  const statusMessages = {
    400: 'Файл не принят: проверьте формат и данные формы.',
    401: 'Сессия истекла. Войдите в систему и повторите попытку.',
    403: 'У вас недостаточно прав для этой операции.',
    413: 'Файл слишком большой. Максимальный размер — 50 МБ.',
    500: 'Сервер не смог обработать запрос. Попробуйте позже.',
  };
  if (statusMessages[response.status]) return statusMessages[response.status];

  return `Ошибка сервера: ${response.status}`;
}

export async function apiFetch(endpoint, options = {}) {
  const headers = new Headers(options.headers);
  if (getToken()) headers.set('Authorization', `Bearer ${getToken()}`);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) removeToken();
  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }
  if (response.status === 204) return null;

  return response.json();
}
