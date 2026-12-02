// All story, product, target and simulation content for LIGHT UP THE NETWORK.
// The company is never named. Numbers are FY27 planning assumptions for this kickoff, not market data.

export const GAME = {
  title: 'LIGHT UP THE NETWORK',
  subtitle: 'FY27 Sales Kickoff',
  commander: 'VEGA',
  passMark: 70,
};

export const ROLES = {
  AE: { id: 'AE', name: 'Account Executive', short: 'AE', blurb: 'You win the business case. Value, urgency and the economic buyer.' },
  SE: { id: 'SE', name: 'Sales Engineer', short: 'SE', blurb: 'You win the technical proof. Architecture, migration and risk.' },
};

// lat/lon of the hub node for each region
export const REGIONS = [
  { id: 'NA', name: 'North America', lat: 39.5, lon: -98.0, cities: [[40.7, -74.0], [41.9, -87.6], [34.0, -118.2], [29.8, -95.4], [43.7, -79.4], [47.6, -122.3], [33.7, -84.4], [19.4, -99.1]] },
  { id: 'LA', name: 'Latin America', lat: -15.0, lon: -55.0, cities: [[-23.5, -46.6], [-34.6, -58.4], [-33.4, -70.6], [4.7, -74.1], [-12.0, -77.0], [-22.9, -43.2]] },
  { id: 'EU', name: 'Europe', lat: 50.0, lon: 10.0, cities: [[51.5, -0.1], [48.9, 2.35], [52.5, 13.4], [40.4, -3.7], [41.9, 12.5], [59.3, 18.1], [52.2, 21.0], [53.3, -6.3]] },
  { id: 'MEA', name: 'Middle East & Africa', lat: 10.0, lon: 25.0, cities: [[25.2, 55.3], [24.7, 46.7], [30.0, 31.2], [-26.2, 28.0], [6.5, 3.4], [-1.3, 36.8], [33.6, -7.6]] },
  { id: 'APAC', name: 'Asia Pacific', lat: 20.0, lon: 105.0, cities: [[35.7, 139.7], [37.6, 127.0], [1.35, 103.8], [19.1, 72.9], [12.97, 77.6], [-33.9, 151.2], [22.3, 114.2], [31.2, 121.5], [-37.8, 145.0], [13.8, 100.5]] },
];

export const RANKS = [
  { xp: 0, name: 'Field Technician' },
  { xp: 900, name: 'Network Engineer' },
  { xp: 2000, name: 'Systems Architect' },
  { xp: 3300, name: 'Region Lead' },
  { xp: 4600, name: 'Network Commander' },
];

export const BADGES = [
  { id: 'first_light', name: 'First Light', icon: '✦', desc: 'Powered your home region.' },
  { id: 'signal', name: 'Signal Reader', icon: '◉', desc: 'Completed Mission 1: The Signal.' },
  { id: 'numbers', name: 'Number Cruncher', icon: '∑', desc: 'Scored 80%+ in the targets lightning round.' },
  { id: 'hardware', name: 'Hardware Whisperer', icon: '⬢', desc: 'Scanned every hotspot on all three platforms.' },
  { id: 'speed', name: 'Speed of Light', icon: '⚡', desc: 'Finished a lightning round with 15+ seconds left.' },
  { id: 'convo', name: 'Conversation Pro', icon: '❝', desc: 'Earned the best outcome in a buyer simulation.' },
  { id: 'objection', name: 'Objection Crusher', icon: '⛨', desc: '5 of 6 or better in the objection drill.' },
  { id: 'live', name: 'Live Wire', icon: '◎', desc: 'Launched a live AI role-play.' },
  { id: 'closer', name: 'Deal Closer', icon: '★', desc: 'Won the Metro Deal.' },
  { id: 'flawless', name: 'Flawless', icon: '♛', desc: 'Won the Metro Deal without losing credibility.' },
  { id: 'explorer', name: 'Explorer', icon: '✧', desc: 'Found all 6 signal boosters.' },
  { id: 'commander', name: 'Network Commander', icon: '⌬', desc: 'Lit up the whole network.' },
];

// Six hidden signal boosters. `where` is used by the screen that hosts each one.
export const BOOSTERS = [
  { id: 0, where: 'globe', hint: 'Somewhere very far south on the command map.' },
  { id: 1, where: 'm1', hint: 'Look closely at the last market shift.' },
  { id: 2, where: 'm2', hint: 'A quota calculator holds a secret number.' },
  { id: 3, where: 'm3', hint: 'One platform has a fourth hotspot.' },
  { id: 4, where: 'm4', hint: 'Something in the Simulation Bay is listening.' },
  { id: 5, where: 'hud', hint: 'The Commander\'s emblem responds to persistence.' },
];

