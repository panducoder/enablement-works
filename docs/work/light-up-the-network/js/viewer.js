// Holographic product viewer: wireframe models built from primitives, with projected hotspots.
import * as THREE from 'three';

function holo(color) {
  return {
    edge: new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 }),
    fill: new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    bright: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    glow: new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
  };
}
function boxAt(g, M, w, h, d, x, y, z, edges = true) {
  const geo = new THREE.BoxGeometry(w, h, d), m = new THREE.Mesh(geo, M.fill);
  m.position.set(x, y, z);
  if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), M.edge));
  g.add(m); return m;
}

function buildER800(M) {
  const g = new THREE.Group();
  boxAt(g, M, 2.6, 0.36, 1.5, 0, 0, 0);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 18; c++) {
    boxAt(g, M, 0.1, 0.07, 0.05, -1.15 + c * 0.125, 0.06 - r * 0.12, 0.76);
    if ((c + r) % 3 === 0) { const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), M.bright); led.position.set(-1.15 + c * 0.125, 0.105 - r * 0.12, 0.79); g.add(led); }
  }
  for (let i = 0; i < 6; i++) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.1, 24), M.glow); ring.position.set(-1.0 + i * 0.4, 0, -0.76); ring.rotation.y = Math.PI; g.add(ring); }
  const fins = []; for (let i = 0; i < 22; i++) { const x = -1.2 + i * 0.115; fins.push(new THREE.Vector3(x, 0.19, -0.6), new THREE.Vector3(x, 0.19, 0.5)); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(fins), M.edge));
  boxAt(g, M, 0.3, 0.2, 0.1, -1.1, 0, 0.78);
  return g;
}
function buildSC5(M) {
  const g = new THREE.Group();
  const cyl = new THREE.CylinderGeometry(0.42, 0.46, 1.5, 32, 1, true);
  const c = new THREE.Mesh(cyl, M.fill); c.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.42, 0.46, 1.5, 16)), M.edge)); g.add(c);
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.5 - i * 0.004, 0.012, 6, 48), M.glow); t.rotation.x = Math.PI / 2; t.position.y = -0.6 + i * 0.2; g.add(t); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.fill); dome.position.y = 0.75;
  dome.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(0.42, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)), M.edge)); g.add(dome);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), M.bright); tip.position.y = 1.2; g.add(tip);
  boxAt(g, M, 0.3, 0.9, 0.12, 0, -0.1, -0.55);
  boxAt(g, M, 0.12, 0.12, 0.4, 0, 0.2, -0.75);
  return g;
}
function buildOLTX(M) {
  const g = new THREE.Group();
  boxAt(g, M, 1.8, 1.9, 1.1, 0, 0, 0);
  for (let i = 0; i < 10; i++) {
    boxAt(g, M, 0.12, 1.3, 0.08, -0.72 + i * 0.16, -0.12, 0.56);
    for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), (i + k) % 4 ? M.glow : M.bright); p.position.set(-0.72 + i * 0.16, 0.4 - k * 0.18, 0.61); g.add(p); }
  }
  boxAt(g, M, 1.7, 0.22, 0.08, 0, 0.78, 0.56);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.08, 20), M.glow); r.position.set(-0.6 + i * 0.4, 0.78, 0.61); g.add(r); }
  return g;
}
const BUILD = { er800: buildER800, sc5: buildSC5, oltx: buildOLTX };

export class ProductViewer {
  constructor(container) {
    this.el = container;
    this.canvas = document.createElement('canvas'); container.prepend(this.canvas);
    this.r = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(32, 4 / 3, 0.1, 50); this.cam.position.set(0, 1.1, 5.2); this.cam.lookAt(0, 0, 0);
    this.pivot = new THREE.Group(); this.scene.add(this.pivot);
    // floor grid + scan plane
    const grid = new THREE.GridHelper(6, 24, 0x1d4a80, 0x0d2440); grid.position.y = -1.1; grid.material.transparent = true; grid.material.opacity = 0.5; this.scene.add(grid);
    this.scan = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ color: 0x36e1ff, transparent: true, opacity: 0.06, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.scan.rotation.x = Math.PI / 2; this.scene.add(this.scan);
    const pp = []; for (let i = 0; i < 300; i++) pp.push((Math.random() - 0.5) * 6, Math.random() * 3 - 1, (Math.random() - 0.5) * 6);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
    this.dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x7fdcff, size: 0.02, transparent: true, opacity: 0.6 })); this.scene.add(this.dust);
    this.rotY = 0.6; this.rotX = 0.15; this.drag = null; this.idle = 0; this.hotspots = [];
    this.canvas.addEventListener('pointerdown', e => { this.drag = { x: e.clientX, y: e.clientY }; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener('pointermove', e => { if (!this.drag) return; this.rotY += (e.clientX - this.drag.x) * 0.01; this.rotX = Math.max(-0.5, Math.min(0.8, this.rotX + (e.clientY - this.drag.y) * 0.006)); this.drag = { x: e.clientX, y: e.clientY }; this.idle = 0; });
    this.canvas.addEventListener('pointerup', () => { this.drag = null; });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(container);
    this.resize();
    this.t = 0; this.alive = true; window.__viewer = this; // exposed for automated visual tests
    const loop = () => { if (!this.alive) return; if (!this.el.isConnected) { this.dispose(); return; } requestAnimationFrame(loop); this.frame(1 / 60); };
    requestAnimationFrame(loop);
  }
  resize() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  show(product, hotspots) {
    if (this.model) this.pivot.remove(this.model);
    const M = holo(new THREE.Color(product.color));
    this.model = BUILD[product.id](M); this.pivot.add(this.model);
    this.scan.material.color.set(product.color);
    this.hotspots = hotspots; // [{ el, pos:[x,y,z] }]
    this.model.scale.setScalar(0.01); this.grow = 0;
  }
  frame(dt) {
    this.t += dt; this.idle += dt;
    if (!this.drag && this.idle > 1.5) this.rotY += dt * 0.35;
    this.pivot.rotation.set(this.rotX, this.rotY, 0);
    if (this.model && this.grow < 1) { this.grow = Math.min(1, this.grow + dt * 1.8); const e = 1 - Math.pow(1 - this.grow, 3); this.model.scale.setScalar(e); }
    this.scan.position.y = Math.sin(this.t * 1.2) * 1.0;
    this.dust.rotation.y = this.t * 0.03;
    this.r.render(this.scene, this.cam);
    const w = this.el.clientWidth, h = this.el.clientHeight;
    this.pivot.updateMatrixWorld();
    for (const hs of this.hotspots) {
      const v = new THREE.Vector3(...hs.pos).applyMatrix4(this.pivot.matrixWorld);
      const back = v.z < -0.15;
      const p = v.clone().project(this.cam);
      hs.el.style.left = ((p.x + 1) / 2 * w) + 'px'; hs.el.style.top = ((1 - p.y) / 2 * h) + 'px';
      hs.el.classList.toggle('back', back);
    }
  }
  dispose() { this.alive = false; this.ro.disconnect(); this.r.dispose(); }
}
