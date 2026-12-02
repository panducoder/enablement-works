// Reusable timed lightning round. Items: { q, options[], a } or { pain, a(productId) } with custom buttons.
import { addXP, interaction } from '../state.js';
import { Audio } from '../audio.js';
import { swap, $, $$, esc, sleep, timer, floatText, burst, shuffle, keyChoices } from '../ui.js';

export function lightningRound(stage, { title, seconds, items, prefix, buttons }) {
  return new Promise(resolve => {
    const list = shuffle(items);
    let i = 0, correct = 0, streak = 0, bestStreak = 0, answered = 0, done = false, t0 = performance.now();
    swap(stage, `<div class="panel lightning" style="position:relative">
      <div class="btn-row" style="justify-content:space-between"><div class="kicker amber">⚡ LIGHTNING ROUND · ${esc(title)}</div><div class="streak" id="streak"></div></div>
      <div class="timer mt"><div class="bar"><i style="width:100%"></i></div><div class="t">${seconds}s</div></div>
      <div id="q"></div>
      <div class="mono small muted mt" id="prog"></div></div>`);
    const tm = timer($('.timer', stage), seconds, () => finish());
    const qEl = $('#q', stage);

    function render() {
      const it = list[i];
      $('#prog', stage).textContent = `${i + 1} / ${list.length} · ${correct} CORRECT`;
      if (buttons) {
        qEl.innerHTML = `<div class="pain-card">${esc(it.pain)}</div><div class="prod-btns">${buttons.map(b => `<button class="prod-btn" data-v="${b.id}" style="--pc:${b.color}">${esc(b.label)}<small>${esc(b.sub || '')}</small></button>`).join('')}</div>`;
      } else {
        qEl.innerHTML = `<div class="lq">${esc(it.q)}</div><div class="lopts">${it.options.map((o, k) => `<button class="lopt" data-v="${k}">${esc(o)}</button>`).join('')}</div>`;
      }
      t0 = performance.now();
      keyChoices(stage, buttons ? '.prod-btn' : '.lopt');
      $$(buttons ? '.prod-btn' : '.lopt', qEl).forEach(b => b.onclick = () => answer(b));
    }
    async function answer(b) {
      if (done) return;
      const it = list[i];
      const v = buttons ? b.dataset.v : +b.dataset.v;
      const ok = v === it.a;
      answered++;
      $$('button', qEl).forEach(x => x.disabled = true);
      interaction(`${prefix}_${items.indexOf(it) + 1}`, buttons ? String(v) : String.fromCharCode(97 + v), ok, it.q || it.pain, performance.now() - t0);
      const r = b.getBoundingClientRect();
      if (ok) {
        correct++; streak++; bestStreak = Math.max(bestStreak, streak);
        const mult = Math.min(2, 1 + (streak - 1) * 0.25), xp = Math.round(40 * mult);
        addXP(xp, 'Lightning'); b.classList.add('ok'); Audio.sfx('correct');
        burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30 });
        floatText(r.left + r.width / 2 - 30, r.top - 6, `+${xp}${mult > 1 ? ' ×' + mult.toFixed(2).replace(/\.?0+$/, '') : ''}`);
        if (streak >= 3) tm.add(2);
      } else {
        streak = 0; b.classList.add('bad'); Audio.sfx('wrong');
        const right = $$('button', qEl).find(x => (buttons ? x.dataset.v : +x.dataset.v) === it.a); right && right.classList.add('ok');
      }
      $('#streak', stage).textContent = streak >= 2 ? `STREAK ×${streak}${streak >= 3 ? ' · +2s' : ''}` : '';
      await sleep(ok ? 380 : 900);
      if (done) return;
      i++;
      if (i >= list.length) finish(); else render();
    }
    function finish() {
      if (done) return; done = true;
      const left = tm.stop();
      Audio.sfx(correct / list.length >= 0.8 ? 'win' : 'select');
      qEl.innerHTML = `<div class="center mt2"><div class="kicker">${left > 0 ? 'ROUND COMPLETE' : 'TIME'}</div><div class="big-num mt">${correct}/${list.length}</div><p class="lead">${correct / list.length >= 0.8 ? 'Sharp. Those numbers are locked in.' : 'Review the briefing and replay the mission to improve your score.'}</p><button class="btn mt" id="lrdone">Continue</button></div>`;
      $('#lrdone', stage).onclick = () => resolve({ correct, total: list.length, answered, left, bestStreak });
    }
    render();
  });
}
