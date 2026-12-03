// The six "Try it" interactions. Each toy(el, ctx) renders into el and calls ctx.done() once the learner has found the insight.
import { SORT_CARDS, SCENARIOS, ACTIVITIES, MOSCA } from './content.js?v=4';

const $ = (sel, root) => root.querySelector(sel);
const pick = (o, lv) => (o && typeof o === 'object' && 'plain' in o ? o[lv] : o);
const fmtPow = (e) => `2<sup>${Math.round(e)}</sup>`;
const digits = (e) => Math.max(1, Math.round(e * 0.30103));

/* ---------------- 1. Fact / Claim / Rumour sorter ---------------- */
export function sorter(el, { lv, done, sfx }) {
  let i = 0, score = 0; const res = [];
  const draw = (fb) => {
    const c = SORT_CARDS[i];
    el.innerHTML = `<div class="toy">
      <div class="row" style="justify-content:space-between"><span class="k">Statement ${Math.min(i + 1, 8)} of 8</span><div class="tally">${SORT_CARDS.map((_, j) => `<i class="${res[j] === true ? 'ok' : res[j] === false ? 'no' : ''}"></i>`).join('')}</div></div>
      ${i < 8 ? `<div class="sort-card"><div class="q">${c.t}</div>${c.src ? `<div class="src">${c.src}</div>` : ''}</div>
      ${fb ? `<div class="sort-fb">${fb}</div><button class="btn" id="sNext">${i < 7 ? 'Next statement' : 'See my score'}</button>`
        : `<div class="sort-btns" role="group" aria-label="Classify"><button data-a="fact">Fact</button><button data-a="claim">Claim</button><button data-a="rumour">Rumour</button></div>`}`
      : `<div class="card tint"><span class="k">Your score</span><div class="big-n">${score} / 8</div><p style="margin:0">${score >= 6 ? 'Sharp eye.' : 'Tricky, right?'} ${pick({ plain: 'The calm, official lines were the facts. The scariest lines had the weakest sources.', pro: 'The primary sources were calm. The most viral lines had the weakest evidence.', tech: 'Evidential strength ran opposite to reach: primary sources were measured, amplified claims were not.' }, lv)}</p></div>`}
    </div>`;
    el.querySelectorAll('.sort-btns button').forEach(b => b.onclick = () => {
      const ok = b.dataset.a === c.a; res[i] = ok; if (ok) score++; sfx(ok ? 'right' : 'wrong');
      const label = { fact: 'Fact', claim: 'Claim', rumour: 'Rumour' }[c.a];
      draw(`<b style="color:var(--${ok ? 'good' : 'bad'})">${ok ? 'Right' : 'Not quite'}: it's a ${label}.</b> ${c.why}`);
    });
    const n = $('#sNext', el); if (n) n.onclick = () => { i++; draw(); if (i >= 8) done(); };
  };
  draw();
}

