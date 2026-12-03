// Who Holds the Key? — course engine: levels, screens, keys, narration, vault, result card, SCORM.
import { LEVELS, ORDER, META, MODULES, VAULT, SOURCES } from './content.js?v=4';
import * as TOYS from './toys.js?v=4';
import { SCORM } from './scorm.js';

const app = document.getElementById('app');
const STORE = 'whtk-v1';
const pick = (o, lv) => (o && typeof o === 'object' && 'plain' in o ? o[lv] : o);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- State ---------------- */
const fresh = () => ({ lv: null, view: 'welcome', m: 0, s: 0, keys: [], first: {}, vault: null, best: null, sound: false, started: false });
let S = fresh();
function load() {
  let raw = null;
  if (SCORM.connected) raw = SCORM.get('cmi.suspend_data');
  if (!raw && !SCORM.connected) try { raw = localStorage.getItem(STORE); } catch (e) {}
  if (raw) try { S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}
  const q = new URLSearchParams(location.search).get('level');
  if (q && LEVELS[q] && !S.started) S.lv = q;
}
function save() {
  const raw = JSON.stringify(S);
  if (!SCORM.connected) try { localStorage.setItem(STORE, raw); } catch (e) {}
  if (SCORM.connected) { SCORM.set('cmi.suspend_data', raw.slice(0, 4000)); SCORM.set('cmi.core.lesson_location', `${S.view}:${S.m}:${S.s}`); SCORM.commit(); }
}

/* ---------------- Narration and sound ---------------- */
let DUR = {}; const audio = new Audio(); audio.preload = 'none';
const durReady = fetch('media/vo/durations.json').then(r => r.ok ? r.json() : {}).then(d => { DUR = d; }).catch(() => {});
let voKey = null;
function voBar(key) {
  if (!DUR[key]) return '';
  const t = DUR[key], mm = Math.floor(t / 60), ss = String(Math.round(t % 60)).padStart(2, '0');
  return `<div class="vo" id="vo" data-key="${key}"><button class="pl" aria-label="Play narration">${ICON.play}</button><div class="wave" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="height:${28 + Math.round(Math.abs(Math.sin(i * 1.7 + key.length)) * 72)}%;animation-delay:${i * 35}ms"></i>`).join('')}</div><span class="tm">${mm}:${ss}</span></div>`;
}
function bindVo() {
  const vo = document.getElementById('vo'); if (!vo) return;
  const key = vo.dataset.key;
  const set = on => { vo.classList.toggle('playing', on); vo.querySelector('.pl').innerHTML = on ? ICON.pause : ICON.play; vo.querySelector('.pl').setAttribute('aria-label', on ? 'Pause narration' : 'Play narration'); };
  vo.querySelector('.pl').onclick = () => {
    if (voKey === key && !audio.paused) { audio.pause(); set(false); return; }
    if (voKey !== key) { audio.src = `media/vo/${key}.mp3`; voKey = key; }
    audio.play().then(() => set(true)).catch(() => set(false));
  };
  audio.onended = () => set(false);
  if (S.sound) { audio.src = `media/vo/${key}.mp3`; voKey = key; audio.play().then(() => set(true)).catch(() => set(false)); }
}
function stopVo() { try { audio.pause(); } catch (e) {} voKey = null; }

let actx = null;
function sfx(kind) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { right: [659, 988], wrong: [220, 196], tick: [880], key: [784, 1047, 1319], vault: [98, 147, 196] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * (kind === 'vault' ? .18 : .09);
      o.type = kind === 'vault' ? 'sawtooth' : kind === 'wrong' ? 'square' : 'triangle'; o.frequency.value = f;
      const v = kind === 'tick' ? .04 : kind === 'vault' ? .06 : .09;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 'vault' ? .9 : .28));
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 1);
    });
  } catch (e) {}
}
function confetti() {
  if (reduced) return;
  const c = document.createElement('div'); c.className = 'confetti';
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span'); s.innerHTML = i % 3 ? '●' : ICON.keySmall;
    s.style.left = Math.random() * 96 + '%'; s.style.color = ['#FFC93C', '#1FA987', '#8C7BFF'][i % 3]; s.style.fontSize = 10 + Math.random() * 10 + 'px'; s.style.animationDelay = i * 30 + 'ms';
    c.appendChild(s);
  }
  document.body.appendChild(c); setTimeout(() => c.remove(), 2000);
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

/* ---------------- Icons ---------------- */
const keySvg = cls => `<svg class="${cls}" viewBox="0 0 26 26" aria-hidden="true"><circle cx="8" cy="13" r="5" stroke-width="2"/><path d="M13 13h10v4M19 13v3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = {
  play: '<svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 12 12"><path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor"/></svg>',
  soundOn: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8v4h3l4 3V5L6 8z"/><path d="M13.5 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10"/></svg>',
  soundOff: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8v4h3l4 3V5L6 8z"/><path d="M14 8l4 4M18 8l-4 4"/></svg>',
  map: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5h12M4 10h12M4 15h8"/></svg>',
  keySmall: '<svg viewBox="0 0 26 26" width="1em" height="1em"><circle cx="8" cy="13" r="5" fill="#FFC93C" stroke="#14213D" stroke-width="2"/><path d="M13 13h10v4M19 13v3" stroke="#14213D" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
};
const keysRow = (cur, fresh) => `<div class="keys" aria-label="${S.keys.length} of 6 keys">${MODULES.map((m, i) => keySvg((S.keys.includes(m.id) ? 'on' : i === cur ? 'cur' : 'off') + (fresh === m.id ? ' new' : ''))).join('')}</div>`;

