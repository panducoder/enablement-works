// Mission 4: Simulation Bay. Branching buyer conversations, an objection drill, and live AI role-play.
import { G } from '../app.js';
import { SIMS, OBJECTIONS, LIVE_ROLEPLAYS } from '../content.js';
import { S, addXP, award, collectBooster, boosterFound, interaction, save } from '../state.js';
import { Audio } from '../audio.js';
import { missionShell, introCard } from '../mission.js';
import { swap, $, $$, esc, sleep, burst, floatText, setBar, avatarSVG, waveform, timer, shuffle, typewriter, keyChoices } from '../ui.js';

const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffb547" stroke-width="1.6"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

export default async function m4() {
  const shell = await missionShell('m4', { intensity: 2 });
  const second = S.role === 'SE' ? SIMS.sam : SIMS.daniel;
  const total = 5;
  shell.setStep(0, total);
  Audio.say('m4_intro');
  swap(shell.stage, introCard({ kicker: 'BRIEFING', title: 'Real buyers. Real pressure.', lead: `Two live-fire conversations, then an objection drill. Every choice moves the buyer's interest up or down, and changes where the conversation goes. Your coach scores each answer.`,
    bullets: [`Sim 1: ${SIMS.maya.buyer.name}, ${SIMS.maya.buyer.title}`, `Sim 2: ${second.buyer.name}, ${second.buyer.title}`, 'Objection drill', 'Live AI role-play'], cta: 'Enter the bay' }));
  await new Promise(r => $('#begin', shell.stage).onclick = r);

  shell.setStep(1, total);
  const a = await runSim(shell.stage, SIMS.maya, 1);
  shell.setStep(2, total);
  const b = await runSim(shell.stage, second, 2);
  shell.setStep(3, total);
  Audio.say('m4_objections');
  const drill = await objectionDrill(shell.stage);
  shell.setStep(4, total);
  await livePanel(shell.stage);

  const simAvg = (a.score + b.score) / 2;
  S.skills.discovery = Math.round(simAvg);
  S.skills.objections = Math.round(drill.correct / drill.total * 100);
  save();
  if (a.best || b.best) award('convo');
  if (drill.correct >= 5) award('objection');
  const score = Math.round(simAvg * 0.7 + (drill.correct / drill.total * 100) * 0.3);
  G.go('complete', { id: 'm4', score, outro: 'm4_outro', rewards: [`${a.outcome.title}<b>${esc(SIMS.maya.buyer.name)}</b>`, `${b.outcome.title}<b>${esc(second.buyer.name)}</b>`, `${drill.correct}/${drill.total}<b>Objections handled</b>`] });
}

