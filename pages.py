"""Page templates for enablement.works in The Shift design language: home, guide board, tools, glossary, FAQ, about, privacy, 404."""
import json
import re


def _short(t):
    return re.sub(r"(\?) .*|: .*", r"\1", t)

TOOL_DOCS = [
    {"slug": "enablement-capacity-calculator", "kind": "tool", "path": "/tools/enablement-capacity-calculator/",
     "title": "Enablement capacity calculator: how many enablement people your plan needs", "category": "Capacity and ROI",
     "description": "Enter reps, hires, launches and kickoffs. See the enablement hours your plan needs and the gap against your team.",
     "primary_query": "sales enablement team size calculator", "related_queries": ["enablement to rep ratio"], "minutes": 3, "updated": "2026-11-06"},
    {"slug": "cost-per-active-user-calculator", "kind": "tool", "path": "/tools/cost-per-active-user-calculator/",
     "title": "Cost per active user calculator for enablement tools", "category": "Capacity and ROI",
     "description": "What your LMS, content platform and roleplay tool cost per rep who actually uses them, before renewal.",
     "primary_query": "cost per active user", "related_queries": ["enablement tool usage"], "minutes": 2, "updated": "2026-11-06"},
]



# ---------------------------------------------------------------- the board (guides hub)

BOARD_JS = r"""
(function(){
  const list=document.getElementById('bh-list'), posts=[...list.querySelectorAll('.bh-post')];
  const q=document.getElementById('bh-q'), role=document.getElementById('bh-role'), sort=document.getElementById('bh-sort');
  const topics=[...document.querySelectorAll('.bh-topic')], state={topic:'',role:'',format:'',q:'',sort:'rank'};
  const FORMAT={guide:'guides',reference:'reference pages',tool:'calculators'};
  const p=new URLSearchParams(location.search); for (const k in state) if (p.get(k)) state[k]=p.get(k);
  if (!['rank','newest','shortest'].includes(state.sort)) state.sort='rank';
  q.value=state.q; role.value=state.role; if (role.value!==state.role) state.role='';
  const match=(r,s)=>(!s.topic||r.dataset.topic===s.topic)&&(!s.role||r.dataset.roles.split(' ').includes(s.role))&&(!s.format||r.dataset.format===s.format)&&(!s.q||r.dataset.hay.includes(s.q.toLowerCase()));
  function render(){
    const shown=posts.filter(r=>match(r,state));
    posts.forEach(r=>{r.hidden=!shown.includes(r); r.classList.remove('is-lead');});
    const key={rank:r=>+r.dataset.rank,newest:r=>-Date.parse(r.dataset.updated)-(+r.dataset.rank)/1000,shortest:r=>+r.dataset.minutes*100+(+r.dataset.rank)}[state.sort];
    const sorted=posts.slice().sort((a,b)=>key(a)-key(b)); sorted.forEach(r=>list.appendChild(r));
    const lead=sorted.find(r=>!r.hidden); if (lead&&shown.length>2) lead.classList.add('is-lead');
    topics.forEach(t=>{const v=t.dataset.value, n=posts.filter(r=>match(r,{...state,topic:v})).length;
      t.setAttribute('aria-pressed',state.topic===v); t.querySelector('small').textContent=n; t.dataset.empty=n===0&&state.topic!==v;});
    sort.value=state.sort;
    const any=state.topic||state.role||state.format||state.q, fmt=state.format&&FORMAT[state.format];
    document.getElementById('bh-count').textContent=shown.length+(shown.length===1?' post':' posts')+(fmt?' · '+fmt+' only':'')+(state.q?' matching “'+state.q+'”':'');
    document.getElementById('bh-clear').hidden=!any;
    document.getElementById('bh-empty').hidden=shown.length>0;
    const u=new URLSearchParams(); for (const k in state) if(state[k]&&!(k==='sort'&&state[k]==='rank')) u.set(k,state[k]);
    history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:'')+location.hash);
  }
  const clear=e=>{e.preventDefault(); state.topic=state.role=state.format=state.q=''; q.value=''; role.value=''; render();};
  topics.forEach(t=>t.addEventListener('click',()=>{state.topic=state.topic===t.dataset.value?'':t.dataset.value; render();}));
  role.addEventListener('change',()=>{state.role=role.value; render();});
  sort.addEventListener('change',()=>{state.sort=sort.value; render();});
  q.addEventListener('input',()=>{state.q=q.value.trim(); render();});
  document.getElementById('bh-form').addEventListener('submit',e=>{e.preventDefault(); state.q=q.value.trim(); render(); list.scrollIntoView({behavior:'smooth',block:'start'});});
  document.getElementById('bh-clear').addEventListener('click',clear);
  document.getElementById('bh-reset').addEventListener('click',clear);
  render();
})();
"""


def _card_line(d):
    """The one line under a title: front matter card_line, else the first sentence of the short answer, else the description."""
    if d.get("card_line"):
        return d["card_line"]
    a = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", d.get("answer") or "")
    m = re.match(r"(.+?[.!?])(\s|$)", a)
    return m.group(1) if m else d.get("description", "")


