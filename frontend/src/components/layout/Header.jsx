import { ChevronDown, LogOut, Search } from 'lucide-react';
import webantLogo from '../../../design/Webant · фирменный логотип.png';

const NAVIGATION = {
  Сотрудник: [
    ['profile', 'Кабинет'],
    ['program', 'Программа'],
    ['tasks', 'Мои задания'],
    ['matrix', 'Матрица'],
  ],
  Эксперт: [
    ['profile', 'Кабинет'],
    ['programs', 'Программы обучения'],
    ['reviews', 'Очередь ревью'],
    ['matrix-editor', 'Редактор матрицы'],
  ],
};

export default function Header({ user, role, activePage, onNavigate, onLogout, pendingReviewCount = 0 }) {
  if (role === 'Сотрудник' || role === 'Администратор') {
    const items = role === 'Администратор'
      ? [['profile', 'Личный кабинет'], ['users', 'Сотрудники']]
      : [
          ['profile', 'Профиль'],
          ['matrix', 'Матрица'],
          ['program', 'Программа обучения'],
          ['tasks', 'Задания'],
        ];
    return (
      <aside className="sticky top-0 flex h-screen w-[290px] shrink-0 flex-col border-r border-[#E5E7EB] bg-white px-5 py-8">
        <img src={webantLogo} alt="Webant — Студия IT-разработки" className="h-auto w-[150px] object-contain object-left" />

        <div className="relative mt-11">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6C7382]" strokeWidth={1.8} />
          <input
            type="search"
            placeholder="Поиск"
            aria-label="Поиск по разделу"
            className="h-[48px] w-full rounded-xl border border-[#D1D5DB] pl-11 pr-4 text-sm outline-none placeholder:text-[#6C7382] focus:border-[#E60B7B]"
          />
        </div>

        <nav className="mt-7 space-y-1" aria-label={role === 'Администратор' ? 'Навигация администратора' : 'Навигация сотрудника'}>
          {items.map(([page, title]) => (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page)}
              aria-current={activePage === page ? 'page' : undefined}
              className={`flex h-[43px] w-full items-center justify-between rounded-lg px-3 text-left text-[15px] font-semibold transition-colors ${
                activePage === page ? 'bg-[#F4F4F5] text-[#191A1C]' : 'text-[#191A1C] hover:bg-[#F7F7F8]'
              }`}
            >
              <span>{title}</span>
              <ChevronDown className="h-[18px] w-[18px] -rotate-90 text-[#6C7382]" strokeWidth={1.8} />
            </button>
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-3 border-t border-[#E5E7EB] pt-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E7EB] bg-[#F4F5F8] text-xs font-bold">
            {user?.fio ? user.fio.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() : 'С'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold">{user?.fio || 'Сотрудник'}</div>
            <div className="truncate text-xs text-[#6C7382]">{user?.email || '—'}</div>
          </div>
          <button type="button" onClick={onLogout} aria-label="Выйти" className="p-1 text-[#6C7382] hover:text-[#191A1C]">
            <LogOut className="h-5 w-5" strokeWidth={1.7} />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          {role !== 'Администратор' && (
            <span className="text-base font-bold tracking-tight text-slate-900">Компетенции</span>
          )}
          <nav className="flex gap-6 text-sm" aria-label="Основная навигация">
            {(NAVIGATION[role] || []).map(([page, title]) => (
              <button
                key={page}
                type="button"
                onClick={() => onNavigate(page)}
                aria-current={activePage === page ? 'page' : undefined}
                className={`py-5 font-medium transition-colors ${
                  activePage === page
                    ? 'border-b-2 border-slate-900 font-bold text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {title}
                {page === 'reviews' && pendingReviewCount > 0 && (
                  <span className="ml-2 rounded-full bg-amber-500 px-1.5 py-0.5 text-xs text-white">
                    {pendingReviewCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <span className="font-medium text-slate-700">{user?.fio}</span>
          <button type="button" onClick={onLogout} className="text-slate-500 transition-colors hover:text-slate-900">
            Выйти
          </button>
        </div>
      </div>
    </header>
  );
}