// Fictional peers on the leaderboard
export const PEERS = [
  { name: 'NOVA', region: 'EU', xp: 5350, role: 'AE' },
  { name: 'RAZOR', region: 'NA', xp: 4720, role: 'SE' },
  { name: 'KESTREL', region: 'APAC', xp: 4180, role: 'AE' },
  { name: 'ATLAS-7', region: 'MEA', xp: 3560, role: 'SE' },
  { name: 'MERIDIAN', region: 'LA', xp: 2940, role: 'AE' },
  { name: 'HALO', region: 'APAC', xp: 2310, role: 'SE' },
  { name: 'VECTOR', region: 'NA', xp: 1720, role: 'AE' },
  { name: 'SABLE', region: 'EU', xp: 1180, role: 'AE' },
  { name: 'ORBIT', region: 'MEA', xp: 640, role: 'SE' },
  { name: 'PIXEL', region: 'LA', xp: 260, role: 'SE' },
];

export const SKILLS = [
  { id: 'why', name: 'Business Acumen' },
  { id: 'targets', name: 'Target Fluency' },
  { id: 'product', name: 'Product Knowledge' },
  { id: 'discovery', name: 'Discovery' },
  { id: 'objections', name: 'Objection Handling' },
  { id: 'exec', name: 'Executive Presence' },
];

// Mission list. weight = share of the final SCORM score.
export const MISSIONS = [
  { id: 'm1', num: 1, name: 'The Signal', topic: 'Why FY27 is different', region: null, weight: 10, mins: 8, skills: ['why'] },
  { id: 'm2', num: 2, name: 'Capacity Plan', topic: 'FY27 targets', region: null, weight: 15, mins: 8, skills: ['targets'] },
  { id: 'm3', num: 3, name: 'New Hardware', topic: 'Three new platforms', region: null, weight: 20, mins: 12, skills: ['product'] },
  { id: 'm4', num: 4, name: 'Simulation Bay', topic: 'Practise with buyers', region: null, weight: 25, mins: 15, skills: ['discovery', 'objections'] },
  { id: 'm5', num: 5, name: 'The Metro Deal', topic: 'Boss battle', region: null, weight: 30, mins: 10, skills: ['exec'] },
];

/* ---------------- MISSION 1: THE SIGNAL ---------------- */
export const M1 = {
  shifts: [
    {
      id: 'edge', kicker: 'SHIFT 01', title: 'Traffic is moving to the edge',
      question: 'By the end of FY28, what share of our customers\' traffic will be processed at the network edge rather than in central data centres?',
      unit: '%', min: 0, max: 100, step: 5, answer: 60, start: 30,
      reveal: 'Our planning assumption is about 60%, up from roughly 25% today. Video, gaming, AI inference and connected factories all need low latency, so processing moves closer to users.',
      sowhat: 'Edge sites were built for small boxes and small loads. They are about to run out of power and space.',
    },
    {
      id: 'power', kicker: 'SHIFT 02', title: 'Power is eating the budget',
      question: 'What share of a typical operator\'s network operating cost goes to energy?',
      unit: '%', min: 0, max: 60, step: 1, answer: 28, start: 10,
      reveal: 'We plan around 25 to 30%. Energy prices stayed high, and every new rack at the edge adds to the bill. Many operators now have board-level targets to cut energy per bit.',
      sowhat: 'A box that moves more traffic for fewer watts is not a spec. It is a budget line the CFO cares about.',
    },
    {
      id: 'p5g', kicker: 'SHIFT 03', title: 'Enterprises want their own networks',
      question: 'How many private 5G deals do we plan to win in FY27? (FY26: 9 deals)',
      unit: ' deals', min: 0, max: 60, step: 1, answer: 25, start: 9,
      reveal: '25 deals, nearly 3 times last year. Ports, factories, mines and campuses need wireless they can trust for robots and sensors. Wi-Fi drops; downtime costs them thousands per minute.',
      sowhat: 'A new buyer is in play: the operations director, not just the telecom team.',
    },
    {
      id: 'fibre', kicker: 'SHIFT 04', title: 'Fibre upgrades without the truck roll',
      question: 'What share of fibre homes in our markets still run on older GPON that will need an upgrade to 10G within five years?',
      unit: '%', min: 0, max: 100, step: 5, answer: 70, start: 40,
      reveal: 'About 70%. Operators must upgrade millions of homes to 10G without digging again or sending a technician to every house.',
      sowhat: 'Whoever makes the upgrade painless wins the next decade of the access network.',
      booster: true,
    },
  ],
  check: [
    {
      q: 'You are meeting a VP of Network Operations for the first time. Which opening is strongest?',
      options: [
        { t: '"Let me walk you through our new ER-800 edge router and its specs."', ok: false, why: 'Product-first. The buyer has not agreed there is a problem yet.' },
        { t: '"Your edge traffic is on track to more than double while your power budget stays flat. What happens to your cost per bit if that continues?"', ok: true, why: 'Problem-first. It names a shift they feel and makes the cost of doing nothing visible.' },
        { t: '"We are the market leader in edge routing, trusted by operators worldwide."', ok: false, why: 'A claim about us. Every vendor says this, so it does not differentiate.' },
      ],
    },
    {
      q: 'Which of these is the best summary of WHY FY27 is different?',
      options: [
        { t: 'We have three new products to sell.', ok: false, why: 'That is our news, not the buyer\'s reason to act.' },
        { t: 'Traffic is moving to the edge, power costs are capped, enterprises want private networks and fibre must go 10G. Old architectures cannot keep up.', ok: true, why: 'Four buyer-side shifts that create urgency.' },
        { t: 'Our competitors are discounting heavily, so we need to move fast.', ok: false, why: 'Competitive pressure is our problem, not the buyer\'s.' },
      ],
    },
  ],
};

