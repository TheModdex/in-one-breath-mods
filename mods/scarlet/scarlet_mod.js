/* =====================================================================================
   SCARLET — Living Chair guest mod for "In One Breath" v49.87 (single-file build)
   Adds one customer to the Living Chair job ONLY: Scarlet, 30. Rude, self-centred, entitled.

   INSTALL: put this file next to the game's .html and add ONE line just before </body>:
       <script src="scarlet_mod.js"></script>
   Works alone or together with sammi_mod.js / balance_mod.js (any order). Old saves are fine.

   HOW SHE WORKS
   - 3% chance per customer during a Living Chair shift (normal or micro), at most once per shift.
     Never in private sits.
   - The moment the game decides she's next, BEFORE she is announced, "Tap out / End shift"
     (button and Esc) is locked. It unlocks when she has walked away.
     (The game's own safety stops, passing out / Air or Sanity critical, still end the shift.)
   - Gas on par with the cosplayers during Garlic Week: near-max bloating, max smell, 3-4 long farts.
     On a real Garlic Week / Bean Festival day she gets worse on top of that.
   - She never tips. She takes money OUT of your tip jar after every fart, priced by how big and
     how bad it was, and tells you you're tipping her. Any tip she'd leave on the way out is cancelled.
   Everything worth tweaking is in CONFIG below.
   ===================================================================================== */
