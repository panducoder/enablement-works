// Command map: mission list, network status, and mission beacons on the globe.
import { G } from '../app.js';
import { S, missionDone, missionScore, missionUnlocked, nextMission, missionRegion, regionLevels, networkPct, allDone, boosterFound, collectBooster, setLocation, overallScore, passed } from '../state.js';
import { MISSIONS, REGIONS, GAME } from '../content.js';
import { Audio } from '../audio.js';
import { showHUD } from '../hud.js';
import { mount, $, $$, esc, setBar, burst } from '../ui.js';

let returnedThisSession = false;

export default async function hub({ first, returning } = {}) {
  showHUD('COMMAND MAP');
  setLocation('hub');
  Audio.setIntensity(1);
  G.globe?.setLayout('hub');
  G.syncGlobe();
  const nm = nextMission();
  if (nm) { const r = missionRegion(nm.id); G.globe?.focusRegion(r.id); setTimeout(() => G.globe && (G.globe.locked = false), 3500); }

  const lv = regionLevels();
  const root = await mount(`<div class="hub">
    <div class="panel pe">
      <div class="kicker">MISSION CONTROL</div>
      <h2 class="h2 mt mb">Five missions. One network.</h2>
      <div class="mission-list">
        ${MISSIONS.map(m => {
          const done = missionDone(m.id), open = missionUnlocked(m.id), isNext = nm && nm.id === m.id;
          return `<button class="mcard ${done ? 'done' : ''} ${isNext ? 'next' : ''}" data-m="${m.id}" ${open ? '' : 'disabled'}>
            <div class="num">${done ? '✓' : String(m.num).padStart(2, '0')}</div>
            <div><div class="nm">${esc(m.name)}</div><div class="tp">${esc(m.topic)} · ${m.mins} min</div></div>
            <div class="sc">${done ? missionScore(m.id) + '%' : open ? 'START ›' : 'LOCKED'}</div></button>`;
        }).join('')}
      </div>
      ${allDone() ? `<button class="btn amber big mt" id="finale" style="width:100%">${S.finished ? 'Replay the finale' : 'Bring the network online'}</button>` : ''}
      <p class="small muted mt">Tip: drag the globe. Press <b>D</b> for your dashboard. Missions can be replayed to raise your score.</p>
    </div>
    <div class="hub-spacer"></div>
    <div class="panel tight pe hub-network">
      <div class="kicker">NETWORK STATUS</div>
      <div class="net-big mt" id="netpct">${networkPct()}%</div>
      <div class="muted mono small mb">ONLINE</div>
      <div class="region-status">${REGIONS.map(r => `<div class="rs-row"><label><span>${esc(r.name)}</span><span>${Math.round(lv[r.id] * 100)}%</span></label><div class="bar"><i style="width:${lv[r.id] * 100}%"></i></div></div>`).join('')}</div>
      <div class="mt muted small">Course score <b style="color:#fff">${overallScore()}</b> · pass mark ${GAME.passMark}</div>
    </div>
  </div>`, { passthru: true });

  $$('.mcard', root).forEach(b => b.onclick = () => startMission(b.dataset.m));
  $('#finale', root)?.addEventListener('click', () => G.go('final'));

  // beacons + globe booster
  const layer = document.getElementById('beacons');
  const items = MISSIONS.map(m => {
    const r = missionRegion(m.id), done = missionDone(m.id), open = missionUnlocked(m.id);
    const b = document.createElement('button');
    b.className = 'beacon ' + (done ? 'done' : open ? '' : 'locked');
    b.innerHTML = `<div class="dot"></div><div class="lbl">M${m.num} · ${esc(m.name.toUpperCase())}${done ? ' ✓' : ''}</div>`;
    b.setAttribute('aria-label', `Mission ${m.num}: ${m.name}`);
    b.onclick = () => open && startMission(m.id);
    layer.appendChild(b);
    return { b, lat: r.lat, lon: r.lon };
  });
  let boost = null;
  if (!boosterFound(0)) {
    boost = document.createElement('button'); boost.className = 'booster'; boost.setAttribute('aria-label', 'Hidden signal booster');
    boost.onclick = e => { burst(e.clientX, e.clientY, { n: 50, colors: ['rgba(255,181,71,A)', 'rgba(255,255,255,A)'] }); collectBooster(0); boost.remove(); boost = null; };
    layer.appendChild(boost);
  }
  if (G.globe) {
    const off = G.globe.onFrame(() => {
      items.forEach(it => { const p = G.globe.project(it.lat, it.lon, 1.02); it.b.style.left = p.x + 'px'; it.b.style.top = p.y + 'px'; it.b.classList.toggle('hidden-side', !p.visible); });
      if (boost && boost.isConnected) { const p = G.globe.project(-79, 35, 1.01); boost.style.left = (p.x - 8) + 'px'; boost.style.top = (p.y - 8) + 'px'; boost.style.display = p.visible && p.facing > 0.3 ? '' : 'none'; }
    });
    G.onLeave(off);
  }

  if (first) Audio.say('hub_intro');
  else if (returning && !returnedThisSession) { returnedThisSession = true; Audio.say('hub_return'); }
}

function startMission(id) {
  Audio.sfx('whoosh');
  G.go(id);
}