/* ---------------- MISSION 2: CAPACITY PLAN ---------------- */
export const M2 = {
  targets: [
    { id: 'bookings', label: 'Bookings', from: 1.2, to: 1.5, prefix: '$', suffix: 'B', dec: 1, note: '+25% year on year' },
    { id: 'logos', label: 'New logos', from: 38, to: 55, prefix: '', suffix: '', dec: 0, note: '17 more new customers than FY26' },
    { id: 'p5g', label: 'Private 5G deals', from: 9, to: 25, prefix: '', suffix: '', dec: 0, note: 'Nearly 3x. The fastest-growing line' },
    { id: 'attach', label: 'Services attach', from: 22, to: 30, prefix: '', suffix: '%', dec: 0, note: 'Share of deals with managed services' },
  ],
  pillars: [
    { name: 'Edge refresh', share: 45, desc: 'Replace ageing edge routers with ER-800 at operator edge sites.' },
    { name: 'Private 5G', share: 20, desc: 'SC-5 small cells for ports, factories, campuses.' },
    { name: 'Fibre 10G', share: 25, desc: 'OLT-X upgrades for fibre operators.' },
    { name: 'Services', share: 10, desc: 'Assure managed operations attached to every deal.' },
  ],
  quota: { AE: 6.0, SE: 18.0, avgDeal: 1.2 }, // $M per head; SEs carry a pooled number across 3 AEs
  lightning: [
    { q: 'FY27 bookings target?', options: ['$1.2B', '$1.5B', '$1.8B'], a: 1 },
    { q: 'New logos target for FY27?', options: ['38', '45', '55'], a: 2 },
    { q: 'Private 5G deals target?', options: ['25', '9', '40'], a: 0 },
    { q: 'Services attach rate target?', options: ['22%', '30%', '50%'], a: 1 },
    { q: 'Bookings growth vs FY26?', options: ['+10%', '+25%', '+50%'], a: 1 },
    { q: 'Largest growth pillar by share of bookings?', options: ['Private 5G', 'Services', 'Edge refresh'], a: 2 },
    { q: 'FY26 private 5G deals?', options: ['9', '25', '3'], a: 0 },
    { q: 'Fibre 10G share of FY27 bookings plan?', options: ['10%', '25%', '45%'], a: 1 },
  ],
  lightningSeconds: 60,
};

/* ---------------- MISSION 3: NEW HARDWARE ---------------- */
export const PRODUCTS = [
  {
    id: 'er800', name: 'ER-800', full: 'ER-800 Edge Router', color: '#36e1ff',
    tagline: 'More traffic. Fewer watts. Same rack.',
    pain: 'Edge sites are out of power and space while traffic keeps growing.',
    buyer: 'VP Network Operations, CTO',
    hotspots: [
      { id: 'a', label: '400G ports', text: '36 ports of 400G in one rack unit. One box replaces three older ones at a typical edge site.', pos: [0.9, 0.18, 0.62] },
      { id: 'b', label: '35% less power', text: '35% less power per port than the previous generation. Across 300 edge sites that is a seven-figure energy saving each year.', pos: [-0.8, 0.2, 0.62] },
      { id: 'c', label: 'Zero-touch setup', text: 'Plugs in, phones home, configures itself. New sites go live in hours, not weeks, with no specialist on site.', pos: [0.0, 0.35, -0.4] },
      { id: 'd', label: 'Built-in 5G timing', text: 'Precision timing built in, so it can serve 5G radio sites without a separate timing box.', pos: [-1.3, -0.1, 0.0], booster: true },
    ],
    specs: { SE: 'Supports segment routing (SR-MPLS and SRv6), EVPN, and in-service software upgrades. Fits existing 600 mm racks.' },
  },
  {
    id: 'sc5', name: 'SC-5', full: 'SC-5 Small Cell', color: '#b98cff',
    tagline: 'Private 5G a plant manager can trust.',
    pain: 'Wi-Fi drops out on robots, vehicles and sensors. Downtime costs thousands per minute.',
    buyer: 'Operations / Plant Director, enterprise CIO',
    hotspots: [
      { id: 'a', label: 'Up in 30 minutes', text: 'Mount, power and go. Each cell is live in under 30 minutes and joins the network automatically.', pos: [0.0, 1.0, 0.4] },
      { id: 'b', label: 'Indoor and outdoor', text: 'Weather-sealed, so the same unit covers the warehouse floor and the yard outside.', pos: [0.55, 0.0, 0.3] },
      { id: 'c', label: 'Local core option', text: 'An optional on-site core keeps data inside the plant. Security teams like that, and latency stays low.', pos: [-0.55, -0.5, 0.3] },
    ],
    specs: { SE: 'Supports 5G standalone with network slicing, so robots, cameras and staff devices each get their own guaranteed lane.' },
  },
  {
    id: 'oltx', name: 'OLT-X', full: 'OLT-X Fibre Platform', color: '#4dffb0',
    tagline: '10G fibre without digging again.',
    pain: 'Millions of homes need a 10G upgrade without new fibre or a technician visit.',
    buyer: 'Head of Fibre Access, Network Planning',
    hotspots: [
      { id: 'a', label: 'Combo ports', text: 'Each port serves old GPON and new 10G homes on the same fibre. Upgrade one customer at a time, with no truck roll.', pos: [0.9, 0.3, 0.6] },
      { id: 'b', label: '2x density', text: 'Twice the subscribers per rack of the previous generation, so central offices free up space and power.', pos: [-0.9, 0.3, 0.6] },
      { id: 'c', label: 'Symmetrical 10G', text: '10 gigabits up and down, so operators can sell business-grade fibre on the same network as homes.', pos: [0.0, -0.6, 0.6] },
    ],
    specs: { SE: 'XGS-PON and GPON on the same port, with an upgrade path to 25G and 50G PON line cards.' },
  },
];

