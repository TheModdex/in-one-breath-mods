/* =====================================================================================
   PYJAMAS — sleepwear for the five original girls (file: pyjamas_mod.js) — "In One Breath" (v50)
   Mod by Festive (festive4448 on Discord). Base game and girls by Emil (pyjamas OK'd by Emil).

   Late at night at her own flat, and whenever she stays the night, each girl changes into her
   own pyjamas: a new portrait (front + back) and a new sitting picture.
     Akane   — vinyl-record cami and maroon shorts
     Kyoko   — burgundy satin slip and robe
     Yuki    — your oversized shirt (she says it's hers now)
     Hana    — sleepy-cat t-shirt
     Rin     — black lace slip and robe (her "pulls you close" scene in the Rin mod already uses this look)

   Works with or without the other mods. Pictures are in pyjamas_art.js (load it first; mods.js does).
   ===================================================================================== */
(function () {
  'use strict';
  if (window.__pyjamasMod) return;
  window.__pyjamasMod = 1;
  const G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const hasS = () => typeof S !== 'undefined' && !!S;

  const CONFIG = {
    from: 21,   // she's in pyjamas at her flat from 21:00…
    until: 7,   // …until 07:00 (and all night whenever she sleeps over)
    morning: 9, // the morning after a sleepover she stays in them until 09:00
    girls: ['akane', 'karolina', 'kaja', 'lavender', 'lana']
  };
  // where the gas comes out on each picture (fractions of the picture: [x, y]) — tweak in the game's calibration tool if needed
  const PT = {
    akane:    { fb: [0.50, 0.47], bk: [0.55, 0.46], zk: [0.50, 0.78] },
    karolina: { fb: [0.50, 0.47], bk: [0.47, 0.49], zk: [0.50, 0.42] },
    kaja:     { fb: [0.50, 0.47], bk: [0.50, 0.48], zk: [0.50, 0.76] },
    lavender: { fb: [0.50, 0.46], bk: [0.47, 0.46], zk: [0.50, 0.78] },
    lana:     { fb: [0.50, 0.47], bk: [0.50, 0.46], zk: [0.50, 0.66] }
  };
  const LABEL = '🌙 Pyjamas';

  function ready() { return typeof G('outfitOf') === 'function' && G('GIRLS') && G('IMG') && G('GUST'); }
  let tries = 0;
  function boot() { if (!ready()) { ++tries; return setTimeout(boot, tries < 200 ? 50 : 250); } try { install(); window.__pyjamasOK = 1; } catch (e) { window.__pyjamasErr = String(e && e.stack || e); console.warn('[Pyjamas mod]', e); } }
  setTimeout(boot, 0);

  function install() {
    const IMG = G('IMG'), GUST = G('GUST'), GDEF = G('GUST_DEF'), A = window.__ART || {};
    const ON = CONFIG.girls.filter(g => G('GIRLS')[g]);

    /* ---------- pictures ---------- */
    let n = 1;
    for (const g of CONFIG.girls) for (const kind of ['fb', 'bk', 'zk']) {
      const src = A[`pyjamas_${String(n++).padStart(2, '0')}_${kind}_${g}_pj`]; if (!src) continue;
      const key = `${kind}_${g}_pj`; IMG[key] = src;
      const p = PT[g][kind].slice(); GUST[key] = p; if (GDEF && !GDEF[key]) GDEF[key] = p.slice();
    }
    try {
      const ZDM = (window.__v43zd && __v43zd.ZDM) || G('ZDM'), CAL = G('ZKCAL_DEF');
      for (const g of ON) {
        if (ZDM) { ZDM.bk = ZDM.bk || {}; ZDM.zkw = ZDM.zkw || {}; ZDM.bk['bk_' + g + '_pj'] = [PT[g].bk[0], PT[g].bk[1], 0.54]; if (ZDM.zkw['zk_' + g]) ZDM.zkw['zk_' + g + '_pj'] = ZDM.zkw['zk_' + g].slice(); else ZDM.zkw['zk_' + g + '_pj'] = Array(5).fill(0.7); }
        if (CAL) { const z = PT[g].zk, m = CAL['zk_' + g + '|mini'] || CAL['zk_lavender|mini'] || CAL['zk_karolina|mini'];
          if (m) CAL['zk_' + g + '_pj|mini'] = Object.assign({}, m, { bx: z[0], by: z[1] });
          CAL['zk_' + g + '_pj|job'] = Object.assign({}, CAL['zk_' + g + '|job'] || {}, { bx: z[0], by: z[1] }); }
      }
    } catch (e) { console.warn('[Pyjamas mod] calibration', e); }

    /* ---------- outfit name ---------- */
    for (const t of ['OUTN', 'OUTFITN']) { try { const O = G(t); if (O && typeof O === 'object' && !O.pj) O.pj = LABEL; } catch (e) {} }

    /* ---------- when she wears them ---------- */
    const priv = (g) => hasS() && (S.loc === 'h_' + g || (S.loc === 'dom' && (S.guest === g || S.night === g)));
    const slept = {};   // the morning after a sleepover she's still in them
    function inPj(g) {
      if (!hasS() || ON.indexOf(g) < 0 || !IMG['fb_' + g + '_pj']) return false;
      if (S.night === g) { slept[g] = S.day; try { S.pj487 = S.pj487 || {}; S.pj487[g] = S.day; } catch (e) {} return true; }
      const h = (S.min || 0) / 60, late = h >= CONFIG.from || h < CONFIG.until;
      const last = (S.pj487 && S.pj487[g]) || slept[g];
      if (last != null && h < CONFIG.morning && (S.day === last + 1 || S.day === last) && priv(g)) return true;   // morning after
      if (!late) return false;
      if (S.loc === 'h_' + g) return true;                                   // at her own flat, late
      if (S.loc === 'dom' && S.guest === g) return true;                     // at your place, late: she brought them
      return false;
    }
    window.__pyjamasOn = inPj;
    // 👗 the Outfit menu: pyjamas are a choice (she'll only wear them at her place or yours)
    try { const _oo = G('outfitsOf'); if (typeof _oo === 'function') { window.__pyjamasOutfitsOf = function (g) { const L = _oo.apply(this, arguments); return (ON.indexOf(g) >= 0 && IMG['fb_' + g + '_pj'] && L.indexOf('pj') < 0) ? L.concat('pj') : L; }; (0, eval)('outfitsOf=window.__pyjamasOutfitsOf'); } } catch (e) {}
    try { const _op = G('outfitPlaus'); if (typeof _op === 'function') { window.__pyjamasPlaus = function (g, o) { if (o === 'pj' && !priv(g)) return 'no'; return _op.apply(this, arguments); }; (0, eval)('outfitPlaus=window.__pyjamasPlaus'); } } catch (e) {}
    const _of = G('outfitOf');
    window.__pyjamasOutfitOf = function (g) {
      try {
        if (window.__outfit && window.__outfit[g]) return _of.apply(this, arguments);
        if (ON.indexOf(g) >= 0 && S && S.outfit && S.outfit[g] === 'pj') { if (priv(g)) return 'pj'; const a = typeof G('outfitAuto') === 'function' ? G('outfitAuto')(g) : null; if (a && a !== 'pj') return a; }   // asked for pyjamas: not in public
        if (inPj(g)) return 'pj';
      } catch (e) {}
      return _of.apply(this, arguments);
    };
    (0, eval)('outfitOf=window.__pyjamasOutfitOf');
  }
})();
