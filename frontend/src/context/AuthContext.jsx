import { useCallback, useEffect, useMemo, useState } from 'react';
import { getMeApi, loginApi } from '../api/auth.api';
import { getToken, removeToken } from '../api/client';
import { AuthContext } from './AuthContext';

const ALLOWED_ROLES = ['Сотрудник', 'Эксперт', 'Администратор'];

function normalizeUser(user) {
  if (!ALLOWED_ROLES.includes(user.role)) {
    throw new Error('Для учетной записи в базе данных не назначена допустимая роль.');
  }

  return {
    ...user,
    stack_id: user.stack_id ?? null,
    startDate: user.start_date
      ? new Date(`${user.start_date}T00:00:00`).toLocaleDateString('ru-RU')
      : '—',
    stack: user.stack || null,
    grade: user.grade || '—',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [error, setError] = useState('');

  const acceptUser = useCallback((payload) => {
    const normalizedUser = normalizeUser(payload);
    setUser((previousUser) => (
      previousUser
        && Object.keys(normalizedUser).every((key) => Object.is(previousUser[key], normalizedUser[key]))
        ? previousUser
        : normalizedUser
    ));
    setError('');
    return normalizedUser;
  }, []);

  useEffect(() => {
    if (!getToken()) return undefined;
    let active = true;

    getMeApi()
      .then((currentUser) => {
        if (active) acceptUser(currentUser);
      })
      .catch((requestError) => {
        removeToken();
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [acceptUser]);

  const login = useCallback(async (email, password) => {
    setError('');
    try {
      await loginApi(email.trim(), password);
      return acceptUser(await getMeApi());
    } catch (requestError) {
      removeToken();
      setError(requestError.message);
      throw requestError;
    }
  }, [acceptUser]);

  const refreshUser = useCallback(async () => acceptUser(await getMeApi()), [acceptUser]);

  const logout = useCallback(() => {
    removeToken();
    setUser(null);
    setError('');
  }, []);

  const value = useMemo(() => ({
    user,
    role: user?.role ?? null,
    loading,
    error,
    login,
    refreshUser,
    logout,
  }), [user, loading, error, login, refreshUser, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
