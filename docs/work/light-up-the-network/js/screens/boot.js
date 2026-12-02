// Cold open: power on, callsign, role, home region.
import { G } from '../app.js';
import { S, save, award, resetAll, setLocation } from '../state.js';
import { SCORM } from '../scorm.js';
import { GAME, ROLES, REGIONS } from '../content.js';
import { Audio } from '../audio.js';
import { showHUD, hideHUD } from '../hud.js';
import { mount, swap, $, $$, esc, sleep, burst, flash } from '../ui.js';

const POWER = '<svg viewBox="0 0 24 24"><path d="M12 3v9"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg>';

export default async function boot({ resumed }) {
  hideHUD();
  G.globe?.setLayout('boot');
  const root = await mount(`
    <div class="boot"><div class="boot-inner pe">
      <div class="kicker">${esc(GAME.subtitle)} // NETWORK OPERATIONS CENTRE</div>
      <h1 class="display glitch on mt" data-text="${GAME.title}" style="margin-top:14px">${GAME.title}</h1>
      ${resumed ? `
        <p class="lead mt">Welcome back, <b style="color:#fff">${esc(S.callsign)}</b>. Your network is waiting.</p>
        <button class="power-btn" id="power" aria-label="Resume">${POWER}</button>
        <div class="kicker">TAP TO RESUME</div>
        <p class="small muted mt2"><button class="btn ghost" id="restart" style="padding:8px 14px;font-size:11px">Start over</button></p>` : `
        <p class="lead mt">The network is dark. Five missions will bring it online, and get you ready for the year ahead.</p>
        <button class="power-btn" id="power" aria-label="Power on">${POWER}</button>
        <div class="kicker">TAP TO POWER ON</div>
        <p class="small muted mt2">Sound on for the full experience · About 50 minutes · Progress saves automatically</p>`}
    </div></div>`, { passthru: true, noHud: true });
  setTimeout(() => $('h1.glitch', root)?.classList.remove('on'), 2400);

  $('#restart', root)?.addEventListener('click', () => { resetAll(); G.go('boot', { resumed: false }); });
  $('#power', root).addEventListener('click', async e => {
    Audio.init(); Audio.setMuted(S.muted);
    Audio.sfx('power'); G.globe?.surge(2.2);
    burst(e.clientX, e.clientY, { n: 90, speed: 9 });
    if (resumed) {
      Audio.setIntensity(1);
      flash('white');
      G.go('hub', { returning: true });
    } else powerOn();
  }, { once: true });
}

async function powerOn() {
  const root = await mount(`<div class="boot"><div class="boot-inner pe">
      <div class="kicker">SYSTEM BOOT</div>
      <div class="terminal mt" id="term"></div>
      <div class="btn-row mt2" style="justify-content:center"><button class="btn" id="next" style="opacity:0" disabled>Continue</button></div>
    </div></div>`, { passthru: true, noHud: true });
  const lines = [
    ['Initialising network operations centre', 'OK'], ['Loading FY27 market telemetry', 'OK'], ['Syncing product catalogue: 3 new platforms', 'OK'],
    ['Connecting buyer simulation bay', 'OK'], ['Regional nodes online', '0 / 5'], ['Awaiting operator', '...'],
  ];
  const term = $('#term', root);
  // only continue the welcome if the player is still on this boot screen (leaving it stops the narration)
  Audio.say('boot_01').then(() => { if (term.isConnected && G.current === 'boot') Audio.say('boot_02'); });
  for (const [a, b] of lines) {
    const d = document.createElement('div'); d.className = 'ln'; d.innerHTML = `&gt; ${esc(a)} <b>[${esc(b)}]</b>`; term.appendChild(d); Audio.sfx('type');
    await sleep(380);
  }
  G.globe?.surge(1);
  const next = $('#next', root); next.disabled = false; next.style.opacity = 1; next.style.transition = 'opacity .5s';
  next.onclick = () => stepCallsign();
}

function suggestions() {
  const name = (SCORM.learnerName() || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10);
  const pool = ['FALCON', 'ECHO-9', 'TITAN', 'LUMEN', 'VOLT', 'CIPHER', 'NOMAD', 'ZENITH', 'HELIX', 'APEX', 'QUASAR', 'RANGER'];
  const s = pool.sort(() => Math.random() - 0.5).slice(0, name ? 4 : 5);
  if (name) s.unshift(name);
  return s;
}

