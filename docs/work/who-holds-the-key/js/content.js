// Course content for "Who Holds the Key?". Every level-dependent field is {plain, pro, tech}.
// Snapshot as of Dec 3, 2026.
const L = (plain, pro, tech) => ({ plain, pro, tech });

export const LEVELS = {
  plain: { name: 'Plain English', short: 'Plain', blurb: 'No jargon. Everyday examples.', time: 'about 10 min', badge: 'Lock Smart',
    claim: 'I can explain what AI means for the locks on my phone.' },
  pro: { name: 'Curious professional', short: 'Professional', blurb: 'Real terms, explained. No maths.', time: 'about 13 min', badge: 'Key Holder',
    claim: 'I can explain how AI is changing the race to upgrade encryption.' },
  tech: { name: 'Technical', short: 'Technical', blurb: 'Algorithms, parameters, migration.', time: 'about 16 min', badge: 'Cipher Watch',
    claim: 'I can map AI-driven cryptanalysis risk to a post-quantum migration plan.' },
};
export const ORDER = ['plain', 'pro', 'tech'];

export const META = {
  title: 'Who holds the key?',
  snapshot: 'Snapshot as of December 3, 2026',
  url: 'https://enablement.works/work/who-holds-the-key/',
  welcome: L(
    'People are saying AI found a way past the locks that keep your messages and money private. In a few minutes you\'ll know what\'s true, what isn\'t, and what to do.',
    'On December 2, 2026, US agencies said AI-assisted discoveries affect "some cryptography currently in use". Learn what that means, what it doesn\'t, and what to do about it.',
    'ONCD, NSA and CISA flagged AI-assisted advances against deployed public-key cryptography. The NSA inventory points at 256-bit ECC. Work through the evidence, the cost models and the migration plan.'
  ),
};

