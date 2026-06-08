export function planShulkers(materials) {
  const slots = [];
  for (const material of materials) {
    for (const quantity of material.checklist) {
      slots.push({ blockId: material.blockId, quantity });
    }
  }

  const shulkers = [];
  for (let i = 0; i < slots.length; i += 27) {
    shulkers.push(slots.slice(i, i + 27));
  }

  return {
    shulkerCount: Math.max(1, shulkers.length),
    shulkers: shulkers.length ? shulkers : [[]],
    totalSlots: slots.length
  };
}
