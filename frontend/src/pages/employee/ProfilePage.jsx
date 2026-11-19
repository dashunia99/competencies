export default function ProfilePage({
  user,
  role,
  program,
  completedTasks,
  totalTasks,
  confirmedCount,
  inProgressCount,
  notStartedCount,
  onNavigate,
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center space-x-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-slate-500">
            {user.fio ? user.fio[0] : 'И'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user.fio}</h2>
            <span className="mt-1 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
              {user.role}
            </span>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-5 border-t border-slate-200 pt-5 md:grid-cols-4">
          {role === 'Сотрудник' && (
            <div>
              <div className="text-xs text-slate-400">Направление</div>
              <div className="mt-1 text-sm font-medium text-slate-900">{user.stack || 'Не назначено'}</div>
            </div>
          )}
          <div>
            <div className="text-xs text-slate-400">Грейд</div>
            <div className="mt-1 text-sm font-medium text-slate-900">{user.grade}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Должность</div>
            <div className="mt-1 text-sm font-medium text-slate-900">{user.position || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Дата начала работы</div>
            <div className="mt-1 text-sm font-medium text-slate-900">{user.startDate}</div>
          </div>
        </div>
      </section>

      {role === 'Сотрудник' && (
        <>
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Моя программа</h3>
            {!user.stack ? (
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h4 className="text-sm font-bold text-slate-900">Программа обучения пока не назначена</h4>
                <p className="text-xs leading-relaxed text-slate-500">
                  Эксперт или администратор назначит программу. Пока можно посмотреть матрицу компетенций.
                </p>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{program?.title}</h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Пройдено {completedTasks} из {totalTasks} практических заданий
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('program')}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      Открыть программу
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('tasks')}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Мои задания
                    </button>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-900 transition-all"
                    style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Матрица компетенций</h3>
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="grid grid-cols-3 gap-4 text-xs text-slate-900">
                <div><strong className="block text-xl">{confirmedCount}</strong><span className="text-slate-500">Подтверждено</span></div>
                <div><strong className="block text-xl">{inProgressCount}</strong><span className="text-slate-500">В процессе</span></div>
                <div><strong className="block text-xl">{notStartedCount}</strong><span className="text-slate-500">Не оценено</span></div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('matrix')}
                className="inline-flex text-xs font-bold text-slate-900 hover:underline"
              >
                Открыть матрицу
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
