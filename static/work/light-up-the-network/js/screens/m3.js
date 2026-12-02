// Mission 3: New Hardware. Scan holographic products, then match buyer pains to platforms.
import { G } from '../app.js';
import { PRODUCTS, ASSURE, M3_LIGHTNING } from '../content.js';
import { S, addXP, award, collectBooster, boosterFound, interaction, save } from '../state.js';
import { Audio } from '../audio.js';
import { missionShell, introCard } from '../mission.js';
import { ProductViewer } from '../viewer.js';
import { lightningRound } from './lightning.js';
import { swap, $, $$, esc, sleep, burst, floatText, keyChoices } from '../ui.js';

export default async function m3() {
  const shell = await missionShell('m3');
  const isSE = S.role === 'SE';
  const total = isSE ? 4 : 3;
  shell.setStep(0, total);
  Audio.say('m3_intro');
  swap(shell.stage, introCard({ kicker: 'BRIEFING', title: 'Three platforms. Three problems solved.', lead: 'Open the product bay, drag each hologram to inspect it, and scan every hotspot. Learn the problem each platform solves and who feels it. Then match buyer pains against the clock.', bullets: PRODUCTS.map(p => p.full), cta: 'Open the product bay' }));
  await new Promise(r => $('#begin', shell.stage).onclick = r);

  shell.setStep(1, total);
  await productBay(shell.stage, isSE);

  shell.setStep(2, total);
  Audio.say('m3_lightning');
  const res = await lightningRound(shell.stage, {
    title: 'Match the pain', seconds: M3_LIGHTNING.seconds, prefix: 'm3_match',
    items: M3_LIGHTNING.items.map(x => ({ pain: x.pain, a: x.a })),
    buttons: PRODUCTS.map(p => ({ id: p.id, label: p.name, sub: p.full.replace(p.name + ' ', ''), color: p.color })),
  });
  let correct = res.correct, totalQ = res.total;
  if (res.answered === res.total && res.left >= 15) award('speed');

  if (isSE) {
    shell.setStep(3, total);
    for (let i = 0; i < M3_LIGHTNING.seExtra.length; i++) { totalQ++; if (await seQuestion(shell.stage, M3_LIGHTNING.seExtra[i], i)) correct++; }
  }
  const score = Math.round(correct / totalQ * 100);
  G.go('complete', { id: 'm3', score, outro: 'm3_outro', rewards: [`${correct}/${totalQ}<b>Correct</b>`, `9/9<b>Hotspots scanned</b>`] });
}

