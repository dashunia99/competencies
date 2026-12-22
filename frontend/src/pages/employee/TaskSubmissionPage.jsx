import { useRef, useState } from 'react';
import { ArrowLeft, Check, FileArchive, FileText, Link2, Paperclip, Trash2 } from 'lucide-react';
import { GRADIENT_STYLE } from '../../constants/ui';

const ANSWER_TYPES = [
  { id: 'link', label: 'Ссылка на PR', Icon: Link2 },
  { id: 'file', label: 'Файл / архив', Icon: FileArchive },
  { id: 'text', label: 'Текстовый ответ', Icon: FileText },
];
const ACCEPTED_FILES = '.pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.zip';

function formatFileSize(file) {
  const size = file.size_bytes ?? file.size;
  if (!size) return '';
  return size >= 1024 * 1024
    ? `${(size / 1024 / 1024).toFixed(1)} МБ`
    : `${Math.max(1, Math.round(size / 1024))} КБ`;
}

function formatStartedAt(date) {
  if (!date) return '—';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return parsedDate.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export default function TaskSubmissionPage({
  task,
  answer,
  onAnswerChange,
  comment,
  onCommentChange,
  links,
  onLinkChange,
  onAddLink,
  onRemoveLink,
  files,
  onFilesChange,
  onFileRemove,
  isUploading,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}) {
  const [answerType, setAnswerType] = useState('link');
  const fileInputRef = useRef(null);
  const attemptNumber = (task.attemptsUsed || 0) + 1;
  const startedAt = formatStartedAt(task.startedAt);
  const timeLimit = task.planTime || '—';

  return (
    <div className="w-full max-w-[1040px] space-y-5">
      <header className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-5">
        <button type="button" onClick={onCancel} className="inline-flex items-center gap-2 text-xs text-[#6C7382] hover:text-[#191A1C]">
          <ArrowLeft className="h-4 w-4" />
          К карточке задания <span className="text-[#D1D5DB]">/</span> {task.number} {task.title}
        </button>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-[Manrope] text-[24px] font-bold text-[#191A1C]">Сдача задания на проверку</h1>
            <p className="mt-1 text-sm text-[#6C7382]">
              {task.number} {task.title} · Попытка {attemptNumber} из {task.maxAttempts}
            </p>
          </div>
          <span className="rounded-full border border-[#8CE8D8] bg-[#DDFBF6] px-3 py-1.5 text-xs text-[#008578]">В работе</span>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(270px,0.95fr)]">
        <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <div>
            <h2 className="text-[16px] font-semibold text-[#191A1C]">Ваше решение</h2>
            <p className="mt-1 text-sm text-[#6C7382]">
              Укажите ссылку, прикрепите файл или добавьте текстовый ответ.
            </p>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-[#191A1C]">Формат ответа</legend>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F4F5F8] p-1">
              {ANSWER_TYPES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={answerType === id}
                  onClick={() => setAnswerType(id)}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs transition-colors ${
                    answerType === id ? 'bg-[#191A1C] font-semibold text-white' : 'text-[#6C7382] hover:text-[#191A1C]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {answerType === 'link' && (
            <div className="space-y-2">
              <label htmlFor="submission-link-0" className="block text-sm font-medium text-[#191A1C]">
                Ссылка на Pull Request или репозиторий
              </label>
              {links.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    id={`submission-link-${index}`}
                    type="url"
                    value={link}
                    onChange={(event) => onLinkChange(index, event.target.value)}
                    placeholder="https://github.com/..."
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[#D1D5DB] px-3.5 text-sm outline-none focus:border-[#E60B7B]"
                  />
                  {links.length > 1 && (
                    <button type="button" onClick={() => onRemoveLink(index)} className="px-2 text-xs text-[#6C7382] hover:text-[#D8243F]">
                      Удалить
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={onAddLink} className="text-xs font-medium text-[#E60B7B] hover:underline">
                + Добавить ссылку
              </button>
              <p className="text-xs text-[#6C7382]">Убедитесь, что у проверяющего есть доступ к ссылке.</p>
            </div>
          )}

          {answerType === 'file' && (
            <div className="space-y-3">
              <span className="block text-sm font-medium text-[#191A1C]">Файл или архив с решением</span>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_FILES}
                multiple
                disabled={isUploading}
                onChange={onFilesChange}
                className="sr-only"
                aria-label="Выбрать файлы решения"
              />
              {files.length > 0 && (
                <ul className="space-y-2">
                  {files.map((file, index) => (
                    <li key={`${file.file_key || file.name}-${index}`} className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] px-3.5 py-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F5F8] text-[#191A1C]">
                        <FileArchive className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[#191A1C]">{file.original_name || file.name}</span>
                        <span className="block text-xs text-[#6C7382]">
                          {formatFileSize(file)}{file.file_key ? ' · Загружен' : ''}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onFileRemove(index)}
                        aria-label={`Удалить файл ${file.original_name || file.name}`}
                        className="p-2 text-[#6C7382] hover:text-[#D8243F]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[72px] w-full items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] text-sm font-medium text-[#191A1C] hover:bg-[#FAFAFB] disabled:opacity-60"
              >
                <Paperclip className="h-4 w-4" />
                {isUploading ? 'Загрузка файлов…' : files.length ? 'Добавить файл' : 'Прикрепить файл'}
              </button>
              <p className="text-xs text-[#6C7382]">PDF, DOCX, XLSX, PPTX, изображения и ZIP; до 50 МБ каждый.</p>
            </div>
          )}

          {answerType === 'text' && (
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#191A1C]">Текстовый ответ</span>
              <textarea
                rows={5}
                value={answer}
                onChange={(event) => onAnswerChange(event.target.value)}
                placeholder="Опишите выполненное задание..."
                className="w-full resize-y rounded-xl border border-[#D1D5DB] px-3.5 py-3 text-sm outline-none placeholder:text-[#9AA0AA] focus:border-[#E60B7B]"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#191A1C]">Комментарий для проверяющего</span>
            <textarea
              rows={3}
              value={comment}
              onChange={(event) => onCommentChange(event.target.value)}
              placeholder="Добавьте комментарий к решению..."
              className="w-full resize-y rounded-xl border border-[#D1D5DB] px-3.5 py-3 text-sm outline-none placeholder:text-[#9AA0AA] focus:border-[#E60B7B]"
            />
          </label>

          {error && <p role="alert" className="rounded-lg border border-[#FFB3BD] bg-[#FFF0F1] p-3 text-sm text-[#D8243F]">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
            <button type="button" onClick={onCancel} className="rounded-xl border border-[#D1D5DB] px-5 py-2.5 text-sm font-semibold text-[#191A1C] hover:bg-[#FAFAFB]">
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
              style={GRADIENT_STYLE}
            >
              {isSubmitting ? 'Отправляем…' : isUploading ? 'Загрузка файлов…' : 'Отправить на проверку'}
            </button>
          </div>
        </form>

        <aside className="space-y-5">
          <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#191A1C]">Детали попытки</h2>
            <dl className="space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6C7382]">Номер попытки</dt>
                <dd className="font-semibold text-[#191A1C]">{attemptNumber} из {task.maxAttempts}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6C7382]">Взято в работу</dt>
                <dd className="font-semibold text-[#191A1C]">{startedAt}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6C7382]">Плановое время</dt>
                <dd className="font-semibold text-[#191A1C]">{timeLimit}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6C7382]">Проверяющий</dt>
                <dd className="font-semibold text-[#191A1C]">—</dd>
              </div>
            </dl>
          </section>

          <section className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#191A1C]">Чек-лист перед отправкой</h2>
            {[
              'Добавьте решение в выбранном формате',
              'Убедитесь, что ссылка открывается проверяющему',
              'Проверьте комментарий и нажмите отправку',
            ].map((item) => (
              <p key={item} className="flex gap-2 text-xs leading-5 text-[#6C7382]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#168344]" />
                {item}
              </p>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
}
