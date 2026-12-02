// Mission 2: Capacity Plan. FY27 targets, the bookings mix, a personal quota calculator, and a lightning round.
import { G } from '../app.js';
import { M2 } from '../content.js';
import { S, addXP, award, collectBooster, boosterFound, interaction } from '../state.js';
import { Audio } from '../audio.js';
import { missionShell, introCard } from '../mission.js';
import { lightningRound } from './lightning.js';
import { swap, $, $$, esc, sleep, countUp, setBar, burst } from '../ui.js';

const PILLAR_COLORS = ['#36e1ff', '#b98cff', '#4dffb0', '#ffb547'];

export default async function m2() {
  const shell = await missionShell('m2');
  const total = 5;
  shell.setStep(0, total);
  Audio.say('m2_intro');
  swap(shell.stage, introCard({ kicker: 'BRIEFING', title: 'The numbers we are building toward', lead: 'Four company targets, one bookings mix, and what it all means for your own number. Then a 60-second lightning round to lock it in.', bullets: ['Targets', 'Bookings mix', 'Your quota', 'Lightning round'], cta: 'Show me the numbers' }));
  await new Promise(r => $('#begin', shell.stage).onclick = r);

  // targets
  shell.setStep(1, total);
  swap(shell.stage, `<div class="panel"><div class="kicker">FY27 COMPANY TARGETS</div>
    <div class="target-grid mt">${M2.targets.map((t, i) => `<div class="target"><div class="lab">${esc(t.label)}</div><div class="val" id="tv${i}">${t.prefix}${t.from}${t.suffix}</div><div class="from">FY26: ${t.prefix}${t.from}${t.suffix} → FY27: ${t.prefix}${t.to}${t.suffix}</div><div class="bar mt" id="tb${i}"><i></i></div><div class="note">${esc(t.note)}</div></div>`).join('')}</div>
    <div class="btn-row mt2"><button class="btn" id="next" disabled>Next: bookings mix</button></div></div>`);
  for (let i = 0; i < M2.targets.length; i++) {
    const t = M2.targets[i];
    Audio.sfx('select');
    countUp($('#tv' + i, shell.stage), t.from, t.to, { dur: 1300, dec: t.dec, prefix: t.prefix, suffix: t.suffix });
    setBar($('#tb' + i, shell.stage), t.to / (t.to * 1.15) * 100);
    await sleep(500);
  }
  const nx = $('#next', shell.stage); nx.disabled = false; await new Promise(r => nx.onclick = r);

  // bookings mix
  shell.setStep(2, total);
  swap(shell.stage, `<div class="panel"><div class="kicker">WHERE THE $1.5B COMES FROM</div>
    <h2 class="h2 mt mb">FY27 bookings plan by growth pillar</h2>
    <div class="stack" id="stack">${M2.pillars.map((p, i) => `<div style="background:${PILLAR_COLORS[i]}" title="${esc(p.name)}">${p.share}%</div>`).join('')}</div>
    <div class="legend">${M2.pillars.map((p, i) => `<div><i style="background:${PILLAR_COLORS[i]}"></i><span><b style="color:#fff">${esc(p.name)} · ${p.share}%</b><br>${esc(p.desc)}</span></div>`).join('')}</div>
    <div class="btn-row mt2"><button class="btn" id="next">Next: your number</button></div></div>`);
  await sleep(100);
  $$('#stack > div', shell.stage).forEach((d, i) => d.style.flex = M2.pillars[i].share);
  Audio.sfx('whoosh');
  await new Promise(r => $('#next', shell.stage).onclick = r);

  // quota calculator
  shell.setStep(3, total);
  const q = M2.quota[S.role || 'AE'];
  swap(shell.stage, `<div class="split">
    <div class="panel" style="position:relative"><div class="kicker">YOUR FY27 NUMBER</div>
      <h2 class="h1 mt">$${q.toFixed(1)}M ${S.role === 'SE' ? '<span class="muted" style="font-size:.5em">pooled across your 3 AEs</span>' : ''}</h2>
      <p>Move the sliders to see what it takes to get there.</p>
      <label class="mono small muted">AVERAGE DEAL SIZE: <b style="color:#fff" id="dv"></b></label>
      <input type="range" id="deal" min="0.5" max="3" step="0.1" value="1.2" aria-label="Average deal size">
      <label class="mono small muted">WIN RATE: <b style="color:#fff" id="wv"></b></label>
      <input type="range" id="win" min="10" max="50" step="1" value="25" aria-label="Win rate">
      <div id="boostSlot"></div>
    </div>
    <div class="panel"><div class="kicker">WHAT IT TAKES</div>
      <div class="stat-grid mt"><div><b class="calc-out" id="deals">0</b><span>Deals to close</span></div><div><b class="calc-out" id="opps">0</b><span>Qualified opportunities</span></div>
      <div><b class="calc-out" id="perq">0</b><span>New opps per quarter</span></div><div><b class="calc-out" id="perm">0</b><span>New opps per month</span></div></div>
      <div class="callout mt"><span class="k">TAKEAWAY</span><p>Bigger deals and better qualification beat more activity. Attaching Assure services lifts deal size without adding a single opportunity.</p></div>
      <div class="btn-row mt"><button class="btn" id="next">Start lightning round</button></div></div></div>`);
  const deal = $('#deal', shell.stage), win = $('#win', shell.stage);
  const calc = () => {
    const d = +deal.value, w = +win.value, deals = Math.ceil(q / d), opps = Math.ceil(deals / (w / 100));
    $('#dv', shell.stage).textContent = '$' + d.toFixed(1) + 'M'; $('#wv', shell.stage).textContent = w + '%';
    $('#deals', shell.stage).textContent = deals; $('#opps', shell.stage).textContent = opps;
    $('#perq', shell.stage).textContent = Math.ceil(opps / 4); $('#perm', shell.stage).textContent = Math.ceil(opps / 12);
    [deal, win].forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
    const slot = $('#boostSlot', shell.stage);
    if (Math.abs(d - 1.5) < 0.01 && !boosterFound(2) && !slot.firstChild) {
      const b = document.createElement('button'); b.className = 'booster'; b.style.cssText = 'right:22px;top:22px'; b.setAttribute('aria-label', 'Hidden signal booster');
      b.onclick = ev => { burst(ev.clientX, ev.clientY, { n: 50, colors: ['rgba(255,181,71,A)', 'rgba(255,255,255,A)'] }); collectBooster(2); b.remove(); };
      slot.appendChild(b);
    } else if (Math.abs(d - 1.5) >= 0.01 && slot.firstChild) slot.innerHTML = '';
  };
  [deal, win].forEach(r => r.addEventListener('input', () => { calc(); Audio.sfx('tick'); }));
  calc();
  await new Promise(r => $('#next', shell.stage).onclick = r);

  // lightning round
  shell.setStep(4, total);
  Audio.say('m2_lightning');
  const res = await lightningRound(shell.stage, {
    title: 'Spot the right number', seconds: M2.lightningSeconds, prefix: 'm2_lr',
    items: M2.lightning.map(x => ({ q: x.q, options: x.options, a: x.a })),
  });
  const score = Math.round(res.correct / res.total * 100);
  if (score >= 80) award('numbers');
  if (res.answered === res.total && res.left >= 15) award('speed');
  G.go('complete', { id: 'm2', score, outro: 'm2_outro', rewards: [`${res.correct}/${res.total}<b>Correct</b>`, `x${res.bestStreak}<b>Best streak</b>`, `${Math.round(res.left)}s<b>Time left</b>`] });
}