export const MODULES = [
  /* ============================ MODULE 1 ============================ */
  {
    id: 'm1', title: 'What happened on December 2', short: 'The news', mins: 2,
    screens: [
      { type: 'context', title: 'What happened on December 2', stamp: true,
        why: L(
          'On December 2, 2026, the US government warned that new discoveries, made with help from AI, affect some of the locks that keep the internet private. Within hours, millions of people saw scary posts about it. Some were true. Many were not.',
          'On December 2, 2026, the White House cyber office (ONCD), the NSA and CISA said companies using advanced AI had disclosed discoveries affecting "some cryptography currently in use". Eight tech companies backed a faster move to new locks. Then social media took over.',
          'ONCD, NSA and CISA issued a joint statement: frontier-AI companies disclosed findings affecting "some cryptography currently in use", explicitly not "an immediate and widespread threat". An NSA advisory added an inventory list and RSA-3072 / P-384 stopgaps. Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle co-signed a post-quantum transition statement.'
        ),
        can: L('Tell a real warning apart from a viral scare.', 'Separate what\'s confirmed from claims and rumours.', 'Grade each public claim by its source and evidence.') },
      { type: 'explain', title: 'Facts, claims and rumours',
        body: L(
          '<p><b>Facts</b> come from an official source you can read yourself.</p><p><b>Claims</b> come from a named person who may know more, but hasn\'t shown proof.</p><p><b>Rumours</b> have no clear source, and they spread fastest. The most-viewed post of the week said older protocols are "no longer secure". About 10 million people saw it. No official source said that.</p>',
          '<p><b>Facts</b> come from primary sources: the joint statement, the NSA advisory, company statements.</p><p><b>Claims</b> come from named people who may know more but haven\'t shown evidence. Cloudflare\'s CEO, who was briefed, wrote "assume" RSA and elliptic curves are affected. He later called the briefing and Anthropic\'s AI lattice papers "two completely separate things".</p><p><b>Rumours</b> have no traceable source. A post saying older protocols are "no longer secure" reached about 10 million views, more than any official document.</p>',
          '<p>Rank sources: <b>primary documents</b> (joint statement, NSA advisory, EO 14412) &gt; <b>named experts with visible reasoning</b> (CIRG\'s assessment, Valsorda\'s reading of the NSA list) &gt; <b>briefed but unsubstantiated claims</b> (Prince: "Assume anything that uses RSA or Elliptic Curve") &gt; <b>amplifiers</b>.</p><p>Reach is inverted: Musk\'s "Older protocols are no longer secure" drew 10.1M views, more than every primary source combined. Prince\'s own clarification ("no longer a drill", "we have time") reached about a seventh of his original post\'s audience.</p>'
        ) },
      { type: 'try', toy: 'sorter', title: 'Sort the week\'s statements',
        intro: L('Read each statement and tap <b>Fact</b>, <b>Claim</b> or <b>Rumour</b>.', 'Sort eight real statements from the week into <b>Fact</b>, <b>Claim</b> or <b>Rumour</b>.', 'Classify eight statements by evidential status: <b>Fact</b> (primary source), <b>Claim</b> (named, unsupported), <b>Rumour</b> (untraceable or contradicted).') },
      { type: 'check',
        q: L('A post with millions of views says "all encryption is broken". What is it?',
          'Which of these is an established fact as of December 3, 2026?',
          'Which statement is best supported by primary sources?'),
        opts: L(
          ['A fact, because so many people shared it', 'A claim or rumour until an official source or expert backs it', 'A fact, because it mentions AI'],
          ['Older protocols are no longer secure', 'US agencies say some cryptography in use is affected, but it\'s not an immediate, widespread threat', 'AI has broken the new post-quantum locks'],
          ['ML-KEM-512 is practically broken by the AI lattice result', 'The NSA inventory singles out elliptic curves other than P-384 and P-521, with RSA-3072 or P-384 as stopgaps', 'RSA-2048 has been publicly factored']
        ), correct: 1,
        right: L('Right. Views aren\'t evidence. Check who said it and where.', 'Right. That\'s the joint statement\'s own wording. The other two have no official source.', 'Right. That\'s the advisory text. The lattice result is galactic, and no RSA-2048 factorisation has been published.'),
        wrong: L('Not quite. Popular isn\'t the same as true. Look for an official source first.', 'Not quite. That one has no official source behind it. Look for the agencies\' own words.', 'Not quite. That one isn\'t backed by any primary source. Re-read the NSA advisory\'s wording.') },
      { type: 'carry',
        text: L('Check the source before you share. The official words were calm: some locks are affected, but there\'s no immediate, widespread threat.',
          'Confirmed: something real was found and disclosed. Unknown: which locks, how badly, and who can use it.',
          'Established: the disclosure and the NSA inventory. Unknown: the method, its concrete cost, and whether RSA is in scope.') },
    ],
  },
  /* ============================ MODULE 2 ============================ */
  {
    id: 'm2', title: 'Locks and keys', short: 'Locks and keys', mins: 2,
    screens: [
      { type: 'context', title: 'Locks and keys',
        why: L('Every time you open your banking app, your phone and the bank agree on a secret code in public, without ever meeting. That trick is what\'s in question.',
          'Public-key cryptography lets two parties who\'ve never met agree on a secret over an open network. It protects logins, payments, messages and software updates.',
          'Asymmetric primitives do two jobs: key establishment (ECDH/X25519, RSA key transport) and authentication (ECDSA, Ed25519, RSA signatures). TLS 1.3 then switches to symmetric AEAD for bulk data.'),
        can: L('Explain how two strangers share a secret in public.', 'Explain what public and private keys do.', 'Separate key establishment from signatures, and say which one recorded traffic depends on.') },
      { type: 'explain', title: 'The open padlock trick', clip: 'clip1',
        body: L(
          '<p>Imagine you hand out open padlocks to anyone who asks, and keep the only key.</p><p>Someone snaps your padlock shut on a box and sends it back. Anyone can see the box travel. Only you can open it.</p><p>Your phone does this, in maths, every time you open a website.</p>',
          '<p>Your <b>public key</b> is the open padlock: share it with anyone. Your <b>private key</b> opens it and never leaves you.</p><p>Websites, apps and banks run this in milliseconds to agree on a shared secret, then switch to a faster everyday cipher. A separate <b>signature</b> proves you\'re talking to the real bank.</p>',
          '<p>Public key = padlock, private key = key. TLS 1.3 runs ephemeral (EC)DH, typically X25519, to derive a shared secret; the certificate chain\'s signatures (ECDSA or RSA) authenticate the server.</p><p>Major browsers and CDNs already add post-quantum ML-KEM to the exchange (hybrid <code>X25519MLKEM768</code>). Signatures have not migrated yet.</p>'
        ) },
      { type: 'try', toy: 'padlock', title: 'Send a secret in public',
        intro: L('Help Ana and Ben share a secret while everyone watches. Tap each step.', 'Run a key exchange step by step, while an eavesdropper watches.', 'Step through a key-establishment flow and watch what a passive attacker records.') },
      { type: 'check',
        q: L('In the padlock trick, what do you share with everyone?', 'Which half of a key pair can you share publicly?', 'An attacker records a TLS 1.3 session today. Which primitive\'s future break would expose its contents?'),
        opts: L(['The key', 'The open padlock', 'Your password'], ['The private key', 'The public key', 'Both, if they\'re encrypted'],
          ['The certificate signature algorithm', 'The key-exchange algorithm, such as X25519', 'The transcript hash']), correct: 1,
        right: L('Right. The padlock is safe to share. The key stays with you.', 'Right. The public key only locks. The private key stays secret.', 'Right. Signatures only matter during the handshake. A broken key exchange lets recorded traffic be decrypted later, which is why hybrid ML-KEM comes first.'),
        wrong: L('Not quite. If you shared the key, anyone could open your boxes.', 'Not quite. The private key must never leave its owner.', 'Not quite. Forging a signature later doesn\'t decrypt old traffic. The key exchange is what protects confidentiality.') },
      { type: 'carry',
        text: L('Public padlock, private key. Everything private online depends on nobody being able to make the key from the padlock.',
          'Safety depends on one thing: nobody can work out the private key from the public one.',
          'Key exchange protects confidentiality now and later; signatures protect authenticity now. They have different deadlines.') },
    ],
  },
  /* ============================ MODULE 3 ============================ */
  {
    id: 'm3', title: 'Easy one way, hard the other', short: 'One-way maths', mins: 2,
    screens: [
      { type: 'context', title: 'Easy one way, hard the other',
        why: L('Every lock online depends on a puzzle that\'s quick to set and painfully slow to solve. If someone finds a shortcut, the lock stops working.',
          'RSA and elliptic-curve cryptography protect logins, payments and software updates. Both rely on one-way maths. The December 2 warning suggests someone found a faster way back.',
          'RSA reduces to factoring and ECC to the discrete logarithm. Generic ECDLP costs about 2<sup>128</sup> for 256-bit curves. A structural attack that lowers that is the story behind December 2.'),
        can: L('Explain why a long number keeps your messages safe.', 'Explain what "breaking" a lock actually means.', 'Estimate how attack cost scales with key size.') },
      { type: 'explain', title: 'The puzzle inside the padlock',
        body: L(
          '<p>The padlock is built from a maths puzzle. Making the puzzle is quick, like multiplying two numbers.</p><p>Solving it backwards is so slow that every computer on Earth working together couldn\'t finish before the Sun burns out.</p>',
          '<p>Two puzzle families protect most of the internet.</p><p><b>RSA</b> hides the key in the two factors of a huge number. <b>Elliptic-curve cryptography (ECC)</b> hides it in a "discrete logarithm" on a curve.</p><p>ECC gives the same safety with much smaller keys, so it\'s everywhere: phones, messaging apps, Bitcoin.</p>',
          '<p><b>RSA-2048</b> rests on factoring; the best classical attack (GNFS) is sub-exponential, L[1/3].</p><p><b>256-bit ECC</b> (P-256, X25519, Ed25519, secp256k1) rests on ECDLP, where the best known generic attack, Pollard rho, costs about 2<sup>128</sup>.</p><p>No sub-exponential attack on well-chosen prime-field curves has ever been published. That\'s why an AI-found structural attack would be so surprising.</p>'
        ) },
      { type: 'try', toy: 'factor', title: 'Multiply, then undo it',
        intro: L('Multiply two numbers. Then try to find them again from the answer.', 'Multiply two primes, then try to recover them from the product.', 'Compute N = p·q, then recover p by trial division and watch the cost.') },
      { type: 'check',
        q: L('Why does a longer number make a lock safer?', 'What does "breaking" RSA or ECC actually mean?', 'The best known generic attack on a 256-bit elliptic curve costs about how much?'),
        opts: L(['It looks more confusing', 'Undoing the multiplication takes far, far longer', 'It uses more battery'],
          ['Guessing someone\'s password', 'Finding a fast way back from the public key to the private key', 'Reading data before it\'s encrypted'],
          ['2<sup>64</sup> operations', '2<sup>128</sup> operations', '2<sup>256</sup> operations']), correct: 1,
        right: L('Right. Setting the puzzle stays quick, but solving it gets dramatically slower.', 'Right. A break is a shortcut backwards, and it works against everyone using that puzzle.', 'Right. Pollard rho is O(√n), so a 256-bit group gives about 128-bit security.'),
        wrong: L('Not quite. The point is how long it takes to work backwards.', 'Not quite. It\'s about the maths, not passwords: a shortcut from public key to private key.', 'Not quite. Generic attacks cost roughly the square root of the group size.') },
      { type: 'carry',
        text: L('A lock is only as strong as the puzzle behind it. A shortcut through the puzzle opens every lock of that kind.',
          'A "break" is a shortcut backwards. It hits every system that uses that puzzle at that size.',
          'Any practical improvement below √n for ECDLP would be unprecedented, and it would hit every 256-bit curve at once.') },
    ],
  },
  /* ============================ MODULE 4 ============================ */
  {
    id: 'm4', title: 'Two threats: quantum and AI', short: 'Quantum and AI', mins: 2.5,
    screens: [
      { type: 'context', title: 'Two threats: quantum and AI',
        why: L('For years the worry was a giant future machine called a quantum computer. Now there\'s a second worry: AI finding cleverer maths. Knowing the difference stops panic.',
          'Quantum computers could break RSA and ECC with Shor\'s algorithm, but none is big enough yet. AI is different: it searches for better methods on ordinary computers, today.',
          'Shor breaks factoring and ECDLP on a cryptographically relevant quantum computer, which doesn\'t exist yet. Separately, frontier models are producing cryptanalysis: Anthropic\'s lattice papers (Nov 30), a subexponential ECDLP preprint from Bochum and MPI-SP, and others.'),
        can: L('Explain why "faster on paper" doesn\'t always mean dangerous.', 'Tell a galactic result from a practical one.', 'Distinguish asymptotic from concrete cost, and find the crossover point.') },
      { type: 'explain', title: 'Faster on paper isn\'t faster for real', clip: 'clip2',
        body: L(
          '<p>A new method can be "faster" only for impossibly huge locks. For the locks we actually use, it can still need more steps than there are atoms in the universe.</p><p>Experts call that kind of result <b>galactic</b>: impressive in theory, harmless in practice.</p>',
          '<p>Anthropic\'s AI-found lattice result is a good example. A review group of 21 cryptographers estimated it needs far more than 2<sup>1000</sup> steps against the smallest new post-quantum lock, ML-KEM-512.</p><p>That\'s faster in theory and useless in practice. The real question about December 2 is whether someone found a method that\'s faster <b>for real</b>, at the key sizes we use.</p>',
          '<p>CIRG estimates the quasi-polynomial quantum lattice algorithm needs far more than 2<sup>1000</sup> operations against ML-KEM-512; Peikert called it "ultra-galactic". The Bochum subexponential ECDLP result is also galactic.</p><p>What matters is the <b>crossover</b>: the key size above which a new method beats the old one. A threat to deployed systems needs a crossover below 256 bits, and a concrete cost within reach of a funded attacker (roughly 2<sup>80</sup> to 2<sup>90</sup>).</p>'
        ) },
      { type: 'try', toy: 'galactic', title: 'Find the crossover',
        intro: L('Pick a method and slide the lock size. Is the attack ever doable?', 'Compare three attack methods as key size grows. Watch the "doable" line.', 'Compare cost curves, find each crossover, and check them against the feasibility band.') },
      { type: 'check',
        q: L('An AI finds a method that\'s "faster on paper". Does that mean your locks are broken?', 'Why did cryptographers say "just chill" about the AI lattice papers?', 'What makes an asymptotic improvement "galactic"?'),
        opts: L(['Yes, immediately', 'Not necessarily: it may only win for impossibly big locks', 'Only on some phones'],
          ['They hadn\'t read them', 'The attack needs vastly more steps than is possible against real parameters', 'Lattices aren\'t used anywhere'],
          ['It needs a quantum computer', 'Its crossover point lies far beyond deployed parameter sizes', 'It only targets symmetric ciphers']), correct: 1,
        right: L('Right. Always ask: faster for the locks we actually use?', 'Right. More than 2^1000 steps is not a practical attack.', 'Right. Better scaling with an enormous constant only wins at sizes nobody deploys.'),
        wrong: L('Not quite. Many "faster" methods only win for locks far bigger than any in use.', 'Not quite. They read them closely: the cost is astronomically beyond reach.', 'Not quite. It\'s about where the method starts winning, and whether that\'s anywhere near real key sizes.') },
      { type: 'carry',
        text: L('Two worries, not one: a future machine, and smarter maths today. Ask "faster for the locks we actually use?"',
          'Quantum is a future hardware problem. AI is a maths problem now. Only practical results matter.',
          'Track concrete cost at deployed sizes, not asymptotics. The NSA list suggests the concrete-cost story is about 256-bit ECC.') },
    ],
  },
  /* ============================ MODULE 5 ============================ */
  {
    id: 'm5', title: 'Five ways this could play out', short: 'Scenarios', mins: 2.5,
    screens: [
      { type: 'context', title: 'Five ways this could play out',
        why: L('Nobody outside a few labs knows exactly what was found. But we can line up the possible stories and see what each would mean for you.',
          'The public record fits several explanations. Weighing them, with evidence for and against, beats picking the scariest.',
          'Treat it as hypothesis ranking: the NSA inventory, Prince\'s clarifications and cryptographers\' reactions all constrain which scenario fits.'),
        can: L('Say which story experts find most likely, and what it would touch.', 'Weigh five scenarios and their impact on everyday systems.', 'Rank scenarios by evidence and map each to affected primitives.') },
      { type: 'explain', title: 'The clue in the NSA\'s list',
        body: L(
          '<p>The NSA gave government agencies a to-do list. It names one kind of lock very specifically: the <b>smaller elliptic-curve locks</b>. The bigger versions were left off.</p><p>Many experts read that as a hint about where the weakness is.</p>',
          '<p>The NSA asks agencies to inventory "elliptic curves other than P-384 or P-521". The cryptographer Filippo Valsorda read that as: <b>get off 256-bit ECC</b>.</p><p>A counter-reading: P-256 was never approved for top-secret systems anyway. But cryptographers on X largely agreed with Valsorda, and were puzzled that RSA was mentioned at all.</p>',
          '<p>Valsorda: the inventory implies 256-bit ECC is suspect while P-384 is tolerated, consistent with a concrete-cost attack that scales with curve size. Counter: P-256 was never CNSA-approved, so its listing may be routine.</p><p>Practitioner signal: Ptacek says timelines "abruptly changed" and cryptographers are puzzled by RSA\'s inclusion; Sullivan asks whether ECC is going the way of hyperelliptic curves.</p>'
        ) },
      { type: 'try', toy: 'scenario', title: 'Turn the scenario dial',
        intro: L('Turn the dial through five stories. Watch which everyday locks light up.', 'Step through five scenarios. See the evidence and what each would touch.', 'Step through five scenarios with evidence for and against, and their impact by system.') },
      { type: 'check',
        q: L('Which story do most experts think fits the evidence best?', 'Which scenario best fits the NSA list and cryptographers\' reactions?', 'Which hypothesis best explains the NSA inventory while staying consistent with "not immediate and widespread"?'),
        opts: L(['Everything is broken today', 'A real but expensive weakness in the smaller elliptic-curve locks', 'Nothing happened at all'],
          ['A practical break of everything, today', 'A real, expensive attack on 256-bit elliptic curves', 'A purely theoretical result'],
          ['Practical breaks of RSA-2048 and ECC today', 'A concrete-cost reduction for 256-bit ECDLP, feasible only for well-resourced attackers', 'The galactic lattice result alone']), correct: 1,
        right: L('Right. That fits the clue in the list and the calm official wording.', 'Right. Scenario B: real, but expensive, and aimed at 256-bit curves.', 'Right. Scenario B explains the P-384 carve-out and the "not immediate" framing.'),
        wrong: L('Not quite. The official words were calm, and the list pointed at one kind of lock.', 'Not quite. Look again at what the NSA list singles out.', 'Not quite. That doesn\'t explain the P-384/P-521 carve-out, or Prince\'s "two separate things".') },
      { type: 'carry',
        text: L('Most likely: a real but costly weakness in one kind of lock. Not "everything is broken".',
          'Most likely is scenario B. It\'s serious for long-lived secrets and the systems that rely on 256-bit curves.',
          'Plan for B and hedge for E: move key exchange to hybrid ML-KEM now, and stage signatures off 256-bit ECC.') },
    ],
  },
  /* ============================ MODULE 6 ============================ */
  {
    id: 'm6', title: 'Record now, read later', short: 'Why hurry', mins: 2,
    screens: [
      { type: 'context', title: 'Record now, read later',
        why: L('The government said this isn\'t an immediate threat. So why are experts saying hurry? Because of what can be recorded today.',
          '"Not immediate" and "urgent" can both be true. The reason is that encrypted data can be stored now and unlocked later.',
          'Harvest-now-decrypt-later makes key establishment urgent even if attacks stay expensive. Mosca\'s inequality frames the deadline.'),
        can: L('Explain why "not immediate" still means hurry, and what to do.', 'Work out whether your data is already at risk.', 'Apply Mosca\'s inequality and prioritise migration work.') },
      { type: 'explain', title: 'The deadline is earlier than you think', clip: 'clip3',
        body: L(
          '<p>Someone can save your scrambled messages today, and wait. If the lock breaks later, the old messages open too.</p><p>So the real deadline isn\'t the day the lock breaks. It\'s earlier: early enough that your secrets are already behind new locks.</p>',
          '<p>Ask two questions. How long must this information stay secret? How long will it take to switch to new locks? If the two together are longer than the lock will last, you\'re already late.</p><p>US rules already set dates: new key exchange by the end of 2030, new signatures by the end of 2031, the full move by 2035.</p>',
          '<p><b>Mosca</b>: if <i>x</i> (shelf life) + <i>y</i> (migration time) &gt; <i>z</i> (time to a practical break), you\'re already exposed.</p><p>Under scenario B, <i>z</i> for 256-bit ECDH could be short for nation-state attackers. EO 14412 requires PQ key establishment by end-2030, PQ signatures by end-2031 and full migration by 2035.</p>'
        ) },
      { type: 'try', toy: 'mosca', title: 'Are your secrets already late?',
        intro: L('Pick a kind of secret and drag the bars. Does it outlive the lock?', 'Set shelf life, switch time and lock lifetime. See if you\'re late.', 'Set x, y and z, or load a preset, and read the exposure.') },
      { type: 'explain', title: 'What to do now',
        body: L(
          '<ol class="todo"><li><b>Update everything.</b> The new locks arrive through normal app and phone updates.</li><li><b>Ignore "safe account" calls.</b> No bank asks you to move money because of encryption news.</li><li><b>Keep two-step sign-in and passkeys on.</b></li><li><b>Don\'t move money in a panic.</b></li><li><b>If you hold crypto,</b> follow your wallet\'s official guidance. Not financial advice.</li><li><b>Check the source</b> before sharing a scary post.</li></ol>',
          '<ol class="todo"><li><b>Ask your IT or security team</b> whether your company has turned on post-quantum key exchange.</li><li><b>Know your long-lived secrets:</b> contracts, health data, customer records.</li><li><b>Keep software updated</b> and push vendors for post-quantum roadmaps.</li><li><b>Watch for official updates</b> from CISA, NIST and your regulator, not viral posts.</li><li><b>Expect scams</b> that exploit the news, and warn your team.</li></ol>',
          '<ol class="todo"><li><b>Enable hybrid ML-KEM</b> everywhere you terminate TLS and SSH (X25519MLKEM768, mlkem768x25519), including origins and service meshes.</li><li><b>Build a CBOM</b>, flagging 256-bit ECC and RSA-2048.</li><li><b>Stage signatures:</b> ML-DSA where possible; RSA-3072 or P-384 for new long-lived roots; short-lived certs.</li><li><b>Protect slow anchors first:</b> firmware and code signing (LMS/XMSS).</li><li><b>Engineer for agility</b>, and pre-draft a rapid-rotation runbook for when details publish.</li></ol>'
        ) },
      { type: 'check',
        q: L('A message says your bank\'s locks were "broken by AI" and asks you to move money to a "safe account". What do you do?',
          'The agencies said this is "not an immediate and widespread threat". Why is upgrading still urgent?',
          'The NSA inventory names "elliptic curves other than P-384 or P-521". What\'s the most defensible first action?'),
        opts: L(['Move it quickly, just in case', 'Hang up and call the number on your card', 'Reply and ask them for proof'],
          ['Quantum computers already exist', 'Attackers can record traffic now and decrypt it later', 'AI can read encrypted data directly'],
          ['Disable TLS until details are published', 'Deploy hybrid X25519MLKEM768 and inventory 256-bit ECC', 'Move key exchange back to RSA-2048']), correct: 1,
        right: L('Right. No real bank asks you to move money to a "safe account". Scammers use scary news to rush you.', 'Right. "Record now, read later" means today\'s secrets are only as safe as tomorrow\'s locks.', 'Right. Hybrid ML-KEM closes the recording window today, and the inventory shows where the signature work is.'),
        wrong: L('Not quite. That\'s exactly what a scammer wants. Banks never ask you to move money to a "safe account".', 'Not quite. The risk is that recorded traffic gets unlocked later, once the maths gives way.', 'Not quite. That either breaks service or swaps one suspect primitive for another. Close key exchange with hybrid ML-KEM first.') },
      { type: 'carry',
        text: L('Not immediate, but not "later" either. Update, stay calm, and don\'t let scammers rush you.',
          'If your secrets must outlast the lock, the time to switch is now. Start with the data that lives longest.',
          'x + y > z is the whole argument. Close harvest-now with hybrid ML-KEM this quarter; stage signatures next.') },
    ],
  },
];

