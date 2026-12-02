// Finale: the whole network lights up, final stats, LMS result and a commission card.
import { G } from '../app.js';
import { S, save, award, overallScore, passed, allDone, attainment, rankFor, reportToLMS, exitLMS, setLocation, boosterCount, quota } from '../state.js';
import { GAME, REGIONS, ROLES, BADGES, PEERS, BOOSTERS } from '../content.js';
import { Audio } from '../audio.js';
import { showHUD, openDash } from '../hud.js';
import { mount, $, esc, sleep, confetti, burst, flash, countUp, ring, animateRings } from '../ui.js';

export default async function final() {
  S.finished = true; save(true);
  setLocation('final');
  showHUD('NETWORK ONLINE');
  Audio.setIntensity(2);
  G.globe?.setLayout('final');
  G.globe && (G.globe.locked = false, G.globe.autoSpeed = 0.12);
  G.onLeave(() => { if (G.globe) G.globe.autoSpeed = 0.045; });
  await mount('<div></div>', { passthru: true });
  await sleep(600);
  Audio.sfx('boom'); flash('white');
  G.syncGlobe(); G.globe?.setAll(1); G.globe?.surge(3.2);
  for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (0.25 + Math.random() * 0.5), innerHeight * (0.3 + Math.random() * 0.4), { n: 90, speed: 10 }), i * 350);
  award('commander');
  reportToLMS();
  await Audio.say('final_01');
  confetti();

  const score = overallScore(), ok = passed(), rk = rankFor(S.xp);
  const board = [...PEERS, { name: S.callsign, xp: S.xp, me: true }].sort((a, b) => b.xp - a.xp);
  const pos = board.findIndex(p => p.me) + 1;
  const root = await mount(`<div class="wrap" style="max-width:980px">
    <div class="panel pe center" style="margin-top:4vh">
      <div class="kicker mint">ALL REGIONS ONLINE</div>
      <h1 class="display mt">NETWORK: 100%</h1>
      <p class="lead">${esc(S.callsign)}, you lit up the network. ${ok ? 'You passed the FY27 Sales Kickoff.' : `Your course score is below the ${GAME.passMark} pass mark. Replay missions from the command map to raise it.`}</p>
      <div class="btn-row mt" style="justify-content:center;gap:28px">
        <div class="score-ring" style="width:150px;height:150px;margin:0">${ring(score, ok ? 'var(--mint)' : 'var(--amber)', 150, 9)}<div class="v" style="font-size:40px"><div><span id="fs">0</span><small>SCORE</small></div></div></div>
        <div class="stat-grid" style="grid-template-columns:repeat(2,minmax(150px,1fr));text-align:left">
          <div><b>${esc(rk.name)}</b><span>Final rank</span></div><div><b>${S.xp.toLocaleString()}</b><span>XP earned</span></div>
          <div><b>#${pos} of ${board.length}</b><span>Leaderboard</span></div><div><b style="color:var(--amber)">${attainment()}%</b><span>FY27 attainment</span></div>
          <div><b>${S.badges.length}/${BADGES.length}</b><span>Badges</span></div><div><b>${boosterCount()}/${BOOSTERS.length}</b><span>Boosters</span></div>
        </div></div>
      <div class="kicker mt2">YOUR COMMISSION CARD</div>
      <img class="card-preview" id="cardImg" alt="Commission card for ${esc(S.callsign)}">
      <div class="btn-row mt" style="justify-content:center">
        <a class="btn amber" id="dl" download="FY27-commission-${esc(S.callsign)}.png">Download card</a>
        <button class="btn ghost" id="openDash">Open dashboard</button>
        <button class="btn ghost" id="map">Command map</button>
        <button class="btn" id="exit">Save and exit</button>
      </div>
      <p class="small muted mt">Your result has been sent to your learning system. Now go do it for real.</p>
    </div></div>`, { passthru: true });
  animateRings(root);
  countUp($('#fs', root), 0, score, { dur: 1800 });
  const url = commissionCard({ score, rank: rk.name, pos, ok });
  $('#cardImg', root).src = url; $('#dl', root).href = url;
  $("#openDash", root).onclick = openDash;
  $('#map', root).onclick = () => G.go('hub');
  $('#exit', root).onclick = e => { exitLMS(); e.currentTarget.textContent = 'Saved. You can close this window.'; e.currentTarget.disabled = true; };
  Audio.say('final_02');
}

