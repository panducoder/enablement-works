/* GUARDIAN OPS · COLD STEEL · game logic v2: guided objectives, sonar scanner, points,
   typed text, near-miss event, drag-and-drop loadout, timed debrief, star report. */
(function () {
  const D = window.GD, $ = (id) => document.getElementById(id);
  const byId = (arr) => Object.fromEntries(arr.map((o) => [o.id, o]));
  const HZ = byId(D.hazards), DC = byId(D.decoys), TK = byId(D.tasks), GL = byId(D.gloves), IN = byId(D.intel), CAT = byId(D.categories);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const money = (n) => (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
  const SEVW = { Moderate: 1, High: 2, Critical: 3 };
  const OBS_TIME = 2.5, REAL_SECONDS = 420, GAME_MIN = 45, RESTART_AT = 20, NEARMISS_AT = 8, SCAN_CD = 7;
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- State ---------------- */
  const S = {
    phase: "brief", yaw: 0, pitch: -0.08, pos: new THREE.Vector3(0, 1.65, 17.3), keys: {}, moveTarget: null, bob: 0,
    scanCd: 0, scanT: 0, scans: 0, pulseR: 0, gameMin: 0, restarted: false, ended: false, warned: {},
    tags: {}, observed: {}, interviewed: {}, intel: {}, evidence: {}, autopsy: null, awarded: {}, points: 0,
    ppe: null, hints: 0, breach: false, breachT: 0, modalOpen: false, observing: null, tut: 0, objKey: "",
    nm: null, slow: 0, shake: 0, selGlove: null,
    loadout: {}, trust: { dana: 40, mark: 25 }, log: [], discounted: false, closeChoice: null, usedCards: {}
  };
  D.tasks.forEach((t) => (S.loadout[t.id] = { glove: "g_gp", sleeves: false, eng: false }));

  /* ---------------- Three.js ---------------- */
  const canvas = $("view");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const BG = 0x182a2a, SCANBG = 0x00213a;
  scene.background = new THREE.Color(BG); scene.fog = new THREE.Fog(BG, 28, 75);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 200); camera.rotation.order = "YXZ"; scene.add(camera);
  const W = World.build(scene);
  const hands = World.hands(camera); hands.visible = false;
  const markers = {};
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", resize); resize();

  // sonar ring
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 96), new THREE.MeshBasicMaterial({ color: 0x1f86d6, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
  pulse.rotation.x = -Math.PI / 2; pulse.visible = false; scene.add(pulse);
  // waypoint
  const wp = new THREE.Group(); wp.visible = false; scene.add(wp);
  const wpMat = new THREE.MeshBasicMaterial({ color: 0x00a28f, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const wpBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 8), wpMat); wpBeam.position.y = 3; wp.add(wpBeam);
  const wpRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 40), wpMat); wpRing.rotation.x = Math.PI / 2; wpRing.position.y = 0.06; wp.add(wpRing);
  const wpChev = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.45, 4), new THREE.MeshBasicMaterial({ color: 0x00a28f })); wpChev.rotation.x = Math.PI; wpChev.position.y = 3.4; wp.add(wpChev);
  // near-miss plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.03, 1.4), new THREE.MeshStandardMaterial({ color: 0xb8c2cb, roughness: 0.35, metalness: 0.85 }));
  plate.position.set(-22, 1.45, -8.2); plate.visible = false; scene.add(plate);

  /* ---------------- Icons over things you can use ---------------- */
  function iconTex(kind) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    const col = kind === "intel" ? "#2f8fd8" : kind === "done" ? "#5fd6c4" : "#00a28f";
    g.fillStyle = "rgba(10,21,21,0.88)"; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
    g.strokeStyle = col; g.lineWidth = 7; g.stroke(); g.fillStyle = col; g.strokeStyle = col;
    if (kind === "eye") { g.lineWidth = 6; g.beginPath(); g.moveTo(26, 64); g.quadraticCurveTo(64, 24, 102, 64); g.quadraticCurveTo(64, 104, 26, 64); g.stroke(); g.beginPath(); g.arc(64, 64, 13, 0, 7); g.fill(); }
    else if (kind === "ask") { g.font = "700 70px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 64, 68); }
    else if (kind === "intel") { g.lineWidth = 5; g.strokeRect(40, 30, 48, 66); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(48, 46 + i * 13); g.lineTo(80, 46 + i * 13); g.stroke(); } }
    else { g.lineWidth = 10; g.beginPath(); g.moveTo(36, 66); g.lineTo(56, 86); g.lineTo(94, 44); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  const ICON = { eye: iconTex("eye"), ask: iconTex("ask"), intel: iconTex("intel"), done: iconTex("done") };
  const icons = {};
  function makeIcon(id, x, y, z, kind) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ICON[kind], depthTest: false, transparent: true })); s.scale.set(0.42, 0.42, 1); s.position.set(x, y, z); s.renderOrder = 9; s.userData.kind = kind; scene.add(s); icons[id] = s; }
  D.tasks.forEach((t) => makeIcon(t.id, t.x, 2.6, t.z, "eye"));
  D.intel.filter((i) => !i.spawn).forEach((i) => makeIcon(i.id, i.x, i.y + 1.0, i.z, "intel"));
  function refreshIcons() {
    D.tasks.forEach((t) => { const s = icons[t.id]; const pressShut = S.restarted && t.zone === "press";
      const k = !S.observed[t.id] ? (pressShut ? null : "eye") : !S.interviewed[t.id] && !pressShut ? "ask" : "done";
      const near = Math.hypot(t.x - S.pos.x, t.z - S.pos.z) < 3.5;
      if (!k || near) { s.visible = false; return; } s.visible = true; if (s.userData.kind !== k) { s.material.map = ICON[k]; s.material.needsUpdate = true; s.userData.kind = k; } s.scale.setScalar(k === "done" ? 0.28 : 0.42); });
    D.intel.forEach((i) => { const s = icons[i.id]; if (s) s.visible = !doneLead(i.id) && Math.hypot(i.x - S.pos.x, i.z - S.pos.z) > 3; });
  }

  /* ---------------- Audio ---------------- */
  let AC = null, master = null, hum = null, soundOn = true;
  function initAudio() {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = 0.6; master.connect(AC.destination);
      const buf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
      hum = AC.createGain(); hum.gain.value = 0.2; src.connect(lp); lp.connect(hum); hum.connect(master); src.start();
    } catch (e) { AC = null; }
  }
  function tone(freq, dur, vol, type = "sine", glideTo) {
    if (!AC || !soundOn) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  const tick = () => tone(1900, 0.025, 0.025, "square");
  const ping = () => { tone(1250, 0.9, 0.12, "sine", 900); setTimeout(() => tone(1250, 0.6, 0.05), 180); };
  const chime = () => { tone(880, 0.18, 0.08, "triangle"); setTimeout(() => tone(1320, 0.25, 0.08, "triangle"), 90); };
  const buzz = () => tone(140, 0.25, 0.12, "sawtooth");
  const thump = (vol) => vol > 0.01 && tone(95, 0.38, vol, "sine", 32);
  function clang() {
    if (!AC || !soundOn) return; const t = AC.currentTime;
    const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * 0.4, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    n.buffer = b; const bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2400; const g = AC.createGain(); g.gain.value = 0.7;
    n.connect(bp); bp.connect(g); g.connect(master); n.start(t);
    tone(523, 1.3, 0.18, "sine"); tone(787, 1.1, 0.12, "sine"); tone(1210, 0.8, 0.06, "sine");
  }
  let musicGain = null, musicOn = true, musicLevel = 0.32;
  try { musicOn = localStorage.getItem("go-music") !== "off"; } catch (e) {}
  function initMusic() {
    if (!AC || musicGain) return;
    musicGain = AC.createGain(); musicGain.gain.value = musicOn ? musicLevel : 0; musicGain.connect(AC.destination);
    fetch("/work/cold-steel/assets/music.mp3").then((r) => r.arrayBuffer()).then((b) => AC.decodeAudioData(b)).then((buf) => {
      const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = 0.03; src.loopEnd = buf.duration - 0.03; src.connect(musicGain); src.start();
    }).catch((e) => console.warn("Music did not load", e));
  }
  function setMusic(on) {
    musicOn = on; try { localStorage.setItem("go-music", on ? "on" : "off"); } catch (e) {}
    if (musicGain) musicGain.gain.setTargetAtTime(on ? musicLevel : 0, AC.currentTime, 0.3);
    document.querySelectorAll(".btnMusic").forEach((b) => (b.textContent = on ? "Music on" : "Music off"));
  }
  function duckMusic(level) { musicLevel = level; if (musicGain && musicOn) musicGain.gain.setTargetAtTime(level, AC.currentTime, 0.6); }
  document.querySelectorAll(".btnMusic").forEach((b) => (b.onclick = () => setMusic(!musicOn)));
  setMusic(musicOn);
  $("btnSound").onclick = () => { soundOn = !soundOn; if (master) master.gain.value = soundOn ? 0.6 : 0; $("btnSound").textContent = soundOn ? "Sound on" : "Sound off"; };

  /* ---------------- Typed text ---------------- */
  const typers = new Map();
  function type(el, text, opts = {}) {
    const prev = typers.get(el); if (prev) clearInterval(prev.id);
    const prefix = opts.prefix || "";
    const finish = () => { const st = typers.get(el); if (st) clearInterval(st.id); typers.delete(el); el.innerHTML = prefix + esc(text); el.classList.remove("typing"); if (opts.onDone) opts.onDone(); };
    if (reduced || opts.instant) { typers.delete(el); finish(); return; }
    let i = 0; el.classList.add("typing"); el.innerHTML = prefix;
    const st = { finish };
    st.id = setInterval(() => { i += opts.step || 1; el.innerHTML = prefix + esc(text.slice(0, i)); if (opts.tick !== false && i % 3 === 0) tick(); if (i >= text.length) finish(); }, 1000 / (opts.cps || 48));
    typers.set(el, st);
  }
  const skipType = (el) => { const st = typers.get(el); if (st) st.finish(); };

  /* ---------------- HUD helpers ---------------- */
  let toastT = 0, radioQ = [], radioT = 0, radioBusy = false;
  function toast(msg, kind = "") { const t = $("toast"); t.textContent = msg; t.className = kind; t.hidden = false; toastT = 2.8; }
  function radio(msg) { radioQ.push(msg); }
  let popN = 0, popLast = 0;
  function pop(text, cls = "") {
    const now = performance.now(); popN = now - popLast < 500 ? popN + 1 : 0; popLast = now;
    const el = document.createElement("div"); el.className = "pop " + cls; el.textContent = text; el.style.top = popN * 30 + "px";
    $("pops").appendChild(el); setTimeout(() => el.remove(), 1500);
  }
  function addPoints(n, label) { S.points += n; pop(`${n > 0 ? "+" : ""}${n}  ${label}`, n < 0 ? "bad" : ""); }
  function award(key, n, label) { if (S.awarded[key]) return false; S.awarded[key] = true; addPoints(n, label); return true; }
  function hudSet(id, html) { const el = $(id); if (el._v !== html) { el.innerHTML = html; el._v = html; } }
  (function () {
    const names = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" }; let html = "";
    for (let d = -360; d <= 720; d += 15) { const n = names[((d % 360) + 360) % 360]; html += `<span style="position:absolute;left:${(d + 360) * 2}px;transform:translateX(-50%)">${n ? "<b>" + n + "</b>" : "·"}</span>`; }
    $("compassStrip").innerHTML = html;
  })();
  const has = (e) => !!S.evidence[e], obs = (t) => !!S.observed[t], tagged = (h) => !!S.tags[h];
  function addEvidence(id) { if (!id || S.evidence[id]) return; S.evidence[id] = true; toast("Evidence card: " + D.evidence[id].title, "good"); }
  function doneLead(id) { return TK[id] ? obs(id) : id === "i_autopsy" ? !!S.autopsy : !!S.intel[id]; }
  function setStage(n) { $("stages").innerHTML = ["Walk the floor", "Pick protection", "Win the meeting"].map((l, i) => `<span class="${i + 1 === n ? "on" : i + 1 < n ? "done" : ""}">${i + 1} · ${l}</span>`).join(""); }

  /* ---------------- Objectives ---------------- */
  function objective() {
    if (S.tut < D.tutorial.length) {
      const st = D.tutorial[S.tut];
      return { key: "tut" + S.tut, text: st.text, target: st.target || (st.targetHazard && HZ[st.targetHazard]) || (st.targetTask && TK[st.targetTask]) || null };
    }
    if (S.ended || S.gameMin >= 40) return { key: "loadout", text: "Press T: pick protection" };
    for (const [id, text] of D.leads) {
      if (doneLead(id) || (S.restarted && TK[id] && TK[id].zone === "press")) continue;
      if (id === "i_autopsy" && S.restarted) continue; // bin sits in the press aisle
      return { key: id, text, target: TK[id] || IN[id] };
    }
    return { key: "loadout", text: "Press T: pick protection" };
  }
  function tutorialCheck() {
    if (S.tut >= D.tutorial.length) return;
    const st = D.tutorial[S.tut]; let done = false;
    if (st.id === "walk") done = Math.hypot(st.target.x - S.pos.x, st.target.z - S.pos.z) < 4 || S.scans > 0 || Object.keys(S.tags).length > 0;
    else if (st.id === "scan") done = S.scans > 0;
    else if (st.id === "tag") done = Object.keys(S.tags).length > 0;
    else if (st.id === "watch") done = obs("t_blank");
    if (!done) return;
    S.tut++; radioQ.length = 0;
    if (S.tut < D.tutorial.length) radio(D.tutorial[S.tut].radio);
    else { radio("Training's over. Follow the leads, or don't. Clock's running."); award("tut", 100, "Training complete"); }
  }

  function updateHUD() {
    const o = objective();
    if (o.key !== S.objKey) { S.objKey = o.key; type($("objText"), o.text, { cps: 60 }); }
    let dist = "";
    if (o.target) { const d = Math.hypot(o.target.x - S.pos.x, o.target.z - S.pos.z); dist = d > 2.5 ? Math.round(d) + " m" : "Here"; wp.visible = d > 2.5; wp.position.set(o.target.x, 0, o.target.z); }
    else wp.visible = false;
    hudSet("objDist", dist);
    let wSum = 0, un = 0; D.hazards.forEach((h) => { wSum += SEVW[h.sev]; if (!tagged(h.id)) un += SEVW[h.sev]; });
    const risk = Math.round((100 * un) / wSum); hudSet("riskTxt", risk + "%");
    const rb = $("riskBar"); rb.style.width = risk + "%"; rb.style.background = risk > 60 ? "var(--danger)" : risk > 25 ? "var(--warn)" : "var(--ok)";
    const m = Math.floor(S.gameMin); hudSet("clock", `06:${String(m).padStart(2, "0")}`);
    $("clock").className = "mono " + (m >= 40 ? "late" : m >= 17 && !S.restarted ? "warn" : "");
    hudSet("clockNote", S.restarted ? "Press aisle closed · ends 06:45" : "Press aisle closes 06:20");
    hudSet("points", S.points.toLocaleString("en-US"));
    $("scanCd").style.width = (100 * (1 - S.scanCd / SCAN_CD)).toFixed(0) + "%";
    const heading = (((-S.yaw * 180) / Math.PI) % 360 + 360) % 360, cw = $("compass").clientWidth;
    $("compassStrip").style.transform = `translateX(${cw / 2 - (heading + 360) * 2}px)`;
    if (o.target && wp.visible) {
      const tyaw = Math.atan2(-(o.target.x - S.pos.x), -(o.target.z - S.pos.z));
      let diff = ((-tyaw * 180) / Math.PI - heading + 540) % 360 - 180;
      $("wpPin").hidden = Math.abs(diff) * 2 > cw / 2 - 8; $("wpPin").style.left = cw / 2 + diff * 2 + "px";
    } else $("wpPin").hidden = true;
  }

  /* ---------------- Input ---------------- */
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "escape") { if (!$("modal").hidden && $("modal").dataset.closable === "1") closeModal(); else if (!$("tablet").hidden && !S.ended) closeTablet(); return; }
    if (S.phase !== "recon" || S.modalOpen) return;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(k)) e.preventDefault();
    S.keys[k] = true;
    if (k === "q") scan();
    else if (k === "e") { if (S.observing) return; const u = nearestUsable(); if (u) interact(u); else toast("Get closer to a worker or something to inspect."); }
    else if (k === "f") { const t = centerTarget(true); if (t && t.inRange) interact(t.ud); else toast("Aim the circle at a hazard, then press F."); }
    else if (k === "t" || k === "tab") openTablet("protect");
    else if (k === "h") hint();
  });
  addEventListener("keyup", (e) => { S.keys[e.key.toLowerCase()] = false; });
  addEventListener("blur", () => (S.keys = {}));
  $("btnScan").onclick = scan; $("btnTablet").onclick = () => openTablet("protect"); $("btnHint").onclick = hint;

  let drag = null;
  canvas.addEventListener("pointerdown", (e) => { if (S.phase !== "recon" || S.modalOpen) return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; S.yaw -= dx * 0.0045; S.pitch = clamp(S.pitch - dy * 0.0045, -1.2, 1.0); });
  canvas.addEventListener("pointerup", (e) => { if (!drag) return; const click = drag.moved < 7; drag = null; if (click) clickAt(e.clientX, e.clientY); });

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const RANGE = { hazard: 7, decoy: 7, worker: 4.5, intel: 4 };
  function pick(nx, ny, withFloor) { v2.set(nx, ny); ray.setFromCamera(v2, camera); const hits = ray.intersectObjects(withFloor ? W.interact.concat([W.floor]) : W.interact, false); return hits[0] || null; }
  function centerTarget(hazardsOnly) {
    v2.set(0, 0); ray.setFromCamera(v2, camera);
    const h = ray.intersectObjects(W.interact, false).find((x) => !hazardsOnly || x.object.userData.kind === "hazard" || x.object.userData.kind === "decoy");
    if (!h || h.distance > 12) return null;
    const ud = h.object.userData, p = h.object.getWorldPosition(new THREE.Vector3());
    return { ud, inRange: Math.hypot(p.x - S.pos.x, p.z - S.pos.z) <= RANGE[ud.kind] };
  }
  // E targets the nearest worker or intel point roughly in front of you; no precise aiming needed.
  function nearestUsable() {
    const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw); let best = null, bs = 1e9;
    const cands = D.tasks.filter((t) => !(S.observed[t.id] && (S.interviewed[t.id] || (S.restarted && t.zone === "press")))).map((t) => ({ kind: "worker", id: t.id, x: t.x, z: t.z, r: RANGE.worker }))
      .concat(D.intel.filter((i) => (!i.spawn || S.nm) && !doneLead(i.id)).map((i) => ({ kind: "intel", id: i.id, x: i.x, z: i.z, r: RANGE.intel })));
    for (const c of cands) {
      const dx = c.x - S.pos.x, dz = c.z - S.pos.z, d = Math.hypot(dx, dz); if (d > c.r) continue;
      const dot = d > 0.01 ? (dx * fx + dz * fz) / d : 1; if (dot < -0.1 && d > 3.2) continue;
      const sc = d - dot * 2; if (sc < bs) { bs = sc; best = c; }
    }
    return best;
  }
  function clickAt(cx, cy) {
    const h = pick((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1, true); if (!h) return;
    const ud = h.object.userData;
    if (ud.kind === "floor") { S.moveTarget = { x: h.point.x, z: h.point.z }; return; }
    const p = h.object.getWorldPosition(new THREE.Vector3()), d = Math.hypot(p.x - S.pos.x, p.z - S.pos.z);
    if (d <= RANGE[ud.kind]) interact(ud);
    else { const k = (d - RANGE[ud.kind] + 0.8) / d; S.moveTarget = { x: S.pos.x + (p.x - S.pos.x) * k, z: S.pos.z + (p.z - S.pos.z) * k }; }
  }
  function interact(ud) {
    if (ud.kind === "hazard" || ud.kind === "decoy") openTag(ud);
    else if (ud.kind === "worker") startObserve(ud.id);
    else if (ud.kind === "intel") openIntel(ud.id);
  }

  /* ---------------- Movement ---------------- */
  function blocked(x, z) { for (const c of W.colliders) if (Math.abs(x - c.x) < c.hw && Math.abs(z - c.z) < c.hd) return true; return false; }
  function move(dt) {
    if (S.ended) return;
    const K = S.keys; let f = 0, r = 0;
    if (K.w || K.arrowup) f += 1; if (K.s || K.arrowdown) f -= 1; if (K.d || K.arrowright) r += 1; if (K.a || K.arrowleft) r -= 1;
    let mx = 0, mz = 0;
    if (f || r) { S.moveTarget = null; const sn = Math.sin(S.yaw), cs = Math.cos(S.yaw); mx = -sn * f + cs * r; mz = -cs * f - sn * r; const l = Math.hypot(mx, mz); mx /= l; mz /= l; }
    else if (S.moveTarget) { const dx = S.moveTarget.x - S.pos.x, dz = S.moveTarget.z - S.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) S.moveTarget = null; else { mx = dx / d; mz = dz / d; } }
    if (!mx && !mz) return;
    const sp = (K.shift ? 6.5 : 4.2) * dt, nx = S.pos.x + mx * sp, nz = S.pos.z + mz * sp; let moved = false;
    if (!blocked(nx, S.pos.z)) { S.pos.x = nx; moved = true; }
    if (!blocked(S.pos.x, nz)) { S.pos.z = nz; moved = true; }
    if (!moved) S.moveTarget = null;
    S.bob += dt * 9;
  }

  /* ---------------- Sonar scanner ---------------- */
  function scanLook(on) {
    $("scanFx").hidden = !on;
    scene.background.set(on ? SCANBG : BG); scene.fog.color.set(on ? SCANBG : BG); scene.fog.near = on ? 12 : 28; scene.fog.far = on ? 50 : 75;
    W.lights.hemi.color.set(on ? 0x4f9bd6 : 0xe8eef4); W.lights.hemi.intensity = on ? 0.5 : 0.75; W.lights.sun.intensity = on ? 0.25 : 0.75;
  }
  function scan() {
    if (S.phase !== "recon" || S.modalOpen) return;
    if (S.scanCd > 0) { toast("Scanner recharging"); return; }
    S.scanCd = SCAN_CD; S.scanT = 6; S.scans++; S.pulseR = 0.5; pulse.visible = true; scanLook(true); ping();
  }

  /* ---------------- Modals ---------------- */
  function openModal(html, closable = true) { S.modalOpen = true; S.keys = {}; S.moveTarget = null; $("modalBody").innerHTML = html; const m = $("modal"); m.dataset.closable = closable ? "1" : "0"; m.hidden = false; return $("modalBody"); }
  function closeModal() { $("modal").hidden = true; S.modalOpen = false; }

  const SVG = {
    cut: '<path d="M4 26 L26 4 L28 10 L10 28 Z" fill="currentColor"/>',
    crush: '<path d="M16 2 v10 M10 7 l6 6 6-6 M16 30 v-10 M10 25 l6-6 6 6" stroke="currentColor" stroke-width="3" fill="none"/>',
    abrasion: '<path d="M4 10 h24 M4 16 h24 M4 22 h24" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3"/>',
    grip: '<path d="M16 3 C 9 13 7 17 7 21 a9 9 0 0 0 18 0 c0-4-2-8-9-18z" fill="currentColor"/>',
    chem: '<path d="M12 3 h8 M14 3 v9 L6 27 h20 L18 12 V3" stroke="currentColor" stroke-width="2.5" fill="none"/><path d="M9 22 h14 l2 5 H7z" fill="currentColor"/>',
    heat: '<path d="M16 2 C 20 10 26 12 24 21 a8 8 0 0 1-16 0 c0-5 4-7 4-12 3 3 3 5 4 7 0-6 0-9 0-14z" fill="currentColor"/>',
    none: '<circle cx="16" cy="16" r="12" stroke="currentColor" stroke-width="3" fill="none"/><path d="M8 24 L24 8" stroke="currentColor" stroke-width="3"/>',
    clock: '<circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 4v4l3 2" stroke="currentColor" stroke-width="1.5" fill="none"/>',
    hand: '<path d="M4 15 V7 a1 1 0 0 1 2 0 V5 a1 1 0 0 1 2 0 V4 a1 1 0 0 1 2 0 V6 a1 1 0 0 1 2 0 v6 c0 2-1 3-3 3z" stroke="currentColor" stroke-width="1.3" fill="none"/>',
    warn: '<path d="M8 1.5 L15 14.5 H1z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 6v4M8 11.5v1" stroke="currentColor" stroke-width="1.5"/>'
  };
  const svg = (k, size = 32) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${SVG[k]}</svg>`;

  function openTag(ud) {
    const o = ud.kind === "decoy" ? DC[ud.id] : HZ[ud.id];
    openModal(`<div class="stack" style="gap:14px">
      <span class="eyebrow">Tag what you see</span>
      <p style="font-size:17px" id="tagSee"></p>
      <div class="icons" id="tagTypes">${D.categories.map((c) => `<button type="button" data-cat="${c.id}" style="color:${c.color}">${svg(c.id)}<span style="color:var(--fg)">${esc(c.label)}</span></button>`).join("")}</div>
      <div id="sevWrap" hidden><h3 style="margin-bottom:8px">How bad?</h3><div class="sevs">${D.severities.map((s) => `<button type="button" data-sev="${s}">${s}</button>`).join("")}</div></div>
    </div>`);
    type($("tagSee"), o.see, { cps: 70 });
    let cat = null;
    document.querySelectorAll("#tagTypes [data-cat]").forEach((b) => (b.onclick = () => {
      cat = b.dataset.cat; document.querySelectorAll("#tagTypes [data-cat]").forEach((x) => x.classList.toggle("sel", x === b));
      if (cat === "none") saveTag(ud, cat, null); else $("sevWrap").hidden = false;
    }));
    document.querySelectorAll("[data-sev]").forEach((b) => (b.onclick = () => saveTag(ud, cat, b.dataset.sev)));
  }
  function saveTag(ud, cat, sev) {
    const first = !S.tags[ud.id]; S.tags[ud.id] = { cat, sev };
    const o = ud.kind === "decoy" ? DC[ud.id] : HZ[ud.id], c = CAT[cat];
    if (markers[ud.id]) scene.remove(markers[ud.id]);
    const mk = World.tagMarker(c.color, cat === "none" ? "–" : c.label[0]); mk.position.set(o.x, o.y + 1.25, o.z); scene.add(mk); markers[ud.id] = mk;
    closeModal();
    if (ud.kind === "hazard") {
      if (cat === "none") { pop("That one IS a hand hazard", "bad"); buzz(); return; }
      if (first || !S.awarded["found:" + ud.id]) { award("found:" + ud.id, 100, "Hazard found"); chime(); }
      if (cat === o.cat) award("type:" + ud.id, 50, "Right type"); else pop("Type looks wrong. Re-tag?", "bad");
    } else {
      if (cat === "none") { award("decoy:" + ud.id, 50, "Good call: controlled"); chime(); }
      else { if (!S.awarded["false:" + ud.id]) { S.awarded["false:" + ud.id] = true; addPoints(-50, "False alarm"); } buzz(); }
    }
  }

  function intelCard(e) { return `<div class="tcard slam"><span class="eyebrow">Evidence card</span><b>${esc(D.evidence[e].title)}</b><span class="muted" style="font-size:13px">${esc(D.evidence[e].body)}</span></div>`; }
  function openIntel(id) {
    const it = IN[id];
    if (it.game === "autopsy") return openAutopsy();
    const first = !S.intel[id]; S.intel[id] = true;
    openModal(`<div class="stack"><span class="eyebrow">Intel · ${esc(it.short)}</span><p style="font-size:17px" id="intelTxt"></p><div id="intelCard"></div>
      <div class="row" style="justify-content:flex-end"><button class="btn" type="button" id="iOk">Got it</button></div></div>`);
    type($("intelTxt"), it.text, { onDone: () => { if (it.evidence) $("intelCard").innerHTML = intelCard(it.evidence); } });
    $("iOk").onclick = () => { skipType($("intelTxt")); closeModal(); };
    if (first) { award("intel:" + id, 50, "Intel"); addEvidence(it.evidence); }
  }

  function openAutopsy() {
    if (S.autopsy) { toast("Already examined."); return; }
    const zones = [["tips", "Fingertips", `<rect class="zone" data-z="tips" x="40" y="10" width="124" height="38" rx="10"/>`], ["crotch", "Thumb crotch", `<circle class="zone" data-z="crotch" cx="58" cy="150" r="18"/>`],
      ["palm", "Palm", `<rect class="zone" data-z="palm" x="72" y="128" width="78" height="62" rx="8"/>`], ["thumbtip", "Thumb tip", `<circle class="zone" data-z="thumbtip" cx="20" cy="118" r="14"/>`], ["cuff", "Cuff", `<rect class="zone" data-z="cuff" x="64" y="240" width="96" height="40" rx="4"/>`]];
    const sel = new Set();
    openModal(`<div class="stack" style="gap:12px"><span class="eyebrow">Glove autopsy</span><p id="aTxt" style="font-size:16px"></p>
      <div class="autopsy"><svg viewBox="0 0 200 290" aria-label="Used glove, palm side">
        <g fill="#7f8992" stroke="#4b5e5e" stroke-width="2"><rect x="44" y="20" width="26" height="110" rx="12"/><rect x="74" y="8" width="26" height="122" rx="12"/><rect x="104" y="12" width="26" height="118" rx="12"/><rect x="134" y="30" width="24" height="100" rx="12"/>
        <path d="M40 120 Q 10 100 12 120 Q 16 150 50 175 L 60 160 Z"/><rect x="40" y="110" width="120" height="132" rx="20"/><rect x="62" y="236" width="100" height="44" rx="4" fill="#6b747c"/></g>
        <g fill="#00a28f" opacity="0.5"><rect x="44" y="64" width="116" height="136" rx="16"/></g>
        <g fill="#141d1d"><circle cx="57" cy="26" r="6"/><circle cx="87" cy="15" r="7"/><circle cx="117" cy="19" r="5"/><circle cx="146" cy="36" r="4"/></g>
        <path d="M46 138 L 68 160" stroke="#141d1d" stroke-width="5"/><path d="M46 138 L 68 160" stroke="#c0392b" stroke-width="1.5"/>
        ${zones.map((z) => z[2]).join("")}</svg>
        <div class="stack"><h3>Tap where it failed</h3><div class="row" id="zl">${zones.map(([id, l]) => `<button class="ev" type="button" data-z="${id}" style="color:var(--fg)">${l}</button>`).join("")}</div>
          <button class="btn" id="aSubmit" type="button">Submit</button><div id="aResult"></div></div></div></div>`);
    type($("aTxt"), "Thrown away 2.5 hours into the shift. Find every failure point.");
    const sync = () => { document.querySelectorAll("#modalBody .zone").forEach((z) => z.classList.toggle("sel", sel.has(z.dataset.z))); document.querySelectorAll("#zl [data-z]").forEach((b) => (b.style.borderColor = sel.has(b.dataset.z) ? "var(--warn)" : "")); };
    document.querySelectorAll("#modalBody [data-z]").forEach((z) => (z.onclick = () => { const k = z.dataset.z; sel.has(k) ? sel.delete(k) : sel.add(k); sync(); }));
    $("aSubmit").onclick = () => {
      const right = ["tips", "crotch"].filter((z) => sel.has(z)).length, wrong = [...sel].filter((z) => !["tips", "crotch"].includes(z)).length;
      S.autopsy = { right, wrong, ok: right > 0 }; S.intel.i_autopsy = true;
      $("aResult").innerHTML = `<p style="font-size:14px"><b>${right === 2 && !wrong ? "Clean read." : right ? "Partly right." : "Missed it."}</b> Fingertips worn through. Thumb crotch cut through.</p>${right ? intelCard("e_autopsy") : ""}`;
      if (right) { addEvidence("e_autopsy"); award("autopsy", 25 * right + 25, "Autopsy"); }
      $("aSubmit").textContent = "Close"; $("aSubmit").onclick = closeModal;
    };
  }

  function startObserve(id) {
    const t = TK[id];
    if (S.observed[id]) { if (!S.interviewed[id] && !(S.restarted && t.zone === "press")) openInterview(id); return; }
    if (S.restarted && t.zone === "press") { toast("Press aisle is closed. You missed this one.", "bad"); return; }
    S.observing = { id, t: 0 }; $("observe").hidden = false; $("obsPanel").hidden = false; $("obsName").textContent = t.short; $("obsBar").style.width = "0%"; tick(); tone(660, 0.12, 0.05, "triangle");
  }
  function taskCard(t) {
    return `<div class="tcard"><b>${esc(t.short)}</b> <span class="muted" style="font-size:13px">${t.workers} workers</span>
      <div class="irow"><span class="ic">${svg("clock", 16)}</span><span>${esc(t.card.freq)}</span></div>
      <div class="irow"><span class="ic">${svg("hand", 16)}</span><span>${esc(t.card.moves)}</span></div>
      <div class="irow flag"><span class="ic">${svg("warn", 16)}</span><span>${esc(t.card.issue)}</span></div></div>`;
  }
  function finishObserve(id) {
    S.observed[id] = true; S.observing = null; $("observe").hidden = true; $("obsPanel").hidden = true; award("obs:" + id, 75, "Task observed");
    if (id === "t_jam") radio("See that? Gloves off to clear the jam.");
    openInterview(id);
  }
  function openInterview(id) {
    const t = TK[id], qs = t.q.slice().sort(() => Math.random() - 0.5);
    openModal(`<div class="stack" style="gap:12px"><span class="eyebrow">Task card</span>${taskCard(t)}
      <h3>Ask one question</h3><div class="stack" id="qs">${qs.map(([k, q]) => `<button class="choice" type="button" data-k="${k}">"${esc(q)}"</button>`).join("")}</div>
      <div id="qReply"></div><div class="row" style="justify-content:flex-end"><button class="btn ghost" type="button" id="qSkip">Skip</button></div></div>`);
    $("qSkip").onclick = closeModal;
    document.querySelectorAll("#qs .choice").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k, reply = t.q.find((x) => x[0] === k)[2]; S.interviewed[id] = k;
      document.querySelectorAll("#qs .choice").forEach((x) => { x.disabled = true; if (x === b) x.style.borderColor = "var(--accent)"; });
      $("qReply").innerHTML = `<div class="speech"><span class="who">${esc(t.short)}</span><span id="qr"></span></div>`;
      type($("qr"), `"${reply}"`, { onDone: () => {
        if (k === "good") { award("q:" + id, 50, "Good question"); if (t.evidence) { addEvidence(t.evidence); $("qReply").insertAdjacentHTML("beforeend", intelCard(t.evidence)); } }
        else pop(k === "leading" ? "Leading question" : "Closed question", "bad");
      } });
      $("qSkip").textContent = "Done";
    }));
  }

  function hint() {
    if (S.phase !== "recon") return;
    const done = (u) => (u.startsWith("e_") ? has(u) : u.startsWith("t_") ? obs(u) : tagged(u));
    const h = D.hints.find((x) => !done(x.unless)); S.hints++;
    radio((h ? h.text : "You've covered it. Press T.") + " (−3)");
  }

  /* ---------------- Near miss (06:08) ---------------- */
  function nearMiss() {
    S.nm = { t: 0 }; plate.visible = true; plate.position.set(-22, 1.45, -8.2); plate.rotation.set(0, 0.05, 0);
    clang(); S.shake = 0.6; $("flash").hidden = false; setTimeout(() => ($("flash").hidden = true), 140);
    W.workers.t_blank.jerk = 1.2;
    const it = IN.i_nearmiss; W.spot("intel", it); makeIcon(it.id, it.x, 1.4, it.z, "intel");
    const d = Math.hypot(-22 - S.pos.x, -7.5 - S.pos.z);
    if (d < 16) { S.slow = 1.3; S.intel.i_nearmiss = true; addEvidence("e_nearmiss"); award("nm", 100, "Near miss witnessed"); radio("Blank slipped. Glove sliced at the thumb. That's your evidence."); }
    else radio("Something just hit the floor at the blank stacker. Go look.");
  }

  /* ---------------- Check-in ---------------- */
  function openCheckin() {
    const items = [["glasses", "Safety glasses", 1], ["vest", "Hi-vis vest", 1], ["shoes", "Safety shoes", 1], ["hearing", "Hearing protection", 1], ["coverall", "Coverall", 0], ["resp", "Respirator", 0]];
    const on = new Set();
    openModal(`<div class="stack" style="gap:14px"><span class="eyebrow">Gate · Halvorsen Stamping</span><h2 id="ciT"></h2>
      <div class="ppe">${items.map(([id, l]) => `<button type="button" data-p="${id}">${l}</button>`).join("")}</div>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="ppeGo" type="button">Enter the plant</button></div></div>`, false);
    type($("ciT"), "Suit up. What do you wear on a live stamping floor?", { cps: 60 });
    document.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { const k = b.dataset.p; on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle("sel", on.has(k)); }));
    $("ppeGo").onclick = () => {
      const missing = items.filter(([id, , r]) => r && !on.has(id)).map(([, l]) => l), extra = items.filter(([id, , r]) => !r && on.has(id));
      S.ppe = { missing };
      if (missing.length) { S.trust.dana -= 10; S.log.push({ beat: "Gate", text: "Entered without " + missing.join(", ").toLowerCase(), d: { dana: -10 }, kind: "bad" }); }
      else { if (!extra.length) S.trust.dana += 5; award("ppe", 50, "Suited up right"); }
      closeModal(); beginRecon();
    };
  }
  function beginRecon() {
    S.phase = "recon"; $("hud").hidden = false; hands.visible = true; setStage(1); refreshIcons();
    if (S.ppe.missing.length) radio(`No ${S.ppe.missing[0].toLowerCase()}? Dana will hear about that.`);
    radio(D.tutorial[0].radio);
  }
  $("btnDeploy").onclick = () => { initAudio(); initMusic(); skipType($("briefTerm")); $("brief").hidden = true; S.phase = "checkin"; S.yaw = 0; S.pitch = -0.08; openCheckin(); };

  /* ---------------- Scoring ---------------- */
  function isCovered(hid) {
    const h = HZ[hid], t = TK[h.task], L = S.loadout[t.id], g = GL[L.glove], r = D.rules[hid];
    if (r.sleeves) return !!L.sleeves;
    if (r.eng && !L.eng) return false;
    if (g.dex < t.dexMin) return false;
    for (const k of ["cut", "abrasion", "grip", "impact", "chem"]) if (r[k] && g[k] < r[k]) return false;
    return true;
  }
  function costs() {
    const sh = D.site.workersPerYearShifts, totalW = D.tasks.reduce((a, t) => a + t.workers, 0), base = totalW * sh * GL.g_gp.price * GL.g_gp.pairs;
    let glove = 0, sleeves = 0, eng = 0; const skus = new Set();
    D.tasks.forEach((t) => { const L = S.loadout[t.id], g = GL[L.glove]; skus.add(g.id); glove += t.workers * sh * g.price * g.pairs; if (L.sleeves) { sleeves += t.workers * sh * D.addons.sleeves.perShift; skus.add("sl"); } if (L.eng) eng = D.site.engControlCost; });
    const injBase = Object.values(D.injuriesByHazard).reduce((a, b) => a + b, 0) * D.site.injuryCost;
    let injAfter = 0; for (const [h, n] of Object.entries(D.injuriesByHazard)) injAfter += n * (isCovered(h) ? 1 - D.site.injuryReduction : 1) * D.site.injuryCost;
    const proposed = glove + sleeves + eng;
    return { base, glove, sleeves, eng, proposed, injBase, injAfter, saved: base + injBase - (proposed + injAfter), skus: skus.size };
  }
  function score() {
    let wSum = 0, cov = 0, rec = 0;
    D.hazards.forEach((h) => { const w = SEVW[h.sev]; wSum += w; if (isCovered(h.id)) cov += w; const tg = S.tags[h.id]; if (tg && tg.cat === h.cat) rec += w * (tg.sev === h.sev ? 1 : 0.6); });
    const decoyErr = D.decoys.filter((d) => S.tags[d.id] && S.tags[d.id].cat !== "none").length;
    const recognition = clamp(rec / wSum - 0.05 * decoyErr, 0, 1), coverage = cov / wSum;
    const safety = Math.round(100 * (0.7 * coverage + 0.3 * recognition));
    let pw = 0, pSum = 0;
    D.tasks.forEach((t) => { const g = GL[S.loadout[t.id].glove]; const p = g.dex < t.dexMin ? 15 : Math.min(100, 55 + (g.dex - t.dexMin) * 6 + g.comfort * 7); pw += p * t.workers; pSum += t.workers; });
    const productivity = Math.round(pw / pSum), c = costs(), tco = clamp(Math.round((c.saved / D.site.savingsTarget) * 100), 0, 100);
    const trust = Math.round((S.trust.dana + S.trust.mark) / 2), overall = Math.round((safety + productivity + tco + trust) / 4) - 3 * S.hints;
    const signed = S.trust.dana >= 55 && S.trust.mark >= 50, uncovered = D.hazards.filter((h) => !isCovered(h.id)), incident = uncovered.some((h) => h.sev === "Critical");
    let grade = overall >= 90 ? "S" : overall >= 80 ? "A" : overall >= 65 ? "B" : "C";
    if (grade === "S" && recognition < 0.75) grade = "A";
    if ((incident || !signed) && grade !== "C") grade = "C";
    const stars = { safety: !incident, savings: c.saved >= D.site.savingsStar, deal: signed };
    return { safety, productivity, tco, trust, overall, signed, incident, uncovered, recognition, coverage, decoyErr, c, grade, stars };
  }

  /* ---------------- Field tablet ---------------- */
  let tab = "protect", confirming = false;
  function openTablet(which) { if (S.phase !== "recon") return; tab = which || tab; confirming = false; S.modalOpen = true; S.keys = {}; S.moveTarget = null; $("tablet").hidden = false; renderTablet(); }
  function closeTablet() { $("tablet").hidden = true; S.modalOpen = false; S.selGlove = null; }
  function renderTablet() {
    $("tabbar").innerHTML = `<span class="eyebrow" style="padding:0 14px">Stage 2 · Pick protection</span>` +
      [["protect", "Protection"], ["map", "Map"], ["evidence", "Evidence"]].map(([k, l]) => `<button type="button" class="${k === tab ? "on" : ""}" data-tab="${k}">${l}</button>`).join("") +
      `<span class="sp"></span>${S.ended ? "" : `<button type="button" id="tabClose">Back to floor</button>`}`;
    $("tabbar").querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; confirming = false; renderTablet(); }));
    if ($("tabClose")) $("tabClose").onclick = closeTablet;
    const body = $("tabbody");
    if (tab === "map") { body.innerHTML = `<canvas id="mapCanvas" width="900" height="600"></canvas><p class="muted" style="font-size:13px;margin-top:8px">Triangle: you. Circles: your tags. Squares: workers (filled = watched).</p>`; drawMap(); }
    else if (tab === "evidence") { const ev = Object.keys(S.evidence); body.innerHTML = ev.length ? `<div class="cards">${ev.map((e) => `<div class="tcard"><b>${esc(D.evidence[e].title)}</b><span class="muted" style="font-size:13px">${esc(D.evidence[e].body)}</span></div>`).join("")}</div><p class="muted" style="margin-top:10px;font-size:13px">You'll play these in the meeting.</p>` : `<p class="muted">No evidence yet. Inspect intel and ask good questions.</p>`; }
    else renderProtect(body);
    renderFoot();
  }
  function pipsRow(label, v) { return `<div><span>${label}</span><i>${"●".repeat(v)}${"○".repeat(5 - v)}</i></div>`; }
  function renderProtect(body) {
    body.innerHTML = `<div class="loadout"><div class="stack"><h3>Your crews</h3><p class="muted" style="font-size:13px">Drag a glove onto a crew, or click a glove and then a crew.</p><div class="slots">${D.tasks.map((t) => {
        const L = S.loadout[t.id], g = GL[L.glove], seen = obs(t.id);
        const chips = D.hazards.filter((h) => h.task === t.id && tagged(h.id)).map((h) => `<span class="${isCovered(h.id) ? "y" : "n"}">${isCovered(h.id) ? "✓" : "✗"} ${esc(h.short)}</span>`);
        if (seen && g.dex < t.dexMin) chips.push(`<span class="n">✗ Too stiff · comes off</span>`);
        const left = D.hazards.filter((h) => h.task === t.id && !tagged(h.id)).length;
        if (left) chips.push(`<span class="q">? ${left} not found</span>`);
        return `<div class="slot ${S.selGlove ? "target" : ""}" data-t="${t.id}"><h4>${esc(t.short)} <span class="muted" style="font-weight:400;font-size:12px">${t.workers} workers</span></h4>
          ${seen ? `<div class="muted" style="font-size:12px">${esc(t.card.moves)} · <span style="color:var(--warn)">${esc(t.card.issue)}</span></div>` : `<div class="muted" style="font-size:12px">Not watched. You're guessing.</div>`}
          <div class="glove">${esc(g.name)}</div><div class="hz">${chips.join("")}</div>
          <div class="adds"><button type="button" data-a="sleeves" data-t="${t.id}" class="${L.sleeves ? "on" : ""}">+ Cut sleeves</button><button type="button" data-a="eng" data-t="${t.id}" class="${L.eng ? "on" : ""}">+ Lockout &amp; jam tool</button></div></div>`; }).join("")}</div></div>
      <div class="stack"><h3>Glove rack</h3><div class="rack">${D.gloves.map((g) => `<div class="gcard ${S.selGlove === g.id ? "sel" : ""}" draggable="true" data-g="${g.id}"><h4>${esc(g.name)}</h4>
        <div class="pips">${pipsRow("Cut", g.cut)}${pipsRow("Grip", g.grip)}${pipsRow("Abrasion", g.abrasion)}${pipsRow("Impact", g.impact)}${pipsRow("Chemical", g.chem)}${pipsRow("Dexterity", g.dex)}</div>
        <span class="cost">$${(g.price * g.pairs).toFixed(2)} per worker per shift <span class="muted">($${g.price.toFixed(2)}/pair)</span></span></div>`).join("")}</div></div></div>`;
    body.querySelectorAll(".gcard").forEach((c) => {
      c.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", c.dataset.g); });
      c.onclick = () => { S.selGlove = S.selGlove === c.dataset.g ? null : c.dataset.g; renderTablet(); };
    });
    body.querySelectorAll(".slot").forEach((s) => {
      s.addEventListener("dragover", (e) => { e.preventDefault(); s.classList.add("over"); });
      s.addEventListener("dragleave", () => s.classList.remove("over"));
      s.addEventListener("drop", (e) => { e.preventDefault(); assign(s.dataset.t, e.dataTransfer.getData("text/plain")); });
      s.onclick = () => { if (S.selGlove) assign(s.dataset.t, S.selGlove); };
    });
    body.querySelectorAll(".adds button").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const L = S.loadout[b.dataset.t]; L[b.dataset.a] = !L[b.dataset.a]; renderTablet(); }));
  }
  function assign(tid, gid) { if (!GL[gid]) return; S.loadout[tid].glove = gid; S.selGlove = null; tick(); renderTablet(); }
  function renderFoot() {
    const c = costs(), diff = c.proposed - c.base;
    $("tabfoot").innerHTML = `<div class="sumbar"><div><span class="muted" style="font-size:12px">PPE cost per year</span><div class="big">${money(c.base)} → ${money(c.proposed)} <span style="font-size:16px;color:${diff <= 0 ? "var(--ok)" : "var(--warn)"}">${diff <= 0 ? "▼" : "▲"} ${money(Math.abs(diff))}</span></div></div>
      <div><span class="muted" style="font-size:12px">Glove types</span><div class="big">${c.skus}</div></div><span style="flex:1"></span>
      ${confirming ? `<span class="row"><span>Leave the floor for good?</span><button class="btn ghost" id="noGo" type="button">Not yet</button><button class="btn" id="yesGo" type="button">Go to meeting</button></span>` : `<button class="btn" id="goDebrief" type="button">Go to the meeting →</button>`}</div>`;
    const g = $("goDebrief"); if (g) g.onclick = () => { confirming = true; renderFoot(); };
    const n = $("noGo"); if (n) n.onclick = () => { confirming = false; renderFoot(); };
    const y = $("yesGo"); if (y) y.onclick = () => { closeTablet(); startDebrief(); };
  }
  function drawMap() {
    const cv = $("mapCanvas"), g = cv.getContext("2d"), s = 15, px = (x) => (x + 30) * s, pz = (z) => (z + 20) * s;
    g.fillStyle = "#0c1c1c"; g.fillRect(0, 0, 900, 600);
    g.fillStyle = S.restarted ? "rgba(255,90,60,0.18)" : "rgba(0,162,143,0.09)"; g.fillRect(px(-29.5), pz(-19.5), px(12.5) - px(-29.5), pz(-7) - pz(-19.5));
    g.strokeStyle = "#395a5b"; g.lineWidth = 3; g.strokeRect(px(-30), pz(-20), 60 * s, 40 * s);
    W.mapRects.forEach((r) => { g.fillStyle = r.c; g.fillRect(px(r.x - r.w / 2), pz(r.z - r.d / 2), r.w * s, r.d * s); });
    g.font = "600 14px 'Chakra Petch', sans-serif"; g.fillStyle = "#9aa6a8"; g.textAlign = "center";
    [["PRESS LINE", -8, -17], ["DIE CHANGE", -22, 2.5], ["RACKING", 21.5, -3.5], ["INSPECTION", 12, 5.2], ["BREAK ROOM", -25, 12.5], ["SUPPLY", 25, 13.5], ["GATE", 0, 18.8]].forEach(([t, x, z]) => g.fillText(t, px(x), pz(z)));
    D.tasks.forEach((t) => { g.strokeStyle = "#f5f5f5"; g.lineWidth = 2; if (obs(t.id)) { g.fillStyle = "#f5f5f5"; g.fillRect(px(t.x) - 6, pz(t.z) - 6, 12, 12); } g.strokeRect(px(t.x) - 6, pz(t.z) - 6, 12, 12); });
    Object.entries(S.tags).forEach(([id, tg]) => { const o = HZ[id] || DC[id], c = CAT[tg.cat]; g.fillStyle = c.color; g.beginPath(); g.arc(px(o.x), pz(o.z), 9, 0, 7); g.fill(); });
    g.save(); g.translate(px(S.pos.x), pz(S.pos.z)); g.rotate(-S.yaw); g.fillStyle = "#00a28f"; g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 8); g.lineTo(-8, 8); g.closePath(); g.fill(); g.restore();
  }

  /* ---------------- Debrief ---------------- */
  const BEATS = [
    { who: "dana", line: "So. What did you find?", cards: { e_log: 10, e_quote_rack: 10, e_nearmiss: 8 }, opts: [
      { t: "Your glove's too cheap. Go premium everywhere.", d: { dana: -10 }, r: "That's a pitch. I asked what you found.", tag: "Led with product, not findings" },
      { t: "Three of seven cuts were forearms at the racks. That needs sleeves, not just gloves.", req: () => has("e_log") || has("e_quote_rack") || tagged("h_forearm"), lock: "Injury log, racking quote or forearm tag", d: { dana: 20 }, r: "Huh. We've blamed the glove every time.", tag: "Found the forearm hazard nobody saw" },
      { t: "Let me walk you through it, area by area.", d: { dana: 6 }, r: "Okay. Go." }] },
    { who: "dana", line: "Two cuts were at the presses. Glove problem?", cards: { e_quote_jam: 10 }, opts: [
      { t: "Yes. A higher cut level fixes it.", d: { dana: -10 }, r: "I doubt it's that simple.", tag: "Overclaimed what a glove can do" },
      { t: "Partly. They strip gloves to clear jams. Add a lockout step and a jam tool.", req: () => obs("t_jam") || has("e_quote_jam"), lock: "Watch the Press 2 operator", d: { dana: 20 }, bonus: () => (S.loadout.t_jam.eng ? { dana: 5 } : null), r: "My supervisors won't admit that. Good catch.", tag: "Named the practice and the engineering fix" },
      { t: "I'd need to check.", d: { dana: -5 }, r: "I hoped you had." }] },
    { who: "dana", line: "Will they actually wear it?", cards: { e_quote_inspect: 10, e_autopsy: 5 }, opts: [
      { t: "Ours are the most comfortable on the market.", d: { dana: -5 }, r: "Everyone says that.", tag: "Unsupported claim" },
      { t: "Inspectors strip gloves to feel dents. A thin glove there, plus a wear trial.", req: () => obs("t_inspect") || has("e_quote_inspect"), lock: "Watch the inspector", d: { dana: 18 }, r: "A wear trial I can sell. Okay.", tag: "Used the workers' own experience" },
      { t: "We'll train the supervisors.", d: { dana: 4 }, r: "Training didn't fix it last time." }] },
    { who: "mark", intro: "Mark Feld walks in.", line: "I've got gloves at 55 cents. Yours are four dollars. Why?", timed: true, cards: { e_vend: 12, e_spec: 6 }, opts: [
      { t: "I can sharpen the price.", d: { mark: 5, dana: -5 }, discount: true, r: "Now we're talking. How sharp?", tag: "Discounted before showing value" },
      { t: "You use 3.1 pairs a shift. Ours last two shifts. Cost per shift drops.", req: () => has("e_vend"), lock: "Vending data", d: { mark: 20 }, r: "Cost per shift. Show me.", tag: "Reframed price per pair to cost per shift" },
      { t: "You get what you pay for.", d: { mark: -10 }, r: "Every vendor says that.", tag: "Answered with a cliché" }] },
    { who: "mark", line: "We already have a glove that works.", timed: true, cards: { e_autopsy: 10, e_log: 6, e_nearmiss: 8 }, opts: [
      { t: "Here's one of yours after 2.5 hours. Cut through at the thumb.", req: () => has("e_autopsy"), lock: "Glove autopsy", d: { mark: 15, dana: 5 }, r: "That's ours? After two hours?", tag: "Showed their own glove failing" },
      { t: "Seven cuts last year. Two stitched.", req: () => has("e_log"), lock: "Injury log", d: { mark: 8, dana: 5 }, r: "Seven. I didn't know.", tag: "Put a number on the status quo" },
      { t: "We're the market leader.", d: { mark: -10 }, r: "Brands don't sign my POs.", tag: "Answered with brand, not evidence" }] },
    { who: "mark", line: "Show me savings in my budget.", timed: true, cards: { e_overheard: 12, e_vend: 6 }, opts: [
      { dyn: true, d: { mark: 18 }, r: "That I can take to my director.", tag: "Put the saving in his budget" },
      { t: `Each cut costs about ${money(D.site.injuryCost)}. That's plant money.`, req: () => has("e_log"), lock: "Injury log", d: { mark: 10 }, r: "Not my line, but the plant manager cares." },
      { t: "You can't price safety.", d: { mark: -10, dana: -2 }, r: "I can. It's my job.", tag: "Dodged the money question" }] },
    { who: "dana", line: "So what are you asking for?", cards: {}, opts: [
      { t: "Sign a 12-month deal today.", d: { mark: -15, dana: -5 }, close: "hard", r: "Big ask for a first visit.", tag: "Asked for too much, too soon" },
      { t: "A 30-day trial on Line 2 and racking. We agree the measures up front.", d: { mark: 15, dana: 15 }, close: "trial", r: "Measured. Low risk. Deal.", tag: "Closed on a measured trial" },
      { t: "Think it over and call me.", d: { mark: -5, dana: -5 }, close: "none", r: "We'll be in touch.", tag: "No clear ask" }] }
  ];
  let beat = 0, beatState = "ask", lastDelta = {}, reaction = "", cardThisBeat = false, timerId = null, timeLeft = 0;
  function startDebrief() { S.phase = "debrief"; $("hud").hidden = true; scanLook(false); hands.visible = false; $("debrief").hidden = false; if (hum) hum.gain.value = 0.04; duckMusic(0.18); beat = 0; beatState = "ask"; renderDebrief(true); }
  function applyDelta(d, text, kind) { for (const [k, v] of Object.entries(d)) S.trust[k] = clamp(S.trust[k] + v, 0, 100); lastDelta = d; if (text) S.log.push({ beat: "Q" + (beat + 1), text, d, kind }); }
  function dynText() { const c = costs(); return c.proposed <= c.base ? `Glove spend drops from ${money(c.base)} to ${money(c.proposed)} a year.` : `Glove spend rises ${money(c.proposed - c.base)}, but cuts cost you ${money(c.injBase)} a year.`; }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
  function choose(o) {
    stopTimer(); const d = Object.assign({}, o.d), bonus = o.bonus && o.bonus();
    if (bonus) for (const [k, v] of Object.entries(bonus)) d[k] = (d[k] || 0) + v;
    if (o.discount) S.discounted = true; if (o.close) S.closeChoice = o.close;
    applyDelta(d, o.tag || null, Object.values(d).some((v) => v < 0) ? "bad" : "good");
    Object.values(d).some((v) => v >= 10) ? chime() : Object.values(d).some((v) => v < 0) ? buzz() : null;
    reaction = o.r; beatState = "react"; renderDebrief(true);
  }
  function renderDebrief(fresh) {
    const B = BEATS[beat], speaker = B.who, markIn = beat >= 3;
    const person = (id, name, role, color, ini, away) => { const v = S.trust[id], col = v < 35 ? "var(--danger)" : v < 55 ? "var(--warn)" : "var(--ok)";
      const dl = beatState === "react" && lastDelta[id] ? `<span class="delta ${lastDelta[id] > 0 ? "up" : "down"}">${lastDelta[id] > 0 ? "+" : ""}${lastDelta[id]}</span>` : "";
      return `<div class="person ${away ? "away" : ""} ${speaker === id && !away ? "speaking" : ""}"><div class="avatar" style="background:${color}">${ini}</div><div><b>${name}</b> <span class="muted" style="font-size:13px">${role}</span><div style="font-size:13px;margin-top:3px">Trust <span class="mono">${v}</span>${dl} <span class="muted">· need ${id === "dana" ? 55 : 50}</span></div><div class="bar" style="margin-top:4px"><i style="width:${v}%;background:${col}"></i></div></div></div>`; };
    const name = speaker === "dana" ? "Dana Ruiz · EHS" : "Mark Feld · Procurement";
    let html = `<div class="stages" style="position:static;transform:none;justify-content:center"><span class="done">1 · Walk the floor</span><span class="done">2 · Pick protection</span><span class="on">3 · Win the meeting</span></div>
      <div class="row" style="justify-content:space-between"><span class="eyebrow">Plant office</span><span class="muted mono" style="font-size:13px">${beat + 1} / ${BEATS.length}</span></div>
      <div class="duo">${person("dana", "Dana Ruiz", "EHS", "#00a28f", "DR", false)}${person("mark", "Mark Feld", "Procurement", "#d8eefd", "MF", !markIn)}</div>`;
    if (beatState === "ask") {
      html += `<div class="speech" id="speech">${B.intro ? `<p class="muted" style="font-size:14px;margin-bottom:6px">${esc(B.intro)}</p>` : ""}<span class="who">${name}</span><span id="line"></span></div>
        ${B.timed ? `<div id="timer"><i id="timerBar"></i></div>` : ""}<div class="stack" id="opts" hidden></div><div id="tray"></div>`;
    } else html += `<div class="speech"><span class="who">${name}</span><span id="line"></span></div><div class="row" style="justify-content:flex-end"><button class="btn" type="button" id="cont" hidden>${beat === BEATS.length - 1 ? "End meeting" : "Next"}</button></div>`;
    $("room").innerHTML = html;
    if (beatState === "ask") {
      const showOpts = () => {
        const box = $("opts"); box.hidden = false;
        box.innerHTML = B.opts.map((o, i) => { const ok = !o.req || o.req(); return `<button class="choice" type="button" data-i="${i}" ${ok ? "" : "disabled"}>${esc(o.dyn ? dynText() : o.t)}${ok ? "" : `<span class="lock">Needs: ${esc(o.lock)}</span>`}</button>`; }).join("");
        box.querySelectorAll(".choice").forEach((b) => (b.onclick = () => choose(B.opts[+b.dataset.i])));
        const ev = Object.keys(S.evidence);
        if (ev.length && Object.keys(B.cards).length) {
          $("tray").innerHTML = `<h3 style="margin-bottom:6px">Play evidence · one per question</h3><div class="tray">${ev.map((e) => `<button class="ev" type="button" data-e="${e}" ${cardThisBeat || S.usedCards[e] ? "disabled" : ""}>${esc(D.evidence[e].title)}</button>`).join("")}</div>`;
          $("tray").querySelectorAll(".ev").forEach((b) => (b.onclick = () => {
            const e = b.dataset.e, v = B.cards[e]; cardThisBeat = true; S.usedCards[e] = true;
            const d = { [speaker]: v || -3 }; applyDelta(d, v ? "Played " + D.evidence[e].title : "Irrelevant card: " + D.evidence[e].title, v ? "good" : "bad"); lastDelta = {};
            pop(v ? `${D.evidence[e].title} lands · +${v} trust` : "Not relevant · −3", v ? "ok" : "bad"); v ? chime() : buzz();
            $("speech").classList.remove("slam"); void $("speech").offsetWidth; $("speech").classList.add("slam");
            const keep = timeLeft; renderDebriefKeepTimer(keep);
          }));
        }
        if (B.timed && !timerId) {
          timeLeft = timeLeft > 0 ? timeLeft : 12; const total = 12;
          timerId = setInterval(() => { timeLeft -= 0.1; const tb = $("timerBar"); if (tb) tb.style.width = (100 * timeLeft) / total + "%";
            if (timeLeft <= 0) { stopTimer(); timeLeft = 0; applyDelta({ mark: -5 }, "Hesitated under price pressure", "bad"); reaction = "Nothing? Okay."; beatState = "react"; buzz(); renderDebrief(true); } }, 100);
        }
      };
      if (fresh) type($("line"), B.line, { cps: 50, onDone: showOpts }); else { $("line").textContent = B.line; showOpts(); }
      $("line").onclick = () => skipType($("line"));
    } else {
      type($("line"), reaction, { cps: 55, onDone: () => ($("cont").hidden = false) });
      $("cont").onclick = () => { lastDelta = {}; cardThisBeat = false; timeLeft = 0; if (beat < BEATS.length - 1) { beat++; beatState = "ask"; renderDebrief(true); } else showAAR(); };
    }
  }
  function renderDebriefKeepTimer(keep) { const id = timerId; timerId = null; if (id) clearInterval(id); timeLeft = keep; renderDebrief(false); }

  /* ---------------- After-action report ---------------- */
  function showAAR() {
    S.phase = "aar"; $("debrief").hidden = true; $("aar").hidden = false; duckMusic(0.24);
    const R = score(), c = R.c, nStars = Object.values(R.stars).filter(Boolean).length;
    let best = null; try { best = JSON.parse(localStorage.getItem("go-coldsteel-best") || "null"); } catch (e) {}
    const isBest = !best || nStars > best.stars || (nStars === best.stars && S.points > best.points);
    if (isBest) try { localStorage.setItem("go-coldsteel-best", JSON.stringify({ stars: nStars, points: S.points, grade: R.grade })); } catch (e) {}
    const out = R.incident ? ["Incident likely", "bad", "A critical hazard is still uncovered. Someone gets hurt before day 30."] : R.signed ? ["Trial signed", "good", "Dana and Mark agree to a 30-day trial."] : ["Bid lost", "bad", "Mark takes the 55¢ quote."];
    const logs = S.log.filter((l) => l.text).map((l) => ({ ...l, sum: Object.values(l.d).reduce((a, b) => a + b, 0) }));
    const bestM = logs.slice().sort((a, b) => b.sum - a.sum)[0];
    const crit = R.uncovered.filter((h) => h.sev === "Critical")[0];
    const worstM = crit ? { text: crit.short + " left uncovered. " + crit.miss } : logs.filter((l) => l.sum < 0).sort((a, b) => a.sum - b.sum)[0];
    const star = (on, label, sub) => `<div class="bigstar"><span class="s ${on ? "" : "off"}">★</span><b>${label}</b><span class="muted" style="font-size:12px">${sub}</span></div>`;
    const sc = (l, v) => `<div class="score"><span class="muted" style="font-size:12px">${l}</span><span class="big">${v}</span><div class="bar"><i style="width:${clamp(v, 0, 100)}%;background:${v >= 75 ? "var(--ok)" : v >= 50 ? "var(--warn)" : "var(--danger)"}"></i></div></div>`;
    const tagRows = D.hazards.map((h) => { const t = S.tags[h.id], ok = t && t.cat === h.cat; return `<tr><td>${esc(h.short)}</td><td>${t ? esc(CAT[t.cat].label + (t.sev ? " · " + t.sev : "")) : '<span class="muted">Missed</span>'}</td><td>${esc(CAT[h.cat].label)} · ${h.sev}</td><td>${!t ? "✗" : ok ? (t.sev === h.sev ? "✓" : "✓ type, ✗ severity") : "✗ type"}</td></tr>`; }).join("") +
      D.decoys.map((d) => { const t = S.tags[d.id]; return `<tr><td>${esc(d.short)}</td><td>${t ? esc(CAT[t.cat].label) : '<span class="muted">—</span>'}</td><td>Not a hand hazard</td><td>${!t || t.cat === "none" ? "✓" : "✗ false alarm"}</td></tr>`; }).join("");
    const loRows = D.tasks.map((t) => { const L = S.loadout[t.id], g = GL[L.glove], issues = [];
      if (g.dex < t.dexMin) issues.push("Too stiff: comes off");
      D.hazards.filter((h) => h.task === t.id && !isCovered(h.id)).forEach((h) => issues.push("Uncovered: " + h.short));
      return `<tr><td>${esc(t.short)}</td><td>${esc(g.name)}${L.sleeves ? " + sleeves" : ""}${L.eng ? " + lockout" : ""}</td><td>${issues.length ? issues.map(esc).join("<br>") : '<span style="color:var(--ok)">Covered</span>'}</td></tr>`; }).join("");
    const goodQ = Object.values(S.interviewed).filter((v) => v === "good").length;
    const lo = [["Recognise hazards", Math.round(R.recognition * 100)], ["Analyse tasks", Math.round((Object.keys(S.observed).length / 6) * 100)], ["Use worker experience", Math.min(100, Math.round(((goodQ + (S.autopsy ? S.autopsy.right : 0)) / 8) * 100))],
      ["Match protection", Math.round(R.coverage * 100)], ["Engineering fix", S.loadout.t_jam.eng ? 100 : 0], ["TCO case", R.tco], ["EHS conversation", S.trust.dana], ["Price pressure", S.discounted ? Math.min(40, S.trust.mark) : S.trust.mark],
      ["Trial close", S.closeChoice === "trial" ? 100 : 0], ["Safe behaviour", (S.ppe && S.ppe.missing.length ? 50 : 100) - (S.breach ? 30 : 0)]];
    $("aarBody").innerHTML = `
      <div class="row" style="justify-content:space-between;align-items:flex-start;gap:20px">
        <div class="stack" style="gap:6px"><span class="eyebrow">After-action report · Cold Steel</span><div class="outcome ${out[1]}" id="outT"></div><p>${esc(out[2])}</p>
          <p class="muted" style="font-size:13px">${isBest ? "New personal best." : `Personal best: ${best.stars}★ · ${best.points} pts`}</p></div>
        <div style="text-align:center"><div class="grade">${R.grade}</div><span class="eyebrow" style="color:var(--muted)">Grade</span></div>
      </div>
      <div class="bigstars">${star(R.stars.safety, "Safety", R.stars.safety ? "No critical gaps" : "Critical hazard uncovered")}${star(R.stars.savings, "Savings", money(c.saved) + " a year")}${star(R.stars.deal, "Deal", R.signed ? "Trial signed" : "No trial")}</div>
      <div class="scores">${sc("Injuries prevented", R.safety)}${sc("Productivity", R.productivity)}${sc("TCO saved", R.tco)}${sc("Trust", R.trust)}<div class="score"><span class="muted" style="font-size:12px">Field points</span><span class="big" style="color:var(--accent)">${S.points.toLocaleString("en-US")}</span></div></div>
      <div class="stack">${bestM && bestM.sum > 0 ? `<div class="moment"><span class="eyebrow" style="color:var(--ok)">Best moment</span><p>${esc(bestM.text)}</p></div>` : ""}${worstM ? `<div class="moment bad"><span class="eyebrow" style="color:var(--danger)">Worst moment</span><p>${esc(worstM.text)}</p></div>` : ""}</div>
      <details><summary>Details: tags, loadout, conversation, dashboard data</summary>
        <div class="tablewrap"><table class="lo-table"><thead><tr><th>On the floor</th><th>Your tag</th><th>Correct</th><th></th></tr></thead><tbody>${tagRows}</tbody></table></div>
        <div class="tablewrap"><table class="lo-table"><thead><tr><th>Crew</th><th>Your choice</th><th>Verdict</th></tr></thead><tbody>${loRows}</tbody></table></div>
        <table class="lo-table"><thead><tr><th colspan="2">Conversation</th></tr></thead><tbody>${logs.map((l) => `<tr><td class="mono muted">${esc(l.beat)}</td><td>${l.sum >= 0 ? "▲" : "▼"} ${esc(l.text)} <span class="muted mono">${l.sum > 0 ? "+" : ""}${l.sum}</span></td></tr>`).join("")}</tbody></table>
        <table class="lo-table"><thead><tr><th colspan="2">Sent to the manager dashboard (xAPI in the full build)</th></tr></thead><tbody>${lo.map(([l, v]) => `<tr><td>${l}</td><td class="mono" style="width:60px">${clamp(v, 0, 100)}</td></tr>`).join("")}</tbody></table>
      </details>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="replay" type="button">Play again</button></div>`;
    type($("outT"), out[0], { cps: 22 });
    if (R.signed && !R.incident) chime(); else buzz();
    $("replay").onclick = () => location.reload();
    $("aar").scrollTop = 0;
  }

  /* ---------------- Clock events ---------------- */
  function restartLine() { S.restarted = true; if (hum) hum.gain.value = 0.38; radio("Full rate. Press aisle's closed. Work racking, inspection, die change."); toast("06:20 · Press aisle closed", "bad"); refreshIcons(); }
  function windowClosed() { S.ended = true; scanLook(false); radio("Window's closed. Pick protection, then go see Dana and Mark."); if (S.observing) { S.observing = null; $("observe").hidden = true; $("obsPanel").hidden = true; } closeModal(); openTablet("protect"); }

  /* ---------------- Briefing ---------------- */
  (function () {
    const lines = "> CLIENT ..... Halvorsen Stamping\n> PROBLEM .... 7 hand cuts in 12 months\n> CATCH ...... Buyer has a glove at half the price\n> WINDOW ..... One shift. Press aisle closes 06:20\n> YOUR JOB ... Find the real cause. Win a trial.";
    type($("briefTerm"), lines, { cps: 55 });
    $("briefTerm").onclick = () => skipType($("briefTerm"));
    let best = null; try { best = JSON.parse(localStorage.getItem("go-coldsteel-best") || "null"); } catch (e) {}
    $("bestLine").textContent = best ? `Your best: ${best.stars}★ · ${best.points} points · grade ${best.grade}` : "";
  })();

  /* ---------------- Main loop ---------------- */
  let last = performance.now(), orbit = 0, pressPhase = 0, prevCycle = 0, iconT = 0;
  function frame(now) {
    const realDt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S.slow > 0) S.slow -= realDt;
    const dt = S.slow > 0 ? realDt * 0.3 : realDt;
    const period = S.restarted ? 1.8 : 4.5; pressPhase += dt / period;
    W.presses.forEach((p, i) => { p.ram.position.y = 3.25 + 0.95 * Math.cos((pressPhase + i * 0.33) * Math.PI * 2); });
    const cyc = Math.floor(pressPhase);
    if (cyc !== prevCycle) { prevCycle = cyc; if (S.phase === "recon") { const d = Math.min(...W.presses.map((p) => Math.hypot(p.x - S.pos.x, -12 - S.pos.z))); thump(clamp(1 - d / 45, 0, 1) * (S.restarted ? 0.9 : 0.35)); } }
    if (W.swing) { W.swing.rotation.z = 0.1 * Math.sin(now / 1100); W.swing.rotation.x = 0.05 * Math.sin(now / 800); }
    World.updateWorkers(W, dt, (id) => (S.restarted && TK[id] && TK[id].zone === "press" ? 1.8 : 1));
    // near-miss plate: slide off the stack, then drop
    if (S.nm && S.nm.t < 1) { S.nm.t += dt / 0.7; const k = Math.min(1, S.nm.t); plate.position.z = -8.2 + 0.9 * k; plate.position.y = k < 0.35 ? 1.45 : 1.45 - 1.42 * Math.pow((k - 0.35) / 0.65, 2); plate.rotation.x = k < 0.35 ? -0.15 * (k / 0.35) : -0.15 * (1 - (k - 0.35) / 0.65) + 0.35 * Math.sin((k - 0.35) * 9) * (1 - k); }
    // sonar
    if (S.pulseR > 0) {
      S.pulseR += 26 * dt; pulse.position.set(S.pos.x, 0.06, S.pos.z); pulse.scale.setScalar(S.pulseR); pulse.material.opacity = 0.75 * (1 - S.pulseR / 34);
      W.beacons.forEach((b) => { const d = Math.hypot(b.x - S.pos.x, b.z - S.pos.z); if (d <= S.pulseR && (!b.hidden || d < 8)) b.until = now + 6000; });
      if (S.pulseR > 34) { S.pulseR = 0; pulse.visible = false; }
    }
    W.beacons.forEach((b) => { b.g.visible = (b.until || 0) > now; if (b.g.visible) { const s = 1 + 0.25 * Math.sin(now / 300 + b.x); b.ring.scale.set(s, s, s); b.gem.rotation.y += dt * 2; } });
    wpChev.position.y = 3.4 + 0.2 * Math.sin(now / 300); wpRing.scale.setScalar(1 + 0.15 * Math.sin(now / 250));

    if (S.phase === "brief" || S.phase === "checkin") {
      orbit += dt * 0.07; camera.position.set(Math.sin(orbit) * 40, 26, Math.cos(orbit) * 30); camera.lookAt(0, 0, -2);
    } else if (S.phase === "recon") {
      if (!S.modalOpen) {
        move(dt); tutorialCheck();
        if (!S.ended) {
          S.gameMin += dt * (GAME_MIN / REAL_SECONDS);
          if (S.gameMin >= NEARMISS_AT && !S.nm) nearMiss();
          if (S.gameMin >= 17 && !S.warned.w17) { S.warned.w17 = true; radio("Three minutes to full rate. Finish the press aisle."); }
          if (S.gameMin >= RESTART_AT && !S.restarted) restartLine();
          if (S.gameMin >= 40 && !S.warned.w40) { S.warned.w40 = true; radio("Five minutes. Head for your tablet."); }
          if (S.gameMin >= GAME_MIN) windowClosed();
        }
        if (S.scanCd > 0) S.scanCd = Math.max(0, S.scanCd - dt);
        if (S.scanT > 0) { S.scanT -= dt; if (S.scanT <= 0) scanLook(false); }
        if (S.observing) {
          const t = TK[S.observing.id], d = Math.hypot(t.x - S.pos.x, t.z - S.pos.z);
          if (d > 5.2) { S.observing = null; $("observe").hidden = true; $("obsPanel").hidden = true; toast("Too far. Stay close to watch.", "bad"); }
          else {
            S.observing.t += dt; const k = Math.min(1, S.observing.t / OBS_TIME);
            $("obsRing").setAttribute("stroke-dashoffset", 163.4 * (1 - k)); $("obsBar").style.width = (k * 100).toFixed(0) + "%";
            // turn smoothly to face the worker's hands
            const ty = Math.atan2(-(t.x - S.pos.x), -(t.z - S.pos.z)); let dy = ((ty - S.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            S.yaw += dy * Math.min(1, dt * 5); S.pitch += (-0.22 - S.pitch) * Math.min(1, dt * 4);
            if (S.observing.t >= OBS_TIME) finishObserve(S.observing.id);
          }
        }
        if (S.restarted && S.pos.z < -7 && S.pos.x < 12.5) {
          S.breachT -= dt;
          if (S.breachT <= 0) { S.breachT = 8; if (!S.breach) { S.breach = true; S.trust.dana -= 5; S.log.push({ beat: "Floor", text: "Walked into the press aisle at full rate", d: { dana: -5 }, kind: "bad" }); addPoints(-100, "Press aisle breach"); } toast("Press aisle at full rate. Get out.", "bad"); }
        }
        const ov = IN.i_overheard; if (!S.intel.i_overheard && Math.hypot(ov.x - S.pos.x, ov.z - S.pos.z) < 3.2) openIntel("i_overheard");
      }
      const sh = S.shake > 0 ? (S.shake -= realDt, S.shake * 0.12) : 0;
      camera.position.set(S.pos.x + (Math.random() - 0.5) * sh, S.pos.y + Math.sin(S.bob) * 0.03 + (Math.random() - 0.5) * sh, S.pos.z);
      camera.rotation.y = S.yaw; camera.rotation.x = S.pitch;
      const parts = [];
      if (!S.modalOpen && !S.observing) {
        const t = centerTarget(true); if (t && t.inRange) parts.push(`<kbd>F</kbd> ${S.tags[t.ud.id] ? "Re-tag" : "Tag"}`);
        const u = nearestUsable();
        if (u) parts.push(u.kind === "worker" ? (S.observed[u.id] ? "<kbd>E</kbd> Ask a question" : `<kbd>E</kbd> Watch the ${esc(TK[u.id].short.toLowerCase())}`) : `<kbd>E</kbd> ${esc(IN[u.id].short)}`);
      }
      const p = parts.join(' <span class="muted">·</span> ');
      const pr = $("prompt"); if (pr._v !== p) { pr.innerHTML = p; pr._v = p; pr.hidden = !p; }
      $("reticle").classList.toggle("hot", !!p);
      if (radioT > 0) { radioT -= realDt; if (radioT <= 0) $("radio").hidden = true; }
      if (radioT <= 0 && radioQ.length) { const m = radioQ.shift(); $("radio").hidden = false; radioT = 99; type($("radio"), m, { prefix: "<b>ANCHOR</b>", cps: 50, onDone: () => (radioT = 3.2) }); }
      iconT -= realDt; if (iconT <= 0) { iconT = 0.3; refreshIcons(); }
      updateHUD();
    }
    if (toastT > 0) { toastT -= realDt; if (toastT <= 0) $("toast").hidden = true; }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (location.hash === "#debug") window.__GO = { S, W, openTablet, startDebrief, scan, showAAR, nearMiss };
})();
