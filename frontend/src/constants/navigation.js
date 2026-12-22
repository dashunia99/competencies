const ROLE_HOME_PATHS = new Map([
  ['Сотрудник', '/employee'],
  ['Эксперт', '/expert'],
  ['Администратор', '/admin'],
]);

export const ALLOWED_ROLES = [...ROLE_HOME_PATHS.keys()];
export const getLandingPage = (role, fallback = '/employee') => ROLE_HOME_PATHS.get(role) ?? fallback;
