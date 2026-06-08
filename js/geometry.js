export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function normalizeAngle(deg) {
  return ((deg % 360) + 360) % 360;
}

export function angleForType(type, customStart, customEnd, turns = 1) {
  const map = {
    quarter: 90,
    half: 180,
    threeQuarter: 270,
    full: 360
  };
  if (type === "custom") {
    return Number(customEnd) - Number(customStart);
  }
  if (type === "spiral") {
    return 360 * Number(turns || 1);
  }
  return map[type] || 180;
}

export function uniqueKey(pos) {
  return `${pos.x},${pos.y},${pos.z}`;
}

export function dedupeBlocks(blocks) {
  const seen = new Map();
  for (const block of blocks) {
    seen.set(uniqueKey(block), block);
  }
  return [...seen.values()];
}

export function directionFromAngle(angleDeg) {
  const a = normalizeAngle(angleDeg);
  if (a >= 45 && a < 135) return "south";
  if (a >= 135 && a < 225) return "west";
  if (a >= 225 && a < 315) return "north";
  return "east";
}

export function cellsOnArc({ innerRadius, width, startAngle, sweepAngle, clockwise }) {
  const outerRadius = innerRadius + width - 1;
  const radius = innerRadius + (width - 1) / 2;
  const arcLength = Math.max(1, Math.abs(degToRad(sweepAngle)) * radius);
  const steps = Math.max(2, Math.ceil(arcLength * 1.45));
  const blocks = [];
  const cellAngles = new Map();
  const sign = clockwise ? -1 : 1;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = Number(startAngle) + sign * Math.abs(sweepAngle) * t;
    const rad = degToRad(angle);
    for (let r = innerRadius; r <= outerRadius; r += 1) {
      const x = Math.round(Math.cos(rad) * r);
      const z = Math.round(Math.sin(rad) * r);
      const key = `${x},${z}`;
      if (!cellAngles.has(key)) {
        cellAngles.set(key, angle);
        blocks.push({ x, z, angle, progress: t, radial: r });
      }
    }
  }

  blocks.sort((a, b) => a.progress - b.progress || a.radial - b.radial);
  return blocks;
}

export function arcLengthBlocks(innerRadius, width, sweepAngle) {
  const radius = innerRadius + (width - 1) / 2;
  return Math.abs(degToRad(sweepAngle)) * radius;
}
