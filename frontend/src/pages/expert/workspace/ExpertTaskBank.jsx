import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getDirectionsApi, getMatrixCompetenciesApi, getProgramDetailsApi, getProgramsApi } from '../../../api';
import { createTask, getAssignment } from './expertApi';
import { Notice, Panel } from './ExpertUi';

export default function ExpertTaskBank({ createdTasks, onCreated }) {
  const [params, setParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [skills, setSkills] = useState([]);
  const [directions, setDirections] = useState([]);
  const [stack, setStack] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [opened, setOpened] = useState(null);
  const [form, setForm] = useState({ name: '', context: '', condition: '', rules: '', resources: '', competency_id: '', max_attempts: 2 });
  const creating = params.get('create') === '1';
  useEffect(() => {
    let active = true;
    Promise.all([getDirectionsApi(), getMatrixCompetenciesApi(), getProgramsApi()]).then(async ([nextDirections, nextSkills, programs]) => {
      if (!active) return;
      setDirections(nextDirections); setSkills(nextSkills);
      const details = await Promise.allSettled(programs.map((program) => getProgramDetailsApi(program.id)));
      if (!active) return;
      const unique = new Map();
      for (const detail of details) if (detail.status === 'fulfilled') for (const item of detail.value.items) if (item.type === 'task') unique.set(item.item_id, { id: item.item_id, name: item.name });
      setTasks([...unique.values()]);
      if (details.some((detail) => detail.status === 'rejected')) setError('Часть программ не загрузилась. Список заданий может быть неполным.');
    }).catch((failure) => { if (active) setError(failure.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    const description = [['Контекст', form.context], ['Условие задания', form.condition], ['Критерии приёмки', form.rules], ['Ресурсы', form.resources]].filter(([, value]) => value.trim()).map(([title, value]) => `${title}\n${value.trim()}`).join('\n\n');
    try { const task = await createTask({ name: form.name.trim(), description, competency_id: Number(form.competency_id), max_attempts: Number(form.max_attempts) }); onCreated(task); setParams({}); setOpened(task); setForm({ name: '', context: '', condition: '', rules: '', resources: '', competency_id: '', max_attempts: 2 }); } catch (failure) { setError(failure.message); } finally { setSaving(false); }
  };
  const open = async (task) => {
    setError(''); setOpened({ ...task, loading: true });
    try { const detail = await getAssignment(task.id); setOpened({ ...task, ...detail }); } catch (failure) { setOpened({ ...task, error: failure.message }); }
  };
  const allTasks = new Map(tasks.map((task) => [task.id, task]));
  for (const task of createdTasks) allTasks.set(task.id, task);
  if (creating) return <div className="ex-task-create"><button className="ex-back" onClick={() => setParams({})}>← К списку заданий</button><header className="ex-heading"><h1>Создание практического задания</h1><button form="expert-task-form" className="ex-button is-primary" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить задание'}</button></header><Notice error>{error}</Notice><form id="expert-task-form" className="ex-columns" onSubmit={save}><section className="ex-card ex-form"><label className="ex-field">1. Название практического задания *<input required value={form.name} onChange={update('name')} /></label><label className="ex-field">2. Краткое описание (теоретический контекст)<textarea value={form.context} onChange={update('context')} placeholder="Краткий контекст задачи" /></label><label className="ex-field">3. Условие практического задания *<textarea required value={form.condition} onChange={update('condition')} rows={6} placeholder="Опишите шаги выполнения и ожидаемый результат" /></label><label className="ex-field">4. Правила оформления и критерии приёмки<textarea value={form.rules} onChange={update('rules')} /></label><label className="ex-field">5. Ресурсы и методические материалы<textarea value={form.resources} onChange={update('resources')} placeholder="Ссылки на материалы, по одной на строку" /></label></section><aside className="ex-stack"><section className="ex-card ex-form"><h2>Привязка к матрице</h2><label className="ex-field">Направление (стек)<select value={stack} onChange={(event) => { setStack(event.target.value); setForm((value) => ({ ...value, competency_id: '' })); }}><option value="">Все направления</option>{directions.map((direction) => <option key={direction.id} value={direction.id}>{direction.name}</option>)}</select></label><label className="ex-field">Проверяемый навык *<select required value={form.competency_id} onChange={update('competency_id')}><option value="">Выберите навык</option>{skills.filter((skill) => !stack || skill.stack_id === Number(stack)).map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}</select></label></section><section className="ex-card ex-form"><h2>Параметры выполнения</h2><label className="ex-field">Лимит попыток сдачи<span className="ex-attempt-options">{[1, 2, 3].map((attempts) => <button key={attempts} type="button" className={`ex-tab ${Number(form.max_attempts) === attempts ? 'is-active' : ''}`} aria-pressed={Number(form.max_attempts) === attempts} onClick={() => setForm((current) => ({ ...current, max_attempts: attempts }))}>{attempts}</button>)}</span><input aria-label="Другое количество попыток" required type="number" min="1" step="1" value={form.max_attempts} onChange={update('max_attempts')} /></label><p className="ex-muted ex-small">После сохранения задание можно включить в программу обучения.</p></section></aside></form></div>;
  return <div className="ex-task-bank"><header className="ex-heading"><div><h1>Практические задания</h1><p className="ex-subtitle">Практические задания из программ обучения</p></div><button className="ex-button is-primary" onClick={() => { setError(''); setParams({ create: '1' }); }}>+ Создать задание</button></header><div className="ex-toolbar"><p className="ex-muted ex-small">Показаны задания существующих программ и созданные в этом сеансе.</p><input className="ex-input ex-search" aria-label="Поиск заданий" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск по названию…" /></div><Notice error>{error}</Notice>{loading ? <p role="status">Загружаем задания…</p> : <div className="ex-table-wrap"><table className="ex-table"><thead><tr><th>Практическое задание</th><th>Привязанный навык матрицы</th><th>Попытки</th><th>Действие</th></tr></thead><tbody>{[...allTasks.values()].filter((task) => task.name.toLowerCase().includes(query.toLowerCase())).map((task) => <tr key={task.id}><td><strong>{task.name}</strong><small className="ex-muted" style={{ display: 'block' }}>ID {task.id}</small></td><td>{skills.find((skill) => skill.id === task.competency_id)?.name || '—'}</td><td>{task.max_attempts ? `до ${task.max_attempts}` : '—'}</td><td><button className="ex-button" onClick={() => open(task)}>Открыть</button></td></tr>)}</tbody></table>{!allTasks.size && <p className="ex-empty">В программах пока нет заданий.</p>}</div>}{opened && <Panel wide title={opened.name} onClose={() => setOpened(null)}>{opened.loading ? <p role="status">Загружаем задание…</p> : <><p className="ex-muted">Задание #{opened.id}</p><p className="ex-task-description">{opened.description || 'Описание не добавлено'}</p><Notice error>{opened.error}</Notice><div className="ex-form-footer"><Link className="ex-button is-primary" to="/expert/programs">Перейти к программам</Link><button className="ex-button" onClick={() => setOpened(null)}>Закрыть</button></div></>}</Panel>}</div>;
}
