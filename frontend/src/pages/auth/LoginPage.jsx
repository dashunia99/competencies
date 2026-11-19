import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

function getLandingPage(role) {
  if (role === 'Администратор') return '/admin';
  if (role === 'Эксперт') return '/expert';
  return '/employee';
}

export default function LoginPage() {
  const { role, login, error, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  if (loading) return <p className="p-8 text-center text-sm text-slate-500">Проверяем авторизацию…</p>;
  if (role) return <Navigate to={getLandingPage(role)} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoggingIn(true);
    try {
      const user = await login(email, password);
      navigate(getLandingPage(user.role), { replace: true });
    } catch {
      setPassword('');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white shadow-md shadow-indigo-100">
            W
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Webant Skills</h1>
          <p className="mt-1 text-sm text-slate-500">Система управления матрицами компетенций</p>
        </div>
        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@webant.ru"
              required
              autoComplete="username"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Пароль</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-100 transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            {isLoggingIn ? 'Выполняется вход…' : 'Войти в систему'}
          </button>
        </form>
      </div>
    </div>
  );
}
