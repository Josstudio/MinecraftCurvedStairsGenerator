export function calculateMaterials(blocks) {
  const totals = new Map();
  for (const block of blocks) {
    totals.set(block.blockId, (totals.get(block.blockId) || 0) + 1);
  }

  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([blockId, count]) => ({
      blockId,
      count,
      stacks: Math.floor(count / 64),
      remainder: count % 64,
      checklist: splitStacks(count)
    }));
}

export function splitStacks(count) {
  const stacks = [];
  let remaining = count;
  while (remaining > 0) {
    const qty = Math.min(64, remaining);
    stacks.push(qty);
    remaining -= qty;
  }
  return stacks;
}
