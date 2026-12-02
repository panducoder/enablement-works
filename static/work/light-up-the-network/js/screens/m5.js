// Mission 5: The Metro Deal. Boss battle against a three-person buying committee.
import { G } from '../app.js';
import { BOSS, PRODUCTS } from '../content.js';
import { S, addXP, award, interaction } from '../state.js';
import { Audio } from '../audio.js';
import { missionShell } from '../mission.js';
import { swap, $, $$, esc, sleep, burst, setBar, avatarSVG, shuffle, typewriter, dmgText, flash, shake, confetti, keyChoices } from '../ui.js';

const HEART = '<svg class="h" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.2 3.4 5 6.7 5c2 0 3.5 1.1 4.3 2.4h2C13.8 6.1 15.3 5 17.3 5 20.6 5 23 8.2 21.5 11.8 19.5 16.4 12 21 12 21z" fill="#ff4d6d" style="filter:drop-shadow(0 0 6px #ff4d6d)"/></svg>';
const REACT = {
  great: ['That is a real answer.', 'Okay. Now we are talking.', 'Good. That is what I needed to hear.', 'I can take that to the board.'],
  ok: ['Hm. Partly.', 'Not convinced yet.', 'That is a start.'],
  bad: ['That is not what I asked.', 'Every vendor says that.', 'You are losing me.', 'Really?'],
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const CONVINCED = 40;

export default async function m5() {
  const shell = await missionShell('m5', { intensity: 3, layout: 'boss' });
  shell.setStep(0, 2);
  Audio.sfx('alarm');
  Audio.say('m5_intro');
  swap(shell.stage, `<div class="panel incoming">
    <div class="warn">▲ INCOMING DEAL ▲</div>
    <h2 class="display mt glitch on" data-text="OPERATION ${BOSS.codename}">OPERATION ${BOSS.codename}</h2>
    <p class="lead mt">${esc(BOSS.deal)}. Value: <b style="color:var(--amber)">$${BOSS.value}M</b>. The buying committee is in the room.</p>
    <div class="boss-top mt2" style="max-width:820px;margin-left:auto;margin-right:auto">${BOSS.stakeholders.map(s => `<div class="stake"><div style="width:70px;height:70px;margin:0 auto 6px">${avatarSVG(s.initials, s.hue)}</div><div class="nm">${esc(s.name)}</div><div class="tt">${esc(s.title)}</div></div>`).join('')}</div>
    <p class="mt" style="max-width:640px;margin-left:auto;margin-right:auto">Convince all three. Bring their <b>deal resistance</b> below ${CONVINCED}%. The right <span style="color:var(--amber)">evidence card</span> hits hardest, but the wrong evidence for the wrong buyer falls flat. Weak answers cost you <span style="color:var(--red)">credibility</span>: lose all ${BOSS.credibility} and the deal is gone.</p>
    <div class="btn-row mt2" style="justify-content:center"><button class="btn amber big" id="begin">Enter the room</button></div></div>`);
  setTimeout(() => $('.glitch', shell.stage)?.classList.remove('on'), 2400);
  await new Promise(r => $('#begin', shell.stage).onclick = r);
  shell.setStep(1, 2);

  const st = BOSS.stakeholders.map(s => ({ ...s, cur: s.hp, state: '' }));
  let cred = BOSS.credibility, dealt = 0, maxDmg = 0, lost = false;
  BOSS.stakeholders.forEach(s => s.rounds.forEach(r => maxDmg += Math.max(...r.options.map(o => o.dmg))));

  swap(shell.stage, `<div class="boss-top" id="top">${st.map((s, i) => `<div class="stake" id="sk${i}"><div class="btn-row" style="justify-content:space-between"><div><div class="nm">${esc(s.name)}</div><div class="tt">${esc(s.title)}</div></div><div class="mono small" id="hp${i}">100%</div></div><div class="bar"><i style="width:100%"></i></div></div>`).join('')}</div>
    <div class="panel" id="arena"><div class="boss-stage"><div class="center"><div class="avatar" id="av"></div><div class="h2" id="who"></div><div class="tt mono muted small" id="role"></div></div>
      <div><div class="btn-row" style="justify-content:space-between"><div class="kicker amber" id="rnd"></div><div class="cred" id="cred"></div></div><div class="boss-say mt" id="say"></div><div id="react" class="mono small mt" style="min-height:20px"></div></div></div>
      <div class="cards" id="cards"></div></div>`);
  const renderCred = () => { $('#cred', shell.stage).innerHTML = 'CREDIBILITY ' + Array.from({ length: BOSS.credibility }, (_, i) => HEART.replace('class="h"', `class="h ${i >= cred ? 'lost' : ''}"`)).join(''); };
  renderCred();

  outer: for (let si = 0; si < st.length; si++) {
    const s = st[si];
    if (si === 1) Audio.say('m5_cfo'); if (si === 2) Audio.say('m5_proc');
    $$('.stake', shell.stage).forEach((el, k) => el.classList.toggle('cur', k === si));
    $('#av', shell.stage).innerHTML = avatarSVG(s.initials, s.hue);
    $('#who', shell.stage).textContent = s.name; $('#role', shell.stage).textContent = s.title.toUpperCase();
    for (let ri = 0; ri < s.rounds.length; ri++) {
      const rd = s.rounds[ri];
      $('#rnd', shell.stage).textContent = `${s.title.toUpperCase()} · QUESTION ${ri + 1} / ${s.rounds.length}`;
      $('#react', shell.stage).textContent = '';
      $('#cards', shell.stage).innerHTML = '';
      await typewriter($('#say', shell.stage), `"${rd.say}"`, 16);
      const opts = shuffle(rd.options);
      $('#cards', shell.stage).innerHTML = opts.map((o, k) => `<button class="pcard ${o.card ? 'evidence' : ''}" data-k="${k}">${esc(o.t.replace(/^PLAY CARD: /, ''))}</button>`).join('');
      keyChoices($('#cards', shell.stage), '.pcard');
      const t0 = performance.now();
      const choice = await new Promise(res => $$('.pcard', shell.stage).forEach(b => b.onclick = () => res(b)));
      const o = opts[+choice.dataset.k];
      $$('.pcard', shell.stage).forEach(b => { b.disabled = true; if (b !== choice) b.style.opacity = .3; });
      interaction(`m5_${s.id}_${ri + 1}`, String.fromCharCode(97 + rd.options.indexOf(o)), o.dmg >= 35 ? true : o.dmg <= 0 ? false : null, rd.say, performance.now() - t0);
      const card = $(`#sk${si}`, shell.stage).getBoundingClientRect();
      if (o.dmg > 0) {
        s.cur = Math.max(0, s.cur - o.dmg); dealt += o.dmg;
        Audio.sfx(o.dmg >= 40 ? 'crit' : 'hit'); shake();
        dmgText(card.left + card.width / 2, card.top + card.height, `-${o.dmg}${o.dmg >= 40 ? '!' : ''}`, o.dmg >= 35 ? '#4dffb0' : '#ffb547');
        burst(card.left + card.width / 2, card.top + card.height / 2, { n: o.dmg >= 40 ? 80 : 40 });
        addXP(o.dmg * 2, 'Boss hit');
        $('#react', shell.stage).innerHTML = `<span style="color:${o.dmg >= 35 ? 'var(--mint)' : 'var(--amber)'}">${esc(s.name.split(' ')[0].toUpperCase())}: ${esc(pick(o.dmg >= 35 ? REACT.great : REACT.ok))}</span>`;
      } else {
        s.cur = Math.min(100, s.cur - o.dmg); cred--;
        Audio.sfx('heart'); flash('red'); shake();
        dmgText(innerWidth / 2, innerHeight / 3, '-1 CREDIBILITY', '#ff4d6d');
        renderCred();
        $('#react', shell.stage).innerHTML = `<span style="color:var(--red)">${esc(s.name.split(' ')[0].toUpperCase())}: ${esc(pick(REACT.bad))}</span>`;
      }
      setBar($(`#sk${si} .bar`, shell.stage), s.cur); $(`#hp${si}`, shell.stage).textContent = s.cur + '%';
      await sleep(1700);
      if (cred <= 0) { lost = true; break outer; }
    }
    const won = s.cur <= CONVINCED;
    s.state = won ? 'won' : 'lost';
    const el = $(`#sk${si}`, shell.stage); el.classList.remove('cur'); el.classList.add(won ? 'won' : 'lost');
    $(`#hp${si}`, shell.stage).textContent = won ? 'CONVINCED' : 'UNCONVINCED';
    Audio.sfx(won ? 'correct' : 'wrong');
    if (won) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 90, colors: ['rgba(77,255,176,A)', 'rgba(255,255,255,A)'] }); }
    await sleep(900);
  }

  const win = !lost && st.every(s => s.state === 'won');
  let score = Math.round(dealt / maxDmg * 100);
  if (!win) score = Math.min(score, 55);
  if (win) { award('closer'); if (cred === BOSS.credibility) award('flawless'); addXP(300, 'Deal won'); }
  await outcome(shell.stage, win, score, cred);
  G.go('complete', { id: 'm5', score, title: win ? 'Deal signed: Operation ' + BOSS.codename : 'Operation ' + BOSS.codename + ': deal lost', next: win ? 'final' : 'hub',
    outro: null, rewards: win ? [`$${BOSS.value}M<b>Deal signed</b>`, `${cred}/${BOSS.credibility}<b>Credibility kept</b>`] : [`${score}%<b>Capped. Win to score higher</b>`] });
}

