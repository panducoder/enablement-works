/* GUARDIAN OPS · Mission 01 COLD STEEL · mission content (v2: shorter text).
   Everything here is fictional scenario data. Glove options are generic types, not real
   products, and the hazard-to-protection rules are illustrative. */
window.GD = {
  site: { workersPerYearShifts: 240, injuryCost: 14000, engControlCost: 9000, injuryReduction: 0.8, savingsTarget: 80000, savingsStar: 40000 },

  categories: [
    { id: "cut", label: "Cut", color: "#ff6b4a" },
    { id: "crush", label: "Crush / impact", color: "#f08ad8" },
    { id: "abrasion", label: "Abrasion", color: "#e0b341" },
    { id: "grip", label: "Oily grip", color: "#4ac6b7" },
    { id: "chem", label: "Chemical", color: "#9be35a" },
    { id: "heat", label: "Heat", color: "#ff8f3a" },
    { id: "none", label: "Not a hand hazard", color: "#8c9aa8" }
  ],
  severities: ["Moderate", "High", "Critical"],

  /* x = west(-)/east(+), z = north(-)/south(+). y = marker height. */
  hazards: [
    { id: "h_coil", short: "Coil straps", cat: "cut", sev: "High", x: -26, z: -12.5, y: 1.2, task: "t_blank",
      see: "Cut steel straps curl off the coil.", miss: "A coil strap snaps and opens a palm. Week 3." },
    { id: "h_edges", short: "Blank edges", cat: "cut", sev: "Critical", x: -22, z: -8.2, y: 1.1, task: "t_blank",
      see: "Fresh blanks. Sharp edges, visible burr.", miss: "A burr slices through the glove at the thumb. Six stitches. Week 2." },
    { id: "h_jam", short: "Jam clearing", cat: "crush", sev: "Critical", x: -8, z: -10.4, y: 1.3, task: "t_jam",
      see: "Press 2 die opening. A misfed part is stuck.", miss: "Bare hand in the die, no lockout. Crush injury, lost time. Week 5." },
    { id: "h_oil", short: "Oily panels", cat: "grip", sev: "Critical", x: 7, z: -12, y: 1.1, task: "t_unload",
      see: "Panels come off oily, edges out.", miss: "An oily panel slips. Fingers laid open on the edge. Week 1." },
    { id: "h_lube", short: "Drawing compound", cat: "chem", sev: "Moderate", x: 3, z: -8.6, y: 1.0, hidden: true, task: "t_unload",
      see: "Drawing-compound drum. Slick floor.", miss: "Compound soaks through knit gloves. Skin irritation within a month." },
    { id: "h_forearm", short: "Bare forearms", cat: "cut", sev: "Critical", x: 20.6, z: 1, y: 1.5, hidden: true, task: "t_rack",
      see: "Deep racks. Arms reach past the glove cuff.", miss: "A bare forearm drags across a panel edge. The glove was fine. Week 4." },
    { id: "h_abrasion", short: "Panel wear", cat: "abrasion", sev: "Moderate", x: 16, z: -1, y: 1.0, task: "t_rack",
      see: "Panels slide across palms all shift.", miss: "Fingertips wear through by lunch. Cut protection gone." },
    { id: "h_die", short: "Swinging die", cat: "crush", sev: "High", x: -22, z: 6, y: 2.1, task: "t_die",
      see: "A 2-tonne die swings on the hook.", miss: "The die swings into a setter's hand. Broken bone. Week 6." }
  ],
  decoys: [
    { id: "d_guard", short: "Guarded conveyor", x: -4, z: -12, y: 1.6, see: "Fully guarded conveyor. Interlocked gate." },
    { id: "d_eyewash", short: "Eyewash station", x: -2, z: 19.5, y: 1.3, see: "Eyewash station. Inspected last week." },
    { id: "d_forklift", short: "Parked forklift", x: 25, z: -8, y: 1.2, see: "Parked forklift. Forks down, key out." }
  ],

  /* dexMin: below this dexterity, workers take the glove off. */
  tasks: [
    { id: "t_blank", short: "Blank loader", name: "Load blanks into Press 1", workers: 10, x: -20.3, z: -7.8, face: -1.57, anim: "lift", zone: "press", dexMin: 2,
      card: { freq: "Every 12 s", moves: "Lifts sharp blanks", issue: "Gloves cut at the thumb" },
      q: [["good", "When do these gloves let you down?", "The burrs. They catch at the thumb and the glove opens."], ["leading", "These gloves are fine, right?", "Yeah, fine I guess."], ["closed", "Gloves all shift?", "Yes."]] },
    { id: "t_jam", short: "Press 2 operator", name: "Clear jams at Press 2", workers: 6, x: -8, z: -8.9, face: 3.14, anim: "reach", zone: "press", dexMin: 4,
      card: { freq: "8–15 jams a shift", moves: "Reaches into the die", issue: "Strips gloves. No lockout." },
      q: [["good", "Walk me through a jam.", "Gloves off, thirty seconds. Lockout takes five minutes. Everyone does it."], ["leading", "You always lock out, right?", "Uh. Mostly."], ["closed", "How many jams a shift?", "Ten. Fifteen."]], evidence: "e_quote_jam" },
    { id: "t_unload", short: "Panel unloader", name: "Unload oily panels", workers: 12, x: 7, z: -10.3, face: 3.14, anim: "lift", zone: "press", dexMin: 2,
      card: { freq: "Every 15 s", moves: "Grabs oily edges", issue: "Grip goes slick" },
      q: [["good", "What's hardest about these panels?", "Oil makes the coating slick. You grip harder, then the edge gets you."], ["leading", "Grip's good on these, isn't it?", "It's okay."], ["closed", "Is the oil a problem?", "Sometimes."]], evidence: "e_quote_unload" },
    { id: "t_rack", short: "Racking crew", name: "Rack finished panels", workers: 14, x: 19.2, z: 1, face: 1.57, anim: "reach", zone: "rack", dexMin: 2,
      card: { freq: "All shift", moves: "Reaches deep into racks", issue: "Forearms bare" },
      q: [["good", "Where do people get hurt here?", "The forearm. Reaching to the back. Three of us last year."], ["leading", "Gloves protect you well here?", "Yeah, they're fine."], ["closed", "Ever been cut?", "Once."]], evidence: "e_quote_rack" },
    { id: "t_inspect", short: "Inspector", name: "Inspect panel surfaces", workers: 8, x: 12, z: 8.5, face: 3.14, anim: "inspect", zone: "inspect", dexMin: 5,
      card: { freq: "Every panel", moves: "Feels for dents", issue: "Takes gloves off" },
      q: [["good", "How do you check a panel?", "Can't feel a dent through these. So they come off."], ["leading", "Gloves stay on for this, yes?", "Yes, sure."], ["closed", "Like your gloves?", "They're okay."]], evidence: "e_quote_inspect" },
    { id: "t_die", short: "Die setter", name: "Die change", workers: 4, x: -20.3, z: 7.6, face: -2.33, anim: "guide", zone: "die", dexMin: 2,
      card: { freq: "2–3 changes a shift", moves: "Guides a swinging die", issue: "Knuckles exposed" },
      q: [["good", "What goes wrong on a die change?", "The die swings. You put a hand out. Knuckles take it."], ["leading", "Leather's enough, right?", "Leather's fine."], ["closed", "How heavy?", "Two, three tonnes."]] }
  ],

  intel: [
    { id: "i_log", short: "Safety board", x: -8, z: 19.5, y: 1.7, evidence: "e_log", text: "Injury log: 7 cuts in 12 months. 3 forearms at racking. 2 at blanks. 2 at presses." },
    { id: "i_vend", short: "Glove vending", x: 6, z: 18.9, y: 1.2, evidence: "e_vend", text: "3.1 pairs per worker per shift. $1.10 a pair. About $44k a year." },
    { id: "i_autopsy", short: "Used-glove bin", x: 11.5, z: -7.4, y: 0.9, evidence: "e_autopsy", game: "autopsy" },
    { id: "i_spec", short: "Supply cage", x: 25, z: 15.2, y: 1.3, evidence: "e_spec", text: "Current glove: general knit, ANSI cut A2, $1.10. New quote: $0.55." },
    { id: "i_overheard", short: "Break room", x: -25, z: 15.5, y: 1.0, evidence: "e_overheard", proximity: true, text: "\"Mark won't budge. His bonus is price per unit.\"" },
    { id: "i_nearmiss", short: "Fallen blank", x: -22, z: -7.4, y: 0.4, evidence: "e_nearmiss", spawn: true, text: "A blank slid off the stack. The loader's glove is sliced at the thumb. No injury. This time." }
  ],

  evidence: {
    e_log: { title: "Injury log", body: "7 cuts in 12 months. 3 forearm." },
    e_vend: { title: "Vending data", body: "3.1 pairs a shift. $44k a year." },
    e_autopsy: { title: "Glove autopsy", body: "Cut at the thumb, worn at fingertips. 2.5 hours." },
    e_spec: { title: "Glove spec", body: "Cut A2, $1.10. Quote: $0.55." },
    e_overheard: { title: "Overheard", body: "Mark's bonus is price per unit." },
    e_nearmiss: { title: "Near miss", body: "Blank slipped. Glove sliced at the thumb." },
    e_quote_jam: { title: "Press operator", body: "\"Gloves off, thirty seconds.\"" },
    e_quote_unload: { title: "Unloader", body: "\"Oil makes it slick.\"" },
    e_quote_rack: { title: "Racking crew", body: "\"It's the forearm.\"" },
    e_quote_inspect: { title: "Inspector", body: "\"Can't feel a dent.\"" }
  },

  /* Generic types. Ratings 0-5. pairs = pairs used per worker per shift. */
  gloves: [
    { id: "g_gp", name: "General knit (current)", cut: 2, abrasion: 2, grip: 1, impact: 0, chem: 0, dex: 4, comfort: 3, price: 1.10, pairs: 3.1 },
    { id: "g_cheap", name: "Budget knit (55¢ quote)", cut: 1, abrasion: 1, grip: 1, impact: 0, chem: 0, dex: 3, comfort: 2, price: 0.55, pairs: 4.5 },
    { id: "g_cutoil", name: "High-cut, oil grip", cut: 4, abrasion: 4, grip: 4, impact: 1, chem: 2, dex: 3, comfort: 4, price: 4.20, pairs: 0.5 },
    { id: "g_cutthin", name: "Thin cut, high dexterity", cut: 3, abrasion: 3, grip: 3, impact: 0, chem: 1, dex: 5, comfort: 5, price: 3.10, pairs: 0.6 },
    { id: "g_cutmax", name: "Max-cut heavy", cut: 5, abrasion: 5, grip: 2, impact: 1, chem: 1, dex: 2, comfort: 1, price: 7.50, pairs: 0.4 },
    { id: "g_impact", name: "Impact, oil grip", cut: 3, abrasion: 4, grip: 4, impact: 5, chem: 1, dex: 3, comfort: 3, price: 6.80, pairs: 0.35 },
    { id: "g_leather", name: "Leather driver", cut: 1, abrasion: 4, grip: 2, impact: 1, chem: 0, dex: 2, comfort: 3, price: 3.00, pairs: 0.5 },
    { id: "g_nitrile", name: "Disposable nitrile", cut: 0, abrasion: 0, grip: 2, impact: 0, chem: 3, dex: 5, comfort: 4, price: 0.18, pairs: 6 }
  ],
  addons: { sleeves: { name: "Cut sleeves", perShift: 1.10 }, eng: { name: "Lockout + jam tool" } },

  rules: {
    h_coil: { cut: 3 }, h_edges: { cut: 4 }, h_jam: { eng: true, cut: 3 }, h_oil: { grip: 4, cut: 4 },
    h_lube: { chem: 2 }, h_forearm: { sleeves: true }, h_abrasion: { abrasion: 3 }, h_die: { impact: 4 }
  },
  injuriesByHazard: { h_edges: 2, h_forearm: 3, h_jam: 2 },

  /* Guided start, then leads in priority order. */
  tutorial: [
    { id: "walk", text: "Walk to the blank stacker", radio: "Follow the yellow marker. WASD to walk. Drag to look.", target: { x: -21.5, z: -4.6 } },
    { id: "scan", text: "Press Q to scan", radio: "Hit Q. The pulse shows where to look." },
    { id: "tag", text: "Aim at the blanks. Press F", radio: "Aim at the blank stack. F to tag it.", targetHazard: "h_edges" },
    { id: "watch", text: "Press E to watch the loader", radio: "Now watch the loader work. E.", targetTask: "t_blank" }
  ],
  leads: [
    ["t_jam", "Watch the Press 2 operator"], ["t_unload", "Watch the panel unloader"], ["i_autopsy", "Check the used-glove bin"],
    ["i_log", "Read the safety board"], ["t_rack", "Watch the racking crew"], ["t_inspect", "Watch the inspector"],
    ["t_die", "Watch the die change"], ["i_vend", "Check the glove vending"], ["i_spec", "Check the supply cage"], ["i_overheard", "Listen in at the break room"]
  ],
  hints: [
    { unless: "t_jam", text: "Watch Press 2. Watch the hands, not the press." },
    { unless: "e_autopsy", text: "Used gloves tell the truth. Bin by the press exit." },
    { unless: "h_forearm", text: "At the racks, look above the glove cuff." },
    { unless: "e_log", text: "Injuries are posted by the entrance." },
    { unless: "e_vend", text: "The vending machine knows real usage." },
    { unless: "h_lube", text: "Not every press-exit hazard is a cut. Scan the drum." },
    { unless: "e_overheard", text: "Supervisors talk in the break room." }
  ]
};