function runSim(stage, sim, n) {
  return new Promise(resolve => {
    const B = sim.buyer;
    swap(stage, `<div class="sim">
      <div class="panel buyer-card" style="position:relative">
        <button class="listen" id="listen" aria-label="Hidden signal booster" title="">${MIC}</button>
        <div class="kicker">SIMULATION ${n} / 2</div>
        <div class="avatar">${avatarSVG(B.initials, B.hue)}</div>
        <div class="h2">${esc(B.name)}</div><div class="muted small">${esc(B.title)}<br>${esc(B.org)}</div>
        <div class="wave" id="wave"></div>
        <div class="mood"><label><span>BUYER INTEREST</span><span id="moodv">50</span></label><div class="bar" id="mood"><i style="width:50%"></i></div></div>
        <div class="brief"><b>SETTING</b>${esc(sim.setting)}<b>YOUR GOAL</b>${esc(sim.goal)}</div>
      </div>
      <div class="panel"><div class="transcript" id="tx"></div><div id="choices"></div></div></div>`);
    if (boosterFound(4)) $('#listen', stage).remove();
    else $('#listen', stage).onclick = e => { burst(e.clientX, e.clientY, { n: 50, colors: ['rgba(255,181,71,A)', 'rgba(255,255,255,A)'] }); collectBooster(4); e.currentTarget.remove(); };
    const wave = waveform($('#wave', stage)), tx = $('#tx', stage), ch = $('#choices', stage);
    let mood = 50, pts = 0, steps = 0, node = sim.start;
    const setMood = d => { mood = Math.max(0, Math.min(100, mood + d)); setBar($('#mood', stage), mood); $('#moodv', stage).textContent = mood; };

    async function say(text) {
      const typing = document.createElement('div'); typing.className = 'msg buyer'; typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
      tx.appendChild(typing); tx.scrollTop = tx.scrollHeight;
      await sleep(700);
      typing.innerHTML = `<span class="who">${esc(B.name.toUpperCase())}</span><span class="tt"></span>`;
      wave.speak(true);
      await typewriter(typing.querySelector('.tt'), text, 14);
      wave.speak(false);
      tx.scrollTop = tx.scrollHeight;
    }
    async function step() {
      if (node === 'end') return end();
      const nd = sim.nodes[node];
      ch.innerHTML = '';
      await say(nd.say);
      const opts = shuffle(nd.choices);
      ch.innerHTML = `<div class="kicker mb">YOUR MOVE</div><div class="answers">${opts.map((c, i) => `<button class="ans" data-i="${i}"><span class="key">${i + 1}</span><span>${esc(c.t)}</span></button>`).join('')}</div>`;
      const t0 = performance.now();
      keyChoices(ch, '.ans');
      $$('.ans', ch).forEach(b => b.onclick = async () => {
        const c = opts[+b.dataset.i];
        $$('.ans', ch).forEach(x => x.disabled = true);
        steps++; pts += c.q;
        interaction(`m4_${sim.id}_${node}`, String.fromCharCode(97 + nd.choices.indexOf(c)), c.q === 2 ? true : c.q === 0 ? false : null, nd.say, performance.now() - t0);
        ch.innerHTML = '';
        const me = document.createElement('div'); me.className = 'msg me'; me.innerHTML = `<span class="who">${esc(S.callsign)}</span>${esc(c.t)}`; tx.appendChild(me);
        const cls = c.q === 2 ? 'ok' : c.q === 1 ? 'meh' : 'bad';
        Audio.sfx(c.q === 2 ? 'correct' : c.q === 1 ? 'meh' : 'wrong');
        const coach = document.createElement('div'); coach.className = 'coach ' + cls; coach.textContent = (c.q === 2 ? '▲ STRONG · ' : c.q === 1 ? '■ OK · ' : '▼ WEAK · ') + c.fb; tx.appendChild(coach);
        tx.scrollTop = tx.scrollHeight;
        setMood(c.mood);
        const xp = c.q * 30; if (xp) { addXP(xp, 'Sim'); const r = $('#mood', stage).getBoundingClientRect(); floatText(r.right - 40, r.top - 20, `+${xp}`); }
        await sleep(1300);
        node = c.next; step();
      });
    }
    function end() {
      const score = Math.round(pts / (steps * 2) * 100);
      const outcome = sim.outcomes.find(o => score >= o.min);
      Audio.sfx(outcome.best ? 'win' : score >= 50 ? 'select' : 'lose');
      if (outcome.best) burst(innerWidth / 2, innerHeight / 2, { n: 120, speed: 10 });
      ch.innerHTML = `<div class="feedback ${outcome.best ? 'ok' : score >= 50 ? 'meh' : 'bad'}" style="font-size:16px"><div class="kicker ${outcome.best ? 'mint' : 'amber'}">OUTCOME · ${score}%</div><div class="h2" style="margin:6px 0">${esc(outcome.title)}</div>${esc(outcome.text)}</div>
        <div class="btn-row mt"><button class="btn" id="next">${n === 1 ? 'Next simulation' : 'Objection drill'}</button><button class="btn ghost" id="again">Run it again</button></div>`;
      $('#next', ch).onclick = () => resolve({ score, outcome, best: !!outcome.best });
      $('#again', ch).onclick = () => runSim(stage, sim, n).then(resolve);
    }
    step();
  });
}

