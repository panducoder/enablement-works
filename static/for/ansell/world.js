/* GUARDIAN OPS · COLD STEEL · 3D plant. Builds the Halvorsen Stamping floor from simple
   reusable pieces (shell, props, workers) so later missions can reuse the same kit. */
window.World = (function () {
  const D = window.GD;
  const M = (color, rough = 0.85, metal = 0.05, extra = {}) =>
    new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));

  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; return t;
  }
  function label(text, color = "#00a28f", w = 512) {
    const tex = canvasTex(w, 96, (g) => {
      g.fillStyle = "rgba(5,22,24,0.88)"; g.fillRect(0, 0, w, 96);
      g.strokeStyle = color; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, 92);
      g.fillStyle = color; g.font = "600 46px 'Chakra Petch', Arial Narrow, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(text, w / 2, 50);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
    s.scale.set(w / 160, 0.6, 1); return s;
  }

  function build(scene) {
    const W = { colliders: [], interact: [], workers: {}, presses: [], beacons: [], decor: [], swing: null, mapRects: [] };
    const add = (o) => { scene.add(o); return o; };
    function box(w, h, d, mat, x, y, z, opt = {}) {
      const m = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
      m.position.set(x, y, z);
      if (opt.collide) W.colliders.push({ x, z, hw: w / 2 + 0.25, hd: d / 2 + 0.25 });
      if (opt.map) W.mapRects.push({ x, z, w, d, c: opt.map });
      return m;
    }
    function cyl(r, h, mat, x, y, z, rotZ = 0, seg = 20) {
      const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat));
      m.position.set(x, y, z); m.rotation.z = rotZ; return m;
    }

    /* ---------- Shell: floor, walls, roof, light ---------- */
    const floorTex = canvasTex(1200, 800, (g) => {
      const px = (x) => (x + 30) * 20, pz = (z) => (z + 20) * 20;
      g.fillStyle = "#5a6167"; g.fillRect(0, 0, 1200, 800);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "0,0,0"},${Math.random() * 0.05})`; g.fillRect(Math.random() * 1200, Math.random() * 800, 2 + Math.random() * 4, 2 + Math.random() * 4); }
      // expansion joints
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 1;
      for (let x = -30; x <= 30; x += 6) { g.beginPath(); g.moveTo(px(x), 0); g.lineTo(px(x), 800); g.stroke(); }
      for (let z = -20; z <= 20; z += 6) { g.beginPath(); g.moveTo(0, pz(z)); g.lineTo(1200, pz(z)); g.stroke(); }
      // zone fills
      g.fillStyle = "rgba(20,30,40,0.25)"; g.fillRect(px(-29), pz(-19.5), px(12) - px(-29), pz(-7) - pz(-19.5));
      g.fillStyle = "rgba(0,162,143,0.10)"; g.fillRect(px(-27), pz(2), px(-16) - px(-27), pz(10) - pz(2));
      // walkway lines
      g.strokeStyle = "#017b6d"; g.lineWidth = 5;
      const line = (x1, z1, x2, z2) => { g.beginPath(); g.moveTo(px(x1), pz(z1)); g.lineTo(px(x2), pz(z2)); g.stroke(); };
      line(-28, -2, 28, -2); line(-28, 2, 14, 2); line(-2, 2, -2, 19.5); line(2, 2, 2, 19.5);
      line(14, 2, 14, 19.5); line(28, 2, 28, 19.5);
      // press aisle boundary: hazard stripes
      for (let x = -29; x < 12; x += 1) { g.fillStyle = (Math.round(x) % 2) ? "#e9b82e" : "#1b1b1b"; g.fillRect(px(x), pz(-7) - 6, 20, 12); }
      // painted floor words
      g.fillStyle = "rgba(233,184,46,0.85)"; g.font = "700 30px Arial Narrow, Arial, sans-serif"; g.textAlign = "center";
      g.fillText("PRESS AISLE · AUTHORISED ONLY AT FULL RATE", px(-8), pz(-5.6));
      g.fillStyle = "rgba(1,123,109,0.9)"; g.fillText("VISITOR ROUTE", px(0), pz(12));
    });
    const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M(0xffffff, 0.92, 0, { map: floorTex })));
    floor.rotation.x = -Math.PI / 2; floor.userData.kind = "floor"; W.floor = floor;

    const wallMat = M(0x3a4650, 0.9);
    box(60, 9, 0.4, wallMat, 0, 4.5, -20); box(60, 9, 0.4, wallMat, 0, 4.5, 20);
    box(0.4, 9, 40, wallMat, -30, 4.5, 0); box(0.4, 9, 40, wallMat, 30, 4.5, 0);
    W.colliders.push({ x: 0, z: -20, hw: 30, hd: 0.6 }, { x: 0, z: 20, hw: 30, hd: 0.6 }, { x: -30, z: 0, hw: 0.6, hd: 20 }, { x: 30, z: 0, hw: 0.6, hd: 20 });
    // lower wall band and clerestory windows
    const band = M(0x2b343c, 0.9);
    box(60, 1.2, 0.45, band, 0, 0.6, -19.98); box(60, 1.2, 0.45, band, 0, 0.6, 19.98);
    const glow = new THREE.MeshBasicMaterial({ color: 0xa9cde6 });
    for (let x = -26; x <= 26; x += 6.5) { box(4.6, 1.3, 0.1, glow, x, 7.6, -19.75); box(4.6, 1.3, 0.1, glow, x, 7.6, 19.75); }
    // roof, trusses, light fixtures
    const roof = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M(0x1c242b, 1)));
    roof.rotation.x = Math.PI / 2; roof.position.y = 9;
    const truss = M(0x4b5864, 0.6, 0.4);
    for (let z = -16; z <= 16; z += 8) box(60, 0.35, 0.25, truss, 0, 8.4, z);
    const lamp = new THREE.MeshBasicMaterial({ color: 0xfff3d6 });
    for (let x = -24; x <= 24; x += 8) for (let z = -16; z <= 16; z += 8) box(1.6, 0.12, 0.5, lamp, x, 8.15, z);

    scene.add(new THREE.HemisphereLight(0xe8eef4, 0x403a34, 0.75));
    const sun = new THREE.DirectionalLight(0xfff1dc, 0.75); sun.position.set(-10, 20, 8); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xbcd6ff, 0.3); fill.position.set(12, 10, -10); scene.add(fill);
    W.lights = { hemi: scene.children.find((c) => c.isHemisphereLight), sun, fill };

    /* ---------- Press line (west to east) ---------- */
    const steelBlue = M(0x0067b1, 0.55, 0.45), dark = M(0x1e2730, 0.6, 0.5), yellow = M(0xf0b928, 0.6, 0.1), sheet = M(0xb8c2cb, 0.35, 0.85), oily = M(0x8f9aa3, 0.15, 0.9);
    steelBlue.color.convertSRGBToLinear();
    // coil and cradle
    box(3.2, 0.8, 2.4, dark, -26, 0.4, -12, { collide: true, map: "#33414d" });
    const coil = cyl(1.3, 1.6, sheet, -26, 2.1, -12, Math.PI / 2, 32); coil.rotation.x = 0; coil.rotation.z = Math.PI / 2;
    cyl(0.45, 1.62, dark, -26, 2.1, -12, Math.PI / 2);
    // blank stacker
    box(2.6, 0.9, 1.8, dark, -22, 0.45, -8.2, { collide: true, map: "#33414d" });
    for (let i = 0; i < 14; i++) box(2.2, 0.03, 1.4, sheet, -22 + (Math.random() - 0.5) * 0.06, 0.93 + i * 0.035, -8.2 + (Math.random() - 0.5) * 0.06);
    // presses
    [-16, -8, 0].forEach((px, i) => {
      const g = new THREE.Group(); g.position.set(px, 0, -12); add(g);
      const part = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
      part(5.2, 1.2, 3.8, steelBlue, 0, 0.6, 0);
      part(1.0, 7, 3.4, steelBlue, -2.2, 3.5, 0); part(1.0, 7, 3.4, steelBlue, 2.2, 3.5, 0);
      part(5.6, 1.8, 3.9, steelBlue, 0, 7.6, 0);
      part(3.2, 0.5, 2.6, dark, 0, 1.45, 0); // lower die
      const ram = part(3.4, 1.3, 2.8, dark, 0, 4.2, 0);
      part(3.0, 0.08, 0.08, yellow, 0, 1.0, 1.95); part(0.08, 2.0, 0.08, yellow, -1.5, 2.0, 1.95); part(0.08, 2.0, 0.08, yellow, 1.5, 2.0, 1.95);
      const plate = label("PRESS " + (i + 1), "#f5f5f5", 320); plate.position.set(0, 6.3, 2.05); plate.scale.set(1.8, 0.5, 1); g.add(plate);
      W.presses.push({ ram, x: px, phase: i * 0.9 });
      W.colliders.push({ x: px, z: -12, hw: 3.0, hd: 2.3 }); W.mapRects.push({ x: px, z: -12, w: 5.2, d: 3.8, c: "#0067b1" });
    });
    // transfer conveyors between presses (P2 to P3 one is fully guarded: decoy)
    box(2.6, 0.9, 1.4, dark, -12, 0.45, -12, { collide: true });
    box(2.6, 0.9, 1.4, dark, -4, 0.45, -12, { collide: true, map: "#33414d" });
    const mesh = M(0xf0b928, 0.5, 0.2, { wireframe: true });
    box(2.8, 1.4, 1.8, mesh, -4, 1.6, -12);
    // exit conveyor with oily panels
    box(8, 0.9, 1.6, dark, 7, 0.45, -12, { collide: true, map: "#33414d" });
    for (let i = 0; i < 4; i++) { const p = box(1.3, 0.05, 1.1, oily, 4.3 + i * 1.9, 0.95, -12); p.rotation.y = 0.1; }
    box(1.8, 1.0, 1.2, M(0x55606a, 0.7, 0.3), 10.5, 0.5, -9.4, { collide: true, map: "#3d4954" }); // panel cart
    // lube station: drum + applicator
    cyl(0.4, 1.0, M(0x2f7a3a, 0.6, 0.2), 3, 0.5, -8.6); cyl(0.04, 1.2, dark, 3.3, 1.2, -8.6);
    W.colliders.push({ x: 3, z: -8.6, hw: 0.7, hd: 0.7 }); W.mapRects.push({ x: 3, z: -8.6, w: 0.8, d: 0.8, c: "#2f7a3a" });
    const puddle = add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), M(0x2b3a2a, 0.1, 0.6, { transparent: true, opacity: 0.6 })));
    puddle.rotation.x = -Math.PI / 2; puddle.position.set(3.5, 0.01, -8.0);
    // used-glove bin
    cyl(0.45, 0.9, M(0x8a2f2f, 0.7), 11.5, 0.45, -7.4);
    W.colliders.push({ x: 11.5, z: -7.4, hw: 0.7, hd: 0.7 });
    const gloveMat = M(0x9aa3ab, 0.9);
    for (let i = 0; i < 4; i++) { const gl = box(0.22, 0.05, 0.3, gloveMat, 11.5 + (Math.random() - 0.5) * 0.4, 0.92, -7.4 + (Math.random() - 0.5) * 0.4); gl.rotation.y = Math.random() * 3; }

    /* ---------- Die change (west) ---------- */
    box(3.4, 0.7, 2.4, M(0x55606a, 0.7, 0.3), -22.5, 0.35, 6.4, { collide: true, map: "#3d4954" });
    box(0.6, 7.5, 0.6, yellow, -27, 3.75, 6, { collide: true }); box(0.6, 7.5, 0.6, yellow, -17, 3.75, 6, { collide: true });
    box(10.6, 0.6, 0.6, yellow, -22, 7.6, 6);
    const hoist = new THREE.Group(); hoist.position.set(-22, 7.3, 6); add(hoist);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.6, 6), dark); cable.position.y = -2.3; hoist.add(cable);
    const die = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 1.5), M(0x46525c, 0.45, 0.7)); die.position.y = -5.2; hoist.add(die);
    W.swing = hoist;

    /* ---------- Racking and inspection (east) ---------- */
    const rackMat = M(0x0067b1, 0.6, 0.3); rackMat.color.convertSRGBToLinear();
    [[21.6, 1], [21.6, 7.6]].forEach(([rx, rz]) => {
      [-1.1, 1.1].forEach((sx) => {
        [-2.5, 0, 2.5].forEach((sz) => box(0.12, 2.6, 0.12, rackMat, rx + sx, 1.3, rz + sz));
        box(0.1, 0.12, 5.2, rackMat, rx + sx, 2.55, rz); box(0.1, 0.12, 5.2, rackMat, rx + sx, 1.2, rz);
      });
      box(2.4, 0.15, 5.2, rackMat, rx, 0.1, rz);
      for (let i = 0; i < 9; i++) { const p = box(0.04, 1.7, 1.4, sheet, rx - 0.7 + i * 0.17, 1.1, rz); p.rotation.z = 0.12; }
      W.colliders.push({ x: rx, z: rz, hw: 1.5, hd: 2.9 }); W.mapRects.push({ x: rx, z: rz, w: 2.4, d: 5.2, c: "#0067b1" });
    });
    box(2.6, 0.95, 1.4, dark, 16, 0.47, -1.0, { collide: true, map: "#33414d" });
    for (let i = 0; i < 5; i++) box(1.8, 0.03, 1.0, sheet, 16, 0.97 + i * 0.035, -1.0);
    box(3.2, 0.95, 1.4, M(0x6b7680, 0.6, 0.3), 12, 0.47, 7.2, { collide: true, map: "#4a5660" });
    box(2.4, 0.04, 1.0, sheet, 12, 0.97, 7.2);
    box(3.0, 0.08, 0.3, new THREE.MeshBasicMaterial({ color: 0xffffff }), 12, 2.3, 7.0);
    box(0.08, 1.4, 0.08, dark, 10.6, 1.65, 7.0); box(0.08, 1.4, 0.08, dark, 13.4, 1.65, 7.0);

    /* ---------- Forklift (decoy) ---------- */
    box(1.3, 1.2, 2.2, M(0xe08a1e, 0.6, 0.2), 25, 0.9, -8, { collide: true, map: "#e08a1e" });
    box(1.2, 3.0, 0.12, dark, 25, 1.5, -9.2); box(1.0, 0.06, 1.2, dark, 25, 0.2, -9.9);

    /* ---------- South wall: notice board, eyewash, vending, cage, break room, gate ---------- */
    const board = canvasTex(512, 320, (g) => {
      g.fillStyle = "#e9e4d6"; g.fillRect(0, 0, 512, 320);
      g.fillStyle = "#00a28f"; g.fillRect(0, 0, 512, 54);
      g.fillStyle = "#fff"; g.font = "700 30px Arial"; g.fillText("SAFETY BOARD", 18, 38);
      g.fillStyle = "#222"; g.font = "18px Arial";
      ["Injury log, last 12 months", "Hand / arm lacerations: 7", "Days without a recordable: 12", "Audit: corporate EHS, next month"].forEach((t, i) => g.fillText(t, 22, 96 + i * 44));
    });
    const nb = add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), M(0xffffff, 0.9, 0, { map: board })));
    nb.position.set(-8, 1.7, 19.75); nb.rotation.y = Math.PI;
    box(0.6, 0.8, 0.3, M(0x1f9e55, 0.6), -2, 1.3, 19.7); // eyewash
    const vend = canvasTex(256, 512, (g) => {
      g.fillStyle = "#0c2024"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#00a28f"; g.fillRect(0, 0, 256, 70);
      g.fillStyle = "#fff"; g.font = "700 28px Arial"; g.fillText("GLOVES", 70, 46);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { g.fillStyle = "#9aa3ab"; g.fillRect(24 + c * 74, 96 + r * 74, 58, 54); }
      g.fillStyle = "#0067b1"; g.fillRect(40, 470, 176, 24);
    });
    const vm = box(1.3, 2.2, 0.9, [M(0x22303c), M(0x22303c), M(0x22303c), M(0x22303c), M(0xffffff, 0.5, 0, { map: vend, emissive: 0x111a22 }), M(0x22303c)], 6, 1.1, 19.2, { collide: true, map: "#2a6fb0" });
    vm.rotation.y = Math.PI;
    // supply cage
    box(4, 2.6, 3, M(0x8fa2b2, 0.5, 0.6, { wireframe: true }), 25, 1.3, 16.4, { collide: true, map: "#4a5660" });
    for (let i = 0; i < 6; i++) box(0.6, 0.4, 0.4, M(0xc9b48a, 0.9), 24 + (i % 3) * 0.8, 0.2 + Math.floor(i / 3) * 0.42, 16.6);
    // break room partitions, table
    box(0.15, 2.2, 6, M(0x7c8b96, 0.9), -21, 1.1, 16.5, { collide: true, map: "#4a5660" });
    box(4, 2.2, 0.15, M(0x7c8b96, 0.9), -23, 1.1, 13.5);
    W.colliders.push({ x: -24.5, z: 13.5, hw: 2.1, hd: 0.35 });
    box(1.6, 0.75, 1.0, M(0xa77b4f, 0.8), -25.5, 0.37, 16.5, { collide: true });
    // gate
    box(4.4, 4.4, 0.3, M(0x5a6875, 0.6, 0.4), 0, 2.2, 19.9);

    /* ---------- Zone signs ---------- */
    [["PRESS LINE", -8, 6.0, -6.8], ["DIE CHANGE", -22, 5.2, 3.2], ["RACKING", 20.5, 4.4, 4.3], ["INSPECTION", 12, 4.0, 9.0], ["BREAK ROOM", -25.5, 3.2, 13.3], ["SUPPLY", 25, 3.6, 14.6]]
      .forEach(([t, x, y, z]) => { const s = label(t); s.position.set(x, y, z); add(s); });

    /* ---------- Workers (block stand-ins until the rigged model loads) ---------- */
    const skin = [0x8d5a3c, 0xc68e6a, 0xe0b896, 0x5c3b28, 0xb07850, 0xd9a27a];
    const coveralls = [0x0d4a7a, 0x3b4b5c, 0x0f4f49, 0x2f3a4a, 0x0d4a7a, 0x173f5c, 0x3a3f47, 0x0f4f49];
    function worker(id, x, z, face, opts) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face; add(g);
      const vis = new THREE.Group(); g.add(vis);
      const pants = M(0x26354a, 0.9), vest = M(opts.vest || 0xf07a1a, 0.7), shirt = M(0x3c4a57, 0.9);
      const sk = M(opts.skin, 0.8), glove = M(opts.glove != null ? opts.glove : 0x9aa3ab, 0.9);
      const part = (geo, m, x, y, z, parent = vis) => { const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); parent.add(p); return p; };
      part(new THREE.BoxGeometry(0.2, 0.85, 0.24), pants, -0.12, 0.43, 0); part(new THREE.BoxGeometry(0.2, 0.85, 0.24), pants, 0.12, 0.43, 0);
      const torso = new THREE.Group(); torso.position.y = 0.88; vis.add(torso);
      part(new THREE.BoxGeometry(0.5, 0.62, 0.28), shirt, 0, 0.31, 0, torso);
      part(new THREE.BoxGeometry(0.52, 0.5, 0.3), vest, 0, 0.36, 0, torso);
      part(new THREE.SphereGeometry(0.15, 16, 12), sk, 0, 0.8, 0, torso);
      const hat = part(new THREE.SphereGeometry(0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(opts.hat || 0xf2d544, 0.5), 0, 0.84, 0, torso); hat.scale.y = 0.8;
      const arms = [-1, 1].map((s) => {
        const sh = new THREE.Group(); sh.position.set(s * 0.32, 0.58, 0); torso.add(sh);
        part(new THREE.BoxGeometry(0.13, 0.32, 0.13), opts.bareForearm ? sk : shirt, 0, -0.16, 0, sh);
        const el = new THREE.Group(); el.position.set(0, -0.32, 0); sh.add(el);
        part(new THREE.BoxGeometry(0.12, 0.3, 0.12), opts.bareForearm ? sk : shirt, 0, -0.15, 0, el);
        part(new THREE.BoxGeometry(0.15, 0.17, 0.08), opts.bareHands ? sk : glove, 0, -0.38, 0, el);
        return { sh, el };
      });
      const hit = part(new THREE.BoxGeometry(1.0, 2.0, 1.0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 1.0, 0, g);
      hit.userData = { kind: opts.kind || "worker", id };
      if (opts.kind !== "npc") W.interact.push(hit);
      W.colliders.push({ x, z, hw: 0.45, hd: 0.45 });
      W.workers[id] = { g, vis, torso, arms, anim: opts.anim, t: Math.random() * 6, x, z, opts, jerk: 0 };
      return W.workers[id];
    }
    const taskOpts = {
      t_blank: { glove: 0x9aa3ab }, t_jam: { bareHands: true }, t_unload: { glove: 0x7d868e },
      t_rack: { bareForearm: true, vest: 0x9ad23a }, t_inspect: { bareHands: true, hat: 0xffffff }, t_die: { glove: 0x9b6a3a, hat: 0xffffff }
    };
    D.tasks.forEach((t, i) => worker(t.id, t.x, t.z, t.face, Object.assign({ skin: skin[i % skin.length], anim: t.anim, coverall: coveralls[i] }, taskOpts[t.id])));
    worker("npc1", -25.8, 15.6, 0.3, { skin: skin[2], anim: "talk", kind: "npc", hat: 0xffffff, vest: 0x9ad23a, coverall: coveralls[6] });
    worker("npc2", -24.6, 17.3, 2.8, { skin: skin[3], anim: "talk", kind: "npc", hat: 0xffffff, coverall: coveralls[7] });
    loadRig(W);

    /* ---------- Hitboxes and scanner beacons ---------- */
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    function spot(kind, o) {
      const h = add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), hitMat)); h.position.set(o.x, o.y, o.z);
      h.userData = { kind, id: o.id }; W.interact.push(h);
      if (kind === "intel") return;
      const b = new THREE.Group(); b.position.set(o.x, 0, o.z); b.visible = false; add(b);
      const col = 0x1f86d6, alpha = o.hidden ? 0.22 : 0.85;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: alpha, blending: THREE.AdditiveBlending, depthWrite: false }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; b.add(ring);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: alpha * 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
      beam.position.y = 1.6; b.add(beam);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: alpha, blending: THREE.AdditiveBlending, depthWrite: false }));
      gem.position.y = o.y + 0.9; b.add(gem);
      W.beacons.push({ g: b, ring, gem, hidden: !!o.hidden, x: o.x, z: o.z });
    }
    D.hazards.forEach((h) => spot("hazard", h));
    D.decoys.forEach((d) => spot("decoy", d));
    D.intel.filter((i) => !i.spawn).forEach((i) => spot("intel", i));
    W.spot = spot;
    return W;
  }

  /* ---------- Rigged worker model (X Bot, Mixamo via the three.js examples) ---------- */
  const _v = new THREE.Vector3(), _qp = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler();
  function attach(bone, mesh, ox, oy, oz) { bone.getWorldScale(_v); mesh.scale.set(mesh.scale.x / _v.x, mesh.scale.y / _v.y, mesh.scale.z / _v.z); mesh.position.set(ox / _v.x, oy / _v.y, oz / _v.z); bone.add(mesh); return mesh; }
  // rotate a bone by an euler given in the worker's own space (x = pitch forward, y = turn, z = roll)
  function charRot(bone, gq, x, y, z) {
    if (!bone || (!x && !y && !z)) return;
    _qc.setFromEuler(_e.set(x, y, z, "YXZ")); _qi.copy(gq).invert(); _qc.premultiply(gq).multiply(_qi);
    bone.parent.getWorldQuaternion(_qp);
    _qi.copy(_qp).invert().multiply(_qc).multiply(_qp);
    bone.quaternion.premultiply(_qi); bone.updateMatrixWorld(true);
  }
  function loadRig(W) {
    if (!THREE.GLTFLoader || !THREE.SkeletonUtils) return;
    new THREE.GLTFLoader().load("/work/cold-steel/assets/worker.json", (gltf) => {
      const idle = gltf.animations.find((a) => a.name === "idle");
      Object.values(W.workers).forEach((w) => { try { dress(w, gltf, idle); } catch (e) { console.warn(e); } });
    }, undefined, (e) => console.warn("Worker model did not load; using stand-ins.", e));
  }
  function dress(w, gltf, idle) {
    const m = THREE.SkeletonUtils.clone(gltf.scene), o = w.opts, bones = {};
    m.traverse((n) => {
      if (n.isBone) bones[n.name.replace(/^mixamorig:?/, "")] = n;
      if (n.isMesh) { n.frustumCulled = false; n.material = n.material.clone(); n.material.metalness = 0.05; n.material.roughness = 0.85;
        n.material.color.set(/joint/i.test(n.material.name) ? 0x1c2026 : o.coverall).convertSRGBToLinear(); }
    });
    w.g.add(m); m.updateMatrixWorld(true);
    const skinM = M(o.skin, 0.7), gloveM = M(o.glove != null ? o.glove : 0x9aa3ab, 0.9); skinM.color.convertSRGBToLinear(); gloveM.color.convertSRGBToLinear(); const vestM = M(o.vest || 0xf07a1a, 0.6, 0, { emissive: o.vest || 0xf07a1a, emissiveIntensity: 0.12 });
    const stripe = M(0xdde3e8, 0.3, 0.4, { emissive: 0x555a60 }), hatM = M(o.hat || 0xf2d544, 0.45);
    // head, glasses, hard hat
    const face = attach(bones.Head, new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 18), skinM), 0, 0.085, 0.022); face.scale.multiply(new THREE.Vector3(0.95, 1.12, 1.02));
    attach(bones.Head, new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.03), M(0x15181b, 0.2, 0.3)), 0, 0.1, 0.122);
    const hat = attach(bones.Head, new THREE.Mesh(new THREE.SphereGeometry(0.132, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hatM), 0, 0.15, 0.012);
    attach(bones.Head, new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.015, 24), hatM), 0, 0.15, 0.03);
    // hi-vis vest with reflective band
    const vest = attach(bones.Spine2, new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.165, 0.36, 24, 1, true), vestM), 0, 0.02, 0.0); vest.material.side = THREE.DoubleSide; vest.scale.z *= 0.78;
    const band = attach(bones.Spine2, new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.176, 0.04, 24, 1, true), stripe), 0, -0.04, 0.0); band.scale.z *= 0.78;
    // hands and forearms
    ["Left", "Right"].forEach((side) => {
      const hand = bones[side + "Hand"], fore = bones[side + "ForeArm"];
      if (hand) attach(hand, new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.15, 0.045), o.bareHands ? skinM : gloveM), 0, 0.06, 0);
      if (fore && o.bareForearm) attach(fore, new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.036, 0.25, 12), skinM), 0, 0.13, 0);
    });
    const mixer = new THREE.AnimationMixer(m);
    if (idle) { const act = mixer.clipAction(idle); act.play(); act.time = Math.random() * idle.duration; }
    w.rig = { m, mixer, bones }; w.vis.visible = false;
  }
  function pose(w) {
    const t = w.t, p = { rf: 0, lf: 0, re: 0, le: 0, lean: 0, twist: 0, sweep: 0 };
    if (w.jerk > 0) return { rf: 2.3, lf: 2.3, re: 0.3, le: 0.3, lean: -0.25, twist: 0, sweep: 0 };
    if (w.anim === "lift") { const a = 0.9 + 0.5 * Math.sin(t * 1.6); p.rf = p.lf = a; p.re = p.le = 0.5; p.lean = 0.15 + 0.12 * Math.sin(t * 1.6); }
    else if (w.anim === "reach") { const a = 1.2 + 0.35 * Math.sin(t * 1.2); p.rf = a + 0.2; p.lf = 0.6 * a; p.re = 0.2; p.le = 0.6; p.lean = 0.25 + 0.1 * Math.sin(t * 1.2); }
    else if (w.anim === "inspect") { p.rf = p.lf = 1.0; p.re = p.le = 0.7; p.sweep = 0.25 * Math.sin(t * 1.1); p.lean = 0.3; }
    else if (w.anim === "guide") { p.rf = p.lf = 1.4; p.re = p.le = 0.2; p.twist = 0.3 * Math.sin(t * 0.8); }
    else if (w.anim === "talk") { p.rf = 0.5 + 0.3 * Math.sin(t * 2.3); p.re = 0.8; p.lf = 0.1; }
    return p;
  }
  function updateWorkers(W, dt, rate) {
    for (const [id, w] of Object.entries(W.workers)) {
      w.t += dt * rate(id); if (w.jerk > 0) w.jerk -= dt;
      const p = pose(w);
      if (w.rig) {
        const B = w.rig.bones; w.rig.mixer.update(dt); w.rig.m.updateMatrixWorld(true); w.g.getWorldQuaternion(_qg);
        charRot(B.Spine1, _qg, p.lean * 0.6, p.twist * 0.6, 0); charRot(B.Spine2, _qg, p.lean * 0.4, p.twist * 0.4, 0);
        charRot(B.RightArm, _qg, -p.rf, p.sweep, 0); charRot(B.LeftArm, _qg, -p.lf, p.sweep, 0);
        charRot(B.RightForeArm, _qg, -p.re, 0, 0); charRot(B.LeftForeArm, _qg, -p.le, 0, 0);
      } else {
        const [L, R] = w.arms; L.sh.rotation.x = -p.lf; R.sh.rotation.x = -p.rf; L.el.rotation.x = -p.le; R.el.rotation.x = -p.re;
        L.sh.rotation.z = R.sh.rotation.z = p.sweep; w.torso.rotation.x = p.lean; w.torso.rotation.y = p.twist;
      }
    }
  }

  function tagMarker(color, letter) {
    const tex = canvasTex(128, 128, (g) => {
      g.fillStyle = color; g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#0a1015"; g.lineWidth = 8; g.stroke();
      g.fillStyle = "#0a1015"; g.font = "700 60px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, 64, 68);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    s.scale.set(0.45, 0.45, 1); s.renderOrder = 10; return s;
  }

  function hands(camera) {
    const g = new THREE.Group(); camera.add(g);
    const knit = M(0x8e979f, 0.95), coat = M(0x0067b1, 0.6); coat.color.convertSRGBToLinear();
    [-1, 1].forEach((s) => {
      const h = new THREE.Group(); h.position.set(s * 0.33, -0.36, -0.55); h.rotation.set(-0.5, s * -0.25, s * 0.2); g.add(h);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.12), coat); h.add(palm);
      for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.03, 0.08), knit); f.position.set(-0.04 + i * 0.027, 0.003, -0.095); h.add(f); }
      const th = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.03, 0.07), knit); th.position.set(s * -0.07, 0, -0.03); th.rotation.y = s * 0.6; h.add(th);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), knit); cuff.position.set(0, 0, 0.09); h.add(cuff);
    });
    return g;
  }

  return { build, tagMarker, hands, label, updateWorkers };
})();
