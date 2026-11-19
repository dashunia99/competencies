import { useRef } from 'react';

const ACCEPTED_FILES = '.pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.zip';

export default function FileUploadField({ files, onChange, onRemove, isUploading, id = 'submission-files' }) {
  const inputRef = useRef(null);

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-900">Файлы</label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPTED_FILES}
        multiple
        disabled={isUploading}
        onChange={onChange}
        aria-describedby={`${id}-help`}
        className="sr-only"
      />
      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUploading ? 'Загрузка файлов…' : '＋ Прикрепить файл'}
      </button>
      <p id={`${id}-help`} className="mt-2 text-xs text-slate-500">
        PDF, DOCX, XLSX, PPTX, изображения и ZIP; до 50 МБ каждый.
      </p>
      {files.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {files.map((file, index) => (
            <li key={`${file.file_id || file.name}-${index}`} className="flex justify-between gap-3 text-sm text-slate-700">
              <span className="truncate">
                {file.original_name || file.name}{' '}
                <span className="text-slate-400">
                  ({((file.size_bytes ?? file.size) / 1024 / 1024).toFixed(2)} МБ)
                </span>
                {file.file_key && <span className="ml-2 text-emerald-700">Загружен в хранилище</span>}
              </span>
              <button type="button" onClick={() => onRemove(index)} className="shrink-0 text-slate-500">
                Удалить
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
