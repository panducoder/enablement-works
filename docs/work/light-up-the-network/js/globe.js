// The command map: a dotted Three.js globe whose regions light up as missions are completed.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { isLand } from './land.js';
import { REGIONS } from './content.js';

const DEG = Math.PI / 180;
export function ll2v(lat, lon, r = 1) {
  const phi = (90 - lat) * DEG, th = (lon + 180) * DEG;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}
function angDist(lat1, lon1, lat2, lon2) {
  const a = ll2v(lat1, lon1), b = ll2v(lat2, lon2);
  return Math.acos(Math.min(1, Math.max(-1, a.dot(b))));
}
const lerp = (a, b, t) => a + (b - a) * t;

const LAYOUTS = {
  boot:    { d: { p: [0, -0.05, 0], s: 0.82, g: 0.85 }, m: { p: [0, 0.15, 0], s: 0.62, g: 0.85 } },
  hub:     { d: { p: [0.28, -0.05, 0], s: 0.98, g: 1 }, m: { p: [0, 0.55, 0], s: 0.6, g: 1 } },
  mission: { d: { p: [2.2, -0.35, -1.6], s: 1, g: 0.55 }, m: { p: [0, 1.9, -1.8], s: 1, g: 0.45 } },
  boss:    { d: { p: [0, 0, -4.5], s: 1.3, g: 0.35 }, m: { p: [0, 0.6, -4], s: 1.2, g: 0.3 } },
  final:   { d: { p: [0, -0.02, 0], s: 1.08, g: 1 }, m: { p: [0, 0.35, 0], s: 0.7, g: 1 } },
};