function outcome(stage, win, score, cred) {
  return new Promise(async resolve => {
    Audio.setIntensity(win ? 1 : 0);
    if (win) { Audio.sfx('win'); flash('white'); confetti(); G.globe?.surge(3); Audio.say('m5_win'); }
    else { Audio.sfx('lose'); Audio.say('m5_lose'); }
    swap(stage, `<div class="panel incoming">
      <div class="kicker ${win ? 'mint' : ''}" style="${win ? '' : 'color:var(--red)'}">${win ? 'CONTRACT EXECUTED' : 'DEAL LOST'}</div>
      <h2 class="display mt">${win ? 'DEAL SIGNED' : 'NOT THIS TIME'}</h2>
      <p class="lead mt">${win ? `$${BOSS.value}M, five years. CTO, CFO and procurement all said yes. ${cred === BOSS.credibility ? 'Flawless.' : ''}` : 'The committee went with the other vendor. Review your evidence: the five-year cost story, the cost of waiting, and phased risk. Then run it again.'}</p>
      <div class="btn-row mt2" style="justify-content:center"><button class="btn ${win ? 'amber big' : ''}" id="go">${win ? 'Claim the win' : 'Debrief'}</button>${win ? '' : '<button class="btn ghost" id="retry">Retry the deal now</button>'}</div></div>`);
    $('#go', stage).onclick = () => resolve();
    $('#retry', stage)?.addEventListener('click', () => G.go('m5'));
  });
}
