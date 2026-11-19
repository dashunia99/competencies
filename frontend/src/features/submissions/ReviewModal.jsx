export default function ReviewModal({
  task,
  verdict,
  comment,
  fileError,
  onVerdictChange,
  onCommentChange,
  onOpenFile,
  onClose,
  onSubmit,
  isSaving,
}) {
  if (!task) return null;
  const submission = task.submissions?.[0];
  const links = submission?.links?.length ? submission.links : submission?.link ? [submission.link] : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-800">Проверка решения экспертом</h2>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
        <div className="space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
          <div><span className="font-semibold">Сотрудник:</span> {submission?.authorFio}</div>
          <div><span className="font-semibold">Задание:</span> {task.title}</div>
          {links.map((link, index) => (
            <div key={link}>
              <span className="font-semibold">Ссылка {index + 1}:</span>{' '}
              <a href={link} target="_blank" rel="noreferrer" className="font-mono text-indigo-600 underline">{link}</a>
            </div>
          ))}
          {submission?.files?.map((file) => (
            <div key={file.id || file.name} className="flex items-center justify-between gap-3">
              <span><span className="font-semibold">Файл:</span> {file.name}</span>
              {file.id && (
                <button type="button" onClick={() => onOpenFile(file)} className="shrink-0 text-indigo-600 underline">
                  Открыть
                </button>
              )}
            </div>
          ))}
          {fileError && <p role="alert" className="text-rose-700">{fileError}</p>}
          {submission?.comment && <div className="mt-1 italic text-slate-500">«{submission.comment}»</div>}
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase text-slate-700">Вердикт проверки *</legend>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onVerdictChange('approved')}
                className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                  verdict === 'approved' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                ✓ Принять (Approved)
              </button>
              <button
                type="button"
                onClick={() => onVerdictChange('returned')}
                className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                  verdict === 'returned' ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                ✕ На доработку (Returned)
              </button>
            </div>
          </fieldset>
          <div>
            <label htmlFor="review-comment" className="mb-1 block text-xs font-semibold uppercase text-slate-700">
              Замечания эксперта к коду *
            </label>
            <textarea
              id="review-comment"
              rows="3"
              required
              placeholder="Ваш комментарий к решению..."
              value={comment}
              onChange={(event) => onCommentChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-xs text-slate-600">
              Отмена
            </button>
            <button type="submit" disabled={isSaving} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
              {isSaving ? 'Сохраняем…' : 'Выставить вердикт'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