/* ============================ SORTER CARDS (module 1) ============================ */
export const SORT_CARDS = [
  { t: 'US agencies say AI-assisted discoveries affect "some cryptography currently in use".', a: 'fact', why: 'The ONCD, NSA and CISA joint statement, Dec 2, 2026.' },
  { t: '"Older protocols are no longer secure."', src: 'Viral post, about 10 million views', a: 'claim', why: 'A named person, no evidence, and stronger than anything officials said.' },
  { t: 'Eight tech companies signed a joint statement on moving to post-quantum cryptography.', a: 'fact', why: 'Published by the companies themselves on Dec 2.' },
  { t: '"Assume anything that uses RSA or Elliptic Curve" is affected.', src: 'A CEO who was briefed', a: 'claim', why: 'From someone briefed, but without published evidence. He later softened it.' },
  { t: 'The new AI lattice papers break the new post-quantum locks.', a: 'rumour', why: '21 cryptographers estimated the attack needs far more than 2^1000 steps. It\'s galactic.' },
  { t: 'The NSA\'s list singles out "elliptic curves other than P-384 or P-521".', a: 'fact', why: 'The NSA advisory\'s own inventory wording.' },
  { t: 'Hackers can empty your Bitcoin wallet tonight.', a: 'rumour', why: 'No source supports this. Even the most alarming insider said "for now" it\'s safe.' },
  { t: 'The agencies say this is not "an immediate and widespread threat".', a: 'fact', why: 'Direct wording from the joint statement.' },
];

