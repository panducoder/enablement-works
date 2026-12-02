// Shared mission-complete sequence: score, rewards, and lighting the mission's region.
import { G } from '../app.js';
import { S, completeMission, addXP, missionRegion, award, setLocation } from '../state.js';
import { MISSIONS } from '../content.js';
import { Audio } from '../audio.js';
import { showHUD } from '../hud.js';
import { mount, $, esc, sleep, ring, animateRings, confetti, burst, countUp } from '../ui.js';

export default async function complete({ id, score, rewards = [], outro, next = 'hub', title }) {
  const m = MISSIONS.find(x => x.id === id);
  const first = completeMission(id, score);
  if (first) addXP(150, 'Mission complete');
  const r = missionRegion(id);
  showHUD(`MISSION ${m.num} // COMPLETE`);
  setLocation('hub');
  G.globe?.setLayout('hub');
  const color = score >= 80 ? 'var(--mint)' : score >= 60 ? 'var(--cyan)' : 'var(--amber)';
  const root = await mount(`<div class="hub"><div class="panel pe complete" style="text-align:left">
    <div class="kicker mint">MISSION ${m.num} COMPLETE</div>
    <h2 class="h1 mt">${esc(title || m.name)}</h2>
    <div class="score-ring">${ring(score, color)}<div class="v"><div><span id="sc">0</span><small>SCORE</small></div></div></div>
    <div class="rewards">${[first ? '+150 XP<b>Mission bonus</b>' : 'Replay<b>Best score kept</b>', ...rewards].map((x, i) => `<div class="reward" style="animation-delay:${0.3 + i * 0.15}s">${x}</div>`).join('')}</div>
    <p class="lead" id="regionMsg">${esc(r.name)} is coming online…</p>
    <div class="btn-row mt"><button class="btn" id="back">${next === 'hub' ? 'Return to command map' : 'Continue'}</button>
      ${score < 80 ? `<button class="btn ghost" id="retry">Replay mission</button>` : ''}</div>
  </div><div class="hub-spacer"></div><div></div></div>`, { passthru: true });
  animateRings(root);
  countUp($('#sc', root), 0, score, { dur: 1600 });
  $('#back', root).onclick = () => G.go(next);
  $('#retry', root)?.addEventListener('click', () => G.go(id));
  if (score >= 90) confetti();

  await sleep(700);
  G.globe?.focusRegion(r.id);
  await sleep(600);
  Audio.sfx('power');
  G.syncGlobe();
  G.globe?.surge(2.4);
  burst(innerWidth * 0.62, innerHeight * 0.5, { n: 120, speed: 10 });
  setTimeout(() => { const el = $('#regionMsg'); if (el) el.innerHTML = `<b style="color:var(--mint)">${esc(r.name)} is online.</b> The network is growing.`; }, 3500);
  if (outro) Audio.say(outro);
}
