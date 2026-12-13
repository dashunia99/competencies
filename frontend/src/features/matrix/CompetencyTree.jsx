import { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';

function isExpanded(expanded, blockId) {
  if (expanded instanceof Set) return expanded.has(blockId) || expanded.has(String(blockId));
  if (Array.isArray(expanded)) return expanded.includes(blockId) || expanded.includes(String(blockId));
  if (expanded && typeof expanded === 'object') {
    const prototype = Object.getPrototypeOf(expanded);
    if (prototype === Object.prototype || prototype === null) return Boolean(expanded[blockId]);
  }
  return false;
}

function toExpandedSet(expanded) {
  if (expanded instanceof Set || Array.isArray(expanded)) return new Set(expanded);
  if (expanded && typeof expanded === 'object') {
    const prototype = Object.getPrototypeOf(expanded);
    if (prototype === Object.prototype || prototype === null) {
      return new Set(Object.keys(expanded).filter((key) => expanded[key]));
    }
  }
  return new Set();
}

function CompetencyBlock({ block, childrenByParent, isBlockExpanded, expandedIds, onToggle, depth = 0 }) {
  const children = childrenByParent.get(block.id) || [];
  const competencies = block.competencies || [];

  return (
    <>
      <section className="border-b border-[#E5E7EB] last:border-b-0">
        <button
          type="button"
          aria-expanded={isBlockExpanded}
          onClick={() => onToggle(block.id)}
          className={`flex min-h-[58px] w-full items-center gap-2 px-3 text-left text-[14px] font-medium text-[#191A1C] transition-colors hover:bg-[#F9F9FA] ${
            depth === 0 && isBlockExpanded ? 'bg-[#F7F7F9]' : ''
          }`}
          style={{ paddingLeft: `${12 + depth * 24}px` }}
        >
          <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6C7382]">
            {isBlockExpanded ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          </span>
          <span className="min-w-0 flex-1">{block.name}</span>
          {depth === 0 && (
            <span className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[11px] font-normal text-[#191A1C]">
              Раздел верхнего уровня
            </span>
          )}
        </button>
      </section>
      {isBlockExpanded && (
        <div>
          {competencies.map((competency) => (
            <div
              key={competency.id}
              className="flex min-h-[48px] items-center border-b border-[#E5E7EB] px-4 text-[13px] text-[#191A1C] last:border-b-0"
              style={{ paddingLeft: `${36 + depth * 24}px` }}
            >
              {competency.name}
            </div>
          ))}
          {children.map((child) => (
            <CompetencyBlock
              key={child.id}
              block={child}
              childrenByParent={childrenByParent}
              isBlockExpanded={isExpanded(expandedIds, child.id)}
              expandedIds={expandedIds}
              onToggle={onToggle}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </>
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

  const [expanded, setExpanded] = useState(() => new Set(roots.slice(0, 1).map((block) => block.id)));
  const initializedExpansion = useRef(roots.length > 0);
  const firstRootId = roots[0]?.id;

  useEffect(() => {
    if (!initializedExpansion.current && firstRootId != null) {
      setExpanded(new Set([firstRootId]));
      initializedExpansion.current = true;
    }
  }, [firstRootId]);

  const toggleBlock = (blockId) => {
    setExpanded((current) => {
      const next = toExpandedSet(current);
      if (isExpanded(current, blockId)) {
        next.delete(blockId);
        next.delete(String(blockId));
      }
      else next.add(blockId);
      return next;
    });
  };

  return (
    <div className="border-y border-[#E5E7EB]">
      {roots.map((block) => (
        <CompetencyBlock
          key={block.id}
          block={block}
          childrenByParent={childrenByParent}
          isBlockExpanded={isExpanded(expanded, block.id)}
          expandedIds={expanded}
          onToggle={toggleBlock}
        />
      ))}
    </div>
  );
}