/* ---------------- 2. Padlock exchange ---------------- */
export function padlock(el, { lv, done, sfx }) {
  const T = {
    plain: { pad: 'open padlock', box: 'locked box', key: 'key', steps: ['Ana posts an open padlock', 'Ben locks his note in a box', 'Ben sends the box back', 'Eve tries to open it', 'Ana opens it with her key'],
      log: ['Anyone can see the open padlock. That\'s fine: it only locks.', 'Ben snaps Ana\'s padlock shut. Now even Ben can\'t open it.', 'Eve, who watches everything, makes a copy of the box.', 'Eve has the box and the padlock, but no key. Stuck.', 'Only Ana kept the key. The secret arrives safely.'] },
    pro: { pad: 'public key', box: 'encrypted', key: 'private key', steps: ['Ana publishes her public key', 'Ben encrypts with it', 'Ben sends the ciphertext', 'Eve tries to decrypt', 'Ana decrypts with her private key'],
      log: ['The public key is safe to share. It can only lock.', 'Ben encrypts a fresh shared secret with Ana\'s public key.', 'Eve records the ciphertext as it crosses the network.', 'Without the private key, Eve would have to break the maths.', 'Ana\'s private key unlocks it. Both now share a secret key.'] },
    tech: { pad: 'pk', box: 'ct', key: 'sk', steps: ['Ana sends pk (e.g. X25519 share)', 'Ben encapsulates: ct, ss ← Encaps(pk)', 'ct crosses the wire', 'Passive attacker stores ct', 'Ana: ss ← Decaps(sk, ct)'],
      log: ['pk is public by design. Security needs sk to be infeasible to derive from pk.', 'KEM view: Ben derives shared secret ss and ciphertext ct.', 'A passive adversary records the full transcript.', 'Recorded ct + pk are worthless unless the underlying problem (ECDH/ML-KEM) falls, today or later.', 'Both hold ss → HKDF → AEAD keys. Harvest-now targets exactly this step.'] },
  }[lv];
  let step = 0;
  el.innerHTML = `<div class="toy">
    <div class="pad-stage"><svg viewBox="0 0 320 190" aria-label="Ana, Ben and Eve exchanging a padlock">
      <path d="M70 120 H250" stroke="#14213D" stroke-width="2" stroke-dasharray="5 6"/>
      <g><rect x="18" y="92" width="52" height="64" rx="10" fill="#fff" stroke="#14213D" stroke-width="2.5"/><text x="44" y="172" text-anchor="middle" font-family="DM Mono" font-size="11" fill="#14213D">ANA</text></g>
      <g><rect x="250" y="92" width="52" height="64" rx="10" fill="#fff" stroke="#14213D" stroke-width="2.5"/><text x="276" y="172" text-anchor="middle" font-family="DM Mono" font-size="11" fill="#14213D">BEN</text></g>
      <g id="eve"><circle cx="160" cy="30" r="16" fill="#F0522F" stroke="#14213D" stroke-width="2.5"/><circle cx="160" cy="30" r="5" fill="#14213D"/><text x="186" y="34" font-family="DM Mono" font-size="11" fill="#14213D">EVE</text></g>
      <g id="evecopy" opacity="0"><rect x="122" y="52" width="24" height="18" rx="4" fill="#8C7BFF" stroke="#14213D" stroke-width="2"/></g>
      <g id="akey"><circle cx="36" cy="80" r="6" fill="#FFC93C" stroke="#14213D" stroke-width="2"/><path d="M42 80h14v5M51 80v4" stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round"/></g>
      <g id="pad" style="transition:transform .9s cubic-bezier(.65,0,.35,1)"><path id="shk" d="M36 112v-8a8 8 0 0 1 16 0v8" fill="none" stroke="#14213D" stroke-width="3" style="transition:transform .4s cubic-bezier(.34,1.56,.64,1);transform:translateY(-6px)"/><rect x="32" y="110" width="24" height="20" rx="4" fill="#FFC93C" stroke="#14213D" stroke-width="2.5"/></g>
      <g id="box" opacity="0" style="transition:transform .9s cubic-bezier(.65,0,.35,1),opacity .3s"><rect x="256" y="104" width="40" height="32" rx="5" fill="#8C7BFF" stroke="#14213D" stroke-width="2.5"/><text id="boxmsg" x="276" y="125" text-anchor="middle" font-family="DM Sans" font-weight="700" font-size="10" fill="#fff" opacity="0">Meet 7pm</text></g>
    </svg></div>
    <div class="pad-log" id="plog" aria-live="polite">${pick({ plain: 'Ana wants Ben to send her a secret. Eve sees everything that travels between them.', pro: 'Ana and Ben have never met. Every message between them is visible to Eve.', tech: 'Passive adversary model: Eve reads and stores every packet but can\'t modify them.' }, lv)}</div>
    <button class="btn" id="pnext">${T.steps[0]}</button>
  </div>`;
  const pad = $('#pad', el), shk = $('#shk', el), box = $('#box', el), copy = $('#evecopy', el), eve = $('#eve', el), msg = $('#boxmsg', el), log = $('#plog', el), btn = $('#pnext', el);
  btn.onclick = () => {
    const s = step;
    if (s === 0) { pad.style.transform = 'translate(228px,0)'; }
    if (s === 1) { shk.style.transform = 'none'; setTimeout(() => { pad.style.opacity = '0'; box.style.opacity = '1'; }, 350); }
    if (s === 2) { box.style.transform = 'translate(-226px,0)'; setTimeout(() => { copy.style.transition = 'opacity .4s'; copy.setAttribute('opacity', '1'); }, 500); }
    if (s === 3) { eve.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 400 }); sfx('wrong'); }
    if (s === 4) { msg.style.transition = 'opacity .4s'; msg.setAttribute('opacity', '1'); box.querySelector('rect').setAttribute('fill', '#1FA987'); sfx('right'); }
    log.textContent = T.log[s];
    step++;
    if (step < 5) btn.textContent = T.steps[step];
    else { btn.textContent = 'Replay'; btn.className = 'ghost'; btn.onclick = () => padlock(el, { lv, done, sfx }); done(); }
  };
}

