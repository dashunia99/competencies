export default function ReviewQueuePage({ reviews, files, filesError, reviewsError, onReview, onOpenFile }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Очередь ревью практических работ</h2>
        <p className="text-sm text-slate-500">Работы сотрудников, ожидающие проверки</p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {reviewsError && <p role="alert" className="border-b border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{reviewsError}</p>}
        {reviews.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <th className="px-6 py-4">Сотрудник</th>
                  <th className="px-6 py-4">Стек</th>
                  <th className="px-6 py-4">Задание</th>
                  <th className="px-6 py-4">Попытка</th>
                  <th className="px-6 py-4">Ссылка на PR</th>
                  <th className="px-6 py-4 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reviews.map((task) => {
                  const submission = task.submissions?.[0];
                  const link = submission?.links?.[0] || submission?.link;
                  return (
                    <tr key={task.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-semibold text-slate-900">{submission?.authorFio || 'Иванов Иван'}</td>
                      <td className="px-6 py-4 text-xs font-bold text-indigo-600">{task.stack}</td>
                      <td className="px-6 py-4 text-slate-700">{task.title}</td>
                      <td className="px-6 py-4">
                        <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                          № {task.attemptsUsed}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {link && <a href={link} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">{link}</a>}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onReview(task)}
                          className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
                        >
                          Проверить работу →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">На проверке пока нет заданий.</div>
        )}
      </div>
      <section className="space-y-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Файлы из сдач</h3>
          <p className="text-sm text-slate-500">Загруженные сотрудниками файлы, доступные из MinIO</p>
        </div>
        {filesError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{filesError}</p>}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {files.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <th className="px-6 py-4">Сотрудник</th>
                    <th className="px-6 py-4">Файл</th>
                    <th className="px-6 py-4">Дата загрузки</th>
                    <th className="px-6 py-4 text-right">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {files.map((file) => (
                    <tr key={file.id}>
                      <td className="px-6 py-4 font-medium text-slate-900">{file.uploaded_by}</td>
                      <td className="px-6 py-4 text-slate-700">
                        {file.original_name}
                        {file.size_bytes != null && <span className="ml-2 text-xs text-slate-400">({(file.size_bytes / 1024 / 1024).toFixed(2)} МБ)</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-500">{new Date(file.uploaded_at).toLocaleString('ru-RU')}</td>
                      <td className="px-6 py-4 text-right">
                        <button type="button" onClick={() => onOpenFile(file)} className="font-semibold text-indigo-600 hover:text-indigo-800">
                          Открыть
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-slate-500">Загруженных файлов пока нет.</div>
          )}
        </div>
      </section>
    </div>
  );
}
