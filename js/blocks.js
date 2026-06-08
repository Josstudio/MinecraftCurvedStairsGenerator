export const stairBlocks = [
  "oak_stairs",
  "spruce_stairs",
  "stone_brick_stairs",
  "deepslate_brick_stairs",
  "polished_blackstone_brick_stairs",
  "quartz_stairs"
];

export const slabBlocks = [
  "stone_slab",
  "smooth_stone_slab",
  "oak_slab",
  "spruce_slab",
  "deepslate_tile_slab",
  "polished_blackstone_slab"
];

export const solidBlocks = [
  "stone_bricks",
  "deepslate_bricks",
  "polished_blackstone_bricks",
  "smooth_stone",
  "oak_planks",
  "spruce_planks"
];

export const shulkerColors = [
  "white",
  "light_gray",
  "gray",
  "black",
  "brown",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "cyan",
  "light_blue",
  "blue",
  "purple",
  "magenta",
  "pink"
];

export const blockPalette = {
  oak_stairs: "#a87946",
  spruce_stairs: "#6d4d2d",
  stone_brick_stairs: "#77776f",
  deepslate_brick_stairs: "#41434a",
  polished_blackstone_brick_stairs: "#2c2630",
  quartz_stairs: "#d7d0bd",
  stone_slab: "#8a8a84",
  smooth_stone_slab: "#a6a5a0",
  oak_slab: "#bd9254",
  spruce_slab: "#7b5832",
  deepslate_tile_slab: "#383b42",
  polished_blackstone_slab: "#302a34",
  stone_bricks: "#77776f",
  deepslate_bricks: "#41434a",
  polished_blackstone_bricks: "#2c2630",
  smooth_stone: "#a6a5a0",
  oak_planks: "#bd9254",
  spruce_planks: "#7b5832"
};

export const shulkerPalette = {
  white: "#e7e7dc",
  light_gray: "#9d9d97",
  gray: "#44464a",
  black: "#151519",
  brown: "#6b4227",
  red: "#9d2f2e",
  orange: "#d77922",
  yellow: "#d7b63b",
  lime: "#7dbd35",
  green: "#456c2e",
  cyan: "#287f85",
  light_blue: "#5fa6d6",
  blue: "#334cb1",
  purple: "#7436a8",
  magenta: "#b84bbd",
  pink: "#d882a7"
};

export function labelBlock(id) {
  return id.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
}
