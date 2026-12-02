// Mission 1: The Signal. Predict-then-reveal market shifts, then a short knowledge check.
import { G } from '../app.js';
import { M1 } from '../content.js';
import { addXP, award, collectBooster, boosterFound, interaction } from '../state.js';
import { Audio } from '../audio.js';
import { missionShell, introCard } from '../mission.js';
import { swap, $, $$, esc, sleep, setBar, floatText, burst, keyChoices, countUp } from '../ui.js';

export default async function m1() {
  const shell = await missionShell('m1');
  const total = M1.shifts.length + M1.check.length + 1;
  const acc = [];
  let correct = 0;

  // intro
  shell.setStep(0, total);
  Audio.say('m1_intro');
  swap(shell.stage, introCard({
    kicker: 'BRIEFING', title: 'Why this year is different',
    lead: 'Four shifts are changing what our buyers need. For each one, make your prediction first. Then see the planning number we are building FY27 around.',
    bullets: M1.shifts.map(s => s.title), cta: 'Start briefing',
  }));
  await new Promise(r => $('#begin', shell.stage).onclick = r);

  // predictions
  for (let i = 0; i < M1.shifts.length; i++) {
    shell.setStep(i + 1, total);
    if (i === 0) Audio.say('m1_predict');
    acc.push(await predict(shell.stage, M1.shifts[i]));
  }
  // knowledge check
  for (let i = 0; i < M1.check.length; i++) {
    shell.setStep(M1.shifts.length + 1 + i, total);
    if (await check(shell.stage, M1.check[i], i)) correct++;
  }
  const avgAcc = acc.reduce((a, b) => a + b, 0) / acc.length;
  const score = Math.round(correct / M1.check.length * 70 + avgAcc * 30);
  award('signal');
  G.go('complete', { id: 'm1', score, outro: 'm1_outro', rewards: [`${Math.round(avgAcc * 100)}%<b>Prediction accuracy</b>`, `${correct}/${M1.check.length}<b>Check answers</b>`] });
}

function predict(stage, s) {
  return new Promise(resolve => {
    swap(stage, `<div class="split">
      <div class="panel">
        <div class="kicker">${esc(s.kicker)}</div>
        <h2 class="h1 mt">${esc(s.title)}</h2>
        <p class="lead mt">${esc(s.question)}</p>
        <div class="big-num mt" id="val">${s.start}${esc(s.unit)}</div>
        <input type="range" id="rng" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.start}" aria-label="Your prediction">
        <div class="btn-row mt"><button class="btn" id="lock">Lock prediction</button></div>
      </div>
      <div class="panel" id="reveal" style="opacity:.35"><div class="kicker">PLANNING ASSUMPTION</div><p class="mt muted">Locked until you make your call.</p></div>
    </div>`);
    const rng = $('#rng', stage), val = $('#val', stage);
    const paint = () => { val.textContent = rng.value + s.unit; rng.style.setProperty('--p', ((rng.value - s.min) / (s.max - s.min) * 100) + '%'); };
    let lastTick = 0;
    rng.addEventListener('input', () => { paint(); if (performance.now() - lastTick > 50) { Audio.sfx('tick'); lastTick = performance.now(); } });
    paint();
    $('#lock', stage).onclick = async e => {
      const guess = +rng.value; rng.disabled = true; e.currentTarget.disabled = true;
      const err = Math.abs(guess - s.answer) / (s.max - s.min), a = Math.max(0, 1 - err * 2.5);
      const xp = Math.round(50 * a);
      Audio.sfx(a > 0.7 ? 'correct' : a > 0.35 ? 'meh' : 'wrong');
      interaction(`m1_predict_${s.id}`, String(guess), null, s.question);
      const rv = $('#reveal', stage);
      rv.style.opacity = 1; rv.style.position = 'relative';
      rv.innerHTML = `<div class="kicker">PLANNING ASSUMPTION</div>
        <div class="big-num mt" id="ans">0${esc(s.unit)}</div>
        <div class="compare">
          <div class="row"><span class="muted">YOUR CALL</span><div class="bar amber" id="b1"><i></i></div><span>${guess}${esc(s.unit)}</span></div>
          <div class="row"><span style="color:var(--cyan)">FY27 PLAN</span><div class="bar" id="b2"><i></i></div><span>${s.answer}${esc(s.unit)}</span></div>
        </div>
        <p>${esc(s.reveal)}</p>
        <div class="callout mt"><span class="k">SO WHAT</span><p>${esc(s.sowhat)}</p></div>
        <div class="btn-row mt"><span class="mono small" style="color:${a > 0.7 ? 'var(--mint)' : 'var(--amber)'}">${Math.round(a * 100)}% ACCURATE · +${xp} XP</span><span class="grow"></span><button class="btn" id="next">Next</button></div>`;
      countUp($('#ans', rv), s.min, s.answer, { suffix: s.unit, dur: 1200 });
      setBar($('#b1', rv), (guess - s.min) / (s.max - s.min) * 100);
      setBar($('#b2', rv), (s.answer - s.min) / (s.max - s.min) * 100);
      const r = e.currentTarget.getBoundingClientRect(); floatText(r.left + 40, r.top - 10, `+${xp} XP`);
      addXP(xp, 'Prediction');
      if (s.booster && !boosterFound(1)) {
        const b = document.createElement('button'); b.className = 'booster'; b.style.cssText = 'right:16px;top:16px'; b.setAttribute('aria-label', 'Hidden signal booster');
        b.onclick = ev => { burst(ev.clientX, ev.clientY, { n: 50, colors: ['rgba(255,181,71,A)', 'rgba(255,255,255,A)'] }); collectBooster(1); b.remove(); };
        rv.appendChild(b);
      }
      $('#next', rv).onclick = () => resolve(a);
    };
  });
}

function check(stage, c, idx) {
  return new Promise(resolve => {
    swap(stage, `<div class="panel" style="max-width:900px">
      <div class="kicker violet">KNOWLEDGE CHECK ${idx + 1} / ${M1.check.length}</div>
      <h2 class="h2 mt mb">${esc(c.q)}</h2>
      <div class="answers">${c.options.map((o, i) => `<button class="ans" data-i="${i}"><span class="key">${i + 1}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
      <div id="fb"></div></div>`);
    const t0 = performance.now();
    keyChoices(stage, '.ans');
    $$('.ans', stage).forEach(b => b.onclick = () => {
      const o = c.options[+b.dataset.i];
      $$('.ans', stage).forEach(x => { x.disabled = true; const oo = c.options[+x.dataset.i]; if (oo.ok) x.classList.add('ok'); else if (x !== b) x.classList.add('dimmed'); });
      if (!o.ok) b.classList.add('bad');
      Audio.sfx(o.ok ? 'correct' : 'wrong');
      interaction(`m1_check_${idx + 1}`, String.fromCharCode(97 + +b.dataset.i), o.ok, c.q, performance.now() - t0);
      if (o.ok) { addXP(100, 'Correct'); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 40 }); floatText(r.right - 80, r.top, '+100 XP'); }
      $('#fb', stage).innerHTML = `<div class="feedback ${o.ok ? 'ok' : 'bad'}">${o.ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> '}${esc(o.why)}${o.ok ? '' : ' The best answer is highlighted.'}</div>
        <div class="btn-row mt"><button class="btn" id="next">Next</button></div>`;
      $('#next', stage).onclick = () => resolve(o.ok);
    });
  });
}