/* ---------------- Shell ---------------- */
function shell({ inner, foot, cur = -1, progress = null, vault = false, freshKey = null }) {
  app.className = 'app' + (vault ? ' vault' : '');
  const lvBtn = S.lv ? `<button class="icon-btn" id="lvBtn" aria-label="Change level, now ${LEVELS[S.lv].name}">${LEVELS[S.lv].short}</button>` : '';
  app.innerHTML = `<header class="top">
      <div class="top-row"><a class="ew" href="https://enablement.works/work/" target="_blank" rel="noopener"><i></i>Enablement Works</a><span class="grow"></span>
        ${lvBtn}<button class="icon-btn" id="sndBtn" aria-pressed="${S.sound}" aria-label="${S.sound ? 'Narration on' : 'Narration off'}">${S.sound ? ICON.soundOn : ICON.soundOff}</button>
        ${S.started ? `<button class="icon-btn" id="mapBtn" aria-label="Course map">${ICON.map}</button>` : ''}</div>
      ${S.started ? `<div class="top-row">${keysRow(cur, freshKey)}<span class="grow"></span>${progress !== null ? `<div class="prog" style="width:96px" aria-hidden="true"><i style="width:${progress}%"></i></div>` : ''}</div>` : ''}
    </header>
    <main class="main"><div class="screen" id="scr">${inner}</div></main>
    ${foot ? `<footer class="foot">${foot}</footer>` : ''}`;
  const lb = document.getElementById('lvBtn'); if (lb) lb.onclick = levelSheet;
  document.getElementById('sndBtn').onclick = () => { S.sound = !S.sound; save(); if (!S.sound) stopVo(); render(); };
  const mb = document.getElementById('mapBtn'); if (mb) mb.onclick = () => go('map');
  window.scrollTo(0, 0);
}
function levelSheet() {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="Choose your level"><span class="eyebrow">Change level any time</span><p style="margin:0" class="small">Your keys and place stay the same.</p><div class="levels">${levelBtns()}</div><button class="ghost" id="shClose">Close</button></div>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if (e.target === bg) close(); };
  bg.querySelector('#shClose').onclick = close;
  bg.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { setLevel(b.dataset.lv); close(); });
}
const levelBtns = () => ORDER.map(k => `<button data-lv="${k}" aria-pressed="${S.lv === k}"><span class="dot"></span><b>${LEVELS[k].name}</b><span>${LEVELS[k].blurb} ${LEVELS[k].time.replace(/^a/, 'A')}.</span></button>`).join('');
function setLevel(lv) { S.lv = lv; save(); stopVo(); render(); }
function go(view, m = S.m, s = 0) { stopVo(); S.view = view; S.m = m; S.s = s; save(); render(); }