function productBay(stage, isSE) {
  return new Promise(resolve => {
    swap(stage, `<div class="bay">
      <div><div class="ptabs" id="tabs">${PRODUCTS.map(p => `<button class="ptab" data-p="${p.id}" style="--pc:${p.color}">${esc(p.name)}<span class="ck"></span></button>`).join('')}</div>
        <div class="viewer" id="viewer"><div class="grid-floor"></div></div>
        <p class="small muted mt">Drag to rotate. Click the glowing hotspots.</p></div>
      <div class="panel" id="info"></div></div>
      <div class="panel tight mt"><div class="btn-row"><div class="grow"><div class="kicker violet">ATTACH TO EVERY DEAL · ${esc(ASSURE.name.toUpperCase())}</div><p style="margin:6px 0 0">${esc(ASSURE.desc)}</p></div>
        <button class="btn" id="done" disabled>Scanned 0 / 9</button></div></div>`);
    const viewer = new ProductViewer($('#viewer', stage));
    G.onLeave(() => viewer.dispose());
    const seen = {}; PRODUCTS.forEach(p => seen[p.id] = new Set());
    const count = () => Object.values(seen).reduce((a, s) => a + s.size, 0);
    const doneBtn = $('#done', stage);

    function open(p) {
      $$('.ptab', stage).forEach(t => t.classList.toggle('on', t.dataset.p === p.id));
      Audio.sfx('scan');
      $$('.hotspot', stage).forEach(h => h.remove());
      const hs = p.hotspots.map(h => {
        const el = document.createElement('button');
        el.className = 'hotspot' + (h.booster ? ' secret' : '') + (seen[p.id].has(h.id) ? ' seen' : '');
        el.setAttribute('aria-label', h.booster ? 'Hidden hotspot' : h.label);
        if (h.booster && boosterFound(3)) el.style.display = 'none';
        el.onclick = () => hit(p, h, el);
        $('#viewer', stage).appendChild(el);
        return { el, pos: h.pos };
      });
      viewer.show(p, hs);
      renderInfo(p);
    }
    function renderInfo(p, active) {
      const real = p.hotspots.filter(h => !h.booster);
      $('#info', stage).innerHTML = `<div class="kicker" style="color:${p.color}">${esc(p.full.toUpperCase())}</div>
        <h2 class="h1 mt">${esc(p.tagline)}</h2>
        <div class="callout mt"><span class="k">PAIN</span><p>${esc(p.pain)}</p></div>
        <p class="small mt"><span class="tag">WHO FEELS IT</span> ${esc(p.buyer)}</p>
        <div class="hs-list">${real.map(h => seen[p.id].has(h.id) ? `<div class="hs-item ${active === h.id ? 'on' : ''}"><b>✓ ${esc(h.label)}</b>${esc(h.text)}</div>` : `<div class="hs-item">◌ Hotspot not scanned</div>`).join('')}</div>
        ${isSE ? `<div class="callout mt" style="border-color:rgba(185,140,255,.5);background:rgba(185,140,255,.07)"><span class="k" style="color:var(--violet)">ENGINEER NOTES</span><p>${esc(p.specs.SE)}</p></div>` : ''}`;
    }
    function hit(p, h, el) {
      if (h.booster) { const r = el.getBoundingClientRect(); burst(r.left, r.top, { n: 50, colors: ['rgba(255,181,71,A)', 'rgba(255,255,255,A)'] }); collectBooster(3); el.remove(); return; }
      const fresh = !seen[p.id].has(h.id);
      seen[p.id].add(h.id); el.classList.add('seen');
      Audio.sfx(fresh ? 'select' : 'click');
      if (fresh) { addXP(20, 'Hotspot'); const r = el.getBoundingClientRect(); floatText(r.left, r.top - 10, '+20'); burst(r.left + 15, r.top + 15, { n: 20 }); interaction(`m3_hotspot_${p.id}_${h.id}`, 'viewed', null, h.label); }
      renderInfo(p, h.id);
      const real = p.hotspots.filter(x => !x.booster).length;
      if (seen[p.id].size === real) $(`.ptab[data-p="${p.id}"] .ck`, stage).textContent = '✓';
      const n = count(); doneBtn.textContent = n >= 9 ? 'Start lightning round' : `Scanned ${n} / 9`; doneBtn.disabled = n < 9;
      if (n >= 9) { award('hardware'); doneBtn.classList.add('amber'); }
    }
    $$('.ptab', stage).forEach(t => t.onclick = () => open(PRODUCTS.find(p => p.id === t.dataset.p)));
    open(PRODUCTS[0]);
    doneBtn.onclick = () => { viewer.dispose(); resolve(); };
  });
}

function seQuestion(stage, q, i) {
  return new Promise(resolve => {
    swap(stage, `<div class="panel" style="max-width:860px"><div class="kicker violet">SE TECHNICAL CHECK ${i + 1} / ${M3_LIGHTNING.seExtra.length}</div>
      <h2 class="h2 mt mb">${esc(q.q)}</h2><div class="answers">${q.options.map((o, k) => `<button class="ans" data-i="${k}"><span class="key">${k + 1}</span><span>${esc(o)}</span></button>`).join('')}</div><div id="fb"></div></div>`);
    keyChoices(stage, '.ans');
    $$('.ans', stage).forEach(b => b.onclick = () => {
      const k = +b.dataset.i, ok = k === q.a;
      $$('.ans', stage).forEach(x => { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add('ok'); else if (x !== b) x.classList.add('dimmed'); });
      if (!ok) b.classList.add('bad');
      Audio.sfx(ok ? 'correct' : 'wrong'); interaction(`m3_se_${i + 1}`, String.fromCharCode(97 + k), ok, q.q);
      if (ok) addXP(50, 'SE check');
      $('#fb', stage).innerHTML = `<div class="btn-row mt"><button class="btn" id="next">Next</button></div>`;
      $('#next', stage).onclick = () => resolve(ok);
    });
  });
}
