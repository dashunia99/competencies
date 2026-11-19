const STATUS = {
  approved: ['Принято', 'bg-[#e7f7ed] text-[#1e8346]'],
  returned: ['Возвращено', 'bg-[#fdebee] text-[#cf2a45]'],
  pending: ['На проверке', 'bg-[#fef4e5] text-[#b47113]'],
  needs_help: ['Требуется помощь', 'bg-[#fdebee] text-[#cf2a45]'],
  in_progress: ['В работе', 'bg-[#e8f0fe] text-[#1a73e8]'],
  not_started: ['Не начато', 'bg-[#f0f2f5] text-slate-600'],
};

export default function TaskDetailPage({ task, returnTab, onBack, onStart, onBeginSubmission }) {
  const [statusLabel, statusStyle] = STATUS[task.status] || STATUS.not_started;

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-slate-900">
        <span>{returnTab === 'program' ? '← К программе' : '← К заданиям'}</span>
      </button>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">{task.number} {task.title}</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}>{statusLabel}</span>
      </div>
      <p className="text-xs text-slate-500">Компетенция: {task.competency} · Плановое время: {task.planTime}</p>
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <h3 className="mb-1.5 text-sm font-bold text-slate-900">Описание</h3>
          <p className="text-xs leading-relaxed text-slate-600">{task.description}</p>
        </div>
        <div>
          <h3 className="mb-1.5 text-sm font-bold text-slate-900">Практическое задание</h3>
          <p className="text-xs leading-relaxed text-slate-600">{task.taskCondition}</p>
        </div>
        <div>
          <h3 className="mb-1.5 text-sm font-bold text-slate-900">Правила</h3>
          <p className="text-xs leading-relaxed text-slate-600">{task.rules}</p>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Ресурсы</h3>
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          {task.materials?.map((material) => (
            <div key={material.url}>
              <a href={material.url} target="_blank" rel="noreferrer" className="flex items-center space-x-1.5 text-xs font-semibold text-slate-800 hover:text-indigo-600">
                <span className="text-indigo-600">↗</span><span>{material.title}</span>
              </a>
            </div>
          ))}
        </div>
      </section>
      {task.submissions?.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">История проверки экспертом:</h3>
          {task.submissions.map((submission, index) => (
            <div
              key={submission.id || index}
              className={`rounded-xl border p-4 text-xs ${
                submission.verdict === 'approved' ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900' :
                submission.verdict === 'returned' ? 'border-rose-200 bg-rose-50/70 text-rose-900' :
                'border-amber-200 bg-amber-50/70 text-amber-900'
              }`}
            >
              <div className="mb-1 flex justify-between font-bold">
                <span>Попытка № {submission.attemptNumber} ({submission.date})</span>
                <span>
                  {submission.verdict === 'approved' && '✓ Зачтено'}
                  {submission.verdict === 'returned' && '✕ Возвращено на доработку'}
                  {submission.verdict === 'pending' && '⏳ Ожидает вердикта'}
                </span>
              </div>
              {(submission.links?.length ? submission.links : submission.link ? [submission.link] : []).map((link, linkIndex) => (
                <div key={link}>
                  <strong>{linkIndex === 0 ? 'Ссылка:' : 'Ссылка 2:'}</strong>{' '}
                  <a href={link} target="_blank" rel="noreferrer" className="underline">{link}</a>
                </div>
              ))}
              {submission.files?.map((file) => <div key={file.id || file.name}><strong>Файл:</strong> {file.name}</div>)}
              {submission.comment && <div className="mt-1"><strong>Комментарий сотрудника:</strong> {submission.comment}</div>}
              {submission.expertComment && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2 text-slate-800">
                  <strong>Замечания эксперта:</strong> {submission.expertComment}
                </div>
              )}
            </div>
          ))}
        </section>
      )}
      <div className="space-y-3">
        {task.status === 'not_started' && (
          <button type="button" onClick={() => onStart(task.id)} className="rounded-lg bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800">
            Начать задание
          </button>
        )}
        {['in_progress', 'returned'].includes(task.status) && task.attemptsUsed < task.maxAttempts && (
          <button type="button" onClick={onBeginSubmission} className="rounded-lg bg-indigo-600 px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700">
            {task.attemptsUsed === 0 ? 'Сдать задание' : 'Пересдать задание (Попытка 2)'}
          </button>
        )}
        {task.status === 'pending' && (
          <div className="inline-block rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
            ⏳ Задание отправлено на проверку техническому эксперту
          </div>
        )}
        {task.status === 'approved' && (
          <div className="inline-block rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            ✓ Задание успешно принято экспертом
          </div>
        )}
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500">
          После нажатия статус меняется на «В работе», фиксируется время начала, а кнопка становится «Сдать задание».
        </p>
      </div>
    </div>
  );
}
