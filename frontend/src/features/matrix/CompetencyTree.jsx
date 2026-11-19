import CompetencyItem from './CompetencyItem';

function CompetencyBlock({ block, childrenByParent }) {
  const children = childrenByParent.get(block.id) || [];
  const competencies = block.competencies || [];

  return (
    <section key={block.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
        <div className="flex items-center space-x-3">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">{block.name}</h3>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {competencies.length} навыка
        </span>
      </div>
      {competencies.length > 0 && (
        <div className="divide-y divide-slate-100">
          {competencies.map((competency) => (
            <CompetencyItem key={competency.id} competency={competency} />
          ))}
        </div>
      )}
      {children.length > 0 && (
        <div className="space-y-4 p-4">
          {children.map((child) => (
            <CompetencyBlock key={child.id} block={child} childrenByParent={childrenByParent} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function CompetencyTree({ blocks }) {
  const childrenByParent = new Map();
  const knownIds = new Set(blocks.map((block) => block.id));
  const roots = [];

  for (const block of blocks) {
    const parentId = block.parent_id;
    if (parentId == null || !knownIds.has(parentId)) {
      roots.push(block);
    } else {
      const children = childrenByParent.get(parentId) || [];
      children.push(block);
      childrenByParent.set(parentId, children);
    }
  }

  return (
    <div className="space-y-4">
      {roots.map((block) => (
        <CompetencyBlock key={block.id} block={block} childrenByParent={childrenByParent} />
      ))}
    </div>
  );
}