export const ASSURE = {
  name: 'Assure', desc: 'Managed operations service. 24/7 monitoring and AI fault prediction that fixes issues before customers notice. Attach it to every deal: it is how we hit 30% services attach.',
};

export const M3_LIGHTNING = {
  seconds: 45,
  items: [
    { pain: '"Our edge sites have no more power to give, and traffic keeps climbing."', a: 'er800' },
    { pain: '"Our robots lose Wi-Fi and the line stops."', a: 'sc5' },
    { pain: '"We need to sell 10G to homes without re-cabling streets."', a: 'oltx' },
    { pain: '"Opening a new edge site takes us six weeks of engineering."', a: 'er800' },
    { pain: '"Security will not let plant data leave the site."', a: 'sc5' },
    { pain: '"Our central offices are full. No room for more racks."', a: 'oltx' },
    { pain: '"Our 5G radios need precise timing at every edge site."', a: 'er800' },
    { pain: '"The port yard is too big and too wet for Wi-Fi."', a: 'sc5' },
  ],
  seExtra: [
    { q: 'An architect asks if ER-800 supports SRv6. Correct answer?', options: ['Yes, along with SR-MPLS and EVPN', 'No, only classic MPLS', 'Only with an extra licence card'], a: 0 },
    { q: 'What lets OLT-X upgrade homes one at a time on existing fibre?', options: ['A separate 10G chassis', 'Combo ports serving GPON and XGS-PON together', 'New fibre to every street'], a: 1 },
  ],
};