/* ---------------- 3. Multiply, then undo ---------------- */
export function factor(el, { lv, done, sfx }) {
  const P = { plain: [7, 13], pro: [61, 53], tech: [101, 103] }[lv];
  const N = P[0] * P[1], target = Math.min(...P);
  const note = { plain: 'Easy to multiply, slow to undo. Real locks use numbers more than 600 digits long, and no computer on Earth can undo them this way.',
    pro: 'Multiplying took one step. Undoing it took one try per candidate. For a 2048-bit RSA number, this method would take longer than the age of the universe.',
    tech: 'Trial division is O(√N). GNFS is sub-exponential, L[1/3]. Pollard rho on 256-bit ECC is about 2<sup>128</sup>. The open question is whether a new method breaks that floor for curves.' }[lv];
  let st = 0, d = 1, tries = 0, found = false;
  const draw = () => {
    const pct = found ? 100 : Math.round((d - 1) / (target - 1) * 100);
    el.innerHTML = `<div class="toy">
      <span class="k">Step 1 · one way</span><div class="big-n">${P[0]} × ${P[1]}${st ? ` = ${N}` : ''}</div>
      ${st ? `<p class="small" style="margin:0">Done in one step.</p>` : `<button class="btn" id="fm">Multiply</button>`}
      ${st ? `<span class="k" style="margin-top:4px">Step 2 · the other way</span>
        <p style="margin:0">${pick({ plain: 'Now find the two numbers that make', pro: 'Now recover the two primes behind', tech: 'Factor by trial division:' }, lv)} <b class="readout">${N}</b></p>
        <div class="row readout" style="justify-content:space-between"><span>${tries ? `${N} ÷ ${d} ${found ? '= ' + (N / d) : 'leaves ' + (N % d)}` : 'Start dividing from 2'}</span><span>tries: ${tries}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        ${found ? `<p class="verdict good" style="margin:0">Found it: ${d} × ${N / d}, after ${tries} tries.</p><div class="card tint"><span class="k">What you just found</span><p style="margin:0">${note}</p></div><button class="ghost" id="fr">Reset</button>`
          : `<div class="row"><button class="ghost" id="f1" style="flex:1">Try next</button><button class="ghost" id="f10" style="flex:1">Try 10</button></div>`}` : ''}
    </div>`;
    const m = $('#fm', el); if (m) m.onclick = () => { st = 1; sfx('tick'); draw(); };
    const step = k => { for (let j = 0; j < k && !found; j++) { d++; tries++; if (N % d === 0) found = true; } sfx(found ? 'right' : 'tick'); draw(); if (found) done(); };
    const a = $('#f1', el); if (a) a.onclick = () => step(1);
    const b = $('#f10', el); if (b) b.onclick = () => step(10);
    const r = $('#fr', el); if (r) r.onclick = () => { st = 0; d = 1; tries = 0; found = false; draw(); };
  };
  draw();
}

