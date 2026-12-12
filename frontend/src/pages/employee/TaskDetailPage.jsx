import { ArrowDownToLine, ArrowLeft, ArrowUpRight, FileText } from 'lucide-react';

const STATUS = {
  approved: ['Принято', 'border-[#9BEFC0] bg-[#E4FBEF] text-[#087A3D]'],
  returned: ['Возвращено', 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]'],
  pending: ['На проверке', 'border-[#FFD36A] bg-[#FFF7DE] text-[#A95C00]'],
  needs_help: ['Требуется помощь', 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]'],
  in_progress: ['В работе', 'border-[#8CE8D8] bg-[#DDFBF6] text-[#008578]'],
  not_started: ['Не начато', 'border-[#E5E7EB] bg-[#F4F5F8] text-[#6C7382]'],
};

function formatMaterialType(material) {
  if (material.type) return material.type;
  if (!material.url) return 'Материал';
  return /github|gitlab|bitbucket/i.test(material.url) ? 'Репозиторий' : 'Ссылка';
}

export default function TaskDetailPage({
  task,
  relatedTasks = [],
  onBack,
  onSelectTask,
  onStart,
  onBeginSubmission,
}) {
  const [statusLabel, statusStyle] = STATUS[task.status] || STATUS.not_started;
  const canSubmit = ['in_progress', 'returned'].includes(task.status)
    && task.attemptsUsed < task.maxAttempts;
  const attempts = `${task.attemptsUsed ?? 0} из ${task.maxAttempts ?? '—'}`;
  const topicNumber = task.number?.split('.')[0];
  const topicTasks = relatedTasks.filter((relatedTask) => relatedTask.number?.split('.')[0] === topicNumber);
  const navigationTasks = topicTasks.length ? topicTasks : [task];
  const taskRequirements = (task.taskCondition || task.description || task.title)
    .split(/\r?\n/)
    .map((requirement) => requirement.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#191A1C] hover:bg-[#F9F9FA]"
      >
        <ArrowLeft className="h-4 w-4" />
        К программе обучения
      </button>

      <div className="grid items-start gap-5 lg:grid-cols-[318px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="truncate border-b border-[#E5E7EB] pb-4 text-sm font-semibold text-[#191A1C]" title={task.competency}>
              {task.competency || 'Программа обучения'}
            </h2>
            <div className="mt-3 max-h-[132px] space-y-1.5 overflow-y-auto">
              {navigationTasks.map((relatedTask) => {
                const isCurrent = relatedTask.id === task.id;
                return (
                  <button
                    key={relatedTask.id}
                    type="button"
                    onClick={() => onSelectTask?.(relatedTask)}
                    aria-current={isCurrent ? 'page' : undefined}
                    title={`${relatedTask.number} ${relatedTask.title}`}
                    className={`flex h-[36px] w-full items-center overflow-hidden rounded-lg px-3.5 text-left text-xs transition-colors ${
                      isCurrent
                        ? 'bg-[#191A1C] font-semibold text-white'
                        : 'border border-[#E5E7EB] text-[#6C7382] hover:bg-[#F9F9FA]'
                    }`}
                  >
                    <span className="mr-2 shrink-0">{relatedTask.number}</span>
                    <span className="truncate">{relatedTask.title}</span>
                  </button>
                );
              })}
              {relatedTasks.length === 0 && (
                <div className="flex h-[36px] items-center overflow-hidden rounded-lg bg-[#191A1C] px-3.5 text-xs font-semibold text-white">
                  {task.number} {task.title}
                </div>
              )}
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#191A1C]">Параметры сдачи</h2>
            <dl className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#6C7382]">Плановое время</dt>
                <dd className="font-semibold text-[#191A1C]">{task.planTime || '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#6C7382]">Лимит попыток</dt>
                <dd className="font-semibold text-[#191A1C]">{attempts}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#6C7382]">Формат</dt>
                <dd className="text-right font-semibold text-[#191A1C]">Ссылка на PR / файл</dd>
              </div>
            </dl>
          </section>
        </aside>

        <section className="space-y-4">
          <header className="flex min-h-[72px] items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <h1 className="truncate font-[Manrope] text-[24px] font-bold text-[#191A1C]" title={`${task.number} ${task.title}`}>
                {task.number} {task.title}
              </h1>
              <span className="max-w-[155px] shrink-0 truncate text-xs text-[#6C7382]" title={task.competency}>
                {task.competency}
              </span>
            </div>
            <span className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs ${statusStyle}`}>{statusLabel}</span>
          </header>

          <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center gap-2">
              <FileText className="h-[18px] w-[18px] text-[#E60B7B]" />
              <h2 className="text-sm font-semibold text-[#191A1C]">1. Учебные материалы и ресурсы</h2>
            </div>
            {task.description && task.description !== task.taskCondition && (
              <p className="text-sm leading-6 text-[#6C7382]">{task.description}</p>
            )}
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
              {task.materials?.length ? task.materials.map((material, index) => (
                <a
                  key={material.url || `${material.title}-${index}`}
                  href={material.url || undefined}
                  target={material.url ? '_blank' : undefined}
                  rel={material.url ? 'noreferrer' : undefined}
                  className={`flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 text-sm ${
                    index > 0 ? 'border-t border-[#E5E7EB]' : ''
                  } ${material.url ? 'hover:bg-[#FAFAFB]' : ''}`}
                >
                  <span className="flex min-w-0 items-center gap-2 text-[#191A1C]">
                    <ArrowDownToLine className="h-4 w-4 shrink-0 text-[#6C7382]" />
                    <span className="truncate">{material.title || material.name || 'Учебный материал'}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-[#6C7382]">
                    {formatMaterialType(material)}
                    {material.url && <ArrowUpRight className="h-3.5 w-3.5" />}
                  </span>
                </a>
              )) : (
                <p className="px-4 py-3 text-sm text-[#6C7382]">Учебные материалы не добавлены.</p>
              )}
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#191A1C]">2. Практическое задание</h2>
            <ul className="space-y-2 text-sm leading-6 text-[#6C7382]">
              {taskRequirements.map((requirement, index) => (
                <li key={`${index}-${requirement}`} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E60B7B]" />
                  <span>{requirement}</span>
                </li>
              ))}
            </ul>
            {task.rules && (
              <p className="border-t border-[#E5E7EB] pt-3 text-xs leading-5 text-[#6C7382]">{task.rules}</p>
            )}
            <div className="flex justify-end border-t border-[#E5E7EB] pt-4">
              {task.status === 'not_started' && (
                <button
                  type="button"
                  onClick={() => onStart(task.id)}
                  className="rounded-lg px-5 py-2.5 text-xs font-semibold text-white"
                  style={{ background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' }}
                >
                  Начать задание
                </button>
              )}
              {canSubmit && (
                <button
                  type="button"
                  onClick={onBeginSubmission}
                  className="rounded-lg px-5 py-2.5 text-xs font-semibold text-white"
                  style={{ background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' }}
                >
                  {task.attemptsUsed === 0 ? 'Сдать задание' : 'Пересдать задание'}
                </button>
              )}
              {task.status === 'pending' && <p className="text-xs text-[#6C7382]">Задание отправлено на проверку.</p>}
              {task.status === 'approved' && <p className="text-xs font-medium text-[#087A3D]">Задание принято экспертом.</p>}
              {['in_progress', 'returned'].includes(task.status) && !canSubmit && (
                <p className="text-xs text-[#6C7382]">Лимит попыток исчерпан.</p>
              )}
            </div>
          </section>

          {task.submissions?.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#191A1C]">История попыток</h2>
              {task.submissions.map((submission, index) => (
                <article key={submission.id || index} className="rounded-xl border border-[#E5E7EB] p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#191A1C]">
                    <span>Попытка № {submission.attemptNumber} · {submission.date}</span>
                    <span className="text-[#6C7382]">{STATUS[submission.verdict]?.[0] || 'На проверке'}</span>
                  </div>
                  {(submission.links?.length ? submission.links : submission.link ? [submission.link] : []).map((link) => (
                    <a key={link} href={link} target="_blank" rel="noreferrer" className="mt-2 block break-all text-[#6C7382] underline">
                      {link}
                    </a>
                  ))}
                  {submission.comment && <p className="mt-2 whitespace-pre-wrap text-[#6C7382]">{submission.comment}</p>}
                  {submission.expertComment && <p className="mt-2 text-[#6C7382]">Комментарий эксперта: {submission.expertComment}</p>}
                </article>
              ))}
            </section>
          )}
        </section>
      </div>
    </div>
  );
}