/* ---------------- MISSION 4: SIMULATION BAY ---------------- */
// Branching simulations. Each node: buyer line + choices. Choice: text, q (2 best, 1 ok, 0 poor), mood change, next node, coach feedback.
export const SIMS = {
  maya: {
    id: 'maya', roles: ['AE', 'SE'],
    buyer: { name: 'Maya Okafor', title: 'VP Network Operations', org: 'Regional mobile and fibre operator', initials: 'MO', hue: 190 },
    setting: 'First meeting, 30 minutes, video call. She took the meeting because a peer mentioned you. She is busy and sceptical.',
    goal: 'Get her to agree there is a problem worth solving and book a site assessment.',
    start: 'n1',
    nodes: {
      n1: { say: 'I have 25 minutes. My team said you wanted to talk about routers. We have routers.', choices: [
        { t: 'Totally fair. Before any routers: how are your edge sites coping with traffic growth this year?', q: 2, mood: 15, next: 'n2', fb: 'Good. You parked the product and opened her world.' },
        { t: 'Understood. Let me show you our new ER-800. It is 35% more efficient.', q: 0, mood: -15, next: 'n2b', fb: 'Product-first. She just told you she has routers.' },
        { t: 'We work with lots of operators like you. Can I share our company overview?', q: 1, mood: -5, next: 'n2b', fb: 'A company pitch spends her time on you, not her.' },
      ]},
      n2b: { say: 'Look, everyone has a more efficient box. Why should I care?', choices: [
        { t: 'You shouldn\'t, unless power and space at the edge are becoming a problem. Are they?', q: 2, mood: 15, next: 'n2', fb: 'Nice recovery. You turned it into a question about her.' },
        { t: 'Because ours is the most efficient on the market.', q: 0, mood: -10, next: 'n2', fb: 'Another claim. She asked why SHE should care.' },
        { t: 'Our customers save a lot of money.', q: 1, mood: 0, next: 'n2', fb: 'Vague. No number, no link to her situation.' },
      ]},
      n2: { say: 'Honestly? Traffic at the edge is up about 40% this year. Some sites are at their power limit. My CFO wants energy costs down, not up.', choices: [
        { t: 'If traffic keeps growing like that, what happens at those maxed-out sites in 18 months?', q: 2, mood: 15, next: 'n3', fb: 'Excellent. You let her say the cost of doing nothing out loud.' },
        { t: 'That is exactly what ER-800 solves. 35% less power per port.', q: 1, mood: 0, next: 'n3', fb: 'Too early. You jumped to the answer before she felt the problem.' },
        { t: 'Have you thought about just adding more power to those sites?', q: 0, mood: -10, next: 'n3', fb: 'You just suggested the expensive option she wants to avoid.' },
      ]},
      n3: { say: 'We would have to build new sites or upgrade power feeds. That is millions, and it takes a year or more of permits.', choices: [
        { t: 'So the real question is: can you fit three times the traffic in the same space and power envelope? That is the problem we have been solving with other operators.', q: 2, mood: 20, next: 'n4', fb: 'Strong. You framed the problem in her terms, then earned the right to talk about us.' },
        { t: 'Our ER-800 has 36 ports of 400G in one rack unit.', q: 1, mood: 5, next: 'n4', fb: 'Relevant fact, but you missed tying it to her millions and permits.' },
        { t: 'Building new sites might be your best option then.', q: 0, mood: -15, next: 'n4', fb: 'You just argued against yourself.' },
      ]},
      n4: { say: 'OK, I\'m listening. But we tried a "replace everything" project three years ago. It was painful.', choices: [
        { t: 'That makes sense. What would a low-risk first step have to look like for your team to try it?', q: 2, mood: 15, next: 'n5', fb: 'Great discovery. Let her design the safe path.' },
        { t: 'This time will be different, I promise.', q: 0, mood: -15, next: 'n5', fb: 'A promise is not evidence.' },
        { t: 'Zero-touch setup means sites come up in hours, so it is far less painful.', q: 1, mood: 5, next: 'n5', fb: 'Good proof point, but ask about her concern before answering it.' },
      ]},
      n5: { say: 'Start with a few of the worst sites. Prove the power savings with real numbers before anyone talks about a big rollout.', choices: [
        { t: 'Let\'s do that. A free assessment of your 10 most constrained sites, with the power and space numbers your CFO will want. Can we book it for next week?', q: 2, mood: 20, next: 'end', fb: 'Clear, specific next step tied to her CFO. That is a win.' },
        { t: 'Great. I\'ll send some brochures over.', q: 0, mood: -15, next: 'end', fb: 'Brochures are not a next step. You lost momentum.' },
        { t: 'Sounds good. I\'ll follow up in a few weeks.', q: 1, mood: -5, next: 'end', fb: 'Vague follow-up. Lock a date while she is engaged.' },
      ]},
    },
    outcomes: [
      { min: 80, title: 'Site assessment booked', text: 'Maya books the assessment and invites her energy lead. You are in.', best: true },
      { min: 50, title: 'Maybe later', text: 'Maya is polite but non-committal. "Send me something." The deal is not dead, but it is cold.' },
      { min: 0, title: 'Door closed', text: 'Maya ends the call early. "We are fine with what we have."' },
    ],
  },
  daniel: {
    id: 'daniel', roles: ['AE'],
    buyer: { name: 'Daniel Reyes', title: 'Director of Port Operations', org: 'Container port, 2 terminals', initials: 'DR', hue: 270 },
    setting: 'He reached out after a Wi-Fi outage stopped automated cranes for 40 minutes last month.',
    goal: 'Find the business impact and position a private 5G pilot.',
    start: 'n1',
    nodes: {
      n1: { say: 'We had a Wi-Fi meltdown last month. Cranes stopped. I need it fixed. What do you have?', choices: [
        { t: 'I\'m sorry, that sounds painful. When the cranes stopped for 40 minutes, what did that cost you?', q: 2, mood: 15, next: 'n2', fb: 'Great. Quantify the pain before you prescribe.' },
        { t: 'Our SC-5 small cells give you private 5G. Much more reliable than Wi-Fi.', q: 1, mood: 0, next: 'n2', fb: 'Right product, but you skipped the impact.' },
        { t: 'Have you tried adding more Wi-Fi access points?', q: 0, mood: -15, next: 'n2', fb: 'You just suggested a cheaper fix that is not ours.' },
      ]},
      n2: { say: 'Ships wait, berth fees stack up. Roughly 15,000 dollars an hour, plus the knock-on delays. And it happens a few times a quarter.', choices: [
        { t: 'So it costs maybe 200,000 dollars or more a year, and it will grow as you automate more. Is the board pushing more automation?', q: 2, mood: 20, next: 'n3', fb: 'Excellent. You did the maths with him and linked it to his future.' },
        { t: 'Wow, that\'s a lot. Our solution can fix that.', q: 1, mood: 0, next: 'n3', fb: 'You left the number on the table. Make it concrete.' },
        { t: 'Ports always have some downtime though.', q: 0, mood: -15, next: 'n3', fb: 'You just normalised his problem.' },
      ]},
      n3: { say: 'Yes. We plan to double automated vehicles next year. IT says private 5G is complicated and our team cannot run a mobile network.', choices: [
        { t: 'That is a real concern. What if the network ran itself? Cells go live in 30 minutes and our Assure team monitors it 24/7.', q: 2, mood: 15, next: 'n4', fb: 'You answered the concern with proof AND attached services.' },
        { t: 'It\'s not that complicated, honestly.', q: 0, mood: -10, next: 'n4', fb: 'Dismissing IT\'s concern makes IT your enemy.' },
        { t: 'We have lots of training courses for your team.', q: 1, mood: 0, next: 'n4', fb: 'Training helps, but he wants less work, not more.' },
      ]},
      n4: { say: 'Security will ask where our data goes. Cameras, crane telemetry. That cannot leave the port.', choices: [
        { t: 'It doesn\'t have to. With the local core option, all data stays on site. Shall we bring your security lead into the next call?', q: 2, mood: 20, next: 'end', fb: 'Answered and expanded the buying group. Textbook.' },
        { t: 'Our cloud is very secure.', q: 0, mood: -15, next: 'end', fb: 'He just said it cannot leave the port.' },
        { t: 'I\'ll check with our engineers and get back to you.', q: 1, mood: -5, next: 'end', fb: 'Safe, but you know the answer: local core.' },
      ]},
    },
    outcomes: [
      { min: 80, title: 'Pilot approved in principle', text: 'Daniel wants a pilot on Terminal 2 and adds his security and IT leads to the next meeting.', best: true },
      { min: 50, title: 'Interested, not convinced', text: 'Daniel asks for a proposal but plans to "also talk to the Wi-Fi vendor".' },
      { min: 0, title: 'Back to Wi-Fi', text: 'Daniel decides to add more access points. Problem not solved, deal lost.' },
    ],
  },
  sam: {
    id: 'sam', roles: ['SE'],
    buyer: { name: 'Sam Lee', title: 'Principal Network Architect', org: 'National fibre operator', initials: 'SL', hue: 150 },
    setting: 'Technical deep dive after a promising first meeting. Sam will design the upgrade and is wary of risk.',
    goal: 'Prove that OLT-X can upgrade homes to 10G without disruption, and agree a lab trial.',
    start: 'n1',
    nodes: {
      n1: { say: 'Your AE says you can upgrade us to 10G without disruption. Every vendor says that. Convince me.', choices: [
        { t: 'Fair challenge. Before I do: what does "disruption" mean for you? Truck rolls, outages, or re-cabling?', q: 2, mood: 15, next: 'n2', fb: 'Clarify the success criteria before you prove anything.' },
        { t: 'OLT-X combo ports run GPON and XGS-PON on the same fibre. Here is the datasheet.', q: 1, mood: 5, next: 'n2', fb: 'Correct, but you answered before you knew what he fears.' },
        { t: 'Trust me, we have done this many times.', q: 0, mood: -15, next: 'n2', fb: 'Architects do not trust; they verify.' },
      ]},
      n2: { say: 'All three. We have 2 million GPON homes. I cannot send a technician to each one or take whole neighbourhoods offline.', choices: [
        { t: 'Then the combo port is the key. Old and new homes share the same port, so you upgrade one home at a time, only when they buy 10G. No forced migration.', q: 2, mood: 20, next: 'n3', fb: 'Clear mechanism tied directly to his constraint.' },
        { t: 'You could migrate a neighbourhood per night during maintenance windows.', q: 0, mood: -15, next: 'n3', fb: 'That is exactly the disruption he wants to avoid.' },
        { t: 'Our platform has 2x density, so you will save space too.', q: 1, mood: 0, next: 'n3', fb: 'True, but off-topic. Stay on his concern.' },
      ]},
      n3: { say: 'And when 10G isn\'t enough? I don\'t want another chassis swap in five years.', choices: [
        { t: 'Same chassis takes 25G and 50G PON line cards later. Your upgrade path is a card swap, not a forklift.', q: 2, mood: 20, next: 'n4', fb: 'You de-risked the future, which architects value most.' },
        { t: '10G will be enough for a long time.', q: 0, mood: -15, next: 'n4', fb: 'He just told you he plans further ahead than that.' },
        { t: 'I would need to check the roadmap.', q: 1, mood: -5, next: 'n4', fb: 'Know your upgrade path. It is a top architect question.' },
      ]},
      n4: { say: 'OK. I\'d need to see it in our lab with our own home routers before I recommend it.', choices: [
        { t: 'Agreed. Let\'s define the test plan together: your 5 most common home routers, mixed GPON and 10G, and a pass/fail list you sign off. Two weeks?', q: 2, mood: 20, next: 'end', fb: 'Joint success criteria make the trial winnable. Excellent.' },
        { t: 'We can ship a unit. Let us know how it goes.', q: 0, mood: -10, next: 'end', fb: 'An unmanaged trial is how deals die quietly.' },
        { t: 'Sure, I\'ll ask my manager about trial units.', q: 1, mood: -5, next: 'end', fb: 'Take ownership of the trial design.' },
      ]},
    },
    outcomes: [
      { min: 80, title: 'Lab trial agreed', text: 'Sam signs off a two-week lab trial with joint pass/fail criteria. Technical win in sight.', best: true },
      { min: 50, title: 'Shortlisted', text: 'Sam keeps you on the shortlist but plans a bake-off with two other vendors.' },
      { min: 0, title: 'Not recommended', text: 'Sam tells the CTO the risk is too high. Deal stalls.' },
    ],
  },
};

