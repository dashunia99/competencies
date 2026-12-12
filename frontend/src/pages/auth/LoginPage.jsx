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
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F8] px-4 py-10 text-[#191A1C]">
      <div className="-mt-10 w-full max-w-[440px]">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span
            aria-hidden="true"
            className="relative h-11 w-11 rounded-full"
            style={{ background: 'linear-gradient(135deg, #F0A51A 3%, #F76B15 42%, #E60B7B 76%, #F22A79 100%)' }}
          >
            <span className="absolute inset-[7px] rounded-full bg-white" />
            <span className="absolute left-[5px] top-[7px] h-5 w-5 rounded-[60%_40%_55%_45%] bg-white" />
            <span className="absolute bottom-[8px] right-[7px] h-3 w-3 rounded-full bg-white" />
          </span>
          <span className="text-[28px] font-bold tracking-[-1px]">webant</span>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-white px-8 py-8">
          <h1 className="font-[Manrope] text-[24px] font-bold leading-tight">Вход в систему</h1>
          <p className="mt-1 text-sm text-[#6C7382]">Платформа компетенций и онбординга Webant</p>
        {error && (
          <p role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="login-email" className="mb-2 block text-sm font-medium">Корпоративный email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ui-employee@webant.ru"
              required
              autoComplete="username"
              className="h-[44px] w-full rounded-xl border border-[#D1D5DB] px-4 text-sm outline-none transition-colors placeholder:text-[#191A1C] focus:border-[#E60B7B]"
            />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="login-password" className="text-sm font-medium">Пароль</label>
              <button type="button" className="text-xs font-medium text-[#E60B7B]">Забыли пароль?</button>
            </div>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="h-[44px] w-full rounded-xl border border-[#D1D5DB] px-4 text-sm outline-none transition-colors placeholder:text-[#191A1C] focus:border-[#E60B7B]"
            />
          </div>
          <button
            type="submit"
            disabled={isLoggingIn}
            className="mt-1 h-[44px] w-full rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60"
            style={{ background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' }}
          >
            {isLoggingIn ? 'Выполняется вход…' : 'Войти в систему'}
          </button>
        </form>
        </div>
        <p className="mt-6 text-center text-xs text-[#6C7382]">
          Нет доступа? Обратитесь к администратору или HR-менеджеру Webant
        </p>
      </div>
    </div>
  );
}
