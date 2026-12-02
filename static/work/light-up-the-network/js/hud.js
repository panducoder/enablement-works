// Top HUD, operator dashboard, and reward notifications.
import { S, on, rankFor, nextRank, boosterFound, boosterCount, attainment, quota, skillScores, missionScore, overallScore, networkPct, playedSeconds, collectBooster, save } from './state.js';
import { BADGES, BOOSTERS, MISSIONS, PEERS, SKILLS, REGIONS, ROLES, GAME } from './content.js';
import { Audio } from './audio.js';
import { esc, toast, burst, ring, animateRings, setBar, $, bindSounds } from './ui.js';

const hud = () => document.getElementById('hud');
const dash = () => document.getElementById('dash');
let missionLabel = '';

const ICON_DASH = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>';
const ICON_SND = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_MUTE = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
export const EMBLEM = '<svg viewBox="0 0 40 40"><g fill="none" stroke="#36e1ff" stroke-width="1.6"><circle cx="20" cy="20" r="17" stroke-opacity=".5"/><path d="M20 3v8M20 29v8M3 20h8M29 20h8" /><circle cx="20" cy="20" r="7"/><circle cx="20" cy="20" r="2.5" fill="#fff" stroke="none"/></g></svg>';

export function showHUD(label) {
  if (label !== undefined) missionLabel = label;
  const h = hud();
  h.classList.remove('hidden');
  const rk = rankFor(S.xp), nx = nextRank(S.xp);
  const xpPct = nx ? (S.xp - rk.xp) / (nx.xp - rk.xp) * 100 : 100;
  h.innerHTML = `
    <button class="hud-emblem" id="emblem" aria-label="Commander emblem">${EMBLEM}</button>
    <div class="hud-id"><span class="hud-callsign">${esc(S.callsign || 'OPERATOR')}</span><span class="hud-rank">${esc(rk.name)} · ${esc(ROLES[S.role]?.short || '')}</span></div>
    <div class="hud-mid"><span class="hud-mission">${esc(missionLabel)}</span></div>
    <div class="hud-stats">
      <div class="hud-stat"><label>XP <b>${S.xp.toLocaleString()}</b></label><div class="bar"><i style="width:${xpPct}%"></i></div></div>
      <div class="hud-stat quota"><label>FY27 QUOTA <b>${attainment()}%</b></label><div class="bar amber"><i style="width:${Math.min(100, attainment())}%"></i></div></div>
      <div class="hud-boosters" title="Signal boosters found">${BOOSTERS.map((b, i) => `<i class="${boosterFound(i) ? 'on' : ''}"></i>`).join('')}</div>
      <button class="icon-btn" id="hudDash" aria-label="Open dashboard (D)" title="Dashboard (D)">${ICON_DASH}</button>
      <button class="icon-btn" id="hudSnd" aria-label="${S.muted ? 'Unmute' : 'Mute'} sound" title="Sound (M)">${S.muted ? ICON_MUTE : ICON_SND}</button>
    </div>`;
  $('#hudDash').onclick = openDash;
  $('#hudSnd').onclick = toggleMute;
  let clicks = 0, last = 0;
  $('#emblem').onclick = e => {
    const now = performance.now(); clicks = now - last < 700 ? clicks + 1 : 1; last = now;
    e.currentTarget.querySelector('svg').style.transform = `rotate(${clicks * 72}deg)`;
    Audio.sfx('scan');
    if (clicks >= 5 && collectBooster(5)) { clicks = 0; }
  };
}
export function hideHUD() { hud().classList.add('hidden'); }
export function refreshHUD() { if (!hud().classList.contains('hidden')) showHUD(); }

export function toggleMute() {
  S.muted = !S.muted; Audio.setMuted(S.muted); save(); refreshHUD();
}

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'd' || e.key === 'D') { if (!S.callsign) return; dash().classList.contains('hidden') ? openDash() : closeDash(); }
  if (e.key === 'Escape') closeDash();
  if (e.key === 'm' || e.key === 'M') toggleMute();
});

/* ---------- reward notifications ---------- */
on('xp', ({ n, reason }) => { refreshHUD(); });
on('rankup', rk => { Audio.sfx('levelup'); toast({ icon: '▲', kicker: 'RANK UP', title: rk.name, cls: 'xp' }); burst(innerWidth / 2, 60, { n: 80 }); Audio.say('levelup'); });
on('badge', b => { setTimeout(() => { Audio.sfx('badge'); toast({ icon: b.icon, kicker: 'BADGE UNLOCKED', title: b.name }); }, 300); });
on('booster', ({ count }) => { Audio.sfx('booster'); toast({ icon: '✧', kicker: `SIGNAL BOOSTER ${count}/${BOOSTERS.length}`, title: '+75 XP bonus' }); Audio.say('booster'); refreshHUD(); });