export const OBJECTIONS = [
  { o: '"Your price is 20% higher than the competitor."', options: [
    { t: 'We can match their price.', ok: false },
    { t: 'Compare the five-year cost: 35% less power per port and fewer boxes. Shall we model it on your sites?', ok: true },
    { t: 'Quality costs more.', ok: false } ] },
  { o: '"We just bought new routers two years ago."', options: [
    { t: 'Then you know what your edge sites cost to run. Which sites are hitting power limits first?', ok: true },
    { t: 'They are already out of date.', ok: false },
    { t: 'OK, maybe we can talk in a few years.', ok: false } ] },
  { o: '"Private 5G sounds expensive and complicated."', options: [
    { t: 'It\'s cheaper than you think.', ok: false },
    { t: 'What does an hour of downtime cost you today? Let\'s compare that to a pilot.', ok: true },
    { t: 'Everyone is doing it now.', ok: false } ] },
  { o: '"We prefer to stay with our current vendor."', options: [
    { t: 'Makes sense; switching has risk. What would they need to fix for you to stay happy?', ok: true },
    { t: 'Our product is better than theirs.', ok: false },
    { t: 'Their support is terrible, I\'ve heard.', ok: false } ] },
  { o: '"We don\'t have budget this year."', options: [
    { t: 'Can we get a discount approved for you?', ok: false },
    { t: 'Understood. If the energy savings paid for the project inside 18 months, would that change the budget conversation?', ok: true },
    { t: 'Let me know when budget opens up.', ok: false } ] },
  { o: '"Send me a proposal and I\'ll look at it."', options: [
    { t: 'Will do, I\'ll send it today.', ok: false },
    { t: 'Happy to. So it\'s useful, can we spend 20 minutes agreeing what it must prove and who else will review it?', ok: true },
    { t: 'Our proposals are usually 40 pages.', ok: false } ] },
];