LIBRARY = [("/sales-enablement-statistics/", "Statistics", "83 sourced numbers"), ("/glossary/", "Glossary", "{g} terms"),
           ("/tools/", "Calculators", "2 free tools"), ("/videos/", "Videos", "3 short explainers"),
           ("/faq/", "FAQ", "Straight answers"), ("/shift/", "The Shift", "AI workflows on film")]


def guides_hub(c):
    esc = c["esc"]
    docs = list(c["guides"]) + [d for d in c["by_slug"].values() if d["kind"] == "page"] + TOOL_DOCS
    order = {s: i for i, s in enumerate(c["FEATURED"])}
    cat_i = {k: i for i, k in enumerate(c["CATEGORY_ORDER"])}
    docs.sort(key=lambda d: (order.get(d["slug"], 99), cat_i.get(d.get("category"), 99), d["title"]))

    def post(d, rank):
        roles = c["roles_of"](d)
        fmt = {"page": "reference", "tool": "tool"}.get(d["kind"], "guide")
        cat = c["CATEGORY_SLUG"].get(d.get("category", ""), "other")
        hay = " ".join([d["title"], d.get("description", ""), d.get("primary_query", "")] + (d.get("related_queries") or [])).lower()
        tag = "Calculator" if fmt == "tool" else d.get("category", "Guide")
        unit = "min tool" if fmt == "tool" else "min read"
        return (f'<li class="bh-post" data-topic="{cat}" data-roles="{" ".join(roles)}" data-format="{fmt}" data-minutes="{d["minutes"]}" '
                f'data-updated="{d["updated"]}" data-rank="{rank}" data-hay="{esc(hay)}"><a class="bh-post__link" href="{d["path"]}">'
                f'<span class="bh-post__img"><img src="/og/{d["slug"]}.png" alt="" loading="{"eager" if rank <= 3 else "lazy"}" width="1200" height="630"></span>'
                f'<span class="bh-post__body"><span class="bh-post__meta"><span class="bh-post__tag">{esc(tag)}</span><span>{d["minutes"]} {unit}</span></span>'
                f'<h2 class="bh-post__title">{esc(d["title"])}</h2><span class="bh-post__desc">{esc(_card_line(d))}</span></span></a></li>')

    posts = "".join(post(d, i + 1) for i, d in enumerate(docs))
    topics = [(c["CATEGORY_SLUG"][k], k) for k in c["CATEGORY_ORDER"] if any(d.get("category") == k for d in docs)]
    topic_btns = (f'<button type="button" class="bh-topic" data-value="" aria-pressed="true">All <small>{len(docs)}</small></button>'
                  + "".join(f'<button type="button" class="bh-topic" data-value="{v}" aria-pressed="false">{esc(n)} <small></small></button>' for v, n in topics))
    role_opts = '<option value="">Everyone</option>' + "".join(f'<option value="{r}">{esc(n)}</option>' for r, n in c["ROLE_NAMES"].items())
    library = "".join(f'<li><a href="{u}"><b>{n}</b><span>{m.format(g=len(c["glossary"]))}</span><i class="arrow" aria-hidden="true">→</i></a></li>' for u, n, m in LIBRARY)
    url = c["SITE"]["url"] + "/guides/"
    trail = [("/", "Home"), ("/guides/", "Blog")]
    graph = [{"@type": "CollectionPage", "@id": url, "url": url, "name": "Sales enablement guides", "isPartOf": {"@id": c["WEB_ID"]},
              "mainEntity": {"@type": "ItemList", "numberOfItems": len(docs), "itemListElement": [
                  {"@type": "ListItem", "position": i + 1, "url": c["SITE"]["url"] + d["path"], "name": d["title"]} for i, d in enumerate(docs)]}},
             c["crumbs_node"](trail)]
    n_g = len(c["guides"])
    main = f"""<div class="h bh">
<section class="bh-hero" aria-labelledby="bh-h">
  <div class="wrap bh-hero__grid">
    <div class="bh-hero__head"><p class="h-eyebrow">Blog</p>
      <h1 class="bh-hero__title" id="bh-h">Guides for sales enablement <span class="hl">leaders</span>.</h1></div>
    <div>
      <p class="bh-hero__sub">{n_g} short guides, two calculators and a statistics library. Each answers its question in the first paragraph, then shows the formula and its sources.</p>
    </div>
    <form class="bh-search" id="bh-form" role="search"><label class="sr-only" for="bh-q">Search the blog</label>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <input id="bh-q" type="search" placeholder="Search the guides" autocomplete="off"><button class="bh-search__go" type="submit">Search</button></form>
  </div>
</section>
<section class="bh-body" aria-label="All posts">
  <div class="wrap">
    <div class="bh-bar"><div class="bh-topics" role="group" aria-label="Topic">{topic_btns}</div></div>
    <div class="bh-meta">
      <p class="bh-count" aria-live="polite"><span id="bh-count">{len(docs)} posts</span> <a href="/guides/" id="bh-clear" hidden>Clear filters</a></p>
      <div class="bh-selects">
        <label class="bh-select"><span>For</span><select id="bh-role">{role_opts}</select></label>
        <label class="bh-select"><span>Sort</span><select id="bh-sort"><option value="rank">Most asked</option><option value="newest">Newest</option><option value="shortest">Quickest read</option></select></label>
      </div>
    </div>
    <ol class="bh-grid" id="bh-list">{posts}</ol>
    <div class="bh-empty" id="bh-empty" hidden><h2>Nothing matches that.</h2><p>Try another word or topic, or ask us directly at <a href="mailto:hello@enablement.works">hello@enablement.works</a>.</p><a class="pill pill--ink" href="/guides/" id="bh-reset">Show all posts</a></div>
    <div class="bh-lib">
      <h2 class="bh-lib__h">More in the library</h2>
      <ul class="bh-lib__list">{library}</ul>
    </div>
    <aside class="bh-cta" aria-labelledby="bh-cta-h">
      <div><h2 id="bh-cta-h">Want your reps to practice this, not just read it?</h2><p>We turn guides like these into custom, interactive courses for your team. Sales training, by subscription, in any LMS.</p></div>
      <a class="pill pill--lime" href="/#pricing">See pricing <span class="arrow">→</span></a>
    </aside>
  </div>
</section>
</div>
<script>{BOARD_JS}</script>"""
    return c["page"]("/guides/", "Blog: sales enablement guides by role and topic",
                     "Free sales enablement guides, filterable by role and topic: metrics, team size, ROI, onboarding, coaching, kickoff follow-up, AI roleplay and AI agents.",
                     main, graph, current="/guides/", tone="light")


