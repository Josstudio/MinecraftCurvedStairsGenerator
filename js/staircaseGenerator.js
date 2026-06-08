import { angleForType, arcLengthBlocks, cellsOnArc, dedupeBlocks, directionFromAngle } from "./geometry.js";

export function generateStaircase(config) {
  const sweepAngle = angleForType(config.type, config.startAngle, config.endAngle, config.turns);
  const clockwise = config.direction === "cw";
  const center = {
    x: Number(config.originX),
    y: Number(config.originY),
    z: Number(config.originZ)
  };
  const innerRadius = Math.max(1, Number(config.innerRadius));
  const width = Math.max(1, Number(config.width));
  const totalHeight = Math.max(1, Number(config.totalHeight));
  const cells = cellsOnArc({
    innerRadius,
    width,
    startAngle: Number(config.startAngle),
    sweepAngle,
    clockwise
  });

  const maxProgress = Math.max(...cells.map((cell) => cell.progress), 1);
  const blocks = [];
  const pathByStep = new Map();

  for (const cell of cells) {
    const vertical = (cell.progress / maxProgress) * totalHeight;
    const fullY = Math.floor(vertical);
    const half = config.useSlabs && vertical - fullY >= 0.5;
    const y = center.y + Math.min(totalHeight, fullY);
    const x = center.x + cell.x;
    const z = center.z + cell.z;
    const isWalkLane = Math.abs(cell.radial - (innerRadius + (width - 1) / 2)) <= 0.55;
    const type = half ? "slab" : "stair";
    const blockId = half ? config.slabBlock : config.stairBlock;
    const facing = directionFromAngle(cell.angle + (clockwise ? -90 : 90));

    blocks.push({
      x,
      y,
      z,
      type,
      blockId,
      facing,
      half,
      progress: cell.progress,
      radial: cell.radial,
      isWalkLane
    });

    if (config.addFill) {
      for (let fillY = center.y; fillY < y; fillY += 1) {
        blocks.push({ x, y: fillY, z, type: "fill", blockId: config.fillBlock });
      }
    }

    if (isWalkLane) {
      const stepIndex = Math.round(cell.progress * 1000);
      if (!pathByStep.has(stepIndex)) {
        pathByStep.set(stepIndex, { x, y, z, half, progress: cell.progress });
      }
    }
  }

  if (config.addFrame) {
    const frameInner = innerRadius + width;
    const frameCells = cellsOnArc({
      innerRadius: frameInner,
      width: 1,
      startAngle: Number(config.startAngle),
      sweepAngle,
      clockwise
    });

    for (const cell of frameCells) {
      const y = center.y + Math.floor((cell.progress / maxProgress) * totalHeight);
      blocks.push({
        x: center.x + cell.x,
        y,
        z: center.z + cell.z,
        type: "frame",
        blockId: config.frameBlock,
        progress: cell.progress
      });
    }
  }

  const deduped = dedupeBlocks(blocks);
  const path = [...pathByStep.values()].sort((a, b) => a.progress - b.progress);
  const arcLength = arcLengthBlocks(innerRadius, width, sweepAngle);

  return {
    config,
    blocks: deduped,
    path,
    stats: {
      arcLength,
      sweepAngle,
      innerRadius,
      outerRadius: innerRadius + width - 1,
      width,
      totalHeight,
      stepCount: deduped.filter((block) => block.type === "stair").length,
      slabCount: deduped.filter((block) => block.type === "slab").length,
      blockCount: deduped.length
    }
  };
}