/* ---------------- Views ---------------- */
function render() {
  if (!S.lv && S.view !== 'welcome') S.view = 'welcome';
  (({ welcome, map, mod, vault, done })[S.view] || welcome)();
}

const motif = `<div class="motif" aria-hidden="true"><svg viewBox="0 0 360 150"><g class="bob" style="transform-origin:180px 75px"><g transform="translate(110 46)"><g transform="translate(4 4)" fill="#14213D"><circle cx="34" cy="30" r="30"/><rect x="56" y="21" width="96" height="18" rx="5"/><rect x="118" y="34" width="14" height="24" rx="4"/><rect x="137" y="34" width="14" height="16" rx="4"/></g><circle cx="34" cy="30" r="30" fill="#FFC93C" stroke="#14213D" stroke-width="3"/><circle cx="34" cy="30" r="10" fill="#EAF1F8" stroke="#14213D" stroke-width="3"/><rect x="56" y="21" width="96" height="18" rx="5" fill="#FFC93C" stroke="#14213D" stroke-width="3"/><rect x="118" y="34" width="14" height="24" rx="4" fill="#FFC93C" stroke="#14213D" stroke-width="3"/><rect x="137" y="34" width="14" height="16" rx="4" fill="#FFC93C" stroke="#14213D" stroke-width="3"/></g></g>
  <circle cx="58" cy="40" r="11" fill="#8C7BFF" stroke="#14213D" stroke-width="3"/><rect x="292" y="94" width="26" height="26" rx="6" fill="#1FA987" stroke="#14213D" stroke-width="3"/><path d="M40 118 l10 -10 l10 10 l-10 10z" fill="#F0522F" stroke="#14213D" stroke-width="3"/></svg></div>`;

function welcome() {
  const lv = S.lv || 'pro';
  const resume = S.started && S.lv;
  shell({
    inner: `${motif}<span class="eyebrow">${S.lv ? LEVELS[S.lv].time : '10–16 min'} · 6 keys to collect</span>
      <h1 class="h1">Who holds the key?</h1>
      <p class="lead">${META.welcome[lv]}</p>
      ${S.lv ? voBar('welcome-' + S.lv) : ''}
      <span class="eyebrow muted" style="margin-top:4px">How should we talk to you?</span>
      <div class="levels" id="lvls">${levelBtns()}</div>
      <p class="small" style="margin:0">${META.snapshot}. Switch level any time from the top bar.</p>`,
    foot: `${resume ? `<button class="ghost" id="restart">Start over</button>` : ''}<button class="btn wide" id="start" ${S.lv ? '' : 'disabled'}>${resume ? 'Continue' : 'Start'}</button>`,
  });
  document.querySelectorAll('#lvls [data-lv]').forEach(b => b.onclick = () => { S.lv = b.dataset.lv; save(); welcome(); });
  document.getElementById('start').onclick = () => {
    if (!S.lv) return;
    if (!S.started) { S.started = true; go('mod', 0, 0); } else go('map');
  };
  const r = document.getElementById('restart'); if (r) r.onclick = () => { const lv = S.lv, snd = S.sound; S = fresh(); S.lv = lv; S.sound = snd; save(); welcome(); };
  bindVo();
}