/* Pictures for this mod are in scarlet_art.js — load it BEFORE this file (mods.js does that for you). */
(function () {
  'use strict';
  if (window.__scarletMod) return;
  window.__scarletMod = 1;
  const ID = 'scarlet';
  const G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const log = (...a) => { try { console.log('[Scarlet mod]', ...a); } catch (e) {} };
  const warn = (...a) => { try { console.warn('[Scarlet mod]', ...a); } catch (e) {} };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- CONFIG ---------- */
  const CONFIG = {
    chance: 0.03,          // per customer, Living Chair job only
    garlicChance: 0.25,    // Garlic Week (news of the day): from the 4th customer of the shift on
    beanChance: 0.25,      // Bean Festival: after lunch
    oncePerShift: true,
    gas: 4.9,              // bloating 0..5  (cosplayer Ilse on Garlic Week ≈ 4.95)
    smell: 4,              // smell 0..4 (4 = the top level)
    farts: [3, 4],         // farts per sit (min, max)
    fartLength: 1.6,       // ×  normal fart length (inside the game's caps)
    gapFactor: 0.7,        // < 1 = the next fart comes sooner
    // tip she takes per fart = base + strength × perStrength + class bonus, ×3 on the micro shift
    take: { base: 3, perStrength: 2.5, cls: { mild: 0, mid: 3, tox: 7 } },
    // ---- dating (secret) ----
    date: {
      enabled: true,
      unlockAfter: 5,        // meet her this many times in the Living Chair to unlock her
      startAffection: 5,
      sitMin: 35, sitMax: 50,// how long the mall sit lasts (seconds she decides)
      sitWin: 5, sitFail: 1, // affection after a mall sit (you lasted / you passed out)
      minMoney: 300,         // she won't hang out with you if you come to her with less than this
      shopUnlock: 15,        // 🛍️ Shopping break (mall, daily)
      dinnerUnlock: 35,      // 🍷 Dinner on your tab (bar, 19-21) — she shows up at the bar from here
      eventCost: 150,        // her story event: paying her rent
      bills: [               // the dinner menu: what she orders decides how bad it gets
        { n: '"Just a salad." (garlic dressing)', cost: 20, line: `"Fine. A salad. With extra garlic dressing. And bread. Garlic bread."` },
        { n: 'Whatever she wants', cost: 45, line: `"The kebab platter. With onions. And the chili. And the beans, why not."` },
        { n: 'The tasting menu', cost: 90, line: `"The tasting menu. Seven courses. All of them garlic. You're going to regret this, and I'm going to enjoy it."` }
      ]
    }
  };

  const T = {
    name: 'Scarlet', age: 30, job: 'entitled regular', look: 'Redhead in a pencil skirt',
    anim: 'shift', st: ['bean', 'kebab', 'bloat'], bh: 'linger',
    nf: CONFIG.farts, gas: CONFIG.gas, sm: CONFIG.smell, dur: CONFIG.fartLength, gap: CONFIG.gapFactor, held: 0,
    hint: 'Cheap perfume, garlic bread… and something rotten underneath.',
    cloth: ['damp cotton blouse and too much cheap perfume', 'warm polyester skirt and garlic bread', 'sweat, hairspray and an expensive attitude'],
    l: [
      '"Move. I\'m sitting. Don\'t make it weird."',
      '"Finally. Do you know how long I waited? Ugh. Lie still."',
      '"I\'m a regular. Regulars don\'t queue. Regulars don\'t get up either."',
      '"You\'re the chair? Hm. Lumpy. Whatever."'
    ],
    fl: [
      '"Mm. That one\'s on the house. Well — on YOU."',
      '"Don\'t make that face. You\'re lucky I picked you."',
      '"Oh, quit squirming. It\'s a privilege."',
      '"Garlic bread at lunch. Your problem now."',
      '"Ahh. Better. For me."'
    ],
    sn: {
      mild: ['A "small" one. Still rotten eggs and garlic. Ugh.', 'Short, warm and foul. She doesn\'t even pause her phone.'],
      mid: ['Thick garlic and sulphur. It soaks into the skirt and stays. Gag.', 'Rotten eggs and cheap perfume — the perfume loses. Nasty.'],
      tox: ['A slow, heavy wall of pure rot. Your eyes stream. Horrible.', 'Garlic, eggs and pure entitlement. Your brain shuts off for a second.', 'It just keeps coming, hot and toxic. You\'d leave if you could.']
    }
  };

  const LINES = {
    lock: [
      'Someone shoves past the queue. Heels. Perfume. The manager quietly looks away. 🔒 You can\'t tap out right now.',
      'The queue goes quiet. Somebody is cutting the line — and nobody dares say a word. 🔒 Tap out is locked.',
      '"Out of my way, I\'m a regular." The line parts. 🔒 You can\'t get up right now.'
    ],
    arrive: 'A red-haired woman in a damp blouse and a straining pencil skirt stops over you, looks down like you\'re a stain, and turns around.',
    noTap: [
      'You try to get up. Scarlet shifts her whole weight down. "Uh-uh. I\'m not done."',
      'You reach for the tap-out. She slaps your hand away without looking. "Chairs don\'t leave."',
      '"Did you just try to LEAVE? While I\'m sitting? Unbelievable." She settles in harder.',
      'You push. Nothing. "Keep wriggling and I\'ll stay longer."'
    ],
    noTapPre: [
      'You try to get up — the manager pushes you back down. "Not now. She\'s a regular. Trust me."',
      'Too late. She\'s already seen you. "Don\'t you dare."'
    ],
    take: [
      (m, s) => `Scarlet reaches down and plucks ${m} m out of your tip jar. "That was a ${s}. You're tipping me, sweetie."`,
      (m) => `She counts ${m} m out of YOUR jar and tucks it in her bra. "Premium service. Premium price."`,
      (m) => `"Mm, that one's worth at least ${m}." She helps herself to ${m} m of your tips.`,
      (m) => `${m} m disappears from your jar. "Thanks for the tip! So generous."`,
      (m, s) => `"Rate that one? I'd say ${s}. So that's ${m} m." She takes it before you can argue.`
    ],
    broke: [
      'She digs in your jar and finds nothing. "EMPTY? Broke AND a bad chair. Incredible."',
      '"No tips? Pathetic. You owe me." She shifts down harder out of spite.'
    ],
    leave: [
      (m) => `Scarlet stands, smooths her skirt and walks off with ${m} m of your tips. "Pleasure doing business, chair." The tap-out unlocks.`,
      (m) => `She leaves with ${m} m of your money and doesn't look back. "Same time next week. Don't be lumpy." You can tap out again.`,
      (m) => `"You're welcome." She's gone — and so are ${m} m of your tips. Tap out works again.`
    ],
    takeWallet: [
      (m, s) => `Scarlet reaches into your pocket and helps herself to ${m} m. "That was a ${s}. You're paying for quality."`,
      (m) => `${m} m leaves your wallet. "Don't look at me like that. It's called a service charge."`,
      (m) => `"Mm. That one's worth ${m}." She takes it from your wallet before you can blink.`
    ],
    brokeWallet: [
      'She checks your wallet and finds nothing. "BROKE? Then you pay another way." The next one is worse.',
      '"Empty. Unbelievable." She shifts down harder, out of spite. It gets nastier.'
    ],
    leaveFree: [
      'Scarlet stands up and leaves without a word. Not a cent — of course. You can tap out again.',
      '"Ugh. Broke chairs are the worst." She stalks off. Tap out works again.'
    ]
  };
  const RATE = { mild: ['3/10', 'meh', '"light snack"'], mid: ['7/10', 'solid seven', '"chef\'s kiss"'], tox: ['10/10', 'masterpiece', '"limited edition"'] };

  /* ---------- wait until the Living Chair code exists ---------- */
  function ready() {
    return ['zkPick', 'zkPhase', 'zkEnd', 'zkFart'].every(n => typeof G(n) === 'function') && window.EV483 && EV483.TH && G('ZK44C') && G('ZK8_GEN');
  }
  let tries = 0;
  function boot() {
    if (!ready()) { ++tries; if (tries === 600) warn('still waiting for the game…'); return setTimeout(boot, tries < 200 ? 50 : 250); }
    try { install(); log('loaded. chance', CONFIG.chance); } catch (e) { warn('install failed', e); }
  }
  setTimeout(boot, 0);   // after the whole file has loaded (the chat tables are defined further down)

  function install() {
    const IMG = G('IMG'), GUST = G('GUST'), ZK44C = G('ZK44C'), ZK8_GEN = G('ZK8_GEN'), TH = EV483.TH;
    const A = SCARLET_ART();
    /* ---- art: sit frame (zk_), full-figure approach/exit image (zd_) ---- */
    IMG['zk_' + ID] = A.sit;
    IMG['zd_' + ID] = A.intro;
    if (GUST) GUST['zk_' + ID] = [0.523, 0.52];
    try {
      const ZDM = (window.__v43zd && __v43zd.ZDM) || G('ZDM');
      if (ZDM) { ZDM.zd = ZDM.zd || {}; ZDM.zd['zd_' + ID] = [0.54, 0.85, 0.62]; ZDM.zkw = ZDM.zkw || {}; ZDM.zkw['zk_' + ID] = [1, 1, 1, 1, 1]; }
    } catch (e) {}
    try {
      const C = G('ZKCAL_DEF');
      if (C) { C['zk_' + ID + '|job'] = { bx: 0.523, by: 0.52 }; if (C['zk_cp2|mini']) C['zk_' + ID + '|mini'] = Object.assign({}, C['zk_cp2|mini'], { bx: 0.523, by: 0.52 }); }
    } catch (e) {}

    /* ---- character: a hidden themed customer (like the cosplayers) ---- */
    Object.defineProperty(TH, ID, { value: Object.assign({ cos: 1, scar: 1 }, T), enumerable: false, configurable: true, writable: true });
    ZK44C[ID] = { id: ID, name: T.name, age: T.age, job: T.job, n: `${T.name} (${T.age}) 😒`, desc: T.hint, st: T.st, bh: T.bh, lib: 30, early: 0, rude: 1, l: T.l, fl: T.fl, th: 1, cos: 1 };
    if (!ZK8_GEN.find(x => x.id === ID)) ZK8_GEN.push({ id: ID, n: ZK44C[ID].n, l: T.l, age: T.age });
    try { const FT = G('FL442_TRAIT'); if (FT) FT[ID] = 1.4; } catch (e) {}

    const isJob = () => !window.__zkPriv;
    const Z = () => window.__zk || G('ZK');
    const isHer = (c) => !!(c && (c.id === ID || c.th === ID || c.g === ID));
    const api = {};
    const msg = (s) => { try { zkMsg(s); } catch (e) {} };
    const later = (ms, fn) => { try { if (window.Clock && Clock.after) return Clock.after(ms, fn, { owner: 'zk' }); } catch (e) {} setTimeout(fn, ms); };

    /* ---- CSS: locked tap-out + jar flash ---- */
    const css = document.createElement('style');
    css.textContent = `#zk37.scar30 #zkStop{opacity:.35!important;filter:grayscale(1);cursor:not-allowed!important}
#scar30b{position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:70;padding:5px 12px;border-radius:12px;background:rgba(140,10,20,.82);color:#fff;font:600 13px/1.3 system-ui,sans-serif;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.4)}
#zkPay.scar30t{animation:scar30t 1.2s ease-out}@keyframes scar30t{0%{color:#ff3b3b;transform:scale(1.5)}100%{color:inherit;transform:none}}
.scar30m{position:absolute;z-index:71;color:#ff4646;font:800 22px system-ui,sans-serif;text-shadow:0 2px 6px #000;pointer-events:none;animation:scar30m 1.6s ease-out forwards}
@keyframes scar30m{0%{opacity:0;transform:translateY(0)}15%{opacity:1}100%{opacity:0;transform:translateY(-60px)}}`;
    document.head.appendChild(css);

    function setLock(on) {
      const z = Z(); if (z) z.scarLock = on ? 1 : 0;
      const o = document.getElementById('zk37'); if (o) o.classList.toggle('scar30', !!on);
      const st = document.getElementById('zkStop'); if (st) { st.disabled = !!on; st.title = on ? 'Locked while Scarlet is here' : ''; }
      let b = document.getElementById('scar30b');
      if (on) { const sc = document.getElementById('zkScene') || o; if (!b && sc) { b = document.createElement('div'); b.id = 'scar30b'; sc.appendChild(b); } if (b) b.textContent = '🔒 Tap out locked — Scarlet won\'t let you up'; }
      else if (b) b.remove();
    }

    /* ---- the roll happens as soon as the seat is free, BEFORE anyone is announced ---- */
    const _ph = zkPhase;
    zkPhase = function (p) {
      const z = Z();
      if (z && p === 'empty') {
        if (z.scarHere) {                       // she just left
          z.scarHere = 0; setLock(false);
        }
        z.scarNext = 0;
      }
      const r = _ph.apply(this, arguments);
      try {
        if (z && !z.done && p === 'empty' && isJob() && !window.__zkForce && !(CONFIG.oncePerShift && z.scarSeen)) {
          let pr = CONFIG.chance;
          try {   // she loves garlic: Garlic Week and the Bean Festival bring her in much more often
            const D = (G('DECREES') || [])[S.decree];
            if (D && D.dish === 'czosnkowa' && (z.scarCust || 0) >= 3) pr = CONFIG.garlicChance;
            if (D && D.dish === 'fasolowa' && z.lunch481 != null) pr = CONFIG.beanChance;
          } catch (e) {}
          if (window.__scarP != null) pr = window.__scarP;
          if (Math.random() < pr) { z.scarNext = 1; setLock(true); msg(rnd(LINES.lock)); }
        }
        if (z && p === 'down' && isJob()) z.scarCust = (z.scarCust || 0) + 1;
        if (z && p === 'down' && isHer(z.cur) && isJob()) { later(900, () => { const q = Z(); if (q && q.phase === 'down' && isHer(q.cur)) msg(LINES.arrive + ' ' + rnd(T.l)); }); }
      } catch (e) { warn(e); }
      return r;
    };
    /* 'up': cancel any tip she'd leave, say goodbye */
    const _ph2 = zkPhase;
    zkPhase = function (p) {
      const z = Z(); const her = z && p === 'up' && isHer(z.cur) && isJob(); const e0 = z ? z.earned : 0;
      const r = _ph2.apply(this, arguments);
      try {
        if (her) {
          if (z.earned > e0) { z.earned = e0; }
          const m = z.scarTook || 0;
          later(300, () => msg(m > 0 ? rnd(LINES.leave)(m) : rnd(LINES.leaveFree)));
        }
      } catch (e) { warn(e); }
      return r;
    };

    /* ---- pick: forced when rolled, never by chance otherwise ---- */
    const _pk = zkPick;
    zkPick = function () {
      const z = Z(), f = window.__zkForce;
      let c;
      if (z && z.scarNext && !f) {
        // the chair version is the anonymous customer, not the heroine: hide her heroine entry for this pick
        const GR = G('GIRLS'), saved = GR && GR[ID]; if (saved) delete GR[ID];
        window.__zkForce = ID;
        try { c = _pk.apply(this, arguments); } finally { window.__zkForce = f; if (saved) GR[ID] = saved; }
      } else {
        c = _pk.apply(this, arguments);
        for (let n = 0; c && isHer(c) && f !== ID && n < 12; n++) c = _pk.apply(this, arguments);
      }
      try {
        if (c && isHer(c)) {
          if (z && isJob() && !z.scarSeen && api.onChairMeet) api.onChairMeet();
          if (z) { z.scarNext = 0; z.scarHere = 1; z.scarSeen = 1; z.scarTook = z.scarTook || 0; z.scarSitTook = 0; if (!window.__ifRun) setLock(true); }   // the Intensity night: you can always tap out
          c.rude = true; c.held442 = false; c.n = T.name;  // she always tells you who she is
          c.ht = T.hint + (c.ev483 ? '' : ''); c.scar30 = 1;
          const P = c.pf;
          if (P && !(window.__zkFartAt != null && !window.__zkStatus)) {
            P.nf = Math.max(P.nf || 0, CONFIG.farts[0] + Math.floor(Math.random() * (CONFIG.farts[1] - CONFIG.farts[0] + 1)));
            P.real = P.real || {}; P.real.gas = Math.max(P.real.gas || 0, CONFIG.gas); P.real.sm = Math.max(P.real.sm || 0, CONFIG.smell);
            P.str = Math.max(P.str || 1, 0.8 + CONFIG.smell * 0.25);
            const bill = window.__scarBill;   // dinner on your tab: the bigger the bill, the worse it gets
            if (bill != null && !isJob()) { P.nf += bill; P.str += 0.25 * bill; }
          }
          (window.__scarLog = window.__scarLog || []).push({ day: (typeof S !== "undefined" && S) && S.day, t: z && Math.round(z.t) });
        } else if (z && z.scarNext && f) { /* a forced test pick took priority: keep the lock honest */ }
      } catch (e) { warn(e); }
      return c;
    };
    try { if (window.__game && Object.prototype.hasOwnProperty.call(window.__game, 'zkPick')) window.__game.zkPick = zkPick; } catch (e) {}

    /* ---- no tap-out while she's coming / sitting ---- */
    const _end = zkEnd;
    zkEnd = function (why) {
      const z = Z();
      if (z && !z.done && (z.scarLock || window.__scarLockAll) && why === 'stop') {
        msg(rnd(z.scarHere ? LINES.noTap : LINES.noTapPre));
        try { const sc = document.getElementById('zkScene'); if (sc) { sc.classList.remove('zkrum'); void sc.offsetWidth; sc.classList.add('zkrum'); } } catch (e) {}
        window.__scarBlocked = (window.__scarBlocked || 0) + 1;
        return;
      }
      const took = z ? (z.scarTook || 0) : 0, job = isJob();
      const r = _end.apply(this, arguments);
      try { if (job && api.afterShift) api.afterShift(); } catch (e) {}
      try { const b = document.getElementById('scar30b'); if (b) b.remove(); if (took > 0 && job) setTimeout(() => { try { toast('💸 Scarlet helped herself to ' + took + ' m of your tips this shift.'); } catch (e) {} }, 600); } catch (e) {}
      return r;
    };

    /* ---- every fart: she takes "her tip" out of your jar ---- */
    const _f = zkFart;
    zkFart = function () {
      const z = Z(), c = z && z.cur, her = isHer(c) && isJob(), herPriv = isHer(c) && !isJob() && !window.__ifRun;   // no charge during the Intensity night
      const r = _f.apply(this, arguments);
      if (herPriv) { try { walletTake(z, c); } catch (e) { warn(e); } return r; }
      if (!her) return r;
      try {
        const fr = (z.f482 && z.f482.who === c) ? z.f482 : { s: 2, cls: 'mid' };
        const cls = fr.cls in CONFIG.take.cls ? fr.cls : 'mid';
        let want = Math.round((CONFIG.take.base + (fr.s || 2) * CONFIG.take.perStrength + CONFIG.take.cls[cls]) * (z.hard ? (G('ZK_HARD') || 3) : 1));
        later(1500, () => {
          const q = Z(); if (!q || q.done || q !== z) return;
          const have = Math.max(0, Math.floor(q.earned));
          const m = Math.min(want, have);
          if (m <= 0) { msg(rnd(LINES.broke)); return; }
          q.earned -= m; q.scarTook = (q.scarTook || 0) + m; q.scarSitTook = (q.scarSitTook || 0) + m;
          (q.log || []).push({ k: 'scarTake', v: m, cls });
          msg(rnd(LINES.take)(m, rnd(RATE[cls])));
          try { const pay = document.getElementById('zkPay'); if (pay) { pay.textContent = Math.floor(q.earned); pay.classList.remove('scar30t'); void pay.offsetWidth; pay.classList.add('scar30t');
              const sc = document.getElementById('zkScene'); if (sc) { const d = document.createElement('div'); d.className = 'scar30m'; d.textContent = '−' + m + ' m'; d.style.left = '50%'; d.style.top = '18%'; sc.appendChild(d); setTimeout(() => d.remove(), 1700); } } } catch (e) {}
          try { if (window.sfx && sfx.coin) sfx.coin(); } catch (e) {}
        });
      } catch (e) { warn(e); }
      return r;
    };

    /* her private sits / dates: she takes it from your wallet instead of the tip jar */
    function walletTake(z, c) {
      const fr = (z.f482 && z.f482.who === c) ? z.f482 : { s: 2, cls: 'mid' };
      const cls = fr.cls in CONFIG.take.cls ? fr.cls : 'mid';
      const want = Math.round(CONFIG.take.base + (fr.s || 2) * CONFIG.take.perStrength + CONFIG.take.cls[cls]);
      later(1500, () => {
        const q = Z(); if (!q || q.done || q !== z || !(typeof S !== "undefined" && S)) return;
        const have = Math.max(0, Math.floor(S.money)), m = Math.min(want, have);
        if (m <= 0) {
          msg(rnd(LINES.brokeWallet));
          if (!q.scarBrokeBoost && q.cur && q.cur.pf) { q.scarBrokeBoost = 1; q.cur.pf.nf = (q.cur.pf.nf || 0) + 1; q.cur.pf.str = (q.cur.pf.str || 1) + 0.3; }
          return;
        }
        S.money -= m; q.scarTook = (q.scarTook || 0) + m; try { renderSide(); } catch (e) {}
        msg(rnd(LINES.takeWallet)(m, rnd(RATE[cls])));
        try { const sc = document.getElementById('zkScene'); if (sc) { const d = document.createElement('div'); d.className = 'scar30m'; d.textContent = '−' + m + ' m'; d.style.left = '50%'; d.style.top = '18%'; sc.appendChild(d); setTimeout(() => d.remove(), 1700); } } catch (e) {}
      });
    }

    /* ---- 🤢 she charges extra when you gag or dry-heave under her (needs the Nausea mod) ---- */
    /* gag surcharge: moved to the Nausea mod (NAUSEA.FEES.scarlet), where the gags live */

    /* ---- sniff lines ---- */
    if (typeof EV483.sniffLine === 'function') {
      const _s = EV483.sniffLine, TIER = ['mild', 'mid', 'tox', 'tox'];
      EV483.sniffLine = function (hit) {
        try {
          const z = Z(), c = z && z.cur;
          if (isHer(c)) {
            if (hit) { const f = z.f482 || {}; let i = f.cls === 'tox' ? 2 : f.cls === 'mild' ? 0 : 1; if (z.hard) i++; return rnd(T.sn[TIER[i]]); }
            return 'Scarlet: ' + rnd(T.cloth) + '.';
          }
        } catch (e) {}
        return _s.apply(this, arguments);
      };
    }
    window.SCARLET = { CONFIG, T, setLock, api };
    if (CONFIG.date.enabled) { try { installDating(api); } catch (e) { warn('dating install failed', e); } }
    try { installChat(); } catch (e) { warn('chat install failed', e); }
  }

  /* =====================================================================================
     SITTER CHAT LOG + more teasing lines
     - A chat box on the left of the face-sit screen (between the Air/Breath/Sniff bars and the
       Sniff / Hold buttons) keeps a log of what the sitter says and does.
     - The bar at the bottom keeps the gameplay information (fart strength, bonuses, clean hold,
       rumbles, XP, money). Minigame choices are not logged.
     - ▾ minimises the box to just the most recent line (remembered in this browser).
     - Every sitter gets extra lines: teasing for the girls, rude for Scarlet and rude customers.
       They speak every few seconds while sitting, after some farts, when you gasp, when you hold.
     ===================================================================================== */
  const CHAT = {
    enabled: true,
    idleMin: 6, idleMax: 8,      // seconds between idle lines while she sits
    gap: 3.5,                    // never two added lines closer than this (seconds)
    afterFart: 0.35, gasp: 0.4, hold: 0.25,   // chance of a reaction line
    maxLines: 40
  };
  const QUIP = {
    akane: {
      idle: [`"Comfy down there? Don't answer, you can't."`, `"I've had regulars with worse seats. Not many."`, `"You're quieter than my Friday crowd. I like it."`, `"Last call's in an hour. You're not going anywhere till then."`, `"Relax. I've poured stronger stuff than this."`, `"Tap out and I'm telling the whole bar."`, `"Good posture. For furniture."`, `"That face you're making? Bartender's tip: don't."`, `She drums her fingers on your chest like it's the bar counter.`, `"You know what you are? Reliable. Rare quality in a man."`, `"Shh. I'm enjoying the quiet. First time all week."`, `"If you're good, I'll pour you something later. If."`],
      fart: [`"Strong pour, huh?"`, `"That one's on the house."`, `"House special. Aged."`, `"Mm. Last night's bar snacks, saying hello."`],
      gasp: [`"Breathe, rookie. Small sips."`, `"Easy. You'll get used to it. Probably."`],
      hold: [`"Holding your breath? Cute. Won't save you."`, `"Counting to ten? I'll wait."`]
    },
    karolina: {
      idle: [`"Please remain still for the duration of the inspection."`, `"Your complaint has been noted and filed. Under 'ignored'."`, `"My cats sit on me like this. You're doing better than the cats."`, `"This will take as long as it takes. Possibly longer."`, `"Form B-17, furniture compliance: you pass. Barely."`, `"I'm auditing your endurance. Results pending."`, `"Do not squirm. Squirming requires a permit."`, `She adjusts her glasses and reads something on her phone, entirely unbothered.`, `"Queue number forty-two. That's you. You'll be here a while."`, `"Fascinating. You're less annoying from this angle."`],
      fart: [`"Please note that in your records."`, `"That was within regulations."`, `"An irregularity. It will not be corrected."`, `"Taxable. On you."`],
      gasp: [`"Breathing outside the designated intervals. Noted."`, `"Composure, please."`],
      hold: [`"Holding your breath is not an approved procedure. Continue."`, `"Very disciplined. Suspiciously so."`]
    },
    kaja: {
      idle: [`"Shh. I'm reading. Stay."`, `"You're warmer than my blanket. Don't let it go to your head."`, `"…You're looking at me. Good. Keep doing that."`, `"My tea's getting cold. That's your fault somehow."`, `"Don't move. You'll lose my page."`, `"I like this chapter. You'll be here a while."`, `"Mm. Comfy."`, `She turns a page slowly, very deliberately not looking down.`, `"Tell me if it's too much. …Actually, don't. I'm busy."`, `"I don't share my reading spot with just anyone, you know."`],
      fart: [`"…Yes. That was me."`, `"Don't make it a whole thing."`, `"That's what you get for staring."`, `"…Herbal tea. Allegedly calming."`],
      gasp: [`"Too much? …I'm not sorry."`, `"Breathe quietly, please. I'm reading."`],
      hold: [`"Holding your breath means you don't trust me. Hm."`, `"You're holding your breath. I can tell. I'm offended."`]
    },
    lavender: {
      idle: [`"Hold still, I'm thinking about lunch."`, `"Peanut butter and banana for breakfast. Just so you know what's coming."`, `"You're very sturdy. Like a good cutting board."`, `"I could get used to this. You won't."`, `"Breathe through your mouth. Chef's advice."`, `"Seasoned to perfection. You, I mean."`, `She hums a little tune and taps out a rhythm on your shoulder.`, `"Rest your eyes. I'll tell you when it's done. It's never done."`, `"This is my break. You're the break room."`, `"Beans tonight. I'm telling you now, as a courtesy."`],
      fart: [`"Oops. The beans."`, `"That's what slow cooking does."`, `"Taste test. Thoughts? …No? Okay."`, `"Chef's special. Don't send it back."`],
      gasp: [`"Too spicy? I'll note it."`, `"Small breaths. Like sipping soup."`],
      hold: [`"Don't hold it in. Unhealthy. For you."`, `"Holding your breath? That's not how tasting works."`]
    },
    lana: {
      idle: [`"Another set. You didn't think we were done?"`, `"Good boy. Stay down."`, `"You're my toy for this set."`, `"Shower? After this. Maybe."`, `"Form check: face, flat. Perfect."`, `"Protein shake for breakfast, lunch and dinner. Plan accordingly."`, `"Don't look at anyone else. Not that you can see anything."`, `She checks her nails, then her phone, then you. You're last.`, `"I could do this all day. You can't. That's the fun part."`, `"If you tap out, I'm adding a set."`, `"Mine. Don't argue."`],
      fart: [`"Rep counted."`, `"That's what gains smell like."`, `"Push through it."`, `"Energy drink. Don't ask which one."`],
      gasp: [`"Weak. Again."`, `"Breathe when I say breathe."`],
      hold: [`"Holding your breath? Cute. Hold it longer."`, `"Tense core, no breathing. I'm almost proud."`]
    },
    sammi: {
      idle: [`"Chat, he's still alive. I think."`, `"Okay chat, new sub goal: he lasts five minutes."`, `"Don't move, I'm in a clutch."`, `"Mods, ban anyone typing 'F'."`, `"Chat's asking if you're okay. I said yes."`, `"This is the comfiest gaming chair I've ever owned."`, `"Stay hydrated, chat. He can't, but we can."`, `She leans forward to read chat, settling her whole weight down.`, `"Thanks for the sub! He says thank you too. Muffled."`, `"Don't wiggle, you're messing up my aim."`, `"Chat wants a face cam. On you. No."`],
      fart: [`"Oops. That's the lag. Definitely the lag."`, `"Chat's spamming the gas mask emote again."`, `"Clip that. Actually, don't."`, `"Energy drink and nachos. Bad combo. For you."`],
      gasp: [`"Respawning?"`, `"Chat says breathe. I said no."`],
      hold: [`"He's holding his breath, chat. Big brain play."`, `"Holding your breath? Chat's betting on how long."`]
    },
    scarlet: {
      idle: [`"You're lumpier than last time."`, `"Did I say you could breathe?"`, `"Stop wriggling, you're scuffing my skirt."`, `"I deserve a better chair. I'll settle for you."`, `"Garlic soup. Two bowls. You're welcome."`, `"If you pass out, that's a fee."`, `"Comfy? Didn't ask."`, `"Stay. Stay. Good furniture."`, `"My last chair cried. Don't cry."`, `"This is the most useful you've ever been."`, `She checks her reflection in her phone and ignores you completely.`, `"Do you know what I could be doing right now? Anything. And I chose this. Be grateful."`, `"Don't speak. You'll ruin it."`, `"If anyone asks, you begged."`],
      fart: [`"That's a premium one. Charge yourself."`, `"Breathe in. That one cost extra."`, `"Mm. Worth every cent of yours."`, `"Garlic bread. Extra garlic. Deal with it."`],
      gasp: [`"Gasping? Pathetic."`, `"Air is a privilege. You haven't earned it."`],
      hold: [`"Holding your breath? Rude. I made that for you."`, `"Nice try. It's not going anywhere. Neither am I."`]
    },
    polite: {
      idle: [`"Is this okay? Tell me if… oh. Right. You can't."`, `"You're a really good seat, you know."`, `"Ten more minutes. Maybe twenty."`, `"Ahh. My feet thank you."`, `"I didn't expect this to be so comfy."`, `"Sorry about my lunch. In advance."`, `She hums along to the mall music.`, `"Do they pay you extra for being this patient?"`],
      fart: [`"Oops! Sorry, sorry!"`, `"That was the burrito, I swear."`, `"…Did you hear something? No? Good."`],
      gasp: [`"Oh! Are you okay down there?"`, `"Breathe! Um. Carefully."`],
      hold: [`"Holding your breath? Smart."`, `"Oh, you're holding your breath. Clever chair."`]
    },
    rude: {
      idle: [`"Stop moving, chair."`, `"Ugh. Lumpy."`, `"I paid for this. Act like it."`, `"You smell like the floor."`, `"Don't talk. Don't breathe. Just be a chair."`, `"Hurry up and be comfortable."`, `"Is this the best they've got?"`, `She scrolls her phone, loudly bored.`, `"If you complain, I'm leaving a review."`],
      fart: [`"Deal with it."`, `"You're welcome."`, `"Breathe that in, it's the best part of your day."`],
      gasp: [`"Gross. Quieter."`, `"Don't be dramatic."`],
      hold: [`"Good. Stay quiet."`, `"Holding your breath? Finally, some manners."`]
    },
    n1: { idle: [`"Shh. Libraries and chairs should be quiet."`, `She turns a page with a soft, satisfied sigh.`, `"Just one more chapter. I promise. I always promise."`, `"You're a very good bookmark."`], fart: [`"I'm so sorry. That was… not a library sound."`, `"Oh no. Please don't tell anyone."`] },
    n2: { idle: [`"Ai, my legs. Six classes today, querido."`, `She sways gently to music only she can hear.`, `"You're a better seat than my studio bench."`, `"Stay still, I'm stretching. A little."`], fart: [`"Hah! That's the samba section, sorry!"`, `"Bass drop! You okay down there?"`] },
    n3: { idle: [`She keeps shifting to find the perfect angle for her sketch.`, `"Don't move, I'm drawing the ceiling. And you're the ceiling's floor."`, `"Can I draw you later? From this angle, obviously."`, `"Sorry, sorry, I fidget. I'll stop. I won't."`], fart: [`"That was… a creative choice. Sorry!"`, `"Oops. Coffee and pastries."`] },
    n4: { idle: [`"Long shift. You're the best thing that's happened to me today."`, `"Don't worry, I'm trained for smoke. You're not."`, `"Twelve hours on my feet. Don't you dare move."`, `She stretches her arms, cracking her knuckles. You feel every inch of it.`], fart: [`"Smoke alarm would've gone off for that one."`, `"Station chili. Sorry, buddy."`] },
    n5: { idle: [`"This chair is so last season."`, `"Ugh. I sell nicer things than you."`, `"Don't breathe on my skirt. It's dry-clean only."`, `"You'd never get a job in my boutique."`, `"Stop. Moving."`], fart: [`"Consider it a free sample."`, `"That's designer, by the way."`] },
    n6: { idle: [`"Breathe slow and steady. Nurse's orders."`, `"Pulse feels fine. Probably."`, `"Twelve-hour shift. You get to be my recovery position."`, `"If you black out, I know exactly what to do. Don't test me."`], fart: [`"Hospital cafeteria. I'm sorry, truly."`, `"Clinically speaking, that was bad."`] },
    t1: { idle: [`"I'm billing this as a break. Billable."`, `"Objection: you're squirming."`, `"Hold still. I'm reading a contract."`], fart: [`"Sustained."`, `"Let the record show: oops."`] },
    t2: { idle: [`"One more minute. Then another. That's how sets work."`, `"Engage that core. Your face's core."`, `"Good form. Stay down."`], fart: [`"Pre-workout. Strong stuff."`, `"That's the shake talking."`] },
    t3: { idle: [`"Hold still, I'm reconciling the numbers."`, `"You're a very balanced seat. Like a good ledger."`, `"Quarter end. I'm not moving."`], fart: [`"That doesn't add up. Sorry."`, `"Rounding error."`] },
    t4: { idle: [`"Exam tomorrow. Don't distract me."`, `"Is it weird that this helps me study?"`, `"Sorry, I'm super tired. Five more minutes."`], fart: [`"Cafeteria food. I'm so sorry."`, `"Ah! That was the energy drink!"`] },
    t5: { idle: [`"Double shift. Bless you, honestly."`, `"I smell like coffee. You'll smell like me."`, `"Don't move. My feet are crying."`], fart: [`"Espresso. Double shot."`, `"Oat milk. Never again."`] },
    t6: { idle: [`"Hold my bags. I mean, hold still. Same thing."`, `She rearranges her shopping bags on your chest.`, `"I'm resting before round two. Of shopping."`], fart: [`"Food court. Big mistake."`, `"That one's on sale."`] },
    cp1: { idle: [`"Stay still, I'm rebooting."`, `"Comfy. Ten out of ten. Would sit again."`, `"Don't mind me, just patching my costume."`], fart: [`"Fatal error."`, `"Buffer overflow, sorry."`] },
    cp2: { idle: [`"Careful, this armour took me three weeks."`, `"Hold still while I fix this prop."`, `"Foam and hot glue. And you."`], fart: [`"That's the con food. Every year."`, `"Sorry! The garlic stand got me."`] },
    cp3: { idle: [`"Chat, this is my new gaming chair."`, `"Don't move, I'm in a boss fight."`, `"Ten more minutes, then I'm back on stream."`], fart: [`"Lag spike."`, `"That one was a crit."`] }
  };

  function installChat() {
    if (!CHAT.enabled) return;
    const Zk = () => window.__zk || G('ZK');
    const now = () => { const z = Zk(); return z ? (z.t || 0) : 0; };
    const fmt = (t) => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    let MIN = false; try { MIN = localStorage.getItem('scChatMin') === '1'; } catch (e) {}
    const css = document.createElement('style');
    css.textContent = `#scChat{position:absolute;left:9px;width:243px;z-index:60;display:flex;flex-direction:column;border-radius:14px;background:rgba(28,18,30,.74);border:1px solid rgba(255,255,255,.14);box-shadow:0 4px 16px rgba(0,0,0,.35);overflow:hidden;font:13px/1.35 system-ui,-apple-system,sans-serif;color:#f4ecf2;pointer-events:auto}
#scChat .hd{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;font-weight:700;font-size:12px;background:rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.08);cursor:pointer;user-select:none}
#scChat .hd .tg{opacity:.65;font-size:12px;padding:0 2px}
#scChat .log{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;padding:8px 10px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 22%);mask-image:linear-gradient(180deg,transparent 0,#000 22%)}
#scChat .m{display:flex;gap:7px;align-items:flex-start;flex:0 0 auto}
#scChat .t{flex:0 0 auto;font-size:10.5px;opacity:.5;padding-top:2px;font-variant-numeric:tabular-nums}
#scChat .b{background:rgba(255,255,255,.07);border-radius:10px 10px 10px 3px;padding:5px 8px}
#scChat .n{font-weight:700;font-size:11.5px;margin-right:4px}
#scChat .m.new .b{background:rgba(255,255,255,.16);box-shadow:0 0 0 1px rgba(255,255,255,.18)}
#scChat .m.act .b{background:transparent;font-style:italic;opacity:.82;padding-left:2px}
#scChat .dv{flex:0 0 auto;text-align:center;font-size:10.5px;opacity:.55;letter-spacing:.03em}
#scChat.min .log{-webkit-mask-image:none;mask-image:none}
#scChat.min .m:not(:last-child),#scChat.min .dv{display:none}
@media (max-height:560px){#scChat:not(.min) .m:not(:nth-last-child(-n+2)){display:none}}`;
    document.head.appendChild(css);

    const COL = ['#ff8fa3', '#c49bff', '#8fd3ff', '#ffd27a', '#9ff0b5', '#ffb38a'];
    const colOf = (k) => k === ID ? '#ff6b6b' : k === 'sammi' ? '#c49bff' : COL[Math.abs([...String(k)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % COL.length];
    let log = [], lastKey = null, lastAdd = -99, nextIdle = 0, box = null;
    const curInfo = () => {
      const z = Zk(), c = z && z.cur; if (!c) return null;
      const key = c.g || c.th || c.id || 'x';
      const nm = c.n || (c.g && G('GIRLS')[c.g] && G('GIRLS')[c.g].name) || 'Her';
      return { c, key, name: nm };
    };
    function place() {
      if (!box) return;
      const top = document.getElementById('wd52L'), bot = document.getElementById('wd52TL');
      const tr = top && top.getBoundingClientRect(), br = bot && bot.getBoundingClientRect();
      const t = tr && tr.height ? tr.bottom + 8 : 220, b = br && br.height ? window.innerHeight - br.top + 8 : 170;
      box.style.top = t + 'px';
      if (MIN) { box.style.bottom = ''; box.style.maxHeight = '120px'; } else { box.style.bottom = b + 'px'; box.style.maxHeight = ''; }
      if (br && br.width) box.style.width = Math.round(br.width) + 'px';
    }
    function ensure() {
      const w = document.getElementById('zk37'); if (!w) return null;
      if (box && box.isConnected) return box;
      box = document.createElement('div'); box.id = 'scChat';
      box.innerHTML = `<div class="hd"><span class="ti">💬</span><span class="tg"></span></div><div class="log"></div>`;
      box.querySelector('.hd').addEventListener('click', () => { MIN = !MIN; try { localStorage.setItem('scChatMin', MIN ? '1' : '0'); } catch (e) {} render(); });
      w.appendChild(box); render(); return box;
    }
    function esc(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); }
    function render() {
      if (!ensure()) return;
      const info = curInfo();
      box.classList.toggle('min', MIN);
      box.querySelector('.ti').textContent = '💬 ' + (info ? info.name : 'Chat');
      box.querySelector('.tg').textContent = MIN ? '▸' : '▾';
      const L = box.querySelector('.log');
      L.innerHTML = log.slice(-CHAT.maxLines).map((e, i, a) => e.dv
        ? `<div class="dv">— ${esc(e.text)} —</div>`
        : `<div class="m${e.act ? ' act' : ''}${i === a.length - 1 ? ' new' : ''}"><span class="t">${fmt(e.t)}</span><div class="b">${e.act ? '' : `<span class="n" style="color:${e.col}">${esc(e.who)}</span>`}${esc(e.text)}</div></div>`).join('');
      place();
    }
    function add(text, act) {
      const info = curInfo(); if (!info || !text) return;
      if (info.key !== lastKey) { lastKey = info.key; if (log.length) log.push({ dv: 1, text: info.name }); }
      const tx = String(text).trim();
      if (tx.indexOf(info.name) === 0) act = true;   // "Rin gets up…" — already says who it is
      log.push({ t: now(), who: info.name, col: colOf(info.key), text: tx, act: !!act });
      if (log.length > CHAT.maxLines * 2) log = log.slice(-CHAT.maxLines);
      render();
    }
    window.SC_CHAT = { add, log: () => log, CHAT, QUIP };

    /* --- route messages: speech/actions → chat, gameplay info → bottom bar --- */
    const Q = /["„“”«»]/;
    const PL_ONLY = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
    const GAMEPLAY = /(\+|−|-)\s?\d|\d+\s?(m|%|s)\b|XP|premi|bonus|Przetrwa|survived|made it through|clean hold|czysty|rumble|burczy|Tolerance|Tolerancj|TĄP|Usiad|You lie down|Kładziesz/i;
    const SMELL = /\s*(The smell seeps in everywhere\.|Zapach wciska się wszędzie\.)\s*/;
    let buf = null, bufT = 0;
    const _m = zkMsg;
    function flush() {
      const t = buf; buf = null; if (t == null) return;
      try {
        const z = Zk(); const info = curInfo();
        if (!z || !info || (z.log && z.log.length && z.log[z.log.length - 1].k === 'wp51ans' && performance.now() - bufT < 400)) return _m(t);
        const s = String(t);
        const paren = (s.match(/\([^)]*\)/g) || []).join(' ');
        const hasQ = Q.test(s);
        if (hasQ) {
          let say = s.replace(/\([^)]*\)/g, '').replace(SMELL, ' ').replace(/\s{2,}/g, ' ').trim();
          const smell = SMELL.test(s);
          add(say, false);
          const meta = [smell ? '💨 The smell seeps in everywhere.' : '', paren].filter(Boolean).join(' ');
          if (meta) _m(meta);
          return;
        }
        // no quote: narration about her goes to the chat, gameplay / system lines stay at the bottom
        if (!GAMEPLAY.test(s) && /^(She |Her |Scarlet |Sammi |[A-Z][a-z]+ (in|from|with) |Customer )/.test(s) && s.length < 160) { add(s.replace(/\([^)]*\)/g, '').trim(), true); if (paren) _m(paren); return; }
        if (info && info.name && s.indexOf(info.name) === 0 && !GAMEPLAY.test(s) && s.length < 160) { add(s, true); return; }
        _m(t);
      } catch (e) { try { _m(t); } catch (x) {} }
    }
    window.__scZkMsg = function (t) { buf = t; bufT = performance.now(); clearTimeout(window.__scZkT); window.__scZkT = setTimeout(flush, 70); };
    (0, eval)('zkMsg=window.__scZkMsg');

    /* --- extra lines --- */
    const pool = (info, kind) => {
      const k = info.key, R = info.c.rude && !QUIP[k] ? QUIP.rude : null;
      const P = QUIP[k] || R || (info.c.rude ? QUIP.rude : QUIP.polite);
      const arr = (P && P[kind]) || (kind !== 'idle' && (info.c.rude ? QUIP.rude : QUIP.polite)[kind]) || null;
      return arr && arr.length ? arr : null;
    };
    const isAct = (s) => !/^["„“]/.test(s);
    function quip(kind, force) {
      const z = Zk(); const info = curInfo(); if (!z || !info || z.done) return;
      if (z.phase !== 'sit') return;
      const t = now(); if (!force && t - lastAdd < CHAT.gap) return;
      const a = pool(info, kind); if (!a) return;
      const used = (z.scUsed = z.scUsed || {});
      let pick = a.filter(x => !used[x]); if (!pick.length) { for (const x of a) delete used[x]; pick = a.slice(); }
      const s = rnd(pick); used[s] = 1; lastAdd = t;
      add(s, isAct(s));
    }
    setInterval(() => {
      try {
        const z = Zk();
        if (!z || z.done) { if (log.length && !z) { log = []; lastKey = null; } return; }
        ensure(); place();
        if (z.phase !== 'sit') { nextIdle = now() + 2.5; return; }
        if (now() >= nextIdle) { quip('idle'); nextIdle = now() + CHAT.idleMin + Math.random() * (CHAT.idleMax - CHAT.idleMin); }
      } catch (e) {}
    }, 500);
    window.addEventListener('resize', () => { try { place(); } catch (e) {} });
    // new session → fresh log
    const _start = G('zkStart');
    if (typeof _start === 'function') { window.__scZkStart = function () { log = []; lastKey = null; lastAdd = -99; nextIdle = 0; if (box) box.remove(); box = null; return _start.apply(this, arguments); }; (0, eval)('zkStart=window.__scZkStart'); }
    const _fz = G('zkFart');
    window.__scFart = function () { const r = _fz.apply(this, arguments); try { if (Math.random() < CHAT.afterFart) setTimeout(() => quip('fart'), 2400); } catch (e) {} return r; };
    (0, eval)('zkFart=window.__scFart');
    const _g = G('zk41Gasp');
    if (typeof _g === 'function') { window.__scGasp = function () { const r = _g.apply(this, arguments); try { if (Math.random() < CHAT.gasp) setTimeout(() => quip('gasp'), 700); } catch (e) {} return r; }; (0, eval)('zk41Gasp=window.__scGasp'); }
    const _h = G('zk41Set');
    if (typeof _h === 'function') { window.__scHold = function (on) { const z = Zk(); const was = z && z.hold; const r = _h.apply(this, arguments); try { if (on && !was && Math.random() < CHAT.hold) setTimeout(() => quip('hold'), 900); } catch (e) {} return r; }; (0, eval)('zk41Set=window.__scHold'); }
  }

  /* =====================================================================================
     SCARLET AS A DATEABLE HEROINE (secret)
     - Meet her in the Living Chair 5 times (CONFIG.unlockAfter) and she starts showing up at the
       mall every day 12:00–17:00 (and at the bar 19:00–21:00 from ❤35 for "Dinner on your tab").
       She won't hang out with you if you come to her with less than 300 m.
     - Meeting her at the mall: she sits on you right away (tap out locked) — like a private sit,
       she gains affection, and she takes money from your wallet for every fart.
     - Talks, gifts, address at ❤45, a story event at her apartment (❤50+), date and ending,
       and two minigames on her terms: 🛍️ Shopping break (mall) and 🍷 Dinner on your tab (bar).
     ===================================================================================== */
  function installDating(api) {
    const GIRLS = G('GIRLS'), GIDS = G('GIDS');
    if (!GIRLS || !GIDS) return warn('dating: game tables not found');
    const DC = CONFIG.date;
    const clone = (v) => JSON.parse(JSON.stringify(v === undefined ? null : v));
    const unlocked = () => !!((typeof S !== "undefined" && S) && S.scarUnlocked);

    const SC = {
      name: 'Scarlet', full: 'Scarlet', age: 30, job: '"brand consultant" (nobody knows what that means)',
      skin: '#f2c3a8', hair: '#e0201c', eyes: '#7a1a14', outfit: '#e9eef5', trim: '#8a6f5e', style: 'short', top: 'blouse',
      desc: `Thirty, red-haired, loud, and absolutely certain the world owes her. She calls herself a "brand consultant", lives on garlic bread and other people's money, and treats every chair, queue and wallet as hers by right. Somewhere under the attitude is someone who has never once been told "no" and stayed. You keep turning up anyway, which annoys her, which she likes.`,
      likes: { wino: 2, l_perfumy: 2, l_czekoladki: 2, czekolada: 1, kwiaty: 1, f_chili: 1, f_cebula: 1, mietowki: -2, odswiezacz: -2, kalkulator: -2, apteczka: -1 },
      greet: [
        `"Oh. It's you. The lumpy one." She doesn't look up from her phone.`,
        `"You're late. I don't care what time we said. You're late."`,
        `Scarlet looks you up and down. "Did you bring your wallet? Good. Then you can stay."`,
        `"Finally. My feet hurt. You know what that means."`
      ],
      fart: [
        `A small one. Scarlet doesn't even pause her scrolling. "You're welcome."`,
        `A clear one. Scarlet sniffs, unbothered. "Garlic bread. Deal with it."`,
        `A loud one, right in public. People turn. Scarlet stares them down until they look away.`,
        `A thunderous one. Scarlet smiles for the first time today. "Now THAT was worth paying for."`
      ],
      react: {
        good: `Scarlet narrows her eyes. "Hm. You didn't even flinch. Fine. You can stay a bit longer."`,
        bad: `"Coughing? In MY air? Pathetic." She hands you nothing.`,
        hold: `"Holding your breath? That's rude. I made that for you."`,
        escape: `You step away. Scarlet doesn't move. "Come back when you've grown a spine. And a bigger wallet."`
      },
      talks: [
        { q: `My last boyfriend said I was "a lot". I told him he was "not enough". Which of us was right?`,
          a: [[`You were. Obviously.`, 10, `"Correct answer. You're learning."`],
              [`Maybe a bit of both?`, -3, `"Wrong. Try again in a year."`],
              [`I like a lot.`, 8, `She looks at you properly for a second. "...Huh. Do you."`]] },
        { q: `I don't do "paying". It's not a principle, it's a lifestyle. Problem?`,
          a: [[`No problem at all.`, 9, `"Good. I knew you were the paying type."`],
              [`It's a bit of a problem.`, -5, `"Then it's YOUR problem." She checks her nails.`],
              [`As long as you're worth it.`, 7, `"Oh, I'm worth it. Ask anyone. Don't ask anyone."`]] },
        { q: `Everyone at the mall knows my name. Do you know why?`,
          a: [[`Because you're unforgettable.`, 10, `"Exactly. Write that down."`],
              [`Because you never pay?`, 2, `"...Because I'm a VIP." She's smirking, though.`],
              [`Because you shout it at people?`, -2, `"Only at people who deserve it. Careful."`]] },
        { q: `I had garlic bread for breakfast, lunch and dinner. Say something nice about it.`,
          a: [[`You've got commitment.`, 8, `"Finally, someone gets it."`],
              [`That explains a lot.`, -3, `"It explains NOTHING. It's a lifestyle."`],
              [`Brave. I respect it.`, 9, `"Brave. Yes. I'm brave." She seems genuinely pleased.`]] },
        { q: `Somebody told me I'm "entitled". To what, exactly? Everything? Yes. Next question.`,
          a: [[`To everything. That's fair.`, 9, `"See? You get it. Nobody gets it."`],
              [`Maybe to a little less?`, -4, `"A little less. A LITTLE LESS? Get out of my sight. ...Not that far."`],
              [`You're entitled to a good day, at least.`, 10, `She blinks. "...That was annoyingly sweet. Don't do it again." (Do it again.)`]] },
        { q: `Do you know what it's like to be the best thing in every room? Exhausting. Rub my shoulders.`,
          a: [[`Rub her shoulders.`, 11, `"Mm. Acceptable. Two more minutes. Then three."`],
              [`Maybe later.`, -3, `"There is no later. There's now, and there's me being annoyed."`],
              [`Only if you say please.`, 4, `"...Please." She says it like it physically hurts. It's a start.`]] },
        { q: `My mother calls every Sunday to ask when I'll "settle down". Settle where? On what?`,
          a: [[`On me, apparently.`, 10, `Scarlet snorts so hard she has to turn away. "Ugh. You're funny. Stop it."`],
              [`Maybe she just misses you.`, 6, `"...Maybe." She goes quiet for a moment. "Don't tell her I said that."`],
              [`She has a point.`, -4, `"Wow. You and her should start a club. Without me."`]] },
        { q: `Here's a secret. Everybody leaves. I just make them pay before they do. ...Why are you still here?`,
          a: [[`Because I'm not going anywhere.`, 12, `Scarlet looks at you for a long time. "...We'll see." She doesn't look away first.`],
              [`Honestly? I'm not sure.`, 2, `"At least you're honest. Ugh. That's worse."`],
              [`You still owe me money.`, 7, `"I owe you NOTHING." She's laughing, though. Really laughing.`]] }
      ],
      event: {
        t: `At her apartment. Scarlet opens the door in a silk robe with a stack of envelopes in her hand. "Rent's due. My 'investor' stopped answering his phone. I'm not asking. I'm informing you that you're about to help." She fans the envelopes like a hand of cards, then — quieter — "...You don't have to. Everyone else said no."`,
        a: [
          [`Pay her rent (−${DC.eventCost} m)`, 15, `You pay. Scarlet stares at the receipt for a long moment, then shoves it in a drawer. "This doesn't mean anything." She makes you dinner. Garlic bread. It's the first thing anyone has seen her pay for, in a way. She sits a little closer than she needs to for the rest of the night.`, { scarRent: 1 }],
          [`"No. But I'll help you find something cheaper."`, 4, `"Cheaper? Cheaper?!" She slams the door. Three minutes later it opens again. "...Fine. Come in. You're doing the spreadsheets."`]
        ]
      },
      date: `Date night, Scarlet-style: the most expensive restaurant she could find, a table she "reserved" under your name, and three bottles of wine you did not order. She sends the steak back twice on principle. Somewhere around dessert she stops performing, kicks off her heels under the table, and tells you about the first time she ever got her own way, and how it felt like the whole world would end if she ever stopped. You pay. Of course you pay. But she holds your hand on the walk home and doesn't let go at the door.`,
      ending: `Scarlet makes the announcement at the mall, loudly, to a shop assistant who did not ask. "This one's mine. He pays for everything and he never leaves. Do you know how rare that is?" A year later she still never pays, still sits wherever she likes, and still takes "tips" out of your wallet every morning. But she's started leaving notes in their place. Most of them just say "mine". One of them, the one you keep, says "thank you for staying".`,
      fetish: true
    };

    const FILL = {
      TEND: { gas: [1.25, 1.2], smell: [1.45, 1.3] },
      MEALS: [['a whole basket of garlic bread', 1, 1.2], ['a kebab with extra onions', 1, 1.1], ['chili with beans she made someone else buy', 1.2, 1], ['"just a salad" (with garlic dressing)', 0.5, 0.9]],
      HOURS: [10, 24], PITCH: 1.0, SRATE: 1.0, FBADJ: { s: 1, y: '0px' }, FACEPOS: ['40%', '14%', 2.4],
      LIBBASE: 30, HYGB: 52, SIDEC: ['#e0201c', '#4a0d0b', '#ffb3a7'],
      FOODLIKE: { f_chili: 2, f_cebula: 2, f_fasolka: 1, f_bigos: 1, f_brokuly: -2, f_mieta: -2 },
      GPREF: { praca: 2, jedzenie: 3, sport: -3, ksiazki: -2, zart: 1 },
      GCOMP: `"Yes. I know. Keep going."`,
      GJEAL: `"Oh, you've been spending time with HER? On whose money?" Scarlet's smile is extremely thin.`,
      GFR: `Scarlet: "That was me. You're welcome."`,
      HOMEN: `Scarlet's apartment`,
      HOMED: `Rented, gorgeous, and very much not paid for: a velvet sofa, forty pairs of heels, a fridge with nothing in it but wine and garlic butter, and a mirror in every room.`,
      V40_WORK: 'h_scarlet',
      TNH: { shoe: 'heels', shoeL: 'heels', couch: 'the velvet sofa', bath: 'The bathroom is all mirrors, expensive soap and a candle that smells like money.', laundry: 'silk blouses and a lot of very small socks' },
      DIET: { base: [0.3, 0.5], desc: 'garlic bread, kebab with onions, garlic soup and anything someone else pays for',
        b: [['kawa_ciastko', 2], ['kanapka_cebula', 2], ['nic', 1]],
        l: [['czosnkowa', 3], ['kebab', 2], ['chili', 2], ['cebulowa', 1]],
        d: [['kebab', 2], ['chili', 2], ['degustacja', 2], ['czosnkowa', 2], ['fasolowa', 1]],
        wk: { 5: { l: 'czosnkowa', d: 'degustacja' } }, wkd: 'Saturday: garlic soup at the mall, a tasting menu at night (on your tab)' },
      CYCHINT: { men: [`"I'm in pain. That means you're in pain. Fetch me something."`], pms: [`"Everything is irritating. You especially. Stay."`], ovu: [`"I look incredible today. Say it."`], fol: [`"Good mood. Don't ruin it."`] },
      HYGL: { low: [`Scarlet smells of garlic, sweat and expensive perfume losing the fight. "Don't. I'm busy being fabulous."`], fresh: [`Scarlet smells of expensive perfume and, faintly, garlic. Always garlic.`] },
      SHOWER: [`"A shower? Is that a hint? ...Fine. Don't touch anything."`, `Scarlet comes back in a towel turban. "Better? Don't answer that."`],
      OUTV: { yes: `"An outfit change? For you? ...Fine. Wait."`, no: `"No. This outfit is perfect. You're the problem."`, work: `"This is my work outfit. I work at being looked at."` },
      VISIT: {
        food: 'wino', act: 'film',
        ask: `"Your place? What's in it for me?"`, yes: `"Fine. Order food. Expensive food. I'll be there when I'm there."`,
        no: `"I'm busy. Being me. It's a full-time job."`, noGas: `"Not today. Today I'm a biological weapon and I want an audience that PAYS."`,
        arrive: `Scarlet walks in without knocking and inspects the place like a landlord. "Small. Cheap. ...It'll do."`,
        stink: `Scarlet sniffs. "Something smells in here. And for once it isn't me."`, stinkBad: `"This is a biohazard. Fix it, or I leave and you pay for my taxi."`,
        favFood: `"Red wine. The expensive one? ...You actually listened. Don't get used to me saying that."`, okFood: `"Fine. It's food. You're paying for the next one too."`,
        favAct: `You watch a trashy reality show. Scarlet insults every contestant by name and steals all the popcorn. It is, somehow, a lovely evening.`,
        okAct: `It's fine. She spends most of it on her phone, but her feet end up in your lap and stay there.`,
        leave: `"Acceptable evening. I'm taking the leftovers." She takes the leftovers, and your umbrella.`
      },
      EXV: { style: 'rude', accept: `"Your place. I had the garlic soup. Consider yourself warned. Not that you get a choice."`,
        lines: [`Scarlet doesn't even look up. "You're welcome."`, `"That one was a gift. You'll thank me later."`, `"Open a window? In MY presence? Rude."`, `"Breathe it in. That's premium."`, `"Stop making that face. It's unattractive."`, `"Garlic soup. Two bowls. Don't ask questions you don't want answered."`],
        end: `"That was fun. For me." She grabs her bag. "Same time next week. Bring snacks."` },
      SURP: { knock: `A text: "I'm outside. Open the door. Now."`, ext: `"Open. The. Door. I'm not asking twice. I'm asking once, very loudly."`, notice: `"I can SEE your shadow under the door."`,
        away: `A note on your door: "Came by. You weren't here. Unacceptable. —S." There's a lipstick kiss on it, and an invoice.`, bad: `"Wow. Okay. I'll remember this."`, hidden: `A text: "I know you're in there. I'll remember this too."` },
      FAINTG: { d: 2, e: 10, t: `Scarlet stands over you, tapping her heel. "Get up. You're embarrassing me. ...Are you okay? Get UP."` },
      NIGHT: { yes: `"Sleep over? At yours? ...Fine. I'm taking the good side of the bed. Both sides are mine."`, no: `"No. I need my beauty sleep, and so do you, clearly."`,
        low: `Scarlet scrolls her phone in the dark, glowing like a villain.`, mid: `Scarlet complains about the pillows, the blanket and you, then falls asleep mid-sentence.`, midYes: `"Fine. You can have the couch. It's still mine."`,
        high: `Scarlet falls asleep sprawled across the whole bed. You get eleven centimetres.`, playOk: `"One more episode. Then you can massage my feet."`, cuddle: `She steals the blanket, then pulls you in with it.`,
        refuse: `"No. Sleeping is a solo sport. For me."`, refuseSoft: `"Not tonight. Maybe. Don't push it."`, after: `"Acceptable night. Coffee. Now."`, fade: `Scarlet's grumbling fades into soft snoring.`,
        sleepNow: `"Lights off. I said OFF."`, cuddleSleep: `Scarlet sleeps with one hand fisted in your shirt, like you might leave.`, couch: `You take the couch. She throws a pillow at you. "Don't say I never gave you anything."`,
        sleepFart: `Scarlet, fast asleep, lets one rip and mumbles, "...you're welcome..."`, sit: `"No. Sleeping."`, slide: `"No. Sleeping."`, stop: `"FINE. Lights out."`,
        playLines: [`"One more."`, `"Don't you dare fall asleep before me."`], sleepLines: [`"...mine..."`, `"...put it on his tab..."`],
        mornLow: `Scarlet is already up, wearing your shirt, eating your breakfast. "Morning. You're out of eggs."`, mornHigh: `Scarlet is still in bed, buried in blanket. "Coffee. Then talk. Then more coffee."` },
      V30: { flirt: [`"You're staring. Good. Keep doing it." Scarlet flicks her hair at you.`, `Scarlet hooks a finger in your collar and pulls you closer. "You're mine for the evening. Try to keep up."`, `"I've decided you're handsome today. Don't let it go to your head. It's my decision, not yours."`], ffProp: `Scarlet looks back over her shoulder with a smug little smile. "I've got something for you. You should be grateful. Want it closer?"`, bedProp: `Scarlet sprawls face-down across her bed. "You. Tiny. Massage. Now. My shoulders are carrying this whole city."`, bedAsk: `You ask Scarlet if she'd lie on her stomach so you could… walk around a bit.`, bedYes: `"Obviously." Scarlet lies face-down like a queen receiving tribute. "Start with the shoulders. Do a good job and I might let you stay."`, bedNo: `"Not tonight. I'm not in the mood. Bring me garlic bread instead."`, bedEnd: `Scarlet stretches like a satisfied cat. "Adequate. Fine. Good. Very good. Don't tell anyone I said that."`, z: { sheet: `Silk sheets, garlic and expensive perfume. Scarlet stretches out next to you like a red-headed mountain range.`, back: `Scarlet's back. "Higher. HIGHER. There. Don't stop."`, butt: `"Excuse me, that's VIP only." Scarlet laughs, and the ground rolls under you.`, thighs: `"Careful. Those are expensive."`, calves: `"My calves are KILLING me. Heels are a war."`, feet: `Scarlet's feet, after a day in heels she refused to take off. "Kiss them. Kidding. Mostly."` }, tickle: `"Don't you DARE tickle— HAHA!" Scarlet thrashes.`, shift: `Scarlet sighs and rolls onto her side without warning.`, wiggle: `Scarlet sways her hips on purpose. "Hold on tight, peasant."`, fadeAsk: `Scarlet looks back at you through her lashes. "Grow back. Come here. That's an order."`, fade: `Scarlet switches off the lamp. "Come here." The rest of the night belongs only to the two of you.`, arrive: `"Shoes off. Wallet out. Sit."`, arriveHot: `Scarlet doesn't get up from the sofa. "You're late. Come here."`, stayYes: `"Stay? Fine. You're on the floor. ...Or not."`,
        stayNo: `"Not tonight. I have a facial at nine and you snore."`, morning: `You wake up at Scarlet's. She's at the mirror. "Morning. You owe me a coffee."`,
        invite: `"Come over tonight. Bring wine. Good wine."`, decline: `"Your loss. Literally."`,
        fade: `Scarlet lets the silk robe slip off one shoulder and looks back at you, for once not smirking. "You paid my rent. Nobody's ever done that. ...Come here. And don't you dare make it weird."` }
    };

    GIRLS[ID] = SC;
    for (const name in FILL) { const T2 = G(name); if (!T2) { warn('missing table', name); continue; } T2[ID] = clone(FILL[name]); }
    const SCHED = G('SCHED');
    const ALL = [0, 1, 2, 3, 4, 5, 6];
    const ANCH = [[ALL, 12, 17, 'galeria'], [ALL, 19, 21, 'bar']];   // every day once unlocked (she's eager to take your money)
    if (SCHED) SCHED[ID] = { work: ['galeria', 0, 0, []], anch: ANCH.map(a => [a[0].slice(), a[1], a[2], a[3]]), free: [['galeria', 3], ['bar', 2], ['bistro', 1], ['basen', 1]] };   // basen: you can ask her to the pool (swimsuit)
    const anchorLoc = (d, m) => { const wd = wday(d), h = m / 60; for (const [ds, a, b, loc] of ANCH) if (ds.includes(wd) && h >= a && h < b) return loc; return null; };
    { const _w = whereAt; whereAt = function (g, d, m) {
        if (g !== ID) return _w.apply(this, arguments);
        if (!unlocked()) return null;
        const r = _w.apply(this, arguments);
        if (r === 'h_' + ID) return r;
        const a = anchorLoc(d, m);
        if (a) { if (a === 'bar' && (S.symp[ID] || 0) < DC.dinnerUnlock) return null; return r === a ? a : r; }
        const st = S && S.stay53 && S.stay53[ID]; return (st && r === st.loc) ? r : null;
      }; }
    if (typeof homeFree === 'function') { const _hf = homeFree; homeFree = function (g) { return g === ID ? (unlocked() && whereAt(ID, S.day, S.min) == null) : _hf.apply(this, arguments); }; }
    try { const EVG = G('EVGATE'); if (EVG) EVG[ID] = 'h_' + ID; } catch (e) {}   // her story event only at her apartment

    const V40T = G('V40T');
    if (V40T) V40T[ID] = {
      work: { q: `Welcome to my place. Rule one: don't touch anything. Rule two: everything here is mine, including you, for the evening.`, a: [[`Understood.`, 9, `"Good boy."`], [`Including me?`, 6, `"Especially you."`], [`Can I at least sit?`, 4, `"On the floor. The sofa is for people who pay rent. ...So, nobody."`]] },
      morn: { q: `It's too early. I want breakfast, a massage and an apology. Pick one to start with.`, a: [[`Breakfast. I'll make it.`, 9, `"Good choice. Extra garlic."`], [`The massage.`, 8, `"Mm. Correct."`], [`What am I apologising for?`, -2, `"For asking."`]] },
      eve: { q: `Evening. You can take me somewhere expensive, or somewhere very expensive.`, a: [[`Very expensive.`, 9, `"Finally, someone with ambition."`], [`Somewhere quiet?`, 6, `"...Quiet. Fine. Quiet AND expensive."`], [`Takeaway on your sofa?`, 3, `"Ugh. ...Fine. You're paying for the takeaway."`]] },
      love: { q: `I've been thinking. That's rare, so pay attention. You haven't left yet. Why?`, a: [[`Because I like you. Even the rude parts.`, 12, `Scarlet goes very still. "...Especially the rude parts, I hope." She's blushing. She will deny this.`], [`Habit?`, 3, `"Habit. Charming." She rolls her eyes, but she's smiling.`], [`Your wallet's lighter than mine. Mine's lighter than it was.`, 6, `"That's called a relationship, sweetie."`]] },
      night: { q: `Last night. You stole the blanket. Explain yourself.`, a: [[`You stole it first.`, 8, `"Irrelevant."`], [`I'm sorry.`, 7, `"Accepted. This time."`], [`It was MY blanket.`, 3, `"Was."`]] }
    };
    const V433F = G('V433F');
    if (V433F) V433F[ID] = { low: [`Scarlet doesn't even look over. "You're welcome."`, `"Breathe it in. It's free. For you."`], mid: [`"You stayed. Good. That's what I pay you for. ...Not that I pay you."`, `"Didn't flinch? Huh. Maybe you're worth keeping."`], high: [`"Come closer. That one was for you specifically."`, `Scarlet smirks. "Admit it. You'd miss this."`] };
    const V43_FEEL = G('V43_FEEL'); if (V43_FEEL) V43_FEEL[ID] = [[`"I feel FANTASTIC. Obviously."`, `She flips her hair.`], [`"Garlic soup. Two bowls. You've been warned."`, `She pats her stomach, unrepentant.`], [`"I am a WEAPON today. Keep your distance. Or don't. Actually, come here."`, `She grins, wicked.`]];
    const ZK40_HER = G('ZK40_HER'); if (ZK40_HER) ZK40_HER[ID] = { st: ['bean', 'kebab', 'bloat'], bh: 'linger' };
    const ZK_HER = G('ZK_HER'); if (ZK_HER) ZK_HER[ID] = [`"Move. I'm sitting."`, `"Lie still. You're furniture now."`, `"Don't make it weird. ...Weirder."`];
    try {
      if (window.DLG52 && DLG52.L) {
        DLG52.L[ID] = {
          zkOpen: [`"Lie down. I've been on my feet for ten whole minutes."`, `"Mine now. Don't argue."`],
          zkFart: T.fl, zkUp: [`"Acceptable. I'll leave you a review. One star."`, `"Thanks, chair. I'll be keeping the change."`],
          wrigHit: [`She lifts a little, irritated. "Fine. One breath. Make it count."`, `"Ugh. Breathe. Quickly."`], wrigMiss: [`"Squirming won't help you. Nothing helps you."`, `"Keep wriggling and I'll stay longer."`],
          deepOff: [`"Breathe up now. You'll want it."`], deepOn: [`"Sneaking air? Thief. Takes one to know one."`],
          tap: [`You try to tap out. Scarlet doesn't budge. "No."`], blackout: [`Everything goes dark. You wake up with Scarlet tapping your cheek, unimpressed. "You fainted. That's a fee."`],
          survive: [`"Not bad. You lasted. Barely."`, `"Fine. You survived. Don't let it go to your head."`],
          open: { home: [`"Your place, my rules. On the floor."`], her: [`"My apartment. My rug. My face— your face. Lie down."`], gym: [`"Cardio? No. Lie down."`], night: [`"Lights off. You know your job."`], tiny: [`"Tiny AND broke. Incredible."`] },
          psFart: { 0: [`"That's a tip. For me."`], 1: [`"That one's worth at least a twenty."`], 2: [`"Garlic soup. TWO bowls. Brace."`] }
        };
        const _zf = DLG52.zkFart;
        DLG52.zkFart = function (g, old) { if (g === ID && old == null) old = rnd(T.fl); return _zf.call(this, g, old); };
      }
    } catch (e) {}
    const GBANT = G('GBANT'); if (GBANT) GBANT[ID] = [(o) => `Scarlet: "${o}? Never heard of her. Keep it that way."`, (o) => `Scarlet: "${o} is fine, I suppose. If you like 'fine'."`];
    const AIML = G('AIML'); if (AIML) AIML[ID] = [`"Stay right there. This one's on you."`, `"Don't move. You're paying for this."`, `"Consider it interest."`];
    const RF51o = G('RF51');
    if (RF51o && RF51o.TH && RF51o.CH && RF51o.TURN && RF51o.L) {
      RF51o.TH[ID] = 40; RF51o.CH[ID] = 0.55; RF51o.TURN[ID] = 'turns around without a word, looks back over her shoulder, and aims.';
      RF51o.L[ID] = { work: [`"Tip." She walks off.`], hers: [`"My place, my air."`], yours: [`"Your place. My present."`], out: [`"In public? Watch me."`], tiny: [`"Tiny. Perfect target."`], big: [`"Garlic soup. Two bowls. Goodbye."`] };
    }
    const DEFL = [`"No. Next."`, `"Absolutely not. Do you know who I am?"`, `Scarlet laughs in your face. "Cute. No."`];
    let di = 0; const stub = (v) => typeof v === 'string' ? DEFL[di++ % DEFL.length] : Array.isArray(v) ? v.map(stub) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, stub(x)])) : v;
    for (const name of 'ZBL MKT TNR V27 DOM35 KD_TXT SL_TXT BDZ LIBGL'.split(' ')) { const T2 = G(name); if (!T2 || T2[ID] !== undefined) continue; const d = T2.lavender !== undefined ? T2.lavender : T2.kaja; T2[ID] = name === 'BDZ' ? clone(d) : stub(clone(d)); }
    'TEND MEALS HOURS VISIT PITCH SRATE FBADJ FACEPOS EXV SURP FAINTG DIET FOODLIKE LIBBASE NIGHT CYCHINT HYGB HYGL SHOWER SCHED GPREF GCOMP GJEAL GBANT GFR V30 HOMEN HOMED TNH OUTV SIDEC V40T V40_WORK ZK40_HER V43_FEEL V433F ZK_HER'.split(' ').forEach(name => {
      const T2 = G(name); if (!T2 || T2[ID] !== undefined) return; const d = T2.lavender !== undefined ? T2.lavender : T2.kaja; if (d === undefined) return; T2[ID] = stub(clone(d)); });
    try { if (window.STAY53 && STAY53.L) STAY53.L[ID] = { ok: `"Fine. I'll stay. You're buying lunch."`, home: `"Your place? Fine. I'm bringing my own pillow. And yours."` }; } catch (e) {}
    const LOCS = G('LOCS');
    if (LOCS) LOCS['h_' + ID] = { n: FILL.HOMEN, i: '🏡', img: 'mk_loc_h_' + ID, home: ID, g: ID,
      bg: 'radial-gradient(circle at 25% 30%,rgba(255,80,80,.28),transparent 25%),radial-gradient(circle at 75% 25%,rgba(255,200,150,.22),transparent 22%),linear-gradient(180deg,#2a0f14 0%,#3d1820 64%,#5a2330 64%,#3a1620 100%)',
      d: FILL.HOMED + ' (needs ❤ 45; she has to be home)' };

    /* art: she has a from-behind picture only, so she's always shown looking back over her shoulder */
    try {
      const IMG = G('IMG'), A = SCARLET_ART(), GUST = G('GUST');
      // casual = blouse + pencil skirt (front picture, and her looking-back picture from the Living Chair)
      for (const k of ['fb_' + ID, 'fb_' + ID + '_casual']) IMG[k] = A.front || A.intro;
      for (const k of ['bk_' + ID, 'bk_' + ID + '_casual']) IMG[k] = A.intro;
      // swimsuit (black one-piece): front, back, and her Living Chair sitting picture
      if (A.swimFront) IMG['fb_' + ID + '_swim'] = A.swimFront;
      if (A.swimBack) IMG['bk_' + ID + '_swim'] = A.swimBack;
      if (A.swimSit) IMG['zk_' + ID + '_swim'] = A.swimSit;
      if (A.thumb) IMG['p_' + ID] = A.thumb;
      if (A.room) IMG['mk_loc_h_' + ID] = A.room;   // her apartment background
      // where the haze starts on each picture: [x, y] as 0..1 of the picture
      if (GUST) {
        GUST['fb_' + ID] = GUST['fb_' + ID + '_casual'] = A.front ? [0.5, 0.86] : [0.53, 0.8];
        GUST['bk_' + ID] = GUST['bk_' + ID + '_casual'] = [0.53, 0.8];
        GUST['fb_' + ID + '_swim'] = [0.52, 0.84];
        GUST['bk_' + ID + '_swim'] = [0.59, 0.8];
        GUST['zk_' + ID + '_swim'] = [0.513, 0.63];
      }
      // at home: red silk robe (front, back, sitting). She only wears it in her own apartment.
      if (A.robeFront) IMG['fb_' + ID + '_home'] = A.robeFront;
      if (A.robeBack) IMG['bk_' + ID + '_home'] = A.robeBack;
      if (A.robeSit) IMG['zk_' + ID + '_home'] = A.robeSit;
      // the Intensity minigame always uses the robe, whatever she's wearing
      if (A.robeSit) IMG['zk_intense_' + ID] = A.robeSit;
      if (A.robeBack) IMG['zd_intense_' + ID] = A.robeBack;
      if (GUST) {
        GUST['fb_' + ID + '_home'] = [0.5, 0.87];
        GUST['bk_' + ID + '_home'] = [0.52, 0.88];
        GUST['zk_' + ID + '_home'] = GUST['zk_intense_' + ID] = [0.517, 0.64];
      }
      const ZDM = (window.__v43zd && __v43zd.ZDM) || G('ZDM');
      if (ZDM) {
        ZDM.bk = ZDM.bk || {}; ZDM.zkw = ZDM.zkw || {}; ZDM.zd = ZDM.zd || {};
        ZDM.bk['bk_' + ID + '_home'] = [0.523, 0.9, 0.82];
        ZDM.zd['zd_intense_' + ID] = [0.523, 0.9, 0.82];
        ZDM.zkw['zk_' + ID + '_home'] = ZDM.zkw['zk_intense_' + ID] = [1, 1, 1, 1, 1];
        ZDM.bk['bk_' + ID] = ZDM.bk['bk_' + ID + '_casual'] = [0.54, 0.85, 0.62];
        ZDM.bk['bk_' + ID + '_swim'] = [0.594, 0.84, 0.83];   // walk-up: swimsuit back view onto the swimsuit sitting picture
        ZDM.zkw['zk_' + ID + '_swim'] = [1, 1, 1, 1, 1];
      }
      try { const C = G('ZKCAL_DEF'); if (C && C['zk_' + ID + '|mini']) {
        C['zk_' + ID + '_swim|mini'] = Object.assign({}, C['zk_' + ID + '|mini'], { bx: 0.513, by: 0.63 });
        C['zk_' + ID + '_home|mini'] = Object.assign({}, C['zk_' + ID + '|mini'], { bx: 0.517, by: 0.64 });
        C['zk_intense_' + ID + '|mini'] = Object.assign({}, C['zk_' + ID + '|mini'], { bx: 0.517, by: 0.64 }); } } catch (e) {}
      // bottom fade like the other girls: the game fades the bottom 12% of a 1:2 frame, but most of her
      // pictures are a bit wider than 1:2, so they end above that fade. Fade each one where it really ends.
      try {
        const FADE = window.SCARLET_FADE = Object.assign({ start: 17, end: 0.5 }, window.SCARLET_FADE || {});   // % above the picture's bottom edge
        const css = [];
        const keys = ['fb_' + ID, 'fb_' + ID + '_casual', 'bk_' + ID, 'bk_' + ID + '_casual', 'fb_' + ID + '_swim', 'bk_' + ID + '_swim', 'fb_' + ID + '_home', 'bk_' + ID + '_home'];
        let pending = 0;
        const build = () => {
          const st = document.getElementById('scarFadeCss') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'scarFadeCss' }));
          st.textContent = css.join('\n');
        };
        for (const k of keys) {
          const src = IMG[k]; if (!src) continue; pending++;
          const im = new Image();
          im.onload = () => {
            const ar = im.naturalWidth / im.naturalHeight;
            const bot = Math.min(100, (0.503 / ar) * 100), a = Math.max(40, bot - FADE.start), e = Math.max(a + 0.5, bot - FADE.end);
            const m = `linear-gradient(180deg,#000 0,#000 ${a.toFixed(1)}%,transparent ${e.toFixed(1)}%)`;
            css.push(`.pchar.fbc[data-fk="${k}"] .pimgs.fb img{-webkit-mask-image:${m}!important;mask-image:${m}!important}`);
            if (--pending === 0) build();
          };
          im.onerror = () => { if (--pending === 0) build(); };
          im.src = src;
        }
      } catch (e) { warn('fade', e); }
      // her pictures aren't exactly 1:2, so the game shows them "contain"-fitted: work out where they really are
      const _gp = G('gustPt');
      if (typeof _gp === 'function') {
        const tok = (v, free) => { v = String(v || '50%'); return v.endsWith('%') ? free * parseFloat(v) / 100 : (parseFloat(v) || 0); };
        window.__scarGustPt = function (el, key, fit) {
          try {
            const o = GUST[key];
            if (fit === 'fill' && o && el && el.naturalWidth && /^(fb|bk)_scarlet/.test(key)) {
              const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
              if (r.width && cs.objectFit === 'contain') {
                const nw = el.naturalWidth, nh = el.naturalHeight, k = Math.min(r.width / nw, r.height / nh), w = nw * k, h = nh * k;
                const P = (cs.objectPosition || '50% 50%').split(' ');
                return { x: r.left + tok(P[0], r.width - w) + o[0] * w, y: r.top + tok(P[1], r.height - h) + o[1] * h, s: h / 600, key };
              }
            }
          } catch (e) {}
          return _gp.apply(this, arguments);
        };
        (0, eval)('gustPt=window.__scarGustPt');
      }
    } catch (e) { warn('dating art', e); }

    /* no intimate scenes (like Sammi); no "Endurance challenge" visit option; no tiny mode */
    { const _l = libLv; libLv = function (g) { return g === ID ? 0 : _l.apply(this, arguments); }; }
    if (typeof hostVisit === 'function') { const _hv = hostVisit; hostVisit = async function (g) { const A2 = G('ACTS'), had = A2 && A2.wyzwanie; if (g === ID && had) delete A2.wyzwanie; try { return await _hv.apply(this, arguments); } finally { if (g === ID && had) A2.wyzwanie = had; } }; }
    if (typeof tinyMode === 'function') { const _tm = tinyMode; tinyMode = async function (g) { if (g === ID) { try { say('Scarlet', `"No. Absolutely not. I'm the only small thing allowed to be cute here. ...I mean big. Whatever."`); await waitNext(); } catch (e) {} return { mins: 5 }; } return _tm.apply(this, arguments); }; }
    /* the robe: only (and always) in her own apartment */
    { const _of = outfitOf; outfitOf = function (g) {
        if (g === ID && S && S.loc === 'h_' + ID && S.night !== ID && IMG_has('fb_' + ID + '_home')) return 'home';
        return _of.apply(this, arguments); }; }
    try { const N1 = G('OUTFITN'), N2 = G('OUTN'); if (N1 && !N1.home) N1.home = '👘 silk robe'; if (N2 && !N2.home) N2.home = '👘 Silk robe (at home)'; } catch (e) {}
    function IMG_has(k) { try { return !!G('IMG')[k]; } catch (e) { return false; } }
    /* paying her rent (story event) unlocks the fade to black — and with it the Intensity minigame */
    { const _d0 = delta; delta = function (k, v) {
        if (k !== 'scarRent') return _d0.apply(this, arguments);
        const cost = DC.eventCost;
        if (S.money >= cost) { S.money -= cost; S.scarRentPaid = 1; try { renderSide(); } catch (e) {} setTimeout(() => { try { toast(window.__intensityMod ? `🌙 Scarlet will let you stay closer now: "Come closer" at her place (stay the night, ❤61+) unlocks her Intensity minigame.` : `🌙 Scarlet will let you stay closer now: stay the night at her place (❤61+) and "Come closer" leads to a fade to black.`); } catch (e) {} }, 1200); }
        else {   // can't cover it: she refuses the money and the event comes back next time you talk at her place
          try { S.flags = S.flags || {}; delete S.flags[ID + '_ev']; } catch (e) {}
          setTimeout(() => { try { toast(`💸 You only have ${Math.floor(S.money)} m. Scarlet shoves it back: "That's not rent, that's an insult. Come back with ${cost}." (Talk to her at her place again when you have it.)`); } catch (e) {} }, 1200);
        }
      }; }
    let scarStay = false;
    if (typeof stayOver === 'function') { const _so = stayOver; stayOver = async function (g) { if (g !== ID) return _so.apply(this, arguments); scarStay = true; try { return await _so.apply(this, arguments); } finally { scarStay = false; } }; }
    { const _l2 = libLv; libLv = function (g) { if (g === ID && scarStay && S && S.scarRentPaid) return 1; return _l2.apply(this, arguments); }; }
    // tell the Intensity mod she qualifies after the rent (her libido is low by nature; she doesn't care)
    window.IF_ELIGIBLE = window.IF_ELIGIBLE || {};
    window.IF_ELIGIBLE[ID] = () => !!(S && S.scarRentPaid && (S.symp[ID] || 0) >= 61);

    /* address at ❤45 */
    { const _d = delta; delta = function (k, v) { const r = _d.apply(this, arguments);
        try { if (k === ID && S && (S.symp[ID] || 0) >= 45) { S.homeInv486 = S.homeInv486 || {}; if (!S.homeInv486[ID]) { S.homeInv486[ID] = 1; setTimeout(() => { try { toast(`📱 Scarlet: "Here's my address. Don't show up empty-handed. Or poor." 🏡 Scarlet's apartment is now on your map.`); } catch (e) {} }, 900); } }
          if (k === ID && S && (S.symp[ID] || 0) >= DC.dinnerUnlock && !S.scarDinnerHint) { S.scarDinnerHint = 1; setTimeout(() => { try { toast(`📱 Scarlet: "Bar. 7pm. Any night. You're buying me dinner." 🍷 She's now at the bar in the evenings (19:00-21:00).`); } catch (e) {} }, 1600); }
        } catch (e) {} return r; }; }

    /* ---------- the secret: count chair encounters, unlock after N ---------- */
    function syncGids() {
      try {
        if (!(typeof S !== "undefined" && S)) return;
        S.symp = S.symp || {}; if (S.symp[ID] == null) S.symp[ID] = 0;
        const i = GIDS.indexOf(ID);
        if (S.scarUnlocked && i < 0) GIDS.push(ID);
        if (!S.scarUnlocked && i >= 0) GIDS.splice(i, 1);
      } catch (e) {}
    }
    api.onChairMeet = function () {
      try {
        if (!(typeof S !== "undefined" && S) || S.scarUnlocked) return;
        S.scar30n = (S.scar30n || 0) + 1;
        if (S.scar30n >= DC.unlockAfter) {
          S.scarUnlocked = 1; S.symp[ID] = Math.max(S.symp[ID] || 0, DC.startAffection); syncGids();
          api.unlockMsg = 1;
        }
      } catch (e) {}
    };
    api.afterShift = function () {
      if (!api.unlockMsg) return; api.unlockMsg = 0;
      setTimeout(() => { try { say('Scarlet', `On your way out, a familiar voice behind you: "You. Lumpy chair." Scarlet, in sunglasses, holding a coffee she did not pay for. "You keep showing up. It's either fate or stalking, and I don't care which. I'm at the mall every day. Twelve to five. Bring money. Lots of it. Don't make me look for you." She walks off before you can answer.\n\n🔓 Scarlet is now someone you can get to know. Find her at the mall every day, 12:00–17:00. Don't show up with less than 300 m.`); renderAll(); } catch (e) {} }, 700);
    };
    window.__scarSync = syncGids;
    ['loadSlot', 'load', 'newGame'].forEach(n => { try { const f = G(n); if (typeof f === 'function') (0, eval)(`(function(){var _o=${n};${n}=function(){var r=_o.apply(this,arguments);try{window.__scarSync&&window.__scarSync();if(r&&r.then)r.then(function(){window.__scarSync&&window.__scarSync();});}catch(e){}return r;};})()`); } catch (e) {} });
    syncGids();

    /* ---------- under 300 m she won't hang out with you ---------- */
    const POOR = [
      `Scarlet glances at your wallet, then at you. "Under ${DC.minMoney}? Don't waste my time. Come back when you're worth it."`,
      `"Ugh. You look poor today. I can smell it." She turns her back on you. (She won't hang out with you under ${DC.minMoney} m.)`,
      `Scarlet doesn't even look up. "Wallet first, conversation second. Yours is empty. Bye."`
    ];
    const poorLine = () => rnd(POOR);
    const poor = () => S && S.money < DC.minMoney;
    const HER_ACTS = ['aTalk', 'aGift', 'aHold', 'aStay', 'aRestH', 'aOutfit', 'aReq441', 'aStay53', 'aInvite', 'aDate', 'aFlirt'];
    { const _ra2 = renderActions; renderActions = function () {
        const r = _ra2.apply(this, arguments);
        try {
          if (!unlocked() || !present(ID) || !poor()) return r;
          const mine = S.loc === 'h_' + ID || S.focus === ID || (typeof here === 'function' && (here() || []).length === 1);
          let any = false;
          document.querySelectorAll('#actions button').forEach(b => {
            if (b.id && (b.id.indexOf(ID) >= 0 || (mine && HER_ACTS.includes(b.id)))) { b.disabled = true; b.title = `Scarlet won't hang out with you under ${DC.minMoney} m`; any = true; }
          });
          if (any && !document.getElementById('scarPoor')) {
            const box = document.getElementById('actions');
            if (box) { const n = document.createElement('div'); n.id = 'scarPoor'; n.style.cssText = 'grid-column:1/-1;font-size:12px;opacity:.85;text-align:center;padding:4px 6px'; n.textContent = `💸 Scarlet won't hang out with you under ${DC.minMoney} m (you have ${Math.floor(S.money)} m).`; box.prepend(n); }
          }
        } catch (e) {}
        return r;
      }; }

    /* ---------- meeting her at the mall: she sits on you straight away ---------- */
    async function scarSit(place, title, intro, limit) {
      const m0 = S.money;
      window.__fs50Variant = 'classic'; window.__scarLockAll = 1;
      let r;
      try { r = await G('v433sit')(ID, place, { src: 'scar', limit: limit || (DC.sitMin + Math.floor(Math.random() * (DC.sitMax - DC.sitMin + 1))), title, intro }); }
      finally { window.__scarLockAll = 0; }
      return { r, took: Math.max(0, m0 - S.money) };
    }
    api.scarSit = scarSit;
    let mallPending = false;
    function mallCheck() {
      try {
        if (mallPending || !(typeof S !== "undefined" && S) || S.ended || (0, eval)('busy') || !unlocked()) return;
        if (S.loc !== 'galeria' || !present(ID) || (S.daily && S.daily.scarMall)) return;
        mallPending = true;
        setTimeout(() => {
          mallPending = false;
          if (S.ended || (0, eval)('busy') || S.loc !== 'galeria' || !present(ID) || (S.daily && S.daily.scarMall)) return;
          S.daily = S.daily || {}; S.daily.scarMall = 1;
          if (S.money < DC.minMoney) { act(async () => { say('Scarlet', poorLine()); await waitNext(); return { mins: 5 }; }, 5); return; }
          act(async () => {
            const first = !S.scarMet; S.scarMet = 1;
            try { faceBack(ID, 'mg'); } catch (e) {}
            say('Scarlet', first
              ? `Scarlet spots you across the food court, points at the floor in front of her bench, and waits. People stare. "Well? I told you. Twelve to five. Lie down. My feet hurt, and I had the garlic soup."\n\n(Tap out is locked until she's done. She takes money from your wallet for every fart.)`
              : rnd([`"There you are. Floor. Now." Scarlet doesn't even look up from her phone.`, `Scarlet snaps her fingers and points at the floor. "Chair. Here. I've been shopping for TWO hours."`, `"Late. That's a fee." She's already lowering herself before you're fully on the floor.`]));
            await waitNext('Lie down ▶');
            const { r, took } = await scarSit('galeria', '👠 Scarlet sits down', `Scarlet settles over your face in the middle of the mall. "Don't move. Don't talk. Don't you dare tap out." (Tap out locked · she takes money per fart · Space = hold breath)`);
            if (S.ended) return { mins: 0 };
            const gain = r && r.win ? DC.sitWin + (took >= 30 ? 1 : 0) : DC.sitFail;
            delta(ID, gain);
            say('Scarlet', (r && r.win
              ? rnd([`Scarlet stands, smooths her skirt and counts the money in her hand. "${took} m. Decent. You're getting better at this."`, `"Good chair." She pats your cheek. "${took} m. I'll spend it on you. Kidding. I'll spend it on me."`])
              : rnd([`You come to on the floor of the mall. Scarlet is standing over you, counting. "You fainted. That's ${took} m and a fee for embarrassing me."`]))
              + `\n\n(💸 She took ${took} m · ❤ +${gain})`);
            await waitNext();
            return { mins: 30 };
          }, 30);
        }, 450);
      } catch (e) { mallPending = false; }
    }
    // keep her in (or out of) the girls' list for whatever save is loaded — the game's own slot loader
    // isn't reachable from outside, so check before every screen redraw (and once a second)
    { const _ra = renderAll; renderAll = function () { try { syncGids(); } catch (e) {} const r = _ra.apply(this, arguments); try { mallCheck(); } catch (e) {} return r; }; }
    setInterval(() => { try { const had = GIDS.includes(ID); syncGids(); if (had !== GIDS.includes(ID)) renderAll(); } catch (e) {} }, 1000);
    setInterval(() => { try { if (!document.hidden) mallCheck(); } catch (e) {} }, 1000);   // also catches "she just arrived" while you wait

    /* her rent: she brings it up as soon as you walk into her apartment (❤50+), not only when you think to talk */
    let rentPend = false;
    function rentCheck() {
      try {
        if (rentPend || !(typeof S !== "undefined" && S) || S.ended || (0, eval)('busy') || !unlocked()) return;
        if (S.loc !== 'h_' + ID || (S.symp[ID] || 0) < 50 || (S.flags && S.flags[ID + '_ev']) || S.scarRentPaid || S.scarRentAsk === S.day) return;
        rentPend = true;
        setTimeout(() => { rentPend = false; if ((0, eval)('busy') || S.loc !== 'h_' + ID || (S.flags && S.flags[ID + '_ev'])) return; S.scarRentAsk = S.day; act(() => G('talk')(ID), 30); }, 700);
      } catch (e) { rentPend = false; }
    }
    setInterval(() => { try { if (!document.hidden) rentCheck(); } catch (e) {} }, 1000);

    /* her own reactions to gifts (instead of the game's generic "thank you, that's nice") */
    { const GL = { 2: [`Scarlet snatches it out of your hands. "Finally, something worth my time." She doesn't say thank you. She does keep looking at it.`, `"Oh. Oh, this is actually good." She narrows her eyes. "Who helped you?"`],
        1: [`Scarlet takes it. "Fine. It's acceptable. Next time spend more."`, `"Hm. Cute. I'll probably keep it."`],
        0: [`Scarlet looks at it, then at you. "Is this it? Is this the whole gift?"`, `"Did you get this at a petrol station?" She keeps it anyway. It's free.`],
        '-1': [`Scarlet drops it straight into the bin. "Try again. With money this time."`, `"No." She hands it back without looking at it. "Returns are your problem."`] };
      let ctx = null;
      const _gf = G('gift');
      if (typeof _gf === 'function') { window.__scGift = async function (g, k) { if (g !== ID) return _gf.apply(this, arguments); try { const L = (GIRLS[ID] && GIRLS[ID].likes) || {}, FL = (G('FOODLIKE') || {})[ID] || {}; ctx = Math.max(-1, Math.min(2, (L[k] != null ? L[k] : FL[k]) || 0)); } catch (e) { ctx = 0; } try { return await _gf.apply(this, arguments); } finally { ctx = null; } }; (0, eval)('gift=window.__scGift'); }
      const _sy = G('say');
      window.__scSay = function (who, text) { try { if (ctx != null && typeof text === 'string' && /Prezent|Gift/.test(String(who))) { const i = text.indexOf('\n\n'); text = GL[ctx][Math.floor(Math.random() * GL[ctx].length)] + (i >= 0 ? text.slice(i) : ''); } } catch (e) {} return _sy.call(this, who, text); };
      (0, eval)('say=window.__scSay'); }

    /* ---------- her minigames (on her terms): tap out locked, she takes money per fart ---------- */
    try {
      const MG = G('MG'), WP = window.WP51;
      if (MG && WP && WP.CFG && WP.NAME) {
        const ev = (q, o) => ({ q, o });
        MG.scarlet_shop = {
          id: 'scarlet_shop', g: ID, kind: 'hold', i: '🛍️', n: 'Shopping break', locs: ['galeria'], unlock: DC.shopUnlock,
          place: `Between shops, Scarlet needs to "rest her feet". You are the bench`,
          goal: 90, m1: '🛍️ Mood', btn: '🛍️ SIT', drain: .55,
          intro: `Scarlet drops six bags on your chest and then herself on your face. "Shopping break. Ninety seconds. Then I'm going back in, and you're paying." Tap out is locked until she's done; every fart costs you.`,
          lines: [`"That's a service charge."`, `"Shopping makes me gassy. Your problem."`, `"Hold still, I'm checking prices."`, `"Mm. Garlic soup. Two bowls."`],
          ev: [
            ev(`She holds up a dress. "This one. You're paying for it, right?"`, [[`"Of course." (−40 m)`, { m: 12, symp: 3, cash: -40 }, `"Correct." She stays down, very pleased with herself.`], [`"Maybe the cheaper one?" (−15 m)`, { m: 3, cash: -15 }, `"Cheap. Like you." She takes it anyway.`], [`"No."`, { m: -10, symp: -1 }, `"No?" She shifts her whole weight down. "Wrong answer."`]]),
            ev(`"My feet hurt. Massage them while I sit."`, [[`Massage her feet`, { m: 10, symp: 2 }, `"Mm. Acceptable. Don't stop."`], [`Ask for a breath first`, { m: -3, air: 12 }, `She lifts an inch. "Two seconds. Starting now."`], [`Refuse`, { m: -8 }, `"Rude." She settles in harder.`]]),
            ev(`A shop assistant asks if everything is okay down there. Scarlet looks at you.`, [[`Give a thumbs up`, { m: 9, symp: 2 }, `"He's fine. He's furniture." The assistant walks away fast.`], [`Wave for help`, { m: -10, air: 10 }, `"He's waving. That means he's happy." She doesn't move.`], [`Stay perfectly still`, { m: 6 }, `"Good chair."`]]),
            ev(`"I'm hungry. You're buying me a pretzel." It's not a question.`, [[`"Sure." (−8 m)`, { m: 8, symp: 2, cash: -8 }, `She eats it on you. Crumbs everywhere.`], [`"Get it yourself."`, { m: -6, symp: -1 }, `"I AM getting it myself. With your money."`], [`Just breathe`, { air: 10 }, `You take what you can get.`]]),
            ev(`"Handbag or shoes? I'm getting both. I'm asking which one YOU'RE paying for."`, [[`"Both." (−60 m)`, { m: 14, symp: 4, cash: -60 }, `Scarlet looks genuinely impressed. "...Okay. You can stay."`], [`"The handbag." (−30 m)`, { m: 7, symp: 1, cash: -30 }, `"Fine. I'll take the shoes out of your jar later."`], [`"Neither."`, { m: -12 }, `"Wrong." The next one is extra mean.`]])
          ]
        };
        WP.CFG.scarlet_shop = { v: 'endure', label: '🛍️ Mood', unit: 'mood', col: '#e0201c', fail: 'You ruined her shopping trip', win: 'Shopping break over', where: 'mall bench',
          how: `Scarlet rests on your face between shops. Stay under her for 90 s; your gasps and squirming cost her Mood. Tap out is locked. She takes money for every fart, and asks you to pay for things (1 / 2 / 3). Space = hold your breath.`,
          open: [`"Bench. Now."`, `"Ninety seconds. Don't ruin my mood."`],
          winLine: `Scarlet stands up and gathers her bags. "Acceptable bench. Same time tomorrow."`, loseLine: `"You RUINED my shopping trip." She leaves you lying there.` };
        WP.NAME.scarlet_shop = 'Shopping break';

        MG.scarlet_dinner = {
          id: 'scarlet_dinner', g: ID, kind: 'hold', i: '🍷', n: 'Dinner on your tab', locs: ['bar'], unlock: DC.dinnerUnlock,
          place: `She orders on your tab, then sits on you to "digest". The bigger the bill, the worse it gets`,
          goal: 100, m1: '🍷 Mood', btn: '🍷 DIGEST', drain: .6,
          intro: `Scarlet finishes her last course, pushes the bill across the table at you and pats the bench. "Lie down. I need to digest." Tap out is locked until she's done; every fart costs you.`,
          lines: [`"The garlic prawns are making themselves known."`, `"That was the tasting menu. Course four."`, `"Dessert was a mistake. For you."`],
          ev: [
            ev(`The waiter brings the wine list. Scarlet doesn't even look at it. "The second most expensive one."`, [[`"Fine." (−35 m)`, { m: 10, symp: 3, cash: -35 }, `"Good. The most expensive one is tacky."`], [`"House wine?" (−10 m)`, { m: 2, cash: -10 }, `"House wine. Wow. Romantic."`], [`"Water's fine."`, { m: -9 }, `"For you, maybe."`]]),
            ev(`"I want dessert. I want the one with the sparkler."`, [[`"Get two." (−20 m)`, { m: 10, symp: 3, cash: -20 }, `She eats both. On you. You will feel this later.`], [`"Share one?" (−10 m)`, { m: 5, symp: 1, cash: -10 }, `"I don't share." She doesn't.`], [`"You've had enough."`, { m: -10, symp: -2 }, `"EXCUSE me?"`]]),
            ev(`People at the next table are staring. Scarlet stares back.`, [[`Back her up`, { m: 9, symp: 2 }, `"See? Even the furniture agrees with me."`], [`Ask her to keep it down`, { m: -6 }, `"I'll keep it DOWN when you keep it UP. Your end of things."`], [`Hold your breath through it`, { m: 4, air: -6 }, `You manage. Barely.`]]),
            ev(`"Tip the waiter. Generously. It makes me look good."`, [[`Tip generously (−15 m)`, { m: 8, symp: 2, cash: -15 }, `"Mm. I look good."`], [`Tip normally (−5 m)`, { m: 3, cash: -5 }, `"Fine."`], [`Don't tip`, { m: -8, symp: -1 }, `"Embarrassing." She stays down longer.`]])
          ]
        };
        WP.CFG.scarlet_dinner = { v: 'endure', label: '🍷 Mood', unit: 'mood', col: '#9b1b3a', fail: 'You ruined dinner', win: 'Dinner digested', where: 'the bar, after dinner',
          how: `Scarlet orders on your tab, then sits on your face to digest for 100 s. The bigger the bill, the worse her gas. Tap out is locked; she takes money for every fart, and the extras she orders cost you too (1 / 2 / 3). Space = hold your breath.`,
          open: [`"Digestion time. Lie still."`, `"I had the tasting menu. You had the bill."`],
          winLine: `Scarlet stands, pats her stomach and leaves you the receipt. "Lovely evening. Same time next week."`, loseLine: `"You fainted at DINNER. In front of PEOPLE." She leaves you with the bill. Again.` };
        WP.NAME.scarlet_dinner = 'Dinner on your tab';

        /* starting one of her minigames with under 300 m: she refuses */
        if (typeof mgStart === 'function') { const _ms = mgStart; mgStart = function (id) {
            if ((id === 'scarlet_shop' || id === 'scarlet_dinner') && poor()) { try { toast('💸 ' + poorLine()); } catch (e) {} return; }
            return _ms.apply(this, arguments); }; }
        /* runMG: lock tap-out; the dinner bill comes first and makes her gassier */
        const _run = runMG;
        runMG = async function (id, gs) {
          if (id !== 'scarlet_shop' && id !== 'scarlet_dinner') return _run.apply(this, arguments);
          if (id === 'scarlet_dinner') {
            const opts = DC.bills;
            say('Scarlet', `Scarlet hands you the menu, upside down, already open at the prices. "I'll have…"`);
            const i = await waitChoice(opts.map(b => `${b.n} (−${b.cost} m)`));
            const b = opts[i] || opts[0]; const paid = Math.min(b.cost, Math.max(0, Math.floor(S.money)));
            S.money -= paid; try { renderSide(); } catch (e) {}
            window.__scarBill = i; say('Scarlet', b.line + `\n\n(💸 −${paid} m${paid < b.cost ? ' — all you had. She is NOT pleased.' : ''})`); await waitNext('Lie down ▶');
            if (paid < b.cost) window.__scarBill = Math.min(2, i + 1);
          }
          window.__scarLockAll = 1;
          const m0 = S.money;
          try {
            const r = await _run.apply(this, arguments);
            const took = Math.max(0, m0 - S.money);
            if (r) {
              const extra = id === 'scarlet_dinner' ? (window.__scarBill || 0) * 2 : 0;
              if (extra && r.win) delta(ID, extra);
              r.summary = (r.summary || '') + `\n💸 Scarlet took ${took} m from you during it.` + (extra && r.win ? ` (❤ +${extra} for the big dinner)` : '');
            }
            return r;
          } finally { window.__scarLockAll = 0; window.__scarBill = null; }
        };
      }
    } catch (e) { warn('dating minigames', e); }

    /* money effects in her minigame choices ({cash: -N}) */
    setInterval(() => {
      try {
        const Z = window.__zk; if (!Z || !window.__scarLockAll || !Z.log) return;
        for (const e of Z.log) {
          if (e.k !== 'wp51ans' || e.scarPaid || !e.eff || !e.eff.cash) continue;
          e.scarPaid = 1; const want = -e.eff.cash, paid = Math.min(want, Math.max(0, Math.floor(S.money)));
          S.money -= paid; try { renderSide(); } catch (x) {}
          if (paid < want) { try { zkMsg(`"You can't AFFORD that?" Scarlet is furious. (−${paid} m, all you had)`); } catch (x) {} }
        }
      } catch (e) {}
    }, 250);

    log('dateable Scarlet ready (secret: meet her ' + DC.unlockAfter + '× in the Living Chair).');
  }


  /* ---------- embedded art ---------- */
  function SCARLET_ART() {
    return {
      room: (window.__ART||{})['scarlet_01_room'],
      robeFront: (window.__ART||{})['scarlet_02_robeFront'],
      robeBack: (window.__ART||{})['scarlet_03_robeBack'],
      robeSit: (window.__ART||{})['scarlet_04_robeSit'],
      thumb: (window.__ART||{})['scarlet_05_thumb'],
      front: (window.__ART||{})['scarlet_06_front'],
      swimFront: (window.__ART||{})['scarlet_07_swimFront'],
      swimBack: (window.__ART||{})['scarlet_08_swimBack'],
      swimSit: (window.__ART||{})['scarlet_09_swimSit'],
      intro: (window.__ART||{})['scarlet_10_intro'],
      sit: (window.__ART||{})['scarlet_11_sit']
    };
  }
})();