/* ============================ SCENARIOS (module 5) ============================ */
export const SCENARIOS = [
  { k: 'A', name: L('Mostly theory', 'Mostly theory; governments being careful', 'A: Theoretical results + precautionary policy'), lik: 'Medium', likN: 2,
    what: L('The AI results are real but impractical. Governments are just being careful.', 'The disclosed results are galactic. The statement is precautionary, timed to keep migration moving.', 'Findings are asymptotic only; the advisory is precautionary acceleration of EO 14412.'),
    forE: 'Calm official wording; lattice papers are galactic', against: 'Prince: briefing and papers are "two completely separate things"', z: 12,
    hit: { web: 0, msg: 0, bank: 0, card: 0, update: 0, btc: 0 } },
  { k: 'B', name: L('A real, expensive crack in smaller curve locks', 'Real, expensive attack on 256-bit curves', 'B: Concrete-cost reduction for 256-bit ECDLP'), lik: 'Medium-high', likN: 4, best: true,
    what: L('Someone found a real shortcut for the smaller elliptic-curve locks, but it costs a fortune to use. Only big, rich attackers could try.', 'A real attack on 256-bit elliptic curves exists, feasible only for well-funded attackers. Bigger curves (P-384) still hold.', 'ECDLP on 256-bit curves drops to a nation-state budget; P-384/P-521 remain out of reach for now.'),
    forE: 'NSA carve-out for P-384/P-521; cryptographers converge on ECC', against: 'No paper published yet; P-256 was never CNSA-approved', z: 2,
    hit: { web: 1, msg: 1, bank: 1, card: 1, update: 2, btc: 3 } },
  { k: 'C', name: L('Both main lock types weakened', 'RSA and ECC both weakened', 'C: Factoring and ECDLP both improved'), lik: 'Low to medium', likN: 2,
    what: L('Both of today\'s main lock types got weaker at the same time.', 'Both RSA and elliptic curves are weakened, as Cloudflare\'s CEO first suggested.', 'Simultaneous improvements against factoring and ECDLP; RSA-3072 stopgap would then be temporary.'),
    forE: 'Prince named RSA too; NSA mentions RSA-3072 stopgaps', against: 'Cryptographers puzzled by RSA; RSA-3072 offered as a stopgap', z: 4,
    hit: { web: 2, msg: 1, bank: 2, card: 2, update: 2, btc: 3 } },
  { k: 'D', name: L('Broken today, for real', 'Practical break today', 'D: Practical break, deployed sizes, now'), lik: 'Low', likN: 1,
    what: L('Anyone with the method could open today\'s locks right now.', 'A cheap, practical break of deployed public-key crypto exists today.', 'A low-cost attack on deployed RSA/ECC is in hand now.'),
    forE: 'Urgency of a coordinated multi-agency statement', against: '"Not an immediate and widespread threat"; Prince: "we have time"', z: 0,
    hit: { web: 3, msg: 3, bank: 3, card: 3, update: 3, btc: 3 } },
  { k: 'E', name: L('AI brings the quantum day closer', 'AI pulls "quantum day" closer', 'E: AI accelerates CRQC timelines'), lik: 'Medium', likN: 2,
    what: L('AI is helping build quantum computers faster, so the big machine arrives sooner than planned.', 'AI speeds up quantum hardware and algorithms, so the day a quantum computer can break today\'s locks comes sooner.', 'AI-driven improvements to error correction and Shor resource estimates shorten time-to-CRQC.'),
    forE: 'Labs\' recent quantum-algorithm work; urgency on key exchange', against: 'The statement stresses cryptography "in use", not quantum hardware', z: 7,
    hit: { web: 2, msg: 2, bank: 1, card: 1, update: 1, btc: 2 } },
];
export const ACTIVITIES = [
  { id: 'web', name: L('Browsing websites', 'Websites (HTTPS)', 'TLS: web PKI + ECDHE'), note: L('Already partly upgraded', 'Many sites add post-quantum locks already', 'Hybrid ML-KEM widely deployed; signatures not') },
  { id: 'msg', name: L('Chat apps', 'Messaging apps', 'E2EE messaging (X3DH/PQXDH)'), note: L('Some already upgraded', 'Some apps already upgraded', 'Signal PQXDH, iMessage PQ3 hybrid') },
  { id: 'bank', name: L('Banking app', 'Online banking', 'Banking TLS + app pinning'), note: L('Bank carries the fraud risk', 'Long-lived records matter', 'Long-lived records; HSM roots') },
  { id: 'card', name: L('Card payments', 'Card payments', 'EMV / payment HSMs'), note: L('Fraud is covered by your bank', 'Mostly short-lived data', 'RSA-heavy legacy, short-lived tokens') },
  { id: 'update', name: L('App and phone updates', 'Software updates', 'Code & firmware signing'), note: L('Signed by the maker', 'A forged update is the big risk', 'ECDSA/Ed25519 roots; slow to rotate') },
  { id: 'btc', name: L('Bitcoin', 'Crypto wallets', 'secp256k1 (BTC/ETH)'), note: L('Uses the smaller curve lock', 'Public keys exposed on-chain', 'Exposed pubkeys; no PQ path yet') },
];

