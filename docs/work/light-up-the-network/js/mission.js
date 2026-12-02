// Shared mission scaffolding: header with step pips, a stage container, and the intro card.
import { G } from './app.js';
import { MISSIONS } from './content.js';
import { showHUD } from './hud.js';
import { setLocation } from './state.js';
import { Audio } from './audio.js';
import { mount, $, esc, pips } from './ui.js';

export async function missionShell(id, { intensity = 1, layout = 'mission' } = {}) {
  const m = MISSIONS.find(x => x.id === id);
  showHUD(`MISSION ${String(m.num).padStart(2, '0')} // ${m.name.toUpperCase()}`);
  setLocation(id);
  Audio.setIntensity(intensity);
  G.globe?.setLayout(layout);
  const root = await mount(`<div class="wrap">
    <div class="mission-head"><div><div class="kicker">MISSION ${String(m.num).padStart(2, '0')} // ${esc(m.topic.toUpperCase())}</div><h1 class="h1" style="margin-top:6px">${esc(m.name)}</h1></div><div id="pips"></div></div>
    <div id="stage"></div></div>`);
  return { m, root, stage: $('#stage', root), setStep(i, n) { const p = $('#pips', root); if (p) p.innerHTML = pips(n, i); } };
}

export function introCard({ kicker, title, lead, bullets = [], cta = 'Begin', extra = '' }) {
  return `<div class="panel" style="max-width:820px">
    <div class="kicker amber">${esc(kicker)}</div>
    <h2 class="display mt" style="font-size:clamp(30px,4.6vw,58px)">${esc(title)}</h2>
    <p class="lead mt">${esc(lead)}</p>
    ${bullets.length ? `<div class="btn-row mt">${bullets.map(b => `<span class="tag">${esc(b)}</span>`).join('')}</div>` : ''}
    ${extra}
    <div class="btn-row mt2"><button class="btn big" id="begin">${esc(cta)}</button></div></div>`;
}
