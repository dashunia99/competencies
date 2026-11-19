export default function ChangeStackModal({
  user,
  stackOptions,
  selectedStackId,
  error,
  isSaving,
  onStackChange,
  onSubmit,
  onClose,
}) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              {user.stack ? 'Смена стека' : 'Назначение стека сотруднику'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Сотрудник: {user.fio}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <div>
            <label htmlFor="user-stack" className="mb-1 block text-xs font-semibold uppercase text-slate-700">
              Выберите технологическое направление:
            </label>
            <select
              id="user-stack"
              value={selectedStackId}
              onChange={(event) => onStackChange(Number(event.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium outline-none"
            >
              {stackOptions.map((stack) => <option key={stack.id} value={stack.id}>{stack.name}</option>)}
            </select>
            {stackOptions.length === 0 && <p className="mt-2 text-sm text-rose-700">В базе данных нет доступных направлений.</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-xs text-slate-600">
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSaving || stackOptions.length === 0}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {isSaving ? 'Сохраняем…' : 'Сохранить направление'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
