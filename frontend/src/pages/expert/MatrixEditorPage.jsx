import { useEffect, useState } from 'react';
import {
  createMatrixBlockApi,
  createMatrixCompetencyApi,
  deleteMatrixBlockApi,
  getDirectionsApi,
  getMatrixBlocksApi,
  getMatrixCompetenciesApi,
  updateMatrixBlockApi,
} from '../../api';

async function fetchMatrix() {
  return Promise.all([
    getMatrixBlocksApi(),
    getMatrixCompetenciesApi(),
    getDirectionsApi(),
  ]);
}

export default function MatrixEditorPage() {
  const [blocks, setBlocks] = useState([]);
  const [competencies, setCompetencies] = useState([]);
  const [directions, setDirections] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [blockName, setBlockName] = useState('');
  const [blockDescription, setBlockDescription] = useState('');
  const [parentId, setParentId] = useState('');
  const [competencyName, setCompetencyName] = useState('');
  const [competencyDescription, setCompetencyDescription] = useState('');
  const [competencyBlockId, setCompetencyBlockId] = useState('');
  const [stackId, setStackId] = useState('');
  const [editingBlock, setEditingBlock] = useState(null);
  const [editName, setEditName] = useState('');
  const [editParentId, setEditParentId] = useState('');

  const loadMatrix = async () => {
    try {
      const [nextBlocks, nextCompetencies, nextDirections] = await fetchMatrix();
      setBlocks(nextBlocks);
      setCompetencies(nextCompetencies);
      setDirections(nextDirections);
      setCompetencyBlockId((current) => current || String(nextBlocks[0]?.id || ''));
      setStackId((current) => current || String(nextDirections[0]?.id || ''));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchMatrix()
      .then(([nextBlocks, nextCompetencies, nextDirections]) => {
        if (!active) return;
        setBlocks(nextBlocks);
        setCompetencies(nextCompetencies);
        setDirections(nextDirections);
        setCompetencyBlockId(String(nextBlocks[0]?.id || ''));
        setStackId(String(nextDirections[0]?.id || ''));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateBlock = async (event) => {
    event.preventDefault();
    if (!blockName.trim()) return;

    setSaving(true);
    setError('');
    setError('');
    try {
      await createMatrixBlockApi({
        name: blockName.trim(),
        description: blockDescription.trim() || null,
        parent_id: parentId ? Number(parentId) : null,
      });
      setBlockName('');
      setBlockDescription('');
      setParentId('');
      await loadMatrix();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCompetency = async (event) => {
    event.preventDefault();
    if (!competencyName.trim() || !competencyBlockId || !stackId) return;

    setSaving(true);
    setError('');
    setError('');
    try {
      await createMatrixCompetencyApi({
        name: competencyName.trim(),
        description: competencyDescription.trim() || null,
        block_id: Number(competencyBlockId),
        stack_id: Number(stackId),
      });
      setCompetencyName('');
      setCompetencyDescription('');
      await loadMatrix();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateBlock = async (event) => {
    event.preventDefault();
    if (!editingBlock || !editName.trim()) return;

    setSaving(true);
    setError('');
    setError('');
    try {
      await updateMatrixBlockApi(editingBlock.id, {
        name: editName.trim(),
        parent_id: editParentId ? Number(editParentId) : null,
      });
      setEditingBlock(null);
      await loadMatrix();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlock = async (block) => {
    if (!window.confirm(`Удалить блок «${block.name}»?`)) return;
    setError('');
    try {
      await deleteMatrixBlockApi(block.id);
      await loadMatrix();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Загружаем матрицу…</p>;

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-900">Редактор матрицы компетенций</h2>
        <p className="text-sm text-slate-500">Управление блоками и компетенциями по направлениям</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleCreateBlock} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">Добавить блок</h3>
          <input
            required
            value={blockName}
            onChange={(event) => setBlockName(event.target.value)}
            placeholder="Название блока"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={blockDescription}
            onChange={(event) => setBlockDescription(event.target.value)}
            placeholder="Описание (необязательно)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select value={parentId} onChange={(event) => setParentId(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Корневой блок</option>
            {blocks.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}
          </select>
          <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            Добавить блок
          </button>
        </form>

        <form onSubmit={handleCreateCompetency} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">Добавить компетенцию</h3>
          <input
            required
            value={competencyName}
            onChange={(event) => setCompetencyName(event.target.value)}
            placeholder="Название компетенции"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={competencyDescription}
            onChange={(event) => setCompetencyDescription(event.target.value)}
            placeholder="Описание (необязательно)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select required value={competencyBlockId} onChange={(event) => setCompetencyBlockId(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Выберите блок</option>
            {blocks.map((block) => <option key={block.id} value={block.id}>{block.name}</option>)}
          </select>
          <select required value={stackId} onChange={(event) => setStackId(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Выберите направление</option>
            {directions.map((direction) => <option key={direction.id} value={direction.id}>{direction.name}</option>)}
          </select>
          <button disabled={saving || !blocks.length || !directions.length} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            Добавить компетенцию
          </button>
        </form>
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-slate-900">Структура матрицы</h3>
        {blocks.map((block) => (
          <article key={block.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="font-semibold text-slate-900">{block.name}</h4>
                {block.description && <p className="mt-1 text-sm text-slate-500">{block.description}</p>}
                <p className="mt-1 text-xs text-slate-400">{block.parent_id ? `Родительский блок: ${blocks.find((parent) => parent.id === block.parent_id)?.name || block.parent_id}` : 'Корневой блок'}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingBlock(block);
                    setEditName(block.name);
                    setEditParentId(block.parent_id ? String(block.parent_id) : '');
                  }}
                  className="text-sm font-semibold text-indigo-600"
                >
                  Изменить
                </button>
                <button type="button" onClick={() => handleDeleteBlock(block)} className="text-sm font-semibold text-rose-600">
                  Удалить
                </button>
              </div>
            </div>
            {editingBlock?.id === block.id && (
              <form onSubmit={handleUpdateBlock} className="mt-4 flex flex-wrap gap-2">
                <input required value={editName} onChange={(event) => setEditName(event.target.value)} className="min-w-52 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <select value={editParentId} onChange={(event) => setEditParentId(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option value="">Корневой блок</option>
                  {blocks.filter((item) => item.id !== block.id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <button disabled={saving} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Сохранить</button>
                <button type="button" onClick={() => setEditingBlock(null)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">Отмена</button>
              </form>
            )}
            {competencies.filter((item) => item.block_id === block.id).length > 0 && (
              <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-700">
                {competencies.filter((item) => item.block_id === block.id).map((item) => (
                  <li key={item.id}>{item.name} <span className="text-xs text-slate-400">({directions.find((direction) => direction.id === item.stack_id)?.name || item.stack_id})</span></li>
                ))}
              </ul>
            )}
          </article>
        ))}
        {blocks.length === 0 && <p className="rounded-lg bg-white p-5 text-sm text-slate-500">Блоков матрицы пока нет.</p>}
      </section>
    </div>
  );
}
