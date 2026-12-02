// Game state, scoring, persistence (SCORM suspend_data + localStorage fallback) and events.
import { SCORM } from './scorm.js';
import { RANKS, BADGES, BOOSTERS, MISSIONS, REGIONS, GAME, M2 } from './content.js';

const LS_KEY = 'lutn-fy27-v1';
const listeners = {};
export function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
export function emit(evt, data) { (listeners[evt] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); }

export const S = {
  callsign: '', role: '', region: '', xp: 0,
  missions: {},      // id -> best score 0..100
  badges: [],        // ids
  boosters: 0,       // bitmask
  skills: {},        // discovery, objections (sub-skill scores)
  live: 0,           // live role-plays launched
  liveDone: 0,       // confirmed completed
  hs: {},            // hotspots seen per product: id -> bitmask
  t: 0,              // seconds played (previous sessions)
  muted: false,
  finished: false,
};
let sessionStart = Date.now();

/* ---------- persistence ---------- */
function pack() {
  return JSON.stringify({
    v: 1, c: S.callsign, r: S.role, g: S.region, x: S.xp, m: S.missions, b: S.badges.map(id => BADGES.findIndex(b => b.id === id)),
    k: S.boosters, s: S.skills, l: S.live, ld: S.liveDone, h: S.hs, t: Math.round(S.t + (Date.now() - sessionStart) / 1000), u: S.muted ? 1 : 0, f: S.finished ? 1 : 0,
  });
}
function unpack(str) {
  try {
    const d = JSON.parse(str);
    if (!d || d.v !== 1) return false;
    Object.assign(S, {
      callsign: d.c || '', role: d.r || '', region: d.g || '', xp: d.x || 0, missions: d.m || {},
      badges: (d.b || []).map(i => BADGES[i] && BADGES[i].id).filter(Boolean), boosters: d.k || 0, skills: d.s || {},
      live: d.l || 0, liveDone: d.ld || 0, hs: d.h || {}, t: d.t || 0, muted: !!d.u, finished: !!d.f,
    });
    return true;
  } catch (e) { return false; }
}

export function load() {
  SCORM.init();
  let ok = false;
  const sd = SCORM.get('cmi.suspend_data');
  if (sd) ok = unpack(sd);
  if (!ok && !SCORM.connected) { try { const ls = localStorage.getItem(LS_KEY); if (ls) ok = unpack(ls); } catch (e) {} }
  sessionStart = Date.now();
  return ok && !!S.callsign;
}

let saveTimer = null;
export function save(now) {
  clearTimeout(saveTimer);
  const doSave = () => {
    const data = pack();
    if (SCORM.connected) {
      if (data.length > 4000) console.warn('[SCORM] suspend_data near the 4096 limit:', data.length);
      SCORM.set('cmi.suspend_data', data.slice(0, 4096));
      SCORM.set('cmi.core.lesson_location', currentLocation);
      SCORM.commit();
    } else { try { localStorage.setItem(LS_KEY, data); } catch (e) {} }
  };
  now ? doSave() : (saveTimer = setTimeout(doSave, 400));
}
let currentLocation = 'hub';
export function setLocation(loc) { currentLocation = loc; save(); }

export function resetAll() {
  try { localStorage.removeItem(LS_KEY); } catch (e) {}
  Object.assign(S, { callsign: '', role: '', region: '', xp: 0, missions: {}, badges: [], boosters: 0, skills: {}, live: 0, liveDone: 0, hs: {}, t: 0, finished: false });
  if (SCORM.connected) { SCORM.set('cmi.suspend_data', ''); SCORM.commit(); }
}

/* ---------- XP & ranks ---------- */
export function rankFor(xp) { let r = RANKS[0]; for (const k of RANKS) if (xp >= k.xp) r = k; return r; }
export function nextRank(xp) { return RANKS.find(k => k.xp > xp) || null; }
export function addXP(n, reason) {
  if (!n) return;
  const before = rankFor(S.xp);
  S.xp = Math.max(0, S.xp + Math.round(n));
  emit('xp', { n, reason, total: S.xp });
  const after = rankFor(S.xp);
  if (after.name !== before.name) emit('rankup', after);
  save();
}

