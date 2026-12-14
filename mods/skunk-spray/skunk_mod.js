/* Skunk mod 
    Settings: Skunk button in game with DEFAULTS below
    (In One Breath mod library copy: emoji labels replaced with text; the game shows no emoji.)
/!\ Load it at the end of index.html AND of world/forest/skunk_forest_test.html */

/* --- settings --- */
(function () {
  'use strict';
  if (window.TrapAudio) return; // game page only

  const W = window;
  const KEY = 'skunk_spray_config';
  const DEFAULTS = {
    sprayEnabled: true,
    sprayChance: 20,      // % of forest farts that become a spray
    sprayDays: 7,         // in-game days the effect lasts
    sanityPerHour: 2,     // Sanity lost per in-game hour
  };
  const FIELDS = [
    ['sprayEnabled', 'Skunk spray in the forest'],
    ['sprayChance', 'Spray chance (%)', 0, 100],
    ['sprayDays', 'Effect duration (days)', 1, 30],
    ['sanityPerHour', 'Sanity lost per hour', 0, 10]
  ];

  function clean(input) {
    const out = Object.assign({}, DEFAULTS);
    if (!input || typeof input !== 'object') return out;
    FIELDS.forEach(function (field) {
      const key = field[0];
      const value = input[key];
      if (field.length === 2) {
        if (typeof value === 'boolean') out[key] = value;
      } else if (Number.isFinite(value)) {
        out[key] = Math.min(field[3], Math.max(field[2], Math.round(value)));
      }
    });
    return out;
  }

  let values = clean(null);
  try {
    values = clean(JSON.parse(W.localStorage.getItem(KEY)));
  } catch (error) {
    console.warn('Skunk spray mod: saved settings unreadable, using defaults', error);
  }

  function frames() {
    return Array.from(document.querySelectorAll('iframe'));
  }

  function send(target) {
    target.postMessage({ mod: 'skunk_spray', type: 'config', values: values }, '*');
  }

  function set(changes) {
    values = clean(Object.assign({}, values, changes));
    let saved = true;
    try {
      W.localStorage.setItem(KEY, JSON.stringify(values));
    } catch (error) {
      saved = false;
      console.error('Skunk spray mod: could not save settings.', error);
    }
    frames().forEach(function (frame) {
      if (frame.contentWindow) send(frame.contentWindow);
    });
    return saved;
  }

  W.SkunkConfig = {
    get: function (key) { return values[key]; },
    set: set
  };

  W.addEventListener('message', function (event) {
    const message = event.data;
    if (!message || message.mod !== 'skunk_spray' || message.type !== 'config_request') return;
    if (frames().some(function (frame) { return frame.contentWindow === event.source; })) send(event.source);
  });

  function element(tag, text, style) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (style) node.style.cssText = style;
    return node;
  }

  function openPanel() {
    if (document.getElementById('skunkPanel')) return;
    const veil = element('div', '', 'position:fixed;inset:0;z-index:100500;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,10,30,.65)');
    veil.id = 'skunkPanel';
    veil.setAttribute('data-noi18n', '');
    const box = element('div', '', 'width:min(420px,100%);max-height:92vh;overflow:auto;padding:18px;border-radius:14px;background:#fff6f2;color:#3a1838;font:15px system-ui,sans-serif');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Skunk spray mod settings');
    box.appendChild(element('h2', 'Skunk spray mod', 'margin:0 0 10px;font-size:20px'));

    const inputs = {};
    FIELDS.forEach(function (field) {
      const row = element('label', '', 'display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px');
      const input = element('input');
      if (field.length === 2) {
        input.type = 'checkbox';
        input.style.cssText = 'width:22px;height:22px';
      } else {
        input.type = 'number';
        input.min = field[2];
        input.max = field[3];
        input.style.cssText = 'width:76px;font:inherit;padding:4px';
      }
      inputs[field[0]] = input;
      row.appendChild(element('span', field[1]));
      row.appendChild(input);
      box.appendChild(row);
    });

    const status = element('p', '', 'min-height:1.3em;margin:8px 0');
    status.setAttribute('role', 'status');
    function fill(source) {
      FIELDS.forEach(function (field) {
        const input = inputs[field[0]];
        if (field.length === 2) input.checked = source[field[0]];
        else input.value = source[field[0]];
      });
    }
    function button(text, action) {
      const node = element('button', text, 'min-height:40px;margin-right:8px');
      node.type = 'button';
      node.onclick = action;
      return node;
    }
    fill(values);
    box.appendChild(status);
    box.appendChild(button('Save settings', function () {
      const changes = {};
      FIELDS.forEach(function (field) {
        const input = inputs[field[0]];
        changes[field[0]] = field.length === 2 ? input.checked :
          (input.value === '' ? values[field[0]] : Number(input.value));
      });
      const saved = set(changes);
      fill(values);
      status.textContent = saved ? 'Settings saved.' : 'Settings apply now but could not be saved by this browser';
    }));
    box.appendChild(button('Show defaults', function () {
      fill(DEFAULTS);
      status.textContent = 'Defaults shown. Save to apply them';
    }));
    box.appendChild(button('Close', function () { veil.remove(); }));
    veil.appendChild(box);
    veil.addEventListener('keydown', function (event) {
      event.stopPropagation();
      if (event.key === 'Escape') veil.remove();
    });
    document.body.appendChild(veil);
    inputs.sprayEnabled.focus();
  }

  function addButton(parent, before, text, className) {
    if (!parent) return;
    const node = element('button', text);
    node.type = 'button';
    node.className = className;
    node.title = 'Skunk spray mod settings';
    node.setAttribute('data-noi18n', '');
    node.onclick = openPanel;
    parent.insertBefore(node, before);
  }

  (W.IOB_ON_READY = W.IOB_ON_READY || []).push(function () {
    if (W.__skunkPanelMounted) return;
    W.__skunkPanelMounted = true;
    const gear = document.getElementById('bSet');
    addButton(gear && gear.parentNode, gear, 'Skunk', 'skunkModBtn');
    addButton(document.getElementById('m46nav'), null, 'Skunk mod', 'm46sm');
  });
})();

