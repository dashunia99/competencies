const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'in_progress', label: 'В работе' },
  { id: 'pending', label: 'На проверке' },
  { id: 'returned', label: 'Возвращено' },
  { id: 'needs_help', label: 'Требуется помощь' },
  { id: 'approved', label: 'Принято' },
];

const STATUS_LABELS = {
  approved: ['Принято', 'bg-[#e7f7ed] text-[#1e8346]'],
  pending: ['На проверке', 'bg-[#fef4e5] text-[#b47113]'],
  returned: ['Возвращено', 'bg-[#fdebee] text-[#cf2a45]'],
  needs_help: ['Требуется помощь', 'bg-[#fdebee] text-[#cf2a45]'],
  in_progress: ['В работе', 'bg-[#e8f0fe] text-[#1a73e8]'],
  not_started: ['Не начато', 'bg-slate-100 text-slate-600'],
};

function TaskStatus({ status }) {
  const [label, style] = STATUS_LABELS[status] || STATUS_LABELS.not_started;
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>{label}</span>;
}

export default function TasksListPage({
  stack,
  filter,
  onFilterChange,
  counts,
  tasks,
  formatTaskTime,
  getTaskActualMinutes,
  formatModifiedDate,
  onOpenTask,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Мои задания</h2>
          <p className="text-sm text-slate-500">Задания из программы обучения направления {stack}</p>
        </div>
        <div className="flex rounded-lg bg-slate-200/60 p-1 text-xs font-medium">
          {FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                filter === tab.id ? 'bg-white font-bold text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          { label: 'Нужно сделать', count: counts.todo },
          { label: 'Возвращено', count: counts.returned },
          { label: 'Требуется помощь', count: counts.needsHelp },
          { label: 'На проверке', count: counts.pending },
          { label: 'Принято', count: counts.approved },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <strong className="block text-xl text-slate-900">{item.count}</strong>
            <span className="text-xs text-slate-500">{item.label}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">Сначала задания, где нужно действие</p>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-[1050px] w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <th className="px-6 py-4">Номер</th>
              <th className="px-6 py-4">Задание</th>
              <th className="px-6 py-4">Тема</th>
              <th className="px-6 py-4">Статус</th>
              <th className="px-6 py-4">Попытки</th>
              <th className="px-6 py-4">Факт / план</th>
              <th className="px-6 py-4">Изменено</th>
              <th className="px-6 py-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => (
              <tr key={task.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-6 py-4 font-mono text-xs text-slate-500">{task.number}</td>
                <td className="px-6 py-4 font-semibold text-slate-900">{task.title}</td>
                <td className="px-6 py-4 text-slate-700">{task.competency}</td>
                <td className="px-6 py-4"><TaskStatus status={task.status} /></td>
                <td className="px-6 py-4">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {task.attemptsUsed} из {task.maxAttempts}
                  </span>
                </td>
                <td className="w-32 whitespace-nowrap px-6 py-4 text-xs">
                  {formatTaskTime(getTaskActualMinutes(task))} / {task.planTime || '—'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-xs">
                  {formatModifiedDate(task.modifiedAt, task.submissions?.[0]?.date)}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onOpenTask(task)}
                    className="rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-200"
                  >
                    Открыть
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tasks.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-500">По выбранному фильтру заданий нет.</p>
        )}
      </div>
    </div>
  );
}
