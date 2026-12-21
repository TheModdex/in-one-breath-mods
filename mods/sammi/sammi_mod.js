/* =====================================================================================
   SAMMI TONS — fan mod for "In One Breath" v49.87 (single-file build)
   Adds one new heroine: Sammi Tons, 26, full-time streamer and part-time shut-in.

   INSTALL: put this file next to the game's .html, then add ONE line just before </body>:
       <script src="sammi_mod.js"></script>
   (see README for a one-command way to do that on a Mac). Start a NEW game — older saves
   don't know Sammi and may not load her correctly.

   SCHEDULE (Mon=0 ... Sun=6, game clock):
     Mall (Galeria)   12:00–16:00  Mon–Sat
     Pool (Basen)     09:00–11:00  Mon, Wed, Thu
     Cafe (Bistro)    10:00–12:00  Tue, Fri, Sat, Sun
     Bar              19:00–21:00  Fri, Sat
     Otherwise        at home, streaming. Her apartment unlocks at ❤45 (or an invite)
   Her story event + date happen at HER apartment, not in public.

   Everything is in the CONFIG block below (hours, colours, texts) if you want to tweak it.
   ===================================================================================== */
/* Pictures for this mod are in sammi_art.js — load it BEFORE this file (mods.js does that for you). */
(function () {
  'use strict';
  if (window.__sammiMod) return;
  window.__sammiMod = 1;
  const ID = 'sammi';
  const log = (...a) => { try { console.log('[Sammi mod]', ...a); } catch (e) {} };
  const warn = (...a) => { try { console.warn('[Sammi mod]', ...a); } catch (e) {} };

  /* ---------- CONFIG ---------- */
  const SCHEDULE = {
    //        days (Mon=0..Sun=6), from, to, location id
    anchors: [
      [[0, 1, 2, 3, 4, 5], 12, 16, 'galeria'],   // mall, most days
      [[0, 2, 3], 9, 11, 'basen'],                // pool: Mon, Wed, Thu
      [[1, 4, 5, 6], 10, 12, 'bistro'],           // cafe (Bistro "Tost & Co."): Tue, Fri, Sat, Sun
      [[4, 5], 19, 21, 'bar']                     // bar: Fri, Sat night
    ]
  };
  const LOOK = { skin: '#6b4330', hair: '#14100e', eyes: '#4b2f1c', hoodie: '#5b6478', trim: '#e9e9f2', suit: '#ffffff' };

  /* ---------- helpers ---------- */
  const G = (name) => { try { return (0, eval)(name); } catch (e) { return undefined; } };
  const DEFLECT = [
    `Sammi snorts. “Nope. Chat would clip that and I'd never recover.”`,
    `“Hard pass. Wrong kind of stream.” She grins and changes the subject.`,
    `“Nice try. Skipping that cutscene.”`,
    `Sammi shakes her head, laughing. “Not happening. Ask me about my K/D ratio instead.”`,
    `“Absolutely not. That's a locked DLC.”`,
    `“Chat, he's trying things. Be nice. …Also no.”`
  ];
  let di = 0;
  const stub = (v) => {
    if (typeof v === 'string') return DEFLECT[di++ % DEFLECT.length];
    if (Array.isArray(v)) return v.map(stub);
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = stub(v[k]); return o; }
    return v;
  };
  const clone = (v) => JSON.parse(JSON.stringify(v === undefined ? null : v));

  /* =====================================================================================
     1. THE CHARACTER
     ===================================================================================== */
  const SAMMI = {
    name: 'Sammi', full: 'Sammi Tons', age: 26, job: 'streamer',
    skin: LOOK.skin, hair: LOOK.hair, eyes: LOOK.eyes, outfit: LOOK.hoodie, trim: LOOK.trim,
    style: 'long', acc: 'headphones', top: 'hoodie',
    desc: `Full-time streamer, part-time hermit. She does most of her living in a dark room lit by three monitors, and talks to “chat” even when there's no camera. She only leaves the flat in short, carefully planned sorties: the mall, the pool, the cafe, the bar. Quick, funny, a little anxious, and loyal to anyone who actually stays for the whole stream.`,
    likes: { f_chili: 2, f_cebula: 2, czekolada: 2, f_fasolka: 1, koc: 1, shaker: 1, maslo: 1, herbata: 0, wino: 0, kalkulator: -1, pioro: -1 },
    greet: [
      `“Oh, a real person. Chat, we have a visitor. …Chat's not here. Right. Hi.”`,
      `“Hey. Sorry, I was mid-thought. Narrating my own life is a habit. You get used to it.”`,
      `“There you are! Okay, ignore the headphones, I only have one ear on the stream. The other one's yours.”`,
      `Sammi pulls one earcup off and smiles. “Chat, say hi. …Okay, they all said hi. They love you. I mean, I do— they do. Moving on.”`
    ],
    fart: [
      `A tiny one. Sammi doesn't even blink. “Chat, did you hear that? Neither did I.”`,
      `A clear one. Sammi squints at an invisible camera. “That was lag. Network lag.”`,
      `A loud one, right in the quiet. Sammi freezes, then whispers, “Clip that. No, DON'T clip that.”`,
      `A thunderous one. Sammi stares straight ahead, ears burning. “Achievement unlocked: ‘Boss Music’. Please don't look at me.”`
    ],
    react: {
      good: `Sammi gives you a slow-clap with two fingers. “Didn't even flinch. Chat, we're making him a moderator.”`,
      bad: `“Coughing? Rookie numbers. Sit, regain HP.” She slides a bottle of water over.`,
      hold: `“Holding your breath? That's an exploit. …A smart exploit. I'm not mad.”`,
      escape: `You step away. Sammi tilts her head. “Rage-quit? Bold. We'll pretend there was lag.”`
    },
    talks: [
      { q: `Okay, serious question, no streaming voice. What's your comfort game? The one you'd boot up on a bad day.`,
        a: [[`Something cozy. Farming, fishing, no enemies.`, 10, `“Oh, a cozy gamer. Pure soul. Chat, we found one.” She looks genuinely thrilled.`],
            [`I don't really play games.`, -3, `“…Okay. Okay! That's fine. We'll start with the tutorial.” She says it very kindly, but she's already planning your tutorial.`],
            [`Whatever's on sale.`, 4, `“Backlog energy. I respect it. Mine is four hundred games deep.”`]] },
      { q: `Chat keeps asking if I go outside. I told them yes. Technically I'm outside right now. Does that count?`,
        a: [[`Counts. Your quest log says “leave the house,” and you did.`, 10, `“THANK you. Side quest completed. I'm putting that on stream.”`],
            [`Maybe you should go out more.`, -5, `“Wow. Unsolicited advice. Not even a loading screen first.” She says it lightly, but she's shrunk a little in her hoodie.`],
            [`Only if the weather's good.`, 5, `“Weather is just a graphics setting I can't change. Fair.”`]] },
      { q: `I streamed for nine hours yesterday. My legs fell asleep and I didn't notice until I stood up. Is that normal?`,
        a: [[`That's a lot. Did you eat anything?`, 9, `“…A bag of chips. Don't tell chat I said that. They think I'm a fitness streamer.” (She is not a fitness streamer.)`],
            [`Nine hours is impressive.`, 6, `“Right?! Endurance run! Thank you for seeing the vision.”`],
            [`That sounds unhealthy.`, -4, `“Everything fun is a little unhealthy. That's why it's fun.” She pouts, then drinks some water to prove a point.`]] },
      { q: `Hypothetical: you can only keep one. A perfect gaming PC, or one really good friend who stays on voice chat forever.`,
        a: [[`The friend. Obviously.`, 11, `“…” She looks at her hands. “Yeah. Me too. I just wanted to hear someone else say it.”`],
            [`The PC. Sorry.`, -2, `“Honest. Ouch. But honest.” She laughs, but it's a little thin.`],
            [`Can't I get the friend to bring the PC?`, 8, `“Exploit! Min-maxer! I love it!” She points at you like you just solved the puzzle.`]] },
      { q: `Do you think people who watch me actually like me, or do they like the version of me that has a webcam and a headset?`,
        a: [[`The webcam version is just you, with better lighting.`, 11, `“…Okay, that was nice. I'm going to think about that at 3am. Thank you.”`],
            [`Probably a bit of both?`, 5, `“Yeah. That's the honest answer, isn't it.” She nods slowly.`],
            [`Does it matter? You like them back.`, 8, `“Huh. I do. I really do.” She smiles, surprised at herself.`]] },
      { q: `I got a donation last night with the message “touch grass.” I almost cried. Out of laughter. Mostly.`,
        a: [[`Should we go touch some grass, then? The park's nearby.`, 10, `“A… scheduled outing?? With an exit plan?? Chat, I think I have a date. I mean, a *walk*.”`],
            [`That's funny. Did you read it out loud?`, 6, `“Obviously. Whole stream. Now it's a meme.” She beams.`],
            [`They've got a point, honestly.`, -4, `“Et tu?” She presses a hand to her chest, offended. Slightly.`]] },
      { q: `Speedrun question. You've got a ten-second window, one chance, and everyone's watching. Do you go for the clean run or the risky skip?`,
        a: [[`Risky skip. Go big.`, 8, `“HA. You're a menace. I love menaces.”`],
            [`Clean run. Consistency wins.`, 7, `“Respect. That's the mindset of someone who finishes things.” She nods like a coach.`],
            [`Depends who's watching.`, 10, `“…That's the smartest answer anyone's given me. Dang.”`]] },
      { q: `Sometimes I turn the mic off, stare at the ceiling, and don't say anything for an hour. Is that weird?`,
        a: [[`Not weird. Everybody needs downtime.`, 10, `“…Yeah.” She breathes out, relieved. “Okay. Thanks for not making it weird.”`],
            [`You can text me when you do that.`, 11, `“I just might. Careful, I'm a hundred percent going to take you up on that.”`],
            [`That does sound a little lonely.`, 2, `“It can be. It can also be really, really nice. Both. Sorry, that's annoying.” She smiles anyway.`]] }
    ],
    event: {
      t: `At her apartment. The door opens a crack before you even knock. “I texted you ‘EMERGENCY’ for dramatic effect. Real emergency: I'm 400 viewers from my milestone, my co-op partner bailed, and the boss only spawns on a full party. Get in. Hoodie's on the chair.” Three monitors glow in the dark. A second controller sits on the beanbag, waiting.`,
      a: [
        [`Grab the controller and join the party`, 15, `You die eleven times. She doesn't mind once. When the boss finally goes down, Sammi screams so loud the neighbours bang on the wall. “WE DID IT. Chat, he's ranked now!” She high-fives you, then hugs you before she remembers she doesn't hug people. She doesn't let go for a while.`, { energy: -10 }],
        [`Say you don't really play games`, -4, `“Oh. That's… okay.” She shrugs too casually and picks up the second controller herself. “I'll find someone in chat.” The room feels a little quieter.`]
      ]
    },
    date: `Date night at her apartment. For the first time ever she shuts the stream down: a hand-written sign on the monitor says “OFF AIR”. Blanket fort on the floor, delivery pizza, a split-screen racing game, and a rule: no phones, no chat. She loses on purpose twice, thinks you didn't notice, and laughs like she forgot someone could hear her.`,
    ending: `Sammi announces it the way only a streamer would, to one person, with the stream off. “Hey. Single-player's fine, but I like the co-op campaign better.” A year later the second desk is yours, the setup has a second chair, and the channel's banner reads “Sammi & friend”. She still talks to chat every day. But now, when she turns the camera off, she talks to you.`,
    fetish: true
  };

  /* ---------- per-character data tables the game keys by girl id ---------- */
  const FILL = {
    TEND: { gas: [0.9, 0.9], smell: [0.8, 0.9] },
    MEALS: [
      ['energy drink and a family bag of chips', 0.6, 0.3],
      ['delivery curry', 1, 1],
      ['loaded nachos with beans', 1, 0.9],
      ['instant noodles at 4am', 0.4, 0.5]
    ],
    HOURS: [9, 24],
    PITCH: 1.05,
    SRATE: 1.05,
    FBADJ: { s: 1, y: '0px' },
    FACEPOS: ['47%', '50%', 1.3],   // aims the dialogue close-up at her face in p_sammi
    LIBBASE: 25,
    HYGB: 66,
    SIDEC: ['#5b6478', '#2b2f3f', '#9fb4ff'],
    FOODLIKE: { f_chili: 2, f_cebula: 2, f_fasolka: 1, f_bigos: 1, f_shake: 1, f_brokuly: -1, f_mieta: -1 },
    GPREF: { praca: 0, jedzenie: 3, sport: -2, ksiazki: 1, zart: 5 },
    GCOMP: `“Aw. Chat, did you see that? He said something nice. Screenshot it.”`,
    GJEAL: `“Oh, you've been busy. Cool, cool. I'll just… be in the background. Like an NPC.” Sammi smiles, but the volume of her voice dropped.`,
    GFR: `Sammi: “Wasn't me. Probably the vents. Or the ghost. Moving on.”`,
    HOMEN: `Sammi's apartment`,
    HOMED: `Blackout curtains, a triple-monitor desk, a ring light, a keyboard that glows in four colours, a shelf of figurines, and a beanbag that has seen things.`,
    V40_WORK: 'h_sammi',
    TNH: { shoe: 'sneakers', shoeL: 'sneakers', couch: 'the gaming beanbag', bath: 'The bathroom smells of coconut shampoo. A rubber duck wearing tiny headphones sits on the shelf.', laundry: 'hoodies and energy-drink-stained socks' },
    /* DIET entries must be food ids from the game's FT table (energetyk = energy drink, etc.) */
    DIET: { base: [-0.8, -1.0], desc: 'energy drinks, snacks, delivery curry and nachos',
      b: [['energetyk', 3], ['slodycze', 1], ['kawa_ciastko', 1]],
      l: [['nachosy', 2], ['curry', 2], ['przekaski', 2], ['burrito', 1]],
      d: [['curry', 2], ['nachosy', 2], ['burrito', 1], ['kebab', 1], ['przekaski', 1]],
      wk: {}, wkd: 'whatever the delivery app has' },
    CYCHINT: {
      men: [`“Today I'm in low-power mode. Cozy stream, no boss fights.”`, `“My stomach is in raid mode. Chat is on its own today.”`],
      pms: [`“I'm in my ‘everything is an NPC and they're all annoying’ era. Don't take it personally.”`, `“Snacks. Just snacks. Don't ask.”`],
      ovu: [`“I feel like I could clear a whole raid solo today. Don't test me.”`],
      fol: [`“Full battery today! Streamed three hours and I'm still going!”`]
    },
    HYGL: {
      low: [`Sammi smells like energy drinks, fried food and three days of living in the same hoodie. “Don't. I know. The stream was running.”`],
      fresh: [`Sammi smells of coconut shampoo and fresh laundry. “Chat made me shower. Don't tell them it worked.”`]
    },
    SHOWER: [`“A shower? Fine. I'll be back in ten. Do NOT touch my chair.”`, `Sammi comes back with wet hair and a towel on her shoulders. “Level reset complete. Feeling like a new character.”`],
    OUTV: {
      yes: `“Outfit swap? Sure, I have, like, three. Give me a minute.”`,
      no: `“Not here. I'm already at my max social stamina.”`,
      work: `“My outfit is the hoodie. The hoodie is the outfit.”`
    },
    VISIT: {
      food: 'tost', act: 'gra',
      ask: `“Your place? In person? …With real air? Let me check my schedule. It says ‘free’. Wow. Okay.”`,
      yes: `“Fine, but I'm bringing my headphones and a snack for the walk. I'll be there in twenty.”`,
      no: `“I'm mid-stream and the chat will eat me alive. Rain check?”`,
      noGas: `“Not today. My stomach has been in its own boss fight since lunch and I'm not doing that in public.”`,
      arrive: `Sammi steps inside and scans the room like a new level. “Okay. Exits: one. Wi-Fi: unknown. Vibe: …acceptable.”`,
      stink: `Sammi sniffs. “Chat's asking: did you… cook something in here? Was it a crime?”`,
      stinkBad: `Sammi pinches her nose and backs toward the door. “This is a hazard zone. Open a window. I'll wait outside.”`,
      favFood: `“Peanut-butter-banana toast? You remembered?” She holds the plate like it's rare loot.`,
      okFood: `“Thanks. This counts as dinner. Don't tell chat.”`,
      favAct: `You play a couch co-op game. Sammi coaches you through the whole thing, shouting “LEFT. LEFT. YOUR OTHER LEFT.” You lose spectacularly. She laughs until she coughs.`,
      okAct: `It's fun. Sammi narrates everything under her breath, “and the player makes a questionable choice…”, and doesn't notice she's smiling the whole time.`,
      leave: `“Okay, that was a good session. Eight out of ten. Would visit again.” She pauses at the door. “…Text me when you get home. Not because I'm worried. Because of lag. Because I'll want to know.”`
    },
    EXV: {
      style: 'playful',
      accept: `“Okay, your place. Heads up: I had chili fries before this. Consider it a content warning.”`,
      lines: [
        `Sammi coughs very deliberately. “That was the radiator.”`,
        `“Okay, okay, that one was me. Chat, don't clip it.”`,
        `She buries her face in her hoodie, shoulders shaking. “Don't. Look. At. Me.”`,
        `“Gamer fuel has side effects. I should put that in my panel.”`,
        `Sammi fans the air with a game case. “Ventilation DLC, now available.”`,
        `“Okay, that goes in the blooper reel.”`
      ],
      end: `“That was… honestly one of my best sessions. Your place is survivable.” She grins, hoodie up, and heads for the door.`
    },
    SURP: {
      knock: `A text arrives first: “I'm outside your door. Don't make it weird. I made a decision. A big one. Open up.”`,
      ext: `“Open the door. Open the door. Open the door. I don't have time for the cutscene, I have an emergency.” She's shifting from foot to foot.`,
      notice: `“I can hear you in there. The floor creaks. I am a professional listener.”`,
      away: `A note on your door: “Came out. Brave. You weren't here. Typical. —S.” A drawing of a tiny controller follows.`,
      bad: `“Oh. Okay. Bad timing.” She tries to say it casually. “I'll just… log off for now.”`,
      hidden: `Silence. A pause. Then a single text: “...I heard the floor creak.”`
    },
    FAINTG: { d: 2, e: 10, t: `Sammi leans over you holding a can of energy drink. “Respawn! Come on, respawn! Wow, you went down like a loading bar.” She presses the can into your hand.` },
    NIGHT: {
      yes: `“A sleepover? In person? Chat, he's inviting me to sleep outside the safe zone. …Fine. I'm bringing my own pillow.”`,
      no: `“Not tonight. I have a 6am stream and my setup is my bed.”`,
      low: `Sammi curls up under a blanket with her phone, scrolling through clips with the brightness on one.`,
      mid: `Sammi lies on her back, holding her phone above her face, narrating a game you can't see. “…and then the boss turns around.”`,
      midYes: `“Fine, you can stay on the couch. But the Wi-Fi is mine.”`,
      high: `Sammi falls asleep mid-sentence with a half-finished game on screen, controller on her chest.`,
      playOk: `“Co-op until we pass out. Deal.”`,
      cuddle: `She grumbles and shifts toward you in her sleep, like a cat seeking a warm spot.`,
      refuse: `“No. Sleeping is a solo run.”`,
      refuseSoft: `“Not tonight, but I'll think about it. That's a maybe in speedrun terms.”`,
      after: `“Good session. Eleven out of ten, would sleep near again.”`,
      fade: `Sammi's voice trails off. The monitor light dims.`,
      sleepNow: `“Okay, I'm done. Lights out. Don't let chat in.”`,
      cuddleSleep: `Sammi sleeps with her face in the pillow, a hand still resting on the controller.`,
      couch: `You take the couch. She tosses you a hoodie as a blanket. “Don't thank me.”`,
      sleepFart: `Sammi lets out a small, sleepy sound and mumbles, “…ghost in the vents…”`,
      sit: `“Nope. Sleeping.”`, slide: `“Nope. Sleeping.”`, stop: `“Okay, okay. Lights out.”`,
      playLines: [`“…one more match.”`, `“Don't ruin my streak.”`],
      sleepLines: [`“…save point…”`, `“…no, chat, I'm not live…”`],
      mornLow: `Sammi wakes up before you, already on the keyboard with one headphone cup on. “Morning. I'm live in five. Be quiet or be famous.”`,
      mornHigh: `Sammi is still half-asleep, dragging a blanket behind her. “Hey. Coffee first, stream second, feelings third.”`
    },
    V30: { flirt: [`"Chat says I should tell you you look good today. Chat is right. Chat is always right." Sammi hides behind her hoodie sleeve.`, `Sammi bumps her shoulder into yours and leaves it there. "Lag. My body has lag. Ignore it."`, `"Okay, hypothetically, if I liked someone, how would I say it without dying." She is looking right at you.`], ffProp: `Sammi glances back over her shoulder, red to the ears. "I've got… a drop. A rare drop. For you only. Want it closer?"`, bedProp: `Sammi flops face-down on her bed in her hoodie. "Okay, tiny. My back is wrecked from the gaming chair. Massage. Please. I'll owe you."`, bedAsk: `You ask Sammi if she'd lie on her stomach so you could… walk around a bit.`, bedYes: `"A tiny massage? That's the most wholesome content ever." Sammi lies face-down on the bed. "Not streaming this. Okay, maybe just for me."`, bedNo: `"Not tonight. I'm too wired. Watch me speedrun something instead?"`, bedEnd: `Sammi stretches and yawns. "Ten out of ten. Five stars. Subscribed."`, z: { sheet: `The sheet is warm and smells of energy drinks, laundry and Sammi. She stretches out next to you like a sleepy mountain range.`, back: `Sammi's back is a warm plain, knotted from the gaming chair. "Higher… oh, right there."`, butt: `"HEY! That's not on the route!" Sammi laughs into the pillow and the ground shakes.`, thighs: `Two soft hills. "Careful on the curves, little guy."`, calves: `"Ooh, calves. Yes. I never walk anywhere."`, feet: `Sammi's feet, after a whole day in fuzzy socks. "I did warn you."` }, tickle: `"HAHA no! Not there! I'll rage quit!" Sammi kicks with laughter.`, shift: `Sammi mumbles and starts rolling onto her side. "Arm's asleep…"`, wiggle: `Sammi wiggles her hips on purpose. "Boss fight!"`, fadeAsk: `Sammi peeks back at you, shy. "Hey… go back to full size? And stay?"`, fade: `Sammi turns off the monitors one by one. "Stream's over." The rest of the night is just yours.`, 
      arrive: `“Come in, come in, mind the cables. Don't touch the desk. Don't look at the desk. Okay, you can look at the desk.”`,
      arriveHot: `Sammi spins her gaming chair around and flashes you a lopsided grin. “Chat, he's here. Everyone act natural. …You're all just text, you can't.”`,
      stayYes: `“Stay? Like… overnight? Okay, you get the beanbag. Don't judge it.”`,
      stayNo: `“Not tonight. I've got an early stream and I'm weird about my sleep schedule. Soon.”`,
      morning: `You wake up at Sammi's. She's already at the desk, one headphone cup on. “Morning. Coffee's on the counter. I'm live in five, be quiet or be famous.”`,
      invite: `“Come over tonight! I'll stream something chill and you can lurk on the couch.”`,
      decline: `“Aw. Okay. I'll narrate it to chat anyway.”`
    }
  };

  /* =====================================================================================
     2. INSTALL INTO THE GAME
     ===================================================================================== */
  try {
    const GIRLS = G('GIRLS'), GIDS = G('GIDS');
    if (!GIRLS || !GIDS) throw new Error('game tables not found — is the script placed right before </body>?');
    GIRLS[ID] = SAMMI;
    if (GIDS.indexOf(ID) < 0) GIDS.push(ID);

    /* hand-written tables */
    for (const name in FILL) {
      const T = G(name);
      if (!T) { warn('missing table', name); continue; }
      T[ID] = clone(FILL[name]);
    }

    /* schedule: fixed anchors only; the rest of the time she is home streaming.
       `free` is NOT used for wandering (the whereAt wrapper below ignores it); the game's
       "Ask her to stay" menu only reads it as the list of places she is willing to meet you. */
    const SCHED = G('SCHED');
    if (SCHED) SCHED[ID] = { work: ['galeria', 0, 0, []], anch: SCHEDULE.anchors.map(a => [a[0].slice(), a[1], a[2], a[3]]), free: [['galeria', 3], ['bistro', 2], ['park', 1], ['silownia', 1]] };
    const anchorLoc = (d, m) => {
      const wd = wday(d), h = m / 60;
      for (const [ds, a, b, loc] of SCHEDULE.anchors) if (ds.includes(wd) && h >= a && h < b) return loc;
      return null;
    };
    if (typeof whereAt === 'function') {
      const _w = whereAt;
      whereAt = function (g, d, m) {
        const r = _w.apply(this, arguments);
        if (g !== ID) return r;
        if (r === 'h_' + ID) return r;                       // you are visiting her flat
        const a = anchorLoc(d, m);
        if (a) return r === a ? a : r;                        // scheduled outing (other layers may null it, e.g. rain)
        const st = S && S.stay53 && S.stay53[ID];             // "Ask her to stay" is allowed to move her
        return (st && r === st.loc) ? r : null;               // otherwise: at home, streaming
      };
    }
    if (typeof homeFree === 'function') {
      const _hf = homeFree;
      homeFree = function (g) { return g === ID ? whereAt(ID, S.day, S.min) == null : _hf.apply(this, arguments); };
    }

    /* talk topics used by the second dialogue layer (V40T): only the harmless contexts */
    const V40T = G('V40T');
    if (V40T) V40T[ID] = {
      work: { q: `Welcome to Stream HQ. Rule one: no touching the desk. Rule two: yes, you can sit. Are you here to watch, or to be on camera?`,
        a: [[`Watch. From the beanbag. Quietly.`, 9, `“Perfect. Silent mod. Chat, he's on the team.”`], [`On camera? Absolutely not.`, 4, `“Fair. The camera adds ten pounds and takes away ten brain cells.”`], [`Can I try the headset?`, 8, `“…Okay. Be gentle. She's got feelings.” (She means the headset.)`]] },
      morn: { q: `It's way too early. I slept three hours. I'm running on energy drink and vibes. Do you want some vibes?`,
        a: [[`Always. Pour me a cup.`, 9, `“Vibes are non-refundable.”`], [`Maybe some actual breakfast?`, 6, `“…Okay, breakfast. Fine. Boss's orders.”`], [`You should sleep more.`, -3, `“Sleep is a buff I can't afford this season.”`]] },
      eve: { q: `It's the golden hour. Everyone's online. Do you want to watch a stream with me, or do something that isn't a screen?`,
        a: [[`Something that isn't a screen. A walk?`, 10, `“A walk?? Outside?? At sunset?? I'll need my sunglasses and a pep talk.”`], [`Watch together. Same couch.`, 8, `“Co-watch! Our first. I'll make popcorn.”`], [`Honestly, whatever you'd like.`, 4, `“…Okay, that's sweet, but pick something. I'm bad at deciding.”`]] },
      love: { q: `Okay. Weird thing. When I stream, I'm Sammi-with-a-capital-S. Cheerful, loud, funny. With you I'm… a little quieter. Is that okay?`,
        a: [[`I like the quiet one too.`, 12, `Her eyes go bright. “…Oh. Okay. That might be the nicest thing anyone's said to me in a while.”`], [`Sure. Either version works.`, 7, `“Good. Cool. That's… good.” She smiles into her sleeve.`], [`Honestly, I prefer the loud one.`, -3, `“Ah. Right. Good to know. Loud mode it is.” It doesn't sound very loud.`]] },
      night: { q: `So. Last night. I streamed, you slept, I'm pretty sure chat knows. How was the beanbag?`,
        a: [[`Honestly? Comfy.`, 9, `“Liar. It's lumpy. But thanks.”`], [`Let's not tell chat.`, 8, `“Secret save file. Understood.”`], [`I'd stay on the couch next time.`, 3, `“Couch. Noted. Beanbag Retirement Plan activated.”`]] }
    };

    /* longer fart-reaction tiers (used when she's gassy near you); keep it comedic */
    const V433F = G('V433F');
    if (V433F) V433F[ID] = {
      low: [`Sammi glances at her monitor. “That wasn't me. That was the PC fan.”`, `“Chat is typing ‘pffft’ right now. Ignore them.”`, `A loud one. Sammi smiles, stone-faced. “Cat. Imaginary cat. Don't ask.”`],
      mid: [`Sammi watches you stay put. “…Huh. You're not leaving? Respect.”`, `“Didn't even flinch? Chat, he's a tank.”`, `Sammi blushes and mutters, “Okay, that's a lot of trust you're showing me.”`],
      high: [`Sammi leans in, voice low. “Can I admit something? I like that you stay. That's rare.”`, `“That one was for you,” she whispers, grinning. “I'm making it a bit.”`]
    };
    const V43_FEEL = G('V43_FEEL');
    if (V43_FEEL) V43_FEEL[ID] = [
      [`“Feeling great! Digestive system: stable. Server status: green.”`, `She stretches and cracks her knuckles.`],
      [`“I might have had the nachos AND the chili fries. Stats are looking questionable.”`, `She pats her stomach, wary.`],
      [`“Okay, my gut has opened a second front. Keep your distance, tank.”`, `She hugs her stomach and stays very still.`]
    ];
    const ZK40_HER = G('ZK40_HER'); if (ZK40_HER) ZK40_HER[ID] = { st: ['bean', 'bloat', 'bean'], bh: 'settler' };
    /* ---------- FACE-SIT GAMES: Living Chair job + private sits ---------- */
    // what she says as she sits down in the Living Chair ("Sammi stands over you and slowly lowers herself… <line>")
    const ZK_HER = G('ZK_HER'); if (ZK_HER) ZK_HER[ID] = [
      `“Ten minutes. Then back to the stream.”`,
      `“Is this the comfy chair everyone keeps clipping? Let's see.”`,
      `“Hold still. I'm testing the hitbox.”`
    ];
    // the face-sit dialogue module (DLG52): keys it doesn't find fall back to her normal lines
    const SIT_FART = [`“Oops. Server hiccup. Ignore the ping.”`, `“That one's a crit. Sorry. Kind of.”`, `“Patch notes: last night's curry is still in the meta.”`];
    try {
      if (window.DLG52 && DLG52.L) {
        DLG52.L[ID] = {
          zkOpen: [`“Chat thinks I never leave the house. Joke's on them, I'm sitting on a guy at the mall.”`, `“Ten minutes. I'm timing it like a speedrun.”`, `“Okay, chair. Don't lag on me.”`],
          zkFart: SIT_FART,
          zkUp: [`“GG, chair. Five stars, would sit again.”`, `“Thanks, little seat. Leaving you a good review.”`],
          wrigHit: [`She shifts with a laugh. “Fine, fine. Air-gap patch deployed.”`, `“Okay, okay, you found the exploit. Breathe.”`, `Sammi lifts a little. “Respawn window. Use it.”`],
          wrigMiss: [`“Squirming won't help. I'm comfy. Chat says stay.”`, `“Nice try. Input not registered.”`, `“You're wiggling like a lag spike. Denied.”`],
          deepOff: [`“Go on, stock up. Round two loads in a sec.”`, `“Fill the bar. You're gonna need it.”`],
          deepOn: [`“Sneaking breaths mid-fight? Bold strat.”`, `“I felt that. Cheeky. I'll allow it.”`],
          tap: [`You tap out. Sammi is up instantly. “Okay! Okay. Pause menu. You good?”`, `You tap out. Sammi hops off. “Rage-quit accepted. No shame, seriously.”`, `You tap out and Sammi is off at once, headphones askew. “Gotcha. Water? I've got an energy drink, that's basically water.”`],
          blackout: [`Everything fades. When you come to, Sammi is fanning you with a game case. “Hey. Hey! Don't you dare disconnect on me.”`, `The world goes dark. You wake to Sammi kneeling next to you, quietly panicking. “Chat, he's back. HE'S BACK. Okay. We're done for today.”`],
          survive: [`“Not bad. You lasted longer than my last co-op partner.”`, `“Survived! Achievement unlocked. I'm weirdly proud of you.”`, `“Clean run, zero deaths. Chat would be impressed. I'm impressed.”`],
          open: {
            home: [`“Your apartment, my lobby. Lie down, chair.”`],
            her: [`“Welcome to the stream room. Lie down on the rug. Don't touch the cables.”`],
            gym: [`“Gym day? Cardio for you, I guess. On the mat.”`],
            night: [`“Late-night stream energy. I'll go slow. Say ‘GG’ and I stop.”`],
            tiny: [`“Aw, you're like a pocket-sized NPC. Stay in your spawn.”`]
          },
          psFart: { 0: [`“Tiny one. Barely a ping.”`], 1: [`“Okay, that's the nachos talking.”`], 2: [`“Oh no. That one's been charging since last night's stream. Ultimate ready.”`] }
        };
        // the Living Chair passes an empty default for girls it doesn't know; give it hers instead
        const _zf = DLG52.zkFart;
        DLG52.zkFart = function (g, old) { if (g === ID && old == null) old = SIT_FART[Math.floor(Math.random() * SIT_FART.length)]; return _zf.call(this, g, old); };
      }
    } catch (e) { warn('DLG52', e && e.message); }

    /* banter about the other girls (functions: o = other girl's name) */
    const GBANT = G('GBANT');
    if (GBANT) GBANT[ID] = [
      (o) => `Sammi: “${o}? Cool. Does she game? Asking for chat.”`,
      (o) => `Sammi: “${o}'s nice. Tell her I said hi. Actually, don't, I'll get nervous.”`
    ];

    /* everything the game keys by girl that I did NOT write by hand: fill with safe structure
       copied from an existing girl, with every sentence replaced by an in-character "nope".
       (These tables are the intimate / fetish scene texts — I keep Sammi out of them on purpose.) */
    const AIML = G('AIML');   // she turns her back and aims one at you (needs her back-view art)
    if (AIML) AIML[ID] = [
      `“Chat voted. This one's for you.”`,
      `“Don't move. This is a speedrun strat.”`,
      `“You're standing in the splash zone. That's a skill issue.”`,
      `“Area-of-effect attack incoming. Should've dodged.”`
    ];
    /* RF51: when she'd fart near you, she may turn and aim instead (libido threshold + chance).
       Sammi: rare on her own (like Kyoko/Yuki), but the "feel free" request skips the libido check. */
    const RF51o = G('RF51');
    if (RF51o && RF51o.TH && RF51o.CH && RF51o.TURN && RF51o.L) {
      const R = RF51o;
      R.TH[ID] = 75; R.CH[ID] = 0.25;
      R.TURN[ID] = 'turns around, grinning like she just found an exploit, and takes aim.';
      R.L[ID] = {
        work: [`“Chat, quick, mute me. …Okay, unmute. He's fine. Probably.”`, `“Today's sponsor: last night's curry.”`],
        hers: [`“My stream room, my air. Don't touch the fan.”`, `“You came over. You knew the risks. They're in my panel.”`],
        yours: [`“Nice place. Let me drop a spawn point.”`, `“Your couch, my emote. Fair trade.”`],
        out: [`“IRL stream, live reaction. Hold still for the clip.”`, `“Don't flinch. Chat can smell fear. Allegedly.”`],
        tiny: [`“Aw, you're like a little NPC. Stay in your spawn.”`, `“Pocket-sized mod. Hold your breath, little guy.”`],
        big: [`“Nachos, curry and an energy drink. Welcome to the final boss phase.”`]
      };
    }
    const AUTO = 'ZBL MKT TNR V27 DOM35 KD_TXT SL_TXT BDZ LIBGL'.split(' ');
    for (const name of AUTO) {
      const T = G(name); if (!T || T[ID] !== undefined) continue;
      const donor = T.lavender !== undefined ? T.lavender : T.kaja;
      T[ID] = name === 'BDZ' ? clone(donor) : stub(clone(donor));
    }
    /* anything else keyed by girl that still lacks her: stub from a donor so nothing can crash */
    'TEND MEALS HOURS VISIT PITCH SRATE FBADJ FACEPOS EXV SURP FAINTG DIET FOODLIKE LIBBASE NIGHT CYCHINT HYGB HYGL SHOWER SCHED GPREF GCOMP GJEAL GBANT GFR V30 HOMEN HOMED TNH OUTV SIDEC V40T V40_WORK ZK40_HER V43_FEEL V433F ZK_HER'.split(' ').forEach(name => {
      const T = G(name); if (!T || T[ID] !== undefined) return;
      const donor = T.lavender !== undefined ? T.lavender : T.kaja; if (donor === undefined) return;
      warn('auto-filling', name); T[ID] = stub(clone(donor));
    });

    /* "Ask her to stay" keeps its per-girl lines in a module-private table that the module exposes as STAY53.L */
    try {
      if (window.STAY53 && STAY53.L) STAY53.L[ID] = {
        ok: `“Sure, I'll hang around. Chat can survive an hour without me. Probably. Don't make it longer.”`,
        home: `“Your place? Okay. I'm bringing my laptop, my own pillow, and a very long list of questions about your Wi-Fi.”`
      };
    } catch (e) { warn('STAY53', e && e.message); }

    /* her apartment (the game builds these at load from GIDS; Sammi arrived late) */
    const LOCS = G('LOCS');
    if (LOCS) LOCS['h_' + ID] = { n: FILL.HOMEN, i: '🏡', img: 'mk_loc_h_' + ID, home: ID, g: ID,
      bg: 'radial-gradient(circle at 20% 30%,rgba(120,160,255,.35),transparent 22%),radial-gradient(circle at 78% 26%,rgba(255,120,200,.3),transparent 20%),linear-gradient(180deg,#1b1630 0%,#2a2347 66%,#3b2f5c 66%,#2a2246 100%)',
      d: FILL.HOMED + ' (needs ❤ 45 or an invite; she has to be home)' };

    /* ---------- 3. BEHAVIOUR PATCHES ---------- */

    /* a0) REAL ART (embedded at the bottom of this file as data URLs).
           Outfit slots the game understands: fb_sammi (default) / fb_sammi_casual / _swim / _gym.
           p_sammi = head thumbnail: map + "who's here" chips, doorbell card, dialogue close-up.
           A missing outfit falls back to the default (casual) picture. */
    try {
      const IMG = G('IMG'), A = SAMMI_ART();
      if (IMG && A.casual) {
        IMG['fb_' + ID] = A.casual;
        IMG['fb_' + ID + '_casual'] = A.casual;
        if (A.swim) IMG['fb_' + ID + '_swim'] = A.swim;
        if (A.gym) IMG['fb_' + ID + '_gym'] = A.gym;
        if (A.thumb) IMG['p_' + ID] = A.thumb;
        if (A.room) IMG['mk_loc_h_' + ID] = A.room;   // her apartment background (landscape, shown with cover scaling)
        // back views (bk_): she turns around in scenes, Living Chair approach/exit, tiny mode
        if (A.backCasual) { IMG['bk_' + ID] = A.backCasual; IMG['bk_' + ID + '_casual'] = A.backCasual; }
        if (A.backSwim) IMG['bk_' + ID + '_swim'] = A.backSwim;
        if (A.backGym) IMG['bk_' + ID + '_gym'] = A.backGym;
        // face-sit frames (zk_): 16:9, stretched over the Living Chair scene. GUST = where the plume starts (x, y as 0..1)
        const GUST = G('GUST');
        // standing pictures (fb_): where the haze starts when she farts in a scene, as [x, y] of the picture (0..1).
        // Without an entry the game falls back to the middle of the picture, which is her stomach/back.
        if (GUST) {
          const FBG = { '': [0.5, 0.74], _casual: [0.5, 0.74], _swim: [0.5, 0.75], _gym: [0.51, 0.74] };
          for (const s in FBG) GUST['fb_' + ID + s] = FBG[s];
          // turned-around pictures (bk_): same idea, measured on her back views
          const BKG = { '': [0.585, 0.75], _casual: [0.585, 0.75], _swim: [0.61, 0.78], _gym: [0.59, 0.75] };
          for (const s in BKG) GUST['bk_' + ID + s] = BKG[s];
          // Her pictures are a little wider than the game's own (936x1680 vs 1:2), so the game shows them
          // "contain"-fitted with empty space below. The game's own math assumes the picture fills its box,
          // which put the haze too low. For her pictures, work out where the picture really is on screen.
          const _gp = G('gustPt');
          if (typeof _gp === 'function') {
            const tok = (v, free) => { v = String(v || '50%'); return v.endsWith('%') ? free * parseFloat(v) / 100 : (parseFloat(v) || 0); };
            window.__sammiGustPt = function (el, key, fit, pos) {
              try {
                const o = GUST[key];
                if (fit === 'fill' && o && el && el.naturalWidth && /^(fb|bk)_sammi/.test(key)) {
                  const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
                  if (r.width && cs.objectFit === 'contain') {
                    const nw = el.naturalWidth, nh = el.naturalHeight, k = Math.min(r.width / nw, r.height / nh), w = nw * k, h = nh * k;
                    const P = (cs.objectPosition || '50% 50%').split(' ');
                    const x0 = r.left + tok(P[0], r.width - w), y0 = r.top + tok(P[1], r.height - h);
                    return { x: x0 + o[0] * w, y: y0 + o[1] * h, s: h / 600, key };
                  }
                }
              } catch (e) {}
              return _gp.apply(this, arguments);
            };
            (0, eval)('gustPt=window.__sammiGustPt');
          }
        }
        if (A.sitPants && GUST) {
          for (const k of ['zk_' + ID, 'zk_' + ID + '_casual', 'zk_' + ID + '_gym']) { IMG[k] = A.sitPants; GUST[k] = [0.5, 0.44]; }
        }
        if (A.sitSwim && GUST) { IMG['zk_' + ID + '_swim'] = A.sitSwim; GUST['zk_' + ID + '_swim'] = [0.5, 0.78]; }
        // at home: tank top + sleep shorts (front, back, sitting). She wears them in her own apartment.
        if (A.homeFront) { IMG['fb_' + ID + '_home'] = A.homeFront; if (GUST) GUST['fb_' + ID + '_home'] = [0.52, 0.76]; }
        if (A.homeBack) { IMG['bk_' + ID + '_home'] = A.homeBack; if (GUST) GUST['bk_' + ID + '_home'] = [0.51, 0.8]; }
        if (A.homeSit) { IMG['zk_' + ID + '_home'] = A.homeSit; if (GUST) GUST['zk_' + ID + '_home'] = [0.507, 0.42]; }
        // Living Chair walk-up / walk-away: the game zooms her back-view picture (bk_) onto the sit frame.
        // It needs an anchor per picture: [x, y of the plume point, butt width] (0..1 of the picture),
        // and the butt width of each sit frame (zkw). Without these the walk-up is skipped.
        try {
          const ZDM = (window.__v43zd && __v43zd.ZDM) || G('ZDM');
          if (ZDM) {
            ZDM.bk = ZDM.bk || {}; ZDM.zkw = ZDM.zkw || {};
            const cas = [0.58, 0.81, 0.80];
            ZDM.bk['bk_' + ID] = cas; ZDM.bk['bk_' + ID + '_casual'] = cas;
            ZDM.bk['bk_' + ID + '_swim'] = [0.615, 0.84, 0.76];
            ZDM.bk['bk_' + ID + '_gym'] = [0.59, 0.81, 0.69];
            for (const k of ['zk_' + ID, 'zk_' + ID + '_casual', 'zk_' + ID + '_gym']) ZDM.zkw[k] = [0.6, 0.6, 0.6, 0.6, 0.6];
            ZDM.bk['bk_' + ID + '_home'] = [0.51, 0.82, 0.75]; ZDM.zkw['zk_' + ID + '_home'] = [0.64, 0.64, 0.64, 0.64, 0.64];
            ZDM.zkw['zk_' + ID + '_swim'] = [0.84, 0.84, 0.84, 0.84, 0.84];
          }
        } catch (e) { warn('walk-up anchors', e && e.message); }
      } else if (!IMG) warn('IMG table not found, using the drawn portrait');
    } catch (e) { warn('art', e && e.message); }

    /* a0b) her home outfit: in her own apartment (and when she stays the night) she's in her tank top and sleep shorts */
    try {
      const IMG2 = G('IMG'), _of = G('outfitOf');
      if (typeof _of === 'function') {
        window.__sammiOutfitOf = function (g) {
          try { if (g === ID && typeof S !== 'undefined' && S && IMG2['fb_' + ID + '_home'] && !(S.outfit && S.outfit[ID])) { if (S.loc === 'h_' + ID || S.night === ID) return 'home'; } } catch (e) {}
          return _of.apply(this, arguments);
        };
        (0, eval)('outfitOf=window.__sammiOutfitOf');
      }
      // the outfit button's label: "Pajamas" (another mod may have named the home outfit something else)
      const _ra = G('renderActions');
      if (typeof _ra === 'function') {
        window.__sammiRA = function () {
          const r = _ra.apply(this, arguments);
          try { if (S && S.loc === 'h_' + ID) { const fix = () => { const box = document.getElementById('actions'); if (!box) return; const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/\(\s*\)|silk robe|szlafrok/i.test(n.textContent) && /Outfit|Strój/.test(n.textContent)) n.textContent = n.textContent.replace(/\(\s*\)|\((👘\s*)?silk robe[^)]*\)|\(szlafrok[^)]*\)/i, '(🎧 Pajamas)'); }; fix(); setTimeout(fix, 40); setTimeout(fix, 250); } } catch (e) {}
          return r;
        };
        (0, eval)('renderActions=window.__sammiRA');
      }
    } catch (e) { warn('home outfit', e && e.message); }

    /* a1) LIVE TUNER — fade, size and height of her picture, per outfit.
           Press Option+Shift+S in game (or type sammiTune() in the console) to open sliders.
           Changes apply instantly and are remembered in this browser.
           Why: the game fades the bottom 12% of a 1:2 frame; her art is a bit wider than 1:2,
           so it ends ~90% down the frame and the built-in fade barely touches it. */
    (function () {
      const KEY = 'sammiTune1';
      // fadeStart/fadeEnd are % of the picture frame height; her art's bottom edge sits at ~89.7%
      const DEF = { all: { fadeStart: 70, fadeEnd: 89.5, scale: 1, y: 0 }, casual: {}, swim: {}, gym: {}, home: {} };
      let T;
      const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.all) return v; } catch (e) {} return JSON.parse(JSON.stringify(DEF)); };
      const save = () => { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch (e) {} };
      const val = (o, k) => (T[o] && T[o][k] != null ? T[o][k] : T.all[k]);
      const FK = { casual: ['fb_' + ID, 'fb_' + ID + '_casual', 'bk_' + ID, 'bk_' + ID + '_casual'], swim: ['fb_' + ID + '_swim', 'bk_' + ID + '_swim'], gym: ['fb_' + ID + '_gym', 'bk_' + ID + '_gym'], home: ['fb_' + ID + '_home', 'bk_' + ID + '_home'] };
      function apply() {
        let css = '';
        for (const o in FK) {
          const a = val(o, 'fadeStart'), b = Math.max(a + 0.5, val(o, 'fadeEnd')), s = val(o, 'scale'), y = val(o, 'y');
          const sel = FK[o].map(k => `.pchar.fbc[data-fk="${k}"] .pimgs.fb img`).join(',');
          const m = `linear-gradient(180deg,#000 0,#000 ${a}%,transparent ${b}%)`;
          css += `${sel}{-webkit-mask-image:${m}!important;mask-image:${m}!important;--fbs:${s}!important;--fby:${y}px!important}\n`;
        }
        let st = document.getElementById('sammiTuneCss');
        if (!st) { st = document.createElement('style'); st.id = 'sammiTuneCss'; document.head.appendChild(st); }
        st.textContent = css;
      }
      function panel() {
        let P = document.getElementById('sammiTuneP');
        if (P) { P.remove(); return; }
        P = document.createElement('div'); P.id = 'sammiTuneP'; P.setAttribute('data-noi18n', '');
        P.style.cssText = 'position:fixed;right:12px;top:64px;z-index:2147483000;width:260px;padding:12px 14px;border-radius:14px;background:rgba(24,18,40,.94);color:#f3ecff;font:13px/1.35 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5);border:1px solid #7b5bb8';
        let cur = 'all';
        const rows = [['fadeStart', 'Fade starts at', 30, 100, 0.5, '%'], ['fadeEnd', 'Fully gone at', 30, 100, 0.5, '%'], ['scale', 'Size', 0.7, 1.4, 0.01, '×'], ['y', 'Move up / down', -150, 150, 1, 'px']];
        const draw = () => {
          P.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>Sammi tuner</b><button data-x style="all:unset;cursor:pointer;padding:0 4px">✕</button></div>
            <div style="display:flex;gap:4px;margin-bottom:10px">${['all', 'casual', 'swim', 'gym', 'home'].map(o => `<button data-o="${o}" style="flex:1;padding:4px 0;border-radius:8px;border:1px solid #7b5bb8;cursor:pointer;background:${o === cur ? '#7b5bb8' : 'transparent'};color:inherit">${o}</button>`).join('')}</div>
            ${rows.map(([k, l, mn, mx, stp, u]) => `<label style="display:block;margin:6px 0 2px">${l}: <b data-v="${k}">${val(cur === 'all' ? 'all' : cur, k)}${u}</b></label><input data-k="${k}" type="range" min="${mn}" max="${mx}" step="${stp}" value="${val(cur === 'all' ? 'all' : cur, k)}" style="width:100%">`).join('')}
            <div style="font-size:11px;opacity:.75;margin:6px 0 8px">${cur === 'all' ? 'Applies to every outfit (unless an outfit has its own setting).' : 'Only the ' + cur + ' outfit.'} Saved automatically.</div>
            <div style="display:flex;gap:6px"><button data-r style="flex:1;padding:5px;border-radius:8px;border:1px solid #7b5bb8;background:transparent;color:inherit;cursor:pointer">Reset${cur === 'all' ? ' all' : ' ' + cur}</button><button data-c style="flex:1;padding:5px;border-radius:8px;border:1px solid #7b5bb8;background:transparent;color:inherit;cursor:pointer">Copy values</button></div>`;
          P.querySelector('[data-x]').onclick = () => P.remove();
          P.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { cur = b.dataset.o; draw(); });
          P.querySelectorAll('input[data-k]').forEach(inp => inp.oninput = () => {
            const k = inp.dataset.k, v = +inp.value; (T[cur] = T[cur] || {})[k] = v;
            const u = rows.find(r => r[0] === k)[5]; P.querySelector(`[data-v="${k}"]`).textContent = v + u; apply(); save();
          });
          P.querySelector('[data-r]').onclick = () => { if (cur === 'all') T = JSON.parse(JSON.stringify(DEF)); else T[cur] = {}; apply(); save(); draw(); };
          P.querySelector('[data-c]').onclick = () => { const t = JSON.stringify(T); try { navigator.clipboard.writeText(t); } catch (e) {} prompt('Your Sammi tuner values (send these to bake them in as defaults):', t); };
        };
        draw(); document.body.appendChild(P);
        P.addEventListener('keydown', e => e.stopPropagation(), true);
      }
      T = load(); apply();
      window.sammiTune = function (o) {
        if (o === 'reset') { T = JSON.parse(JSON.stringify(DEF)); apply(); save(); return T; }
        if (o && typeof o === 'object') { for (const k in o) { if (typeof o[k] === 'object') T[k] = Object.assign(T[k] || {}, o[k]); else T.all[k] = o[k]; } apply(); save(); return T; }
        panel(); return T;
      };
      window.addEventListener('keydown', e => { if (e.altKey && e.shiftKey && e.code === 'KeyS') { e.preventDefault(); e.stopPropagation(); panel(); } }, true);
    })();

    /* a) drawn portrait (until you add real art): hoodie + headphones, white swimsuit at the pool */
    if (typeof portraitSVG === 'function') {
      const _p = portraitSVG;
      portraitSVG = function (gid, mood) {
        const svg = _p.apply(this, arguments);
        if (gid !== ID) return svg;
        try {
          const swim = (typeof S !== 'undefined' && S && S.loc === 'basen');
          const sh = 'rgba(0,0,0,.18)';
          const body = swim
            ? `<path d="M25 240 Q35 190 100 184 Q165 190 175 240Z" fill="${LOOK.skin}"/><path d="M62 186 L100 178 L138 186 L138 232 L62 232Z" fill="${LOOK.suit}" stroke="${sh}"/><path d="M80 178 v-24 M120 178 v-24" stroke="${LOOK.suit}" stroke-width="5" stroke-linecap="round"/>`
            : `<path d="M30 240 Q40 176 100 172 Q160 176 170 240Z" fill="${LOOK.hoodie}"/><path d="M62 172 Q100 150 138 172 L132 192 Q100 176 68 192Z" fill="#4b5366"/><path d="M92 184 v26 M108 184 v26" stroke="${LOOK.trim}" stroke-width="2.5" stroke-linecap="round"/><path d="M64 224 Q100 214 136 224 L132 240 L68 240Z" fill="rgba(0,0,0,.14)"/>`;
          const head = `<path d="M54 110 Q52 46 100 46 Q148 46 146 110" fill="none" stroke="#23242c" stroke-width="7" stroke-linecap="round"/><rect x="44" y="98" width="15" height="32" rx="7" fill="#2b2d38"/><rect x="141" y="98" width="15" height="32" rx="7" fill="#2b2d38"/><rect x="47" y="104" width="4" height="20" rx="2" fill="#9fb4ff"/><rect x="149" y="104" width="4" height="20" rx="2" fill="#9fb4ff"/>`;
          // body goes right after the hair-back, head gear on top of everything
          return svg.replace(/(<svg[^>]*>)/, `$1${body}`).replace('</svg>', (swim ? '' : head) + '</svg>');   // no headphones in the pool
        } catch (e) { return svg; }
      };
    }

    /* b) Sammi is not interested in the intimate scenes — she never reaches the "flirt" level */
    if (typeof libLv === 'function') {
      const _l = libLv;
      libLv = function (g) { return g === ID ? 0 : _l.apply(this, arguments); };
    }
    /* "Endurance challenge" is a face-sit scenario offered on every home visit; leave it out for Sammi */
    if (typeof hostVisit === 'function') {
      const _hv = hostVisit;
      hostVisit = async function (g) {
        // Extreme/Spoiled bloating sends the base game into a visit flow with no activity menu: offer her game first
        try {
          const D = G('MG') && G('MG').sammi_ranked;
          if (g === ID && D && cond(ID).gas >= 4 && mgUnlocked(D) && !(S.daily && S.daily['mg_' + D.id])) {
            S.loc = 'dom'; S.guest = ID; renderAll(); showGirl(ID, true);
            say('Sammi', `“Okay, I'm WAY too bloated to sit politely on your couch. …Wanna be my chair for a ranked match instead?”`);
            const i = await waitChoice([`🎮 Ranked Match (minigame)`, `Just hang out`]);
            if (i === 0) {
              const r = await runMG(D.id, [ID]); if (S.ended) return { mins: 0 };
              say('Sammi', r.summary); await waitNext();
              say('Sammi', (VISIT[ID] || {}).leave || `“GG. Same time next week?”`); await waitNext();
              S.guest = null; renderAll(); return { mins: 90 };
            }
          }
        } catch (e) { warn('ranked offer', e && e.message); }
        const A = G('ACTS'); const had = A && A.wyzwanie;
        if (g === ID && A && had) delete A.wyzwanie;
        try { return await _hv.apply(this, arguments); } finally { if (g === ID && A && had) A.wyzwanie = had; }
      };
    }
    if (typeof tinyMode === 'function') {
      const _tm = tinyMode;
      tinyMode = async function (g) {
        if (g === ID) { try { say('Sammi', `“Whoa, no. Not doing that. Chat would never stop.”`); await waitNext(); } catch (e) {} return { mins: 5 }; }
        return _tm.apply(this, arguments);
      };
    }

    /* c) her story event only happens at HER apartment */
    if (typeof talk === 'function') {
      const _talk = talk;
      talk = async function (g) {
        if (g !== ID || !S) return _talk.apply(this, arguments);
        const home = S.loc === 'h_' + ID, key = ID + '_ev';
        S.flags = S.flags || {};
        if (!home && !S.flags[key] && (S.symp[ID] || 0) >= 50) {
          S.flags[key] = 1; // hide the event for this call only
          try { return await _talk.apply(this, arguments); }
          finally {
            delete S.flags[key];
            S.sammiHint = S.sammiHint || 0;
            if (S.sammiHint !== S.day) { S.sammiHint = S.day; try { toast(`📱 Sammi: “Come over to my place. I have something to show you. (Her apartment: ❤45+, she has to be home.)”`); } catch (e) {} }
          }
        }
        return _talk.apply(this, arguments);
      };
    }

    /* c2) the base game only reveals a girl's address through her flirt invite (intimacy-gated, which Sammi skips).
           So Sammi gives you her address herself the first time your affection reaches 45. */
    if (typeof delta === 'function') {
      const _d = delta;
      delta = function (k, v) {
        const r = _d.apply(this, arguments);
        try {
          if (k === ID && S && (S.symp[ID] || 0) >= 45) {
            S.homeInv486 = S.homeInv486 || {};
            if (!S.homeInv486[ID]) {
              S.homeInv486[ID] = 1;
              setTimeout(() => { try { toast(`📱 Sammi: “Okay. You've survived enough streams. Here's my address. Don't make it weird. Chat doesn't know.” 🏡 Sammi's apartment is now on your map.`); } catch (e) {} }, 900);
            }
          }
        } catch (e) {}
        return r;
      };
    }

    /* ================= e) SAMMI'S MINIGAMES (Minigames menu + home visits) =================
       🎮 Ranked Match   — her apartment, or a home visit at your place. 90 s.
                           At YOUR place with the PixelNest home console (apt_tv): 120–150 s and she gets lost in the graphics.
       📺 Stream Marathon — her apartment only. 120 s. Lose in any way (tap out, black out, Sanity, Air, viewers)
                           and you ruin her stream: her affection is halved and she tells you exactly what you did. */
    try {
      const MG = G('MG'), WP = window.WP51;
      if (MG && WP && WP.CFG && WP.NAME) {
        const ev = (q, o) => ({ q, o });
        /* ---------- 🎮 Ranked Match ---------- */
        const RANKED_EV = [
          ev(`Sammi lifts a little, leaning toward the screen. “Clutch moment! Do I push or play it safe?”`, [
            [`“Push!”`, { m: 10, symp: 2 }, `“PUSHING!” She drops back down with total conviction. It works. Mostly.`],
            [`“Play it safe.”`, { m: 6, air: 6 }, `“Boring. Smart. Fine.” She hovers a second longer, letting you breathe.`],
            [`You just try to breathe`, { m: -4, air: 12 }, `“Use your words, chair!” She lets you gulp some air, then sits back down.`]]),
          ev(`“Chat's asking who's under the chair. What do I tell them?”`, [
            [`“A loyal subscriber.”`, { m: 8, symp: 3 }, `“A loyal subscriber,” she tells chat, grinning. Her focus sharpens.`],
            [`“Nobody. The chair's just very expressive.”`, { m: 5, symp: 1 }, `She snorts so hard she misses a shot. “The chair is EXPRESSIVE, chat.”`],
            [`Mumble something into the cushion`, { m: -5, symp: 2 }, `“What? I can't hear you, you're talking into my— never mind.” She's laughing.`]]),
          ev(`“Bomb's planted. I need total silence. TOTAL.”`, [
            [`Hold perfectly still`, { m: 12 }, `Not a sound from you. She defuses with 0.3 seconds left and screams.`],
            [`Ask for air first`, { m: -2, air: 15 }, `She rises an inch. “FAST.” You gulp, she drops, and the defuse goes through anyway.`],
            [`Wriggle`, { m: -8, symp: -1 }, `“DON'T— oh, come ON.” The bomb goes off. She sits back down extra hard.`]]),
          ev(`“Heads up. Last night's nachos are entering the meta. You might wanna… prep.”`, [
            [`Take a deep breath now`, { air: 14, m: 3 }, `You fill your lungs. She nods approvingly. “Smart. Pre-buff.”`],
            [`“Just get it over with.”`, { m: 4, symp: 2 }, `“Brave. Stupid. But brave.” She settles in with a little wiggle.`],
            [`Ask her to hold it`, { m: -3, symp: -1 }, `“In the middle of a ranked match? Absolutely not.”`]]),
          ev(`Overtime. Sammi grips the controller hard. “Last round. If we win this, I rank up.”`, [
            [`“You've got this.”`, { m: 10, symp: 3 }, `She takes a breath and locks in. You can feel her focus through, well, everything.`],
            [`“Don't choke.”`, { m: -4, symp: -2 }, `“DON'T SAY CHOKE.” She bounces in frustration.`],
            [`Stay quiet and supportive`, { m: 7, symp: 1 }, `You keep still. She whispers “thank you” at the screen.`]])
        ];
        const RANKED_CONSOLE_EV = [
          ev(`“Wait. WAIT. Look at the water reflections on this thing. Chat, are you SEEING this?”`, [
            [`“It's beautiful.”`, { m: 6, symp: 3 }, `“It IS beautiful.” She stays down, completely absorbed, for way too long.`],
            [`“The match—”`, { m: 4, air: 8 }, `“Right, right, the match.” She lifts a little to refocus. You breathe.`],
            [`Tap her leg`, { m: -3, air: 10 }, `“Okay, okay, I'm up— oh my god, the HAIR physics.” She sits back down.`]]),
          ev(`“A hundred and twenty frames a second. A HUNDRED AND TWENTY. I'm never leaving your apartment.”`, [
            [`“You're welcome to stay.”`, { symp: 4, m: 5 }, `She grins. “Careful. I'll bring my whole stream setup.”`],
            [`“You're never leaving my face either, apparently.”`, { m: 3, symp: 2 }, `“That's a side effect. Of the graphics.”`],
            [`Just breathe`, { air: 10 }, `She hums happily and keeps playing.`]]),
          ev(`The match is long over. Sammi has started a second one “just to see the lighting at night”.`, [
            [`“Sammi. The match ended.”`, { air: 12, m: 2 }, `“Did it? Huh.” She lifts a bit, then sits right back down. “One more.”`],
            [`Let her play`, { symp: 4, m: 4 }, `“You're the best chair. And the best console owner.”`],
            [`Wriggle in protest`, { m: -4, air: 8 }, `“Fine, fine, a breather.” She doesn't actually move much.`]])
        ];
        const RANKED_LINES = [
          `Eyes on the screen: “That wasn't me, that was the enemy's ult.”`,
          `“Sorry, sorry, I was crouch-spamming. …With my whole body.”`,
          `“Chat says I'm tilted. I'm not tilted, I'm sitting.”`,
          `“That one's a smoke grenade. Tactical. Breathe around it.”`,
          `She doesn't even look down. “GG. Gas game.”`
        ];
        const RANKED_CONSOLE_LINES = [`“The particle effects on these farts— I mean, on these GRENADES—”`, `“Even that sounded better on this console.”`];
        MG.sammi_ranked = {
          id: 'sammi_ranked', g: ID, kind: 'hold', i: '🎮', n: 'Ranked Match', locs: ['h_' + ID, 'dom'], home: true, unlock: 25,
          place: `Her gaming chair is "broken", so you're the chair: you lie down, Sammi sits on your face and plays a ranked match`,
          goal: 90, m1: '🎮 Focus', btn: '🎮 RANKED', drain: .5,
          intro: `Sammi grabs the controller and points at the rug. “My chair squeaks, and I refuse to lose LP to a squeaky chair. Lie down. You're my chair now. One ranked match. Don't. Distract. Me.” She settles onto your face, headphones on, and queues up.`,
          lines: RANKED_LINES, ev: RANKED_EV
        };
        const RANKED_CFG = {
          v: 'endure', label: '🎮 Focus', unit: 'focus', col: '#9b6bff', fail: 'You threw her match', win: 'Ranked win!', where: 'gaming setup',
          how: `Sammi plays a ranked match sitting on your face. Stay under her for 90 s. Her farts, your gasps and running low on air cost her Focus; at 0 she throws the match. Answer when she pauses (1 / 2 / 3). Space = hold your breath.`,
          open: [`“Ranked match. You're the chair. Don't lag.”`, `“Queue's popping. Lie still and be a good chair.”`],
          winLine: `Sammi slams the controller down. “RANKED UP! Chat, the chair carried. The CHAIR carried.” She pats your head before getting up.`,
          loseLine: `“And that's a loss. Because my chair was squirming.” Sammi gets up with a very dramatic sigh.`
        };
        WP.CFG.sammi_ranked = RANKED_CFG; WP.NAME.sammi_ranked = 'Ranked Match';

        /* ---------- 📺 Stream Marathon ---------- */
        MG.sammi_marathon = {
          id: 'sammi_marathon', g: ID, kind: 'hold', i: '📺', n: 'Stream Marathon', locs: ['h_' + ID], unlock: 45,
          place: `Her stream room, camera rolling: the desk chair is "in the shop", so Sammi streams sitting on your face`,
          goal: 120, m1: '📈 Viewers', btn: '📺 GO LIVE', drain: .5,
          intro: `Sammi switches on the ring light. “Okay. Listen. Marathon stream, and my chair is in the shop. You're the chair. The camera points at me, not you. Rules: no tapping out, no passing out, no noises. You ruin this stream, you ruin us.” She sits down on your face, adjusts her headset and goes live.`,
          lines: [
            `Into the mic: “Ignore that, chat. It's the subwoofer.”`,
            `“That? That was a donation sound. Thank you for the… donation.”`,
            `She mutes the mic for a second. “Breathe through your mouth. Trust me.”`,
            `“Chat says the room feels hot. The room is fine. The chair is fine.”`
          ],
          ev: [
            ev(`A donation pops up: “ask the chair how he's doing.” Sammi glances down.`, [
              [`Give a thumbs-up`, { m: 10, symp: 2 }, `Chat explodes with emotes. “He's thriving, chat.”`],
              [`Groan`, { m: -6, symp: 1 }, `“That was the chair's ASMR segment.” Chat loves it. She's less amused.`],
              [`Ask for a breath`, { air: 12, m: -2 }, `She lifts and pretends to fix the camera. “Technical difficulties.”`]]),
            ev(`“Raid incoming! Five hundred people. Nobody make a SOUND.”`, [
              [`Hold your breath and freeze`, { m: 12 }, `Perfect silence. The raid lands on a flawless stream.`],
              [`Whisper “hi, raiders”`, { m: -4, symp: 2 }, `Chat goes wild. Sammi stares at the floor, betrayed.`],
              [`Wriggle for air`, { m: -8, air: 10 }, `“I'm just adjusting my chair, everyone.” Her smile is very tight.`]]),
            ev(`“Chat wants a sub-goal: I only stand up when we hit a hundred subs.”`, [
              [`“Accept the challenge.”`, { m: 8, symp: 3 }, `“The chair has spoken!” Subs start rolling in. You stay put.`],
              [`“Counter-offer: fifty.”`, { m: 2, air: 8 }, `“Negotiating with the furniture,” she laughs, lifting for a moment.`],
              [`Stay silent`, { m: 4 }, `She takes your silence as a yes.`]]),
            ev(`“Snack break. I'm eating chili fries live. You've been warned.”`, [
              [`Take a big breath now`, { air: 15, m: 2 }, `You pre-load. She salutes you with a fry.`],
              [`“Please, no.”`, { m: -3, symp: 1 }, `“Content is content.” She eats them anyway, very slowly.`],
              [`Ask for a fry`, { symp: 3 }, `She drops one in the general direction of your face. Close enough.`]]),
            ev(`“Hour six. I'm losing it. Say something funny so chat doesn't leave.”`, [
              [`Tell the chair joke`, { m: 10, symp: 2 }, `“Why did the chair get promoted? It supported the stream.” Chat spams laughing emotes.`],
              [`Snore loudly`, { m: -6 }, `“Is my chair SLEEPING?” She bounces. You wake up.`],
              [`Hum the stream theme`, { m: 6, symp: 1 }, `Muffled humming, perfectly on beat. She's delighted.`]]),
            ev(`Sammi leans into the mic. “Big ranked game coming up. Chair, I need you at full HP.”`, [
              [`Breathe while she's up`, { air: 14 }, `She hovers an extra second. “Healing station open.”`],
              [`“I'm fine.”`, { m: 4, symp: 1 }, `“Brave chair.” She sits back down.`],
              [`“I am NOT fine.”`, { m: -4, air: 8 }, `“Noted, chat: the chair is not fine.” She lifts a little longer.`]]),
            ev(`“Last stretch! If we make it, I'm doing a face reveal… of the chair.”`, [
              [`“Absolutely not.”`, { m: 6, symp: 2 }, `“The chair declines the face reveal. Respect the chair.”`],
              [`“Only if I get paid.”`, { m: 4, symp: 1 }, `“He's unionizing, chat.”`],
              [`Say nothing`, { m: 5 }, `Silence. Professional.`]]),
            ev(`She's picking a channel to raid at the end. “Chill stream or chaos stream?”`, [
              [`“Chill.”`, { m: 5, symp: 2 }, `“Chill it is. We're friends now.”`],
              [`“Chaos.”`, { m: 3, symp: 2 }, `“My kind of chair.”`],
              [`Just breathe`, { air: 10 }, `You take what you can get.`]])
          ]
        };
        WP.CFG.sammi_marathon = {
          v: 'endure', label: '📈 Viewers', unit: 'viewers', col: '#ff4d6d', fail: 'Chat left', win: 'Marathon complete!', where: 'stream room, camera on',
          how: `Stream marathon: 120 s of Sammi streaming while sitting on your face. Her farts, your gasps and running low on air scare viewers off. Tap out or black out and you ruin her stream, and her affection is halved. Answer when she pauses (1 / 2 / 3). Space = hold your breath.`,
          open: [`“We're live. Not. A. Sound.”`, `“Marathon time. You're the chair. Chat can't see you. Keep it that way.”`],
          winLine: `Sammi signs off with a flourish. “And that's the marathon! Thanks for watching, chat. And thanks… chair.” She pats your head before getting up.`,
          loseLine: `Viewers drain out of chat. “Chat's leaving. CHAT'S LEAVING.” She gets up, furious.`
        };
        WP.NAME.sammi_marathon = 'Stream Marathon';

        /* ---------- the "you ruined my stream" scene (full art + accusation) ---------- */
        const ruinScene = (why, before, after) => new Promise(res => {
          const A = SAMMI_ART(); let o = ''; try { o = outfitOf(ID); } catch (e) {} const img = o === 'swim' ? A.failSwim : A.failPants;   // bikini only when she's in her swimsuit
          const L = {
            tap: [`“You TAPPED OUT? Mid-stream?! Do you know how many people just watched my chair quit on me?”`],
            air: [`“You PASSED OUT. On stream. Chat thought I killed you! Do you have any idea what that does to my brand?”`],
            san: [`“You just… zoned out and started mumbling into the floor. Chat clipped it. It's everywhere. You ruined my stream.”`],
            comp: [`“Chat LEFT. All of them. Because you couldn't stay still for two minutes.”`]
          }[why] || [`“You PASSED OUT. On stream. You ruined my stream.”`];
          const d = document.createElement('div'); d.id = 'sammiRuin'; d.setAttribute('data-noi18n', '');
          d.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;gap:24px;padding:16px;background:radial-gradient(circle at 30% 40%,rgba(155,107,255,.35),transparent 55%),rgba(14,10,24,.92);font:15px/1.45 system-ui,sans-serif;color:#f3ecff;opacity:0;transition:opacity .35s';
          d.innerHTML = `<img src="${img}" alt="" style="max-height:88vh;max-width:42vw;object-fit:contain;filter:drop-shadow(0 10px 30px rgba(0,0,0,.6))">
            <div style="max-width:440px;background:rgba(36,26,58,.95);border:1px solid #7b5bb8;border-radius:16px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.5)">
              <div style="font-weight:700;font-size:17px;margin-bottom:8px">📺 Sammi Tons <span style="opacity:.6;font-weight:400">· stream ended</span></div>
              <p style="margin:0 0 10px">${L[0]}</p>
              <p style="margin:0 0 12px">She turns the camera off and doesn't look at you. “Get out of my stream room. …I'll text you. Maybe.”</p>
              <div style="font-size:13px;color:#ff8fa3;margin-bottom:14px">💔 Sammi's affection: ${before} → ${after}</div>
              <button style="width:100%;padding:9px;border-radius:10px;border:1px solid #7b5bb8;background:#7b5bb8;color:#fff;font-weight:600;cursor:pointer">…Sorry.</button>
            </div>`;
          document.body.appendChild(d); requestAnimationFrame(() => d.style.opacity = '1');
          const done = () => { d.style.opacity = '0'; setTimeout(() => { d.remove(); res(); }, 300); document.removeEventListener('keydown', key, true); };
          const key = e => { if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); } };
          document.addEventListener('keydown', key, true); d.querySelector('button').onclick = done;
        });
        const causeOf = (r) => { try { const R = window.__wpLast && window.__wpLast.s && window.__wpLast.s.res; const t = (R && R.title) || ''; if (R && R.cause === 'comp') return 'comp';
          if (/tapped out/i.test(t)) return 'tap'; if (/mind checked out|sniff/i.test(t)) return 'san'; return 'air'; } catch (e) { return 'air'; } };

        /* ---------- runner wrapper: console variant + marathon penalty ---------- */
        if (typeof runMG === 'function') {
          const _run = runMG;
          runMG = async function (id, gs) {
            if (id === 'sammi_ranked') {
              const hasConsole = S && S.loc === 'dom' && S.inv && S.inv.apt_tv;
              const keep = { how: RANKED_CFG.how, open: RANKED_CFG.open, winLine: RANKED_CFG.winLine, ev: MG.sammi_ranked.ev, lines: MG.sammi_ranked.lines, goal: window.__wpGoal };
              if (hasConsole) {
                const secs = 120 + Math.floor(Math.random() * 31);
                window.__wpGoal = secs;
                RANKED_CFG.how = keep.how.replace('90 s', secs + ' s (she\'s on your PixelNest, so expect her to get carried away)');
                RANKED_CFG.open = [`“Wait, is that a PixelNest? The NEW one?! Okay. Chair. Lie down. I need to test this. For science.”`];
                RANKED_CFG.winLine = `Sammi finally puts the controller down, a long while after the match ended. “Sorry. SORRY. The ray tracing, the frame rate… I got lost in it. That's on your console, not me.” She pats your head and doesn't get up for another few seconds.`;
                MG.sammi_ranked.ev = RANKED_EV.slice(0, 3).concat(RANKED_CONSOLE_EV, RANKED_EV.slice(3));
                MG.sammi_ranked.lines = RANKED_LINES.concat(RANKED_CONSOLE_LINES);
              }
              try { return await _run.apply(this, arguments); }
              finally {
                RANKED_CFG.how = keep.how; RANKED_CFG.open = keep.open; RANKED_CFG.winLine = keep.winLine;
                MG.sammi_ranked.ev = keep.ev; MG.sammi_ranked.lines = keep.lines; window.__wpGoal = keep.goal;
              }
            }
            if (id === 'sammi_marathon') {
              const r = await _run.apply(this, arguments);
              try {
                if (r && !r.win && S && !S.ended) {
                  const before = Math.round(S.symp[ID] || 0), after = Math.floor(before / 2);
                  S.symp[ID] = after; try { renderSide(); } catch (e) {}
                  await ruinScene(causeOf(r), before, after);
                  r.summary = `❌ Stream Marathon: you ruined her stream. Sammi's affection ${before} → ${after}.`;
                }
              } catch (e) { console.error('[Sammi mod] marathon', e); }
              return r;
            }
            return _run.apply(this, arguments);
          };
        }
        /* Stream Marathon takes a real chunk of the day: she talks about "hour six", so the stream runs
           7 hours of game time (4 if you ruin it and she ends it early) instead of the usual 1 h. */
        const MARATHON_H = 7, MARATHON_FAIL_H = 4;
        const dayEnd = () => { const d = G('DAYEND'); return typeof d === 'number' ? d : 32 * 60; };
        const tooLate = () => S.min > dayEnd() - MARATHON_H * 60;
        WP.CFG.sammi_marathon.how += ` The stream itself lasts ${MARATHON_H} hours of your day (${MARATHON_FAIL_H} if it gets ruined).`;
        if (typeof mgStart === 'function') {
          const _ms = mgStart;
          mgStart = function (id) {
            if (id !== 'sammi_marathon') return _ms.apply(this, arguments);
            if (tooLate()) { try { toast(`📺 Too late for a ${MARATHON_H}-hour marathon. Sammi wants to start before 01:00.`); } catch (e) {} return; }
            const D = MG[id], Gl = GIRLS[D.g];
            act(async () => {
              try { faceBack(D.g, 'mg'); } catch (e) {}
              try { setMood('happy', 'happy'); } catch (e) {}
              say(`${D.i} ${D.n}`, D.intro); await waitNext('Start ▶');
              const r = await runMG(id, [D.g]);
              if (S.ended) return { mins: 0 };
              say(Gl.name, r.summary + `\n(⏱️ ${r && r.win ? MARATHON_H : MARATHON_FAIL_H} hours pass.)`); await waitNext();
              return { mins: (r && r.win ? MARATHON_H : MARATHON_FAIL_H) * 60 };
            }, MARATHON_H * 60);
          };
        }
        if (typeof renderActions === 'function') {
          const _ra0 = renderActions;
          renderActions = function () {
            const r = _ra0.apply(this, arguments);
            try {
              const b = document.getElementById('aMg_sammi_marathon');
              if (b && S) {
                const played = !!(S.daily && S.daily['mg_sammi_marathon']);
                b.setAttribute('data-noi18n', '');
                b.innerHTML = `🎲 📺 Stream Marathon · Sammi (${MARATHON_H} h)${played ? ' ✔ played today' : tooLate() ? ' · too late today' : ''}`;
                b.disabled = played || S.sanity < 8 || tooLate();
              }
            } catch (e) {}
            return r;
          };
        }
        /* the base game never lists minigames while a girl is your guest (present() excludes your apartment),
           so when Sammi is staying at your place, add her Ranked Match button ourselves */
        if (typeof renderActions === 'function') {
          const _ra = renderActions;
          renderActions = function () {
            const r = _ra.apply(this, arguments);
            try {
              const D = MG.sammi_ranked;
              if (S && !S.ended && S.loc === 'dom' && S.guest === ID && mgUnlocked(D) && !document.getElementById('aMg_' + D.id)) {
                const played = !!S.daily['mg_' + D.id];
                actBtn(`🎲 ${D.i} ${D.n} · Sammi (1 h)${played ? ' ✔ played today' : ''}`, () => mgStart(D.id), played || S.sanity < 8 || S.min > DAYEND - 60, '', 'aMg_' + D.id);
              }
            } catch (e) {}
            return r;
          };
        }
      } else warn('minigame tables not found');
    } catch (e) { warn('minigames', e && e.message); }

    /* d) saves made before the mod: give them an empty Sammi slot so nothing is undefined */
    const heal = () => { try { if (S) { S.symp = S.symp || {}; if (S.symp[ID] == null) S.symp[ID] = 0; } } catch (e) {} };
    ['loadSlot', 'load'].forEach(n => { try { const f = G(n); if (typeof f === 'function') { (0, eval)(`(function(){var _o=${n};${n}=function(){var r=_o.apply(this,arguments);try{window.__sammiHeal&&window.__sammiHeal();}catch(e){}return r;};})()`); } } catch (e) { warn('cannot wrap', n, e && e.message); } });
    window.__sammiHeal = heal;

    log('Sammi Tons loaded. Start a new game to meet her.');
  } catch (e) {
    console.error('[Sammi mod] failed to install:', e);
  }

  /* ===================== ART DATA (generated, don't edit by hand) =====================
     casual: full body, transparent background (936x1680)  ·  thumb: 320x320 head crop
     casual / casual / swim / gym: full body, transparent background (~936x1680)
     backCasual / backSwim / backGym: back views, same frame and head position as the front views
     sitPants / sitSwim: face-sit frames (16:9) — sweatpants for casual + workout, bikini for swimwear
     failPants / failSwim: full art for the 'you ruined my stream' scene (Stream Marathon; bikini only in her swimsuit)
     room: her apartment background (1600x900) */
  function SAMMI_ART() {
    return {
      casual: (window.__ART||{})['sammi_01_casual'],
      thumb: (window.__ART||{})['sammi_02_thumb'],
      swim: (window.__ART||{})['sammi_03_swim'],
      gym: (window.__ART||{})['sammi_04_gym'],
      backCasual: (window.__ART||{})['sammi_05_backCasual'],
      backSwim: (window.__ART||{})['sammi_06_backSwim'],
      backGym: (window.__ART||{})['sammi_07_backGym'],
      sitPants: (window.__ART||{})['sammi_08_sitPants'],
      homeFront: (window.__ART||{})['sammi_09_homeFront'],
      homeBack: (window.__ART||{})['sammi_10_homeBack'],
      homeSit: (window.__ART||{})['sammi_11_homeSit'],
      sitSwim: (window.__ART||{})['sammi_12_sitSwim'],
      failPants: (window.__ART||{})['sammi_13_failPants'],
      failSwim: (window.__ART||{})['sammi_14_failSwim'],
      room: (window.__ART||{})['sammi_15_room']
    };
  }
})();

