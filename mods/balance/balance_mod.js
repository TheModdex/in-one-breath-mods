/* =====================================================================================
   BALANCE MOD for "In One Breath" v49.87 — harder-to-max bloating & smell, finer steps,
   a 200% Smell overflow and a more dangerous top end.

   INSTALL: next to the game's .html, add before </body>:
       <script src="balance_mod.js"></script>
   Works with or without the Sammi mod. Start a new game, or keep playing; old saves are fine.
   Remove the line to switch it all off.

   WHAT IT CHANGES (all numbers are in TUNE below)
   1. Diminishing returns on her daily bloating/smell. Ordinary days are exactly as before;
      above "Awful" smell / "Extreme" bloating, more food counts for less and less.
      Tuned by simulation: for an average girl, Inhuman smell needs a meal plan + big meals
      + ~6 smell supplements (~8 without big meals). Yuki needs ~4. Spoiled bloating needs
      a gas plan + big meals + ~6 bloating supplements.
   2. Supplements are weaker per dose (they still stack without limit).
   3. Two base-game bugs fixed: same-day boosts (food gifts, meal-plan snack, no-shower days,
      cycle) were wiped the next time the game read her condition, and so was Yuki's
      "smells worse" bonus. They now count (through the same diminishing returns).
   4. AirSense % now shows the real value (100% = the top level, can go past it) instead of
      a random number.
   5. Option B: the face-sit minigame reads her smooth bloating/smell values, not just the
      level, so every step of progress changes fart count and strength.
   6. Smell overflow goes to 200% (was 150%) and drains Sanity a bit faster.
   7. Past Inhuman (smell value above 4.4) the sit gets more dangerous: toxic farts hit
      harder (extra Sanity + Life), the full-meter drain is stronger, and holding your
      breath through them costs more breath.
   ===================================================================================== */