function commissionCard({ score, rank, pos, ok }) {
  const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#030814'); bg.addColorStop(1, '#0a1a36'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  // dotted globe
  const cx = 930, cy = 330, R = 250;
  for (let i = 0; i < 2600; i++) {
    const y = 1 - i / 2599 * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
    const px = Math.cos(th) * r, pz = Math.sin(th) * r; if (pz < 0) continue;
    const a = 0.25 + pz * 0.75;
    x.fillStyle = `rgba(${Math.random() < 0.5 ? '54,225,255' : '160,240,255'},${a * 0.7})`;
    x.beginPath(); x.arc(cx + px * R, cy - y * R, 1.6 + pz * 1.2, 0, Math.PI * 2); x.fill();
  }
  const glow = x.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25); glow.addColorStop(0, 'rgba(54,225,255,0)'); glow.addColorStop(0.8, 'rgba(54,225,255,.18)'); glow.addColorStop(1, 'rgba(54,225,255,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  // arcs
  x.strokeStyle = 'rgba(255,210,122,.7)'; x.lineWidth = 2;
  for (let i = 0; i < 6; i++) { x.beginPath(); const a1 = Math.random() * 6.28, a2 = a1 + 0.8 + Math.random(); x.moveTo(cx + Math.cos(a1) * R * 0.8, cy + Math.sin(a1) * R * 0.8); x.quadraticCurveTo(cx, cy - R * 0.2, cx + Math.cos(a2) * R * 0.8, cy + Math.sin(a2) * R * 0.8); x.stroke(); }
  // frame
  x.strokeStyle = 'rgba(54,225,255,.5)'; x.lineWidth = 2; x.strokeRect(24, 24, W - 48, H - 48);
  x.fillStyle = '#36e1ff'; [[24, 24], [W - 24, H - 24]].forEach(([a, b], k) => { x.fillRect(a - (k ? 30 : 0), b - (k ? 3 : 0), 30, 3); x.fillRect(a - (k ? 3 : 0), b - (k ? 30 : 0), 3, 30); });
  const mono = '"SF Mono", Menlo, Consolas, monospace', sans = '"SF Pro Display", "Segoe UI", system-ui, sans-serif';
  x.fillStyle = '#36e1ff'; x.font = `600 20px ${mono}`; x.fillText('FY27 SALES KICKOFF  //  COMMISSION', 70, 92);
  x.fillStyle = '#ffffff'; x.font = `800 92px ${sans}`; x.fillText(S.callsign, 66, 200);
  x.fillStyle = '#ffb547'; x.font = `700 34px ${sans}`; x.fillText(rank.toUpperCase(), 70, 252);
  x.fillStyle = '#b7c6e0'; x.font = `500 24px ${sans}`; x.fillText(`${ROLES[S.role]?.name || ''}  ·  ${REGIONS.find(r => r.id === S.region)?.name || ''}`, 70, 294);
  const stats = [['SCORE', score + ''], ['ATTAINMENT', attainment() + '%'], ['XP', S.xp.toLocaleString()], ['LEADERBOARD', '#' + pos]];
  stats.forEach(([k, v], i) => { const sx = 70 + (i % 2) * 260, sy = 380 + Math.floor(i / 2) * 104; x.fillStyle = '#7385a6'; x.font = `600 16px ${mono}`; x.fillText(k, sx, sy); x.fillStyle = '#ffffff'; x.font = `800 48px ${mono}`; x.fillText(v, sx, sy + 52); });
  x.fillStyle = '#ffb547'; x.font = `28px ${sans}`; x.fillText(S.badges.map(id => BADGES.find(b => b.id === id)?.icon).join(' '), 70, 580);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = `700 22px ${mono}`; x.fillText(GAME.title, 760, 600);
  return c.toDataURL('image/png');
}
