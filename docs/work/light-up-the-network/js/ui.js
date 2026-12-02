// DOM helpers, transitions, typewriter, count-up, toasts and particle bursts.
import { Audio } from './audio.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const screenEl = () => document.getElementById('screen');
let renderToken = 0;

// Swap screen content with a transition. Returns the new root element.
export async function mount(html, { passthru = false, noHud = false } = {}) {
  const el = screenEl();
  const token = ++renderToken;
  if (el.firstElementChild) { el.firstElementChild.classList.add('screen-out'); await sleep(reduced ? 0 : 280); }
  if (token !== renderToken) return null;
  el.classList.toggle('passthru', passthru);
  el.classList.toggle('no-hud', noHud);
  el.innerHTML = '<div class="screen-in">' + html + '</div>';
  el.scrollTop = 0;
  bindSounds(el);
  return el.firstElementChild;
}
// Replace an inner section (no full-screen transition)
export function swap(container, html) {
  container.innerHTML = html;
  container.style.animation = 'none'; void container.offsetWidth; container.style.animation = 'fadeUp .45s both';
  bindSounds(container);
  return container;
}
export function bindSounds(root) {
  $$('button, .choice, .ans', root).forEach(b => {
    if (b.dataset.snd) return; b.dataset.snd = 1;
    b.addEventListener('pointerenter', () => Audio.sfx('hover'));
    b.addEventListener('click', () => Audio.sfx('click'));
  });
}

export function typewriter(el, text, speed = 18) {
  return new Promise(res => {
    if (reduced) { el.textContent = text; return res(); }
    el.textContent = ''; let i = 0;
    const tick = () => {
      if (!el.isConnected) return res();
      el.textContent = text.slice(0, ++i);
      if (i % 3 === 0) Audio.sfx('type');
      if (i < text.length) setTimeout(tick, speed); else res();
    };
    tick();
  });
}

export function countUp(el, from, to, { dur = 1400, dec = 0, prefix = '', suffix = '' } = {}) {
  return new Promise(res => {
    const t0 = performance.now();
    const f = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = prefix + (from + (to - from) * e).toFixed(dec) + suffix;
      if (k < 1 && el.isConnected) requestAnimationFrame(f); else res();
    };
    requestAnimationFrame(f);
  });
}

export function toast({ icon = '✦', kicker = '', title = '', cls = '' }) {
  const box = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast ' + cls;
  t.innerHTML = `<div class="ic">${icon}</div><div><div class="k">${esc(kicker)}</div><div class="t">${esc(title)}</div></div>`;
  box.appendChild(t);
  while (box.children.length > 4) box.firstElementChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3200);
}

export function floatText(x, y, text, color = 'var(--mint)', size = 22) {
  const d = document.createElement('div');
  d.className = 'combo'; d.textContent = text;
  d.style.cssText = `left:${x}px;top:${y}px;color:${color};font-size:${size}px;position:fixed;z-index:70`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1000);
}
export function dmgText(x, y, text, color) {
  const d = document.createElement('div');
  d.className = 'dmg'; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = color; d.style.textShadow = `0 0 20px ${color}`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
}
export function flash(kind = 'white') {
  const d = document.createElement('div'); d.className = 'flash-' + kind; document.body.appendChild(d); setTimeout(() => d.remove(), 1000);
}
export function shake(el = document.getElementById('screen')) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

/* ---------- particle FX canvas ---------- */
const fx = document.getElementById('fx'), fctx = fx.getContext('2d');
let parts = [], running = false;
function fxResize() { const pr = Math.min(2, window.devicePixelRatio || 1); fx.width = innerWidth * pr; fx.height = innerHeight * pr; fctx.setTransform(pr, 0, 0, pr, 0, 0); }
fxResize(); window.addEventListener('resize', fxResize);
function fxLoop() {
  fctx.clearRect(0, 0, innerWidth, innerHeight);
  fctx.globalCompositeOperation = 'lighter';
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.life -= 1; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.985; p.vy *= 0.985;
    const a = Math.max(0, p.life / p.max);
    fctx.fillStyle = p.c.replace('A', a.toFixed(3));
    if (p.shape === 'rect') { fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.life * 0.15); fctx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); fctx.restore(); }
    else { fctx.beginPath(); fctx.arc(p.x, p.y, p.s * (0.4 + a * 0.6), 0, Math.PI * 2); fctx.fill(); }
  }
  if (parts.length) requestAnimationFrame(fxLoop); else { running = false; fctx.clearRect(0, 0, innerWidth, innerHeight); }
}
const COLORS = ['rgba(54,225,255,A)', 'rgba(217,251,255,A)', 'rgba(255,181,71,A)', 'rgba(185,140,255,A)', 'rgba(77,255,176,A)'];
export function burst(x, y, { n = 60, speed = 7, colors = COLORS, g = 0.08, shape = 'dot', size = 3 } = {}) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
    const max = 50 + Math.random() * 50;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.3, g, life: max, max, s: size * (0.5 + Math.random()), c: colors[i % colors.length], shape });
  }
  if (!running) { running = true; requestAnimationFrame(fxLoop); }
}
export function confetti() {
  for (let i = 0; i < 6; i++) setTimeout(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.2 + Math.random() * 0.3), { n: 70, speed: 9, shape: 'rect', size: 4, g: 0.15 }), i * 180);
}
export function burstAt(el, opts) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, opts); }