(function () {
  'use strict';
  if (window.__balanceMod) return;
  window.__balanceMod = 1;

  const TUNE = {
    // diminishing returns: value stays linear up to K, then K + a*(x-K)^p
    smellCurve: { K: 2.6, a: 0.16, p: 0.89 },
    gasCurve:   { K: 3.7, a: 0.10, p: 0.92 },
    // per-dose supplement strength (base game: flora .4 gas, sulfur .4 smell, ferment .22/.22)
    supp: { flora: { g: 0.11, s: 0 }, sulfur: { g: 0, s: 0.19 }, ferm: { g: 0.06, s: 0.10 } },
    yukiSmell: 0.3,                   // Yuki's extra smell, added after the curve
    pctTop: { gas: 4.7, smell: 4.4 }, // AirSense 100% = Spoiled / Inhuman threshold
    // face-sit minigame (option B: smooth values)
    farts: [[0, 0], [1, 1], [2, 1], [3, 2], [4, 3], [5.2, 4], [6.5, 5], [8, 6]],       // bloating value -> farts per sit
    strength: [[0, .6], [1, .9], [2, 1.2], [3, 1.5], [4.4, 1.8], [5.5, 2.15], [7, 2.6]], // smell value -> strength multiplier
    strengthCap: 3.0,                 // was 2.4
    // overflow (LP51): was ovMax 50 ("150%"), ovA 15, ovB 25, costSan .01, costAir .012
    overflow: { ovMax: 100, ovA: 18, ovB: 30, costSan: 0.012, costAir: 0.013 },
    // top end (smell value above 4.4 = Inhuman)
    top: { at: 4.4, toxSan: 3, toxSanPer: 4, toxSanCap: 12, toxLife: 1, toxLifePer: 2, toxLifeCap: 6, holdBreath: 0.8, drain: 0.005 }
  };

  const W = window, log = (...a) => { try { console.log('[Balance mod]', ...a); } catch (e) {} };
  const G = n => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const fin = (v, d) => (Number.isFinite(v) ? v : d);
  const curve = (x, c) => (x <= c.K ? x : c.K + c.a * Math.pow(x - c.K, c.p));
  const interp = (pts, x) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
    const [xa, ya] = pts[pts.length - 2], [xb, yb] = pts[pts.length - 1]; return yb + (yb - ya) / (xb - xa) * (x - xb);
  };

  try {
    const lvG0 = G('lvG'), lvS0 = G('lvS'), GCEN = G('GCEN'), SCEN = G('SCEN');
    if (typeof lvG0 !== 'function' || typeof stampSupp !== 'function') throw new Error('game functions not found — is the script right before </body>?');

    /* ---------- 2. supplements ---------- */
    const SUPP = W.__v441req && W.__v441req.SUPP441;
    if (SUPP) {
      Object.assign(SUPP.sup_flora, TUNE.supp.flora); Object.assign(SUPP.sup_sulfur, TUNE.supp.sulfur); Object.assign(SUPP.sup_ferm, TUNE.supp.ferm);
    }

    /* ---------- 1+3+4. one place that turns raw values into her final condition ----------
       c._raw = the day's value from her diet (as the game computed it, before supplements)
       c._add = same-day additions (gifts arriving, snack, no-shower, cycle)               */
    const cycBonus = (g) => { try { if (typeof cycF !== 'function') return [0, 0]; const F = cycF(g) || {}; return [Math.max(0, F.gas || 0), Math.max(0, F.smell || 0)]; } catch (e) { return [0, 0]; } };
    const pct = (v, top) => Math.max(1, Math.round(v / top * 100));
    stampSupp = function (r, g) {
      if (!r) return r;
      const P = suppOf(g), o = suppOff(g);
      if (!r._raw) {
        const bg = Number.isFinite(r._baseGv) ? r._baseGv : Number.isFinite(r.gv) ? r.gv : GCEN[r.gas] || 0;
        const bs = Number.isFinite(r._baseSv) ? r._baseSv : Number.isFinite(r.sv) ? r.sv : SCEN[r.smell] || 0;
        r._raw = [bg, bs]; r._add = r._add || [0, 0]; r._cyc = cycBonus(g);
      }
      const A = r._add || [0, 0], C = r._cyc || [0, 0];
      const vg = curve(r._raw[0] + A[0] + C[0], TUNE.gasCurve) + o[0];
      const vs = curve(r._raw[1] + A[1] + C[1], TUNE.smellCurve) + o[1] + (g === 'kaja' ? TUNE.yukiSmell : 0);
      r.gv = Math.max(-10, Math.min(50, vg)); r.sv = Math.max(-10, Math.min(50, vs));
      r.gas = Math.max(0, lvG0(r.gv) - (P.gdown || 0)); r.smell = Math.max(0, lvS0(r.sv) - (P.sdown || 0));
      r.gp = pct(r.gv, TUNE.pctTop.gas); r.sp = pct(r.sv, TUNE.pctTop.smell);
      r.supp = o; r.suppDown = [P.gdown || 0, P.sdown || 0];
      return r;
    };
    // same-day additions go into _add (the base game wrote them into gv/sv, where the next read erased them)
    const _condAdd = condAdd;
    condAdd = function (g, dg, ds, src) {
      const c = cond(g); if (!c) return _condAdd.apply(this, arguments);
      const og = c.gas, os = c.smell;
      c._add = c._add || [0, 0]; c._add[0] += fin(dg, 0); c._add[1] += fin(ds, 0);
      stampSupp(c, g);
      try {
        if ((c.gas !== og || c.smell !== os) && airKnown()) {
          toast(`${src || '🍽️'} ${GIRLS[g].name}: 💨 ${GASN[og]} → ${GASN[c.gas]} · 👃 ${SMELLN[os]} → ${SMELLN[c.smell]}`);
          if (c.gas >= 5 && og < 5) toast('☣️ ' + GIRLS[g].name + ': Spoiled bloating!'); else if (c.gas === 4 && og < 4) toast('🌋 ' + GIRLS[g].name + ': Extreme bloating!');
        }
      } catch (e) {}
      try { busy ? renderSide() : renderAll(); } catch (e) {}
    };
    // each new day: start fresh from the diet value (the game rebuilds S.cond in rollCond)
    const _rc = rollCond;
    rollCond = function () {
      const r = _rc.apply(this, arguments);
      try { for (const g of GIDS) { const c = S.cond && S.cond[g]; if (c) { if (!c._raw) stampSupp(c, g); else { c._cyc = cycBonus(g); stampSupp(c, g); } } } } catch (e) { console.error(e); }
      return r;
    };
    // the "tomorrow" forecast uses the same curve
    if (typeof tomorrowMenu === 'function') {
      const _tm = tomorrowMenu;
      tomorrowMenu = function () {
        const g0 = lvG, s0 = lvS;
        lvG = v => lvG0(curve(v, TUNE.gasCurve)); lvS = v => lvS0(curve(v, TUNE.smellCurve));
        try { return _tm.apply(this, arguments); } finally { lvG = g0; lvS = s0; }
      };
    }

    /* ---------- 5. option B: the face-sit reads her smooth values ---------- */
    if (typeof zk442HerProf === 'function') {
      zk442HerProf = function (c) {
        const g = c.g, H = ZK40_HER[g] || { bh: 'still' }, x = zk442HerState(g), C = cond(g);
        const gv = fin(C.gv, GCEN[x.gas]), sv = fin(C.sv, SCEN[x.sm]);
        let n = interp(TUNE.farts, gv) + (x.held >= .5 ? 1 : 0) + (x.free ? 1 : 0) + (x.since >= .75 && gv >= 1.5 ? 1 : 0) + (x.lib >= 75 && gv >= .5 ? .5 : 0);
        n = Math.max(0, Math.round(n + rr(-.5, .5)));
        if (gv < .5 && !x.held && !x.free) n = Math.random() < .25 ? 1 : 0;
        n = Math.min(6, n);
        const hy = clamp(1 + (60 - x.h) / 100, .8, 1.45);
        const str = +Math.min(TUNE.strengthCap, interp(TUNE.strength, sv) * hy * (x.held >= .5 ? 1.15 : 1) * (x.free ? .95 : 1)).toFixed(2);
        const sk = x.gas >= 4 ? (x.sm >= 3 ? 'bean' : 'bloat') : x.gas === 3 ? (x.sm >= 3 ? 'kebab' : 'bloat') : x.gas === 2 ? 'coffee' : x.gas === 1 ? (x.sm >= 2 ? 'salad' : 'diet') : 'calm';
        let txt, ic;
        if (airKnown()) {
          ic = '📟'; const p = v => Number.isFinite(v) ? ' ' + Math.round(v) + '%' : '';
          txt = GASN[x.gas] + p(C.gp) + ' · 👃 ' + SMELLN[x.sm] + p(C.sp) + (x.held >= .5 ? ' · 🤐 holding it in' : '') + (x.free ? ' · 💨 lets it out freely' : '') + (x.nowash ? ' · 🚿 no showers' : '') + (x.big ? ' · 🍛 big meal' : '') + (x.supp ? ' · 💊 supplements' : '') + ' · ' + n + ' expected';
        } else { const t = ZK442H.hint[x.gas]; ic = t[0]; txt = t[1] + ZK442H.smHint[x.sm] + (x.held >= .5 ? ' · she’s been holding something in' : ''); }
        // smooth "real" state used by the toxicity roll: 0..4 across the named levels, still rising past Inhuman
        const smScore = sv <= 3 ? Math.max(0, sv) : sv <= TUNE.top.at ? 3 + (sv - 3) / (TUNE.top.at - 3) : 4 + (sv - TUNE.top.at) * .5;
        const real = Object.assign({}, x, { gas: Math.max(0, gv), sm: smScore, svRaw: sv });
        const st = { n: txt, i: ic, f: [n, n], p: n ? 1 : 0, s: str, real: 1 };
        return { sk, bk: W.__zkProf || H.bh, st, bh: ZK40_BH[W.__zkProf || H.bh], nf: n, str, real };
      };
    }

    /* ---------- 6. overflow to 200% ---------- */
    if (W.LP51) Object.assign(W.LP51, TUNE.overflow);

    /* ---------- 7. the top end is more dangerous ---------- */
    const topOf = () => { try { const Z = ZK, c = Z && Z.cur; if (!c || !c.her || !c.g || !GIRLS[c.g]) return 0; const sv = cond(c.g).sv; return Number.isFinite(sv) && sv > TUNE.top.at ? sv - TUNE.top.at : 0; } catch (e) { return 0; } };
    if (typeof zkFart === 'function') {
      const _zf = zkFart;
      zkFart = function () {
        const Z = ZK, before = W.__tox481;
        const r = _zf.apply(this, arguments);
        try {
          const T = W.__tox481, ex = topOf();
          if (Z && !Z.done && T && T !== before && T.cls === 'tox' && ex > 0) {
            const H = Z.hard ? 1.4 : 1, t = TUNE.top;
            if (T.hold) { if (Z.br != null) Z.br = Math.max(0, Z.br - t.holdBreath * H); try { zk41Tag(`☠️ Past Inhuman: even holding your breath burns more air`, 'bad'); } catch (e) {} }
            else {
              const dS = Math.min(t.toxSanCap, Math.round((t.toxSan + t.toxSanPer * ex) * H)), dL = Math.min(t.toxLifeCap, Math.round((t.toxLife + t.toxLifePer * ex) * H));
              if (!SET.infSan) delta('sanity', -dS); if (!SET.infLife) delta('life', -dL);
              T.topS = dS; T.topL = dL;
              try { zk41Tag(`☠️ Beyond Inhuman! Extra −${dS} 🧠 −${dL} ❤️`, 'bad'); } catch (e) {}
            }
            try { renderSide(); } catch (e) {}
          }
        } catch (e) { console.error(e); }
        return r;
      };
    }
    // overflow grows at her potency: ~2/3 speed at "Awful", full speed at Inhuman, up to 1.4x beyond
    const ovScale = () => { try { const Z = ZK, c = Z && Z.cur; if (!c || !c.her || !c.g || !GIRLS[c.g]) return 1; const sv = cond(c.g).sv; return Math.max(.35, Math.min(1.4, .35 + .65 * (sv - 2.5) / (TUNE.top.at - 2.5))); } catch (e) { return 1; } };
    if (typeof zkTick === 'function') {
      const _zt = zkTick;
      zkTick = function () {
        const Z = ZK, ov0 = Z && Z.lp51 ? (Z.lp51.ov || 0) : 0; const r = _zt.apply(this, arguments);
        try {
          if (Z && Z.lp51 && Z.lp51.ov > ov0 + 1e-6) { const k = ovScale(); Z.lp51.ov = Math.min(W.LP51 ? W.LP51.ovMax : 100, ov0 + (Z.lp51.ov - ov0) * k); }
        } catch (e) {}
        try {
          if (Z && !Z.done && Z === ZK && Z.phase === 'sit' && !Z.hold && !SET.infSan) {
            const ex = topOf();
            if (ex > 0) { const dt = .1 * (typeof zkSp === 'function' ? zkSp() : 1), k = Math.min(1.4, .4 + ex / 1.5); Z.sanAcc = (Z.sanAcc || 0) + (Z.smell || 0) * TUNE.top.drain * k * dt; }
          }
        } catch (e) {}
        return r;
      };
    }

    W.BALANCE = { TUNE, curve, interp };
    log('loaded: diminishing returns, weaker supplements, smooth face-sit values, 200% overflow, dangerous top end.');

  /* 8. LAYOUT: removed in the In One Breath mod library copy. It moved the old (pre-v52) story box and
     clashed with the v52 mobile dialogue layout. */

  /* 9. LIVING CHAIR: girls you haven't unlocked (or met) yet can still turn up as customers, rarely,
     as themselves (their own gas and smell). Scarlet keeps her own rules. Nothing they do there
     changes their affection: they don't know you yet. Other mods add lines through
     window.CHAIR_LOCKED[id] = { first: 'line the first time', lines: [...], hidden: () => bool }. */
  try {
    const LK = W.CHAIR_LOCKED_CFG = W.CHAIR_LOCKED_CFG || { chance: 0.05, perDay: 1 };
    W.CHAIR_LOCKED = W.CHAIR_LOCKED || {};
    const Gx = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
    const hasS2 = () => typeof S !== 'undefined' && !!S;
    const isLocked = (g) => { const GIDS = Gx('GIDS') || [], R = W.CHAIR_LOCKED[g]; if (g === 'scarlet') return false; if (R && R.hidden) { try { return !!R.hidden(); } catch (e) { return false; } } return !GIDS.includes(g); };
    function lockedList() {
      const GIRLS = Gx('GIRLS') || {}, IMG = Gx('IMG') || {}, GUST = Gx('GUST') || {};
      return Object.keys(GIRLS).filter(g => g !== 'scarlet' && isLocked(g) && IMG['zk_' + g] && GUST['zk_' + g]);
    }
    function ensureCond(g) {
      if (S.cond && S.cond[g]) return true;
      const GIDS = Gx('GIDS'), keep = GIDS.slice(), cm = S.cmod;
      try { GIDS.length = 0; GIDS.push(g); S.cmod = {}; Gx('rollCond')(); } catch (e) {}
      finally { GIDS.length = 0; keep.forEach(x => GIDS.push(x)); S.cmod = cm; }
      return !!(S.cond && S.cond[g]);
    }
    function mkCust(g) {
      const GIRLS = Gx('GIRLS'), IMG = Gx('IMG'), GUST = Gx('GUST'), ZK_HER = Gx('ZK_HER') || {};
      if (!ensureCond(g)) return null;
      let o = ''; try { o = Gx('outfitOf')(g); } catch (e) {}
      let k = (o && o !== 'work' && o !== 'default') ? 'zk_' + g + '_' + o : 'zk_' + g; if (!(IMG[k] && GUST[k])) k = 'zk_' + g;
      if (!(IMG[k] && GUST[k])) return null;
      try { S.hyg = S.hyg || {}; if (!isFinite(S.hyg[g])) { const HB = Gx('HYGB'); S.hyg[g] = Math.round((HB && HB[g]) || 60); } } catch (e) {}
      let h = 60; try { h = W.__zkHyg != null ? W.__zkHyg : (typeof hyg === 'function' ? hyg(g) : 60); } catch (e) {} if (!isFinite(h)) h = 60;
      const R = W.CHAIR_LOCKED[g] || {}; S.chairLkMet = S.chairLkMet || {};
      const first = !S.chairLkMet[g]; S.chairLkMet[g] = (S.chairLkMet[g] || 0) + 1;
      const lines = (first && R.first) ? [R.first] : (R.lines || ZK_HER[g] || ['"…"']);
      return { g, k, n: GIRLS[g].name, spr: IMG[k], full: null, o: GUST[k].slice(), l: lines, her: 1, h, ht: 'higiena ' + Math.round(h) + '%', locked: 1 };
    }
    const hook = () => {
      const _zp = Gx('zkPick'); if (typeof _zp !== 'function' || W.__lkPickOn) return !!W.__lkPickOn;
      W.__lkPickOn = 1;
      W.__lkPick = function () {
        try {
          const Z = Gx('ZK'), force = W.__chairLkForce;
          W.__chairLk = null;
          if (!W.__zkForce && hasS2() && Z && (force || (Z.last !== 'her' && !((S.daily && S.daily.chairLk) >= LK.perDay) && Math.random() < LK.chance))) {
            const L = lockedList();
            if (L.length) {
              const g = force && L.includes(force) ? force : L[Math.floor(Math.random() * L.length)];
              W.__chairLkForce = 0;
              const c = mkCust(g);
              if (c) {
                S.daily = S.daily || {}; S.daily.chairLk = (S.daily.chairLk || 0) + 1; Z.last = 'her'; W.__chairLk = g;
                setTimeout(() => { try { Gx('zkMsg')('👀 ' + c.n + '? You didn\'t expect HER in the Living Chair queue.'); } catch (e) {} }, 400);
                return c;
              }
            }
          }
        } catch (e) { W.__chairLk = null; }
        return _zp.apply(this, arguments);
      };
      (0, eval)('zkPick=window.__lkPick');
      // they don't know you yet: no affection from a chair visit
      const _d = Gx('delta'); if (typeof _d === 'function') { W.__lkDelta = function (k, v) { try { if (W.__chairLk && k === W.__chairLk && isLocked(k)) return; } catch (e) {} return _d.apply(this, arguments); }; (0, eval)('delta=window.__lkDelta'); }
      return true;
    };
    if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 400) clearInterval(iv); }, 50); }
    W.CHAIR_LOCKED_LIST = lockedList;
  } catch (e) {}
  } catch (e) { console.error('[Balance mod] failed to install:', e); }
})();