# ---------------------------------------------------------------- tools

CAPACITY_JS = r"""
(function(){
  const $=id=>document.getElementById(id);
  function calc(){
    const reps=+$('reps').value||0, team=+$('team').value||0, hires=+$('hires').value||0, launches=+$('launches').value||0, skos=+$('skos').value||0;
    const coachH={light:0,standard:6,heavy:12}[$('coach').value];
    const need = hires*14 + launches*120 + skos*400 + reps*(18+coachH);
    const fte = need/1400, gap = fte-team, lo = reps/50, hi = reps/25;
    $('need').textContent = Math.round(need).toLocaleString()+' h';
    $('fte').textContent = fte.toFixed(1);
    $('ratio').textContent = team>0 ? '1:'+Math.round(reps/team) : 'n/a';
    $('band').textContent = lo.toFixed(1)+'–'+hi.toFixed(1);
    $('gaplbl').textContent = gap>=0 ? 'Short by' : 'More than the plan needs by';
    $('gap').innerHTML = Math.abs(gap).toFixed(1)+'<small>'+(Math.abs(gap).toFixed(1)==='1.0'?' person':' people')+'</small>';
    const pct = fte>0 ? Math.min(100, team/fte*100) : 100;
    $('cover').style.width = pct+'%'; $('coverlbl').textContent = 'Your team covers '+Math.round(pct)+'% of the hours needed';
    $('modelnote').textContent = 'Hours model: '+fte.toFixed(1)+'. Ratio rule of thumb: '+Math.round(lo)+'–'+Math.round(hi)+'. Use the hours model: it counts the work in your plan, not just your headcount.';
    $('verdict').textContent = team===0 ? 'Enter your current enablement headcount to see the gap.'
      : gap>1 ? 'Your plan needs about '+gap.toFixed(1)+' more enablement people than you have. That gap shows up as late programs, kickoffs with no follow-up and half-used tools.'
      : gap>0.25 ? 'You are a little short. Protect the 90 days after each launch and kickoff: that is the work that slips first.'
      : 'Your team size matches the plan on this model. Check that the hours go to programs that reach the field, not to formatting and admin.';
  }
  ['reps','team','hires','launches','skos','coach'].forEach(i=>$(i).addEventListener('input',calc)); calc();
})();
"""

CPAU_JS = r"""
(function(){
  const $=id=>document.getElementById(id), rows=[...document.querySelectorAll('[data-tool]')];
  const money=n=>'$'+Math.round(n).toLocaleString();
  function calc(){
    let total=0, out=[];
    rows.forEach(r=>{
      const cost=+r.querySelector('.cost').value||0, seats=+r.querySelector('.seats').value||0, active=+r.querySelector('.active').value||0;
      const cpau=active>0?cost/active:0, cpl=seats>0?cost/seats:0, use=seats>0?active/seats*100:0;
      r.querySelector('.cpau').textContent=active>0?money(cpau):'n/a'; r.querySelector('.cpl').textContent=seats>0?money(cpl):'n/a';
      r.querySelector('.use').textContent=seats>0?Math.round(use)+'%':'n/a';
      total+=cost; if(seats>0) out.push({name:r.dataset.tool,use,mult:cpl>0?cpau/cpl:0,idle:seats>0?cost*(1-Math.min(1,active/seats)):0});
    });
    $('total').textContent=money(total);
    $('idle').textContent=money(out.reduce((a,o)=>a+o.idle,0));
    const w=out.sort((a,b)=>a.use-b.use)[0];
    const nm=w?w.name.charAt(0).toLowerCase()+w.name.slice(1):'';
    $('verdict').textContent = !w ? '' : w.use<40 ? 'Act now. Only '+Math.round(w.use)+'% of reps use your '+nm+'. Each real user costs '+w.mult.toFixed(1)+'× the seat price. Before renewal, ask how to double usage, not which tool to switch to.'
      : w.use<70 ? 'Watch. Your '+nm+' is at '+Math.round(w.use)+'% active use. Before the next renewal, find which teams are inactive and why.'
      : 'Healthy. Every tool is above 70% active use. Keep measuring monthly. Count completions, not logins.';
  }
  document.querySelectorAll('.tool input').forEach(i=>i.addEventListener('input',calc)); calc();
})();
"""


