"""The subscription homepage and the Work page (Dec 2026 rewrite).

Copy source: the "Enablement Works homepage copy" doc (claude.ai/artifact/FuqVbLbbCkp9s34j1pG1NC), all decisions settled 2 Dec 2026.
Styles: static/assets/ew.css (classes h-* for home, w-* for work).
"""
from urllib.parse import quote

PRICES = {"pilot": 5000, "standard": 4500, "pro": 6000}
REFUND_PCT = 50

REQUESTABLES = ["Onboarding modules", "Product launch training", "SKO pre-work", "SKO follow-up", "Certification paths", "Microlearning",
                "3D product walkthroughs", "Explorable worlds", "Branching buyer simulations", "Gamified courses", "AI roleplays",
                "Explainer videos", "Battlecards", "One-pagers", "Infographics"]

HOME_FAQS = [
    {"q": "How fast will I get my course?", "a": "You get a reviewable piece every 2–3 business days. A 10–15 minute module takes about two weeks. Bigger courses are split into pieces, so something lands every few days."},
    {"q": "How does onboarding work?", "a": "After you subscribe, you get a Trello board invite within one business day. Add your first request and your materials, and work starts."},
    {"q": "What can I send you to work from?", "a": "Decks, product pages, PRDs, call recordings, a Loom or an old course. If you can link it or attach it in Trello, we can use it."},
    {"q": "How many requests can I make?", "a": "As many as you like. Standard works on one at a time and Pro on two. The rest wait in your queue, in the order you set."},
    {"q": "Will it work in our LMS?", "a": "Yes. Every course ships as a SCORM package and as a browser link. We test completion, score and resume before handover."},
    {"q": "What do you mean by \"immersive\"?", "a": "3D products your reps can turn and click, scenes they explore, and buyer conversations that react to their choices. It all runs in a browser, with no headset. Phones get a lighter version."},
    {"q": "Do you build AI roleplays?", "a": "Yes, as a request. We build practice scenarios in tools like Second Nature or Hyperbound, or inside the course itself."},
    {"q": "Who builds the courses?", "a": "A small studio with 10+ years in sales enablement. AI does the slow production work, and a person designs every scene and checks every build."},
    {"q": "How do revisions work?", "a": "We revise until it's right. Most pieces need one or two rounds."},
    {"q": "How does pausing work?", "a": "Billing runs in 31-day cycles. If you pause after 20 days, the other 11 days wait until you come back."},
    {"q": "Can I cancel?", "a": "Yes, any month, with no minimum term. You keep everything we delivered."},
    {"q": "Do you offer refunds?", "a": f"If you're not happy after the first week, you get {REFUND_PCT}% back. After that we don't refund, and we don't refund finished work."},
    {"q": "Why not hire an instructional designer?", "a": "A hire takes months to find and builds one course at a time in one style. A subscription starts this week, includes developers and 3D, and pauses when you're quiet."},
    {"q": "Why not use an agency?", "a": "Agencies usually quote $15,000–35,000 for a 15–20 minute module, then start a new quote for the next one. We charge one flat monthly fee."},
    {"q": "What don't you build?", "a": "Training for customers, partners or customer success, compliance courses, and live classroom delivery. We build for sales teams only."},
]

ICON = {
    "board": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 4v16M5.5 8h1.5M11 8h2M17 8h1.5M11 12h2"/></svg>',
    "price": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
    "fast": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/></svg>',
    "lms": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4"/></svg>',
    "cube": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',
    "key": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="5"/><path d="M11.5 11.5L21 2M17 6l3 3M15 8l2 2"/></svg>',
    "pause": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
    "shield": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    "phone": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/></svg>',
}

BENEFITS = [
    ("board", "Your request board", "Add and track every request on your own Trello board. Review links land right on the card."),
    ("price", "Fixed monthly price", "No quote per finished minute. The price is on this page and stays the same whatever you request."),
    ("fast", "A piece every 2–3 days", "Big courses arrive in reviewable pieces, so you see progress all week, not just at the end."),
    ("lms", "Plays in any LMS", "Every course ships as SCORM and a browser link. Completion and scores report back to your LMS."),
    ("cube", "Immersive, not slides", "3D product walkthroughs, scenes to explore and buyer conversations that react to choices. Not a 47-slide PDF with a quiz."),
    ("key", "100% yours", "You own every course and its source files, including after you cancel."),
]


