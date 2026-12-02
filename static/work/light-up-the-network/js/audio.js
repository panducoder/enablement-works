// Procedural soundtrack + SFX (Web Audio, no files) and narrator VO with captions.
import { VO } from './content.js';

let ctx = null, master, musicBus, sfxBus, verb, delay, duck;
let muted = false, intensity = 0, schedTimer = null, nextTime = 0, step = 0, chordIdx = 0;
const BPM = 96, STEP = 60 / BPM / 2; // eighth notes
// A minor-ish progression: Am - F - C - G (+ Em for tension)
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const TENSION = [[57, 60, 64], [56, 60, 63], [53, 57, 60], [52, 56, 59]];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const padVoices = [];

function impulse(sec, decay) {
  const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return buf;
}

export const Audio = {
  get ready() { return !!ctx; },
  init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
    master.connect(comp); comp.connect(ctx.destination);
    duck = ctx.createGain(); duck.gain.value = 1; duck.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(duck);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    verb = ctx.createConvolver(); verb.buffer = impulse(3.2, 2.6);
    const vg = ctx.createGain(); vg.gain.value = 0.55; verb.connect(vg); vg.connect(musicBus);
    delay = ctx.createDelay(1); delay.delayTime.value = STEP * 3;
    const fb = ctx.createGain(); fb.gain.value = 0.38; const dl = ctx.createGain(); dl.gain.value = 0.35;
    delay.connect(fb); fb.connect(delay); delay.connect(dl); dl.connect(musicBus);
    this.startMusic();
  },
  setMuted(m) {
    muted = m;
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.1);
    if (voEl) voEl.muted = m;
  },
  get muted() { return muted; },
  setIntensity(n) { intensity = n; },

  /* ---------- music ---------- */
  startMusic() {
    if (!ctx || schedTimer) return;
    // drone
    const droneF = ctx.createBiquadFilter(); droneF.type = 'lowpass'; droneF.frequency.value = 380; droneF.Q.value = 6;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05; const lg = ctx.createGain(); lg.gain.value = 220; lfo.connect(lg); lg.connect(droneF.frequency); lfo.start();
    const dg = ctx.createGain(); dg.gain.value = 0; dg.gain.setTargetAtTime(0.22, ctx.currentTime, 3);
    [45, 45.07, 33].forEach(m => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.connect(droneF); o.start(); });
    droneF.connect(dg); dg.connect(musicBus); dg.connect(verb);
    nextTime = ctx.currentTime + 0.2;
    schedTimer = setInterval(() => this._schedule(), 25);
  },
  _schedule() {
    while (nextTime < ctx.currentTime + 0.12) { this._tick(nextTime); nextTime += STEP; step++; }
  },
  _tick(t) {
    const bar = Math.floor(step / 16);
    const prog = intensity >= 3 ? TENSION : CHORDS;
    const chord = prog[bar % prog.length];
    if (step % 16 === 0) { this._pad(t, chord, STEP * 16); chordIdx++; }
    if (intensity >= 1) {
      // arpeggio
      const pat = [0, 1, 2, 1, 2, 0, 1, 2];
      if (step % 2 === 0 || intensity >= 2) {
        const n = chord[pat[step % 8]] + 12 + (step % 16 >= 8 && intensity >= 2 ? 12 : 0);
        this._pluck(t, mtof(n), intensity >= 2 ? 0.09 : 0.07);
      }
    }
    if (intensity >= 2) {
      if (step % 4 === 0) this._kick(t, intensity >= 3 ? 0.55 : 0.4);
      if (step % 2 === 1) this._hat(t, 0.05);
      if (step % 16 === 0) this._bass(t, mtof(chord[0] - 24), STEP * 16);
    }
    if (intensity >= 3 && step % 8 === 4) this._hat(t, 0.12, 0.12);
  },
  _pad(t, chord, dur) {
    chord.forEach((m, i) => {
      [0, 0.12].forEach(det => {
        const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m) * (1 + det / 100);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200;
        const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 1.6); g.gain.setValueAtTime(0.045, t + dur - 1.2); g.gain.linearRampToValueAtTime(0, t + dur + 0.4);
        o.connect(f); f.connect(g); g.connect(musicBus); g.connect(verb); o.start(t); o.stop(t + dur + 0.5);
      });
    });
  },
  _pluck(t, f, v) {
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f;
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(2600, t); fl.frequency.exponentialRampToValueAtTime(400, t + 0.25);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(fl); fl.connect(g); g.connect(musicBus); g.connect(delay); o.start(t); o.stop(t + 0.32);
  },
  _kick(t, v) {
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.32);
  },
  _hat(t, v, len = 0.04) {
    const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f); f.connect(g); g.connect(musicBus); s.start(t);
  },
  _bass(t, f, dur) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 220;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.05); g.gain.setTargetAtTime(0.0, t + dur - 0.3, 0.2);
    o.connect(fl); fl.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur);
  },

  /* ---------- SFX ---------- */
  sfx(name) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const tone = (f, start, len, type = 'sine', vol = 0.3, endF) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t + start);
      if (endF) o.frequency.exponentialRampToValueAtTime(endF, t + start + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + start); g.gain.exponentialRampToValueAtTime(vol, t + start + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + start + len);
      o.connect(g); g.connect(sfxBus); g.connect(verb); o.start(t + start); o.stop(t + start + len + 0.05);
    };
    const noise = (start, len, vol, from, to, type = 'bandpass') => {
      const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(); s.buffer = b;
      const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t + start); f.frequency.exponentialRampToValueAtTime(to, t + start + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + start); g.gain.exponentialRampToValueAtTime(vol, t + start + len * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + start + len);
      s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t + start);
    };
    switch (name) {
      case 'click': tone(1800, 0, 0.05, 'square', 0.06); break;
      case 'hover': tone(2400, 0, 0.03, 'sine', 0.03); break;
      case 'type': tone(900 + Math.random() * 400, 0, 0.025, 'square', 0.025); break;
      case 'whoosh': noise(0, 0.6, 0.35, 300, 3000); break;
      case 'select': tone(660, 0, 0.12, 'triangle', 0.18); tone(990, 0.06, 0.16, 'triangle', 0.15); break;
      case 'correct': tone(784, 0, 0.18, 'triangle', 0.25); tone(1175, 0.09, 0.3, 'triangle', 0.22); tone(1568, 0.18, 0.35, 'sine', 0.12); break;
      case 'wrong': tone(180, 0, 0.32, 'sawtooth', 0.18, 110); tone(185, 0.02, 0.3, 'square', 0.08, 100); break;
      case 'meh': tone(440, 0, 0.2, 'triangle', 0.18, 415); break;
      case 'power': noise(0, 1.6, 0.25, 200, 6000, 'lowpass'); tone(110, 0, 1.6, 'sawtooth', 0.12, 880); tone(220, 0.8, 1.2, 'sine', 0.2, 1760); break;
      case 'boom': tone(90, 0, 1.2, 'sine', 0.6, 30); noise(0, 1.4, 0.4, 2000, 80, 'lowpass'); break;
      case 'levelup': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.4, 'triangle', 0.18)); break;
      case 'badge': [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, 0.5, 'sine', 0.12)); noise(0, 0.6, 0.08, 6000, 12000, 'highpass'); break;
      case 'booster': [880, 1320, 1760, 2640, 3520].forEach((f, i) => tone(f, i * 0.04, 0.6, 'sine', 0.1)); break;
      case 'tick': tone(1200, 0, 0.04, 'square', 0.05); break;
      case 'alarm': tone(880, 0, 0.25, 'square', 0.12, 660); tone(880, 0.35, 0.25, 'square', 0.12, 660); break;
      case 'hit': tone(140, 0, 0.25, 'sawtooth', 0.35, 50); noise(0, 0.25, 0.35, 3000, 200, 'lowpass'); break;
      case 'crit': tone(1760, 0, 0.12, 'square', 0.12); tone(140, 0, 0.35, 'sawtooth', 0.4, 40); noise(0, 0.4, 0.45, 5000, 150, 'lowpass'); break;
      case 'heart': tone(300, 0, 0.5, 'sawtooth', 0.22, 60); noise(0, 0.3, 0.2, 800, 100, 'lowpass'); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.9, 'triangle', 0.2)); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.6 + i * 0.08, 1.2, 'sine', 0.14)); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.22, 0.6, 'triangle', 0.2)); break;
      case 'scan': tone(300, 0, 0.5, 'sine', 0.08, 1200); break;
    }
  },

  /* ---------- narration ---------- */
  say(id, opts = {}) { return say(id, opts); },
  stopVO() { stopVO(); },
};