/* ---------- small components ---------- */
export function pips(total, cur) {
  let s = '<div class="pips">'; for (let i = 0; i < total; i++) s += `<i class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"></i>`; return s + '</div>';
}
export function ring(pct, color = 'var(--cyan)', size = 200, stroke = 10) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(120,200,255,.12)" stroke-width="${stroke}"/>
    <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-target="${c * (1 - Math.min(1, pct / 100))}" style="transition: stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1); filter: drop-shadow(0 0 8px ${color})"/></svg>`;
}
export function animateRings(root) { requestAnimationFrame(() => requestAnimationFrame(() => $$('.ring-fg', root).forEach(c => c.style.strokeDashoffset = c.dataset.target))); }
export function setBar(el, pct) { const i = el.querySelector('i') || el; requestAnimationFrame(() => i.style.width = Math.max(0, Math.min(100, pct)) + '%'); }

export function avatarSVG(initials, hue = 190) {
  const c = `hsl(${hue} 95% 62%)`, c2 = `hsl(${(hue + 40) % 360} 90% 70%)`;
  return `<svg viewBox="0 0 200 200">
    <defs><radialGradient id="ag${hue}" cx="50%" cy="40%"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="#02040a" stop-opacity="0"/></radialGradient></defs>
    <circle cx="100" cy="100" r="92" fill="url(#ag${hue})"/>
    <g class="ring1"><circle cx="100" cy="100" r="90" fill="none" stroke="${c}" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="4 10"/></g>
    <g class="ring2"><circle cx="100" cy="100" r="78" fill="none" stroke="${c2}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="60 30 10 30"/></g>
    <circle cx="100" cy="100" r="62" fill="rgba(4,12,26,.85)" stroke="${c}" stroke-width="2"/>
    <path d="M60 128c8-18 24-26 40-26s32 8 40 26" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="2"/>
    <circle cx="100" cy="80" r="18" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="2"/>
    <text x="100" y="112" text-anchor="middle" font-family="SF Mono, Menlo, monospace" font-size="34" font-weight="700" fill="#fff" style="filter: drop-shadow(0 0 6px ${c})">${esc(initials)}</text>
  </svg>`;
}

// animated speaking waveform
export function waveform(el) {
  el.innerHTML = '<i></i>'.repeat(24);
  const bars = $$('i', el); let on = false, raf;
  const loop = () => { bars.forEach((b, i) => b.style.height = (on ? 4 + Math.abs(Math.sin(performance.now() / 90 + i * 0.7)) * 18 * Math.random() : 3) + 'px'); raf = requestAnimationFrame(loop); if (!el.isConnected) cancelAnimationFrame(raf); };
  loop();
  return { speak(v) { on = v; } };
}

// countdown timer bound to a .timer element
export function timer(el, seconds, onEnd) {
  const bar = el.querySelector('.bar i'), txt = el.querySelector('.t');
  let left = seconds, stopped = false, last = performance.now(), lastTick = Math.ceil(left);
  const loop = now => {
    if (stopped || !el.isConnected) return;
    left -= (now - last) / 1000; last = now;
    if (left <= 0) { left = 0; stopped = true; }
    bar.style.width = (left / seconds * 100) + '%';
    txt.textContent = Math.ceil(left) + 's';
    el.classList.toggle('low', left < 10);
    if (Math.ceil(left) !== lastTick) { lastTick = Math.ceil(left); if (left < 10) Audio.sfx('tick'); }
    if (stopped) onEnd && onEnd(); else requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return { stop() { stopped = true; return left; }, get left() { return left; }, add(s) { left = Math.min(seconds, left + s); } };
}

// keyboard shortcuts 1-4 for answer buttons in a container
let keyHandler = null;
export function keyChoices(container, selector) {
  if (keyHandler) document.removeEventListener('keydown', keyHandler);
  keyHandler = e => {
    if (!container.isConnected) { document.removeEventListener('keydown', keyHandler); return; }
    const n = parseInt(e.key, 10); if (!n) return;
    const btns = $$(selector, container).filter(b => !b.disabled);
    if (btns[n - 1]) { e.preventDefault(); btns[n - 1].click(); }
  };
  document.addEventListener('keydown', keyHandler);
}
