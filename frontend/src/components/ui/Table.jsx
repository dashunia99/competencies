export default function Table({ columns, rows, rowKey, loading = false, emptyMessage = 'Нет данных' }) {
  if (loading) return <p className="p-6 text-center text-sm text-slate-500">Загрузка…</p>;
  if (!rows.length) return <p className="p-6 text-center text-sm text-slate-500">{emptyMessage}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            {columns.map((column) => <th key={column.key} className="px-4 py-3">{column.title}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3">{column.render ? column.render(row) : row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