function unlocked(i) { return i === 0 || S.keys.includes(MODULES[i - 1].id) || S.keys.includes(MODULES[i].id); }
function map() {
  const next = MODULES.findIndex(m => !S.keys.includes(m.id));
  const all = S.keys.length === 6;
  shell({
    cur: next,
    inner: `<span class="eyebrow">Course map</span><h2 class="h2">${all ? 'All six keys. The vault is open to you.' : `${S.keys.length} of 6 keys collected`}</h2>
      <div class="map">${MODULES.map((m, i) => {
        const done = S.keys.includes(m.id), open = unlocked(i);
        return `<button class="mrow ${done ? 'done' : i === next ? 'next' : ''} ${open ? '' : 'locked'}" data-i="${i}" ${open ? '' : 'disabled'}><span class="n">${i + 1}</span><span><b>${m.title}</b><span>${m.mins} min · ${done ? 'key earned' : i === next ? 'up next' : open ? 'open' : 'locked'}</span></span><span class="st">${done ? keySvg('on').replace('<svg', '<svg width="22" height="22"') : ''}</span></button>`;
      }).join('')}
      <button class="mrow vault ${all ? '' : 'locked'}" id="toVault" ${all ? '' : 'disabled'}><span class="n">★</span><span><b>Open the vault</b><span>5 questions · ${S.best !== null ? 'best score ' + S.best + '%' : all ? 'ready' : 'needs all 6 keys'}</span></span><span class="st"></span></button></div>
      <p class="small" style="margin:0">${META.snapshot}.</p>`,
    foot: `<button class="ghost" id="toWelcome">Levels</button><button class="btn wide" id="cont">${all ? 'Open the vault' : next >= 0 ? `Continue: ${MODULES[next].short}` : 'Continue'}</button>`,
  });
  document.querySelectorAll('.mrow[data-i]').forEach(b => b.onclick = () => go('mod', +b.dataset.i, 0));
  document.getElementById('toVault').onclick = () => all && startVault();
  document.getElementById('toWelcome').onclick = () => go('welcome');
  document.getElementById('cont').onclick = () => all ? startVault() : go('mod', next, 0);
}

