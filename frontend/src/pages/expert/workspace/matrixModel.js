export function descendantIds(blocks, rootId) {
  const found = new Set([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const block of blocks) if (found.has(block.parent_id) && !found.has(block.id)) {
      found.add(block.id);
      changed = true;
    }
  }
  return found;
}

export function visibleBlockIds(blocks, competencies) {
  const byId = new Map(blocks.map((block) => [block.id, block]));
  const visible = new Set();
  for (const competency of competencies) {
    let id = competency.block_id;
    while (id != null && !visible.has(id)) {
      visible.add(id);
      id = byId.get(id)?.parent_id;
    }
  }
  return visible;
}
