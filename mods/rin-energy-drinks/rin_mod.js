/* =====================================================================================
   RIN'S ENERGY DRINKS — burp scenes for Rin (file: rin_mod.js) — "In One Breath" (v49.87 / v50)
   Rin, the goth trainer at IronHer, runs on black-cherry energy drinks. She burps like she means it.
   - ⚡ Bring her an energy drink at the gym (she chugs it; then it's your problem)
   - 🏋️ Spot her on the bench (from ❤15): you're leaning right over her face, rep after rep
   - 🥫 Burp-off (from ❤30): she challenges you. You will lose.
   - 💋 At her flat only: she pulls you close for a 'kiss'. It's a burp. (From ❤60, sometimes it isn't.)
   - She cracks a can and burps now and then while you're around; sometimes she greets you with one.
   Also ships the shared burp sounds (window.BURPKIT) that the Pip mod uses too: your recordings, untouched.
   The original plays about half the time; the rest are picked by who's burping and how big.
   Tap out (Esc) always works.
   ===================================================================================== */
/* Pictures for this mod are in rin_art.js — load it BEFORE this file (mods.js does that for you). */
(function () {
  'use strict';
  if (window.__rinMod) return;
  window.__rinMod = 1;
  const ID = 'lana';
  const G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const hasS = () => typeof S !== 'undefined' && !!S;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const CONFIG = {
    drink: { price: 4, perDay: 2 },
    spot: { unlock: 15, reps: 4 },
    burpoff: { unlock: 30, rounds: 3 },
    kiss: { real: 60, realChance: 0.25 },   // her 'kiss' (only at her flat): from ❤60 it's sometimes real
    ambient: { perDay: 3, chance: 0.006 },
    exportButton: false  // the "🖼️ Save Rin's pictures" button (an art-making tool). Set to true to show it.
  };

  /* ---------- 🔊 the burp kit (shared with the Pip mod) ---------- */
  if (!window.BURPKIT) {
    // your recordings. `main` (the original) plays about half the time; the rest are picked by who's burping and how big
    const CL = { main: (window.__ART||{})['rin_01_main'], medPip: (window.__ART||{})['rin_02_medPip'], smallPip: (window.__ART||{})['rin_03_smallPip'], bigRin: (window.__ART||{})['rin_04_bigRin'], med: (window.__ART||{})['rin_05_med'], small: (window.__ART||{})['rin_06_small'], small2: (window.__ART||{})['rin_07_small2'], bigShort: (window.__ART||{})['rin_08_bigShort'] };
    const META = { medPip: ['pip', 'mid'], smallPip: ['pip', 'small'], bigRin: ['rin', 'big'], med: ['both', 'mid'], small: ['both', 'small'], small2: ['both', 'small'], bigShort: ['both', 'big'] };
    const MAIN_SHARE = 0.5;
    const BUF = {}, LOAD = {};
    const ctx = () => { const a = G('ac') && G('ac')(), o = G('master') && G('master')(); return a && o ? [a, o] : null; };
    function clip(key, vol) {
      const c = ctx(), d = CL[key]; if (!c || !d || d.indexOf(',') < 0) return; const [a, out] = c;
      const go = (b) => { const s = a.createBufferSource(); s.buffer = b; const g = a.createGain(); g.gain.value = vol == null ? 0.9 : vol; s.connect(g); g.connect(out); s.start(); };
      if (BUF[key]) return go(BUF[key]);
      if (!LOAD[key]) { const b = atob(d.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); LOAD[key] = a.decodeAudioData(u.buffer).then(x => (BUF[key] = x)).catch(() => null); }
      LOAD[key].then(x => { if (x) go(x); });
    }
    // play({ who: 'pip' | 'rin', size: 'small' | 'mid' | 'big' }): always the recordings, untouched
    function play(o) {
      o = o || {};
      try {
        const C = window.BURPKIT.clip;
        if (Math.random() < MAIN_SHARE) return C('main');
        const pool = Object.keys(META).filter(k => META[k][0] === 'both' || META[k][0] === o.who);
        const sized = pool.filter(k => META[k][1] === o.size);
        const from = sized.length ? sized : pool;
        C(from.length ? from[Math.floor(Math.random() * from.length)] : 'main');
      } catch (e) {}
    }
    window.BURPKIT = { play, clip, CL, META };
  }
  const burp = (size) => window.BURPKIT.play({ who: 'rin', size });

  function ready() { return ['renderActions', 'renderAll', 'act', 'say', 'waitNext', 'waitChoice', 'present', 'delta'].every(n => typeof G(n) === 'function') && G('GIRLS') && G('GIRLS')[ID]; }
  let tries = 0;
  function boot() { if (!ready()) { ++tries; return setTimeout(boot, tries < 200 ? 50 : 250); } try { install(); window.__rinOK = 1; } catch (e) { window.__rinErr = String(e && e.stack || e); console.warn('[Rin mod]', e); } }
  setTimeout(boot, 0);

  function install() {
    const NAME = () => (G('GIRLS')[ID] && G('GIRLS')[ID].name) || 'Rin';
    const CAN = () => rnd(['a black-cherry VOLT ZERO', 'a VOLT ZERO, black cherry, her third today', 'a can of black-cherry VOLT', 'a VOLT ZERO she\'s been saving']);
    const daily = () => (S.daily = S.daily || {});

    /* ---------- 🖼️ the picture pop-up: her picture, the text, your choices; a burp swaps the picture and shakes it ---------- */
    const ART = RIN_ART();
    const outKey = () => { try {
      const h = S.min / 60, atHers = S.loc === 'h_' + ID;
      if (S.night === ID || (atHers && (h >= 21 || h < 7))) return 'home';
      const o = typeof outfitOf === 'function' ? outfitOf(ID) : ''; return o === 'swim' ? 'swim' : o === 'casual' ? 'casual' : o === 'home' ? 'home' : 'gym';
    } catch (e) { return 'gym'; } };
    const pair = () => ART[outKey()] || ART.gym;
    const css = document.createElement('style');
    css.textContent = `#rinPop{position:fixed;inset:0;z-index:21000;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#2a2233,#0b0910 75%);font:600 14px/1.45 system-ui,sans-serif;color:#efe8f5}
#rinPop .pic{position:absolute;left:50%;top:3vh;transform:translateX(-50%);height:64vh;transition:transform .45s cubic-bezier(.5,.1,.3,1.2)}#rinPop .pic img{height:100%;width:auto;max-width:94vw;object-fit:contain;display:block;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.65)}
#rinPop.lean .pic{transform:translateX(-50%) scale(1.1)}#rinPop.burp .pic{animation:rbShake .55s}@keyframes rbShake{0%,100%{margin-left:0}20%{margin-left:-14px}40%{margin-left:12px}60%{margin-left:-8px}80%{margin-left:6px}}
#rinPop .haze{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(circle at 50% 36%,rgba(150,90,190,.55),rgba(90,40,120,.15) 45%,transparent 70%)}#rinPop.burp .haze{opacity:1}
#rinPop .panel{position:absolute;left:50%;bottom:2.5vh;transform:translateX(-50%);width:min(720px,94vw);background:rgba(20,14,28,.95);border:1px solid rgba(170,130,210,.55);border-radius:14px;padding:12px 14px;box-shadow:0 8px 30px rgba(0,0,0,.5);white-space:pre-line}
#rinPop h3{margin:0 0 4px;color:#d8b8ff;font-size:15px}#rinPop .btns{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
#rinPop button{flex:1;min-width:140px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:linear-gradient(135deg,#3b2a4f,#6b4a8f);color:#fff;font:800 14px system-ui,sans-serif;cursor:pointer}#rinPop button.q{background:transparent}`;
    document.head.appendChild(css);
    function pop(title, img) {
      const el = document.createElement('div'); el.id = 'rinPop'; el.setAttribute('data-noi18n', '');
      el.innerHTML = `<div class="pic"><img alt=""></div><div class="haze"></div><div class="panel"><h3></h3><div class="tx"></div><div class="btns"></div></div>`;
      document.body.appendChild(el); el.addEventListener('click', e => e.stopPropagation());
      const im = el.querySelector('img'), tx = el.querySelector('.tx'), bt = el.querySelector('.btns'); el.querySelector('h3').textContent = title;
      const setImg = (src) => { if (src) { im.src = src; el.querySelector('.pic').style.display = ''; } else el.querySelector('.pic').style.display = 'none'; };
      setImg(img);
      const api = {
        img: setImg,
        text(t) { tx.textContent = t; },
        burp(t, src, size) { el.classList.remove('burp', 'lean'); void el.offsetWidth; if (src) setImg(src); el.classList.add('burp'); burp(size || 'big'); if (t != null) tx.textContent = t; },
        lean(on) { el.classList.toggle('lean', on !== false); },
        choose(labels) { return new Promise(res => { bt.innerHTML = ''; labels.forEach((l, i) => { const b = document.createElement('button'); b.textContent = l; if (i === labels.length - 1 && labels.length > 1) b.className = 'q'; b.onclick = (e) => { e.stopPropagation(); bt.innerHTML = ''; res(i); }; bt.appendChild(b); }); if (window.__rinBot) setTimeout(() => { bt.innerHTML = ''; res(Math.min(labels.length - 1, window.__pick || 0)); }, 120); }); },
        next(label) { return api.choose([label || 'Continue ▶']).then(() => {}); },
        close() { el.remove(); }
      };
      return api;
    }

    async function drink() {
      const D = daily(), n = NAME(), P = pair(); D.rinDrink = (D.rinDrink || 0) + 1; delta('money', -CONFIG.drink.price);
      const aff = D.rinDrink <= 2 ? 2 : 0; if (aff) delta(ID, aff);
      const ui = pop(`⚡ ${n}`, P[0]);
      ui.text(`You hand ${n} ${CAN()}. She looks at it, looks at you, and smirks. "Good boy." She cracks it one-handed and drains it in one long pull without breaking eye contact, then crushes the can and drops it in your hand.${aff ? `\n\n(❤ +${aff})` : ''}`);
      await ui.next();
      if (Math.random() < 0.55) {
        ui.lean(); ui.text(`${n} hooks two fingers under your chin and tilts your face up to hers. "Hold still. Say thank you after." She leans in close…`);
        await ui.next('…');
        ui.burp(`…and burps, slow and deep, right into your face. Black cherry and something chemical. She watches you the whole time.`, P[1], 'big');
        const c = await ui.choose([`"…Thank you."`, `Pull away.`]);
        if (c === 0) { delta(ID, 2); delta('sanity', -2); delta('tolXp', 2); ui.text(`"Better." She pats your cheek, twice, not gently. "You're learning." (❤ +2 · 🧠 −2 · Tolerance +2 XP)`); }
        else { delta(ID, -1); ui.burp(`"Rude." She burps again, at the back of your head this time, as you go. (❤ −1)`, null, 'mid'); }
      } else ui.burp(rnd([`${n} burps, loud enough to turn heads across the room. She doesn't even look embarrassed. "Pre-workout."`, `${n} lets out a long, rattling burp and blows it at you like cigarette smoke. "Mm. Black cherry."`]), P[1], 'mid');
      await ui.next(); ui.close(); return { mins: 10 };
    }

    async function spot() {
      const D = daily(), n = NAME(); D.rinSpot = 1; let stayed = 0, san = 0;
      const ui = pop(`🏋️ Spotting ${n}`, ART.spot);
      ui.text(`${n} lies back on the bench and wraps her hands around the bar. "Spot me. Stand at my head. Closer. Closer. Hands under the bar." You lean right over her, your face about thirty centimetres from hers. She cracks an energy drink, downs half, sets it on the floor and smirks up at you. "Four reps. Don't you dare step back."`);
      await ui.next('Spot her ▶');
      const R = [`Rep one. She presses the bar up, breathes out — and burps straight up into your face. "Oops."`, `Rep two. Slower. At the top she holds it, looks you dead in the eye, and burps again. Longer.`, `Rep three. Her arms shake. "Closer, I said." The burp at the top is a big one. You feel it on your face.`, `Rep four. She grits her teeth, gets it up, and lets out a burp so deep it rattles. "Still there? Good."`];
      for (let i = 0; i < CONFIG.spot.reps; i++) {
        ui.burp(R[i], null, i >= 2 ? 'big' : 'mid');
        const c = await ui.choose([`Stay close (spot properly)`, `Lean back`]);
        if (c === 0) { stayed++; san += 2; delta('sanity', -2); delta('tolXp', 1); }
        else { delta(ID, -1); ui.text(`You lean back. The bar dips. "SPOTTER," she snaps, and you lunge back in to catch it. She glares up at you. "Do that again and you're the bench."`); await ui.next(); }
      }
      const all = stayed === CONFIG.spot.reps;
      if (all) { delta(ID, 4); delta('sanity', -2); }
      ui.burp((all ? `${n} racks the bar, sits up, grabs your collar and pulls you down to her level. "Good spotter." Then she finishes the can, holds your face there, and burps right into it. "Bonus rep."` : `${n} racks the bar and sits up. "Mediocre spotter." She finishes the can and burps at you anyway. "Practice."`) + `\n\n(🧠 −${san + (all ? 2 : 0)} · Tolerance +${stayed} XP${all ? ' · ❤ +4' : ''})`, null, 'big');
      await ui.next(); ui.close(); return { mins: 30 };
    }

    async function burpoff() {
      const D = daily(), n = NAME(), P = pair(); D.rinOff = 1; let mine = 0;
      const ui = pop(`🥫 Burp-off`, P[0]);
      ui.text(`${n} slams two cans down. "Burp-off. Best of three. Loser does whatever the winner says." She slides one over. "Drink."`);
      await ui.next('Drink ▶');
      const HER = [`${n} tips her head back and lets out a long, rolling burp that goes on long enough for someone across the room to start clapping.`, `${n} leans in so her face is right next to yours and burps directly into it. "That counts double. Rules."`, `${n} takes a breath and burps something that sounds like it came out of a cave. She doesn't even look tired.`];
      for (let i = 0; i < CONFIG.burpoff.rounds; i++) {
        ui.img(P[0]); ui.text(`Round ${i + 1}. Your turn first.`);
        const c = await ui.choose([`Give it everything you've got`, `Concede the round`]);
        if (c === 0) { window.BURPKIT.clip(Math.random() < 0.5 ? 'small' : 'small2'); ui.text(rnd([`You manage a burp. It's small. It's kind of cute, actually.`, `You force one out. It squeaks.`, `A respectable burp! For a human.`])); await ui.next(); mine++; }
        ui.burp(HER[i], P[1], i === 2 ? 'big' : 'mid'); await ui.next();
      }
      const a = 3 + (mine === CONFIG.burpoff.rounds ? 2 : 0);
      delta(ID, a); delta('sanity', -3); delta('tolXp', 3);
      ui.burp(`"I win." Of course she does. She flexes, one fist up, and does a slow, smug victory burp right in your face. "Winner's prize. Again next week."\n\n(❤ +${a} · 🧠 −3 · Tolerance +3 XP)`, ART.win, 'big');
      await ui.next(); ui.close(); return { mins: 30 };
    }

    // 💋 only at HER place: she pulls you close like she's going to kiss you. She isn't. (Usually.)
    async function kiss() {
      const D = daily(), n = NAME(), P = ART.home, aff = (S.symp && S.symp[ID]) || 0; D.rinKiss = 1;
      const real = aff >= CONFIG.kiss.real && (window.__rinKissReal != null ? !!window.__rinKissReal : Math.random() < CONFIG.kiss.realChance);
      const ui = pop(`💋 ${n}`, P[0]);
      ui.text(rnd([`${n} is curled up on her sofa in a black lace slip and an open robe, finishing a can. She sets it down, crooks a finger at you, and waits until you come all the way over. "Closer." She takes your chin. "Close your eyes."`, `Late. ${n} pulls you down next to her by your shirt, one arm along the back of the sofa, robe sliding off her shoulder. "You've been staring at my mouth all night." She tilts your face up. "Fine. Eyes closed."`]));
      const c = await ui.choose([`Close your eyes and lean in`, `"You're going to burp."`, `Pull back`]);
      if (c === 0) {
        ui.lean();
        if (real) { delta(ID, 6); ui.text(`You lean in and brace. Nothing comes. ${n} kisses you instead: slow, black cherry, and very sure of herself. When she pulls back she licks her lip. "Don't get used to it."\n\n(❤ +6)`); await ui.next(); ui.burp(`Then she burps, right on your lips. "There. Now it's a proper goodnight."`, P[1], 'mid'); }
        else { delta(ID, 1); delta('sanity', -3); delta('tolXp', 3); await ui.next('…'); ui.burp(`Her lips are almost on yours. Then she burps, long and deep and deliberate, straight into your mouth, holding your chin so you can't move. When it's over she pats your cheek. "Cute. You actually thought."\n\n(🧠 −3 · Tolerance +3 XP · ❤ +1)`, P[1], 'big'); }
      } else if (c === 1) {
        if (real) { delta(ID, 2); ui.text(`"Am I." ${n} kisses you anyway, hard, then pushes you back into the cushions. "Wrong." Then she burps at you for being a smartass. (❤ +2)`); await ui.next(); ui.burp(null, P[1], 'mid'); }
        else { delta(ID, 2); ui.burp(`"Clever toy." She does it anyway, a slow one, an inch from your nose. "Knowing doesn't help, does it?" (❤ +2 · 🧠 −2)`, P[1], 'big'); delta('sanity', -2); }
      } else { delta(ID, -2); ui.burp(`"Coward." ${n} burps at you across the sofa and goes back to her can. (❤ −2)`, P[1], 'mid'); }
      await ui.next(); ui.close(); return { mins: 15 };
    }

    // ---- buttons (when Rin is here) ----
    function btn(box, id, label, dis, fn, mins) { if (document.getElementById(id)) return; const b = document.createElement('button'); b.id = id; b.className = 'act'; b.setAttribute('data-noi18n', ''); b.textContent = label; b.disabled = !!dis; b.onclick = () => act(fn, mins || 30); box.appendChild(b); }
    { const _ra = renderActions; renderActions = function () {
        const r = _ra.apply(this, arguments);
        try {
          if (!hasS() || !(present(ID) || S.loc === 'h_' + ID)) return r; const box = document.getElementById('actions'); if (!box) return r;
          const D = daily(), aff = (S.symp && S.symp[ID]) || 0, n = NAME();
          btn(box, 'aRinDrink', `⚡ Bring ${n} an energy drink (${CONFIG.drink.price} m)${(D.rinDrink || 0) >= CONFIG.drink.perDay ? ' ✔ enough caffeine' : (S.money || 0) < CONFIG.drink.price ? ' · no money' : ''}`, (D.rinDrink || 0) >= CONFIG.drink.perDay || (S.money || 0) < CONFIG.drink.price, drink, 10);
          if (S.loc === 'silownia') btn(box, 'aRinSpot', `🏋️ Spot ${n} on the bench (30 min)${D.rinSpot ? ' ✔ today' : aff < CONFIG.spot.unlock ? ` · from ❤${CONFIG.spot.unlock}` : ''}`, D.rinSpot || aff < CONFIG.spot.unlock, spot);
          if (S.loc === 'h_' + ID) btn(box, 'aRinKiss', `💋 ${n} pulls you close… (15 min)${D.rinKiss ? ' ✔ tonight' : ''}`, !!D.rinKiss, kiss, 15);
          btn(box, 'aRinOff', `🥫 Burp-off with ${n} (30 min)${D.rinOff ? ' ✔ today' : aff < CONFIG.burpoff.unlock ? ` · from ❤${CONFIG.burpoff.unlock}` : ''}`, D.rinOff || aff < CONFIG.burpoff.unlock, burpoff);
        } catch (e) {}
        return r;
      }; }
    // ---- she burps now and then while you're around; sometimes it's her hello ----
    setInterval(() => { try {
      if (!hasS() || S.ended || (0, eval)('busy') || !present(ID)) return; const D = daily();
      if ((D.rinAmb || 0) < CONFIG.ambient.perDay && Math.random() < CONFIG.ambient.chance) { D.rinAmb = (D.rinAmb || 0) + 1; burp(rnd(['mid', 'big'])); toast(`⚡ ${rnd([`${NAME()} cracks an energy drink, chugs it and burps. Loudly. At you.`, `${NAME()} burps mid-sentence and keeps talking like nothing happened.`, `${NAME()} burps, then blows it your way. "Black cherry."`])}`); }
    } catch (e) {} }, 1000);
    { const _tk = G('talk'); if (typeof _tk === 'function') { window.__rinTalk = async function (g) {
        if (g === ID && hasS()) { const D = daily(); if (!D.rinHi && Math.random() < 0.18) { D.rinHi = 1; burp('mid'); say(NAME(), rnd([`${NAME()} greets you with a burp, right in your face. "Hey, toy."`, `"Oh, it's you." ${NAME()} burps. That's the whole greeting.`])); await waitNext(); } }
        return _tk.apply(this, arguments); }; (0, eval)('talk=window.__rinTalk'); } }
    // 🖼️ save a girl's pictures to your Downloads folder (to use as references for new art)
    // console: EXPORT_GIRL('lana') = Rin, EXPORT_GIRL('akane'), EXPORT_GIRL('pip') …   RIN_EXPORT() = Rin
    window.EXPORT_GIRL = (g) => {
      const IMG = G('IMG'), re = new RegExp('^(fb|bk|zk|p|sv|bp|ff|mk)_' + g + '(_[a-z0-9]+)?$');
      const keys = Object.keys(IMG).filter(k => re.test(k) || k === 'mk_loc_h_' + g);
      let i = 0;
      for (const k of keys) { const src = IMG[k]; if (!src || typeof src !== 'string' || src.length < 200) continue;
        const ext = (/^data:image\/(\w+)/.exec(src) || [, 'png'])[1].replace('jpeg', 'jpg');
        setTimeout(() => { const a = document.createElement('a'); a.href = src; a.download = g + '__' + k + '.' + ext; document.body.appendChild(a); a.click(); a.remove(); }, 400 * i++); }
      console.log('[Rin mod] saving', i, 'pictures of', g, ':', keys.join(', '));
      return i;
    };
    window.RIN_EXPORT = () => window.EXPORT_GIRL(ID);
    { const _ra2 = renderActions; renderActions = function () {
        const r = _ra2.apply(this, arguments);
        try { if (CONFIG.exportButton && hasS() && present(ID)) { const box = document.getElementById('actions'); if (box && !document.getElementById('aRinExp')) {
          const b = document.createElement('button'); b.id = 'aRinExp'; b.className = 'act'; b.setAttribute('data-noi18n', ''); b.textContent = `🖼️ Save ${NAME()}'s pictures (references for new art)`;
          b.onclick = () => { const n = window.RIN_EXPORT(); try { toast(`🖼️ Saving ${n} pictures of ${NAME()} to your Downloads folder. (Your browser may ask to allow multiple downloads. Hide this button with exportButton: false at the top of rin_mod.js.)`); } catch (e) {} };
          box.appendChild(b); } } } catch (e) {}
        return r; }; }
    window.RIN_MOD = { CONFIG, drink, spot, burpoff, kiss, pop };
  }
  function RIN_ART() {
    return { gym: [(window.__ART||{})['rin_09'], (window.__ART||{})['rin_10_Qhc2cxVEKx661l3AoOAAAAAA']], casual: [(window.__ART||{})['rin_11'], (window.__ART||{})['rin_12']], swim: [(window.__ART||{})['rin_13'], (window.__ART||{})['rin_14']], home: [(window.__ART||{})['rin_15'], (window.__ART||{})['rin_16']], spot: (window.__ART||{})['rin_17_spot'], win: (window.__ART||{})['rin_18_win'] };
  }
})();