export class Globe {
  constructor(canvas) {
    this.canvas = canvas;
    this.mobile = window.matchMedia('(max-width: 700px)').matches;
    this.lowPower = this.mobile || (navigator.hardwareConcurrency || 8) <= 4;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lowPower, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.lowPower ? 1.5 : 2));
    r.setClearColor(0x02040a, 1);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    this.camera.position.set(0, 0, 4.6);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.globe = new THREE.Group(); this.root.add(this.globe);
    this.rot = { x: 0.35, y: 0, tx: 0.35, ty: 0 };
    this.levels = {}; this.levelTargets = {};
    REGIONS.forEach(rg => { this.levels[rg.id] = 0; this.levelTargets[rg.id] = 0; });
    this.all = 0; this.allTarget = 0;
    this.layout = { p: [0, 0, 0], s: 0.82, g: 0.85 }; this.layoutTarget = this.layout;
    this.frameCbs = []; this.bloomBoost = 0; this.lastInteract = 0; this.locked = false; this.autoSpeed = 0.045;
    this._build();
    this._post();
    this._events();
    this.resize();
    this.clock = new THREE.Clock(); // simple frame timer
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _build() {
    const g = this.globe;
    // inner sphere with a soft rim
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 64), new THREE.ShaderMaterial({
      uniforms: { uG: { value: 1 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uG; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.5); vec3 c = mix(vec3(0.01,0.025,0.06), vec3(0.05,0.2,0.38), f*0.45); gl_FragColor = vec4(c*uG, 1.0); }`,
    }));
    g.add(inner); this.innerMat = inner.material;

    // atmosphere
    const atm = new THREE.Mesh(new THREE.SphereGeometry(1.14, 64, 64), new THREE.ShaderMaterial({
      uniforms: { uG: { value: 1 }, uC: { value: new THREE.Color(0x36e1ff) } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uG; uniform vec3 uC; varying vec3 vN; void main(){ float i = min(1.0, pow(max(0.0, 0.74 - dot(vN, vec3(0.,0.,1.))), 2.2) * 0.32); gl_FragColor = vec4(uC, 1.0) * i * uG; }`,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    }));
    this.root.add(atm); this.atmMat = atm.material;

    // graticule
    const gp = [];
    for (let lat = -60; lat <= 60; lat += 30) for (let lon = -180; lon < 180; lon += 3) { gp.push(ll2v(lat, lon, 1.003), ll2v(lat, lon + 3, 1.003)); }
    for (let lon = -180; lon < 180; lon += 30) for (let lat = -84; lat < 84; lat += 3) { gp.push(ll2v(lat, lon, 1.003), ll2v(lat + 3, lon, 1.003)); }
    const grat = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gp), new THREE.LineBasicMaterial({ color: 0x1d4a80, transparent: true, opacity: 0.18, depthWrite: false }));
    g.add(grat); this.gratMat = grat.material;

    // land dots
    const N = this.lowPower ? 14000 : 26000, pos = [], reg = [], dist = [], rnd = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const raw = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = golden * i;
      const lat = Math.asin(y) / DEG, lon = ((Math.atan2(Math.sin(th) * rr, Math.cos(th) * rr) / DEG) + 540) % 360 - 180;
      if (!isLand(lat, lon)) continue;
      let ri = 5, best = 1e9;
      if (lat > -60) REGIONS.forEach((rg, k) => { const d = angDist(lat, lon, rg.lat, rg.lon); if (d < best) { best = d; ri = k; } });
      raw.push({ lat, lon, ri, d: ri === 5 ? 0.5 : best });
    }
    const maxD = [0, 0, 0, 0, 0, 1];
    raw.forEach(p => { if (p.ri < 5) maxD[p.ri] = Math.max(maxD[p.ri], p.d); });
    raw.forEach(p => { const v = ll2v(p.lat, p.lon, 1.0); pos.push(v.x, v.y, v.z); reg.push(p.ri); dist.push(p.ri === 5 ? Math.random() : p.d / maxD[p.ri]); rnd.push(Math.random()); });
    this.dotCount = raw.length;
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    dg.setAttribute('aRegion', new THREE.Float32BufferAttribute(reg, 1));
    dg.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1));
    dg.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1));
    this.dotMat = new THREE.ShaderMaterial({
      uniforms: { uLit: { value: [0, 0, 0, 0, 0, 0] }, uTime: { value: 0 }, uSize: { value: this.lowPower ? 5.0 : 4.4 }, uPR: { value: this.renderer.getPixelRatio() }, uG: { value: 1 },
        uDim: { value: new THREE.Color(0x1d3d6c) }, uA: { value: new THREE.Color(0x36e1ff) }, uB: { value: new THREE.Color(0xd9fbff) } },
      vertexShader: `
        attribute float aRegion; attribute float aDist; attribute float aRand;
        uniform float uLit[6]; uniform float uTime; uniform float uSize; uniform float uPR;
        varying float vLit; varying float vFront; varying float vFade; varying float vRand;
        void main(){
          int ri = int(aRegion + 0.5);
          float p = uLit[ri] * 1.1;
          float on = step(0.001, uLit[ri]);
          vLit = (1.0 - smoothstep(p - 0.08, p, aDist)) * on;
          vFront = exp(-pow((aDist - p) / 0.04, 2.0)) * on * (1.0 - step(0.999, uLit[ri]));
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * position);
          vFade = smoothstep(-0.05, 0.4, dot(n, normalize(-mv.xyz)));
          vRand = aRand;
          float tw = 0.7 + 0.3 * sin(uTime * 2.2 + aRand * 60.0);
          gl_PointSize = uSize * uPR * (1.0 + vLit * 0.3 * tw + vFront * 1.3) * (3.2 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uDim; uniform vec3 uA; uniform vec3 uB; uniform float uG;
        varying float vLit; varying float vFront; varying float vFade; varying float vRand;
        void main(){
          float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.2, d);
          vec3 col = mix(uDim, mix(uA, uB, vRand * vRand * 0.7), vLit) + vec3(0.5, 0.9, 1.0) * vFront * 0.7;
          float alpha = a * vFade * (0.5 + 0.45 * max(vLit, vFront)) * uG;
          gl_FragColor = vec4(col * (0.75 + vLit * 0.5 + vFront * 0.6), alpha);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    g.add(new THREE.Points(dg, this.dotMat));

    // arcs (per region: hub -> cities) and global hub-to-hub arcs
    const arcMat = (color) => new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uProg: { value: 0 }, uC: { value: new THREE.Color(color) }, uG: { value: 1 } },
      vertexShader: `attribute float aT; attribute float aOff; varying float vT; varying float vOff; varying float vFade;
        void main(){ vT = aT; vOff = aOff; vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*position); vFade = smoothstep(-0.25, 0.25, dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uTime; uniform float uProg; uniform vec3 uC; uniform float uG; varying float vT; varying float vOff; varying float vFade;
        void main(){ if (vT > uProg) discard; float pulse = smoothstep(0.82, 1.0, fract(vT * 1.4 - uTime * 0.45 + vOff)); float a = (0.38 + pulse * 0.95) * uG * mix(0.25, 1.0, vFade);
          gl_FragColor = vec4(uC * (1.0 + pulse * 2.5), a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const buildArcs = (pairs, lift) => {
      const pos = [], ts = [], offs = [];
      pairs.forEach(([a, b], k) => {
        const va = ll2v(a[0], a[1]), vb = ll2v(b[0], b[1]);
        const ang = va.angleTo(vb), segs = Math.max(16, Math.round(ang * 40)), off = Math.random();
        let prev = null;
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const v = new THREE.Vector3().copy(va).lerp(vb, t).normalize().multiplyScalar(1.004 + Math.sin(Math.PI * t) * (lift + ang * 0.18));
          if (prev) { pos.push(prev.v.x, prev.v.y, prev.v.z, v.x, v.y, v.z); ts.push(prev.t, t); offs.push(off, off); }
          prev = { v, t };
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
      geo.setAttribute('aOff', new THREE.Float32BufferAttribute(offs, 1));
      return geo;
    };
    this.arcMats = {};
    REGIONS.forEach(rg => {
      const pairs = rg.cities.map(c => [[rg.lat, rg.lon], c]);
      for (let i = 0; i < rg.cities.length - 1; i += 2) pairs.push([rg.cities[i], rg.cities[i + 1]]);
      const m = arcMat(0x7ff0ff); this.arcMats[rg.id] = m;
      g.add(new THREE.LineSegments(buildArcs(pairs, 0.03), m));
    });
    const hubPairs = [];
    for (let i = 0; i < REGIONS.length; i++) for (let j = i + 1; j < REGIONS.length; j++) hubPairs.push([[REGIONS[i].lat, REGIONS[i].lon], [REGIONS[j].lat, REGIONS[j].lon]]);
    this.globalArcMat = arcMat(0xffd27a);
    g.add(new THREE.LineSegments(buildArcs(hubPairs, 0.12), this.globalArcMat));

    // city nodes
    const cp = [], cr = [];
    REGIONS.forEach((rg, k) => { [[rg.lat, rg.lon], ...rg.cities].forEach((c, j) => { const v = ll2v(c[0], c[1], 1.006); cp.push(v.x, v.y, v.z); cr.push(k + (j === 0 ? 0.5 : 0)); }); });
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
    cg.setAttribute('aR', new THREE.Float32BufferAttribute(cr, 1));
    this.cityMat = new THREE.ShaderMaterial({
      uniforms: { uLit: { value: [0, 0, 0, 0, 0, 0] }, uTime: { value: 0 }, uPR: { value: this.renderer.getPixelRatio() }, uG: { value: 1 } },
      vertexShader: `attribute float aR; uniform float uLit[6]; uniform float uTime; uniform float uPR; varying float vOn; varying float vFade; varying float vHub;
        void main(){ int ri = int(floor(aR)); vHub = fract(aR) > 0.25 ? 1.0 : 0.0; vOn = smoothstep(0.5, 1.0, uLit[ri]); vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*position); vFade = smoothstep(0.0, 0.3, dot(n, normalize(-mv.xyz)));
          float pulse = 1.0 + 0.25 * sin(uTime * 3.0 + aR * 7.0); gl_PointSize = (vHub > 0.5 ? 26.0 : 15.0) * uPR * pulse * (3.2 / -mv.z) * (0.4 + vOn * 0.6); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uG; varying float vOn; varying float vFade; varying float vHub;
        void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float core = smoothstep(0.22, 0.0, d); float ring = smoothstep(0.06, 0.0, abs(d - 0.38)) * 0.8;
          vec3 c = mix(vec3(0.3, 0.5, 0.8), vHub > 0.5 ? vec3(1.0, 0.85, 0.5) : vec3(0.7, 1.0, 1.0), vOn);
          gl_FragColor = vec4(c * 1.6, (core + ring) * vFade * uG * (0.25 + vOn * 0.75)); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    g.add(new THREE.Points(cg, this.cityMat));

    // orbit rings with satellites
    this.sats = [];
    [[1.45, 0.45, 0.2], [1.7, -0.6, 1.1]].forEach(([rad, tilt, rotY], k) => {
      const ring = new THREE.Group(); ring.rotation.set(tilt, rotY, 0);
      const pts = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad)); }
      ring.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2a6aa8, transparent: true, opacity: 0.22, depthWrite: false })));
      const sat = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: k ? 0xb98cff : 0x9ff3ff }));
      ring.add(sat); this.sats.push({ sat, rad, speed: k ? 0.11 : 0.17, a: k * 2 });
      this.root.add(ring);
    });

    // stars
    const sp = []; for (let i = 0; i < 2200; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 40); sp.push(v.x, v.y, v.z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fc4ff, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false }));
    this.scene.add(this.stars);
  }

  _post() {
    if (this.lowPower) return;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.8, 0.5, 0.2);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  _events() {
    window.addEventListener('resize', () => this.resize());
    let drag = null;
    this.canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; this.lastInteract = performance.now(); });
    window.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
      this.rot.ty += dx * 0.006; this.rot.tx = Math.max(-1.1, Math.min(1.1, this.rot.tx + dy * 0.004));
      this.lastInteract = performance.now(); this.locked = false;
    });
    window.addEventListener('pointerup', () => { drag = null; });
    document.addEventListener('visibilitychange', () => { this.hidden = document.hidden; if (!this.hidden) requestAnimationFrame(this._loop); });
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.mobile = window.matchMedia('(max-width: 1100px)').matches;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = w / h < 0.8 ? 6.2 : 4.6;
    this.camera.updateProjectionMatrix();
    if (this.composer) { this.composer.setSize(w, h); }
    this.setLayout(this.layoutName || 'boot');
  }

  setLayout(name) {
    this.layoutName = name;
    const L = LAYOUTS[name] || LAYOUTS.hub;
    this.layoutTarget = this.mobile ? L.m : L.d;
  }

  setLevels(levels, instant) {
    for (const k in levels) { this.levelTargets[k] = levels[k]; if (instant) this.levels[k] = levels[k]; }
  }
  setAll(v, instant) { this.allTarget = v; if (instant) this.all = v; }

  focus(lat, lon, lock = true) {
    let ty = -(lon + 90) * DEG;
    while (ty - this.rot.ty > Math.PI) ty -= Math.PI * 2;
    while (ty - this.rot.ty < -Math.PI) ty += Math.PI * 2;
    this.rot.ty = ty; this.rot.tx = lat * DEG * 0.7; this.locked = lock; this.lastInteract = performance.now();
  }
  focusRegion(id) { const r = REGIONS.find(x => x.id === id); if (r) this.focus(r.lat, r.lon); }
  surge(amount = 1.6) { this.bloomBoost = amount; }
  onFrame(fn) { this.frameCbs.push(fn); return () => { this.frameCbs = this.frameCbs.filter(f => f !== fn); }; }

  // screen position of a lat/lon point
  project(lat, lon, alt = 1.01) {
    const v = ll2v(lat, lon, alt).applyMatrix4(this.globe.matrixWorld);
    const center = new THREE.Vector3().setFromMatrixPosition(this.globe.matrixWorld);
    const normal = v.clone().sub(center).normalize();
    const toCam = this.camera.position.clone().sub(v).normalize();
    const facing = normal.dot(toCam);
    const p = v.clone().project(this.camera);
    return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, visible: facing > 0.12, facing };
  }

  _loop() {
    if (this.hidden) return;
    requestAnimationFrame(this._loop);
    this._frame(Math.min(0.05, this.clock.getDelta()));
  }
  // advance and draw one frame (also used by automated tests when the page is in the background)
  _frame(dt) {
    this.t = (this.t || 0) + dt;
    const t = this.t;
    // levels animate toward targets
    const lit = [];
    REGIONS.forEach(rg => {
      const cur = this.levels[rg.id], tg = this.levelTargets[rg.id];
      this.levels[rg.id] = tg > cur ? Math.min(tg, cur + dt * 0.28) : Math.max(tg, cur - dt * 0.6);
      lit.push(this.levels[rg.id]);
      this.arcMats[rg.id].uniforms.uProg.value = Math.max(0, (this.levels[rg.id] - 0.15) / 0.85);
    });
    this.all = this.allTarget > this.all ? Math.min(this.allTarget, this.all + dt * 0.25) : this.allTarget;
    lit.push(this.all);
    this.dotMat.uniforms.uLit.value = lit;
    this.cityMat.uniforms.uLit.value = lit;
    this.globalArcMat.uniforms.uProg.value = this.all;
    // rotation
    if (!this.locked && performance.now() - this.lastInteract > 2500) this.rot.ty += dt * this.autoSpeed;
    this.rot.x = lerp(this.rot.x, this.rot.tx, Math.min(1, dt * 2.2));
    this.rot.y = lerp(this.rot.y, this.rot.ty, Math.min(1, dt * 2.2));
    this.globe.rotation.set(this.rot.x, this.rot.y, 0, 'XYZ');
    // layout
    const L = this.layoutTarget, k = Math.min(1, dt * 1.8);
    this.layout = { p: this.layout.p.map((v, i) => lerp(v, L.p[i], k)), s: lerp(this.layout.s, L.s, k), g: lerp(this.layout.g, L.g, k) };
    this.root.position.set(...this.layout.p); this.root.scale.setScalar(this.layout.s);
    const G = this.layout.g;
    [this.dotMat, this.cityMat, this.globalArcMat, this.atmMat, this.innerMat, ...Object.values(this.arcMats)].forEach(m => { m.uniforms.uG.value = G; if (m.uniforms.uTime) m.uniforms.uTime.value = t; });
    this.gratMat.opacity = 0.18 * G;
    this.sats.forEach(s => { s.a += dt * s.speed; s.sat.position.set(Math.cos(s.a) * s.rad, 0, Math.sin(s.a) * s.rad); });
    this.stars.rotation.y = t * 0.004;
    // bloom
    if (this.bloom) { this.bloomBoost = Math.max(0, this.bloomBoost - dt * 0.9); this.bloom.strength = 0.7 + this.bloomBoost; }
    this.root.updateMatrixWorld();
    this.frameCbs.forEach(fn => fn(t, dt));
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
  }
}