/* ---------------- MISSION 5: BOSS BATTLE ---------------- */
export const BOSS = {
  codename: 'ATLAS',
  deal: 'ATLAS: regional operator choosing its edge and fibre partner for 5 years',
  value: 18, // $M
  stakeholders: [
    { id: 'cto', name: 'Priya Nair', title: 'CTO', initials: 'PN', hue: 190, hp: 100, rounds: [
      { say: 'We need to triple edge capacity in 3 years. Our sites have no spare power. Why is your answer better than building new sites?', options: [
        { t: 'PLAY CARD: ER-800, 36 x 400G in one rack unit at 35% less power per port. Triple capacity inside the power you already have.', dmg: 40, card: true },
        { t: 'Our engineering team is the best in the industry.', dmg: -10 },
        { t: 'PLAY CARD: SC-5 small cells go live in under 30 minutes.', dmg: 5, card: true } ] },
      { say: 'And who runs 300 sites? My team is already stretched.', options: [
        { t: 'Zero-touch setup brings sites up in hours, and Assure watches them 24/7 with AI fault prediction.', dmg: 35, card: true },
        { t: 'You could hire more engineers.', dmg: -15 },
        { t: 'PLAY CARD: OLT-X serves twice the subscribers per rack.', dmg: 5, card: true } ] },
      { say: 'Our fibre side also needs a 10G plan. Can you do both without two separate projects?', options: [
        { t: 'Yes. OLT-X combo ports upgrade homes one at a time on existing fibre, under the same Assure service and one operations team.', dmg: 35, card: true },
        { t: 'Let\'s focus on routers first and talk fibre next year.', dmg: -10 },
        { t: 'PLAY CARD: ER-800 has precision 5G timing built in.', dmg: 5, card: true } ] },
    ]},
    { id: 'cfo', name: 'Tom Becker', title: 'CFO', initials: 'TB', hue: 40, hp: 100, rounds: [
      { say: 'Your bid is 18 million. The other vendor is at 15. Explain the 3 million.', options: [
        { t: 'Look at five-year cost, not price. Energy is about 28% of your network opex. 35% less power per port across 300 sites more than covers the gap.', dmg: 45, card: true },
        { t: 'We can probably discount to 15.', dmg: -20 },
        { t: 'PLAY CARD: SC-5 has a local core option that keeps data on site.', dmg: -5, card: true } ] },
      { say: 'What happens if we just wait a year and decide in FY28?', options: [
        { t: 'Your edge traffic grows about 40% while you wait, and the maxed-out sites need new power feeds: millions and a year of permits. Waiting is the expensive option.', dmg: 40, card: true },
        { t: 'Prices might go up next year.', dmg: 5 },
        { t: 'That\'s fine, we\'ll still be here.', dmg: -15 } ] },
      { say: 'I need this to pay back fast. What can you commit to?', options: [
        { t: 'Phase 1 is your 10 worst sites. We agree measured power savings as the success metric before phase 2 is released.', dmg: 35 },
        { t: 'Our customers usually see payback eventually.', dmg: -10 },
        { t: 'We can add free training.', dmg: 5 } ] },
    ]},
    { id: 'proc', name: 'Lena Hoff', title: 'Head of Procurement', initials: 'LH', hue: 330, hp: 100, rounds: [
      { say: 'Final round. I need 15% off or we go with the other vendor today.', options: [
        { t: 'Our price reflects a lower five-year cost your CFO has seen. I can\'t move 15%, but if you sign this quarter I can include Assure for the first year.', dmg: 45 },
        { t: 'OK, 15% off. Deal.', dmg: -25 },
        { t: 'Then go with them.', dmg: -20 } ] },
      { say: 'Your contract makes us carry all the risk if the savings don\'t show up.', options: [
        { t: 'Fair point. Let\'s tie phase 2 release to the measured savings from phase 1. Shared risk, shared upside.', dmg: 40 },
        { t: 'That\'s our standard contract.', dmg: -10 },
        { t: 'The savings will definitely show up.', dmg: 0 } ] },
      { say: 'Why should we trust a 5-year partnership with you?', options: [
        { t: 'Your CTO has a 3-year capacity plan, your CFO has a measured payback, and you have phased risk. Shall we schedule signature for Friday?', dmg: 45 },
        { t: 'We\'re a big company, we won\'t disappear.', dmg: 5 },
        { t: 'Our other customers trust us.', dmg: 10 } ] },
    ]},
  ],
  credibility: 3,
};

