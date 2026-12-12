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
  Администратор: [
    ['profile', 'Кабинет'],
    ['users', 'Управление сотрудниками'],
  ],
};

export default function Header({ user, role, activePage, onNavigate, onLogout, pendingReviewCount = 0 }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <span className="text-base font-bold tracking-tight text-slate-900">Компетенции</span>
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
