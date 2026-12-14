import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProgramDetailsApi, getProgramsApi } from '../../../api';
import { createProgram } from './expertApi';
import ProgramBuilder from './ProgramBuilder';
import { Notice, Panel } from './ExpertUi';

export default function ExpertPrograms({ createdTasks }) {
  const [params, setParams] = useSearchParams();
  const [programs, setPrograms] = useState([]);
  const [library, setLibrary] = useState([]);
  const [itemCounts, setItemCounts] = useState({});
  const [error, setError] = useState('');
  const [libraryError, setLibraryError] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const programId = Number(params.get('program')) || null;
  useEffect(() => {
    let active = true;
    getProgramsApi().then(async (result) => {
      if (!active) return;
      setPrograms(result); setError('');
      const details = await Promise.allSettled(result.map((program) => getProgramDetailsApi(program.id)));
      if (!active) return;
      const items = new Map();
      for (const detail of details) if (detail.status === 'fulfilled') for (const item of detail.value.items) items.set(`${item.type}-${item.item_id}`, item);
      setLibrary([...items.values()]);
      setItemCounts(Object.fromEntries(details.flatMap((detail, index) => detail.status === 'fulfilled' ? [[result[index].id, detail.value.items.length]] : [])));
      setLibraryError(details.some((detail) => detail.status === 'rejected') ? 'Не удалось загрузить состав части программ. Список доступных элементов может быть неполным.' : '');
    }).catch((failure) => { if (active) setError(failure.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);
  const addProgram = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    try { const program = await createProgram({ name: name.trim(), description: description.trim() || null }); setCreating(false); setName(''); setDescription(''); setParams({ program: program.id }); setRevision((value) => value + 1); } catch (failure) { setError(failure.message); } finally { setSaving(false); }
  };
  const availableItems = [...library];
  for (const task of createdTasks) if (!availableItems.some((item) => item.type === 'task' && item.item_id === task.id)) availableItems.push({ type: 'task', item_id: task.id, name: task.name });
  if (programId) return <ProgramBuilder key={programId} programId={programId} library={availableItems} libraryError={libraryError} onSaved={() => setRevision((value) => value + 1)} />;
  return <div className="ex-programs-page">
    <header className="ex-heading"><h1>Программы обучения</h1><button className="ex-button is-primary" onClick={() => { setError(''); setCreating(true); }}>+ Создать программу</button></header>
    <div className="ex-toolbar"><p className="ex-muted">Состав и порядок прохождения заданий и материалов</p><input aria-label="Поиск программ" className="ex-input ex-search" placeholder="Поиск по названию…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
    <Notice error>{error}</Notice><Notice error>{libraryError}</Notice>
    {loading ? <p role="status">Загружаем программы…</p> : <div className="ex-program-grid">{programs.filter((program) => program.name.toLowerCase().includes(query.toLowerCase())).map((program) => <article className="ex-card ex-program-card" key={program.id}><span className="ex-program-type">Программа обучения</span><h2>{program.name}</h2><p className="ex-muted ex-program-description">{program.description || 'Описание не добавлено'}</p><p className="ex-program-meta">Элементов в треке: <strong>{itemCounts[program.id] ?? '—'}</strong></p><div className="ex-form-footer"><button className="ex-button is-dark" onClick={() => setParams({ program: program.id })}>Собрать трек →</button></div></article>)}</div>}
    {!loading && !error && !programs.length && <p className="ex-empty">Программ обучения пока нет. Создайте первую программу.</p>}
    {creating && <Panel title="Создать программу обучения" onClose={() => { if (!saving) setCreating(false); }}><form className="ex-form" onSubmit={addProgram}><label className="ex-field">Название программы<input required autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Flutter: стажировка" /></label><label className="ex-field">Описание<textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label><Notice error>{error}</Notice><div className="ex-form-footer"><button type="button" className="ex-button" disabled={saving} onClick={() => setCreating(false)}>Отмена</button><button className="ex-button is-primary" disabled={saving || !name.trim()}>{saving ? 'Создаём…' : 'Создать и собрать трек'}</button></div></form></Panel>}
  </div>;
}