/* ============================ MOSCA PRESETS (module 6) ============================ */
export const MOSCA = [
  { n: L('Your chat messages', 'Team chat', 'Ephemeral chat'), x: 3, y: 2 },
  { n: L('Medical records', 'Health or HR records', 'PHI archives'), x: 25, y: 6 },
  { n: L('Company secrets', 'Contracts and IP', 'Trade secrets / IP'), x: 12, y: 8 },
  { n: L('Government files', 'Defence data', 'NSS / classified'), x: 30, y: 10 },
];

/* ============================ VAULT (final challenge) ============================ */
export const VAULT = {
  intro: L('Five questions stand between you and the vault. Use what your six keys taught you.',
    'Five questions. Your six keys open the door; your answers decide the score. Four right answers pass.',
    'Five questions across the course. Four of five passes. One attempt per question; you can retake the vault.'),
  qs: L(
    [
      { q: 'Which of these came from an official source?', o: ['"Older protocols are no longer secure"', '"Some cryptography currently in use" is affected, but it\'s not an immediate, widespread threat', '"Your Bitcoin can be stolen tonight"'], c: 1 },
      { q: 'What keeps your messages private online?', o: ['Strong passwords only', 'A maths puzzle that\'s quick to set and very slow to undo', 'Your phone\'s case'], c: 1 },
      { q: 'A post says a new method is "faster on paper". What should you ask?', o: ['Is it faster for the locks we actually use?', 'Which celebrity shared it?', 'Is it on TV yet?'], c: 0 },
      { q: 'Why update your apps and phone now?', o: ['Updates bring the new locks that resist these attacks', 'Updates make phones faster', 'It makes no difference'], c: 0 },
      { q: 'Someone calls saying your bank was "hacked by AI" and you must move money. You:', o: ['Move it straight away', 'Hang up and call the number on your card', 'Give them your one-time code'], c: 1 },
    ],
    [
      { q: 'What did ONCD, NSA and CISA say on December 2?', o: ['All encryption is broken', 'Some cryptography in use is affected; not an immediate, widespread threat', 'Quantum computers are now available'], c: 1 },
      { q: 'Why can you share your public key freely?', o: ['It\'s encrypted', 'Nobody can feasibly work out the private key from it', 'It expires every hour'], c: 1 },
      { q: 'Which threat can act today, without new hardware?', o: ['Quantum computers', 'AI-found classical methods', 'Neither'], c: 1 },
      { q: 'Which scenario do most experts favour?', o: ['Practical break of everything today', 'Real, expensive attack on 256-bit elliptic curves', 'Nothing real happened'], c: 1 },
      { q: 'Data must stay secret 10 years, switching takes 5, and the lock may last 12. Are you late?', o: ['No', 'Yes: 10 + 5 = 15, more than 12', 'Only for medical data'], c: 1 },
    ],
    [
      { q: 'Which reading of the NSA inventory do most cryptographers share?', o: ['RSA-2048 is broken', '256-bit ECC is suspect; P-384/P-521 tolerated for now', 'ML-KEM is broken'], c: 1 },
      { q: 'Which primitive\'s future break exposes recorded TLS 1.3 traffic?', o: ['Certificate signature', 'Key exchange', 'HKDF'], c: 1 },
      { q: 'CIRG\'s estimate for the AI lattice attack against ML-KEM-512:', o: ['About 2^80', 'About 2^128', 'Far more than 2^1000'], c: 2 },
      { q: 'The first action this quarter:', o: ['Enable hybrid X25519MLKEM768 on TLS and SSH', 'Disable ECC everywhere', 'Wait for the details'], c: 0 },
      { q: 'EO 14412\'s deadline for post-quantum key establishment:', o: ['End of 2027', 'End of 2030', '2035'], c: 1 },
    ]
  ),
};

export const SOURCES = [
  ['ONCD, NSA, CISA joint statement (Dec 2, 2026)', 'https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities'],
  ['The Record: the NSA advisory\'s guidance', 'https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance'],
  ['Filippo Valsorda: What to make of the NSA advisory', 'https://words.filippo.io/nsa-advisory/'],
  ['CIRG: Initial assessment of the lattice findings', 'https://cirg.org/statements/1/'],
  ['Industry joint statement on post-quantum transition', 'https://www.anthropic.com/news/joint-statement-post-quantum-cryptography'],
  ['Cloudflare: Post-quantum cryptography is still safe', 'https://blog.cloudflare.com/pq-is-still-safe/'],
];
