export function blockState(block) {
  if (block.type === "stair") {
    return `minecraft:${block.blockId}[facing=${block.facing || "east"},half=bottom,shape=straight]`;
  }
  if (block.type === "slab") {
    return `minecraft:${block.blockId}[type=${block.half ? "top" : "bottom"}]`;
  }
  return `minecraft:${block.blockId}`;
}

export function coordinateList(blocks) {
  return blocks
    .map((block) => `${block.x} ${block.y} ${block.z} ${blockState(block)}`)
    .join("\n");
}

export function commands(blocks) {
  return blocks
    .map((block) => `/setblock ${block.x} ${block.y} ${block.z} ${blockState(block)}`)
    .join("\n");
}

export function downloadMcfunction(filename, commandText) {
  const blob = new Blob([commandText.replaceAll("/setblock", "setblock")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
