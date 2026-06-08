import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { blockPalette } from "./blocks.js";

export class Preview3D {
  constructor(mount) {
    this.mount = mount;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#1d241a");
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    this.camera.position.set(16, 18, 22);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.mount.appendChild(this.renderer.domElement);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x2b321f, 2.2));
    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(8, 14, 10);
    this.scene.add(light);
    this.animate();
  }

  resize() {
    const rect = this.mount.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(rect.width, rect.height, false);
  }

  setModel(model) {
    this.group.clear();
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const origin = model.config;
    for (const block of model.blocks) {
      const material = new THREE.MeshStandardMaterial({
        color: blockPalette[block.blockId] || "#888",
        roughness: 0.78
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(block.x - origin.originX, block.y - origin.originY, block.z - origin.originZ);
      this.group.add(mesh);
    }

    const grid = new THREE.GridHelper(48, 48, 0x9da982, 0x3e4738);
    grid.position.y = -0.51;
    this.group.add(grid);
    this.controls.target.set(0, model.stats.totalHeight / 2, 0);
    this.camera.position.set(
      model.stats.outerRadius + 10,
      model.stats.totalHeight + 10,
      model.stats.outerRadius + 14
    );
    this.controls.update();
    this.resize();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