/* ---------- dashboard ---------- */
function radar(scores) {
  const N = SKILLS.length, cx = 130, cy = 120, R = 86;
  const pt = (i, v) => { const a = -Math.PI / 2 + i / N * Math.PI * 2; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
  let s = `<svg class="radar" viewBox="-46 -4 352 252" width="100%">`;
  [0.25, 0.5, 0.75, 1].forEach(k => { s += `<polygon points="${SKILLS.map((_, i) => pt(i, k).join(',')).join(' ')}" fill="none" stroke="rgba(120,200,255,.15)"/>`; });
  SKILLS.forEach((sk, i) => { const [x, y] = pt(i, 1); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(120,200,255,.12)"/>`; const [lx, ly] = pt(i, 1.2); s += `<text x="${lx}" y="${ly + 3}" text-anchor="middle">${sk.name.toUpperCase()}</text>`; });
  const poly = SKILLS.map((sk, i) => pt(i, Math.max(0.04, (scores[sk.id] || 0) / 100)).join(',')).join(' ');
  s += `<polygon points="${poly}" fill="rgba(54,225,255,.22)" stroke="#36e1ff" stroke-width="2" style="filter: drop-shadow(0 0 6px #36e1ff)"/>`;
  SKILLS.forEach((sk, i) => { const [x, y] = pt(i, Math.max(0.04, (scores[sk.id] || 0) / 100)); s += `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff"/>`; });
  return s + '</svg>';
}

export function openDash() {
  const d = dash();
  const rk = rankFor(S.xp), nx = nextRank(S.xp), att = attainment(), q = quota();
  const board = [...PEERS, { name: S.callsign, region: S.region, xp: S.xp, role: S.role, me: true }].sort((a, b) => b.xp - a.xp);
  const myPos = board.findIndex(p => p.me) + 1;
  const mins = Math.round(playedSeconds() / 60);
  d.innerHTML = `<div class="dash">
    <div class="d-head"><div><div class="kicker">OPERATOR DASHBOARD</div><div class="h1">${esc(S.callsign)} <span class="muted" style="font-size:.55em">// ${esc(ROLES[S.role]?.name || '')} · ${esc(REGIONS.find(r => r.id === S.region)?.name || '')}</span></div></div>
      <button class="btn ghost" id="dashClose">Close ✕</button></div>
    <div class="panel d-id"><div class="d-title">Rank & XP</div>
      <div class="ring-wrap">${ring(nx ? (S.xp - rk.xp) / (nx.xp - rk.xp) * 100 : 100, 'var(--cyan)', 130, 10)}<div><div class="h2">${esc(rk.name)}</div><div class="muted mono small">${S.xp.toLocaleString()} XP${nx ? ` · ${(nx.xp - S.xp).toLocaleString()} to ${esc(nx.name)}` : ' · MAX RANK'}</div></div></div>
      <div class="stat-grid"><div><b>#${myPos}</b><span>Leaderboard</span></div><div><b>${networkPct()}%</b><span>Network online</span></div><div><b>${boosterCount()}/${BOOSTERS.length}</b><span>Boosters</span></div><div><b>${mins}m</b><span>Time played</span></div></div></div>
    <div class="panel d-quota"><div class="d-title">FY27 Attainment (simulated)</div>
      <div class="ring-wrap">${ring(Math.min(100, att), 'var(--amber)', 130, 10)}<div><div class="net-big" style="font-size:40px;color:var(--amber)">${att}%</div><div class="muted mono small">$${(q * att / 100).toFixed(1)}M of $${q.toFixed(1)}M ${S.role === 'SE' ? 'pooled ' : ''}quota</div></div></div>
      <p class="small">Every mission you master adds bookings. A perfect run lands you at 120%, President's Club.</p>
      <div class="stat-grid"><div><b>${overallScore()}</b><span>Course score</span></div><div><b>${GAME.passMark}</b><span>Pass mark</span></div></div></div>
    <div class="panel d-radar"><div class="d-title">Skill radar</div>${radar(skillScores())}</div>
    <div class="panel d-missions"><div class="d-title">Missions</div>
      ${MISSIONS.map(m => { const sc = missionScore(m.id); return `<div class="mrow"><div><b style="color:#fff">${m.num}. ${esc(m.name)}</b><div class="muted small">${esc(m.topic)}</div></div><div class="bar mint"><i style="width:${sc ?? 0}%"></i></div><div class="s">${sc === null ? '—' : sc + '%'}</div></div>`; }).join('')}</div>
    <div class="panel d-board"><div class="d-title">Kickoff leaderboard</div>
      <table class="board">${board.map((p, i) => `<tr class="${p.me ? 'me' : ''}"><td class="pos">${String(i + 1).padStart(2, '0')}</td><td>${esc(p.name)}${p.me ? ' (you)' : ''}</td><td class="muted">${esc(p.region)}</td><td class="muted">${esc(p.role)}</td><td class="n">${p.xp.toLocaleString()} XP</td></tr>`).join('')}</table></div>
    <div class="panel d-badges"><div class="d-title">Badges ${S.badges.length}/${BADGES.length}</div>
      <div class="badges">${BADGES.map(b => `<div class="badge ${S.badges.includes(b.id) ? 'on' : ''}"><div class="ic">${b.icon}</div><div class="nm">${esc(b.name)}</div><div class="ds">${esc(b.desc)}</div></div>`).join('')}</div>
      <p class="small muted mt">Booster hints: ${BOOSTERS.filter((b, i) => !boosterFound(i)).map(b => esc(b.hint)).join(' · ') || 'All found. Nice work, Explorer.'}</p></div>
  </div>`;
  d.classList.remove('hidden');
  bindSounds(d);
  Audio.sfx('whoosh');
  animateRings(d);
  $('#dashClose').onclick = closeDash;
  d.onclick = e => { if (e.target === d) closeDash(); };
}
export function closeDash() { dash().classList.add('hidden'); }
