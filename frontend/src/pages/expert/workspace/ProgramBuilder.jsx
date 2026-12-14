import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, GripVertical, Plus, Search, X } from 'lucide-react';
import { apiFetch } from '../../../api/client';
import { getProgramDetailsApi } from '../../../api';
import { getAssignment, moveItem, setProgramItems, updateProgram } from './expertApi';
import { Notice, Panel } from './ExpertUi';
import './ProgramBuilder.css';

const itemKey = (item) => `${item.type}-${item.item_id}`;

export default function ProgramBuilder({ programId, library, libraryError, onSaved }) {
  const [program, setProgram] = useState(null);
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [manualId, setManualId] = useState('');
  const [manualType, setManualType] = useState('task');
  const [adding, setAdding] = useState(false);
  const [reload, setReload] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [itemType, setItemType] = useState('all');
  const [selectedKey, setSelectedKey] = useState(null);
  const [draggedKey, setDraggedKey] = useState(null);
  useEffect(() => {
    let active = true;
    getProgramDetailsApi(programId).then((result) => { if (active) { setProgram(result); setItems(result.items); setName(result.name); setDescription(result.description || ''); setError(''); } }).catch((failure) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [programId, reload]);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const addItem = (item) => {
    if (items.some((current) => itemKey(current) === itemKey(item))) return;
    setItems((current) => [...current, item]); setDirty(true); setMessage('');
  };
  const addById = async (event) => {
    event.preventDefault(); setError(''); setAdding(true);
    try { const result = manualType === 'task' ? await getAssignment(Number(manualId)) : await apiFetch(`/materials/${Number(manualId)}`); addItem({ type: manualType, item_id: result.id, name: result.name }); setManualId(''); } catch (failure) { setError(failure.message); } finally { setAdding(false); }
  };
  const save = async () => {
    setSaving(true); setError(''); setMessage('');
    try {
      await updateProgram(programId, { name: name.trim(), description });
      try { await setProgramItems(programId, items); } catch (failure) { throw new Error(`Название и описание сохранены, состав трека сохранить не удалось: ${failure.message}`); }
      setDirty(false); setMessage('Программа и порядок прохождения сохранены.'); onSaved();
    } catch (failure) { setError(failure.message); } finally { setSaving(false); }
  };
  if (!program) return <><Link className="ex-back" to="/expert/programs">← Программы обучения</Link><Notice error>{error}</Notice>{error ? <button className="ex-button" onClick={() => { setError(''); setReload((value) => value + 1); }}>Повторить</button> : <p role="status">Загружаем программу…</p>}</>;
  const groups = [['task', 'Практические задания'], ['material', 'Учебные материалы']];
  const addGroup = (groupItems) => {
    setItems((current) => {
      const keys = new Set(current.map(itemKey));
      return [...current, ...groupItems.filter((item) => !keys.has(itemKey(item)))];
    });
    setDirty(true); setMessage('');
  };
  const dropItem = (event, targetIndex = items.length) => {
    event.preventDefault();
    const sourceIndex = items.findIndex((item) => itemKey(item) === draggedKey);
    if (sourceIndex < 0 || saving) return;
    const next = [...items];
    const [item] = next.splice(sourceIndex, 1);
    next.splice(Math.min(targetIndex, next.length), 0, item);
    setItems(next); setDraggedKey(null); setDirty(true);
  };
  return (
    <div className="ex-program-builder">
      <Link className="ex-builder-breadcrumb" to="/expert/programs" onClick={(event) => {
        if (dirty && !window.confirm('В программе есть несохранённые изменения. Выйти без сохранения?')) event.preventDefault();
      }}>Программы обучения <span aria-hidden="true">/</span> {program.name}</Link>

      <header className="ex-builder-heading">
        <div><h1>Сборка программы</h1><p>{name}</p></div>
        <div className="ex-builder-header-actions">
          <button className="ex-builder-button" disabled={saving} onClick={() => setSettingsOpen(true)}>Параметры программы</button>
          <button className="ex-builder-button is-primary" disabled={saving || !name.trim()} onClick={save}>{saving ? 'Сохраняем…' : 'Сохранить программу'}</button>
        </div>
      </header>
      <Notice error>{error}</Notice><Notice>{message}</Notice><Notice error>{libraryError}</Notice>

      <div className="ex-builder-columns">
        <section className="ex-builder-library" aria-labelledby="builder-library-title">
          <div className="ex-builder-library-heading">
            <h2 id="builder-library-title">Задания и материалы</h2>
            <div className="ex-builder-filters" aria-label="Тип элемента">
              {[['all', 'Все'], ['task', 'Задания'], ['material', 'Материалы']].map(([value, title]) => (
                <button key={value} className={itemType === value ? 'is-active' : ''} aria-pressed={itemType === value} onClick={() => setItemType(value)}>{title}</button>
              ))}
            </div>
          </div>
          <label className="ex-builder-search"><Search size={16} aria-hidden="true" /><input aria-label="Поиск по заданиям и материалам" placeholder="Поиск по названию" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="ex-builder-groups">
            {groups.filter(([type]) => itemType === 'all' || itemType === type).map(([type, title]) => {
              const groupItems = library.filter((item) => item.type === type && item.name.toLowerCase().includes(query.toLowerCase()));
              const allAdded = groupItems.every((item) => items.some((current) => itemKey(current) === itemKey(item)));
              return (
                <section key={type} className="ex-builder-group">
                  <header><h3>{title}</h3><button className="ex-builder-button" disabled={!groupItems.length || allAdded || saving} onClick={() => addGroup(groupItems)}><Plus size={14} aria-hidden="true" />Добавить весь раздел</button></header>
                  <div className="ex-builder-group-items">
                    {groupItems.map((item) => {
                      const added = items.some((current) => itemKey(current) === itemKey(item));
                      return <div key={itemKey(item)} className="ex-builder-library-row"><span>{item.name}</span><button className={`ex-builder-add ${added ? 'is-added' : ''}`} disabled={added || saving} onClick={() => addItem(item)}>{added ? <><Check size={12} aria-hidden="true" />В треке</> : <><Plus size={13} aria-hidden="true" />Добавить</>}</button></div>;
                    })}
                    {!groupItems.length && <p className="ex-builder-group-empty">{query ? 'По запросу ничего не найдено' : 'В этом разделе пока нет элементов'}</p>}
                  </div>
                </section>
              );
            })}
          </div>
        </section>

        <section className="ex-builder-track" aria-labelledby="builder-track-title">
          <p className="ex-builder-eyebrow">Шаг 2 · Порядок прохождения</p>
          <h2 id="builder-track-title">Состав трека</h2>
          <label className="ex-builder-track-name"><span className="sr-only">Название</span><input value={name} disabled={saving} onChange={(event) => { setName(event.target.value); setDirty(true); }} /></label>
          <div className="ex-builder-track-items">
            {items.map((item, index) => (
              <div key={itemKey(item)} className={`ex-builder-track-row ${selectedKey === itemKey(item) ? 'is-selected' : ''} ${draggedKey === itemKey(item) ? 'is-dragging' : ''}`} onClick={() => setSelectedKey(itemKey(item))} onDragOver={(event) => { if (draggedKey) event.preventDefault(); }} onDrop={(event) => dropItem(event, index)}>
                <span className="ex-builder-grip" draggable={!saving} role="button" tabIndex={0} aria-label={`Перетащить ${item.name}`} title="Перетащите для изменения порядка; также доступны стрелки" onDragStart={(event) => { setDraggedKey(itemKey(item)); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', itemKey(item)); }} onDragEnd={() => setDraggedKey(null)}><GripVertical size={14} aria-hidden="true" /></span>
                <span className="ex-builder-number">{index + 1}</span>
                <span className="ex-builder-track-label">{item.name}</span>
                <div className="ex-builder-row-actions">
                  <button className="ex-builder-icon" aria-label={`Поднять ${item.name}`} disabled={!index || saving} onClick={() => { setItems((current) => moveItem(current, index, -1)); setDirty(true); }}><ArrowUp size={14} aria-hidden="true" /></button>
                  <button className="ex-builder-icon" aria-label={`Опустить ${item.name}`} disabled={index === items.length - 1 || saving} onClick={() => { setItems((current) => moveItem(current, index, 1)); setDirty(true); }}><ArrowDown size={14} aria-hidden="true" /></button>
                  <button className="ex-builder-icon is-remove" aria-label={`Убрать ${item.name} из программы`} disabled={saving} onClick={() => { setItems((current) => current.filter((_, position) => position !== index)); setDirty(true); }}><X size={14} aria-hidden="true" /></button>
                </div>
              </div>
            ))}
          </div>
          <div className={`ex-builder-drop ${draggedKey ? 'is-active' : ''}`} onDragOver={(event) => { if (draggedKey) event.preventDefault(); }} onDrop={dropItem}>{items.length ? 'Перетащите элемент сюда, чтобы переместить в конец трека' : 'Добавьте задания и материалы из списка слева'}</div>
          <p className="ex-builder-count">В треке {items.length} {items.length === 1 ? 'элемент' : items.length > 1 && items.length < 5 ? 'элемента' : 'элементов'}{dirty && <span> · Есть несохранённые изменения</span>}</p>
        </section>
      </div>

      {settingsOpen && <Panel title="Параметры программы" onClose={() => setSettingsOpen(false)}>
        <div className="ex-form"><label className="ex-field">Описание<textarea value={description} disabled={saving} onChange={(event) => { setDescription(event.target.value); setDirty(true); }} /></label>
          <details><summary>Добавить существующий элемент по ID</summary><form onSubmit={addById} className="ex-form" style={{ marginTop: 16 }}><label className="ex-field">Тип<select value={manualType} onChange={(event) => setManualType(event.target.value)}><option value="task">Задание</option><option value="material">Материал</option></select></label><label className="ex-field">ID элемента<input type="number" min="1" step="1" required value={manualId} onChange={(event) => setManualId(event.target.value)} /></label><button className="ex-button" disabled={adding || saving}>{adding ? 'Проверяем…' : 'Добавить в трек'}</button></form></details>
          <Notice error>{error}</Notice><div className="ex-form-footer"><button className="ex-button" onClick={() => setSettingsOpen(false)}>Готово</button></div>
        </div>
      </Panel>}
    </div>
  );
}
