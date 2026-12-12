export default function UsersPage({
  users,
  error,
  loading,
  activeActionUserId,
  onCreateUser,
  onAssignProgram,
  onChangeStack,
  onToggleActive,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Реестр пользователей системы</h2>
          <p className="text-sm text-slate-500">Управление учетными записями, направлениями и доступом</p>
        </div>
        <button type="button" onClick={onCreateUser} className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Создать пользователя
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="text-sm text-slate-500">Загружаем пользователей…</p>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <th className="px-6 py-4">ФИО</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Роль</th>
              <th className="px-6 py-4">Текущий стек</th>
              <th className="px-6 py-4">Программа</th>
              <th className="px-6 py-4">Статус</th>
              <th className="px-6 py-4 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {users.map((user) => (
              <tr key={user.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-6 py-4 font-semibold text-slate-900">{user.fio}</td>
                <td className="px-6 py-4 text-slate-600">{user.email}</td>
                <td className="px-6 py-4">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{user.role}</span>
                </td>
                <td className="px-6 py-4">
                  {user.role !== 'Сотрудник' ? <span className="text-slate-300">—</span> : user.stack ? (
                    <span className="font-bold text-indigo-600">{user.stack}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Не назначен
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {user.role !== 'Сотрудник' ? '—' : (
                    <button
                      type="button"
                      onClick={() => onAssignProgram(user)}
                      className="rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      Назначить программу
                    </button>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                    user.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}>
                    {user.is_active ? 'Активен' : 'Заблокирован'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                    {user.role === 'Сотрудник' && (
                      <button
                        type="button"
                        onClick={() => onChangeStack(user)}
                        className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-bold text-white shadow-xs transition-colors hover:bg-indigo-700"
                      >
                        {user.stack ? 'Сменить стек' : 'Назначить стек'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleActive(user)}
                      disabled={activeActionUserId === user.id}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        user.is_active ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      }`}
                    >
                      {user.is_active ? 'Заблокировать' : 'Разблокировать'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && users.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-500">Пользователи не найдены.</p>
        )}
      </div>
    </div>
  );
}