async function stepCallsign() {
  Audio.say('boot_callsign');
  const root = await mount(`<div class="setup-step pe" style="margin-top:8vh">
    <div class="kicker">OPERATOR SETUP · 1 / 3</div>
    <h2 class="h1 mt">Choose your callsign</h2>
    <p class="lead">It appears on your dashboard, your leaderboard row and your commission card.</p>
    <div class="panel mt">
      <input class="field" id="cs" maxlength="12" autocomplete="off" spellcheck="false" placeholder="CALLSIGN" aria-label="Callsign" value="${esc(S.callsign)}">
      <div class="btn-row mt" id="sugs">${suggestions().map(s => `<button class="btn ghost sug" style="padding:9px 14px;font-size:12px">${esc(s)}</button>`).join('')}</div>
      <div class="btn-row mt2"><button class="btn" id="go" disabled>Lock callsign</button></div>
    </div></div>`, { noHud: true });
  const cs = $('#cs', root), go = $('#go', root);
  const clean = v => v.toUpperCase().replace(/[^A-Z0-9\-]/g, '').slice(0, 12);
  const check = () => { cs.value = clean(cs.value); go.disabled = cs.value.length < 2; };
  cs.addEventListener('input', () => { check(); Audio.sfx('type'); });
  cs.addEventListener('keydown', e => { if (e.key === 'Enter' && !go.disabled) go.click(); });
  $$('.sug', root).forEach(b => b.onclick = () => { cs.value = b.textContent; check(); });
  check(); cs.focus();
  go.onclick = () => { S.callsign = cs.value; Audio.sfx('select'); stepRole(); };
}

async function stepRole() {
  Audio.say('boot_role');
  const root = await mount(`<div class="setup-step pe" style="margin-top:8vh">
    <div class="kicker">OPERATOR SETUP · 2 / 3</div>
    <h2 class="h1 mt">${esc(S.callsign)}, what's your role?</h2>
    <p class="lead">Some missions change based on your answer.</p>
    <div class="choice-grid mt">${Object.values(ROLES).map(r => `<button class="choice" data-r="${r.id}"><span class="k">${r.short}</span><div class="t">${esc(r.name)}</div><div class="d">${esc(r.blurb)}</div></button>`).join('')}</div>
    </div>`, { noHud: true });
  $$('.choice', root).forEach(b => b.onclick = () => { S.role = b.dataset.r; Audio.sfx('select'); stepRegion(); });
}

async function stepRegion() {
  Audio.say('boot_region');
  G.globe?.setLayout('hub');
  const root = await mount(`<div class="setup-step pe" style="margin-top:6vh;max-width:520px;margin-left:0">
    <div class="kicker">OPERATOR SETUP · 3 / 3</div>
    <h2 class="h1 mt">Pick your home region</h2>
    <p class="lead">Your first light goes on here.</p>
    <div class="region-grid mt">${REGIONS.map(r => `<button class="choice" data-g="${r.id}"><span class="k">${r.id}</span><div class="t">${esc(r.name)}</div></button>`).join('')}</div>
    <div class="btn-row mt2"><button class="btn" id="go" disabled>Confirm and power up</button></div>
    </div>`, { noHud: true, passthru: true });
  let pick = null;
  $$('.choice', root).forEach(b => {
    b.addEventListener('pointerenter', () => G.globe?.focusRegion(b.dataset.g));
    b.onclick = () => { pick = b.dataset.g; $$('.choice', root).forEach(x => x.classList.toggle('sel', x === b)); G.globe?.focusRegion(pick); $('#go', root).disabled = false; Audio.sfx('select'); };
  });
  $('#go', root).onclick = async () => {
    S.region = pick; save(true);
    Audio.sfx('power'); Audio.setIntensity(1);
    G.globe?.focusRegion(pick); G.syncGlobe(); G.globe?.surge(2.5);
    flash('white'); burst(innerWidth * 0.6, innerHeight * 0.5, { n: 140, speed: 11 });
    award('first_light');
    showHUD('COMMAND MAP');
    await mount(`<div class="boot pe"><div class="boot-inner"><div class="kicker">CALLSIGN CONFIRMED</div><h1 class="display mt">${esc(S.callsign)}</h1><p class="lead">Home region: ${esc(REGIONS.find(r => r.id === pick).name)} · ${esc(ROLES[S.role].name)}</p></div></div>`, { passthru: true });
    await Audio.say('boot_ready');
    setLocation('hub');
    G.go('hub', { first: true });
  };
}