function objectionDrill(stage) {
  return new Promise(resolve => {
    const list = shuffle(OBJECTIONS);
    let i = 0, correct = 0;
    const next = () => {
      if (i >= list.length) return finish();
      const ob = list[i], opts = shuffle(ob.options);
      swap(stage, `<div class="panel lightning"><div class="btn-row" style="justify-content:space-between"><div class="kicker amber">⛨ OBJECTION DRILL · ${i + 1} / ${list.length}</div><div class="streak">${correct} HANDLED</div></div>
        <div class="timer mt"><div class="bar"><i style="width:100%"></i></div><div class="t">15s</div></div>
        <div class="lq">${esc(ob.o)}</div>
        <div class="answers">${opts.map((o, k) => `<button class="ans" data-i="${k}"><span class="key">${k + 1}</span><span>${esc(o.t)}</span></button>`).join('')}</div><div id="fb"></div></div>`);
      let answered = false;
      const tm = timer($('.timer', stage), 15, () => pick(null));
      keyChoices(stage, '.ans');
      $$('.ans', stage).forEach(b => b.onclick = () => pick(b));
      function pick(b) {
        if (answered) return; answered = true; tm.stop();
        const o = b ? opts[+b.dataset.i] : null, ok = !!(o && o.ok);
        $$('.ans', stage).forEach(x => { x.disabled = true; if (opts[+x.dataset.i].ok) x.classList.add('ok'); else if (x !== b) x.classList.add('dimmed'); });
        if (b && !ok) b.classList.add('bad');
        Audio.sfx(ok ? 'correct' : 'wrong');
        interaction(`m4_objection_${OBJECTIONS.indexOf(ob) + 1}`, b ? String.fromCharCode(97 + ob.options.indexOf(o)) : 'timeout', ok, ob.o);
        if (ok) { correct++; addXP(40, 'Objection'); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30 }); }
        $('#fb', stage).innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">${ok ? '<b>Handled.</b> You stayed curious and moved it to value.' : b ? '<b>Missed.</b> Great objection handling asks a question or reframes to value, never argues or caves.' : '<b>Time.</b> Hesitation reads as weakness. Trust the value reframe.'}</div><div class="btn-row mt"><button class="btn" id="nx">Next</button></div>`;
        $('#nx', stage).onclick = () => { i++; next(); };
      }
    };
    const finish = () => resolve({ correct, total: list.length });
    next();
  });
}

function livePanel(stage) {
  return new Promise(resolve => {
    Audio.say('m4_live');
    swap(stage, `<div class="panel"><div class="kicker violet">◎ LIVE AI ROLE-PLAY · OPTIONAL BONUS</div>
      <h2 class="h1 mt">Now practise out loud.</h2>
      <p class="lead">These AI buyers talk back, push back, and score you. Each opens in a new tab in Second Nature (sign in with your company account). Come back here when you're done.</p>
      <div class="live-grid mt">${LIVE_ROLEPLAYS.map(l => `<div class="live-card"><div class="kicker violet">AI BUYER · ${esc(l.persona.toUpperCase())}</div><div class="t">${esc(l.title)}</div>
        ${l.url ? `<button class="btn ghost mt" data-u="${esc(l.url)}" data-id="${l.id}" style="width:100%">Launch role-play ↗</button>` : `<button class="btn ghost mt" disabled style="width:100%">Coming soon</button>`}</div>`).join('')}</div>
      <div class="btn-row mt2"><button class="btn amber" id="did" ${S.liveDone ? 'disabled' : ''}>${S.liveDone ? '✓ Live role-play logged' : 'I completed a live role-play (+150 XP)'}</button><span class="grow"></span><button class="btn" id="cont">Finish mission</button></div>
      <p class="small muted mt">Tip: the CFO role-play is the perfect warm-up for the final mission.</p></div>`);
    $$('[data-u]', stage).forEach(b => b.onclick = () => {
      window.open(b.dataset.u, '_blank', 'noopener');
      S.live++; save(); award('live'); interaction(`m4_live_${b.dataset.id}`, 'launched', null, 'Live AI role-play launched');
    });
    $('#did', stage).onclick = e => { if (S.liveDone) return; S.liveDone = 1; addXP(150, 'Live role-play'); award('live'); e.currentTarget.disabled = true; e.currentTarget.textContent = '✓ Live role-play logged'; Audio.sfx('badge'); save(); };
    $('#cont', stage).onclick = () => resolve();
  });
}
