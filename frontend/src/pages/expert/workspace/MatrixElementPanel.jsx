import { useState } from 'react';
import { createMatrixBlockApi, createMatrixCompetencyApi, updateMatrixBlockApi } from '../../../api';
import { descendantIds } from './matrixModel';
import { Notice, Panel } from './ExpertUi';

export default function MatrixElementPanel({ target, blocks, stackId, onClose, onSaved }) {
  const [kind, setKind] = useState(target.kind || 'block');
  const [name, setName] = useState(target.block?.name || '');
  const [parent, setParent] = useState(String(target.block?.parent_id ?? target.parentId ?? ''));
  const [description, setDescription] = useState(target.block?.description || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const descendants = target.block ? descendantIds(blocks, target.block.id) : new Set();
  const parents = blocks.filter((block) => !descendants.has(block.id));
  const submit = async (event) => {
    event.preventDefault();
    if (!name.trim() || (kind === 'skill' && (!parent || !stackId))) return;
    setSaving(true); setError('');
    try {
      if (target.block) await updateMatrixBlockApi(target.block.id, { name: name.trim(), description: description.trim() || null, parent_id: parent ? Number(parent) : null });
      else if (kind === 'skill') await createMatrixCompetencyApi({ name: name.trim(), description: description.trim() || null, block_id: Number(parent), stack_id: Number(stackId) });
      else await createMatrixBlockApi({ name: name.trim(), description: description.trim() || null, parent_id: parent ? Number(parent) : null });
      await onSaved();
    } catch (failure) { setError(failure.message); } finally { setSaving(false); }
  };
  return <Panel variant="drawer" title={target.block ? 'Свойства раздела' : 'Создать элемент дерева'} onClose={() => { if (!saving) onClose(); }}><form className="ex-form" onSubmit={submit}>
    {!target.block && <fieldset><legend>1. Что создаём?</legend><div className="ex-tabs" style={{ marginTop: 10 }}>{[['block', 'Раздел'], ['section', 'Подраздел'], ['skill', 'Навык']].map(([value, title]) => <button key={value} type="button" className={`ex-tab ${kind === value ? 'is-active' : ''}`} onClick={() => setKind(value)}>{title}</button>)}</div></fieldset>}
    <label className="ex-field">2. Родительский раздел<select required={kind !== 'block'} value={parent} onChange={(event) => setParent(event.target.value)}><option value="">Корень матрицы</option>{parents.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}</select></label>
    <label className="ex-field">3. Название {kind === 'skill' ? 'навыка' : 'раздела'}<input autoFocus required value={name} onChange={(event) => setName(event.target.value)} placeholder="Введите название" /></label>
    <label className="ex-field">Описание<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} /></label>
    {kind === 'skill' && <Notice>Создаётся навык выбранного направления. Назначение грейда и привязка материалов пока недоступны.</Notice>}
    <Notice error>{error}</Notice><div className="ex-form-footer"><button type="button" disabled={saving} className="ex-button" onClick={onClose}>Отмена</button><button className="ex-button is-primary" disabled={saving || (kind === 'skill' && !stackId)}>{saving ? 'Сохраняем…' : target.block ? 'Применить' : 'Создать'}</button></div>
  </form></Panel>;
}