/* ---------- badges & boosters ---------- */
export function hasBadge(id) { return S.badges.includes(id); }
export function award(id) {
  if (hasBadge(id)) return false;
  const b = BADGES.find(x => x.id === id); if (!b) return false;
  S.badges.push(id); emit('badge', b); addXP(100, 'Badge: ' + b.name);
  return true;
}
export function boosterFound(i) { return !!(S.boosters & (1 << i)); }
export function boosterCount() { let n = 0; for (let i = 0; i < BOOSTERS.length; i++) if (boosterFound(i)) n++; return n; }
export function collectBooster(i) {
  if (boosterFound(i)) return false;
  S.boosters |= (1 << i);
  emit('booster', { i, count: boosterCount() });
  addXP(75, 'Signal booster');
  if (boosterCount() === BOOSTERS.length) award('explorer');
  save();
  return true;
}

/* ---------- missions & scoring ---------- */
export function missionScore(id) { return S.missions[id] ?? null; }
export function missionDone(id) { return S.missions[id] !== undefined && S.missions[id] !== null; }
export function missionUnlocked(id) {
  const i = MISSIONS.findIndex(m => m.id === id);
  return i === 0 || missionDone(MISSIONS[i - 1].id);
}
export function nextMission() { return MISSIONS.find(m => !missionDone(m.id)) || null; }
export function completeMission(id, score) {
  const prev = S.missions[id];
  const first = prev === undefined || prev === null;
  S.missions[id] = Math.max(prev ?? 0, Math.round(score));
  emit('mission', { id, score, first });
  reportToLMS();
  save(true);
  return first;
}

// region order: home first, then the rest
export function regionOrder() {
  const home = REGIONS.find(r => r.id === S.region) || REGIONS[0];
  return [home, ...REGIONS.filter(r => r.id !== home.id)];
}
// lit amount per region id (0..1) from progress
export function regionLevels() {
  const order = regionOrder(), lv = {};
  REGIONS.forEach(r => lv[r.id] = 0);
  if (S.callsign) lv[order[0].id] = 0.3;
  MISSIONS.forEach((m, i) => { if (missionDone(m.id)) lv[order[i].id] = 1; });
  return lv;
}
export function missionRegion(id) { const i = MISSIONS.findIndex(m => m.id === id); return regionOrder()[i]; }
export function networkPct() { const lv = regionLevels(); return Math.round(Object.values(lv).reduce((a, b) => a + b, 0) / REGIONS.length * 100); }

export function overallScore() {
  let s = 0; for (const m of MISSIONS) s += (S.missions[m.id] || 0) * m.weight / 100;
  return Math.round(s);
}
export function allDone() { return MISSIONS.every(m => missionDone(m.id)); }
export function passed() { return allDone() && overallScore() >= GAME.passMark; }

// FY27 attainment simulation: perfect play = 120% of quota
export function quota() { return M2.quota[S.role || 'AE']; }
export function attainment() {
  let a = 0; for (const m of MISSIONS) a += (S.missions[m.id] || 0) / 100 * m.weight / 100;
  return Math.round(a * 120);
}

export function skillScores() {
  return {
    why: S.missions.m1 || 0,
    targets: S.missions.m2 || 0,
    product: S.missions.m3 || 0,
    discovery: S.skills.discovery || 0,
    objections: S.skills.objections || 0,
    exec: S.missions.m5 || 0,
  };
}

export function reportToLMS() {
  if (!SCORM.connected) return;
  const score = overallScore();
  if (allDone()) SCORM.setStatus(passed() ? 'passed' : 'failed', score);
  else SCORM.setStatus('incomplete', score);
}

export function interaction(id, response, correct, description, latencyMs) {
  SCORM.interaction({ id, response, correct, description, latencyMs });
}

export function playedSeconds() { return Math.round(S.t + (Date.now() - sessionStart) / 1000); }

export function exitLMS() { save(true); SCORM.finish(!allDone()); }
window.addEventListener('pagehide', () => { save(true); SCORM.finish(!allDone()); });
