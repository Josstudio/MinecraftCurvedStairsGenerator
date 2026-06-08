import { labelBlock, shulkerColors, shulkerPalette, slabBlocks, solidBlocks, stairBlocks } from "./blocks.js";
import { commands, downloadMcfunction } from "./exporter.js";
import { calculateMaterials } from "./materialsCalculator.js";
import { PlanPreview } from "./preview2D.js";
import { Preview3D } from "./preview3D.js";
import { generateStaircase } from "./staircaseGenerator.js";
import { planShulkers } from "./shulkerPlanner.js";
import { validateStaircase } from "./validator.js";

const $ = (id) => document.getElementById(id);

const fields = [
  "stairType",
  "originX",
  "originY",
  "originZ",
  "innerRadius",
  "widthBlocks",
  "totalHeight",
  "turns",
  "startAngle",
  "endAngle",
  "useSlabs",
  "addFrame",
  "addFill",
  "stairBlock",
  "slabBlock",
  "frameBlock",
  "fillBlock",
  "shulkerColor"
];

const state = {
  direction: "ccw",
  zoom: 1,
  model: null,
  validation: null,
  materials: null,
  shulkers: null
};

function fillSelect(select, values) {
  select.innerHTML = values
    .map((value) => `<option value="${value}">${labelBlock(value)}</option>`)
    .join("");
}

function initControls() {
  fillSelect($("stairBlock"), stairBlocks);
  fillSelect($("slabBlock"), slabBlocks);
  fillSelect($("frameBlock"), solidBlocks);
  fillSelect($("fillBlock"), solidBlocks);
  fillSelect($("shulkerColor"), shulkerColors);
  $("stairBlock").value = "stone_brick_stairs";
  $("slabBlock").value = "smooth_stone_slab";
  $("frameBlock").value = "stone_bricks";
  $("fillBlock").value = "stone_bricks";
  $("shulkerColor").value = "purple";

  fields.forEach((id) => {
    $(id).addEventListener("input", update);
    $(id).addEventListener("change", update);
  });

  document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      state.direction = button.dataset.direction;
      document.querySelectorAll("[data-direction]").forEach((item) => item.classList.toggle("active", item === button));
      update();
    });
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-view]").forEach((item) => item.classList.toggle("active", item === button));
      document.querySelectorAll(".view-pane").forEach((pane) => pane.classList.toggle("active", pane.id === button.dataset.view));
      preview3D.resize();
      planPreview.resize();
    });
  });

  $("zoomIn").addEventListener("click", () => {
    state.zoom += 0.15;
    planPreview.setZoom(state.zoom);
    $("zoomLabel").textContent = `${Math.round(state.zoom * 100)}%`;
  });

  $("zoomOut").addEventListener("click", () => {
    state.zoom -= 0.15;
    planPreview.setZoom(state.zoom);
    $("zoomLabel").textContent = `${Math.round(state.zoom * 100)}%`;
  });

  $("copyCommands").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("commandsOutput").value);
    $("statusPill").textContent = "Commands copied";
  });

  $("downloadMcfunction").addEventListener("click", () => {
    downloadMcfunction("curved_staircase.mcfunction", $("commandsOutput").value);
  });
}

function readConfig() {
  return {
    type: $("stairType").value,
    direction: state.direction,
    originX: Number($("originX").value),
    originY: Number($("originY").value),
    originZ: Number($("originZ").value),
    innerRadius: Number($("innerRadius").value),
    width: Number($("widthBlocks").value),
    totalHeight: Number($("totalHeight").value),
    turns: Number($("turns").value),
    startAngle: Number($("startAngle").value),
    endAngle: Number($("endAngle").value),
    useSlabs: $("useSlabs").checked,
    addFrame: $("addFrame").checked,
    addFill: $("addFill").checked,
    stairBlock: $("stairBlock").value,
    slabBlock: $("slabBlock").value,
    frameBlock: $("frameBlock").value,
    fillBlock: $("fillBlock").value
  };
}

function update() {
  const model = generateStaircase(readConfig());
  const validation = validateStaircase(model);
  const materials = calculateMaterials(model.blocks);
  const shulkers = planShulkers(materials);

  state.model = model;
  state.validation = validation;
  state.materials = materials;
  state.shulkers = shulkers;

  planPreview.setModel(model);
  preview3D.setModel(model);
  renderMetrics(model, validation, shulkers);
  renderValidation(validation);
  renderMaterials(materials);
  renderShulkers(shulkers);
  $("commandsOutput").value = commands(model.blocks);
  $("statusPill").textContent = validation.isFunctional ? "Functional" : "Needs changes";
}

function renderMetrics(model, validation, shulkers) {
  const data = [
    ["Height", `${model.stats.totalHeight} blocks`],
    ["Length", `${model.stats.arcLength.toFixed(1)} blocks`],
    ["Radius", `${model.stats.innerRadius}-${model.stats.outerRadius}`],
    ["Width", `${model.stats.width} blocks`],
    ["Slope", validation.slope.toFixed(2)],
    ["Blocks", model.stats.blockCount],
    ["Stairs", model.stats.stepCount],
    ["Slabs", model.stats.slabCount],
    ["Shulkers", shulkers.shulkerCount]
  ];
  $("metrics").innerHTML = data.map(([key, value]) => `<dt>${key}</dt><dd>${value}</dd>`).join("");
}

function renderValidation(validation) {
  $("validationList").innerHTML = validation.messages
    .map((message) => `<div class="validation-item ${message.level}">${message.text}</div>`)
    .join("");
}

function renderMaterials(materials) {
  $("materialsList").innerHTML = materials
    .map((material) => {
      const stacks = material.stacks
        ? `${material.stacks} stack${material.stacks === 1 ? "" : "s"}${material.remainder ? ` + ${material.remainder}` : ""}`
        : `${material.remainder}`;
      const checklist = material.checklist
        .map((qty, index) => `
          <label class="checkline">
            <input type="checkbox" data-material="${material.blockId}" data-stack="${index}">
            ${qty} ${labelBlock(material.blockId)}
          </label>
        `)
        .join("");
      return `
        <div class="material-group">
          <div class="material-title"><span>${labelBlock(material.blockId)}</span><span>${material.count} (${stacks})</span></div>
          ${checklist}
        </div>
      `;
    })
    .join("");
}

function renderShulkers(plan) {
  const color = $("shulkerColor").value;
  $("shulkerSummary").textContent = `${plan.shulkerCount} shulker(s), ${plan.totalSlots} occupied stack slot(s). Showing shulker 1.`;
  const first = plan.shulkers[0] || [];
  const slots = Array.from({ length: 27 }, (_, index) => first[index]);
  $("shulkerGrid").style.background = shulkerPalette[color];
  $("shulkerGrid").innerHTML = slots
    .map((slot) => `<div class="slot" title="${slot ? labelBlock(slot.blockId) : "Empty"}">${slot ? slot.quantity : ""}</div>`)
    .join("");
}

const planPreview = new PlanPreview($("planCanvas"), (cell) => {
  $("originX").value = cell.x;
  $("originZ").value = cell.z;
  update();
});

const preview3D = new Preview3D($("threeMount"));

window.addEventListener("resize", () => {
  planPreview.resize();
  preview3D.resize();
});

initControls();
planPreview.resize();
preview3D.resize();
update();