/* Module screens */
let gate = true, freshKey = null;
function mod() {
  const M = MODULES[S.m], sc = M.screens[S.s], lv = S.lv, n = S.m + 1;
  const total = M.screens.length, pct = Math.round((S.s + 1) / total * 100);
  const labels = { context: 'Before we start', explain: 'The idea', try: 'Try it', check: 'Quick check', carry: 'Take it with you' };
  const vk = `${M.id}-${S.s}-${lv}`;
  const nudge = (sc.type === 'explain' || sc.type === 'context') ? `<div class="nudge"><span>Too much or too little?</span><button class="ghost" data-shift="-1" ${lv === 'plain' ? 'disabled' : ''}>Simpler</button><button class="ghost" data-shift="1" ${lv === 'tech' ? 'disabled' : ''}>Deeper</button></div>` : '';
  let inner = `<span class="eyebrow">Module ${n} of 6 · ${labels[sc.type]}</span>`;
  gate = false;
  if (sc.type === 'context') {
    inner += `<h2 class="h2">${sc.title}</h2>${voBar(vk)}${sc.stamp ? `<span class="chip">${META.snapshot}</span>` : ''}
      <div class="card"><span class="k">Why this matters</span><div>${sc.why[lv]}</div></div>
      <div class="card tint"><span class="k">You'll be able to</span><div>${sc.can[lv]}</div></div>${nudge}`;
  } else if (sc.type === 'explain') {
    inner += `<h2 class="h2">${sc.title}</h2>${voBar(vk)}<div class="body">${sc.body[lv]}</div>
      ${sc.clip ? `<figure class="clip" style="margin:0"><video controls playsinline preload="none" poster="media/clips/${sc.clip}.jpg"><source src="media/clips/${sc.clip === 'clip1' ? 'clip1-key-exchange' : sc.clip === 'clip2' ? 'clip2-two-routes' : 'clip3-record-now'}.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="media/clips/${sc.clip}.vtt" default></video><figcaption class="cap"><span>Watch: a short animation (about 25 seconds)</span><span>Captions on</span></figcaption></figure>` : ''}${nudge}`;
  } else if (sc.type === 'try') {
    gate = !S.keys.includes(M.id) && !(S.first[M.id + '-try']);
    inner += `<h2 class="h2">${sc.title}</h2>${voBar(vk)}<p class="lead" style="margin:0">${sc.intro[lv]}</p><div id="toy"></div>`;
  } else if (sc.type === 'check') {
    gate = !S.keys.includes(M.id);
    inner += `<p style="font-family:var(--display);font-weight:700;font-size:21px;line-height:1.22;letter-spacing:-.015em;margin:0">${sc.q[lv]}</p>
      <div class="opts" id="opts">${sc.opts[lv].map((o, i) => `<button data-o="${i}"><span class="lt">${'ABC'[i]}</span><span>${o}</span></button>`).join('')}</div><div id="fbx"></div>`;
  } else if (sc.type === 'carry') {
    inner += `${voBar(vk)}<div class="carry"><span class="eyebrow" style="color:var(--ink)">Module ${n} · in one line</span><p>${sc.text[lv]}</p></div>
      ${S.keys.includes(M.id) ? `<span class="earn">${keySvg('on').replace('<svg', '<svg width="20" height="20"')} Key ${S.keys.indexOf(M.id) + 1} of 6 is yours</span>` : ''}
      ${S.m < 5 ? `<div class="card"><span class="k">Up next · module ${n + 1}</span><b>${MODULES[S.m + 1].title}</b></div>` : `<div class="card tint"><span class="k">Up next</span><b>Open the vault</b><span class="small">Five questions, in a darker room.</span></div>`}`;
  }
  const last = S.s === total - 1;
  shell({ inner, cur: S.m, progress: pct, freshKey,
    foot: `<button class="ghost" id="back">Back</button><span class="hint" id="hint">${gate ? (sc.type === 'check' ? 'Answer to earn the key' : 'Try it to continue') : ''}</span><button class="btn" id="next" ${gate ? 'disabled' : ''}>${last ? (S.m < 5 ? 'Next module' : 'To the vault') : 'Continue'}</button>` });
  freshKey = null;
  document.querySelectorAll('[data-shift]').forEach(b => b.onclick = () => { const i = ORDER.indexOf(lv) + (+b.dataset.shift); if (ORDER[i]) setLevel(ORDER[i]); });
  const unlock = () => { gate = false; const nx = document.getElementById('next'); nx.disabled = false; document.getElementById('hint').textContent = ''; };
  if (sc.type === 'try') TOYS[sc.toy](document.getElementById('toy'), { lv, sfx, done: () => { S.first[M.id + '-try'] = 1; save(); unlock(); } });
  if (sc.type === 'check') bindCheck(M, sc, lv, unlock);
  document.getElementById('back').onclick = () => S.s > 0 ? go('mod', S.m, S.s - 1) : go('map');
  document.getElementById('next').onclick = () => {
    if (gate) return;
    if (!last) return go('mod', S.m, S.s + 1);
    if (S.m < 5) return go('mod', S.m + 1, 0);
    return S.keys.length === 6 ? startVault() : go('map');
  };
  bindVo();
}
function bindCheck(M, sc, lv, unlock) {
  const t0 = Date.now(); let tries = 0;
  document.querySelectorAll('#opts button').forEach(b => b.onclick = () => {
    const i = +b.dataset.o, ok = i === sc.correct; tries++;
    if (S.first[M.id] === undefined) { S.first[M.id] = ok ? 1 : 0; SCORM.interaction({ id: `${M.id}-check-${lv}`, response: 'abc'[i], correct: ok, latencyMs: Date.now() - t0 }); }
    document.querySelectorAll('#opts button').forEach(x => { x.classList.remove('wrong'); if (ok) { x.disabled = true; if (x !== b) x.classList.add('dim'); } });
    b.classList.add(ok ? 'right' : 'wrong');
    const fb = document.getElementById('fbx');
    if (ok) {
      const isNew = !S.keys.includes(M.id);
      if (isNew) { S.keys.push(M.id); freshKey = M.id; }
      save();
      fb.innerHTML = `<div class="fb good"><b>${isNew ? 'Key earned!' : 'Right'}</b>${sc.right[lv]}</div>${isNew ? `<span class="earn" style="margin-top:10px">${keySvg('on').replace('<svg', '<svg width="20" height="20"')} +1 key · ${S.keys.length} of 6</span>` : ''}`;
      if (isNew) { sfx('key'); confetti(); const k = document.querySelectorAll('.top .keys svg')[S.m]; if (k) { k.setAttribute('class', 'on new'); } }
      else sfx('right');
      unlock();
    } else {
      sfx('wrong');
      fb.innerHTML = `<div class="fb bad"><b>Try again</b>${sc.wrong[lv]}</div>`;
    }
    fb.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
  });
}