/* ---------------- 4. Galactic vs practical ---------------- */
export function galactic(el, { lv, done, sfx }) {
  const M = {
    classic: { n: pick({ plain: 'Usual method', pro: 'Best known method', tech: 'Pollard rho (generic)' }, lv), f: b => b / 2, col: '#14213D', tex: 'cost ≈ 2^(b/2)' },
    galactic: { n: pick({ plain: '"Faster on paper"', pro: 'Galactic shortcut', tech: 'Galactic (better exponent, huge constant)' }, lv), f: b => b / 4 + 600, col: '#8C7BFF', tex: 'cost ≈ 2^(b/4 + 600), illustrative' },
    practical: { n: pick({ plain: 'Real shortcut', pro: 'Practical shortcut', tech: 'Hypothetical practical attack' }, lv), f: b => b / 3, col: '#F0522F', tex: 'cost ≈ 2^(b/3), hypothetical' },
  };
  let m = 'galactic', b = 256, moves = 0;
  const W = 320, H = 210, pl = 46, pr = 10, pt = 12, pb = 28, xmin = 64, xmax = 3000, ymax = 1300, FEAS = 90;
  const X = v => pl + (v - xmin) / (xmax - xmin) * (W - pl - pr), Y = v => pt + (1 - Math.min(v, ymax) / ymax) * (H - pt - pb);
  const path = f => { let d = ''; for (let v = xmin; v <= xmax; v += 16) { const y = f(v); d += (d ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(y).toFixed(1); } return d; };
  el.innerHTML = `<div class="toy">
    <div class="seg" role="group" aria-label="Method">${Object.entries(M).map(([k, o]) => `<button data-m="${k}" aria-pressed="${k === m}">${o.n}</button>`).join('')}</div>
    <div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Attack cost against lock size">
      <rect x="${pl}" y="${Y(FEAS)}" width="${W - pl - pr}" height="${Y(0) - Y(FEAS)}" fill="#D9F5EC"/>
      <text x="${pl + 26}" y="${Y(FEAS) - 4}" style="fill:#1FA987">${pick({ plain: 'DOABLE ZONE', pro: 'DOABLE FOR A RICH ATTACKER', tech: 'FEASIBLE ≲ 2^90' }, lv)}</text>
      ${[0, 400, 800, 1200].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#D5DFEB"/><text x="${pl - 4}" y="${Y(v) + 3}" text-anchor="end">${lv === 'plain' ? (v ? Math.round(v * .301) + 'd' : '0') : '2^' + v}</text>`).join('')}
      ${[256, 1000, 2000, 3000].map(v => `<text x="${X(v)}" y="${H - 12}" text-anchor="middle">${v}</text>`).join('')}
      <text x="${W - pr}" y="${H - 1}" text-anchor="end">${pick({ plain: 'LOCK SIZE →', pro: 'KEY SIZE (BITS) →', tech: 'GROUP SIZE b (BITS) →' }, lv)}</text>
      <line x1="${X(256)}" x2="${X(256)}" y1="${pt}" y2="${Y(0)}" stroke="#14213D" stroke-dasharray="2 3"/>
      ${Object.entries(M).map(([k, o]) => `<path data-p="${k}" d="${path(o.f)}" fill="none" stroke="${o.col}" stroke-width="2.5"/>`).join('')}
      <circle cx="${X(2400)}" cy="${Y(1200)}" r="5" fill="#fff" stroke="#8C7BFF" stroke-width="2.5"/><text x="${X(2400) - 8}" y="${Y(1200) - 9}" text-anchor="end" style="fill:#8C7BFF">${pick({ plain: "'FASTER' ONLY FROM HERE", pro: "CROSSOVER ≈ 2400", tech: "CROSSOVER b≈2400" }, lv)}</text>
      <circle id="gx" r="6" fill="#FFC93C" stroke="#14213D" stroke-width="2"/>
    </svg></div>
    <div class="lbl"><span>${pick({ plain: 'Lock size', pro: 'Key size', tech: 'b (bits)' }, lv)}</span><b id="gb"></b></div>
    <input type="range" id="gs" min="64" max="3000" step="8" value="256" aria-label="Lock size">
    <div class="row"><button class="ghost" data-b="256">${pick({ plain: 'Today\'s lock', pro: '256-bit (today)', tech: 'b = 256' }, lv)}</button><button class="ghost" data-b="384">${pick({ plain: 'Bigger lock', pro: '384-bit (P-384)', tech: 'b = 384' }, lv)}</button><button class="ghost" data-b="2400">${pick({ plain: 'Giant lock', pro: '2400-bit', tech: 'b = 2400' }, lv)}</button></div>
    <div class="card tint"><span class="k" id="gk"></span><div class="readout" id="gops"></div><p class="verdict" id="gv" style="margin:0"></p></div>
  </div>`;
  const svg = $('svg', el), dot = $('#gx', el);
  const upd = () => {
    const o = M[m], e = o.f(b), c = M.classic.f(b);
    svg.querySelectorAll('[data-p]').forEach(p => { p.style.opacity = p.dataset.p === m || p.dataset.p === 'classic' ? 1 : .2; p.style.strokeWidth = p.dataset.p === m ? 3.5 : 2; });
    dot.setAttribute('cx', X(b)); dot.setAttribute('cy', Y(e));
    $('#gb', el).textContent = b + (lv === 'plain' ? '' : ' bits');
    $('#gk', el).textContent = o.n + (lv === 'tech' ? ' · ' + o.tex : '');
    $('#gops', el).innerHTML = lv === 'plain' ? `About ${digits(e) > 3 ? 'a ' + digits(e) + '-digit number of' : Math.round(2 ** e)} steps` : `≈ ${fmtPow(e)} operations${m !== 'classic' ? ` · usual method ${fmtPow(c)}` : ''}`;
    const v = $('#gv', el);
    if (e <= FEAS) { v.className = 'verdict bad'; v.textContent = pick({ plain: 'Doable for a big, rich attacker. This is the worrying kind.', pro: 'Within reach of a well-funded attacker. That\'s a real break.', tech: 'Inside the feasibility band: a concrete break for well-resourced adversaries.' }, lv); }
    else if (m === 'galactic' && e > c) { v.className = 'verdict good'; v.textContent = pick({ plain: 'Slower than the usual method at this size. "Faster on paper" only wins for giant locks.', pro: 'Worse than the existing method at this size. It only wins above about 2,400 bits: galactic.', tech: 'Above the classic curve: crossover at b ≈ 2400, far beyond deployed sizes. Galactic.' }, lv); }
    else { v.className = 'verdict good'; v.textContent = pick({ plain: 'Far out of reach. Safe.', pro: 'Out of reach for anyone, for now.', tech: 'Outside the feasibility band.' }, lv); }
  };
  const touch = () => { moves++; if (moves === 2) done(); };
  el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { m = x.dataset.m; el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', y === x)); sfx('tick'); upd(); touch(); });
  $('#gs', el).oninput = e => { b = +e.target.value; upd(); touch(); };
  el.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { b = +x.dataset.b; $('#gs', el).value = b; sfx('tick'); upd(); touch(); });
  upd();
}

/* ---------------- 5. Scenario dial ---------------- */
export function scenario(el, { lv, done, sfx }) {
  const seen = new Set(); let k = 'A';
  const LVL = { plain: ['Fine', 'Keep an eye on it', 'Needs upgrading soon', 'At risk'], pro: ['Unaffected', 'Watch', 'Upgrade soon', 'At risk'], tech: ['No impact', 'Monitor', 'Migrate', 'Exposed'] }[lv];
  const draw = () => {
    const s = SCENARIOS.find(x => x.k === k);
    el.innerHTML = `<div class="toy">
      <div class="dial-row" role="group" aria-label="Scenario">${SCENARIOS.map(x => `<button data-k="${x.k}" aria-pressed="${x.k === k}">${x.k}<small>${x.best ? 'likeliest' : x.lik.split(' ')[0]}</small></button>`).join('')}</div>
      <div class="card tint"><div class="row" style="justify-content:space-between"><b style="font-family:var(--display);font-size:19px;line-height:1.15;letter-spacing:-.015em;flex:1;min-width:0">${pick(s.name, lv)}</b></div>
        <div class="row"><span class="small">Likelihood: <b>${s.lik}</b></span><div class="lik">${[1, 2, 3, 4].map(n => `<i class="${n <= s.likN ? 'on' : ''}"></i>`).join('')}</div></div>
        <p style="margin:0">${pick(s.what, lv)}</p>
        ${lv !== 'plain' ? `<div class="ev"><div><b style="color:var(--good)">For</b><span>${s.forE}</span></div><div><b style="color:var(--bad)">Against</b><span>${s.against}</span></div></div>` : ''}</div>
      <span class="k">${pick({ plain: 'What it would touch in your day', pro: 'Impact on everyday systems', tech: 'Impact by system' }, lv)}</span>
      <div class="acts">${ACTIVITIES.map(a => `<div class="act l${s.hit[a.id]}"><b>${pick(a.name, lv)}</b><span class="lv">${LVL[s.hit[a.id]]}</span><span>${pick(a.note, lv)}</span></div>`).join('')}</div>
      <p class="small" style="margin:0">${pick({ plain: 'Likelihoods are our judgement from public evidence, not official figures.', pro: 'Likelihoods are an editorial judgement from the public record as of Dec 3, 2026.', tech: 'Likelihoods: editorial judgement; impact map reflects common deployments, not every service.' }, lv)}</p>
    </div>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = b.dataset.k; seen.add(k); sfx('tick'); draw(); if (seen.size === 3) done(); });
  };
  draw();
}