/* =====================================================================================
   🛏️ Scarlet's bed picture (sleepovers + the bed massage zones) and her own sleep lines
   ===================================================================================== */
(function () {
  'use strict';
  if (window.__scarletBedMod) return; window.__scarletBedMod = 1;
  const ID = 'scarlet', G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const BED = { scarlet: {
      zones: { back: [.38, .35], butt: [.52, .63], thighs: [.55, .78], calves: [.80, .58], feet: [.88, .55], sheet: [.72, .25] },
      txt: { talk: [`"…no, the OTHER card… the black one…"`, `"…put it on his tab… mm… all of it…"`, `"…darling, that's not a tip, that's an insult…"`, `Scarlet sleeps like a cat in a sunbeam: smug, spread out, and taking up two thirds of the bed.`],
        cud: `Scarlet reaches for you in her sleep and pulls you close by the collar, like something she's already paid for. "Mine," she purrs, without opening her eyes.`,
        roll: `Scarlet stretches luxuriously and starts rolling over onto your side!`,
        m: { base: `"Good morning. Breakfast is on you. It always is."`, cud: `"I held you? How generous of me. That'll be extra."`, free: `"You slipped out of my arms? Nobody leaves early. Not without paying."`, farts: `"Whatever you think you heard last night, darling, a lady doesn't. And if she does, it's expensive."`, out: `"Clinging to the edge all night? It's a bed, not a ledge. Come closer next time. I don't bite. Much."`, squish: `"I dreamt I was sitting on something small and squeaky… that was YOU? How… convenient."` } }
    } };
  const B = BED[ID]; let tries = 0;
  (function install() {
    const IMG = G('IMG'), GIRLS = G('GIRLS'), SL = G('SL_TXT'), BDZ = G('BDZ'), GUST = G('GUST'), GD = G('GUST_DEF'), art = (window.__ART || {})[ID + '_bed'];
    if (!(IMG && GIRLS && GIRLS[ID] && SL && BDZ && art)) { if (tries++ < 120) setTimeout(install, 500); return; }
    IMG['bd_' + ID] = art; BDZ[ID] = Object.assign({}, B.zones);
    const pt = [B.zones.butt[0], B.zones.butt[1]]; if (GD) GD['bd_' + ID] = pt.slice(); if (GUST) GUST['bd_' + ID] = pt.slice();
    SL[ID] = JSON.parse(JSON.stringify(B.txt));
    try { if (typeof G('bdzSync') === 'function') G('bdzSync')(); } catch (e) {}
    // a fresh girl can have no hygiene value yet ("Fart sauna NaN" in the sleepover)
    const _ss = G('sleepScene'); if (typeof _ss === 'function') { window['__' + ID + 'Sleep'] = function (g) { try { if (g === ID && typeof S !== 'undefined' && S) { S.hyg = S.hyg || {}; const h = G('hyg'); if (!(typeof h === 'function' && isFinite(h(ID)))) S.hyg[ID] = 70; } } catch (e) {} return _ss.apply(this, arguments); }; (0, eval)('sleepScene=window.__' + ID + 'Sleep'); }
  })();
})();