/* ---------------- Vault ---------------- */
function startVault() { S.vault = { i: -1, a: [] }; go('vault'); sfx('vault'); }
function vault() {
  const lv = S.lv, V = S.vault || (S.vault = { i: -1, a: [] }), qs = VAULT.qs[lv];
  const dial = (rot, open) => `<div class="vault-dial" aria-hidden="true"><svg viewBox="0 0 200 200"><g class="spin"><circle cx="100" cy="100" r="92" fill="none" stroke="#223052" stroke-width="1.5" stroke-dasharray="1 6"/></g>
    <g class="ring" style="transform:rotate(${rot}deg)"><circle cx="100" cy="100" r="74" fill="none" stroke="#5CE1E6" stroke-width="2"/>${Array.from({ length: 24 }, (_, i) => `<line x1="100" y1="${i % 6 ? 30 : 24}" x2="100" y2="34" stroke="#5CE1E6" stroke-width="${i % 6 ? 1 : 2}" transform="rotate(${i * 15} 100 100)"/>`).join('')}</g>
    <circle cx="100" cy="100" r="52" fill="#101830" stroke="#223052" stroke-width="2"/>
    ${MODULES.map((m, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2, on = i < (open ?? 6); return `<circle cx="${100 + Math.cos(a) * 36}" cy="${100 + Math.sin(a) * 36}" r="6" fill="${on ? '#FFB547' : '#223052'}" style="${on ? 'filter:drop-shadow(0 0 6px #FFB547)' : ''}"/>`; }).join('')}
    <circle cx="100" cy="100" r="13" fill="#FFB547" style="filter:drop-shadow(0 0 12px #FFB547)"/></svg></div>`;
  if (V.i < 0) {
    shell({ vault: true, cur: -1, inner: `${dial(0)}<span class="eyebrow">Final challenge</span><h2 class="h2">Open the vault</h2>${voBar('vault-' + lv)}<p class="lead" style="margin:0">${VAULT.intro[lv]}</p>
      <div class="card"><span class="k">How it works</span><div>Five questions, one answer each. Get 4 of 5 right to pass (70%). You can retake it, and your best score is kept.</div></div>`,
      foot: `<button class="ghost" id="back">Map</button><button class="btn wide" id="go">Turn the dial</button>` });
    document.getElementById('back').onclick = () => go('map');
    document.getElementById('go').onclick = () => { V.i = 0; save(); sfx('tick'); vault(); };
    return bindVo();
  }
  if (V.i >= qs.length) return finishVault();
  const q = qs[V.i], ans = V.a[V.i];
  shell({ vault: true, cur: -1, progress: Math.round((V.i + (ans !== undefined ? 1 : 0)) / qs.length * 100),
    inner: `${dial(V.i * 72)}<span class="eyebrow">Question ${V.i + 1} of 5</span>
      <p style="font-family:var(--display);font-size:27px;line-height:1.15;margin:0">${q.q.replace(/2\^(\d+)/g, '2<sup>$1</sup>')}</p>
      <div class="opts" id="vopts">${q.o.map((o, i) => `<button data-o="${i}" ${ans !== undefined ? 'disabled' : ''} class="${ans === undefined ? '' : i === q.c ? 'right' : i === ans ? 'wrong' : 'dim'}"><span class="lt">${'ABC'[i]}</span><span>${o.replace(/2\^(\d+)/g, '2<sup>$1</sup>')}</span></button>`).join('')}</div>
      ${ans !== undefined ? `<div class="fb ${ans === q.c ? 'good' : 'bad'}"><b>${ans === q.c ? 'The dial turns' : 'Not this time'}</b>${ans === q.c ? 'Correct.' : 'The right answer is highlighted.'}</div>` : ''}`,
    foot: `<span class="hint">${ans === undefined ? 'One answer per question' : ''}</span><button class="btn" id="vn" ${ans === undefined ? 'disabled' : ''}>${V.i === 4 ? 'Open the vault' : 'Next question'}</button>` });
  const t0 = Date.now();
  document.querySelectorAll('#vopts button').forEach(b => b.onclick = () => {
    const i = +b.dataset.o; V.a[V.i] = i; save();
    SCORM.interaction({ id: `vault-q${V.i + 1}-${lv}`, response: 'abc'[i], correct: i === q.c, latencyMs: Date.now() - t0 });
    sfx(i === q.c ? 'right' : 'wrong');
    if (i === q.c) { const r = document.querySelector('.ring'); app.classList.add('pulse'); setTimeout(() => app.classList.remove('pulse'), 1100); }
    vault();
    if (i === q.c) { const r = document.querySelector('.ring'); if (r) { r.style.transition = 'none'; r.style.transform = `rotate(${V.i * 72 - 40}deg)`; requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transition = ''; r.style.transform = `rotate(${V.i * 72 + 30}deg)`; })); } }
  });
  document.getElementById('vn').onclick = () => { V.i++; save(); vault(); };
}
function scoreNow() {
  const qs = VAULT.qs[S.lv], vc = qs.reduce((n, q, i) => n + (S.vault.a[i] === q.c ? 1 : 0), 0);
  const fc = MODULES.reduce((n, m) => n + (S.first[m.id] ? 1 : 0), 0);
  return { vc, fc, pct: vc * 20 };
}
function finishVault() {
  const { vc, fc, pct } = scoreNow();
  S.last = { vc, fc, pct, lv: S.lv };
  S.best = Math.max(S.best ?? 0, pct);
  const passed = pct >= 70;
  SCORM.setStatus(S.best >= 70 ? 'passed' : 'failed', S.best);
  S.view = 'done'; save(); sfx(passed ? 'key' : 'wrong'); render(); if (passed) confetti();
}

