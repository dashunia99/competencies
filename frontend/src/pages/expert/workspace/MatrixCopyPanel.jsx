import { useState } from 'react';
import { createMatrixBlockApi, createMatrixCompetencyApi, getMatrixCompetenciesApi } from '../../../api';
import { descendantIds, visibleBlockIds } from './matrixModel';
import { Notice } from './ExpertUi';

export default function MatrixCopyPanel({ blocks, directions, stackId, onClose, onSaved }) {
  const [source, setSource] = useState('');
  const [skills, setSkills] = useState([]);
  const [selected, setSelected] = useState([]);
  const [parent, setParent] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const visible = visibleBlockIds(blocks, skills);
  const roots = blocks.filter((block) => block.parent_id == null && visible.has(block.id));
  const chooseSource = async (value) => {
    setSource(value); setSelected([]); setSkills([]); setError('');
    if (!value) return;
    setBusy(true);
    try { setSkills(await getMatrixCompetenciesApi(Number(value))); } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  };
  const copy = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setStarted(true);
    let copied = 0;
    try {
      async function copyBlock(block, parentId, path) {
        if (path.has(block.id)) throw new Error('В исходной матрице обнаружен цикл разделов.');
        const nextPath = new Set([...path, block.id]);
        const created = await createMatrixBlockApi({ name: block.name, description: block.description, parent_id: parentId });
        copied++;
        for (const skill of skills.filter((item) => item.block_id === block.id)) await createMatrixCompetencyApi({ name: skill.name, description: skill.description, block_id: created.id, stack_id: Number(stackId) });
        for (const child of blocks.filter((item) => item.parent_id === block.id && visible.has(item.id))) await copyBlock(child, created.id, nextPath);
      }
      for (const id of selected) await copyBlock(blocks.find((block) => block.id === id), parent ? Number(parent) : null, new Set());
      await onSaved();
    } catch (failure) { setError(`Перенос остановлен: ${failure.message} Создано разделов: ${copied}. Закройте окно и проверьте матрицу перед повторной попыткой.`); } finally { setBusy(false); }
  };
  const selectedSkills = skills.filter((skill) => selected.some((id) => descendantIds(blocks, id).has(skill.block_id)));
  return <div className="ex-matrix-copy">
    <button className="ex-back" disabled={busy} onClick={onClose}>Матрицы компетенций / Перенос раздела</button>
    <header className="ex-heading"><div><h1>Копирование разделов из другой матрицы</h1><p className="ex-subtitle">Выберите, какие разделы и навыки перенести в матрицу.</p></div></header>
    <form className="ex-columns" onSubmit={copy}>
      <section className="ex-card ex-form"><div><h2>Исходная матрица</h2><p className="ex-subtitle ex-small">Разделы и навыки для переноса</p></div>
        <label className="ex-field">Направление<select value={source} disabled={busy || started} required onChange={(event) => chooseSource(event.target.value)}><option value="">Выберите направление</option>{directions.filter((item) => item.id !== Number(stackId)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="ex-stack">{roots.map((root) => <div key={root.id} className={`ex-copy-section ${selected.includes(root.id) ? 'is-selected' : ''}`}>
          <label className="ex-checkbox"><input type="checkbox" disabled={busy || started} checked={selected.includes(root.id)} onChange={(event) => setSelected((value) => event.target.checked ? [...value, root.id] : value.filter((id) => id !== root.id))} /><strong>{root.name}</strong><span className="ex-copy-count">{skills.filter((skill) => descendantIds(blocks, root.id).has(skill.block_id)).length} навыков</span></label>
          {skills.filter((skill) => descendantIds(blocks, root.id).has(skill.block_id)).map((skill) => <p className="ex-copy-skill" key={skill.id}>{skill.name}</p>)}
        </div>)}</div>
        {source && !busy && !roots.length && <p className="ex-muted ex-small">В исходной матрице пока нет навыков.</p>}
      </section>
      <section className="ex-card ex-form"><h2>Перенос в «{directions.find((item) => item.id === Number(stackId))?.name || 'матрицу'}»</h2>
        <label className="ex-field">Куда добавить выбранные элементы?<select value={parent} disabled={busy || started} onChange={(event) => setParent(event.target.value)}><option value="">В корень матрицы</option>{blocks.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}</select></label>
        <Notice>Будут созданы копии выбранных разделов со всеми их навыками. Исходная матрица сохранится. Материалы и грейды не копируются.</Notice>
        <div className="ex-copy-summary"><h3>Будет создано в матрице</h3><p><span>Разделов верхнего уровня</span><strong>{selected.length}</strong></p><p><span>Навыков</span><strong>{selectedSkills.length}</strong></p></div>
        <Notice error>{error}</Notice><div className="ex-form-footer"><button type="button" className="ex-button" disabled={busy} onClick={onClose}>Отмена</button><button className="ex-button is-primary" disabled={!selected.length || busy || started}>{busy ? 'Копируем…' : 'Добавить в матрицу'}</button></div>
      </section>
    </form>
  </div>;
}