def _tool_page(c, path, title, h1, sub, desc, body, howto, faqs, js, app_name):
    url = c["SITE"]["url"] + path
    trail = [("/", "Home"), ("/tools/", "Tools"), (path, app_name)]
    graph = [{"@type": "WebApplication", "@id": url + "#app", "name": app_name, "url": url, "applicationCategory": "BusinessApplication",
              "operatingSystem": "Any (runs in the browser)", "isAccessibleForFree": True, "description": desc,
              "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "publisher": {"@id": c["ORG_ID"]}},
             c["crumbs_node"](trail), c["faq_node"](faqs, url)]
    main = f"""<section class="board" aria-labelledby="tool-h">
  <div class="wrap">
    <div class="board__head"><div><h1 class="board__title" id="tool-h">{h1}</h1><p class="board__sub">{sub}</p></div>
    <p class="board__sub" style="font-family:var(--f-mono);font-size:13px">Runs in your browser. Nothing you type leaves this page.</p></div>
    {body}
    <div class="paper-panel"><div class="body">{howto}</div>{c['faq_html'](faqs, open_first=True)}</div>
    <a class="cta-banner" href="/#how">Need the training built, too? See how the Enablement Works subscription works</a>
  </div>
</section>
<script>{js}</script>"""
    return c["page"](path, title, desc, main, graph, current="/tools/", tone="cobalt", og_image=f"/og/{path.strip('/').split('/')[-1]}.png")


def tools_pages(c):
    cap_body = """<section class="tool" aria-labelledby="calc-h"><h2 id="calc-h" class="sr">Calculator</h2>
<div class="fields">
 <div class="field"><label for="reps">Quota-carrying reps</label><input id="reps" type="number" min="0" value="300" inputmode="numeric"><span class="hint">Everyone with a number, incl. SDRs</span></div>
 <div class="field"><label for="team">Enablement people today</label><input id="team" type="number" min="0" step="0.5" value="3" inputmode="decimal"><span class="hint">Count a half-time person as 0.5</span></div>
 <div class="field"><label for="hires">New reps, next 12 months</label><input id="hires" type="number" min="0" value="90" inputmode="numeric"><span class="hint">Hires plus backfills</span></div>
 <div class="field"><label for="launches">Launches a year</label><input id="launches" type="number" min="0" value="6" inputmode="numeric"><span class="hint">Products or new plays</span></div>
 <div class="field"><label for="skos">Kickoffs a year</label><input id="skos" type="number" min="0" value="1" inputmode="numeric"><span class="hint">Includes 90 days of reinforcement</span></div>
 <div class="field"><label for="coach">Coaching support</label><select id="coach"><option value="light">Light: managers coach alone</option><option value="standard" selected>Standard: scorecards and packs</option><option value="heavy">Heavy: weekly call reviews</option></select></div>
</div>
<p class="verdict verdict--lead" id="verdict" aria-live="polite"></p>
<div class="results" aria-live="polite">
 <div class="result"><span class="k">Hours the plan needs</span><span class="v" id="need">0</span></div>
 <div class="result"><span class="k">People needed</span><span class="v" id="fte">0</span></div>
 <div class="result"><span class="k" id="gaplbl">Short by</span><span class="v coral" id="gap">0</span></div>
 <div class="result"><span class="k">Your ratio today</span><span class="v" id="ratio">0</span></div>
 <div class="result"><span class="k">Rule of thumb (1:25–1:50)</span><span class="v" id="band">0</span></div>
 <div class="result"><span class="k" id="coverlbl">Coverage</span><div class="bar"><i id="cover"></i></div></div>
</div>
<p class="model-note" id="modelnote"></p></section>"""
    cap_howto = """<h2 id="how-it-works">How the calculator works</h2>
<p>The calculator adds up the enablement hours your sales plan asks for, then divides by about 1,400 productive hours per enablement person per year. It compares the result with your team and with our rule of thumb of one enablement person for every 25 to 50 quota-carrying reps.</p>
<div class="table-wrap"><table><thead><tr><th>Work in the plan</th><th>Hours assumed</th><th>Why</th></tr></thead><tbody>
<tr><td>Onboarding</td><td>14 h per new rep</td><td>Cohort onboarding shared across hires, plus certification and manager packs</td></tr>
<tr><td>Launch</td><td>120 h per launch</td><td>Brief, assets, certification, roleplay, launch messages and a 30-day check</td></tr>
<tr><td>Sales kickoff</td><td>400 h per kickoff</td><td>The event content and the 90 days of reinforcement after it</td></tr>
<tr><td>Ongoing support</td><td>18 h per rep per year</td><td>Content upkeep, platform administration, completion chasing, reporting</td></tr>
<tr><td>Coaching support</td><td>0, 6 or 12 h per rep per year</td><td>Scorecards, coaching packs or weekly call reviews</td></tr>
</tbody></table></div>
<p>These are planning assumptions from our own work, not industry benchmarks. Change the inputs to match your plan. The point is to put two numbers on one page: the hours the plan needs and the hours the team has. Read the full method in <a href="/guides/sales-enablement-team-size/">How many sales enablement people do you need?</a></p>"""
    cap_faqs = [
        {"q": "What is a good sales enablement to rep ratio?", "a": "Our rule of thumb is one enablement person for every 25 to 50 quota-carrying reps. Move toward 25 when you hire many new reps, launch often or support coaching closely. Move toward 50 when the team is stable and programs are mature."},
        {"q": "How many hours does one enablement person have in a year?", "a": "About 1,400 productive hours, after meetings, admin, holidays and leave. Planning on 2,000 hours is a common reason enablement plans overrun."},
        {"q": "What should I do if the calculator shows a gap?", "a": "Show both numbers to your CRO before the plan is final: the hours the plan needs and the hours the team has. Then cut scope, add headcount, or move production and operations work to a partner so the team keeps the strategy."},
    ]
    rows = "".join(f"""<tr data-tool="{n}"><td data-k="Tool">{n}</td><td data-k="Annual cost $"><input class="cost" type="number" min="0" value="{cost}" aria-label="{n} annual cost"></td><td data-k="Seats"><input class="seats" type="number" min="0" value="{seats}" aria-label="{n} licensed seats"></td><td data-k="Active 30 days"><input class="active" type="number" min="0" value="{act}" aria-label="{n} reps active in last 30 days"></td><td class="out use" data-k="Usage"></td><td class="out cpl" data-k="Per seat"></td><td class="out cpau" data-k="Per active user"></td></tr>"""
                   for n, cost, seats, act in [("LMS", 60000, 300, 210), ("Content platform", 90000, 300, 120), ("Roleplay tool", 45000, 150, 40)])
    cpau_body = f"""<section class="tool" aria-labelledby="calc-h"><h2 id="calc-h" class="sr">Calculator</h2>
<div style="overflow-x:auto"><table class="cpau-table"><thead><tr><th>Tool</th><th>Annual cost ($)</th><th>Licensed seats</th><th>Active, last 30 days</th><th>Usage</th><th>Per seat</th><th>Per active user</th></tr></thead><tbody>{rows}</tbody></table></div>
<div class="results results--money" aria-live="polite" style="margin-top:18px"><div class="result result--hero"><span class="k">Paid for seats nobody used</span><span class="v coral" id="idle">0</span></div><div class="result"><span class="k">Total annual spend</span><span class="v" id="total">0</span></div></div>
<p class="verdict" id="verdict"></p></section>"""
    cpau_howto = """<h2 id="formula">The formula</h2>
<p><strong>Cost per active user = annual license cost ÷ reps who used the tool and completed something in the last 30 days.</strong></p>
<p>Compare it with cost per seat (annual cost ÷ licensed seats). At 40% usage, each active user costs 2.5 times the seat price. Count a rep as active only if they completed something: a module, a roleplay, a certification or a shared asset. Logins alone flatter the number.</p>
<div class="table-wrap"><table><thead><tr><th>Active use</th><th>Cost per active user vs. seat</th><th>Status</th><th>What to do</th></tr></thead><tbody>
<tr><td>70% or more</td><td>Under 1.4x</td><td>Healthy</td><td>Keep measuring monthly</td></tr>
<tr><td>40% to 70%</td><td>1.4x to 2.5x</td><td>Watch</td><td>Find which teams are inactive and why</td></tr>
<tr><td>Under 40%</td><td>Above 2.5x</td><td>Act</td><td>Run a 90-day operations plan before renewal</td></tr>
</tbody></table></div>
<p>Low usage rarely means a bad tool. It usually means nobody had the hours to fill it with current content, launch programs in it and chase completion. The tool was bought; the operations were not. Read more in <a href="/guides/cost-per-active-user/">Cost per active user: the enablement tool metric to check before renewal</a>.</p>"""
    cpau_faqs = [
        {"q": "What is cost per active user for an enablement tool?", "a": "It is the annual license cost divided by the number of reps who used the tool and completed something in the last 30 days. It shows what you really pay for each rep the tool reaches."},
        {"q": "What counts as an active user?", "a": "A rep who completed something in the last 30 days: a module, a roleplay, a certification or an asset shared with a buyer. A login alone does not count."},
        {"q": "What usage rate should an enablement tool reach?", "a": "As our rule of thumb, 70% or more of licensed reps active each month is healthy for a core tool. Between 40% and 70%, find out which teams are inactive. Below 40%, fix the operations before you renew or switch."},
    ]
    tools = [
        ("/tools/enablement-capacity-calculator/", "Sales enablement team size calculator",
         'How many enablement people does your plan <span class="under-coral">need?</span>', "Enter your reps, hires, launches and kickoffs. See the hours your sales plan needs, the people that takes, and the gap against your team today.",
         "Free calculator: enter reps, hires, launches and kickoffs to see the enablement hours your sales plan needs and how many enablement people that takes.",
         cap_body, cap_howto, cap_faqs, CAPACITY_JS, "Enablement capacity calculator"),
        ("/tools/cost-per-active-user-calculator/", "Cost per active user calculator for enablement tools",
         'What does each active user <span class="under-coral">really</span> cost?', "See the real price per rep who uses your LMS, content platform and roleplay tool, and what idle seats cost you.",
         "Free calculator: find the cost per active user of your LMS, content platform and roleplay tool before renewal. Formula, thresholds and what to do next.",
         cpau_body, cpau_howto, cpau_faqs, CPAU_JS, "Cost per active user calculator"),
    ]
    out = [(path, _tool_page(c, path, title, h1, sub, desc, body, howto, faqs, js, name)) for path, title, h1, sub, desc, body, howto, faqs, js, name in tools]
    trail = [("/", "Home"), ("/tools/", "Tools")]
    hub_main = f"""<section class="board" aria-labelledby="tools-h"><div class="wrap">
<div class="board__head"><div><h1 class="board__title board__title--long" id="tools-h">Two free calculators: how many enablement people you need, and <span class="under-coral">what each active tool user really costs.</span></h1><p class="board__sub">Each gives you a number you can show your CRO in about 3 minutes. No sign-up. Nothing you type leaves your browser.</p></div></div>
<ol class="ledger">{"".join(c["row"](d, i + 1) for i, d in enumerate(TOOL_DOCS))}</ol>
<a class="cta-banner" href="/guides/">Read the guides behind the numbers</a></div></section>"""
    out.append(("/tools/", c["page"]("/tools/", "Free sales enablement calculators", "Free sales enablement calculators: enablement team capacity and cost per active user for enablement tools. No sign-up.", hub_main, [c["crumbs_node"](trail)], current="/tools/", tone="cobalt")))
    return out


# ---------------------------------------------------------------- glossary, FAQ

def glossary_page(c):
    esc, S = c["esc"], c["SITE"]
    terms = sorted(c["glossary"], key=lambda g: g["term"].lower())
    letters = {}
    for g in terms:
        letters.setdefault(g["term"][0].upper(), []).append(g)
    index = "".join(f'<div class="gl-letter"><span class="gl-letter__k">{k}</span><div class="gl-letter__terms">' + "".join(f'<a class="tag tag--ink" href="#{esc(g["id"])}">{esc(g["term"])}</a>' for g in v) + '</div></div>' for k, v in letters.items())
    items = []
    for g in terms:
        rel = "".join(f'<a href="/guides/{s}/">{esc(_short(c["by_slug"][s]["title"]))}</a>' for s in (g.get("related_guides") or []) if s in c["by_slug"])
        more = f'<p class="more">Read: {rel}</p>' if rel else ""
        items.append(f'<section class="gl" id="{esc(g["id"])}"><h2>{esc(g["term"])}</h2><div><p class="short">{c["inline_md"](g.get("short", ""))}</p><p>{c["inline_md"](g.get("long", ""))}</p>{more}</div></section>')
    url = S["url"] + "/glossary/"
    trail = [("/", "Home"), ("/glossary/", "Glossary")]
    graph = [{"@type": "DefinedTermSet", "@id": url, "url": url, "name": "Sales enablement glossary", "publisher": {"@id": c["ORG_ID"]},
              "hasDefinedTerm": [{"@type": "DefinedTerm", "@id": url + "#" + g["id"], "name": g["term"], "description": g.get("short", ""),
                                  "url": url + "#" + g["id"], "inDefinedTermSet": url} for g in terms]}, c["crumbs_node"](trail)]
    main = f"""<article class="case wrap">{c['crumbs_html'](trail)}
<header class="case__head"><h1 class="case__title">Sales enablement glossary.</h1><p class="case__sub">{len(terms)} terms. One sentence each. Formulas where there is one.</p></header>
<nav class="gl-index" aria-label="Terms">{index}</nav>{''.join(items)}</article>"""
    return c["page"]("/glossary/", "Sales enablement glossary: key terms defined", f"Sales enablement glossary: {len(terms)} terms defined in plain English, from coaching coverage and cost per active user to ramp time, MCP and skill sprints.", main, graph, current="/glossary/")


def faq_page(c):
    esc, S = c["esc"], c["SITE"]
    groups = {}
    for f in c["faqs"]:
        groups.setdefault(f.get("group", "Basics"), []).append(f)
    order = ["Basics", "Team and budget", "Measurement", "Programs and coaching", "AI", "Working with a partner"]
    secs = []
    for gname in order + [g for g in groups if g not in order]:
        if gname not in groups:
            continue
        qs = "".join('<details class="faq__item"><summary>' + esc(f["q"]) + '</summary><p class="faq__a">' + c["inline_md"](f["a"]) + ((' <a href="' + esc(f["link"]) + '">Read the guide →</a>') if f.get("link") else "") + '</p></details>' for f in groups[gname])
        more = '<p class="faq__more">More on working with us, such as whether we replace your team, which tools we work in and how much of your time it takes: <a href="/#faq">see the questions on the home page</a>.</p>' if gname == "Working with a partner" else ""
        secs.append(f'<h2 class="faq__group">{esc(gname)}</h2><div class="faq">{qs}</div>{more}')
    url = S["url"] + "/faq/"
    trail = [("/", "Home"), ("/faq/", "FAQ")]
    main = f"""<article class="case wrap" style="max-width:1040px">{c['crumbs_html'](trail)}
<header class="case__head"><h1 class="case__title">{len(c['faqs'])} sales enablement questions, answered in 3 sentences or less.</h1><p class="case__sub">{len(c['faqs'])} questions. Direct answers first. A link to the full guide in each.</p></header>
{''.join(secs)}</article>"""
    return c["page"]("/faq/", "Sales enablement FAQ: direct answers", f"Sales enablement FAQ: {len(c['faqs'])} direct answers on definitions, team size, budgets, metrics, coaching, onboarding and AI.", main, [c["faq_node"](c["faqs"], url), c["crumbs_node"](trail)], current="/faq/")


# ---------------------------------------------------------------- about, privacy, 404

def about_page(c):
    S = c["SITE"]
    trail = [("/", "Home"), ("/about/", "About")]
    url = S["url"] + "/about/"
    main = f"""<article class="case wrap">{c['crumbs_html'](trail)}
<header class="case__head"><h1 class="case__title case__title--long">We build custom, interactive e-learning for sales teams, by subscription.</h1></header>
<div class="case__grid"><div class="case__main"><div class="body">
<p>Enablement Works builds training for sales teams, and only sales teams: AEs, SDRs and SEs. We've spent 10+ years in sales enablement, building thoughtful products and engaging content. Now AI handles the slow production work, and a person designs every scene and checks every build.</p>
<h2 id="what-we-do">What we do</h2>
<p>Subscribers request as many courses as they like on their own Trello board: onboarding modules, launch training, kickoff pre-work and follow-up, 3D product walkthroughs, branching buyer simulations, gamified courses and AI roleplays. A reviewable piece lands every 2–3 business days, and every course ships as SCORM and a browser link. See the <a href="/#pricing">plans and prices</a> or <a href="/work/">play the sample work</a>.</p>
<h2 id="what-we-believe">What we believe</h2>
<ul>
<li><strong>Reps learn by doing.</strong> A decision with feedback beats a slide with a quiz.</li>
<li><strong>Training should keep up with launches.</strong> If a course takes three months, the product has moved on.</li>
<li><strong>Prices should be public.</strong> You should know the cost before the first call.</li>
</ul>
<h2 id="editorial-standards">Editorial standards for our guides</h2>
<ul>
<li>Every guide opens with a short, direct answer, then shows the method, a worked example and the limits.</li>
<li>Every outside statistic links to its public source. Numbers we could not verify are left out. Our own rules of thumb are labelled as ours.</li>
<li>Worked examples use made-up, round numbers and say so. We never publish client names, client results or testimonials without written permission.</li>
<li>Guides show the date they were last updated. We review them at least every quarter.</li>
<li>Spotted an error? Email <a href="mailto:{S['email']}?subject=Correction">{S['email']}</a> and we will correct it and note the change.</li>
</ul>
<h2 id="contact">Contact</h2>
<p>Email <a href="mailto:{S['email']}">{S['email']}</a>.</p>
</div></div>
<aside class="case__side"><section class="move"><h2 class="move__title">Book a 15-min intro call</h2><p class="move__text">Bring your next launch, kickoff or onboarding wave. We'll show you what the first month would build.</p><a class="slab" href="/#book">Book a call</a></section></aside></div></article>"""
    graph = [{"@type": "AboutPage", "@id": url, "url": url, "name": "About Enablement Works", "about": {"@id": c["ORG_ID"]}, "isPartOf": {"@id": c["WEB_ID"]}}, c["crumbs_node"](trail)]
    return c["page"]("/about/", "About Enablement Works", "About Enablement Works: custom, interactive e-learning for sales teams, by subscription. Plus the editorial standards behind our guides.", main, graph, current="/about/")


def privacy_page(c):
    S = c["SITE"]
    trail = [("/", "Home"), ("/privacy/", "Privacy")]
    main = f"""<article class="case wrap" style="max-width:900px">{c['crumbs_html'](trail)}
<header class="case__head"><h1 class="case__title">Privacy.</h1><p class="case__byline"><span>Last updated 6 Nov 2026</span></p></header>
<div class="body">
<p>{"This website does not use cookies or advertising trackers. It counts visits with Cloudflare Web Analytics, which sets no cookies and does not identify you." if S.get("cf_beacon_token") else "This website does not use cookies, analytics or advertising trackers."} We collect nothing you type: the calculators and the guide search run in your browser, and nothing is sent to us.</p>
<p>The site is hosted on GitHub Pages, which may log visitor IP addresses for security. Fonts load from Google Fonts, which may receive your IP address. See the privacy policies of GitHub and Google for details.</p>
<p>If you email us, we use your message only to reply and to provide the service you ask about. We do not sell or share it. To ask what we hold about you, or to have it deleted, email <a href="mailto:{S['email']}">{S['email']}</a>.</p>
</div></article>"""
    return c["page"]("/privacy/", "Privacy", "Enablement Works privacy notice: no cookies, no analytics, no trackers.", main, [c["crumbs_node"](trail)])


def contact_page(c):
    S = c["SITE"]
    trail = [("/", "Home"), ("/contact/", "Contact")]
    url = S["url"] + "/contact/"
    main = f"""<article class="case wrap">{c['crumbs_html'](trail)}
<header class="case__head"><h1 class="case__title">Contact.</h1><p class="case__byline"><span>Direct to the founder — no SDR handoff</span></p></header>
<div class="case__grid"><div class="case__main"><div class="body">
<p>Every message goes straight to Preetam Das, founder of Enablement Works. We reply within one business day.</p>
<h2 id="email">Email</h2>
<ul>
<li><strong>Founder &amp; demos:</strong> <a href="mailto:preetam@enablement.works">preetam@enablement.works</a></li>
<li><strong>General inquiries &amp; corrections:</strong> <a href="mailto:{S['email']}">{S['email']}</a></li>
</ul>
<h2 id="what-to-include">What helps us give a concrete answer</h2>
<p>If you are exploring custom sales e-learning, send one short paragraph with your team size, your LMS (if you use one), and the next launch, kickoff or onboarding wave you need to ship for. We will reply with what a pilot or first month would build.</p>
<h2 id="editorial-and-privacy">Editorial corrections &amp; privacy requests</h2>
<p>Spotted an error in a guide or want a data deletion request handled? Email <a href="mailto:{S['email']}?subject=Correction">{S['email']}</a>. See our <a href="/privacy/">Privacy Policy</a> and <a href="/terms/">Terms of Service</a>.</p>
</div></div>
<aside class="case__side"><section class="move"><h2 class="move__title">Book a 15-min intro call</h2><p class="move__text">Bring your next launch, kickoff or onboarding wave. We'll walk through live examples and what the first month builds.</p><a class="slab" href="/#book">Book a call</a></section></aside></div></article>"""
    graph = [{"@type": "ContactPage", "@id": url, "url": url, "name": "Contact Enablement Works", "about": {"@id": c["ORG_ID"]}, "isPartOf": {"@id": c["WEB_ID"]}}, c["crumbs_node"](trail)]
    return c["page"]("/contact/", "Contact Enablement Works", "Contact Enablement Works directly by email or book a 15-minute intro call with the founder.", main, graph, current="/contact/")


def terms_page(c):
    S = c["SITE"]
    trail = [("/", "Home"), ("/terms/", "Terms")]
    url = S["url"] + "/terms/"
    main = f"""<article class="case wrap" style="max-width:900px">{c['crumbs_html'](trail)}
<header class="case__head"><h1 class="case__title">Terms of Service.</h1><p class="case__byline"><span>Last updated 11 Dec 2026</span></p></header>
<div class="body">
<p>These terms govern your use of <strong>enablement.works</strong> and the custom e-learning design and production services provided by Enablement Works.</p>
<h2 id="website-use">1. Website &amp; public guides</h2>
<p>Guides, calculators, and interactive demos published on enablement.works are provided for informational and evaluation purposes. You may quote short excerpts from our guides with a link back to the source page. Interactive prototypes labelled as independent samples use public specifications or fictional scenarios and are not official modules of any third-party company unless explicitly stated.</p>
<h2 id="subscriptions-and-pilots">2. Subscriptions &amp; pilots</h2>
<p>Paid pilot and monthly subscription engagements are governed by the written scope and order confirmation agreed before work begins. Subscriptions may be paused or cancelled before the next billing cycle as stated on the <a href="/#pricing">pricing section</a>.</p>
<h2 id="intellectual-property">3. Client deliverables &amp; ownership</h2>
<p>Upon full payment, you receive full ownership of the custom SCORM packages, browser builds, and final media assets created specifically for your engagement, excluding our underlying build tooling and generic libraries.</p>
<h2 id="disclaimer">4. Disclaimers &amp; liability</h2>
<p>The public website is provided on an &ldquo;as is&rdquo; basis without warranties of any kind. To the maximum extent permitted by law, Enablement Works is not liable for indirect or consequential damages arising from use of the website.</p>
<h2 id="contact">5. Contact</h2>
<p>Questions about these terms? Email <a href="mailto:{S['email']}">{S['email']}</a> or <a href="mailto:preetam@enablement.works">preetam@enablement.works</a>.</p>
</div></article>"""
    graph = [{"@type": "WebPage", "@id": url, "url": url, "name": "Terms of Service — Enablement Works", "isPartOf": {"@id": c["WEB_ID"]}}, c["crumbs_node"](trail)]
    return c["page"]("/terms/", "Terms of Service", "Terms of Service for enablement.works and Enablement Works custom sales e-learning services.", main, graph)


def not_found_page(c):
    main = """<section class="board"><div class="wrap"><h1 class="board__title">Not <span class="under-coral">here.</span></h1><p class="board__sub">The page you asked for has moved or never existed. Try the <a href="/guides/" style="color:#fff">guide board</a>, the <a href="/glossary/" style="color:#fff">glossary</a> or the <a href="/" style="color:#fff">home page</a>.</p></div></section>"""
    return c["page"]("/404.html", "Page not found", "Page not found.", main, [], tone="cobalt")
