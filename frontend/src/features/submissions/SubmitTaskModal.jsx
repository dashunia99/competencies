import FileUploadField from './FileUploadField';

export default function SubmitTaskModal({
  task,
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
  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <label htmlFor="submission-comment" className="mb-2 block text-sm font-medium text-slate-900">Ответ текстом</label>
        <textarea
          id="submission-comment"
          rows="3"
          placeholder="Ваш комментарий к решению..."
          value={comment}
          onChange={(event) => onCommentChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-900">Ссылки на результат</label>
          <button type="button" onClick={onAddLink} className="text-sm font-medium text-indigo-700">
            + Добавить ссылку
          </button>
        </div>
        {links.map((link, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="url"
              aria-label={`Ссылка на результат ${index + 1}`}
              placeholder="https://..."
              value={link}
              onChange={(event) => onLinkChange(index, event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />
            {links.length > 1 && (
              <button type="button" onClick={() => onRemoveLink(index)} className="px-3 text-slate-500">
                Удалить
              </button>
            )}
          </div>
        ))}
      </div>
      <FileUploadField files={files} onChange={onFilesChange} onRemove={onFileRemove} isUploading={isUploading} />
      <div className="text-sm font-semibold text-rose-700">
        Осталось сдач: {Math.max(0, task.maxAttempts - task.attemptsUsed)} из {task.maxAttempts}
      </div>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? 'Отправляем…' : isUploading ? 'Загрузка файлов…' : 'Отправить на проверку'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-800">
          Отмена
        </button>
      </div>
      <p className="text-xs text-slate-500">Пустая форма не отправляется: добавьте текст, ссылку или файл.</p>
    </form>
  );
}
