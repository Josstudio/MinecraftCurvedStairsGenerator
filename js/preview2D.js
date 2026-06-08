import { blockPalette } from "./blocks.js";

export class PlanPreview {
  constructor(canvas, onCenterPick) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.zoom = 1;
    this.pan = { x: 0, y: 0 };
    this.model = null;
    this.dragStart = null;
    this.onCenterPick = onCenterPick;

    canvas.addEventListener("pointerdown", (event) => this.handlePointerDown(event));
    canvas.addEventListener("pointermove", (event) => this.handlePointerMove(event));
    canvas.addEventListener("pointerup", () => { this.dragStart = null; });
    canvas.addEventListener("pointerleave", () => { this.dragStart = null; });
  }

  setZoom(zoom) {
    this.zoom = Math.min(2.4, Math.max(0.45, zoom));
    this.render();
  }

  setModel(model) {
    this.model = model;
    this.render();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(320, Math.floor(rect.width * ratio));
    this.canvas.height = Math.max(320, Math.floor(rect.height * ratio));
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.render();
  }

  handlePointerDown(event) {
    if (event.button !== 0) return;
    if (event.shiftKey) {
      this.dragStart = { x: event.clientX, y: event.clientY, pan: { ...this.pan } };
      return;
    }
    const cell = this.screenToCell(event);
    this.onCenterPick(cell);
  }

  handlePointerMove(event) {
    if (!this.dragStart) return;
    this.pan.x = this.dragStart.pan.x + (event.clientX - this.dragStart.x);
    this.pan.y = this.dragStart.pan.y + (event.clientY - this.dragStart.y);
    this.render();
  }

  screenToCell(event) {
    const rect = this.canvas.getBoundingClientRect();
    const size = 24 * this.zoom;
    const cx = rect.width / 2 + this.pan.x;
    const cy = rect.height / 2 + this.pan.y;
    return {
      x: Math.round((event.clientX - rect.left - cx) / size),
      z: Math.round((event.clientY - rect.top - cy) / size)
    };
  }

  render() {
    const ctx = this.ctx;
    const rect = this.canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "#1d241a";
    ctx.fillRect(0, 0, rect.width, rect.height);

    const size = 24 * this.zoom;
    const originX = rect.width / 2 + this.pan.x;
    const originY = rect.height / 2 + this.pan.y;
    const minX = Math.floor(-originX / size) - 1;
    const maxX = Math.ceil((rect.width - originX) / size) + 1;
    const minZ = Math.floor(-originY / size) - 1;
    const maxZ = Math.ceil((rect.height - originY) / size) + 1;

    ctx.strokeStyle = "rgba(180, 190, 150, 0.22)";
    ctx.lineWidth = 1;
    for (let x = minX; x <= maxX; x += 1) {
      const px = originX + x * size;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, rect.height);
      ctx.stroke();
    }
    for (let z = minZ; z <= maxZ; z += 1) {
      const py = originY + z * size;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(rect.width, py);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,.36)";
    ctx.beginPath();
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, rect.height);
    ctx.moveTo(0, originY);
    ctx.lineTo(rect.width, originY);
    ctx.stroke();

    if (!this.model) return;
    const center = this.model.config;
    const sorted = [...this.model.blocks].sort((a, b) => a.y - b.y);
    for (const block of sorted) {
      const px = originX + (block.x - center.originX) * size;
      const py = originY + (block.z - center.originZ) * size;
      ctx.fillStyle = blockPalette[block.blockId] || "#999";
      ctx.fillRect(px - size / 2 + 1, py - size / 2 + 1, size - 2, size - 2);
      ctx.fillStyle = "rgba(0,0,0,.28)";
      ctx.fillRect(px - size / 2 + 1, py + size / 8, size - 2, size / 3);
      ctx.fillStyle = "#fff8cf";
      ctx.font = `${Math.max(9, size * 0.32)}px Arial`;
      ctx.textAlign = "center";
      ctx.fillText(String(block.y), px, py + 4);
    }

    ctx.fillStyle = "#f4e35c";
    ctx.beginPath();
    ctx.arc(originX, originY, Math.max(4, size * 0.18), 0, Math.PI * 2);
    ctx.fill();
  }
}