/* ---------------- 6. Mosca: record now, read later ---------------- */
export function mosca(el, { lv, done, sfx }) {
  let x = 12, y = 8, z = 12, moved = false;
  const Z = [['A', 12], ['B', 2], ['E', 7]];
  const T = { plain: ['How long it must stay secret', 'How long switching takes', 'Years until the lock breaks'], pro: ['Shelf life (x)', 'Time to switch (y)', 'Lock lasts (z)'], tech: ['x · shelf life', 'y · migration time', 'z · time to break'] }[lv];
  const MAX = 45, pc = v => (v / MAX * 100).toFixed(2) + '%';
  el.innerHTML = `<div class="toy">
    <span class="k">${pick({ plain: 'Pick a kind of secret', pro: 'Presets', tech: 'Presets (x, y)' }, lv)}</span>
    <div class="presets">${MOSCA.map((p, i) => `<button data-p="${i}">${pick(p.n, lv)}</button>`).join('')}</div>
    <div class="mosca-bars"><div class="zline" id="zl"></div>
      <div class="mb"><i id="by" style="background:#FFC93C"></i><span>${pick({ plain: 'Switching', pro: 'Switching (y)', tech: 'y' }, lv)}</span></div>
      <div class="mb"><i id="bx" style="background:#8C7BFF"></i><span style="color:#14213D">${pick({ plain: 'Still secret after', pro: 'Must stay secret (x)', tech: 'x' }, lv)}</span></div>
      <div class="row small" style="justify-content:space-between"><span>${pick({ plain: 'today', pro: 'now', tech: 't = 0' }, lv)}</span><span style="color:var(--bad)">▍${pick({ plain: 'lock breaks', pro: 'lock breaks (z)', tech: 'z' }, lv)}</span><span>+${MAX} ${lv === 'tech' ? 'y' : 'years'}</span></div>
    </div>
    ${[['x', 0, 30, T[0]], ['y', 0, 15, T[1]], ['z', 0, 30, T[2]]].map(([id, a, b, t]) => `<div><div class="lbl"><span>${t}</span><b id="o${id}"></b></div><input type="range" id="r${id}" min="${a}" max="${b}" step="1" aria-label="${t}"></div>`).join('')}
    <div class="row"><span class="small">${pick({ plain: 'Lock lifetime from a story:', pro: 'z from a scenario:', tech: 'z from scenario:' }, lv)}</span>${Z.map(([k, v]) => `<button class="ghost" style="padding:5px 10px" data-z="${v}">${k}</button>`).join('')}</div>
    <div class="card tint"><p class="verdict" id="mv" style="margin:0"></p><p class="small" id="mm" style="margin:0"></p></div>
  </div>`;
  const upd = () => {
    $('#by', el).style.left = '0'; $('#by', el).style.width = pc(y);
    $('#bx', el).style.left = pc(y); $('#bx', el).style.width = pc(x);
    $('#zl', el).style.left = `calc(${pc(z)} - 1px)`;
    ['x', 'y', 'z'].forEach(k => { $('#r' + k, el).value = { x, y, z }[k]; $('#o' + k, el).textContent = { x, y, z }[k] + (lv === 'tech' ? ' y' : ' years'); });
    const late = x + y - z, v = $('#mv', el), mm = $('#mm', el);
    if (late > 0) { v.className = 'verdict bad'; v.textContent = pick({ plain: `Already late by ${late} years.`, pro: `Already late by ${late} years.`, tech: `x + y − z = ${late} > 0: exposed now.` }, lv);
      mm.textContent = pick({ plain: 'Anything sent today could be recorded now and opened before it stops mattering.', pro: 'Data sent today can be recorded and opened while it still matters. Start switching now.', tech: 'Traffic recorded today is decryptable within its shelf life. Prioritise hybrid KEM deployment.' }, lv); }
    else { v.className = 'verdict good'; v.textContent = pick({ plain: `Safe, with ${-late} years to spare.`, pro: `On time, with ${-late} years of margin.`, tech: `Margin ${-late} y.` }, lv);
      mm.textContent = pick({ plain: 'This secret stops mattering before the lock is likely to break.', pro: 'The data expires before the lock is expected to fail. Keep an eye on z.', tech: 'Holds unless z shrinks; z is the uncertain term after Dec 2.' }, lv); }
  };
  const touch = () => { if (!moved) { moved = true; done(); } };
  ['x', 'y', 'z'].forEach(k => $('#r' + k, el).oninput = e => { const v = +e.target.value; if (k === 'x') x = v; if (k === 'y') y = v; if (k === 'z') z = v; upd(); touch(); });
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = MOSCA[+b.dataset.p]; x = p.x; y = p.y; sfx('tick'); upd(); touch(); });
  el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { z = +b.dataset.z; sfx('tick'); upd(); touch(); });
  upd();
}
