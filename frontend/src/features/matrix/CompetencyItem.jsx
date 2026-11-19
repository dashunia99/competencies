export default function CompetencyItem({ competency }) {
  return (
    <div className="flex items-center justify-between px-6 py-3.5 transition-colors hover:bg-slate-50/60">
      <div className="pr-4">
        <p className="text-xs font-medium leading-relaxed text-slate-800">{competency.name}</p>
        <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
          Грейд: {competency.grade}
        </span>
      </div>
      <div className="shrink-0">
        {competency.status === 'confirmed' && (
          <span className="flex items-center space-x-1 rounded-full bg-[#e7f7ed] px-3 py-1 text-[11px] font-semibold text-[#1e8346]">
            <span>✓</span><span>Подтверждено</span>
          </span>
        )}
        {competency.status === 'in_progress' && (
          <span className="rounded-full bg-[#fef4e5] px-3 py-1 text-[11px] font-semibold text-[#b47113]">В процессе</span>
        )}
        {competency.status === 'not_started' && (
          <span className="rounded-full bg-[#f0f2f5] px-3 py-1 text-[11px] font-medium text-slate-500">Не оценено</span>
        )}
      </div>
    </div>
  );
}
