import { ArrowDownToLine, ArrowLeft, ArrowUpRight, FileText } from 'lucide-react';

const STATUS = {
  approved: ['Принято', 'border-[#9BEFC0] bg-[#E4FBEF] text-[#087A3D]'],
  returned: ['Возвращено', 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]'],
  pending: ['На проверке', 'border-[#FFD36A] bg-[#FFF7DE] text-[#A95C00]'],
  needs_help: ['Требуется помощь', 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]'],
  in_progress: ['В работе', 'border-[#8CE8D8] bg-[#DDFBF6] text-[#008578]'],
  not_started: ['Не начато', 'border-[#E5E7EB] bg-[#F4F5F8] text-[#6C7382]'],
};

const GRADIENT_STYLE = { background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' };

function formatMaterialType(material) {
  if (material.type) return material.type;
  if (!material.url) return 'Материал';
  return /github|gitlab|bitbucket/i.test(material.url) ? 'Репозиторий' : 'Ссылка';
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function getSubmissionLink(submission) {
  if (submission?.links?.length) return submission.links[0];
  return submission?.link?.split('\n').filter(Boolean)[0] || '';
}

function SubmissionLink({ submission }) {
  const link = getSubmissionLink(submission);
  if (!link) return null;

  return (
    <a href={link} target="_blank" rel="noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 break-all text-sm text-[#E60B7B] hover:underline">
      {link}
      <ArrowUpRight className="h-4 w-4 shrink-0" />
    </a>
  );
}

function ResultBreadcrumb({ task, onBack }) {
  return (
    <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs text-[#6C7382] hover:text-[#191A1C]">
      <ArrowLeft className="h-4 w-4" />
      К списку заданий
      <span className="text-[#D1D5DB]">/</span>
      <span className="max-w-[520px] truncate">{task.number} {task.title}</span>
    </button>
  );
}

function StatusBanner({ status, title, description, label }) {
  const appearance = {
    pending: 'border-[#FCD34D] bg-[#FEF3C7]',
    approved: 'border-[#86EFAC] bg-[#DCFCE7]',
    returned: 'border-[#FDA4AF] bg-[#FFE4E6]',
    needs_help: 'border-[#FDBA9A] bg-[#FCE0D0]',
  }[status];
  const pill = {
    pending: 'border-[#FCD34D] bg-white/70 text-[#A95C00]',
    approved: 'border-[#86EFAC] bg-white/70 text-[#168344]',
    returned: 'border-[#FDA4AF] bg-white/70 text-[#D8243F]',
    needs_help: 'border-[#FDA4AF] bg-white/70 text-[#D8243F]',
  }[status];

  return (
    <section className={`rounded-2xl border px-6 py-5 ${appearance}`}>
      <div className={`mb-3 inline-flex rounded-full border px-3 py-1 text-xs font-medium ${pill}`}>{label}</div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-[Manrope] text-[24px] font-bold leading-tight text-[#191A1C]">{title}</h1>
          <p className="mt-1.5 max-w-[760px] text-sm leading-5 text-[#6C7382]">{description}</p>
        </div>
      </div>
    </section>
  );
}

function PendingResult({ task, submission, onBack, onBackToProgram }) {
  return (
    <>
      <StatusBanner
        status="pending"
        label="На проверке"
        title="Решение отправлено на ревью эксперту"
        description="Эксперт проверит вашу работу в течение 1–2 рабочих дней. Пока идёт проверка, вы можете перейти к следующей теме программы."
      />
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <h2 className="text-[16px] font-semibold text-[#191A1C]">Отправленное решение</h2>
          <span className="text-xs text-[#6C7382]">
            Попытка {submission?.attemptNumber || task.attemptsUsed} из {task.maxAttempts} · {formatDate(submission?.date || task.modifiedAt)}
          </span>
        </div>
        <div className="space-y-4 pt-4">
          {getSubmissionLink(submission) && (
            <div>
              <p className="text-xs text-[#6C7382]">Ссылка на Pull Request</p>
              <SubmissionLink submission={submission} />
            </div>
          )}
          {submission?.files?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-[#6C7382]">Прикреплённые файлы</p>
              {submission.files.map((file, index) => (
                <p key={file.id || file.name || index} className="flex items-center gap-2 text-sm text-[#191A1C]">
                  <ArrowDownToLine className="h-4 w-4 text-[#6C7382]" /> {file.name}
                </p>
              ))}
            </div>
          )}
          <div>
            <p className="text-xs text-[#6C7382]">Ваш комментарий</p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#191A1C]">{submission?.comment || 'Комментарий не добавлен.'}</p>
          </div>
        </div>
      </section>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onBackToProgram} className="rounded-xl px-5 py-3 text-sm font-medium text-white" style={GRADIENT_STYLE}>
          Вернуться к программе
        </button>
        <button type="button" onClick={onBack} className="rounded-xl border border-[#D1D5DB] bg-white px-5 py-3 text-sm font-medium text-[#191A1C] hover:bg-[#F9F9FA]">
          К списку заданий
        </button>
      </div>
    </>
  );
}

function ReviewerHeading({ submission, task, metric }) {
  const reviewerName = submission?.reviewerName || task.reviewerName || 'Технический эксперт';
  const reviewerRole = submission?.reviewerRole || task.reviewerRole || 'Технический эксперт';
  const reviewedAt = submission?.reviewedAt || task.reviewedAt || submission?.date;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#191A1C] text-xs font-medium text-white">
          {reviewerName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#191A1C]">{reviewerName}</p>
          <p className="text-xs text-[#6C7382]">{reviewerRole}{reviewedAt ? ` · Проверено ${formatDate(reviewedAt)}` : ''}</p>
        </div>
      </div>
      <p className={`text-xs font-medium ${metric.tone}`}>{metric.text}</p>
    </div>
  );
}

function ApprovedResult({ task, submission, nextTask, onSelectTask }) {
  return (
    <>
      <StatusBanner
        status="approved"
        label="Принято"
        title="Задание принято"
        description="Отличная работа! Задание успешно проверено и зачтено."
      />
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <ReviewerHeading
          task={task}
          submission={submission}
          metric={{ text: `Факт: ${task.actualTime || '—'} / план ${task.planTime || '—'}`, tone: 'text-[#168344]' }}
        />
        {submission?.expertComment && (
          <p className="border-b border-[#E5E7EB] py-4 text-sm leading-6 text-[#191A1C]">{submission.expertComment}</p>
        )}
        <div className="space-y-2 py-4">
          <h2 className="text-sm font-semibold text-[#191A1C]">Зачтённое решение</h2>
          <SubmissionLink submission={submission} />
          {submission?.comment && <p className="text-xs leading-5 text-[#6C7382]">Комментарий: {submission.comment}</p>}
          {submission?.files?.map((file, index) => (
            <p key={file.id || file.name || index} className="text-sm text-[#191A1C]">{file.name}</p>
          ))}
        </div>
        {nextTask && (
          <button
            type="button"
            onClick={() => onSelectTask(nextTask)}
            className="rounded-xl px-5 py-3 text-sm font-medium text-white"
            style={GRADIENT_STYLE}
          >
            Следующее задание
          </button>
        )}
      </section>
    </>
  );
}

function ReturnedResult({ task, submission, onBeginSubmission }) {
  const remainingAttempts = Math.max(0, task.maxAttempts - task.attemptsUsed);
  return (
    <>
      <StatusBanner
        status="returned"
        label="Возвращено на доработку"
        title="Нужны правки по итогам код-ревью"
        description={`Использована ${task.attemptsUsed} из ${task.maxAttempts} попыток · У вас осталось ${remainingAttempts} ${remainingAttempts === 1 ? 'попытка' : 'попытки'} на пересдачу`}
      />
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <ReviewerHeading
          task={task}
          submission={submission}
          metric={{ text: `Попытка ${submission?.attemptNumber || task.attemptsUsed} · ${formatDate(submission?.date || task.modifiedAt)}`, tone: 'text-[#D8243F]' }}
        />
        {submission?.expertComment && <p className="py-4 text-sm leading-6 text-[#191A1C]">{submission.expertComment}</p>}
        <div className="space-y-2 border-t border-[#E5E7EB] pt-4">
          <h2 className="text-sm font-semibold text-[#191A1C]">История попыток</h2>
          <SubmissionLink submission={submission} />
          {submission?.comment && <p className="text-xs leading-5 text-[#6C7382]">Комментарий: {submission.comment}</p>}
        </div>
        {remainingAttempts > 0 && (
          <button
            type="button"
            onClick={onBeginSubmission}
            className="mt-6 rounded-xl px-5 py-3 text-sm font-medium text-white"
            style={GRADIENT_STYLE}
          >
            Отправить попытку {task.attemptsUsed + 1}
          </button>
        )}
      </section>
    </>
  );
}

function NeedsHelpResult({ task, submissions }) {
  const reviewerName = task.reviewerName || 'Технический эксперт';
  const reviewerEmail = task.reviewerEmail;

  return (
    <>
      <StatusBanner
        status="needs_help"
        label="Требуется помощь"
        title={`Лимит попыток исчерпан (${task.attemptsUsed} из ${task.maxAttempts})`}
        description="Автоматическая пересдача временно закрыта. Свяжитесь с техническим экспертом для разбора решения и запроса дополнительной попытки."
      />
      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#191A1C] text-xs font-medium text-white">
              {reviewerName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#191A1C]">{reviewerName}</p>
              <p className="text-xs text-[#6C7382]">
                Ваш технический эксперт{reviewerEmail ? ` · ${reviewerEmail}` : ''}
              </p>
            </div>
          </div>
          {reviewerEmail ? (
            <a href={`mailto:${reviewerEmail}`} className="rounded-xl px-5 py-3 text-sm font-medium text-white" style={GRADIENT_STYLE}>
              Написать эксперту
            </a>
          ) : (
            <button type="button" disabled title="Контакт эксперта пока не указан" className="rounded-xl px-5 py-3 text-sm font-medium text-white opacity-60" style={GRADIENT_STYLE}>
              Написать эксперту
            </button>
          )}
        </div>
        <div className="border-t border-[#E5E7EB]">
          {submissions.map((attempt, index) => (
            <article key={attempt.id || index} className={`px-5 py-4 ${index > 0 ? 'border-t border-[#E5E7EB]' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-[#191A1C]">Попытка {attempt.attemptNumber || index + 1} из {task.maxAttempts}</h2>
                <time className="text-xs text-[#6C7382]">{formatDate(attempt.date)}</time>
              </div>
              {attempt.expertComment && <p className="mt-2 text-xs leading-5 text-[#6C7382]">Замечание эксперта: {attempt.expertComment}</p>}
              <SubmissionLink submission={attempt} />
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default function TaskDetailPage({
  task,
  relatedTasks = [],
  onBack,
  onBackToProgram,
  onSelectTask,
  onStart,
  onBeginSubmission,
}) {
  const status = task.status === 'returned' && task.attemptsUsed >= task.maxAttempts
    ? 'needs_help'
    : task.status;
  const [statusLabel, statusStyle] = STATUS[status] || STATUS.not_started;
  const canSubmit = ['in_progress', 'returned'].includes(task.status)
    && task.attemptsUsed < task.maxAttempts;
  const attempts = `${task.attemptsUsed ?? 0} из ${task.maxAttempts ?? '—'}`;
  const topicNumber = task.number?.split('.')[0];
  const topicTasks = relatedTasks.filter((relatedTask) => relatedTask.number?.split('.')[0] === topicNumber);
  const navigationTasks = topicTasks.length ? topicTasks : [task];
  const normalizeTitle = (value = '') => value.replace(/^Практика:\s*/i, '').replace(/[.\s]+$/, '').toLocaleLowerCase('ru-RU');
  const repeatsTitle = normalizeTitle(task.competency) === normalizeTitle(task.title);
  const defaultRules = 'Прикрепите файл или добавьте ссылку на результат.';
  const materialTitle = (material) => {
    const title = material.title || material.name || 'Учебный материал';
    const prefix = 'Руководство: ';
    return title.startsWith(prefix)
      && normalizeTitle(task.competency).startsWith(normalizeTitle(title.slice(prefix.length)))
      ? 'Руководство по теме задания'
      : title;
  };
  const taskRequirements = (task.taskCondition || task.description || task.title)
    .split(/\r?\n/)
    .map((requirement) => requirement.trim())
    .filter(Boolean);
  const submissions = task.submissions || [];
  const latestSubmission = submissions[0];
  const nextTaskIndex = relatedTasks.findIndex((relatedTask) => relatedTask.id === task.id) + 1;
  const nextTask = nextTaskIndex > 0 ? relatedTasks[nextTaskIndex] : null;

  if (['pending', 'approved', 'returned', 'needs_help'].includes(status)) {
    return (
      <div className="mx-auto w-full max-w-[856px] space-y-5">
        <ResultBreadcrumb task={task} onBack={onBack} />
        {status === 'pending' && (
          <PendingResult task={task} submission={latestSubmission} onBack={onBack} onBackToProgram={onBackToProgram} />
        )}
        {status === 'approved' && (
          <ApprovedResult task={task} submission={latestSubmission} nextTask={nextTask} onSelectTask={onSelectTask} />
        )}
        {status === 'returned' && (
          <ReturnedResult task={task} submission={latestSubmission} onBeginSubmission={onBeginSubmission} />
        )}
        {status === 'needs_help' && <NeedsHelpResult task={task} submissions={submissions} />}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBackToProgram}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#191A1C] hover:bg-[#F9F9FA]"
      >
        <ArrowLeft className="h-4 w-4" />
        К программе обучения
      </button>

      <div className="grid items-start gap-5 lg:grid-cols-[318px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="border-b border-[#E5E7EB] pb-4 text-sm font-semibold text-[#191A1C]">
              Задания программы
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

        <section className="min-w-0 space-y-4">
          <header className="flex min-h-[72px] flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4">
            <div className="min-w-0 flex-1 space-y-2">
              <h1 className="break-words font-[Manrope] text-[24px] font-bold text-[#191A1C]" title={`${task.number} ${task.title}`}>
                {task.number} {task.title}
              </h1>
              {!repeatsTitle && task.competency && <span className="block break-words text-xs text-[#6C7382]" title={task.competency}>
                {task.competency}
              </span>}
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
                    <span className="min-w-0 break-words" title={material.title || material.name}>{materialTitle(material)}</span>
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
            <p className="break-words text-sm leading-6 text-[#6C7382]">{taskRequirements[0]}</p>
            {taskRequirements.length > 1 && <ul className="space-y-2 text-sm leading-6 text-[#6C7382]">
              {taskRequirements.slice(1).map((requirement, index) => (
                <li key={`${index}-${requirement}`} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E60B7B]" />
                  <span className="min-w-0 break-words">{requirement}</span>
                </li>
              ))}
            </ul>}
            {task.rules && task.rules.trim() !== defaultRules && (
              <p className="border-t border-[#E5E7EB] pt-3 text-xs leading-5 text-[#6C7382]">{task.rules}</p>
            )}
            <div className="flex justify-end border-t border-[#E5E7EB] pt-4">
              {task.status === 'not_started' && (
                <button
                  type="button"
                  onClick={() => onStart(task.id)}
                  className="rounded-lg px-5 py-2.5 text-xs font-semibold text-white"
                  style={GRADIENT_STYLE}
                >
                  Начать задание
                </button>
              )}
              {canSubmit && (
                <button
                  type="button"
                  onClick={onBeginSubmission}
                  className="rounded-lg px-5 py-2.5 text-xs font-semibold text-white"
                  style={GRADIENT_STYLE}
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