/* =====================================================================================
   SAMMI · 💕 THE DATE: "IRL stream, don't make it weird"   +   🛏️ her bed picture
   First date: the game's own 💕 button at ❤80 (needs a 📱 date permit). After that, "📱 Another IRL stream"
   at her flat in the evening (also needs a permit).
   1) 🍸 The bar: her first ever IRL stream, phone on a gimbal, chat reading donations out loud.
   2) 🏠 Back at hers (pyjamas): chat rates the date, then runs the night with polls.
   3) 🛑 "FART IN HIS MOUTH!": she mutes, checks with you. Yes = big Sanity hit, Nausea, green lungs.
      No = "Chat, that's a no." No penalty, ever.
   4) 🪑 The date sit: "one match" (60 s)… and then chat's sub-train keeps adding +10 s, up to 120 s.
      How many extensions depends on your Tolerance and lung capacity. If you agreed to "keep sitting"
      with her (Limits mod: trust), the extensions are binding; otherwise you can tap out any time.
   5) 💸 Your cut of the donations: take it, or "keep it, it's your stream" (❤ instead).
   ===================================================================================== */
(function () {
  'use strict';
  if (window.__sammiDateMod) return; window.__sammiDateMod = 1;
  const ID = 'sammi';
  const G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const warn = (...a) => { try { console.warn('[Sammi date]', ...a); } catch (e) {} };
  const hasS = () => { try { return typeof S !== 'undefined' && !!S; } catch (e) { return false; } };
  const A = () => window.__ART || {};
  const CONFIG = {
    sit: { base: 60, step: 10, max: 120 },          // seconds: starts at 60, chat adds +10 s, never past 120
    ext: { per_tol: 3, per_lung: 25 },              // +1 extension per 3 Tolerance levels and per 25 lung capacity over 100 (at least 1)
    mouth: { sanity: 22, nausea: 30, dmg: 2.4 },    // the consented moment: a big one, survivable
    pay: { perExt: 6, base: 10 },                   // your cut: 10 m + 6 m per extension you lasted
    hearts: { yes: 8, no: 0, keep: 4, perExt: 1 }
  };
  const say = (t) => G('say')('Sammi', t);
  const sayAs = (who, t) => G('say')(who, t);
  const next = () => G('waitNext')();
  const choose = (o) => G('waitChoice')(o);
  const delta = (k, v) => { try { G('delta')(k, v); } catch (e) {} };
  const N = () => window.NAUSEA || null;
  const burp = (size) => { try { if (window.BURPKIT) BURPKIT.play({ who: ID, size: size || 'mid' }); } catch (e) {} };
  const tolLvl = () => { try { return G('tolLvl')() || 0; } catch (e) { return 0; } };
  const lungCap = () => { try { return S.lung || 100; } catch (e) { return 100; } };
  const binding = () => { try { return !!(window.LIMITS && LIMITS.lv && LIMITS.lv(ID) === 'trust'); } catch (e) { return false; } };

  /* ---------- art: date outfit + bed ---------- */
  function installArt() {
    const IMG = G('IMG'), GUST = G('GUST'), ZDM = G('ZDM'); if (!IMG) return false;
    const a = A();
    if (a.sammi_16_dateFront) { IMG['fb_' + ID + '_date'] = a.sammi_16_dateFront; if (GUST) GUST['fb_' + ID + '_date'] = [0.57, 0.67]; }
    if (a.sammi_17_dateBack) { IMG['bk_' + ID + '_date'] = a.sammi_17_dateBack; if (GUST) GUST['bk_' + ID + '_date'] = [0.45, 0.66]; try { if (ZDM && ZDM.bk) ZDM.bk['bk_' + ID + '_date'] = [0.45, 0.68, 0.8]; } catch (e) {} }
    if (IMG['zk_' + ID] && !IMG['zk_' + ID + '_date']) { IMG['zk_' + ID + '_date'] = IMG['zk_' + ID]; if (GUST && GUST['zk_' + ID]) GUST['zk_' + ID + '_date'] = GUST['zk_' + ID].slice(); }
    // 🛏️ the bed (sleepovers + the bed massage zones) and her own sleep lines
    const BDZ = G('BDZ'), SL = G('SL_TXT'), GD = G('GUST_DEF');
    if (a.sammi_18_bed && BDZ && SL) {
      IMG['bd_' + ID] = a.sammi_18_bed;
      BDZ[ID] = { back: [.33, .40], butt: [.57, .50], thighs: [.62, .70], calves: [.78, .62], feet: [.90, .78], sheet: [.45, .88] };
      if (GD) GD['bd_' + ID] = [.57, .50]; if (GUST) GUST['bd_' + ID] = [.57, .50];
      SL[ID] = { talk: [`"…chat, I'm not lagging, YOU'RE lagging…"`, `"…mm… raid incoming… five more minutes…"`, `"…don't clip that. Don't you dare clip that…"`, `Sammi sleeps with her headphones still on, one ear cup humming a lo-fi playlist into the pillow.`],
        cud: `Sammi reaches out in her sleep, hooks you in like a plushie and tucks you under her chin. "Mine," she mumbles. "Respawn denied."`,
        roll: `Sammi sighs and starts rolling over onto your side!`,
        m: { base: `"Mornin'. There's energy drinks in the fridge. That's breakfast. Don't argue."`, cud: `"…Did I grab you in my sleep? Ugh. Don't tell chat. Bad for the brand."`, free: `"You escaped my death grip? Respect. Nobody escapes the death grip."`, farts: `"If you heard anything last night, that was the PC fans. They're very loud. Shut up."`, out: `"You slept on the edge like a guest NPC? The bed's not lava. Mostly."`, squish: `"I dreamt I was sitting on a squeaky little controller… that was YOU?! Oh my god. Sorry. Kind of."` } };
      try { if (typeof G('bdzSync') === 'function') G('bdzSync')(); } catch (e) {}
    }
    return true;
  }
  // a fresh girl can have no hygiene value yet ("Fart sauna NaN" in the sleepover)
  function hygFix() { try { if (hasS()) { S.hyg = S.hyg || {}; const h = G('hyg'); if (!(typeof h === 'function' && isFinite(h(ID)))) S.hyg[ID] = 70; } } catch (e) {} }

  /* ---------- 😗 her burp panel: the pout… then the burp ---------- */
  function burpPanel(setup, end, size) {
    const kiss = A().sammi_19_burpKiss, bp = A().sammi_20_burpBurp;
    if (!kiss || !bp) { burp(size); return Promise.resolve(); }
    if (!document.getElementById('sammiPanCss')) { const st = document.createElement('style'); st.id = 'sammiPanCss';
      st.textContent = `#sammiPan{position:fixed;inset:0;z-index:30000;display:flex;align-items:center;justify-content:center;background:rgba(20,10,30,.55)}#sammiPan .card{width:min(560px,92vw);background:#1d1426;border:2px solid #9b5de5;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.5)}#sammiPan img{width:100%;display:block;aspect-ratio:1/1;object-fit:cover;background:#fff}#sammiPan .tx{color:#f3e9ff;padding:12px 16px;font-size:16px;line-height:1.4;white-space:pre-wrap}#sammiPan .bt{padding:0 16px 14px;display:flex;justify-content:flex-end}#sammiPan button{background:#9b5de5;color:#fff;border:0;border-radius:10px;padding:8px 16px;font-size:15px;cursor:pointer}#sammiPan.hit .card{animation:smShake .35s}@keyframes smShake{25%{transform:translate(-6px,2px)}50%{transform:translate(5px,-3px)}75%{transform:translate(-3px,1px)}}`;
      document.head.appendChild(st); }
    return new Promise((res) => {
      const el = document.createElement('div'); el.id = 'sammiPan'; el.setAttribute('data-noi18n', '');
      el.innerHTML = `<div class="card"><img alt=""><div class="tx"></div><div class="bt"><button>💋 Kiss her</button></div></div>`;
      document.body.appendChild(el); const img = el.querySelector('img'), tx = el.querySelector('.tx'), b = el.querySelector('button');
      img.src = kiss; tx.textContent = setup;
      b.onclick = () => { img.src = bp; el.classList.add('hit'); burp(size); tx.textContent = end; b.textContent = 'Continue'; b.onclick = () => { el.remove(); res(); }; };
    });
  }

  /* ---------- 💕 the date ---------- */
  const DATE_CD = 3;   // days between stream dates
  // a big on-screen moment so you can't miss it (over the sit, doesn't block input)
  function mouthBanner(title, sub, hit) {
    try { let st = document.getElementById('sammiMouthCss'); if (!st) { st = document.createElement('style'); st.id = 'sammiMouthCss';
        st.textContent = '#sammiMouth{position:fixed;inset:0;z-index:30000;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:inherit;animation:smIn .25s ease-out}' +
          '#sammiMouth.hit{background:radial-gradient(ellipse at 50% 55%,rgba(120,200,60,.75),rgba(70,130,30,.55) 45%,rgba(30,60,10,.35) 80%);animation:smIn .15s ease-out,smPulse 2.8s ease-out forwards}' +
          '#sammiMouth.warn{background:radial-gradient(ellipse at 50% 50%,transparent 40%,rgba(160,30,60,.35))}' +
          '#sammiMouth b{font-size:clamp(34px,6vw,72px);font-weight:900;color:#fff;letter-spacing:.02em;text-shadow:0 0 18px rgba(60,120,20,.9),0 4px 0 #2d5a10,0 0 2px #000}' +
          '#sammiMouth.warn b{text-shadow:0 0 16px rgba(200,40,80,.9),0 3px 0 #6a1030}' +
          '#sammiMouth i{font-style:normal;font-size:clamp(14px,1.8vw,20px);color:#fff;background:rgba(0,0,0,.45);padding:6px 14px;border-radius:12px}' +
          '#sammiMouth .em{position:absolute;bottom:-40px;font-size:28px;animation:smUp 2.6s ease-out forwards}' +
          '@keyframes smIn{from{opacity:0;transform:scale(1.15)}to{opacity:1;transform:none}}' +
          '@keyframes smPulse{0%{opacity:1}70%{opacity:.9}100%{opacity:0}}' +
          '@keyframes smUp{to{transform:translateY(-110vh) rotate(20deg);opacity:0}}' +
          '@keyframes smShake{0%,100%{translate:0 0}20%{translate:-9px 5px}40%{translate:8px -6px}60%{translate:-6px -4px}80%{translate:5px 6px}}' +
          '.sammiShake{animation:smShake .5s linear 2}';
        document.head.appendChild(st); }
      const old = document.getElementById('sammiMouth'); if (old) old.remove();
      const o = document.createElement('div'); o.id = 'sammiMouth'; o.className = hit ? 'hit' : 'warn';
      o.innerHTML = `<b>${title}</b><i>${sub}</i>`;
      if (hit) { const EM = ['💀', '🤢', '💸', '🔥', '😭', '💨', '🫡', '👑'];
        for (let i = 0; i < 16; i++) { const e = document.createElement('span'); e.className = 'em'; e.textContent = EM[i % EM.length]; e.style.left = (4 + Math.random() * 90) + '%'; e.style.animationDelay = (Math.random() * .9) + 's'; o.appendChild(e); }
        const z = document.getElementById('zk37'); if (z) { z.classList.remove('sammiShake'); void z.offsetWidth; z.classList.add('sammiShake'); } }
      document.body.appendChild(o);
      setTimeout(() => { try { o.remove(); } catch (e) {} }, hit ? 2900 : 3800);
    } catch (e) {}
  }
  async function streamDate() {
    try { S.sammiLastDate = S.day || 0; } catch (e) {}
    const D = (S.sammiDate = S.sammiDate || { n: 0 }); D.n++; const first = D.n === 1;
    window.__sammiDate = 1; window.__sammiAt = 'bar'; const loc0 = S.loc; S.loc = 'bar';
    let chat = 5;   // chat's mood, 0–10: becomes the date rating
    try {
      try { G('renderAll')(); } catch (e) {}
      say(first ? `Sammi meets you outside the bar in a purple varsity jacket, LED cat ears already glowing, phone clamped in a gimbal. She looks like she's about to be sick. "Okay. Okay. My first ever IRL stream. Outside. With a person." She turns the camera on you. "Chat, this is him. Be normal." Chat is not normal.`
        : `Sammi's already at the bar, cat ears on, phone up. "Chat voted for a rematch," she says. "I told them it was my idea. Don't tell them it was my idea."`);
      await next();
      // 1) the bar
      sayAs('Chat', rnd([`💬 "is that the CHAIR GUY??" · "he's taller than I thought" · "SAMMI HAS A LIFE??"`, `💬 "W date" · "bro looks nervous" · "ask him the question" · "SIT ON HIM"`]));
      await next();
      let i = await choose([`Wave at chat`, `Ignore the camera, talk to Sammi`, `Steal the phone and film her instead`]);
      if (i === 0) { chat += 1; say(`Chat goes feral. "He WAVED." Sammi rolls her eyes so hard her cat ears flicker. "Don't encourage them."`); }
      else if (i === 1) { chat += 0; delta(ID, 2); say(`You ask her about her week. She actually answers, then catches herself mid-sentence. "…Sorry, chat, he's boring me with feelings." She's smiling. (❤ +2)`); }
      else { chat += 2; say(`You grab the gimbal and spin it round on her. Sammi's mortified, and chat is screaming. "GIVE IT BACK. Chat, don't LOOK at me." Chat looks. Chat looks a LOT.`); }
      await next();
      say(`Three drinks in, the donations start. Her phone reads them out loud in that robot voice.\n\n🔊 "Five dollars from xX_Gremlin_Xx: KISS HIM. (and burp)"`);
      i = await choose([`Lean in for the kiss`, `"Chat can't make you do that."`]);
      if (i === 0) { chat += 2; await burpPanel(`Sammi turns the camera on the two of you, closes her eyes and puckers up. "For the stream," she says. Chat loses its mind. She leans in for the kiss…`, `…and right as your lips meet: "BUUURP~!" Long, fizzy, cherry-cola-and-rum, straight into your mouth. The table next to you turns round. Chat spams 🐸🐸🐸. "Gotcha," she says, and kisses you properly anyway.`, 'big');
        delta('sanity', -4); try { if (N()) N().add(6); } catch (e) {} say(`"Content," she says, wiping her mouth. "That's called content." (🧠 −4)`); }
      else { chat -= 1; delta(ID, 1); say(`"Chat CAN'T make me do that," she agrees, out loud, for the stream. Then, ten seconds later, she leans in anyway.`); await next();
        await burpPanel(`She tilts the phone away, puckers up, eyes half shut. A real kiss, off camera. Just for you…`, `…soft, sweet, and right at the end: "burp~." Small and warm, right into your mouth. She giggles. "That one's off the record."`, 'mid'); }
      await next();
      // 🍳 chat orders her food (each one makes the sit at the end harder; you can talk her out of it)
      const FOODS = rnd([[0, 1], [0, 2], [1, 2]]).map(k => [
        { ask: `💬 "does the bar have DEVILED EGGS??" · "deviled eggs for the chair" · "EGGS EGGS EGGS"`, yes: `They do. Sammi eats the whole plate on stream, six of them, one after the other, holding eye contact with you the entire time. Chat counts along. "Protein," she says.`, no: `"…Chat, I'm not eating eggs at a bar." Chat boos. She sneaks one anyway when they're not looking. Just one.`, gas: 1, smell: 1, tag: 'the deviled eggs' },
        { ask: `💬 "chili cheese fries" · "with the BEANS" · "large. LARGE."`, yes: `A mountain of chili cheese fries arrives, beans and all. She finishes it, licks her fingers at the camera, and lets out a little burp that chat clips immediately.`, no: `"Chat, I'm wearing a WHITE top." She orders onion rings instead. Chat accepts the compromise. Mostly.`, gas: 1, smell: 0, tag: 'the chili beans' },
        { ask: `💬 "PICKLED EGG" · "from the big jar on the bar" · "do it do it do it"`, yes: `The bartender fishes one out of the big murky jar behind the bar. Sammi eats it in two bites, gags a little, and then eats a second one out of spite. Chat is in tears.`, no: `She looks at the jar. The jar looks back. "No. Absolutely not. Chat, I have limits." Chat does not believe her.`, gas: 0, smell: 1, tag: 'the pickled eggs' }][k]);
      window.__sammiFood = { gas: 0, smell: 0, tags: [] };
      for (const f of FOODS) {
        sayAs('Chat', f.ask); await next();
        say(`Sammi looks at the menu. Then at you. "Chat's buying… should I?"`);
        const a = await choose([`"Go on, eat it."`, `"Maybe don't."`]);
        if (a === 0) { chat += 1; window.__sammiFood.gas += f.gas; window.__sammiFood.smell += f.smell; window.__sammiFood.tags.push(f.tag); say(f.yes); }
        else say(f.no);
        await next();
      }
      say(`Near the end she turns the camera off. For one whole minute, the first time all night. She just looks at you, a bit drunk, a bit pink.\n\n"…This is actually fun. Don't tell anyone." Then she flips it back on. "Okay, chat, we're going home. Not like that. Shut up."`);
      delta(ID, 3); await next();

      // 2) back at hers, in her pyjamas: chat rates the date
      window.__sammiAt = null; window.__sammiDate = 0; S.loc = 'h_' + ID; S.night = ID;
      try { G('renderAll')(); } catch (e) {}
      chat = Math.max(1, Math.min(10, chat + Math.floor(Math.random() * 3)));
      say(`Back at hers. She's changed into her tank top and sleep shorts in about four seconds, the stream's up on her big monitor and her headphones are back on. "Chat. Rate the date. One to ten. Be honest. Be NICE."`);
      await next();
      sayAs('Chat', `📊 POLL: Rate the date → ${chat}/10 · ${chat >= 8 ? '"W DATE" "marry him" "he waved 😭"' : chat >= 5 ? '"solid" "mid but cute" "the burp tho"' : '"he\'s trying" "ratio" "be nicer chat"'}`);
      delta(ID, chat >= 8 ? 5 : chat >= 5 ? 3 : 1); await next();
      say(`"Okay. Okay okay okay. New poll. What does the chair do next?" She's already sitting down. On you. You're the chair.`);
      await next();
      sayAs('Chat', `📊 POLL: "Gaming chair for one match" (58%) · "sniff test" (25%) · "FART IN HIS MOUTH" (17%)`); await next();
      sayAs('Chat', `💬 "FART IN HIS MOUTH" · "FART IN HIS MOUTH" · "FART IN HIS MOUTH" · 📊 the poll flips: "FART IN HIS MOUTH" 71%`); await next();
      // 3) consent, mid-stream
      say(`Sammi mutes her mic. She leans down, out of frame, and for a second she's actually sober.\n\n"Hey. Chat's being chat. Is this okay? You can say no. I mean it."`);
      const yes = (await choose([`"Yeah. Do it."`, `"No."`])) === 0;
      if (yes) { say(`She unmutes. "Chat. He said yes." The chat explodes so hard the stream lags. She settles in, gets comfy, and puts the controller in her lap. "One match. Then we'll see."`); }
      else { say(`She unmutes. "Chat, that's a no. Next poll." Someone types "boooo". She bans him. You both laugh. "One match," she says, settling in. "Normal one."`); }
      await next();

      // 4) the date sit: one match… and then the sub-train
      const nExt = Math.max(1, Math.min(Math.round((CONFIG.sit.max - CONFIG.sit.base) / CONFIG.sit.step), 1 + Math.floor(tolLvl() / CONFIG.ext.per_tol) + Math.floor(Math.max(0, lungCap() - 100) / CONFIG.ext.per_lung)));
      let extDone = 0, mouthDone = !yes, mouthWarn = false, iv = null, foodMsg = !(window.__sammiFood && window.__sammiFood.tags.length);
      iv = setInterval(() => { try {
          const Z = G('ZK'), P = window.__zkPriv; if (!Z || Z.done || !P || Z.phase !== 'sit') return;
          if (!foodMsg && (P.sit || 0) >= 6) { foodMsg = true; try { G('zkMsg')(`🍳 ${window.__sammiFood.tags.join(' and ')} ${window.__sammiFood.tags.length > 1 ? 'have' : 'has'} arrived. Chat: 💬 "OH NO" "the EGGS" "he's done for" "F"`); } catch (e) {} }
          if (!mouthDone && !mouthWarn && (P.sit || 0) >= 14) { mouthWarn = true;
            try { G('zkWarn')(1); } catch (e) {}
            try { G('zkMsg')(`⚠️ Sammi lifts up off you. Chat goes silent. She looks down, lines herself up over your face. "Open wide," she says. "3… 2…"`); } catch (e) {}
            mouthBanner(`⚠️ Open wide…`, `Sammi's lining up over your mouth`, 0); }
          if (!mouthDone && (P.sit || 0) >= 18) { mouthDone = true;   // the consented moment
            mouthBanner(`💨 RIGHT IN THE MOUTH`, `She drops. It's huge, it's endless, and it all goes straight down. Lungs: 🟢 full`, 1);
            const k = window.__zkDmg; window.__zkDmg = CONFIG.mouth.dmg; try { G('zkFart')(); } finally { window.__zkDmg = k; }
            if (Z.lp51) Z.lp51.P = 100;
            try { if (!(G('SET') || {}).infSan) S.sanity = Math.max(1, (S.sanity || 0) - CONFIG.mouth.sanity); } catch (e) {}
            try { if (N()) N().add(CONFIG.mouth.nausea); } catch (e) {}
            try { G('zkMsg')(`🛑 She lifts, lines up, and drops: right over your open mouth. It's huge. It's endless. Your lungs go green to the bottom. Chat: 💬 "HE TOOK IT" "LEGEND" "clip it clip it clip it" 💸💸💸`); } catch (e) {} }
          if (extDone < nExt && (P.sit || 0) >= P.limit - 3) { extDone++; P.limit += CONFIG.sit.step;
            try { G('zkMsg')(rnd([`🔊 "+10 s! xX_Gremlin_Xx: KEEP GOING" · Sammi: "…chat says one more round. Sorry. Not sorry."`, `🔊 "SUB TRAIN! +10 seconds!" · Sammi doesn't even look down. "You heard 'em."`, `🔊 "+10 s: 'the chair can take it'" · Sammi pats your head without looking. "Chair can take it."`, `🔊 "+10 s from a mod" · "Even the MODS are on it. Unbelievable."`])); } catch (e) {}
            try { G('zk41Tag')(`⏱️ +${CONFIG.sit.step} s (now ${Math.round(P.limit)} s)${binding() ? ' · you agreed to keep sitting' : ''}`, 'bad'); } catch (e) {} }
        } catch (e) {} }, 100);
      let r = null;
      try { r = await G('v433sit')(ID, 'h_' + ID, { src: 'sammidate', limit: CONFIG.sit.base, title: '🎮 Sammi: one match (chat is watching)', intro: `Sammi sits down on you like you're her gaming chair, controller in hand, chat on the big screen. "One match," she says. Chat has other ideas. ${binding() ? 'You agreed to keep sitting: she won\'t get up until chat\'s timer runs out.' : 'Tap out any time (Esc). Chat will boo.'}` }); }
      finally { clearInterval(iv); window.__sammiFood = null; }
      if (S.ended) return { mins: 0 };
      const won = !!(r && r.win);
      // 5) the payout
      const cut = CONFIG.pay.base + CONFIG.pay.perExt * (won ? extDone : Math.max(0, extDone - 1));
      say(won ? `The match ends. The timer ends. Chat goes absolutely insane. Sammi gets up, finally, and looks down at you, wrecked on her floor. "${extDone}… ${extDone} extensions. Chat, he did ALL of them." She's grinning like she won a tournament. "You're in the stream title tomorrow. Non-negotiable."`
        : (window.__zkLast || {}).cr ? `Everything goes dark somewhere in the sub-train. You come round on her floor with Sammi fanning you with a mousepad and chat, for once in its life, completely silent. "…Chat, he's okay. He's okay." Then, quieter, to you: "Don't do that to me." She doesn't end the stream, but she does turn the camera to the wall.`
        : `You tap out. Chat boos like it's a sports bar. Sammi gets up right away. "Chat, shut up, he did great." She hands you a cold energy drink. "You did great. Chat's just greedy."`);
      delta(ID, (yes ? CONFIG.hearts.yes : CONFIG.hearts.no) + CONFIG.hearts.perExt * extDone);
      await next();
      say(`She checks the donations and whistles. "Okay, chair. Your cut's ${cut} m. You earned it."`);
      i = await choose([`"I'll take it."`, `"Keep it. It's your stream."`]);
      if (i === 0) { try { S.money = (S.money || 0) + cut; } catch (e) {} say(`"Good. You earned it, chair." She transfers it before you can change your mind. (💰 +${cut} m)`); }
      else { delta(ID, CONFIG.hearts.keep); say(`She goes quiet and pink. "…Shut up. Fine." She looks at the screen, not at you. "But I'm buying the energy drinks next time." (❤ +${CONFIG.hearts.keep})`); }
      await next();
      S.flags = S.flags || {}; S.flags[ID + '_date'] = 1;
    } catch (e) { warn('date', e); }
    finally { window.__sammiDate = 0; window.__sammiAt = null; if (S.loc === 'bar') S.loc = loc0; }
    return { mins: 240 };
  }

  /* ---------- hooks ---------- */
  let tries = 0;
  (function install() {
    const ok = typeof G('dateEv') === 'function' && typeof G('whereAt') === 'function' && typeof G('outfitOf') === 'function' && G('GIRLS') && G('GIRLS')[ID] && installArt();
    if (!ok) { if (tries++ < 120) setTimeout(install, 500); return; }
    // the game's 💕 date button (❤80 + a 📱 permit) runs her stream date
    const _de = G('dateEv'); window.__sammiDateEv = function (g) { if (g === ID) { try { if (S.inv && S.inv.pozwolenie > 0) S.inv.pozwolenie--; } catch (e) {} return streamDate(); } return _de.apply(this, arguments); }; (0, eval)('dateEv=window.__sammiDateEv');
    // she's at the bar with you during the date, in her date outfit
    const _w = G('whereAt'); window.__sammiWhere = function (g) { if (g === ID && window.__sammiAt) return window.__sammiAt; return _w.apply(this, arguments); }; (0, eval)('whereAt=window.__sammiWhere');
    const _of = G('outfitOf'); window.__sammiDateOf = function (g) { if (g === ID && window.__sammiDate && G('IMG')['fb_' + ID + '_date']) return 'date'; return _of.apply(this, arguments); }; (0, eval)('outfitOf=window.__sammiDateOf');
    const _ss = G('sleepScene'); if (typeof _ss === 'function') { window.__sammiSleep = function (g) { if (g === ID) hygFix(); return _ss.apply(this, arguments); }; (0, eval)('sleepScene=window.__sammiSleep'); }
    // after the first date: another one at her flat in the evening (needs a 📱 permit)
    const _ra = G('renderActions'); window.__sammiDateRA = function () { const r0 = _ra.apply(this, arguments);
      try { if (!hasS() || S.ended || S.loc !== 'h_' + ID || !(S.flags && S.flags[ID + '_date'])) return r0; const box = document.getElementById('actions'); if (!box || document.getElementById('aSammiDate')) return r0;
        const h = (S.min || 0) / 60, permit = !!(S.inv && S.inv.pozwolenie > 0), d = S.daily || {};
        if (h < 18 || h >= 22 || d.sammiDate || !G('present')(ID)) return r0;
        const wait = DATE_CD - ((S.day || 0) - (S.sammiLastDate != null ? S.sammiLastDate : -99));
        const b = document.createElement('button'); b.id = 'aSammiDate'; b.className = 'act'; b.setAttribute('data-noi18n', '');
        b.textContent = wait > 0 ? `📱 Another IRL stream date (she's free again in ${wait} day${wait > 1 ? 's' : ''})` : permit ? '📱 Another IRL stream date (bar → hers)' : '📱 Another IRL stream date (needs 📱 a date permit)'; b.disabled = !permit || wait > 0;
        b.onclick = () => G('act')(async () => { (S.daily = S.daily || {}).sammiDate = 1; try { S.inv.pozwolenie--; } catch (e) {} return streamDate(); }, 0); box.appendChild(b); } catch (e) {}
      return r0; }; (0, eval)('renderActions=window.__sammiDateRA');
    try { const OUTN = G('OUTN'); if (OUTN && !OUTN.date) OUTN.date = '💕 Date night'; } catch (e) {}
    const _c = G('cond'); if (typeof _c === 'function') { window.__sammiCond = function (g) { const r = _c.apply(this, arguments);
        try { const F = window.__sammiFood; if (g === ID && F && r) { const o = Object.assign({}, r); o.gas = Math.min(5, (o.gas || 0) + F.gas); o.smell = Math.min(4, (o.smell || 0) + F.smell); return o; } } catch (e) {}
        return r; }; (0, eval)('cond=window.__sammiCond'); }
    window.SAMMI_DATE = { streamDate, CONFIG };
  })();
})();