/* ---------------- NARRATION ---------------- */
// Narrator VO lines. File: audio/vo/<id>.mp3. Captions always shown. Callsign is never spoken.
export const VO = {
  boot_01: 'Network Operations Centre online. Good to have you, Operator.',
  boot_02: 'I\'m Vega, your mission commander for fiscal twenty-seven. Right now, our network is dark. By the end of this kickoff, you will have lit up every region on the map.',
  boot_callsign: 'First things first. Every operator needs a callsign. Choose yours.',
  boot_role: 'Now your role. Account Executives win the business case. Sales Engineers win the technical proof. Together, you win the deal.',
  boot_region: 'Last one. Pick your home region. That is where your first light goes on.',
  boot_ready: 'Callsign confirmed. Systems green. Let\'s light it up.',
  hub_intro: 'This is the command map. Five missions. Each one powers part of the network. And there are hidden signal boosters out there, if you have sharp eyes.',
  hub_return: 'Welcome back, Operator. The network remembers where you left off.',
  m1_intro: 'Mission one. The Signal. Before we talk targets or products, you need to understand why this year is different. Our buyers\' world is shifting under their feet.',
  m1_predict: 'Make your call first. Then I will show you what\'s really happening.',
  m1_outro: 'That\'s the signal. Traffic is moving to the edge, power is eating budgets, and enterprises want their own networks. Every conversation you have this year starts there.',
  m2_intro: 'Mission two. Capacity Plan. These are the numbers we are building toward. Learn them cold. You will need them in the field, and in the finale.',
  m2_lightning: 'Lightning round. Sixty seconds. Spot the right number. Go.',
  m2_outro: 'Targets locked. Your quota meter is now live on the dashboard.',
  m3_intro: 'Mission three. New Hardware. Three new platforms ship this year. Scan each one, and find out what problem it solves, not just what it does.',
  m3_lightning: 'Match each buyer\'s pain to the right platform. The clock is running.',
  m3_outro: 'Hardware briefing complete. Remember: lead with the problem, land with the product.',
  m4_intro: 'Mission four. Simulation Bay. Time to practise. Real buyers, real pressure. Every choice you make changes where the conversation goes.',
  m4_objections: 'Objection drill. Fifteen seconds each. Trust your instincts.',
  m4_live: 'Want the real thing? Launch a live AI role-play. Your buyer will talk back.',
  m4_outro: 'Strong work in the bay. Your conversations are getting sharper.',
  m5_intro: 'Final mission. The Metro Deal. A regional operator is choosing its edge partner for the next five years. The CTO, the CFO and procurement are all in the room. Everything you have learned comes down to this.',
  m5_cfo: 'The CTO is with you. Now the CFO. He only speaks one language: money.',
  m5_proc: 'Last stand. Procurement wants to squeeze you. Hold your value.',
  m5_win: 'Deal signed. That is the biggest win on the board this year.',
  m5_lose: 'We lost this one. Regroup, review your briefings, and run it again. Real operators don\'t quit after one call.',
  final_01: 'Every region is online. Look at that network, Operator.',
  final_02: 'That is what fiscal twenty-seven looks like when we execute. Now go and do it for real.',
  booster: 'Signal booster found. Bonus XP.',
  levelup: 'Rank up. Nice work, Operator.',
};

// Second Nature live role-play links. Filled in by the Second Nature setup; empty url = button shows "coming soon".
export const LIVE_ROLEPLAYS = [
  { id: 'sn_maya', title: 'Discovery: VP Network Operations', persona: 'Maya Okafor', url: 'https://app.secondnature.ai/course/159e0804-ed7d-44c0-aa59-3d39bf5d3b81' },
  { id: 'sn_daniel', title: 'Private 5G: Director of Port Operations', persona: 'Daniel Reyes', url: 'https://app.secondnature.ai/course/159e0804-ed7d-44c0-aa59-3d39bf5d3b81' },
  { id: 'sn_cfo', title: 'Business case: Operator CFO', persona: 'Tom Becker', url: 'https://app.secondnature.ai/course/159e0804-ed7d-44c0-aa59-3d39bf5d3b81' },
];