let voEl = null, capTimer = null, voResolve = null;
const capEl = () => document.getElementById('captions');
function stopVO() {
  if (voEl) { voEl.pause(); voEl.src = ''; voEl = null; }
  clearTimeout(capTimer);
  if (voResolve) { voResolve(); voResolve = null; }
  undiuck();
  capEl().classList.add('hidden');
}
function diuck() { if (duck) duck.gain.setTargetAtTime(0.35, ctx.currentTime, 0.15); }
function undiuck() { if (duck) duck.gain.setTargetAtTime(1, ctx.currentTime, 0.4); }

function say(id, { text, hold = 1200 } = {}) {
  stopVO();
  const line = text || VO[id] || '';
  if (!line) return Promise.resolve();
  const el = capEl();
  el.querySelector('.cap-text').textContent = line;
  el.classList.remove('hidden');
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  return new Promise(resolve => {
    voResolve = resolve;
    const words = line.split(/\s+/).length, est = Math.max(2200, words / 2.6 * 1000);
    const finish = () => {
      clearTimeout(capTimer);
      capTimer = setTimeout(() => { el.classList.add('hidden'); undiuck(); if (voResolve === resolve) { voResolve = null; resolve(); } }, hold);
    };
    if (!VO[id] || text) { capTimer = setTimeout(finish, est); return; }
    const a = new window.Audio('audio/vo/' + id + '.mp3');
    voEl = a; a.muted = muted; a.volume = 1;
    let started = false;
    a.addEventListener('playing', () => { started = true; diuck(); });
    a.addEventListener('ended', finish);
    a.addEventListener('error', () => { if (!started) capTimer = setTimeout(finish, est); });
    a.play().catch(() => { capTimer = setTimeout(finish, est); });
    // safety net
    setTimeout(() => { if (!started && voEl === a) { capTimer = setTimeout(finish, est); } }, 1500);
  });
}
