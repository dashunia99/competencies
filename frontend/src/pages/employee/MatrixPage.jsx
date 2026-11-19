import CompetencyTree from '../../features/matrix/CompetencyTree';

export default function MatrixPage({ stack, grade, confirmedCount, inProgressCount, blocks }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Матрица компетенций: {stack}</h2>
          <p className="text-sm text-slate-500">
            Карта профессионального развития и подтвержденные навыки для грейда {grade}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Подтверждено: {confirmedCount}
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            В процессе: {inProgressCount}
          </span>
        </div>
      </div>
      <CompetencyTree blocks={blocks} />
    </div>
  );
}
