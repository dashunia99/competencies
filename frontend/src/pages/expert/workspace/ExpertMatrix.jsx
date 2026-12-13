import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { deleteMatrixBlockApi, getDirectionsApi, getMatrixBlocksApi, getMatrixCompetenciesApi } from '../../../api';
import MatrixElementPanel from './MatrixElementPanel';
import MatrixCopyPanel from './MatrixCopyPanel';
import { descendantIds, visibleBlockIds } from './matrixModel';
import { Notice, Panel } from './ExpertUi';

export default function ExpertMatrix() {
  const [data, setData] = useState({ blocks: [], skills: [], directions: [] });
  const [stackId, setStackId] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [collapsed, setCollapsed] = useState(new Set());
  const [target, setTarget] = useState(null);
  const [copying, setCopying] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([getMatrixBlocksApi(), getMatrixCompetenciesApi(), getDirectionsApi()]).then(([blocks, skills, directions]) => {
      if (active) { setData({ blocks, skills, directions }); setStackId((value) => value || String(directions[0]?.id || '')); setError(''); }
    }).catch((failure) => { if (active) setError(failure.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);
  const reload = () => { setTarget(null); setCopying(false); setDeleting(null); setRevision((value) => value + 1); };
  const skills = data.skills.filter((skill) => skill.stack_id === Number(stackId));
  const matching = skills.filter((skill) => skill.name.toLowerCase().includes(query.toLowerCase()));
  const visible = visibleBlockIds(data.blocks, query ? matching : skills);
  // Blocks are shared by all stacks in the existing schema, including empty ones.
  const showBlock = (block) => !query || visible.has(block.id) || block.name.toLowerCase().includes(query.toLowerCase());
  const remove = async () => {
    setSaving(true); setError('');
    try { await deleteMatrixBlockApi(deleting.id); reload(); } catch (failure) { setError(failure.message); } finally { setSaving(false); }
  };
  const renderBlock = (block, ancestors = new Set()) => {
    if (!showBlock(block) || ancestors.has(block.id)) return null;
    const path = new Set([...ancestors, block.id]);
    const children = data.blocks.filter((item) => item.parent_id === block.id);
    const blockSkills = matching.filter((skill) => skill.block_id === block.id);
    return <section className="ex-tree-section" key={block.id}><div className={`ex-tree-header ${target?.block?.id === block.id || deleting?.id === block.id ? 'ex-selected' : ''}`}><div className="ex-tree-title"><button className="ex-icon" aria-expanded={!collapsed.has(block.id)} aria-label={`${collapsed.has(block.id) ? 'Развернуть' : 'Свернуть'} ${block.name}`} onClick={() => setCollapsed((previous) => { const next = new Set(previous); if (next.has(block.id)) next.delete(block.id); else next.add(block.id); return next; })}>{collapsed.has(block.id) ? <ChevronRight size={14} /> : <ChevronDown size={14} />}</button><span>{block.name}</span></div>{editing ? <div className="ex-actions"><button className="ex-button" onClick={() => setTarget({ kind: 'section', parentId: block.id })}>+ Подраздел</button><button className="ex-button" onClick={() => setTarget({ kind: 'skill', parentId: block.id })}>+ Навык</button><button className="ex-icon" aria-label={`Изменить или перенести ${block.name}`} onClick={() => setTarget({ block })}><Pencil size={14} /></button><button className="ex-icon ex-remove" aria-label={`Удалить ${block.name}`} onClick={() => setDeleting(block)}><Trash2 size={14} /></button></div> : <span className="ex-muted ex-small">{block.parent_id == null ? 'Раздел верхнего уровня' : 'Подраздел'}</span>}</div>{!collapsed.has(block.id) && <div className="ex-tree-children">{blockSkills.map((skill) => <div className={`ex-skill ${selectedSkill?.id === skill.id ? 'ex-selected' : ''}`} key={skill.id}><span>{skill.name}</span>{editing && <button className="ex-button" onClick={() => setSelectedSkill(skill)}>Свойства</button>}</div>)}{children.map((child) => renderBlock(child, path))}{!children.length && !blockSkills.length && <p className="ex-muted ex-small" style={{ padding: 14 }}>В этом разделе пока нет навыков выбранного направления.</p>}</div>}</section>;
  };
  if (copying) return <MatrixCopyPanel blocks={data.blocks} directions={data.directions} stackId={stackId} onClose={reload} onSaved={reload} />;
  return <div className={`ex-matrix-page ${editing ? 'is-editing' : ''}`}>
    <header className="ex-heading is-top"><div><h1>{editing ? 'Редактор матрицы' : 'Матрица компетенций'}: {data.directions.find((item) => item.id === Number(stackId))?.name || '—'}</h1></div><div className="ex-actions"><button className="ex-button" disabled={!stackId} onClick={() => setCopying(true)}>+ Копировать из другой матрицы</button><button className="ex-button" onClick={() => setTarget({ kind: 'block' })}>+ Новый блок</button><button className="ex-button is-primary" onClick={() => setEditing((value) => !value)}>{editing ? 'Завершить редактирование' : 'Редактировать матрицу'}</button></div></header>
    <div className="ex-toolbar"><div className="ex-tabs" aria-label="Направление">{data.directions.map((direction) => <button key={direction.id} className={`ex-tab ${Number(stackId) === direction.id ? 'is-active' : ''}`} onClick={() => setStackId(String(direction.id))}>{direction.name}</button>)}</div><input className="ex-input ex-search" aria-label="Поиск по навыкам" placeholder="Поиск по навыкам…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
    <Notice error>{error}</Notice>{error && <button className="ex-button" onClick={reload}>Обновить матрицу</button>}
    {loading ? <p role="status">Загружаем матрицу…</p> : <div className="ex-tree">{data.blocks.filter((block) => block.parent_id == null).map((block) => renderBlock(block))}{!data.blocks.length && <p className="ex-empty">Матрица пока пуста. Создайте первый раздел.</p>}</div>}
    <p className="ex-muted ex-small" style={{ marginTop: 28 }}>Разделы общие для направлений; навыки показаны для выбранного стека. <Link className="ex-link" to="/expert/matrix-editor">Открыть прежний редактор</Link></p>
    {target && <MatrixElementPanel key={target.block?.id || `${target.kind}-${target.parentId}`} target={target} blocks={data.blocks} stackId={stackId} onClose={() => setTarget(null)} onSaved={reload} />}
    {copying && <MatrixCopyPanel blocks={data.blocks} directions={data.directions} stackId={stackId} onClose={reload} onSaved={reload} />}
    {selectedSkill && <Panel variant="drawer" title="Свойства навыка" onClose={() => setSelectedSkill(null)}><h3>{selectedSkill.name}</h3><p className="ex-task-description">{selectedSkill.description || 'Описание не добавлено'}</p><Notice>Изменение и перенос существующего навыка, грейд и привязка материалов пока недоступны. Создание новых навыков доступно в редакторе.</Notice><button className="ex-button" onClick={() => setSelectedSkill(null)}>Закрыть</button></Panel>}
    {deleting && <Panel variant="danger" title="Удалить раздел?" onClose={() => { if (!saving) setDeleting(null); }}><p>«{deleting.name}» и вложенные элементы будут удалены. Это действие нельзя отменить.</p><Notice>Раздел может использоваться в других направлениях. Вложенных разделов: {descendantIds(data.blocks, deleting.id).size - 1}.</Notice><Notice error>{error}</Notice><div className="ex-form-footer"><button className="ex-button" disabled={saving} onClick={() => setDeleting(null)}>Отмена</button><button className="ex-button is-danger" disabled={saving} onClick={remove}>{saving ? 'Удаляем…' : 'Да, удалить'}</button></div></Panel>}
  </div>;
}
