const FILTER_CARDS = [
  { id: 'todo', key: 'todo', label: 'Нужно сделать', countStyle: 'text-[#191A1C]' },
  { id: 'returned', key: 'returned', label: 'Возвращено', countStyle: 'text-[#D8243F]' },
  { id: 'needs_help', key: 'needsHelp', label: 'Требуется помощь', countStyle: 'text-[#D8243F]' },
  { id: 'pending', key: 'pending', label: 'На проверке', countStyle: 'text-[#B45A00]' },
  { id: 'approved', key: 'approved', label: 'Принято', countStyle: 'text-[#168344]' },
];

const STATUS_STYLES = {
  approved: 'border-[#9BEFC0] bg-[#E4FBEF] text-[#087A3D]',
  pending: 'border-[#FFD36A] bg-[#FFF7DE] text-[#A95C00]',
  returned: 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]',
  needs_help: 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]',
  in_progress: 'border-[#8CE8D8] bg-[#DDFBF6] text-[#008578]',
  not_started: 'border-[#E5E7EB] bg-[#F4F5F8] text-[#6C7382]',
};

const STATUS_LABELS = {
  approved: 'Принято',
  pending: 'На проверке',
  returned: 'Возвращено',
  needs_help: 'Требуется помощь',
  in_progress: 'В работе',
  not_started: 'Не начато',
};

function TaskStatus({ status }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs ${STATUS_STYLES[status] || STATUS_STYLES.not_started}`}>
      {STATUS_LABELS[status] || STATUS_LABELS.not_started}
    </span>
  );
}

export default function TasksListPage({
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
    <div className="space-y-5">
      <h1 className="font-[Manrope] text-[24px] font-bold text-[#191A1C]">Мои задания</h1>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {FILTER_CARDS.map((card) => {
          const isActive = filter === card.id || (card.id === 'todo' && filter === 'all');
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onFilterChange(card.id)}
              aria-pressed={isActive}
              className={`min-h-[84px] rounded-2xl border bg-white px-5 py-3 text-left transition-colors ${
                isActive ? 'border-2 border-[#191A1C]' : 'border-[#E5E7EB] hover:border-[#D1D5DB]'
              }`}
            >
              <span className={`block text-[20px] font-semibold ${card.countStyle}`}>{counts[card.key] ?? 0}</span>
              <span className={`mt-1 block text-xs ${isActive ? 'text-[#191A1C]' : 'text-[#6C7382]'}`}>{card.label}</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] border-separate border-spacing-x-0 border-spacing-y-2 text-left">
          <thead>
            <tr className="text-xs font-medium text-[#6C7382]">
              {['Номер', 'Задание', 'Тема', 'Статус', 'Попытки', 'Факт / план', 'Изменено', ''].map((title, index) => (
                <th
                  key={title || 'action'}
                  className={`border-y border-[#E5E7EB] bg-white px-4 py-3 ${
                    index === 0 ? 'rounded-l-xl border-l' : ''
                  } ${index === 7 ? 'rounded-r-xl border-r text-right' : ''}`}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const isActive = task.status === 'in_progress';
              const attempts = task.attemptsUsed > 0
                ? `${task.attemptsUsed} из ${task.maxAttempts}`
                : '—';
              return (
                <tr key={task.id} className="text-xs text-[#191A1C]">
                  <td className={`whitespace-nowrap rounded-l-xl border-y bg-white px-4 py-3.5 ${isActive ? 'border-y-2 border-l-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    {task.number}
                  </td>
                  <td className={`min-w-[220px] border-y bg-white px-4 py-3.5 font-semibold ${isActive ? 'border-y-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    {task.title}
                  </td>
                  <td className={`min-w-[155px] border-y bg-white px-4 py-3.5 text-[#6C7382] ${isActive ? 'border-y-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    {task.competency}
                  </td>
                  <td className={`border-y bg-white px-4 py-3.5 ${isActive ? 'border-y-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    <TaskStatus status={task.status} />
                  </td>
                  <td className={`whitespace-nowrap border-y bg-white px-4 py-3.5 ${isActive ? 'border-y-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    {attempts}
                  </td>
                  <td className={`whitespace-nowrap border-y bg-white px-4 py-3.5 text-[#6C7382] ${isActive ? 'border-y-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    {formatTaskTime(getTaskActualMinutes(task))} / {task.planTime || '—'}
                  </td>
                  <td className={`whitespace-nowrap border-y bg-white px-4 py-3.5 text-[#6C7382] ${isActive ? 'border-y-2 border-[#191A1C]' : 'border-[#E5E7EB]'}`}>
                    {formatModifiedDate(task.modifiedAt, task.submissions?.[0]?.date)}
                  </td>
                  <td className={`rounded-r-xl border-y bg-white px-4 py-3.5 text-right ${isActive ? 'border-y-2 border-r-2 border-[#191A1C]' : 'border-r border-[#E5E7EB]'}`}>
                    <button
                      type="button"
                      onClick={() => onOpenTask(task)}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'border border-[#D1D5DB] bg-white text-[#191A1C] hover:bg-[#F9F9FA]'
                      }`}
                      style={isActive ? { background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' } : undefined}
                    >
                      Открыть
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {tasks.length === 0 && (
          <p className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#6C7382]">
            По выбранному статусу заданий нет.
          </p>
        )}
      </div>
    </div>
  );
}