/* ---------------- Done + share card ---------------- */
function done() {
  const lv = S.lv, last = S.last || { vc: 0, fc: 0, pct: 0, lv }, passed = last.pct >= 70, Lv = LEVELS[last.lv || lv];
  shell({ cur: -1,
    inner: `<span class="eyebrow">${passed ? 'Course complete' : 'So close'}</span><h2 class="h2">${passed ? 'You opened the vault.' : 'The vault stayed shut. Try again?'}</h2>
      <div class="score"><div><b>${last.pct}%</b><span>Score${S.best && S.best !== last.pct ? ` · best ${S.best}%` : ''}</span></div><div><b>${last.vc}/5</b><span>Vault answers</span></div><div><b>${last.fc}/6</b><span>First-try checks</span></div></div>
      ${passed ? voBar('done-' + lv) : ''}
      ${passed ? `<div class="share-wrap"><canvas id="card" width="1200" height="630" aria-label="Your shareable result card"></canvas></div>
      <div class="row"><button class="btn wide" id="dl">Save card</button><a class="ghost" id="li" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(META.url)}">LinkedIn</a><a class="ghost" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(`I just opened the vault in "Who Holds the Key?": ${Lv.claim.replace(/^I can/, 'I can now')}`)}&url=${encodeURIComponent(META.url)}">X</a></div>
      <button class="ghost" id="cp">Copy the course link</button>` : `<div class="card"><span class="k">Your score</span><div>You need 70%. Revisit a module from the map, or retake the vault now. Your best score is kept.</div></div><button class="btn" id="retake">Retake the vault</button>`}
      <div class="studio"><p>Built by Enablement Works</p><b>Want a course like this for your sales team?</b><p>Custom interactive e-learning by subscription. SCORM for any LMS. Pause or cancel anytime.</p><a class="lime" href="https://enablement.works/#pricing" target="_blank" rel="noopener">See pricing →</a></div>
      <details class="card"><summary style="cursor:pointer;font-weight:700">Sources and notes</summary><ul class="sources">${SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul><p class="small" style="margin:6px 0 0">${META.snapshot}. Scenario likelihoods are editorial judgement. Interactive models are simplified for intuition. Not financial advice.</p></details>`,
    foot: `<button class="ghost" id="toMap">Course map</button><button class="btn wide" id="again">${passed ? 'Try another level' : 'Retake the vault'}</button>` });
  document.getElementById('toMap').onclick = () => go('map');
  document.getElementById('again').onclick = () => passed ? go('welcome') : startVault();
  const rt = document.getElementById('retake'); if (rt) rt.onclick = startVault;
  if (passed) {
    drawCard(Lv, last);
    document.getElementById('dl').onclick = () => {
      const c = document.getElementById('card');
      try { const a = document.createElement('a'); a.download = 'who-holds-the-key.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); toast('Card saved'); } catch (e) { toast('Long-press the card to save it'); }
    };
    document.getElementById('cp').onclick = () => { navigator.clipboard?.writeText(META.url).then(() => toast('Link copied'), () => toast(META.url)); };
  }
  bindVo();
}
async function drawCard(Lv, last) {
  const c = document.getElementById('card'); if (!c) return; const x = c.getContext('2d');
  try { await document.fonts.load('800 60px "Bricolage Grotesque"'); await document.fonts.load('500 20px "DM Mono"'); } catch (e) {}
  x.fillStyle = '#FFC93C'; x.fillRect(0, 0, 1200, 630);
  x.strokeStyle = '#14213D'; x.lineWidth = 6;
  // decorative shapes
  x.fillStyle = '#14213D'; x.beginPath(); x.arc(1040 + 8, 150 + 8, 70, 0, 7); x.fill();
  x.fillStyle = '#8C7BFF'; x.beginPath(); x.arc(1040, 150, 70, 0, 7); x.fill(); x.stroke();
  // badge key
  x.save(); x.translate(985, 150); x.strokeStyle = '#fff'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.arc(30, 0, 18, 0, 7); x.stroke(); x.beginPath(); x.moveTo(48, 0); x.lineTo(100, 0); x.lineTo(100, 18); x.moveTo(82, 0); x.lineTo(82, 14); x.stroke(); x.restore();
  x.fillStyle = '#1FA987'; x.fillRect(1060, 470, 70, 70); x.strokeRect(1060, 470, 70, 70);
  x.fillStyle = '#14213D'; x.font = '500 24px "DM Mono", monospace'; x.fillText('WHO HOLDS THE KEY? · ' + Lv.badge.toUpperCase(), 70, 100);
  x.font = '800 68px "Bricolage Grotesque", system-ui, sans-serif';
  const words = Lv.claim.split(' '); let line = '', y = 205; const lines = [];
  words.forEach(w => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > 860) { lines.push(line); line = w; } else line = t; }); lines.push(line);
  lines.slice(0, 4).forEach((l, i) => x.fillText(l, 70, y + i * 76));
  x.font = '500 24px "DM Mono", monospace';
  x.fillText(`${Lv.name.toUpperCase()} · SCORE ${last.pct}% · 6/6 KEYS`, 70, 540);
  x.fillText('ENABLEMENT.WORKS/WORK/WHO-HOLDS-THE-KEY', 70, 580);
  x.lineWidth = 8; x.strokeRect(4, 4, 1192, 622);
}

/* ---------------- Boot ---------------- */
SCORM.init();
load();
if (S.view === 'vault' && !S.vault) S.view = 'map';
durReady.finally(render);
addEventListener('pagehide', () => { save(); SCORM.finish(S.view !== 'done'); });