def mailto(email, subject, fields):
    body = "".join(f"{f}: \n" for f in fields)
    return f"mailto:{email}?subject={quote(subject)}&body={quote(body)}"


def money(n):
    return f"${n:,}"


def home_page(c):
    S, esc = c["SITE"], c["esc"]
    book_mail = mailto(S["email"], "Intro call", ["Company", "Quota-carrying reps", "Next launch, kickoff or onboarding date", "Preferred times (with time zone)"])
    booking_url = S.get("booking_url") or ""
    run = "".join(f'<span class="h-marquee__item">{esc(r)}</span>' for r in REQUESTABLES)
    steps = [("Subscribe", "Pick a plan and request as many courses as you like. Your request board is ready the same day."),
             ("Request", "Send a deck, a launch page, a call recording or a Loom. We turn it into training your reps will play."),
             ("Receive", "A reviewable piece every 2–3 business days. A full 10–15 minute module in about two weeks, ready for your LMS.")]
    steps_html = "".join(f'<li class="h-step"><p class="h-step__n"><span>Step {i + 1:02d}</span><i>{["→", "+", "✓"][i]}</i></p><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(steps))
    benefits = "".join(f'<li class="h-benefit"><span class="h-benefit__icon">{ICON[k]}</span><h3>{t}</h3><p>{d}</p></li>' for k, t, d in BENEFITS)
    faqs = "".join(f'<details><summary>{esc(f["q"])}</summary><p>{esc(f["a"])}</p></details>' for f in HOME_FAQS)
    plans = [
        {"name": "Pilot", "badge": "Start here", "price": money(PRICES["pilot"]), "per": "one time", "line": "One course, start to finish, to see how we work.",
         "items": ["One 10–15 minute interactive module with an immersive scene", "Live in 10 business days", "SCORM package and browser link",
                   "Credited in full to month one if you subscribe within 30 days"], "cta": "Start a pilot", "cls": "pill--ink"},
        {"name": "Standard", "badge": "Most teams", "price": money(PRICES["standard"]), "per": "/ month", "line": "A steady stream of training, one request at a time.",
         "items": ["Unlimited requests in your queue", "1 request in production at a time", "About 20 finished minutes a month",
                   "A piece every 2–3 business days", "Your own Trello board", "SCORM package and browser link", "AI roleplays on request",
                   "Pause or cancel anytime"], "cta": "Book a call", "cls": "pill--lime", "feature": True},
        {"name": "Pro", "badge": "Launch-heavy teams", "price": money(PRICES["pro"]), "per": "/ month", "line": "Two requests in production at once, for launches and onboarding together.",
         "items": ["Everything in Standard", "2 requests in production at a time", "About 35 finished minutes a month"], "cta": "Book a call", "cls": "pill--ink"},
    ]
    plans_html = "".join(
        f'<article class="h-plan{" h-plan--feature" if p.get("feature") else ""}"><span class="h-plan__badge">{p["badge"]}</span><h3>{p["name"]}</h3>'
        f'<p class="h-plan__price">{p["price"]}<small>{p["per"]}</small></p><p class="h-plan__line">{p["line"]}</p>'
        f'<ul>{"".join(f"<li>{esc(i)}</li>" for i in p["items"])}</ul><a class="pill {p["cls"]}" href="#book">{p["cta"]}</a></article>' for p in plans)
    book_panel = (f'<iframe class="h-book__frame" src="{esc(booking_url)}" title="Book a 15-minute intro call" loading="lazy"></iframe>' if booking_url else
                  f'''<div class="h-book__card"><h3>Pick a time by email</h3><ol><li>Send us your company, rep count and next launch date.</li><li>We reply within one business day with three times.</li><li>15 minutes on your next launch, kickoff or onboarding wave.</li></ol>
<a class="pill pill--lime" href="{book_mail}">Email us to book a call <span class="arrow">→</span></a></div>''')

    url = S["url"] + "/"
    offers = [{"@type": "Offer", "name": "Pilot", "price": str(PRICES["pilot"]), "priceCurrency": "USD", "description": "One 10–15 minute interactive module, live in 10 business days. Credited to month one if you subscribe within 30 days."},
              {"@type": "Offer", "name": "Standard subscription", "price": str(PRICES["standard"]), "priceCurrency": "USD",
               "priceSpecification": {"@type": "UnitPriceSpecification", "price": str(PRICES["standard"]), "priceCurrency": "USD", "unitText": "MONTH"}, "description": "Unlimited requests, one in production at a time. Pause or cancel anytime."},
              {"@type": "Offer", "name": "Pro subscription", "price": str(PRICES["pro"]), "priceCurrency": "USD",
               "priceSpecification": {"@type": "UnitPriceSpecification", "price": str(PRICES["pro"]), "priceCurrency": "USD", "unitText": "MONTH"}, "description": "Unlimited requests, two in production at a time. Pause or cancel anytime."}]
    graph = [{"@type": "Service", "@id": url + "#service", "name": "Sales training subscription", "serviceType": "Custom e-learning for sales teams",
              "provider": {"@id": c["ORG_ID"]}, "areaServed": "Worldwide", "audience": {"@type": "BusinessAudience", "audienceType": "Sales enablement teams"},
              "description": S["description"], "offers": offers},
             c["faq_node"](HOME_FAQS, url)]

    main = f"""<div class="h">
<section class="h-hero" aria-labelledby="hero-h">
  <div class="wrap h-hero__grid">
    <div>
      <p class="h-eyebrow">E-learning for sales teams</p>
      <h1 class="h-hero__title" id="hero-h">Sales training, by <span class="hl">subscription</span>.</h1>
      <p class="h-hero__sub">Custom, interactive courses for your AEs, SDRs and SEs. Request as many as you like. Pause or cancel anytime.</p>
      <div class="h-hero__ctas"><a class="pill pill--lime" href="#pricing">See pricing <span class="arrow">→</span></a><a class="pill pill--line" href="/work/">Play a demo</a></div>
      <ul class="h-proofline"><li>Prices on this page</li><li>Works in any LMS</li><li>First piece in 2–3 days</li></ul>
    </div>
    <div class="h-hero__side">
      <a class="h-shot" href="/work/zero-energy/" target="_blank" rel="noopener" aria-label="Open Zero Energy, a 3D electric bus cutaway and high-voltage safety lab"><video autoplay muted loop playsinline preload="auto" poster="/work/img/zero-energy-hero.jpg" width="1280" height="800" aria-label="Zero Energy: a 3D electric school bus driving down a street and peeling open to show its 194 kWh battery packs and high-voltage cabling"><source src="/work/img/zero-energy-hero.mp4" type="video/mp4"></video><span class="h-shot__tag">Zero Energy · 3D EV cutaway &amp; safety lab</span></a>
      <a class="h-callcard" href="#book"><span class="h-callcard__dot">{ICON["phone"]}</span><span class="h-callcard__text"><b>Book a 15-min intro call</b><span>Bring your next launch or kickoff. We'll show what month one would build.</span></span><span class="h-callcard__go">Schedule now <span class="arrow">→</span></span></a>
    </div>
  </div>
</section>

<section class="h-sec h-sec--white" id="how" aria-labelledby="how-h">
  <div class="wrap">
    <div class="h-head"><div><p class="h-eyebrow">How it works</p><h2 class="h-title" id="how-h">Request it Monday. Review the first piece by <span class="hl">Thursday</span>.</h2></div></div>
    <ol class="h-steps">{steps_html}</ol>
    <div class="h-marquee" aria-label="What you can request"><div class="h-marquee__run">{run}{run}</div></div>
    <p class="h-more">See what a <a href="/custom-sales-elearning/">custom sales e-learning</a> build covers, or how we sequence <a href="/sales-onboarding-elearning/">sales onboarding e-learning</a> for new reps.</p>
  </div>
</section>

<section class="h-sec h-sec--ink" id="demos" aria-labelledby="demos-h">
  <div class="wrap">
    <div class="h-head"><div><p class="h-eyebrow">Don't take our word for it</p><h2 class="h-title" id="demos-h"><span class="hl">Play</span> a course before you talk to us.</h2></div></div>
    <div class="h-demos h-demos--4">
      <a class="h-demo" href="/work/zero-energy/" target="_blank" rel="noopener">
        <div class="h-demo__img"><img src="/work/img/zero-energy.jpg" alt="Zero Energy: a 3D cutaway of an electric school bus exposing twin 194 kWh battery packs, high-voltage cabling and callout labels" width="1400" height="875" loading="lazy"></div>
        <div class="h-demo__body"><h3>Zero Energy</h3><p>A 3D cutaway and high-voltage safety lab. Peel an electric bus to 194 kWh, drop 750V contactors, run LOTO and diagnose a live fault.</p><ul class="h-tags"><li>3D cutaway</li><li>Hands-on lab</li><li>12 min</li></ul><span class="h-demo__go">Open the lab <span class="arrow">→</span></span></div>
      </a>
      <a class="h-demo" href="/work/cold-steel/" target="_blank" rel="noopener">
        <div class="h-demo__img"><img src="/work/img/cold-steel.jpg" alt="Cold Steel: a first-person view of a stamping plant with a worker loading blanks and the mission HUD" width="1400" height="875" loading="lazy"></div>
        <div class="h-demo__body"><h3>Cold Steel</h3><p>A 3D plant walk. Reps find hand hazards, watch the work, pick the gloves and win a trial from safety and procurement.</p><ul class="h-tags"><li>3D simulation</li><li>Gamified</li><li>12 min</li></ul><span class="h-demo__go">Play the game <span class="arrow">→</span></span></div>
      </a>
      <a class="h-demo" href="/work/heuristic-hunt/" target="_blank" rel="noopener">
        <div class="h-demo__img"><img src="/work/img/heuristic-hunt.jpg" alt="Heuristic Hunt: Ewbo the robot on an isometric city map with ten levels" width="1400" height="875" loading="lazy"></div>
        <div class="h-demo__body"><h3>Heuristic Hunt</h3><p>A ten-level game with a robot coach. Learners tap, spot and fix a food-delivery app, one usability heuristic per level.</p><ul class="h-tags"><li>Microlearning</li><li>Gamified</li><li>10 levels</li></ul><span class="h-demo__go">Play the game <span class="arrow">→</span></span></div>
      </a>
      <a class="h-demo" href="/work/light-up-the-network/" target="_blank" rel="noopener">
        <div class="h-demo__img"><img src="/work/img/after-07b-boss-battle-clean.jpg" alt="The boss-battle deal in Light Up the Network" width="1400" height="875" loading="lazy"></div>
        <div class="h-demo__body"><h3>Light Up the Network</h3><p>A sales kickoff as a game: a 3D globe, buyer simulations and a boss-battle deal.</p><ul class="h-tags"><li>Sales kickoff</li><li>Gamified</li><li>45 min</li></ul><span class="h-demo__go">Play the demo <span class="arrow">→</span></span></div>
      </a>
      <a class="h-demo h-demo--all" href="/work/"><b>See all work →</b><span>Every demo plays in your browser, plus the before-and-after kickoff comparison.</span></a>
    </div>
    <p class="h-smallprint">We're new, so we show the work instead of logos.</p>
  </div>
</section>

<section class="h-sec" aria-label="About the studio">
  <div class="wrap h-studio">
    <p class="h-eyebrow">The studio</p>
    <div>
      <h2 class="h-studio__lead">Enablement Works builds interactive <span class="nowrap">e-learning</span> for sales teams, and <span class="hl">only</span> sales teams.</h2>
      <p class="h-studio__for">For AEs, SDRs and SEs.</p>
      <ul class="h-studio__facts">
        <li><b>10+ years in enablement</b><span>We've spent them building thoughtful products and engaging content.</span></li>
        <li><b>AI does the slow part</b><span>AI handles the production work. A person designs every scene and checks every build.</span></li>
        <li><b>Plays in any LMS</b><span>Every course ships as SCORM and a browser link, so it plays in whatever LMS you run.</span></li>
      </ul>
      <p class="h-studio__second">We take a small number of subscribers at a time, so your queue never backs up.</p>
      <div class="h-founder" hidden><!-- Founder block: switch on at the reveal. Photo, then: "Run by [Name], who has spent 10+ years in sales enablement, building thoughtful products and engaging content." and a LinkedIn link. --></div>
    </div>
  </div>
</section>

<section class="h-sec h-sec--white" id="benefits" aria-labelledby="ben-h">
  <div class="wrap">
    <div class="h-head"><div><p class="h-eyebrow">Membership benefits</p><h2 class="h-title" id="ben-h">Cheaper than an agency. <span class="hl">Faster</span> than a hire.</h2></div>
    <p class="h-lede">One flat monthly fee instead of per-minute agency quotes or a six-month search for an instructional designer.</p></div>
    <ul class="h-benefits">{benefits}</ul>
    <div class="h-compare"><p>20 interactive minutes cost about $12,000 at an agency. With us, that's one month of Standard.</p><div class="h-compare__nums"><s>Agency ≈ $12,000</s><b>Standard $4,500</b></div></div>
  </div>
</section>

<section class="h-sec h-sec--ink" aria-labelledby="work-h">
  <div class="wrap h-teaser">
    <div><p class="h-eyebrow">Recent work</p><h2 class="h-title" id="work-h">Built for launches, kickoffs and the first <span class="hl">90 days</span>.</h2>
    <p class="h-lede">Games, simulations and 3D walkthroughs, each playable in your browser.</p>
    <ul class="h-tags"><li>Sales kickoff</li><li>Product launch</li><li>Onboarding</li><li>Certification</li><li>Buyer simulation</li><li>3D walkthrough</li><li>Microlearning</li></ul></div>
    <a class="pill pill--lime" href="/work/">See the work <span class="arrow">→</span></a>
  </div>
</section>

<section class="h-sec" id="pricing" aria-labelledby="price-h">
  <div class="wrap">
    <div class="h-head"><div><p class="h-eyebrow">Pricing</p><h2 class="h-title" id="price-h">Start with one module. Keep going <span class="hl">by the month</span>.</h2></div>
    <p class="h-lede">Prices are public. No minimum term. Pause or cancel anytime.</p></div>
    <div class="h-plans">{plans_html}</div>
    <div class="h-terms">
      <div class="h-term"><span class="h-term__icon">{ICON["pause"]}</span><div><h3>Pause anytime</h3><p>Billing runs in 31-day cycles. Pause after 20 days and the other 11 wait for you.</p></div></div>
      <div class="h-term"><span class="h-term__icon">{ICON["shield"]}</span><div><h3>Try it for a week</h3><p>Not happy after the first week? Get {REFUND_PCT}% back, no questions asked.</p></div></div>
    </div>
    <p class="h-more">How the subscription compares with per-project pricing: <a href="/sales-elearning-subscription/">sales e-learning by subscription</a>.</p>
  </div>
</section>

<section class="h-sec h-sec--white" id="faq" aria-labelledby="faq-h">
  <div class="wrap h-faqgrid">
    <div><p class="h-eyebrow">FAQ</p><h2 class="h-title" id="faq-h">Questions heads of enablement <span class="hl">ask first</span>.</h2></div>
    <div class="h-faq">{faqs}</div>
  </div>
</section>

<section class="h-sec h-sec--ink" id="book" aria-labelledby="book-h">
  <div class="wrap h-book">
    <div><p class="h-eyebrow">Talk to us</p><h2 class="h-title" id="book-h">Book a 15&#8209;min <span class="hl">intro call</span>.</h2>
    <p class="h-lede">Bring your next launch, kickoff or onboarding wave. We'll show you what the first month would build.</p>
    <p class="h-book__alt">Prefer email? <a href="mailto:{S['email']}">{S['email']}</a></p></div>
    <div>{book_panel}</div>
  </div>
</section>
</div>"""
    return c["page"]("/", "Sales training, by subscription · Enablement Works", S["description"], main, graph, og_image="/og/home.png", tone="light")


GALLERY = [
    ("after-01-boot", "Boot sequence", "Reps pick a callsign, role and home region."),
    ("after-02-command-map", "Command map", "Five missions light up a dark globe."),
    ("after-03-predict-reveal", "Predict, then reveal", "Reps guess the market shift before they see it."),
    ("after-05-product-bay", "Product bay", "New hardware as 3D holograms with hotspots."),
    ("after-06-simulation", "Buyer simulation", "Branching conversations that react to choices."),
    ("after-08-dashboard", "Dashboard", "XP, badges, a skill radar and a quota meter."),
]


def work_page(c):
    S, esc = c["SITE"], c["esc"]
    gallery = "".join(f'<li><figure><img src="/work/img/{f}.jpg" alt="{esc(t)}: {esc(d)}" width="1400" height="875" loading="lazy"><figcaption><b>{esc(t)}</b>{esc(d)}</figcaption></figure></li>' for f, t, d in GALLERY)
    url = S["url"] + "/work/"
    trail = [("/", "Home"), ("/work/", "Work")]
    graph = [{"@type": "CollectionPage", "@id": url, "url": url, "name": "Enablement Works: sample work", "isPartOf": {"@id": c["WEB_ID"]},
              "hasPart": [{"@type": "LearningResource", "name": "Zero Energy", "url": S["url"] + "/work/zero-energy/", "learningResourceType": "Simulation",
                           "educationalUse": "Product and safety lab", "teaches": "Electric bus powertrain architecture, high-voltage lockout-tagout and HVIL fault diagnosis", "timeRequired": "PT12M", "isAccessibleForFree": True},
                          {"@type": "LearningResource", "name": "Light Up the Network", "url": S["url"] + "/work/light-up-the-network/", "learningResourceType": "Game",
                           "educationalUse": "Sales kickoff", "timeRequired": "PT45M", "isAccessibleForFree": True},
                          {"@type": "LearningResource", "name": "Cold Steel", "url": S["url"] + "/work/cold-steel/", "learningResourceType": "Game",
                           "educationalUse": "Sales simulation", "teaches": "Running a site safety assessment and defending the recommendation on total cost", "timeRequired": "PT12M", "isAccessibleForFree": True},
                          {"@type": "LearningResource", "name": "Heuristic Hunt", "url": S["url"] + "/work/heuristic-hunt/", "learningResourceType": "Game",
                           "educationalUse": "Microlearning", "teaches": "The 10 usability heuristics", "isAccessibleForFree": True},
                          {"@type": "LearningResource", "name": "Who Holds the Key?", "url": S["url"] + "/work/who-holds-the-key/", "learningResourceType": "Interactive course",
                           "educationalUse": "Explainer", "timeRequired": "PT13M", "isAccessibleForFree": True}]}, c["crumbs_node"](trail)]
    main = f"""<div class="h">
<section class="w-hero" aria-labelledby="work-h">
  <div class="wrap">
    <p class="h-eyebrow">Work</p>
    <h1 class="h-title" id="work-h">Play the <span class="hl">work</span>.</h1>
    <p class="h-lede">Every sample here runs in your browser and ships as SCORM for any LMS. Products, targets and buyers are invented, so we can show everything.</p>
  </div>
</section>

<section class="h-sec" style="padding-top:0" aria-labelledby="ze-h">
  <div class="wrap w-feature">
    <a class="h-shot" href="/work/zero-energy/" target="_blank" rel="noopener" aria-label="Open Zero Energy"><img src="/work/img/zero-energy.jpg" alt="Zero Energy: a 3D cutaway of an electric school bus exposing twin 194 kWh battery packs, high-voltage cabling and interactive callouts" width="1400" height="875"><span class="h-shot__tag">Click to play · opens in a new tab · best on a laptop · sound on</span></a>
    <div>
      <p class="h-eyebrow">3D cutaway · Hands-on lab</p>
      <h2 class="h-title" id="ze-h" style="font-size:clamp(32px,4vw,54px)">Zero Energy</h2>
      <p>A ten-stop 3D mechanism tour and high-voltage safety lab for an electric Type C school bus. Learners peel the body to inspect the twin 194 kWh packs, inverter and traction motor, then step through 12V contactor shutdown, a six-step Zero-Energy LOTO sequence with Live–Dead–Live meter checks, and an open-circuit HVIL fault.</p>
      <ul class="w-facts"><li><b>Length</b>About 12 minutes, 10 interactive stops</li><li><b>Audience</b>Dealer sales, service techs, fleet ops and first responders</li><li><b>Inside</b>3D body peel, 5 concept checks, 6-step LOTO lab, HVIL fault diagnosis, scorecard</li><li><b>Reports</b>SCORM 1.2 / xAPI JSON export, browser link</li></ul>
      <div class="w-ctas"><a class="pill pill--lime" href="/work/zero-energy/" target="_blank" rel="noopener">Open the lab <span class="arrow">→</span></a><a class="pill pill--line" href="#book-work">Want one like it?</a></div>
    </div>
  </div>
</section>

<section class="h-sec" style="padding-top:0" aria-labelledby="cs-h">
  <div class="wrap w-feature">
    <a class="h-shot" href="/work/cold-steel/" target="_blank" rel="noopener" aria-label="Play Cold Steel"><img src="/work/img/cold-steel.jpg" alt="Cold Steel: a first-person view of a stamping plant, with a worker loading blanks, a scanner pulse on the floor and the mission HUD" width="1400" height="875" loading="lazy"><span class="h-shot__tag">Click to play · opens in a new tab · best on a laptop · sound on</span></a>
    <div>
      <p class="h-eyebrow">3D simulation · Gamified</p>
      <h2 class="h-title" id="cs-h" style="font-size:clamp(32px,4vw,54px)">Cold Steel</h2>
      <p>A first-person plant walk for reps who sell safety products. Learners get one shift in a 3D stamping plant: scan for hand hazards, watch workers do the job, ask them questions and collect evidence. Then they pick the gloves for each crew and defend the choice to a safety manager and a buyer with a cheaper quote, against the clock.</p>
      <ul class="w-facts"><li><b>Length</b>About 12 minutes, built to replay</li><li><b>Audience</b>Reps who run site assessments or sell on total cost</li><li><b>Inside</b>A 3D plant, a sonar scanner, worker interviews, a glove loadout, a timed buyer meeting, three stars</li><li><b>Format</b>Runs in the browser, no install</li></ul>
      <div class="w-ctas"><a class="pill pill--lime" href="/work/cold-steel/" target="_blank" rel="noopener">Play the game <span class="arrow">→</span></a><a class="pill pill--line" href="#book-work">Want one like it?</a></div>
    </div>
  </div>
</section>

<section class="h-sec" style="padding-top:0" aria-labelledby="hh-h">
  <div class="wrap w-feature">
    <a class="h-shot" href="/work/heuristic-hunt/" target="_blank" rel="noopener" aria-label="Play Heuristic Hunt"><img src="/work/img/heuristic-hunt.jpg" alt="Heuristic Hunt: Ewbo the robot on an isometric city map, with level 1 ready to start" width="1400" height="875"><span class="h-shot__tag">Click to play · opens in a new tab · sound on</span></a>
    <div>
      <p class="h-eyebrow">Microlearning · Gamified</p>
      <h2 class="h-title" id="hh-h" style="font-size:clamp(32px,4vw,54px)">Heuristic Hunt</h2>
      <p>Ten buildings, ten usability heuristics, one food-delivery app. Ewbo, a robot coach, walks learners through a city map. In each level they tap, spot and fix a real-looking app screen, and Ewbo cheers or explains. Each heuristic earns a badge.</p>
      <ul class="w-facts"><li><b>Length</b>10 short levels, progress saved</li><li><b>Audience</b>Anyone who designs or sells software</li><li><b>Inside</b>A live phone to tap, XP, stars, badges, sound</li><li><b>Format</b>One HTML file, works on phones</li></ul>
      <div class="w-ctas"><a class="pill pill--lime" href="/work/heuristic-hunt/" target="_blank" rel="noopener">Play the game <span class="arrow">→</span></a><a class="pill pill--line" href="#book-work">Want one like it?</a></div>
    </div>
  </div>
</section>

<section class="h-sec" style="padding-top:0" aria-labelledby="lun-h">
  <div class="wrap w-feature">
    <a class="h-shot" href="/work/light-up-the-network/" target="_blank" rel="noopener" aria-label="Play Light Up the Network"><img src="/work/img/after-07b-boss-battle-clean.jpg" alt="The boss-battle deal in Light Up the Network" width="1400" height="875"><span class="h-shot__tag">Click to play · opens in a new tab</span></a>
    <div>
      <p class="h-eyebrow">Sales kickoff · Gamified</p>
      <h2 class="h-title" id="lun-h" style="font-size:clamp(32px,4vw,54px)">Light Up the Network</h2>
      <p>A telecom hardware maker's FY27 kickoff, built as a game. Reps power up a dark 3D globe mission by mission: the market shift, the targets, three new products, buyer simulations and a boss-battle deal with a CTO, CFO and procurement.</p>
      <ul class="w-facts"><li><b>Length</b>45–60 min, with resume</li><li><b>Audience</b>AEs and SEs</li><li><b>Inside</b>3D globe, simulations, lightning rounds</li><li><b>Reports</b>Score, status, every choice</li></ul>
      <div class="w-ctas"><a class="pill pill--lime" href="/work/light-up-the-network/" target="_blank" rel="noopener">Play the demo <span class="arrow">→</span></a><a class="pill pill--line" href="#book-work">Want one like it?</a></div>
    </div>
  </div>
</section>

<section class="h-sec" style="padding-top:0" aria-labelledby="whtk-h">
  <div class="wrap w-feature">
    <a class="h-shot" href="/work/who-holds-the-key/" target="_blank" rel="noopener" aria-label="Play Who Holds the Key?"><img src="/work/img/who-holds-the-key.jpg" alt="Who Holds the Key? An interactive course with a key-collecting progress bar and three reading levels" width="1400" height="875" loading="lazy"><span class="h-shot__tag">Click to play · opens in a new tab</span></a>
    <div>
      <p class="h-eyebrow">Explainer course · Three levels</p>
      <h2 class="h-title" id="whtk-h" style="font-size:clamp(32px,4vw,54px)">Who Holds the Key?</h2>
      <p>Did AI just break the internet's locks? A news-driven course that sorts fact from rumour, then teaches the maths behind encryption through six hands-on toys. Learners pick Plain English, Professional or Technical, and can switch at any time.</p>
      <ul class="w-facts"><li><b>Length</b>10–16 min, with resume</li><li><b>Audience</b>Anyone, at three depths</li><li><b>Inside</b>6 interactions, narration, 3 animated clips</li><li><b>Reports</b>Score, status, every answer</li></ul>
      <div class="w-ctas"><a class="pill pill--lime" href="/work/who-holds-the-key/" target="_blank" rel="noopener">Take the course <span class="arrow">→</span></a><a class="pill pill--line" href="#book-work">Want one like it?</a></div>
    </div>
  </div>
</section>

<section class="h-sec h-sec--ink" id="compare" aria-labelledby="cmp-h">
  <div class="wrap">
    <div class="h-head"><div><p class="h-eyebrow">Before and after</p><h2 class="h-title" id="cmp-h">Same kickoff. <span class="hl">Drag</span> to compare.</h2></div>
    <p class="h-lede">Left: seven slides and a three-question quiz. Right: the version reps played to the end.</p></div>
    <div class="w-compare" id="cmp">
      <img src="/work/img/after-06-simulation.jpg" alt="After: a branching buyer simulation" width="1400" height="875">
      <img class="w-compare__before" src="/work/img/before-quiz.jpg" alt="Before: a multiple-choice quiz slide" width="1400" height="875">
      <span class="w-compare__lab w-compare__lab--l">Before</span><span class="w-compare__lab w-compare__lab--r">After</span>
      <span class="w-compare__line"></span>
      <input type="range" min="0" max="100" value="50" aria-label="Move the divider between before and after">
    </div>
    <div class="w-compare-meta">
      <div><h3>Before: the slide course</h3><p>Seven slides and a three-question quiz. The kind most kickoffs ship.</p><a href="/work/sko-baseline/" target="_blank" rel="noopener">Open the slide course →</a></div>
      <div><h3>After: the game</h3><p>Five missions, buyer simulations and a boss battle, with the same facts inside.</p><a href="/work/light-up-the-network/" target="_blank" rel="noopener">Play the game →</a></div>
    </div>
  </div>
</section>

<section class="h-sec h-sec--white" aria-labelledby="gal-h">
  <div class="wrap">
    <div class="h-head"><div><p class="h-eyebrow">Inside the game</p><h2 class="h-title" id="gal-h">Six screens from <span class="hl">one course</span>.</h2></div></div>
    <ul class="w-gallery">{gallery}</ul>
  </div>
</section>

<section class="h-sec h-sec--ink" id="book-work" aria-labelledby="next-h">
  <div class="wrap h-teaser">
    <div><p class="h-eyebrow">Your turn</p><h2 class="h-title" id="next-h">Want one built from <span class="hl">your launch</span>?</h2>
    <p class="h-lede">New samples land here as we build them. The pilot gets you your own: one 10–15 minute module, live in 10 business days.</p></div>
    <a class="pill pill--lime" href="/#pricing">See pricing <span class="arrow">→</span></a>
  </div>
</section>
</div>
<script>
(function(){{var b=document.getElementById('cmp');if(!b)return;var r=b.querySelector('input');function s(){{b.style.setProperty('--pos',r.value+'%')}}r.addEventListener('input',s);s();}})();
</script>"""
    return c["page"]("/work/", "Sample work: playable sales training", "Playable samples of Enablement Works courses: a 3D electric-bus cutaway and high-voltage safety lab, a 3D plant-walk sales game, a ten-level usability game, a gamified sales kickoff, a three-level interactive explainer, and the same kickoff before and after.", main, graph, og_image="/og/work.png", current="/work/", tone="light")
