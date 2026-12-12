import { useEffect, useState } from 'react';
import { getProgramDetailsApi, getProgramsApi } from '../../api';

export default function ProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [programDetails, setProgramDetails] = useState(null);
  const [programError, setProgramError] = useState('');
  const [detailsError, setDetailsError] = useState('');
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(true);
  const isLoadingDetails = Boolean(selectedProgramId)
    && programDetails?.id !== Number(selectedProgramId)
    && !detailsError;

  useEffect(() => {
    let active = true;
    getProgramsApi()
      .then((result) => {
        if (!active) return;
        setPrograms(result);
        setSelectedProgramId(String(result[0]?.id || ''));
      })
      .catch((requestError) => {
        if (active) setProgramError(requestError.message);
      })
      .finally(() => {
        if (active) setIsLoadingPrograms(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedProgramId) return undefined;
    let active = true;
    getProgramDetailsApi(selectedProgramId)
      .then((result) => {
        if (active) {
          setProgramDetails(result);
          setDetailsError('');
        }
      })
      .catch((requestError) => {
        if (active) setDetailsError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, [selectedProgramId]);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-900">Программы обучения и задания</h2>
        <p className="text-sm text-slate-500">Просмотр состава программ, материалов и практических заданий</p>
      </header>
      {programError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{programError}</p>}
      {isLoadingPrograms ? (
        <p className="text-sm text-slate-500">Загружаем программы обучения…</p>
      ) : programs.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Программ обучения пока нет.</p>
      ) : (
        <>
          <div className="max-w-xl">
            <label htmlFor="expert-program" className="mb-1 block text-xs font-semibold uppercase text-slate-700">Программа обучения</label>
            <select
              id="expert-program"
              value={selectedProgramId}
              onChange={(event) => setSelectedProgramId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {programs.map((program) => <option key={program.id} value={program.id}>{program.name}</option>)}
            </select>
          </div>
          {detailsError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{detailsError}</p>}
          {isLoadingDetails ? (
            <p className="text-sm text-slate-500">Загружаем состав программы…</p>
          ) : programDetails && (
            <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{programDetails.name}</h3>
                {programDetails.description && <p className="mt-1 text-sm text-slate-500">{programDetails.description}</p>}
              </div>
              {programDetails.items.length > 0 ? (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-100">
                  {programDetails.items.map((item) => (
                    <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                      <span className="min-w-20 rounded-full bg-slate-100 px-2 py-1 text-center text-xs font-semibold text-slate-600">
                        {item.type === 'task' ? 'Задание' : 'Материал'}
                      </span>
                      <span className="text-sm text-slate-800">{item.name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">В программе пока нет заданий и материалов.</p>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