/* --- game: Sanity effect and indicator --- */
(function () {
  'use strict';
  if (window.TrapAudio) return; // game page only

  const W = window;
  const DAY_MINUTES = 24 * 60;
  // Settings come from config.js (defaults are used if it is missing)
  const cfg = function (key, fallback) {
    return W.SkunkConfig ? W.SkunkConfig.get(key) : fallback;
  };
  const HUD_ID = 'skunkSprayStatus';
  const MOD_TAG = '__skunkSprayMain';
  let lastState = null;
  let lastMinute = null;

  function state() {
    return typeof S === 'object' && S ? S : null;
  }

  function gameMinute(s) {
    const day = Number.isFinite(+s.day) ? +s.day : 1;
    const min = Number.isFinite(+s.min) ? +s.min : 480;
    return day * DAY_MINUTES + min;
  }

  function save() {
    if (typeof W.save !== 'function') {
      console.error('Skunk spray mod: game save API is unavailable');
      return;
    }
    W.save(true);
  }

  // Indicator under the Sanity bar. If the side panel is hidden, it goes in the header instead
  function ensureHud() {
    const sanity = document.getElementById('bar_sanity');
    const inPanel = !!(sanity && sanity.offsetParent);
    const anchor = inPanel ? sanity : document.getElementById('bMap');
    if (!anchor) return null;
    let hud = document.getElementById(HUD_ID);
    if (hud && (inPanel ? anchor.nextSibling !== hud : hud.nextSibling !== anchor)) {
      hud.remove();
      hud = null;
    }
    if (hud) return hud;
    hud = document.createElement('div');
    hud.id = HUD_ID;
    hud.setAttribute('data-noi18n', '');
    if (inPanel) {
      hud.style.cssText ='margin:-4px 0 0px;' + 'padding:0px 5px;' + 'border-radius:4px;' + 'background:#dce8c4;' + 'color:#52613a;' + 'font-size:8.5px;' + 'font-weight:700;' + 'line-height:6px;';
      anchor.parentNode.insertBefore(hud, anchor.nextSibling);
    } else {
      hud.className = 'pill';
      anchor.parentNode.insertBefore(hud, anchor);
    }
    return hud;
  }

  function updateHud() {
    const s = state();
    const until = s && !s.ended && s.skunkSpray ? +s.skunkSpray.until : NaN;
    const remaining = Number.isFinite(until) ? until - gameMinute(s) : 0;
    if (!(remaining > 0)) {
      const old = document.getElementById(HUD_ID);
      if (old) old.remove();
      return;
    }

    const badge = ensureHud();
    if (!badge) return;
    const days = Math.ceil(remaining / DAY_MINUTES);
    const text = 'Skunk −' + cfg('sanityPerHour', 2) + '/h · ' + days + 'd';
    // Only touch the page when something changed
    if (badge.textContent !== text) {
      badge.textContent = text;
      badge.title = 'Skunk spray: Sanity loss per hour and days left';
    }
  }

  function advanceStatus(s, to) {
    const status = s.skunkSpray;
    if (!status || !Number.isFinite(+status.until) || !Number.isFinite(+status.next)) return;

    const through = Math.min(to, +status.until);
    let ticks = 0;
    if (+status.next <= through) {
      ticks = Math.floor((through - +status.next) / 60) + 1;
      status.next = +status.next + ticks * 60;
    }

    if (to >= +status.until) delete s.skunkSpray;
    if (ticks && cfg('sanityPerHour', 2) > 0 && !(typeof SET === 'object' && SET && SET.infSan)) {
      if (typeof W.delta !== 'function') {
        console.error('Skunk spray mod: game stat API is unavailable');
      } else {
        W.delta('sanity', -cfg('sanityPerHour', 2) * ticks);
      }
    }
    if (ticks || to >= +status.until) save();
  }

  function observeClock() {
    const s = state();
    if (!s) {
      lastState = null;
      lastMinute = null;
      updateHud();
      return;
    }

    const current = gameMinute(s);
    if (s !== lastState || lastMinute == null || current < lastMinute) {
      lastState = s;
      lastMinute = current;
      updateHud();
      return;
    }
    if (current > lastMinute) {
      const previous = lastMinute;
      lastMinute = current;
      advanceStatus(s, current);
    }
    updateHud();
  }

  function installTimeHooks() {
    ['passTime', 'newDay'].forEach(function (name) {
      const original = W[name];
      if (typeof original !== 'function' || original[MOD_TAG]) {
        if (typeof original !== 'function') console.error('Skunk spray mod: game clock API is unavailable: ' + name);
        return;
      }
      const wrapped = function () {
        const result = original.apply(this, arguments);
        observeClock();
        return result;
      };
      wrapped[MOD_TAG] = true;
      W[name] = wrapped;
    });
  }

  function onSprayMessage(event) {
    const message = event.data;
    if (!message || message.mod !== 'skunk_spray' || message.type !== 'status') return;
    const fromFrame = Array.prototype.some.call(document.querySelectorAll('iframe'), function (frame) {
      return frame.contentWindow === event.source;
    });
    if (!fromFrame) return;

    if (!cfg('sprayEnabled', true)) return;
    observeClock();
    const s = state();
    if (!s || s.ended) {
      console.error('Skunk spray mod: received a spray event without an active game state');
      return;
    }

    const now = gameMinute(s);
    const previous = s.skunkSpray;
    const active = previous && Number.isFinite(+previous.until) && +previous.until > now;
    s.skunkSpray = {
      until: now + cfg('sprayDays', 7) * DAY_MINUTES,
      next: active && Number.isFinite(+previous.next) ? +previous.next : (Math.floor(now / 60) + 1) * 60
    };
    lastState = s;
    lastMinute = now;
    save();
    updateHud();
  }

  function install() {
    if (W.__skunkSprayMainInstalled) return;
    W.__skunkSprayMainInstalled = true;
    installTimeHooks();
    // The game rebuilds the stats panel often: put the indicator back right away
    const stats = document.getElementById('stats');
    if (stats && W.MutationObserver) new W.MutationObserver(updateHud).observe(stats, { childList: true });
    W.addEventListener('message', onSprayMessage);
    W.setInterval(observeClock, 500);
    observeClock();
  }

  (W.IOB_ON_READY = W.IOB_ON_READY || []).push(install);
})();

/* --- forest: dodge and spray --- */
(function () {
  'use strict';
  if (!window.TrapAudio) return; // forest page only

  const W = window;
  const SPRAY_KEY = 'skunk_spray';
  const settings = { sprayEnabled: true, sprayChance: 10 };
  const FIGHT_MODES = new Set(['fight', 'telegraph', 'dodge']);
  const QTE_MS = 1100;   // time to dodge
  const DIRTY_MS = 4500; // droplets and vapour on screen
  let qteOpen = false;
  const bursts = [];
  let sprayLinePending = false;
  let originalFart = null;
  let originalEmit = null;
  let canvas = null;
  let context = null;
  let sceneElement = null;
  let frame = 0;

  function fightState() {
    if (!W.Fight) return null;
    return typeof W.Fight.getState === 'function' ? W.Fight.getState() : W.Fight.S || null;
  }

  function canSpray(opts) {
    if (qteOpen) return false;
    const s = fightState();
    if (!s || !FIGHT_MODES.has(s.mode) || s.script) return false;
    if (opts && (opts.key || opts.intensity != null || opts.band || opts.loud != null)) return false;
    if (!settings.sprayEnabled) return false;
    const roll = typeof s.rng === 'function' ? s.rng() : Math.random();
    return roll < settings.sprayChance / 100;
  }

  function playHiss() {
    if (W.TrapAudio && W.TrapAudio.muted) return;
    try {
      const AudioContext = W.AudioContext || W.webkitAudioContext;
      if (!AudioContext) return;
      const audio = playHiss.audio || (playHiss.audio = new AudioContext());
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime;
      const noiseBuffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.65), audio.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      noise.buffer = noiseBuffer;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1750, now);
      filter.frequency.exponentialRampToValueAtTime(780, now + 0.58);
      filter.Q.value = 0.7;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.13, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      noise.start(now);
      noise.stop(now + 0.66);
    } catch (error) {
      console.error('Skunk spray mod: could not play the spray sound', error);
    }
  }

  function postStatus() {
    try {
      if (W.parent && W.parent !== W) {
        W.parent.postMessage({ mod: 'skunk_spray', type: 'status' }, '*');
      }
    } catch (error) {
      console.error('Skunk spray mod: could not notify the game page', error);
    }
  }

  function sprayFart(opts) {
    if (!canSpray(opts || {})) return originalFart.apply(this, arguments);

    const silentOpts = Object.assign({}, opts || {}, { vol: 0 });
    const fart = originalFart.call(this, silentOpts);
    const base = fart || { dur: 1.8, intensity: 0.62, rate: 1 };
    const spray = Object.assign({}, base, {
      key: SPRAY_KEY,
      band: 'medium',
      loud: false,
      intensity: Math.max(0.1, (+base.intensity || 0.62) * 0.5)
    });
    sprayLinePending = true;
    W.setTimeout(function () { sprayLinePending = false; }, 1200);
    return spray;
  }

  function observeFightNarrative() {
    const line = document.getElementById('line');
    if (!line || typeof W.MutationObserver !== 'function') return;
    new W.MutationObserver(function () {
      if (!sprayLinePending || !/farts\./.test(line.textContent)) return;
      const text = line.textContent.replace(/farts\./, 'sprays a skunk mist.');
      sprayLinePending = false;
      line.textContent = text;
    }).observe(line, { childList: true, characterData: true, subtree: true });
  }

  function createCanvas(scene) {
    if (!scene || !scene.isConnected) return null;
    if (canvas && canvas.parentNode === scene) return canvas;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none;overflow:hidden';
    scene.appendChild(canvas);
    context = canvas.getContext('2d');
    return canvas;
  }

  function sizeCanvas(scene) {
    if (!createCanvas(scene)) return null;
    const box = scene.getBoundingClientRect();
    const dpr = Math.min(2, W.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(box.width * dpr));
    const height = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: box.width, height: box.height };
  }

  function pointOnJet(start, end, t, sway) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const u = 1 - t;
    return {
      x: u * u * u * start.x + 3 * u * u * t * (start.x + dx * 0.3 + sway) +
        3 * u * t * t * (end.x - dx * 0.18 + sway * 0.45) + t * t * t * end.x,
      y: u * u * u * start.y + 3 * u * u * t * (start.y + dy * 0.36) +
        3 * u * t * t * (end.y - dy * 0.18) + t * t * t * end.y
    };
  }

  function drawJet(ctx, burst, size, now) {
    const age = now - burst.start;
    const fade = Math.max(0, 1 - age / 1850);
    const start = { x: burst.x, y: burst.y };
    const end = { x: size.width * 0.53, y: size.height * 1.08 };
    const sway = Math.sin(age * 0.012) * Math.min(18, size.width * 0.035);
    const pulse = 0.9 + Math.sin(age * 0.035) * 0.1;
    const samples = 28;
    const edge = [];
    const inner = [];
    const center = [];

    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const p = pointOnJet(start, end, t, sway);
      const before = pointOnJet(start, end, Math.max(0, t - 0.01), sway);
      const after = pointOnJet(start, end, Math.min(1, t + 0.01), sway);
      const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
      const nx = -(after.y - before.y) / length;
      const ny = (after.x - before.x) / length;
      const spread = (1.5 + 31 * Math.pow(t, 1.65)) * pulse;
      const ripple = Math.sin(t * 34 - age * 0.025) * (1 + t * 1.5);
      const half = spread + ripple;
      edge.push({ x: p.x + nx * half, y: p.y + ny * half });
      inner.push({ x: p.x + nx * half * 0.58, y: p.y + ny * half * 0.58 });
      center.push(p);
    }

    function ribbon(points) {
      ctx.beginPath();
      points.forEach(function (point, index) {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      for (let i = points.length - 1; i >= 0; i--) {
        const outer = points === edge ? edge[i] : inner[i];
        const middle = center[i];
        ctx.lineTo(middle.x * 2 - outer.x, middle.y * 2 - outer.y);
      }
      ctx.closePath();
    }

    ribbon(edge);
    ctx.fillStyle = '#293515';
    ctx.fill();
    const liquid = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
    liquid.addColorStop(0, '#f8ffd0');
    liquid.addColorStop(0.28, '#e6f56a');
    liquid.addColorStop(0.7, '#c2e83b');
    liquid.addColorStop(1, '#f4ffa0');
    ribbon(inner);
    ctx.fillStyle = liquid;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,211,.9)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    center.forEach(function (point, index) {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const t = ((age / 520 + i / 8) % 1);
      const p = pointOnJet(start, end, t, sway);
      const side = Math.sin(i * 17.3 + age * 0.009) * (2 + 18 * t);
      const radius = (1.4 + (i % 3) * 0.65) * (0.7 + t * 0.8);
      ctx.beginPath();
      ctx.ellipse(p.x + side, p.y, radius, radius * 1.7, Math.atan2(end.y - start.y, end.x - start.x),
        0, Math.PI * 2);
      ctx.fillStyle = i % 3 ? '#d9f45d' : '#fffcc3';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSplats(ctx, burst, size, now) {
    const age = now - burst.start;
    const alpha = Math.max(0, 1 - Math.max(0, age - 450) / 1000);
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    burst.splats.forEach(function (splat) {
      const travel = Math.min(1, age / 350);
      const x = splat.x + splat.vx * travel;
      const y = splat.y + splat.vy * travel + age * age * 0.000035;
      const radius = splat.r * (0.65 + travel * 0.7);
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.75, radius * 1.6, splat.angle, 0, Math.PI * 2);
      ctx.fillStyle = splat.highlight ? '#fffcc3' : '#c8e644';
      ctx.fill();
    });
    ctx.restore();
  }

  function animate() {
    const scene = sceneElement;
    const size = sizeCanvas(scene);
    if (!size || !context) {
      frame = 0;
      return;
    }
    const now = performance.now();
    context.clearRect(0, 0, size.width, size.height);
    bursts.forEach(function (burst) {
      drawSplats(context, burst, size, now);
      if (now - burst.start < 1850) drawJet(context, burst, size, now);
    });
    for (let i = bursts.length - 1; i >= 0; i--) {
      if (now - bursts[i].start > 1600) bursts.splice(i, 1);
    }
    if (bursts.length) {
      frame = W.requestAnimationFrame(animate);
    } else {
      frame = 0;
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      canvas = null;
      context = null;
      sceneElement = null;
    }
  }

  function showSpray(el, x, y) {
    const s = fightState();
    if (!s || s.mode === 'ended' || !el || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const scene = el && el.isConnected ? el : document.getElementById('stage');
    const box = scene && scene.getBoundingClientRect();
    if (!box || !box.width || !box.height) return;
    sceneElement = scene;
    bursts.push({
      start: performance.now(),
      x: Math.max(0, Math.min(box.width, x)),
      y: Math.max(0, Math.min(box.height, y)),
      splats: Array.from({ length: 12 }, function (_, index) {
        const seed = Math.sin((Date.now() + index * 101 + bursts.length * 313) * 0.017) * 43758.5453;
        const random = seed - Math.floor(seed);
        return {
          x: box.width * 0.53,
          y: box.height * 0.92,
          vx: (random - 0.5) * box.width * 0.48,
          vy: -(0.12 + ((random * 1.91) % 1) * 0.2) * box.height,
          r: 2 + random * 3.5,
          angle: random * Math.PI * 2,
          highlight: index % 4 === 0
        };
      })
    });
    if (!frame) frame = W.requestAnimationFrame(animate);
  }

  function applySettings(values) {
    if (!values) return;
    if (typeof values.sprayEnabled === 'boolean') settings.sprayEnabled = values.sprayEnabled;
    if (Number.isFinite(values.sprayChance)) settings.sprayChance = values.sprayChance;
  }

  // The forest runs in its own frame: read the saved settings, then ask the game page
  function connectSettings() {
    try {
      applySettings(JSON.parse(W.localStorage.getItem('skunk_spray_config')));
    } catch (error) {
      console.warn('Skunk spray mod: saved settings unreadable, using defaults', error);
    }
    W.addEventListener('message', function (event) {
      if (event.source !== W.parent) return;
      const message = event.data;
      if (message && message.mod === 'skunk_spray' && message.type === 'config') applySettings(message.values);
    });
    if (W.parent && W.parent !== W) W.parent.postMessage({ mod: 'skunk_spray', type: 'config_request' }, '*');
  }

  // Press the target (or E) before the ring closes, otherwise the spray hits
  function startQte(onFail) {
    qteOpen = true;
    const target = document.createElement('button');
    target.type = 'button';
    target.textContent = 'DODGE! [E]';
    target.setAttribute('data-noi18n', '');
    target.style.cssText = 'position:fixed;z-index:2147483647;width:128px;height:128px;border-radius:50%;' +
      'border:4px solid #f4ffa0;background:rgba(40,55,12,.92);color:#fff;font:800 17px system-ui,sans-serif;' +
      'cursor:pointer;touch-action:none;transform:translate(-50%,-50%);' +
      'left:' + (25 + Math.random() * 50) + '%;top:' + (30 + Math.random() * 35) + '%';
    const ring = document.createElement('span');
    ring.style.cssText = 'position:absolute;inset:-4px;border:4px solid #c8e644;border-radius:50%;pointer-events:none';
    target.appendChild(ring);
    document.body.appendChild(target);
    const timer = ring.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(1)' }],
      { duration: QTE_MS, fill: 'forwards' });
    let done = false;

    function finish(dodged) {
      if (done) return;
      done = true;
      qteOpen = false;
      timer.cancel();
      W.removeEventListener('keydown', onKey, true);
      if (!dodged) {
        target.remove();
        onFail();
        return;
      }
      ring.remove();
      target.textContent = 'Dodged!';
      target.disabled = true;
      target.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' })
        .onfinish = function () { target.remove(); };
    }
    function onKey(event) {
      if (event.code !== 'KeyE' || event.repeat) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      finish(true);
    }
    target.addEventListener('pointerdown', function (event) {
      event.preventDefault();
      event.stopPropagation();
      finish(true);
    });
    W.addEventListener('keydown', onKey, true);
    timer.onfinish = function () { finish(false); };
  }

  // Droplets on the "camera" and a sickly vapour, gone after a few seconds
  function splashCamera() {
    const old = document.getElementById('skunkSplash');
    if (old) old.remove();
    const still = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layer = document.createElement('div');
    layer.id = 'skunkSplash';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden';

    for (let i = 0; i < 3; i++) {
      const vapour = document.createElement('div');
      vapour.style.cssText = 'position:absolute;inset:-20%;background:' +
        'radial-gradient(ellipse 40% 30% at ' + (20 + i * 30) + '% ' + (75 - i * 20) + '%,rgba(150,180,40,.55),transparent 70%),' +
        'radial-gradient(ellipse at 50% 50%,transparent 30%,rgba(75,95,15,.4) 80%)';
      layer.appendChild(vapour);
      if (!still) {
        vapour.animate([{ transform: 'translate(0,4%) scale(1)' },
          { transform: 'translate(' + (i - 1) * 8 + '%,-6%) scale(1.15)' }],
          { duration: DIRTY_MS, fill: 'forwards' });
      }
    }

    for (let i = 0; i < 26; i++) {
      const drop = document.createElement('div');
      const size = 8 + Math.random() * Math.random() * 70;
      drop.style.cssText = 'position:absolute;width:' + size + 'px;height:' + size * (1 + Math.random() * 0.4) + 'px;' +
        'left:' + Math.random() * 100 + '%;top:' + Math.random() * 90 + '%;' +
        'border-radius:48% 52% 55% 45% / 45% 42% 58% 55%;' +
        'background:radial-gradient(circle at 32% 28%,rgba(255,255,235,.95) 0 8%,rgba(218,240,80,.72) 30%,rgba(130,160,25,.68) 75%,rgba(70,90,10,.5));' +
        'box-shadow:inset 0 -2px 4px rgba(50,65,5,.6),0 2px 5px rgba(0,0,0,.35)';
      layer.appendChild(drop);
      if (!still && size > 30) {
        drop.animate([{ transform: 'none' }, { transform: 'translateY(' + size * 1.3 + 'px) scaleY(1.35)' }],
          { duration: DIRTY_MS, easing: 'ease-in', fill: 'forwards' });
      }
    }

    document.body.appendChild(layer);
    layer.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }],
      { duration: DIRTY_MS, fill: 'forwards' }).onfinish = function () { layer.remove(); };
  }

  function install() {
    connectSettings();
    const audio = W.TrapAudio;
    const fb2 = W.FB2;
    if (!audio || typeof audio.playFart !== 'function' || !fb2 || typeof fb2.emit !== 'function') {
      console.error('Skunk spray mod: forest audio or particle API is unavailable');
      return;
    }
    if (W.__skunkSprayForestInstalled) return;
    W.__skunkSprayForestInstalled = true;
    originalFart = audio.playFart;
    originalEmit = fb2.emit;
    audio.playFart = sprayFart;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', observeFightNarrative, { once: true });
    } else {
      observeFightNarrative();
    }
    fb2.emit = function (el, x, y, opts) {
      if (opts && opts.F && opts.F.k === SPRAY_KEY) {
        const s = fightState();
        const event = s && s.events && s.events[s.events.length - 1];
        if (event && event.key === SPRAY_KEY) event.kind = 'spray';
        if (opts.F) opts.F.dur = Math.max(1.7, +opts.F.dur || 1.7);
        startQte(function () {
          playHiss();
          postStatus();
          showSpray(el, x, y);
          splashCamera();
        });
        return null;
      }
      return originalEmit.apply(this, arguments);
    };
  }

  install();
})();
