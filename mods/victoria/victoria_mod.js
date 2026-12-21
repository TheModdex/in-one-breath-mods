/* =====================================================================================
   VICTORIA — dateable heroine mod for "In One Breath" (v49.87 / v50)
   Victoria Sieger, 35. Front desk at the IronHer gym — the same gym where Rin trains people.
   Fifteen years ago she was the captain of her high-school volleyball team (Rin was her setter).
   Now she sits behind a desk all day, she's put on weight, and she's sensitive about it.
   Sweet, warm, apologetic — especially about her farts. She is NOT on a diet and she doesn't
   need one; suggesting it hurts her.

   WHAT'S DIFFERENT ABOUT HER (full details in README_Victoria_mod.txt)
   - 💙 CONFIDENCE (0-100, the pill at the top). Slow to build, quick to knock down.
       · Low (<34): frantic and sorry — lifts off you constantly, holds her farts in (smaller), short sits.
       · Mid: apologetic but trying.
       · High (67+): owns it — never lifts (not even for air), no panic, longer sits, stops holding back.
   - 😳 PANIC after her farts (below 67): 1 = 💛 reassure, 2 = 😏 tease.
   - 👃 her farts get WORSE (smell) over her shift; volume stays modest until she's confident.
   - 🛎️ the gym is split: front desk (Victoria) / gym floor (Rin, who drifts over now and then).
   - 🏐 Volleyball rally (from ❤10). 🏆 Gym Rivalry vs Rin: ask her Thursday-Sunday (from ❤25);
     the less confident she is, the likelier she says no.
   - 💺 She can turn up in the Living Chair job once you've met her.
   - 🏋️ At 90+ confidence she can take Rin's place in the gym Workout (needs her 4 workout pictures).
   - Tap out (Esc) always works.

   SCHEDULE (0 = Monday)
   - Mon-Fri 8:00-16:00 front desk at the gym (work clothes). Mon/Wed 16:30-18:30 working out
     (gym clothes). Tue 16:30-18:30 park. Thu 17:30-20:00 gym (Rivalry night). Fri 17:00-19:00 bistro.
   - Sat 10:00-12:00 pool (confidence 50+) or the mall; Sat 14:00-16:00 park. Sunday at home.
   - Her flat (address at ❤45): she's in pyjamas there.

   INSTALL: next to the game's .html, add before </body> (after the other mods is fine):
       <script src="victoria_mod.js"></script>
   ===================================================================================== */
/* Pictures for this mod are in victoria_art.js — load it BEFORE this file (mods.js does that for you). */
(function () {
  'use strict';
  if (window.__victoriaMod) return;
  window.__victoriaMod = 1;
  const ID = 'victoria', RIN = 'lana';
  const G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const log = (...a) => { try { console.log('[Victoria mod]', ...a); } catch (e) {} };
  const warn = (...a) => { try { console.warn('[Victoria mod]', ...a); } catch (e) {} };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const clone = (v) => JSON.parse(JSON.stringify(v === undefined ? null : v));
  const hasS = () => typeof S !== 'undefined' && !!S;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- CONFIG ---------- */
  const CONFIG = {
    workplace: 'silownia',  // where her front desk is ('silownia' = the gym). Try 'ksiegarnia' for the bookshop instead.
    conf: {
      start: 30,            // confidence on a new game
      poolAt: 50,           // she goes to the pool on Saturdays from here
      rivalryAt: 40,        // the weekly Gym Rivalry opens from here
      intensityAt: 60,      // her pyjama night can turn into the Intensity minigame (with ❤61)
      liftRate: 0.16,       // nervous lifts per second at confidence 0 (none from 'high' up)
      careAir: 22,          // below this much air she lifts to let you breathe (unless she's very confident)
      panicWindow: 4,       // seconds you have to answer her panic prompt
      reassure: 1.5, teaseHigh: 1.5, teaseLow: -8, ignore: -2, teaseAt: 55,
      reassureCap: 3,       // the most confidence reassurance can add in one sit
      gainSlow: 130,        // gains shrink as she climbs: × (1 − confidence/130) (min ×0.2)
      high: 67,             // 'high' confidence: no lifts at all, no panic, longer sits, holds nothing back
      bold: 1.6,            // extra fart size at 100 confidence (from 'high' up)
      sitWin: 0.5, sitTap: -1 // confidence after one of her sits (you lasted / you tapped out)
    },
    // her farts aren't big — they're BAD. Volume/bloat stays modest all day (0-5 scale);
    // the smell climbs over her shift and is room-clearing by the time she clocks off (0-4 scale, 4 = 'inhuman').
    gas: { min: 1.8, max: 2.5, smellMin: 1.6, smellMax: 4.0 },
    // the gym is split in two: the front desk (lobby) and the gym floor. Rin works the floor and sometimes drifts over.
    gymZones: true, rinDropChance: 0.3 /* per 30 game-minutes you spend at the desk */, rinDropsPerDay: 2, zoneMins: 2,
    sitLimit: 50,           // seconds her own sits last
    rally: { balls: 12, need: 8, unlock: 10, zone: 0.24, time: 1.35, reward: { win: 4, lose: 1 }, conf: { win: 2, lose: 0 }, coolSit: 30 },
    // the Rivalry: ask her Thu-Sun (days 3-6), once a day, once a week if she says yes. The lower her confidence, the likelier she says no.
    rivalry: { days: [3, 4, 5, 6], from: 9, to: 21, minAffection: 25, accept: [10, 85] /* confidence where she says yes 5% … 95% of the time */, rinRally: [7, 10], rinWallSit: [40, 62], sitBuffer: 14, boltLoss: 8, gasTime: 32,
      sniffWindow: 2.6, tiers: { mild: 1, distinct: 2, strong: 3, toxic: 5, deadly: 10 }, reward: { win: 6, lose: 1 }, conf: { win: 5, lose: -3 } },
    // the gym Workout minigame: at max confidence Victoria can take Rin's place (needs her 4 workout pictures, see README)
    gymCameo: { at: 90, affection: 60, chance: 0.35 },
    exportButton: true,   // a button at the gym that saves the workout pictures (hidden once her workout pictures are in)
    // 🛎️ Under the desk: hide under her desk chair during her shift while members check in
    desk: { unlock: 15, time: 80, gap: [7, 12], stay: [4.5, 6.5], noise: 22, fartSus: 14, decay: 3, reward: { win: 5, perGuest: 0.5, caught: 1, tap: 1 }, conf: { win: 1.5, caught: -4 } },
    // your own pictures instead of the built-in ones: a file next to the game's .html, by picture name, e.g.
    //   art: { zk_victoria_home: 'my_pyjama_sit.png' }
    art: {
    }
  };

  /* ---------- her lines ---------- */
  const VI = {
    name: 'Victoria', full: 'Victoria Sieger', age: 35, job: 'front desk, IronHer gym (ex volleyball captain)',
    skin: '#f2c6ae', hair: '#7a5240', eyes: '#8a8a3a', outfit: '#8aa6d6', trim: '#c9b28c', style: 'pony', top: 'shirt',
    desc: `Victoria Sieger, thirty-five. Front desk at the IronHer gym — she scans membership cards, sells protein bars she never eats, and sits for eight hours a day. Fifteen years ago she was "Captain Sieger", the outside hitter everyone was scared of; Rin was her setter and has never quite let it go. Since then: a desk job, a few years, a few sizes. She still wears her old team shirts at home and still owns her knee pads. Brown ponytail, glasses, a laugh that arrives before the joke does. Kind to everyone except herself. She apologises for everything — the weather, the queue, and especially the farts. They're never loud, never big — she's spent fifteen years learning to let them out quietly — but a day on a desk chair turns them into something genuinely room-clearing, and she knows it. She doesn't want to lose weight. She wants to stop being sorry about it.`,
    likes: { koc: 2, czekolada: 2, kwiaty: 2, herbata: 1, maslo: 1, wino: 1, pioro: 0, kalkulator: 0, mietowki: 0, shaker: -1, f_brokuly: -1, odswiezacz: -2, f_fasolka: 1, f_jajka: 0 },
    greet: [`Victoria looks up from the front desk and lights up. "Hi! Hi. Sorry — hi. Card? No, you don't need a card, I know you."`, `"Oh, it's you!" Victoria pushes her glasses up her nose. "Sorry, I'm a mess today. I'm always a mess. Hi."`, `Victoria waves with both hands, knocks a stack of flyers off the desk, and apologises to the flyers.`, `"Hey you." Victoria smiles — the real one, the one that reaches her eyes. "I was hoping you'd come by."`, `"Don't look at the clock, I've been sitting since eight. Everything's… compressed." She winces. "Sorry. Hi!"`],
    fart: [`A small, squeaky one escapes the desk chair. Victoria freezes. "That was the chair. …It was not the chair. I'm so sorry."`, `A long, low rumble. Victoria goes red to the ears. "Eight hours on a chair does things to a person. Sorry. SORRY."`, `A loud one. A guy on the treadmill looks over. Victoria looks at the ceiling as if she might be able to leave through it.`, `A warm, heavy one. Victoria covers her face with both hands. "Please pretend you didn't hear that. Please."`],
    react: { good: `Victoria blinks at you. "You… didn't even flinch. Okay. You're nice. You're too nice."`, bad: `"Oh no, you're coughing. I'm sorry, I'm so sorry—"`, hold: `"Are you holding your breath because of me? …That's fair. That's completely fair."`, escape: `You step away. Victoria's smile wobbles. "No, no, go, it's — I'd leave too."` },
    talks: [
      { q: `Can I tell you something embarrassing? I still have my knee pads. In my car. Fifteen years.`, a: [[`Then let's use them.`, 9, `Her whole face changes. "Don't say that unless you mean it. I'll actually make you play."`], [`That's adorable.`, 6, `"Adorable. Great. That's what every former captain wants to hear." She's smiling anyway.`], [`Maybe it's time to let it go.`, -4, `"Yeah. Yeah, probably." She looks at the desk for a while.`]] },
      { q: `Rin keeps saying I should "get back in shape". She means well. I think.`, a: [[`You look great the way you are.`, 10, `Victoria stares at you like you've spoken another language. Then, quietly: "…Thank you. Nobody says that."`], [`Rin says that to everyone.`, 6, `"She does! She told a pensioner his calves were 'disappointing'." She laughs, relieved.`], [`I could help you with a meal plan.`, -6, `"Oh. Right. Yeah." The smile stays on her face, but it's empty now. "That's… nice of you."`]] },
      { q: `Do you think it's weird that I apologise for — you know. The farts. All the time.`, a: [[`You never have to apologise to me.`, 11, `Victoria lets out a breath she's clearly been holding for years. "Okay. I'll try. I'll probably still say sorry. Sorry."`], [`It's a little funny, honestly.`, 5, `"It IS a little funny." She snorts. "Rin calls me 'the foghorn'. Lovingly. I think."`], [`They are pretty bad.`, -5, `Victoria shrinks about two inches. "Yeah. I know. I'm sorry."`]] },
      { q: `I was captain. Captain Sieger. People used to be scared of my serve. Now people ask me where the toilets are.`, a: [[`I'd still be scared of your serve.`, 9, `"You should be." A flash of the old fire. "I could still put one through a wall. Probably. Maybe a door."`], [`You're still the captain to me.`, 10, `She has to look away for a second. "Don't. I'll cry at the front desk. That's against gym policy."`], [`At least it's a quiet job.`, -2, `"Yeah. Very quiet. Lots of sitting." She says it to the desk.`]] },
      { q: `My mum asked if I'm "seeing anyone" and then immediately asked if I've tried keto.`, a: [[`Your mum's wrong.`, 9, `"My mum's wrong," she repeats, like she's trying the words on. "That felt amazing. Again?"`], [`Are you? Seeing anyone?`, 7, `She goes pink. "…I might be. Ask me again in a week."`], [`Keto worked for my cousin.`, -6, `"Cool. Cool cool cool." Victoria types something on the computer that is clearly not anything.`]] },
      { q: `By four o'clock I'm basically a pressure cooker. Eight hours on a desk chair. Do you hate it when I come straight from work?`, a: [[`I like you straight from work.`, 10, `"That's either very sweet or very weird." She's beaming. "I'm going with sweet."`], [`I'll bring a fan.`, 4, `"Bring two." She laughs. "No — bring one. I'm trying to have self-respect."`], [`Maybe go home first.`, -3, `"Right. Yeah. Of course." She checks the time like it's done something wrong.`]] },
      { q: `Rin and I have a bet going. Some kind of rematch. I'm going to lose, aren't I.`, a: [[`Not if I'm there.`, 9, `"You'd come? Like, actually come and watch me?" She's already planning. "This weekend. Don't tell Rin I asked."`], [`You were the captain. She was the setter.`, 10, `Victoria sits up very straight. "I WAS the captain. She WAS the setter. Oh, she's going down."`], [`Probably, yeah.`, -4, `"Thanks." She tries to laugh. It doesn't quite work.`]] },
      { q: `Is it bad that I wear my old team shirt as pyjamas? It's from high school. It still fits. Mostly.`, a: [[`I bet you look great in it.`, 9, `"I look like a deflated mascot." Pause. "…A cute deflated mascot?"`], [`Show me sometime.`, 8, `Victoria turns the colour of the shirt. "That's — maybe. If you're good."`], [`Maybe buy a new one?`, -2, `"It's not about the shirt," she says, a little too quickly.`]] },
      { q: `When I sit on you and I get nervous and get up — does that annoy you?`, a: [[`Stay down. I've got you.`, 11, `Victoria swallows. "Okay." Then, firmer: "Okay. I can do that."`], [`It's nice that you check on me.`, 7, `"I just don't want to hurt you. Or gross you out. Or both." She smiles. "Mostly both."`], [`It's kind of a relief.`, 2, `"Ha. Yeah. Of course it is." She laughs it off, but she remembers.`]] }
    ],
    event: {
      t: `At her flat. One-bedroom, a little messy, a lot of cushions. On the shelf above the TV: one big tarnished trophy, a team photo, a deflated volleyball signed by twelve girls. In the photo, front and centre, a girl with a brown ponytail and a ferocious grin is holding the trophy over her head. Victoria takes it down, wipes the dust off with her sleeve and stares at it. "That's me. Captain Sieger. Regional champions." She laughs, shaky. "I don't know where she went. I look at her and I just feel… sorry. For everything. All the time." She looks at you. "Is she still in there? Be honest."`,
      a: [[`She never left. Let's go play.`, 12, `Victoria laughs — loud, sudden, the girl in the photo laughing. "Okay. Okay! Saturday. The court in the park. Bring your knees, Captain's orders." She puts the trophy back, then turns it so it faces the room.`], [`She's right here. And she's beautiful.`, 14, `Victoria puts the trophy down very carefully, as if it might break, and then she kisses you — quick, startled, like a serve she didn't know she had in her. "Sorry," she says. "No. Not sorry. Not even a little."`], [`Maybe if you got back in shape…`, -6, `Victoria's face closes like a door. "Right." She puts the trophy back on the shelf, facing the wall. "It's late. I should… it's late."`]]
    },
    date: `Victoria picks the date: the outdoor court in the park, then pizza. She shows up in her old team shirt with her knee pads on, apologises for the knee pads, then spends forty minutes destroying you at volleyball and apologising for that too. At some point she stops apologising. She dives for a ball she has no business reaching, gets it, ends up in the sand laughing so hard she can't get up. Over pizza she tells you every match of the 2006 season in order. On the walk home she takes your hand, and when a fart escapes her halfway down the street she doesn't say sorry. She says, "That one was a spike," and grins like the girl in the photo.`,
    ending: `Six months later Victoria is captain of the IronHer Thursday league team. Rin is her setter again ("temporarily," Rin insists). You're in the stands with a homemade sign that embarrasses her and that she secretly keeps. She still works the front desk; she still sits all day; she's still exactly the same size. What's gone is the apologising. After matches she comes home in her sweaty kit, drops onto the couch — onto you — with a sigh of pure victory, and when the inevitable happens she just pats your chest. "Good game, babe." The team photo on her shelf has a new one next to it. In both of them, she's grinning.`,
    fetish: true
  };

  // confidence change for specific talk / event answers (matched on the answer's reply text)
  const CONF_REPLY = new Map();
  VI.talks.forEach(t => t.a.forEach(([, v, txt]) => CONF_REPLY.set(txt, v >= 9 ? 2.5 : v >= 5 ? 1 : v >= 0 ? 0 : v <= -5 ? -8 : -3)));
  VI.event.a.forEach(([, v, txt]) => CONF_REPLY.set(txt, v >= 12 ? 8 : -15));

  const FILL = {
    TEND: { gas: [0.7, 0.8], smell: [1.5, 0.9] },
    MEALS: [['a granola bar at the desk and three coffees', 0.9, 0.9], ['the gym café\'s bean wrap (staff discount)', 1.2, 1.0], ['leftover pizza at the desk, hiding from Rin', 1.1, 1.1], ['a protein bar she bought out of guilt, then crisps', 1.0, 1.0]],
    HOURS: [7, 23], PITCH: 1.04, SRATE: 1.02, FBADJ: { s: 1, y: '0px' }, FACEPOS: ['50%', '12%', 2.3],
    LIBBASE: 45, HYGB: 72, SIDEC: ['#3a5a9a', '#1a2a4a', '#f0e6d8'],
    FOODLIKE: { f_fasolka: 1, f_shake: -1, f_brokuly: -1, f_cebula: 0 },
    GPREF: { sport: 3, jedzenie: 2, zart: 2, ksiazki: 0, praca: -1 },
    GCOMP: `"Me? Oh. Oh no. Thank you." Victoria goes red and has to look at the floor.`, GJEAL: `"Oh — no, it's fine, she's great, she's really pretty." Victoria smiles very hard.`, GFR: `Victoria: "Oh! Um. Yes. I mean — if you want. Yes."`,
    HOMEN: `Victoria's flat`, HOMED: `A cosy one-bedroom with too many cushions. A tarnished trophy above the TV, a team photo, a deflated signed volleyball, and a pile of knee pads by the door she keeps meaning to move.`,
    V40_WORK: 'silownia',
    TNH: { shoe: 'well-worn trainers', shoeL: 'old court shoes', couch: 'the squashy sofa (with a dent in her spot)', bath: 'Body wash that smells of coconut, a sports-tape roll on the sink and an old team towel.', laundry: 'gym leggings, a stack of oversized team T-shirts and a lot of sports socks' },
    DIET: { base: [0.15, 0.45], desc: 'granola bars and coffee at the desk, the gym café\'s bean wraps, pizza she hides from Rin, crisps',
      b: [['kawa_ciastko', 2], ['nic', 1]], l: [['kanapka_cebula', 1], ['fasolowa', 1]], d: [['fasolowa', 1], ['chili', 1], ['degustacja', 1]],
      wk: { 3: { d: 'chili' } }, wkd: 'Thursday: chili at the gym café before Rivalry night' },
    CYCHINT: { men: [`"Cramps. Desk chair. Bad combination. Don't ask."`], pms: [`"I'm fine. I'm FINE. I just want crisps."`], ovu: [`"I feel… good today? Weird. Good weird."`], fol: [`"Busy day at the desk. Everyone wants a locker."`] },
    HYGL: { low: [`Victoria smells of desk chair, coffee and a long shift. "Don't. I know. Sorry."`], fresh: [`Victoria smells of coconut body wash and fabric softener.`] },
    SHOWER: [`"A shower? Oh — yes, good idea, sorry, I've been sitting all day."`, `Victoria comes back in her old team shirt, hair damp. "Better? Better."`],
    OUTV: { yes: `"Oh! You want me to change? Okay. Give me a sec. Don't look. Okay you can look."`, no: `"Not today, sorry. I'm comfy."`, work: `"This is my work outfit. I know it's a lot of khaki."` },
    VISIT: { food: 'tost', act: 'film', ask: `"Your place? Oh! Yes. Can I bring snacks? I'm bringing snacks."`, yes: `"Seven? Seven. I'll be there at seven. Probably six fifty."`, no: `"Not tonight, sorry — I'm wiped."`, noGas: `"Oh — not tonight. Tonight I'd be a… hazard. Sorry."`,
      arrive: `Victoria arrives at six fifty with crisps, dip and an apology for being early.`, stink: `Victoria sniffs. "Is that me? Oh god, is that me already?"`, stinkBad: `"Can we open a window? For my dignity?"`,
      favFood: `"Peanut butter and banana toast? You remembered? Okay, I'm marrying you. Kidding. Sorry."`, okFood: `"This is lovely. Thank you. Sorry I ate all of it."`,
      favAct: `You watch an old volleyball final on YouTube. Victoria narrates every rally and stands up twice.`, okAct: `Halfway through the film Victoria falls asleep against you, glasses crooked. At some point she lets one rip in her sleep and doesn't wake up.`, leave: `"This was so nice. Text me. No, I'll text you. Sorry. Bye!"` },
    EXV: { style: 'shy', accept: `"Okay. I had the bean wrap. You've been warned. Officially."`,
      lines: [`"Sorry!"`, `"That one was bad, wasn't it. Be honest."`, `"Desk chair. It's all the desk chair."`, `"Okay that one I'm not sorry for. A little sorry."`, `"Are you okay? Blink twice."`, `"Captain's privilege."`], end: `"That's — I think that's everything. Probably." She helps you up. "Thank you. Sorry. Thank you."` },
    SURP: { knock: `A text: "Hi!! Are you home? I'm outside. Sorry. Is that weird?"`, ext: `"I brought crisps."`, notice: `"Your light's on! Hi! Sorry."`, away: `A sticky note on your door: "Came by!! Missed you. — V 🏐"`, bad: `"Oh. Okay. Sorry."`, hidden: `"…I'll go. Sorry."` },
    FAINTG: { d: 1, e: 4, t: `You come round with Victoria fanning you with a gym flyer, nearly in tears. "Oh thank god. I'm so sorry. I'm SO sorry. Water? Do you want water?"` },
    NIGHT: { yes: `"Stay? Oh. Yes. Sorry — yes."`, no: `"Not tonight, sorry — early shift."`, low: `Victoria reads a sports biography in bed and keeps telling you facts from it.`, mid: `Victoria sets three alarms and still looks worried about oversleeping.`, midYes: `"Okay. Come here."`,
      high: `Victoria falls asleep in her team shirt with her head on your chest, snoring softly.`, playOk: `"Ten more minutes."`, cuddle: `Victoria melts against you. "This is nice. Is this nice? It's nice."`, refuse: `"Not tonight, sorry."`, refuseSoft: `"Tomorrow? Sorry."`,
      after: `"Breakfast? I make very good pancakes. Not healthy. Very good."`, fade: `Victoria's breathing slows. She murmurs something about a serve.`, sleepNow: `"Night night."`, cuddleSleep: `Victoria sleeps curled around you like a big warm cushion.`, couch: `You take the sofa. Victoria brings you three blankets and apologises for the sofa.`,
      sleepFart: `Victoria, asleep, lets out a long rumble, mumbles "…sorry…" and keeps sleeping.`, sit: `"Mm. Sleep."`, slide: `"Mm. Sleep."`, stop: `"Night!"`, playLines: [`"One more chapter."`], sleepLines: [`"…mine… my ball…"`, `"…sorry…"`, `"…spike it…"`],
      mornLow: `Victoria is already up, making pancakes in her team shirt, humming.`, mornHigh: `Victoria is still in bed, hair everywhere, glasses on the floor. "Morning. Sorry about… everything that happened overnight."` },
    V30: { flirt: [`"Is it hot in here or is it just— oh no, I said that out loud." Victoria laughs before she even finishes.`, `Victoria straightens your collar. Then straightens it again. "Sorry. Captain habit. Team has to look sharp."`, `"You know, I used to be scary. On the court. Now I just get nervous when you smile at me."`], ffProp: `Victoria glances back over her shoulder, pink-cheeked. "I've been sitting on this all day. Want it… closer? You can say no!"`, bedProp: `Victoria flops face-down on her sofa. "Okay, little one. Eight hours at that desk. My lower back is begging. Massage?"`, bedAsk: `You ask Victoria if she'd lie on her stomach so you could… walk around a bit.`, bedYes: `"Oh, you're SWEET. Yes. Please. Yes." Victoria lies face-down. "Mind the knee pads, they're on the floor somewhere."`, bedNo: `"Not tonight, sweetheart. I just want to sit here with you."`, bedEnd: `Victoria stretches and groans happily. "Best physio I've had in fifteen years. And the cheapest."`, z: { sheet: `The sofa cushion is warm and smells of coffee and Victoria. She stretches out next to you like a big, soft mountain range.`, back: `Victoria's back, stiff from the desk chair. "Higher… oh, there. THERE."`, butt: `"Hey! Restricted area!" Victoria laughs, and the whole landscape wobbles.`, thighs: `Two broad hills, still strong under the softness. "Careful, they're ticklish."`, calves: `"Ooh. Volleyball calves. They remember."`, feet: `Victoria's feet, after a whole shift in trainers. "Oh no. I'm so sorry."` }, tickle: `"HAHA no! Not there!" Victoria nearly kicks you across the room.`, shift: `Victoria sighs and starts rolling onto her side. "Ow, my shoulder…"`, wiggle: `Victoria wiggles on purpose. "Hold on, rookie!"`, fadeAsk: `Victoria looks back at you, a little shy. "Would you… grow back? And stay close?"`, fade: `Victoria switches off the lamp. "Come here." The rest of the night is just yours.`, arrive: `"Come in, come in! Sorry about the mess. And the cushions. And the knee pads."`, arriveHot: `Victoria is on the sofa in her team shirt. "Hi. I've been sitting all day. Brace yourself."`, stayYes: `"Stay! Yes. Stay."`, stayNo: `"Not tonight, sorry — I'm on at eight."`, morning: `You wake at Victoria's to the smell of pancakes and an apology from the kitchen.`, invite: `"Do you want to come over tonight? You can say no! Sorry. Do you?"`, decline: `"No, totally, that's fine. Sorry!"` }
  };

  /* ---------- her voice by confidence: 'low' (<34) frantic and sorry · 'mid' · 'high' (67+) owns it ---------- */
  const TL = {
    low: {
      sitFart: [`A small, strangled one — she tried SO hard to hold it. Victoria freezes. "No. No no no. I'm so sorry. I'm so sorry."`, `A quiet, wet-sounding one, right into your face. The smell arrives a second later and it is genuinely awful. Victoria makes a tiny noise of pure despair.`, `She clenches, fails, and a slow hiss escapes. "I'm disgusting. I'm DISGUSTING. Please don't look at me."`, `A muffled one. Victoria covers her face with both hands. "Eight hours on that chair. I'm so sorry. I'm so, so sorry."`],
      zkOpen: [`"Are you sure? You're sure? Okay. I'm so sorry in advance. For everything."`, `"I'll be quick. I'll be really quick. Tell me if it's too much. Please."`],
      zkUp: [`She's off you before you can blink. "Are you okay? Water? I'm so sorry."`, `"I'm sorry. I'm sorry. You didn't have to do that."`],
      tap: [`"I KNEW it. I knew it was too much. I'm so sorry—"`], blackout: [`You come to with Victoria crying and fanning you. "I'm SO sorry, I'm a monster, I'm so sorry—"`],
      survive: [`"You… stayed? Even after… all that?" She looks like she might cry.`], wrigHit: [`She jumps up instantly. "SORRY! Air! Here! Sorry!"`],
      deepOn: [`"Big breath! Sorry! Big breath!"`], deepOff: [`"Don't breathe right now. Trust me. Sorry."`], psFart: { 0: [`"Sorry!"`], 1: [`"Oh no. Oh NO."`], 2: [`"I can't hold it— SORRY—"`] },
      quipIdle: [`"Are you okay? You'd tell me, right? Promise?"`, `"Sorry. I'm heavy. I know I'm heavy."`, `"Tell me if it's too much. Please. Tap me."`, `She keeps half her weight on her knees, trembling with the effort of not crushing you.`, `"You can say no. You can always say no. Sorry."`, `"I'm so sorry about… you know. All of it."`],
      quipFart: [`"Sorry!"`, `"Oh no."`, `"I'm so sorry."`, `"Please forget that happened."`],
      gasp: [`"Oh no, are you okay?! I'm getting up—"`, `"Breathe! Sorry! BREATHE!"`], hold: [`"You're holding your breath because of me. That's fair. That's so fair."`],
      fart: [`A small squeak escapes the desk chair. Victoria goes white, then red. "That was— I'm so sorry. I'm so sorry."`, `Victoria clenches so hard she shakes. It escapes anyway: quiet, but the smell is unmistakable. She looks like she wants to die.`, `A tiny one. Victoria starts apologising to everyone in a three-metre radius.`],
      react: { good: `Victoria blinks at you. "You… didn't flinch? How? I'm so sorry."`, bad: `"Oh no, you're coughing. I'm so sorry. I'm so sorry—"`, hold: `"You're holding your breath. Because of me. Of course you are."`, escape: `You step away. Victoria shrinks. "No, go. I'd leave too. Sorry."` },
      V433F: [`"Sorry! Sorry. You okay? I'm so sorry."`], ZK_HER: [`"Okay. Lie down. Tell me if it's too much. I'm so sorry in advance."`, `"Is this okay? Are you SURE? Okay."`], AIML: [`"Sorry, sorry, sorry—"`, `"Don't breathe. I mean— sorry."`]
    },
    mid: {
      sitFart: [`A soft, long one. Victoria winces. "…Okay. That one was me. Sorry. Kind of."`, `A low rumble right into your face. "Desk-chair special. Sorry!"`, `A quiet one — the smell is anything but. "Oof. Yeah. Sorry. Breathe through it?"`, `"Oops." She doesn't get up, but she does go a bit pink.`],
      zkOpen: [`"Okay. Lie down. Sorry in advance — I've been sitting all day."`, `"Captain's coming down. Brace."`],
      zkUp: [`"You okay? You're okay. Thank you."`, `"That was — thank you. Sorry about the… you know."`],
      tap: [`"Too much? Sorry! Next time I'll go easier."`], blackout: [`You come to with Victoria fanning you. "Oh thank god. Sorry. Too much. Way too much."`],
      survive: [`"You survived me. That's… romantic? Is that romantic?"`], wrigHit: [`She lifts. "Air break! Sorry."`],
      deepOn: [`"Big breath! Good."`], deepOff: [`"Breathe now. Trust me."`], psFart: { 0: [`"Sorry!"`], 1: [`"Oh no."`], 2: [`"Brace. BRACE."`] },
      quipIdle: [`"This is weirdly relaxing. For me. Sorry."`, `She hums the team chant from 2006 under her breath.`, `"Rin would say I'm 'activating my glutes'. I'm not. I'm just sitting."`, `"I've been on a chair since eight. This is a nicer chair."`, `"You're very comfortable. Is that a weird thing to say?"`, `"Can I tell you a secret? I kind of like this."`],
      quipFart: [`"Sorry!"`, `"Desk lunch. Sorry."`, `"That was the chair. Okay, you're the chair. That was me."`, `"…Was that a five?"`],
      gasp: [`"You okay? Hang in there."`], hold: [`"Good idea. Hold it. Sorry."`],
      fart: [`A small, squeaky one escapes the desk chair. Victoria freezes. "That was the chair. …It was not the chair. Sorry."`, `A quiet one, then the smell. Victoria fans the air with a membership form. "Okay. Sorry. That's… sorry."`, `Victoria shifts on the chair, and a slow one slips out. She closes her eyes. "Please pretend you didn't notice that."`],
      react: VI.react, V433F: [`"You didn't flinch. Okay. Okay, I like you."`], ZK_HER: [`"Okay. Lie down. Sorry in advance."`, `"Captain's coming down. Brace."`], AIML: [`"Breathe it in? Sorry. I mean — you know."`]
    },
    high: {
      sitFart: [`A slow, deliberate one, right into your face. Victoria doesn't flinch. "Mm. Eight hours on a desk chair. All yours, babe."`, `A quiet one — and then the smell hits like a wall. Victoria wiggles, pleased. "Breathe it in. Captain's orders."`, `She leans back and lets one go without a word. Then: "That one was a SPIKE."`, `A long, low one. "I've been saving that since lunch. You're welcome."`],
      zkOpen: [`"Lie down. I've been sitting since eight and I'm not holding anything back today."`, `"On your back, rookie. Captain's sitting."`, `"Comfy? You won't be in a minute."`],
      zkUp: [`She takes her time getting up. "Good boy. Same time tomorrow?"`, `"See? Survived. I'm proud of you." She pats your cheek.`],
      tap: [`"Already? Hm." She smirks. "We'll build you up."`], blackout: [`You come to with Victoria sitting next to you, smug. "Too much woman for you. That's okay. We'll train."`],
      survive: [`"Look at you. Still breathing. Barely." She grins.`], wrigHit: [`"Hm? No. I'm comfy." She doesn't move.`],
      deepOn: [`"Big breath. You'll need it."`], deepOff: [`"Hold it. Trust me. Or don't."`], psFart: { 0: [`"Mm."`], 1: [`"Here it comes."`], 2: [`"Brace yourself, babe."`] },
      quipIdle: [`"Mm. You're the best seat in the building."`, `"I used to apologise for all this. Look at me now."`, `"You like the view? Me too."`, `"Rin can keep her squats. I've got this."`, `She settles her full weight down and sighs happily.`, `"I'm not getting up. Not for anything."`, `"Every curve, babe. All yours."`, `She drums her fingers on your chest, humming the team chant.`],
      quipFart: [`"Mm. That one's all mine."`, `"Not sorry."`, `"Captain's privilege."`, `"That's a five. Easy."`],
      gasp: [`"Breathe, babe. If you can."`, `"You're fine. You're fine. Mostly."`], hold: [`"Holding it? Cute. It'll still be there."`],
      fart: [`Victoria shifts on the desk chair and lets one go, slow and deliberate. She meets your eyes. "What? It's a gym. People sweat."`, `A long, quiet one. The smell reaches you a second later. Victoria smiles sweetly and scans the next membership card.`, `"Oops." She doesn't sound even slightly sorry. "Eight hours on this chair. It builds up."`],
      react: { good: `Victoria grins. "Didn't even flinch. Good. You're going to need that."`, bad: `"Coughing already? Rookie."`, hold: `"Holding your breath? Adorable. It'll still be here."`, escape: `You step back. Victoria laughs. "Run, then. I'll still be here."` },
      V433F: [`"Good game, babe."`, `"Same time tomorrow."`], ZK_HER: [`"Lie down. Captain's sitting."`, `"Comfy? You won't be."`], AIML: [`"Breathe it in. All of it."`, `"Not sorry."`]
    }
  };
  const GREET_HIGH = [`Victoria looks up from the front desk and smiles slow. "Well, look who it is. Card? You don't need a card. I know exactly who you are."`, `"Hey you." She leans on the desk, unbothered by anything. "I was hoping you'd come by."`, `"Don't look at the clock, I've been sitting since eight." She grins. "You know what that means."`];
  const GYM_VIC = {
    join: [`Scoot. Captain's sitting.`, `Mind if I spot you? From up here.`, `Don't stop on my account. Keep pushing.`, `Comfy seat. Keep going, babe.`],
    leave: [`Okay, breathe. You earned it.`, `That's enough. I'm proud of you.`, `Fine, I'll go stretch. Miss me.`],
    coach: [`Ten reps. I'll be watching.`, `Elbows in. Breathe on the push — when you can.`, `Rest's over. Push-ups, rookie. Rin taught me that one.`],
    fart: [`Oops. Not sorry. Keep lifting.`, `Eight hours at the desk. Breathe through it.`, `Don't you dare stop now.`]
  };

  const PANIC = {
    low: [`"Oh no. Oh no no no. I'm so sorry—"`, `"That wasn't— I mean it WAS, but— sorry!"`, `"Please don't say anything. Please. I'm so sorry."`, `"I'm disgusting. I'm sorry. I'm sorry."`],
    mid: [`"…Okay. That one was me. Obviously. Sorry."`, `"Desk-chair lunch. Sorry! Are you okay?"`, `"That was — yeah. Sorry. Kind of."`],
    high: [`"Oops. Not sorry. Okay, a tiny bit sorry."`, `"That one was a spike."`, `"Captain's privilege."`]
  };
  const REASSURE = {
    low: [`"R-really? You're not just saying that?" She settles back down, a little less tense.`, `"Okay. Okay. You're too nice." She stays down.`],
    mid: [`"You're sweet. Weirdly sweet, given… everything." She relaxes onto you.`, `She laughs, relieved, and settles in. "Thank you."`],
    high: [`"I know. I'm a delight." She wiggles, smug.`, `"Mm. Good answer." She gets comfortable.`]
  };
  const TEASE_HI = [`"Oh, you think that's FUNNY?" She plants herself firmly. "Captain's privilege. There's more where that came from."`, `"Rude." She laughs and sits down harder. "You'll pay for that one."`, `"Oh, it's on now." You feel her settle in with intent.`];
  const TEASE_LO = [`She shoots up off you, mortified, hands over her face. "I KNEW it. I'm disgusting—"`, `"Stop. Please." She scrambles off you, red to the ears.`];
  const IGNORE = [`She waits for you to say something. You don't. "…Right. Sorry."`, `"Okay. Silence. That's… fine. Sorry."`];
  const LIFTL = {
    low: [`She hops up an inch. "Sorry! Are you breathing? Breathe. Sorry!"`, `"Too much? Too much. Sorry." She lifts off you, flustered.`, `She lifts, checks your face, and winces. "Sorry. Air. Have some air."`],
    mid: [`"Air break!" She lifts, checks on you, settles back down.`, `"Breathe, babe." A quick lift, then she's back.`],
    care: [`She feels you struggling and lifts right away. "Hey — breathe. I've got you."`]
  };
  const RIN_CHEER = [`Rin, from the sidelines: "VICKY! Engage those glutes! You've GOT this!"`, `Rin: "That's my captain! Wait. Don't tell her I said that."`, `Rin claps once, very loudly. "Okay, legally I have to respect that."`, `Rin: "You're doing GREAT, buddy! Under there. Probably."`, `Rin: "Posture, Vicky! Even sitting! ESPECIALLY sitting!"`];

  /* ---------- wait for the game ---------- */
  function ready() { return ['zkFart', 'zkEnd', 'zkPick', 'v433sit', 'renderAll', 'renderActions', 'whereAt', 'act', 'say', 'outfitOf'].every(n => typeof G(n) === 'function') && G('GIRLS') && G('GIDS') && G('IMG'); }
  let tries = 0;
  function boot() {
    if (!ready()) { ++tries; if (tries === 600) warn('still waiting for the game to load…'); return setTimeout(boot, tries < 200 ? 50 : 250); }
    try { install(); log('loaded.'); window.__victoriaOK = 1; }
    catch (e) {
      warn('install failed', e); window.__victoriaErr = String(e && (e.stack || e.message) || e);
      try { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;max-width:520px;padding:10px 14px;border-radius:10px;background:#1f3a7a;color:#fff;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4)';
        d.textContent = '⚠️ Victoria mod could not start: ' + String(e && e.message || e).slice(0, 200) + ' — click to hide. (Details: browser console, Cmd+Option+J)'; d.onclick = () => d.remove(); document.body.appendChild(d); } catch (_) {}
    }
  }
  setTimeout(boot, 0);

  /* ==================================================================================
     💙 CONFIDENCE METER — a small reusable module (another character mod can do
        window.CONFMETER({ id: 'x', key: 'xConf', name: 'X', start: 30 }) )
     ================================================================================== */
  function makeConfMeter(o) {
    o = Object.assign({ start: 30, icon: '💙', color: '#5b8cff', label: 'Confidence' }, o);
    const get = () => { if (!hasS()) return o.start; if (S[o.key] == null) S[o.key] = o.start; return S[o.key]; };
    const set = (v) => { if (hasS()) S[o.key] = clamp(v, 0, 100); };
    const tier = () => { const c = get(); return c < 34 ? 'low' : c < 67 ? 'mid' : 'high'; };
    const pop = (v) => {
      try {
        const el = document.getElementById('cm_' + o.id); if (!el) return;
        const d = document.createElement('span'); d.className = 'cmPop ' + (v > 0 ? 'up' : 'dn'); d.textContent = (v > 0 ? '+' : '−') + Math.abs(Math.round(v));
        el.appendChild(d); setTimeout(() => d.remove(), 1500);
      } catch (e) {}
    };
    const add = (v, why) => {
      if (!v || !hasS()) return get();
      const a = get(); if (v > 0 && o.gainSlow) v *= Math.max(0.2, 1 - a / o.gainSlow);
      const b = clamp(a + v, 0, 100); S[o.key] = b;
      if (Math.round(b) !== Math.round(a)) { pop(b - a); render(); if (why) try { toast(`${o.icon} ${o.name}'s ${o.label.toLowerCase()} ${b > a ? '+' : '−'}${Math.abs(Math.round(b - a))} (${why})`); } catch (e) {} }
      (o.on || []).forEach(f => { try { f(a, b); } catch (e) {} });
      return b;
    };
    if (!document.getElementById('cmCss')) {
      const st = document.createElement('style'); st.id = 'cmCss';
      st.textContent = `.cmPill{position:fixed;left:50%;transform:translateX(-50%);top:54px;z-index:20050;display:flex;align-items:center;gap:8px;padding:5px 11px;border-radius:14px;background:rgba(18,22,36,.88);color:#eef2ff;font:600 12px/1.2 system-ui,sans-serif;border:1px solid rgba(160,180,255,.35);box-shadow:0 3px 12px rgba(0,0,0,.35);pointer-events:none}
.cmPill .cmBar{width:86px;height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden}.cmPill .cmBar u{display:block;height:100%;border-radius:5px;transition:width .4s}
.cmPill .cmX{opacity:.8;font-weight:500}.cmPop{position:absolute;right:10px;top:-6px;font:800 14px system-ui,sans-serif;animation:cmPop 1.4s ease-out forwards;text-shadow:0 1px 4px #000}.cmPop.up{color:#7dffb0}.cmPop.dn{color:#ff7d7d}
@keyframes cmPop{0%{opacity:0;transform:translateY(4px)}15%{opacity:1}100%{opacity:0;transform:translateY(-22px)}}`;
      document.head.appendChild(st);
    }
    function render() {
      try {
        let el = document.getElementById('cm_' + o.id);
        const show = hasS() && !S.ended && (typeof o.visible === 'function' ? o.visible() : true);
        if (!show) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.id = 'cm_' + o.id; el.className = 'cmPill'; el.setAttribute('data-noi18n', ''); el.innerHTML = `<span class="cmT"></span><span class="cmBar"><u></u></span><b class="cmV"></b> <span class="cmX"></span>`; document.body.appendChild(el); }
        const c = Math.round(get()), col = c < 34 ? '#ff8a8a' : c < 67 ? '#ffd27a' : '#7dffb0';
        el.querySelector('.cmT').textContent = `${o.icon} ${o.name}`;
        const u = el.querySelector('.cmBar u'); u.style.width = c + '%'; u.style.background = col;
        el.querySelector('.cmV').textContent = c;
        el.querySelector('.cmX').textContent = typeof o.extra === 'function' ? (o.extra() || '') : '';
        el.title = `${o.label} ${c}/100`;
      } catch (e) {}
    }
    return { get, set, add, tier, render, opts: o };
  }
  window.CONFMETER = window.CONFMETER || makeConfMeter;

  function install() {
    const GIRLS = G('GIRLS'), GIDS = G('GIDS'), IMG = G('IMG'), GUST = G('GUST');
    GIRLS[ID] = VI;
    for (const name in FILL) { const T2 = G(name); if (!T2) { warn('missing table', name); continue; } T2[ID] = clone(FILL[name]); }
    const WORKLOC = CONFIG.workplace;

    /* ---------- schedule (0 = Monday) ---------- */
    const VIC_WORK = [WORKLOC, 8, 16, [0, 1, 2, 3, 4], {}];
    const VIC_ANCH = [
      [[0, 2], 16.5, 18.5, 'silownia'],   // after-shift workout (gym clothes) — peak gas
      [[1], 16.5, 18.5, 'park'],
      [[3], 17.5, 20, 'silownia'],        // Thursday: Rivalry night
      [[4], 17, 19, 'bistro'],
      [[5], 10, 12, 'POOL'],              // the pool if she's confident enough, otherwise the mall
      [[5], 14, 16, 'park']
    ];
    const SCHED = G('SCHED');
    if (SCHED) SCHED[ID] = { work: VIC_WORK.slice(), anch: VIC_ANCH.map(a => [a[0].slice(), a[1], a[2], a[3] === 'POOL' ? 'basen' : a[3]]), free: [['silownia', 2], ['park', 1]] };
    const workNow = (d, m) => { const wd = wday(d), h = m / 60; return VIC_WORK[3].includes(wd) && h >= VIC_WORK[1] && h < VIC_WORK[2]; };
    function habit(d, m) {
      if (workNow(d, m)) return WORKLOC;
      const wd = wday(d), h = m / 60;
      for (const [ds, a, b, loc] of VIC_ANCH) if (ds.includes(wd) && h >= a && h < b) return loc === 'POOL' ? (CM.get() >= CONFIG.conf.poolAt ? 'basen' : 'galeria') : loc;
      return null;
    }
    { const _w = whereAt; whereAt = function (g, d, m) {
        if (g !== ID) return _w.apply(this, arguments);
        const a = habit(d, m); if (a) return a;
        const r = _w.apply(this, arguments); const st = hasS() && S.stay53 && S.stay53[ID];
        if (r === 'h_' + ID || (st && r === st.loc)) return r;
        return null;
      }; }
    if (typeof homeFree === 'function') { const _hf = homeFree; homeFree = function (g) { return g === ID ? (whereAt(ID, S.day, S.min) == null && S.min / 60 >= 7 && S.min / 60 < 23) : _hf.apply(this, arguments); }; }
    try { const EVG = G('EVGATE'); if (EVG) EVG[ID] = 'h_' + ID; } catch (e) {}

    /* ---------- tables in her voice ---------- */
    const V40T = G('V40T');
    if (V40T) V40T[ID] = {
      work: { q: `Welcome to IronHer! Sorry. I say that to everyone. You don't need to be welcomed, you're — hi.`, a: [[`Hi, Captain.`, 9, `She goes pink. "Don't call me that at work. …Do it again later."`], [`Busy day?`, 5, `"Eleven people asked where the toilets are. One guy asked twice."`], [`Do you ever get up?`, -2, `"Not really," she says, very quietly.`]] },
      morn: { q: `Pancakes? They're not healthy. They're very good. Sorry.`, a: [[`Never apologise for pancakes.`, 9, `"Okay. I won't. I'll apologise for the syrup instead."`], [`Yes please.`, 7, `"Yes!"`], [`Got anything lighter?`, -4, `"Oh. There's… fruit somewhere." She looks at the pancakes like they betrayed her.`]] },
      eve: { q: `I've been on that chair since eight. I'm… let's say pressurised. Still want to hang out?`, a: [[`Especially now.`, 9, `"You're a very strange person and I like you a lot."`], [`I'll open a window.`, 4, `"Fair." She laughs.`], [`Maybe tomorrow.`, -3, `"Sure! Yeah. Sorry."`]] },
      love: { q: `Can I ask you something stupid? What do you even see in me?`, a: [[`The captain.`, 12, `She doesn't say anything for a moment. Then she hugs you so hard your back cracks.`], [`Everything.`, 10, `"That's not an answer, that's cheating." She's smiling so much it looks like it hurts.`], [`You're comfy.`, 4, `"Comfy. Great. I'm a sofa." She laughs. "A loved sofa."`]] },
      night: { q: `Did I… during the night… was it bad?`, a: [[`I didn't notice a thing.`, 8, `"Liar. Sweet liar."`], [`Only a few times.`, 6, `"A FEW?" She hides under the duvet.`], [`It was like sleeping next to a tuba.`, -1, `"Okay, rude. Accurate. Rude."`]] }
    };
    const V433F = G('V433F'); if (V433F) V433F[ID] = { low: [`"Sorry! Sorry. You okay?"`], mid: [`"You didn't flinch. Okay. Okay, I like you."`], high: [`"Good game, babe."`] };
    const V43_FEEL = G('V43_FEEL'); if (V43_FEEL) V43_FEEL[ID] = [[`"I've been sitting since eight. I'm basically a pressure cooker."`, `She shifts on the chair and winces.`], [`"Bean wrap for lunch. Staff discount. Big mistake."`, `She pats her stomach, apologetic.`], [`"I feel good today? Weird. Good weird."`, `She smiles at nothing in particular.`]];
    const ZK40_HER = G('ZK40_HER'); if (ZK40_HER) ZK40_HER[ID] = { st: ['bean', 'bloat'], bh: 'linger' };
    const ZK_HER = G('ZK_HER'); if (ZK_HER) ZK_HER[ID] = [`"Okay. Lie down. Tell me if it's too much. Sorry in advance."`, `"Is this okay? Are you sure? Okay."`, `"Captain's coming down. Sorry."`];
    try { if (window.DLG52 && DLG52.L) {
      const SITFART = [`A small, squeaky one. Victoria freezes. "…Sorry. So sorry."`, `A long, low rumble, right into your face. "Eight hours on a desk chair does things to a person. SORRY."`, `A warm, heavy one. Victoria covers her face with both hands. "Please pretend that didn't happen."`, `A loud one. Victoria groans. "That one was a spike. Sorry."`];
      DLG52.L[ID] = { zkOpen: [`"Okay. Lie down. Sorry in advance."`], zkFart: SITFART, zkUp: [`"You okay? You're okay. Sorry. Thank you."`, `"That was — thank you."`, `"Sorry. Water?"`], wrigHit: [`She lifts right away. "Sorry! Air. Here."`], wrigMiss: [`"Oh — are you okay? Hold on—"`], deepOff: [`"Breathe now. Trust me."`], deepOn: [`"Big breath! Good. Sorry."`], tap: [`"Oh no. Too much. I'm so sorry."`], blackout: [`You come to with Victoria fanning you, nearly crying. "I'm so sorry—"`], survive: [`"You survived me. That's… romantic? Is that romantic?"`], open: { home: [`"Your place. Okay. Sorry about what happens next."`], her: [`"Couch. Lie down. I'm in my pyjamas, it's fine."`], gym: [`"Not on the mats! …Okay, on the mats."`], night: [`"Okay. Lights off. Don't judge."`], tiny: [`"Oh no, you're tiny. No. Sorry. No."`] }, psFart: { 0: [`"Sorry!"`], 1: [`"Oh no."`], 2: [`"Brace. Sorry. BRACE."`] } };
      const _zf = DLG52.zkFart; DLG52.zkFart = function (g, old) { if (g === ID && old == null) { const L = DLG52.L[ID]; old = rnd((L && L.zkFart) || SITFART); } return _zf.call(this, g, old); };
    } } catch (e) {}
    const AIML = G('AIML'); if (AIML) AIML[ID] = [`"Sorry, sorry, sorry—"`, `"Breathe it in? Sorry. I mean — you know."`];
    /* swap her lines to match her confidence (runs whenever it changes and at the start of every sit) */
    let tierNow = null;
    function applyTier(force) {
      let t; try { t = CM.tier(); } catch (e) { t = 'low'; }
      if (t === tierNow && !force) return; tierNow = t; const L = TL[t];
      try { VI.fart = L.fart.slice(); VI.react = Object.assign({}, L.react); VI.greet = t === 'high' ? GREET_HIGH.slice() : VI.greet0.slice(); } catch (e) {}
      try { if (window.DLG52 && DLG52.L) { const o = DLG52.L[ID] || {}; DLG52.L[ID] = Object.assign({}, o, { zkOpen: L.zkOpen, zkFart: L.sitFart, zkUp: L.zkUp, tap: L.tap, blackout: L.blackout, survive: L.survive, wrigHit: L.wrigHit, deepOn: L.deepOn, deepOff: L.deepOff, psFart: L.psFart, open: o.open, wrigMiss: o.wrigMiss }); } } catch (e) {}
      try { const V = G('V433F'); if (V) V[ID] = { low: TL.low.V433F, mid: TL.mid.V433F, high: L.V433F }; } catch (e) {}
      try { const Z = G('ZK_HER'); if (Z) Z[ID] = L.ZK_HER.slice(); } catch (e) {}
      try { const A = G('AIML'); if (A) A[ID] = L.AIML.slice(); } catch (e) {}
      try { const E = G('EXV'); if (E && E[ID]) E[ID].lines = t === 'high' ? [`"Mm."`, `"Not sorry."`, `"Captain's privilege."`, `"That one was a spike."`, `"Breathe it in, babe."`, `"Still with me?"`] : t === 'low' ? [`"Sorry!"`, `"I'm so sorry."`, `"Are you okay?? Sorry!"`, `"Please don't hate me."`, `"That one was bad. I know it was bad."`] : FILL.EXV.lines.slice(); } catch (e) {}
      try { if (window.SC_CHAT && SC_CHAT.QUIP) SC_CHAT.QUIP[ID] = { idle: L.quipIdle.slice(), fart: L.quipFart.slice(), gasp: L.gasp.slice(), hold: L.hold.slice() }; } catch (e) {}
    }
    VI.greet0 = VI.greet.slice();
    const RF51o = G('RF51');
    if (RF51o && RF51o.TH && RF51o.CH && RF51o.TURN && RF51o.L) { RF51o.TH[ID] = 55; RF51o.CH[ID] = 0.35; RF51o.TURN[ID] = 'turns around, apologising before anything has even happened.'; RF51o.L[ID] = { work: [`"Not at the desk! …Sorry."`], hers: [`"My couch, my rules. Sorry."`], yours: [`"Your place. Sorry in advance."`], out: [`"In PUBLIC? Oh no."`], tiny: [`"No. You're tiny. No."`], big: [`"Eight hours on a chair. Brace."`] }; }
    const DEFL = [`"Oh — not that, sorry."`, `"Maybe… not today? Sorry."`, `"Can we just hang out? Sorry."`]; let di = 0;
    const stub = (v) => typeof v === 'string' ? DEFL[di++ % DEFL.length] : Array.isArray(v) ? v.map(stub) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, stub(x)])) : v;
    for (const name of 'ZBL MKT TNR V27 DOM35 KD_TXT SL_TXT BDZ LIBGL'.split(' ')) { const T2 = G(name); if (!T2 || T2[ID] !== undefined) continue; const d = T2.lavender !== undefined ? T2.lavender : T2.kaja; T2[ID] = name === 'BDZ' ? clone(d) : stub(clone(d)); }
    'TEND MEALS HOURS VISIT PITCH SRATE FBADJ FACEPOS EXV SURP FAINTG DIET FOODLIKE LIBBASE NIGHT CYCHINT HYGB HYGL SHOWER SCHED GPREF GCOMP GJEAL GBANT GFR V30 HOMEN HOMED TNH OUTV SIDEC V40T V40_WORK ZK40_HER V43_FEEL V433F ZK_HER'.split(' ').forEach(name => { const T2 = G(name); if (!T2 || T2[ID] !== undefined) return; const d = T2.lavender !== undefined ? T2.lavender : T2.kaja; if (d === undefined) return; T2[ID] = stub(clone(d)); });
    try { if (window.STAY53 && STAY53.L) STAY53.L[ID] = { ok: `"Stay? Yes! Sorry. Yes."`, home: `"Your place? Okay!"` }; } catch (e) {}
    const LOCS = G('LOCS');
    if (LOCS) LOCS['h_' + ID] = { n: FILL.HOMEN, i: '🏐', img: 'mk_loc_h_' + ID, home: ID, g: ID, bg: 'radial-gradient(ellipse at 22% 20%,rgba(255,240,215,.9),transparent 40%),linear-gradient(180deg,#e9e2f4 0%,#d6cfe8 62%,#8a9ac4 62%,#6b7aa6 100%)', d: FILL.HOMED + ' (needs ❤ 45; she has to be home)' };
    // (her home visit keeps the endurance challenge — no hostVisit override)
    if (typeof tinyMode === 'function') { const _tm = tinyMode; tinyMode = async function (g) { if (g === ID) { try { say('Victoria', `"Oh no. No, no — you're TINY. I'd squash you. I'm not doing that. Sorry!"`); await waitNext(); } catch (e) {} return { mins: 5 }; } return _tm.apply(this, arguments); }; }
    { const _d = delta; delta = function (k, v) { const r = _d.apply(this, arguments);
        try { if (k === ID && hasS() && (S.symp[ID] || 0) >= 45) { S.homeInv486 = S.homeInv486 || {}; if (!S.homeInv486[ID]) { S.homeInv486[ID] = 1; setTimeout(() => { try { toast(`📱 Victoria: "This is my address! You don't have to come. You can come. Sorry. 🏐" 🏡 Victoria's flat is now on your map.`); } catch (e) {} }, 900); } } } catch (e) {}
        return r; }; }

    /* ---------- confidence ---------- */
    const CM = makeConfMeter({ id: ID, key: 'vicConf', name: 'Victoria', label: 'Confidence', start: CONFIG.conf.start, gainSlow: CONFIG.conf.gainSlow,
      visible: () => { try { const z = Zk(); if (z && !z.done && z.cur && z.cur.g === ID) return true; return present(ID) || S.loc === 'h_' + ID; } catch (e) { return false; } },
      extra: () => { try { return `· 👃 ${smellLevel().toFixed(1)}/4`; } catch (e) { return ''; } },
      on: [(a, b) => { try { applyTier(); } catch (e) {} try { if (a < CONFIG.conf.poolAt && b >= CONFIG.conf.poolAt && !S.vicPoolHint) { S.vicPoolHint = 1; setTimeout(() => toast(`📱 Victoria: "Okay. I bought a bikini. I'm going to the pool on Saturday. Don't make it weird. (Come?)" 🏊 Saturdays 10:00-12:00.`), 1400); }
        if (a < CONFIG.conf.rivalryAt && b >= CONFIG.conf.rivalryAt && !S.vicRivHint) { S.vicRivHint = 1; setTimeout(() => toast(`📱 Victoria: "Rin keeps saying I'd never take her on again. Like in school. …Maybe I would? If you were there?" 🏆 Ask her for a Gym Rivalry, Thursday to Sunday.`), 2600); } } catch (e) {} }] });
    window.VICTORIA_CONF = CM;

    /* ---------- art ---------- */
    try {
      const A = VICTORIA_ART();
      const put = (k, v) => { const f = CONFIG.art && CONFIG.art[k]; if (f) IMG[k] = f; else if (v && (!IMG[k] || IMG[k] === v)) IMG[k] = v; };
      put('fb_' + ID, A.front); put('bk_' + ID, A.back); put('zk_' + ID, A.sit); put('p_' + ID, A.thumb);
      for (const o of ['casual', 'gym', 'swim', 'home']) { put('fb_' + ID + '_' + o, A[o + 'Front']); put('bk_' + ID + '_' + o, A[o + 'Back']); put('zk_' + ID + '_' + o, A[o + 'Sit']); }
      // the Intensity minigame uses her pyjamas
      put('zk_intense_' + ID, A.homeSit); put('zd_intense_' + ID, A.homeBack);
      put('mk_loc_h_' + ID, A.room); put('bg_vic_desk', A.desk);
      put('gym52_vic_bench_up', A.gymBenchUp); put('gym52_vic_bench_down', A.gymBenchDown); put('gym52_vic_push_up', A.gymPushUp); put('gym52_vic_push_down', A.gymPushDown);
      const PT = { fb: { '': [0.459, 0.627], casual: [0.477, 0.693], gym: [0.463, 0.564], swim: [0.47, 0.668], home: [0.463, 0.66] },
        bk: { '': [0.6, 0.67], casual: [0.6, 0.74], gym: [0.58, 0.67], swim: [0.71, 0.75], home: [0.62, 0.72] },
        bw: { '': 0.5, casual: 0.68, gym: 0.6, swim: 0.78, home: 0.7 },
        zk: { '': [0.5, 0.601], casual: [0.5, 0.601], gym: [0.5, 0.601], swim: [0.509, 0.601], home: [0.5, 0.601] } };
      const sfx = (o) => o ? '_' + o : '';
      const ZDM = (window.__v43zd && __v43zd.ZDM) || G('ZDM');
      const C = G('ZKCAL_DEF'); const src = C && (C['zk_karolina|mini'] || C['zk_karolina_casual|mini'] || C['zk_lana|mini']);
      for (const o of ['', 'casual', 'gym', 'swim', 'home']) {
        if (GUST) { GUST['fb_' + ID + sfx(o)] = PT.fb[o].slice(); GUST['bk_' + ID + sfx(o)] = PT.bk[o].slice(); GUST['zk_' + ID + sfx(o)] = PT.zk[o].slice(); }
        if (ZDM) { ZDM.bk = ZDM.bk || {}; ZDM.zkw = ZDM.zkw || {}; ZDM.bk['bk_' + ID + sfx(o)] = [PT.bk[o][0], PT.bk[o][1], PT.bw[o]]; ZDM.zkw['zk_' + ID + sfx(o)] = [1, 1, 1, 1, 1]; }
        try { if (src) C['zk_' + ID + sfx(o) + '|mini'] = Object.assign({}, src, { bx: PT.zk[o][0], by: PT.zk[o][1] }); } catch (e) {}
      }
      if (GUST) GUST['zk_intense_' + ID] = PT.zk.home.slice();
      if (ZDM) { ZDM.zd = ZDM.zd || {}; ZDM.zd['zd_intense_' + ID] = [PT.bk.home[0], PT.bk.home[1], PT.bw.home]; ZDM.zkw['zk_intense_' + ID] = [1, 1, 1, 1, 1]; }
      try { if (src) C['zk_intense_' + ID + '|mini'] = Object.assign({}, src, { bx: PT.zk.home[0], by: PT.zk.home[1] }); } catch (e) {}
      // bottom fade where each picture really ends + contain-fit haze point (her pictures are wider than 1:2)
      const css = []; let pend = 0; const build = () => { const st = document.getElementById('vicFadeCss') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'vicFadeCss' })); st.textContent = css.join('\n'); };
      for (const o of ['', 'casual', 'gym', 'swim', 'home']) for (const v of ['fb', 'bk']) { const k = v + '_' + ID + sfx(o); if (!IMG[k]) continue; pend++; const im = new Image(); im.onload = () => { const bot = Math.min(100, (0.503 / (im.naturalWidth / im.naturalHeight)) * 100), a = Math.max(40, bot - 17), e = Math.max(a + .5, bot - .5); const m = `linear-gradient(180deg,#000 0,#000 ${a.toFixed(1)}%,transparent ${e.toFixed(1)}%)`; css.push(`.pchar.fbc[data-fk="${k}"] .pimgs.fb img{-webkit-mask-image:${m}!important;mask-image:${m}!important}`); if (--pend === 0) build(); }; im.onerror = () => { if (--pend === 0) build(); }; im.src = IMG[k]; }
      const _gp = G('gustPt');
      if (typeof _gp === 'function') { const tok = (v, free) => { v = String(v || '50%'); return v.endsWith('%') ? free * parseFloat(v) / 100 : (parseFloat(v) || 0); };
        window.__vicGustPt = function (el, key, fit) { try { const o = GUST[key]; if (fit === 'fill' && o && el && el.naturalWidth && /^(fb|bk)_victoria/.test(key)) { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); if (r.width && cs.objectFit === 'contain') { const nw = el.naturalWidth, nh = el.naturalHeight, k = Math.min(r.width / nw, r.height / nh), w = nw * k, h = nh * k; const P = (cs.objectPosition || '50% 50%').split(' '); return { x: r.left + tok(P[0], r.width - w) + o[0] * w, y: r.top + tok(P[1], r.height - h) + o[1] * h, s: h / 600, key }; } } } catch (e) {} return _gp.apply(this, arguments); };
        (0, eval)('gustPt=window.__vicGustPt'); }
    } catch (e) { warn('art', e); }

    /* outfits: work clothes at the front desk (even though it's the gym), pyjamas at home */
    { const _of = G('outfitOf'); window.__vicOutfitOf = function (g) {
        try { if (g === ID && hasS() && S.night !== ID) {
          if (window.__vicForceOutfit) return window.__vicForceOutfit;
          if (S.loc === 'h_' + ID && IMG['fb_' + ID + '_home']) return 'home';
          if (S.loc === WORKLOC && workNow(S.day, S.min)) return 'work';
        } } catch (e) {}
        return _of.apply(this, arguments); }; (0, eval)('outfitOf=window.__vicOutfitOf'); }

    /* visible from the start */
    function syncGids() { try { if (!hasS()) return; S.symp = S.symp || {}; if (S.symp[ID] == null) S.symp[ID] = 0; if (S.vicConf == null) S.vicConf = CONFIG.conf.start; if (!GIDS.includes(ID)) GIDS.push(ID); } catch (e) {} }
    syncGids();

    /* ---------- 💨 gas builds over her shift ---------- */
    function shiftF() {
      if (!hasS()) return 0.5;
      const h = S.min / 60, wd = wday(S.day), work = VIC_WORK[3].includes(wd);
      if (work) { if (h < VIC_WORK[1]) return 0.15; if (h < VIC_WORK[2]) return 0.2 + 0.65 * (h - VIC_WORK[1]) / (VIC_WORK[2] - VIC_WORK[1]); if (h < 20) return 1; return 0.6; }
      return h < 11 ? 0.25 : h < 18 ? 0.5 : 0.4;
    }
    const gasLevel = () => { const c = CM.get(), H = CONFIG.conf.high;
      const base = CONFIG.gas.min + (CONFIG.gas.max - CONFIG.gas.min) * Math.min(1, shiftF() * 0.6 + 0.2);
      return clamp(base + (c >= H ? CONFIG.conf.bold * (c - H) / (100 - H) : c < 34 ? -0.3 : 0), 0, 5); };   // confident: stops holding them in
    const smellLevel = () => CONFIG.gas.smellMin + (CONFIG.gas.smellMax - CONFIG.gas.smellMin) * shiftF();

    /* ---------- her sits: lifts, panic prompts, the Rivalry rounds ---------- */
    const Zk = () => window.__zk || G('ZK');
    const zmsg = (s) => { try { zkMsg(s); } catch (e) {} };
    const chat = (s, me) => { try { if (window.SC_CHAT && SC_CHAT.add) SC_CHAT.add(s, me); else zmsg(s); } catch (e) {} };
    const VS = { z: null };            // the current sit with her
    let GO = null;                      // the gas-off (Rivalry round 3)
    let R2 = null;                      // the sit-off (Rivalry round 2)

    const css2 = document.createElement('style');
    css2.textContent = `#vicPanic{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.92);z-index:72;min-width:300px;max-width:min(520px,80%);padding:12px 16px 10px;border-radius:14px;background:rgba(18,26,52,.93);border:2px solid #7aa2ff;color:#fff;font:600 14px/1.35 system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .15s,transform .15s;box-shadow:0 6px 24px rgba(0,0,0,.5)}
#vicPanic.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#vicPanic .q{font-size:15px;margin-bottom:8px}#vicPanic .bs{display:flex;gap:10px;justify-content:center}
#vicPanic button{flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.35);font:700 14px system-ui,sans-serif;color:#fff;cursor:pointer}#vicPanic .r{background:linear-gradient(135deg,#2f6b4f,#3fae7a)}#vicPanic .t{background:linear-gradient(135deg,#6b2f5a,#c2508f)}
#vicPanic .tm{height:4px;border-radius:2px;background:rgba(255,255,255,.15);margin-top:9px;overflow:hidden}#vicPanic .tm u{display:block;height:100%;background:#7aa2ff;width:100%}
#vicPanic kbd{display:inline-block;padding:0 5px;margin-right:4px;border-radius:4px;background:rgba(0,0,0,.35);font:700 12px monospace}
#vicHud{position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:66;width:min(520px,72vw);padding:8px 12px;border-radius:12px;background:rgba(18,26,52,.88);border:1px solid rgba(122,162,255,.45);color:#eef2ff;font:600 13px/1.4 system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 18px rgba(0,0,0,.45)}
#vicHud .h{font-size:15px;color:#ffd27a;margin-bottom:3px}#vicHud .bar{height:9px;border-radius:5px;background:rgba(255,255,255,.14);overflow:hidden;margin:4px 0}#vicHud .bar u{display:block;height:100%;background:linear-gradient(90deg,#3fae7a,#7dffb0)}#vicHud .bar i{display:block;height:100%;background:#ff8a8a}
#vicBan{position:absolute;left:50%;top:60%;transform:translate(-50%,-50%) scale(.9);z-index:70;padding:10px 20px;border-radius:14px;background:rgba(18,26,52,.92);color:#fff;font:700 20px/1.3 system-ui,sans-serif;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;border:2px solid #7aa2ff}
#vicBan.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#vicBan small{display:block;font-size:13px;font-weight:600;opacity:.85}`;
    document.head.appendChild(css2);
    function banner(txt) {
      const sc = document.getElementById('zkScene'); if (!sc) return;
      let b = document.getElementById('vicBan'); if (!b) { b = document.createElement('div'); b.id = 'vicBan'; b.setAttribute('data-noi18n', ''); sc.appendChild(b); }
      b.innerHTML = txt; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(banner._t); banner._t = setTimeout(() => b.classList.remove('on'), 1900);
    }

    // a lift: she rises for a breath (uses the game's own lift so it looks and feels the same)
    function lift(z, why) {
      try { window.__vicOwnLift = 1; G('v43lift')(z, 'victoria:' + why); } catch (e) { try { z.air = Math.min(100, z.air + 15); } catch (_) {} } finally { window.__vicOwnLift = 0; }
      VS.lifts = (VS.lifts || 0) + 1;
      chat(rnd(why === 'care' ? LIFTL.care : CM.get() < 34 ? LIFTL.low : LIFTL.mid), false);
    }
    // the game's own relationship lifts: rarer the more confident she is (and none during the sit-off)
    { const _vl = G('v43lift'); if (typeof _vl === 'function') { window.__vicLift = function (Z, why) {
        try { if (!window.__vicOwnLift && Z && Z.cur && Z.cur.g === ID) { if (R2 || GO || (DK && DK.vis)) return; const c = CM.get(); if (c >= CONFIG.conf.high || Math.random() < c / 100) { Z.lastLift = Z.t; return; } } } catch (e) {}
        return _vl.apply(this, arguments); }; (0, eval)('v43lift=window.__vicLift'); } }

    // 😳 the panic prompt after one of her farts
    let PP = null;
    function panicOpen(z) {
      const sc = document.getElementById('zkScene'); if (!sc || PP) return;
      const t = CM.tier();
      const d = document.createElement('div'); d.id = 'vicPanic'; d.setAttribute('data-noi18n', '');
      d.innerHTML = `<div class="q">${rnd(PANIC[t])}</div><div class="bs"><button class="r"><kbd>1</kbd>💛 Reassure her</button><button class="t"><kbd>2</kbd>😏 Tease her</button></div><div class="tm"><u></u></div>`;
      sc.appendChild(d); void d.offsetWidth; d.classList.add('on');
      const T0 = performance.now(), W = CONFIG.conf.panicWindow * 1000;
      PP = { d, z, iv: setInterval(() => { const k = 1 - (performance.now() - T0) / W; const u = d.querySelector('.tm u'); if (u) u.style.width = Math.max(0, k * 100) + '%'; if (k <= 0) panicAnswer('ignore'); }, 50) };
      d.querySelector('.r').onclick = (e) => { e.stopPropagation(); panicAnswer('reassure'); };
      d.querySelector('.t').onclick = (e) => { e.stopPropagation(); panicAnswer('tease'); };
      if (window.__vicPanicBot) setTimeout(() => panicAnswer(window.__vicPanicBot), 300);   // test hook
    }
    function panicClose() { if (!PP) return; clearInterval(PP.iv); try { PP.d.remove(); } catch (e) {} PP = null; }
    function panicAnswer(kind) {
      if (!PP) return; const z = PP.z; panicClose();
      const C = CONFIG.conf, c = CM.get(), t = CM.tier();
      VS.answers = VS.answers || { reassure: 0, tease: 0, ignore: 0 }; VS.answers[kind]++;
      if (kind === 'reassure') { chat(`You: "Hey. It's fine. I like you. All of you."`, true); setTimeout(() => chat(rnd(REASSURE[t]), false), 600); VS.rgain = VS.rgain || 0; if (VS.rgain < C.reassureCap) { const g = Math.min(C.reassure + (c < 34 ? 1 : 0), C.reassureCap - VS.rgain); VS.rgain += g; CM.add(g); } }
      else if (kind === 'tease') {
        chat(rnd([`You: "Wow. Captain Foghorn."`, `You: "Was that a serve?"`, `You: "Ten out of ten. Would breathe again."`]), true);
        if (c >= C.teaseAt) { setTimeout(() => chat(rnd(TEASE_HI), false), 600); CM.add(C.teaseHigh);
          try { if (z && !z.done && z.phase === 'sit' && isFinite(z.nextF)) z.nextF = Math.min(z.nextF, z.t + 2.5 + Math.random() * 2); } catch (e) {} }   // she fires back
        else { setTimeout(() => chat(rnd(TEASE_LO), false), 500); CM.add(C.teaseLow);
          if (R2) { R2.loss += CONFIG.rivalry.boltLoss; banner(`😳 She jumped up!<small>−${CONFIG.rivalry.boltLoss} s of seated time</small>`); }
          try { if (z && !z.done) lift(z, 'bolt'); } catch (e) {} }
      } else { setTimeout(() => chat(rnd(IGNORE), false), 200); CM.add(C.ignore); if (c < 34 && Math.random() < 0.7 && z && !z.done && !R2) lift(z, 'nerves'); }
    }
    window.addEventListener('keydown', (e) => {
      if (!PP) return;
      if (e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); e.stopImmediatePropagation(); panicAnswer('reassure'); }
      else if (e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); e.stopImmediatePropagation(); panicAnswer('tease'); }
    }, true);

    // how bad was that fart?  mild / distinct / strong / toxic / deadly
    function fartTier(z) {
      try { if (typeof window.ANT_TIER === 'function') return window.ANT_TIER(z); } catch (e) {}
      try { if (z && z.f482 && z.f482.deadly) return 'deadly'; } catch (e) {}
      const T = window.__tox481 || {}; const sv = T.s != null ? T.s : 2;
      if (T.cls === 'tox') return 'toxic'; if (T.cls === 'mild' || sv <= 1.5) return 'mild';
      return sv < 2.3 ? 'distinct' : 'strong';
    }

    /* every fart: her panic prompt, and the gas-off scoring */
    { const _f = G('zkFart'); window.__vicFart = function () {
        const r = _f.apply(this, arguments);
        try {
          const z = Zk(); if (!z || z.done || !z.cur) return r;
          if (GO && (z.cur.g === GO.g)) {
            const tier = fartTier(z), pts = CONFIG.rivalry.tiers[tier] || 1, t0 = performance.now(), turn = GO.turn;
            GO.pending.push({ t0, tier, pts });
            setTimeout(() => {
              if (!GO || GO.turn !== turn) return;
              const ok = (GO.sniffAt || 0) >= t0 - 250;
              if (turn === 'rin') {
                if (ok) { GO.rin += pts; banner(`🏆 Rin +${pts}<small>${tier} · registered</small>`); }
                else { GO.rin += pts * 2; GO.callouts++; banner(`📣 Rin +${pts * 2}<small>you skipped it — she called you out (double)</small>`); chat(rnd([`Rin: "HEY. Judge. I SAW that. That counts. Double."`, `Rin: "Don't you dare skip mine! Double points, that's the rule. I just made it the rule."`]), false); }
              } else {
                if (ok) { GO.vic += pts; banner(`🏆 Victoria +${pts}<small>${tier} · registered</small>`); setTimeout(() => chat(rnd([`Victoria: "Did that count? Did it count?! Sorry. YES."`, `Victoria: "Sorry. Not sorry. POINTS."`, `Victoria, mortified and thrilled: "That one HAS to be a five."`]), false), 700); }
                else banner(`❌ Not registered<small>you didn't sniff it — it doesn't count</small>`);
              }
              goHud();
            }, CONFIG.rivalry.sniffWindow * 1000);
            return r;
          }
          if (z.cur.g === ID && !window.__ifRun) {
            VS.farts = (VS.farts || 0) + 1;
            const c = CM.get();
            if (DK && DK.vis) { deskFartDuringGuest(z); return r; }
            if (c < CONFIG.conf.high) setTimeout(() => { const q = Zk(); if (q === z && !q.done && q.phase === 'sit') panicOpen(q); }, 1100);
            else if (Math.random() < 0.5) setTimeout(() => chat(rnd(TL.high.quipFart), false), 1100);   // confident: no panic, she owns it
            if (R2 && Math.random() < 0.5) setTimeout(() => chat(rnd(RIN_CHEER), false), 2600);
          }
        } catch (e) { warn(e); }
        return r;
      }; (0, eval)('zkFart=window.__vicFart'); }
    // sniffs (E or the sniff button) for the gas-off
    window.addEventListener('keydown', (e) => { if (GO && e.code === 'KeyE' && !e.repeat) GO.sniffAt = performance.now(); }, true);
    window.addEventListener('pointerdown', (e) => { if (GO && e.target && e.target.closest && e.target.closest('#zkSniff')) GO.sniffAt = performance.now(); }, true);
    { const _end = G('zkEnd'); window.__vicEnd = function (why) { try { const z = Zk(); if (z && z.cur && (z.cur.g === ID || (GO && z.cur.g === GO.g))) VS.endWhy = why; panicClose(); } catch (e) {} return _end.apply(this, arguments); }; (0, eval)('zkEnd=window.__vicEnd'); }

    /* her gas (by the time of day) and the gas-off's guaranteed farts */
    { const _pk = G('zkPick'); window.__vicPick = function () {
        const c = _pk.apply(this, arguments);
        try {
          if (c && c.g === ID && c.pf && !window.__ifRun) {
            c.pf.real = Object.assign({}, c.pf.real || {}, { gas: gasLevel(), sm: smellLevel() });
            const cf = CM.get();
            if (c.pf.bh && c.pf.bh.d) { const m = cf >= CONFIG.conf.high ? 1.45 : cf < 34 ? 0.75 : 1; c.pf.bh = Object.assign({}, c.pf.bh, { d: [c.pf.bh.d[0] * m, c.pf.bh.d[1] * m], press: cf >= CONFIG.conf.high ? Math.max(c.pf.bh.press || 0, 0.6) : c.pf.bh.press }); }
            if (cf >= 85 && c.pf.nf != null) c.pf.nf = c.pf.nf + 1;
            if (GO) c.pf.nf = Math.max(c.pf.nf || 0, 3 + Math.round(CM.get() / 50));
          }
          if (c && GO && c.g === RIN && c.pf) c.pf.nf = Math.max(c.pf.nf || 0, 3);
        } catch (e) { warn(e); }
        return c;
      }; (0, eval)('zkPick=window.__vicPick'); }

    // the sit loop: nervous lifts, care lifts, Rivalry clocks
    function tick() {
      const z = Zk();
      if (!z || z.done || !z.cur || (z.cur.g !== ID && !(GO && z.cur.g === GO.g))) { if (VS.z) { VS.z = null; panicClose(); } return; }
      if (VS.z !== z) { VS.z = z; VS.last = z.t; VS.lifts = 0; VS.farts = 0; VS.answers = null; VS.endWhy = null; VS.lowAt = 0; VS.rgain = 0; try { applyTier(true); } catch (e) {} }
      const dt = Math.max(0, Math.min(0.5, (z.t || 0) - (VS.last || 0))); VS.last = z.t;
      if (R2 && z.cur.g === ID && z.phase === 'sit') { R2.sat += dt; r2Hud(); }
      if (GO) goHud();
      if (DK && z.cur.g === ID) { try { deskTick(z, dt); } catch (e) { warn(e); } }
      if (DK && DK.vis) return;   // someone's at the desk: she can't move
      if (z.cur.g !== ID || z.phase !== 'sit' || PP || window.__ifRun) return;
      const c = CM.get(), C = CONFIG.conf, since = z.t - (z.lastLift != null ? z.lastLift : -99);
      if (!R2 && !GO && c < C.high) {
        if (z.air < C.careAir && since > 5) { lift(z, 'care'); return; }   // easier: she checks on you
        const p = C.liftRate * Math.pow(1 - c / 100, 1.4) * dt;
        if (since > 7 && Math.random() < p) { lift(z, 'nerves'); return; }
      }
      if (z.air < 30 && z.t - VS.lowAt > 14) { VS.lowAt = z.t; chat(rnd(c < 34 ? [`"Are you okay? Tap me if it's too much. Please."`, `"You're turning a colour. Is that a bad colour?"`] : c < 67 ? [`"You okay down there? Hang in there."`] : [`"Hang in there, babe. I'm not getting up."`, `"Breathe. If you can."`]), false); }
    }
    setInterval(() => { try { tick(); } catch (e) { warn(e); } }, 150);

    async function vicSit(place, title, intro, opts) {
      opts = opts || {};
      window.__fs50Variant = 'classic'; VS.endWhy = null;
      let r;
      const lim = (opts.limit || CONFIG.sitLimit) * (opts.fixed ? 1 : CM.get() >= CONFIG.conf.high ? 1.3 : CM.get() < 34 ? 0.85 : 1);
      r = await G('v433sit')(ID, place, { src: 'victoria', limit: Math.round(lim), title, intro });
      const win = !!(r && r.win), tapped = !win && VS.endWhy === 'stop';
      return { r, win, tapped, lifts: VS.lifts || 0, farts: VS.farts || 0, answers: VS.answers || {} };
    }

    /* ---------- 🏐 the volleyball rally (her minigame) ---------- */
    const css3 = document.createElement('style');
    css3.textContent = `#vicRally{position:fixed;inset:0;z-index:21000;background:rgba(10,14,28,.78);display:flex;align-items:center;justify-content:center;font:600 14px/1.35 system-ui,sans-serif;color:#eef2ff}
#vicRally .box{width:min(720px,94vw);border-radius:16px;background:linear-gradient(180deg,#1c2a52,#141c38);border:1px solid rgba(122,162,255,.45);box-shadow:0 10px 40px rgba(0,0,0,.6);padding:14px 16px 16px}
#vicRally .top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}#vicRally .top b{font-size:17px;color:#ffd27a}
#vicRally canvas{display:block;width:100%;height:auto;border-radius:10px;background:linear-gradient(180deg,#bfe6ff 0%,#e4f6ff 55%,#e8c98f 55%,#d9b373 100%)}
#vicRally .say{min-height:40px;margin-top:8px;font-size:14px}#vicRally .row{display:flex;gap:10px;align-items:center;margin-top:8px}
#vicRally .bump{flex:1;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:linear-gradient(135deg,#2f5bd1,#7aa2ff);color:#fff;font:800 17px system-ui,sans-serif;cursor:pointer;touch-action:none}
#vicRally .quit{padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#cdd6f4;cursor:pointer}
#vicRally .dots{letter-spacing:3px;font-size:15px}`;
    document.head.appendChild(css3);
    const RALLY_HIT = [`"YES! Nice!"`, `"Ooh, okay! You've played before!"`, `"Again! Again!"`, `"That's it — bend your knees!"`, `"Beautiful. Sorry. I mean — beautiful!"`];
    const RALLY_MISS = [`"Sorry! That was my serve. Totally my fault."`, `"Oops — sorry! Too hard?"`, `"Sorry, sorry, I'll go easier."`, `"My bad! Fifteen years of rust."`];
    function rally(opts) {
      opts = opts || {};
      const RC = CONFIG.rally, N = opts.balls || RC.balls;
      return new Promise((resolve) => {
        const ov = document.createElement('div'); ov.id = 'vicRally'; ov.setAttribute('data-noi18n', '');
        ov.innerHTML = `<div class="box"><div class="top"><b>${opts.title || '🏐 Volleyball rally with Victoria'}</b><span class="sc"></span></div><canvas width="680" height="300"></canvas><div class="say"></div><div class="row"><button class="bump">🏐 BUMP! (Space)</button><button class="quit">Stop (Esc)</button></div><div class="dots"></div></div>`;
        document.body.appendChild(ov);
        const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'), say2 = ov.querySelector('.say'), sc = ov.querySelector('.sc'), dots = ov.querySelector('.dots');
        let ball = 0, hits = 0, streak = 0, phase = 'wait', t0 = 0, dur = RC.time, zone = RC.zone, res = [], done = false, back = null, flash = null;
        say2.textContent = opts.intro || `Victoria spins the ball on one finger. "Okay. I serve, you bump it back. Hit it when it's in the green zone. Ready? Sorry. Ready!"`;
        const zc = 0.84;   // where the green zone is (fraction of the flight; your hands)
        const upd = () => { sc.textContent = `${hits} / ${N}${opts.target != null ? ` · ${opts.targetName || 'target'}: ${opts.target}` : ` · need ${opts.need || RC.need}`}`; dots.textContent = res.map(x => x ? '🟢' : '🔴').join('') + '⚪'.repeat(Math.max(0, N - res.length)); };
        upd();
        const serve = () => { if (done) return; if (ball >= N) return finish(); ball++; phase = 'fly'; t0 = performance.now(); dur = Math.max(0.85, RC.time - streak * 0.05 - ball * 0.012) * (opts.speed || 1); zone = Math.max(0.12, RC.zone - streak * 0.012); };
        const press = () => {
          if (phase !== 'fly') return;
          const k = (performance.now() - t0) / (dur * 1000);
          const ok = Math.abs(k - zc) <= zone / 2;
          res.push(ok); phase = 'wait';
          if (ok) { hits++; streak++; say2.textContent = (opts.hitLine ? opts.hitLine() : rnd(RALLY_HIT)); back = { t: performance.now(), k }; }
          else { streak = 0; say2.textContent = rnd(RALLY_MISS); flash = performance.now(); }
          upd(); setTimeout(serve, 900);
        };
        const miss = () => { res.push(false); streak = 0; phase = 'wait'; say2.textContent = rnd(RALLY_MISS); flash = performance.now(); upd(); setTimeout(serve, 900); };
        const finish = () => { if (done) return; done = true; cleanup(); resolve({ hits, balls: N, quit: res.length < N }); };
        const quit = () => { if (done) return; while (res.length < N) res.push(false); done = true; cleanup(); resolve({ hits, balls: N, quit: true }); };
        const key = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) press(); } else if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); quit(); } else { e.stopImmediatePropagation(); } };
        window.addEventListener('keydown', key, true);
        ov.querySelector('.bump').addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
        ov.querySelector('.quit').onclick = quit;
        function cleanup() { window.removeEventListener('keydown', key, true); setTimeout(() => ov.remove(), 50); }
        const W = cv.width, H = cv.height, X0 = 70, X1 = W - 80, Y0 = 150, YT = 40;
        const pos = (k) => ({ x: X0 + (X1 - X0) * k, y: Y0 - (4 * (k * (1 - k))) * (Y0 - YT) + k * 60 });
        function draw(now) {
          if (done) return;
          ctx.clearRect(0, 0, W, H);
          // net
          ctx.fillStyle = 'rgba(40,40,60,.8)'; ctx.fillRect(W / 2 - 2, 120, 4, 85); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(W / 2 - 3, 118, 6, 6);
          for (let y = 126; y < 200; y += 10) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(W / 2 - 40, y, 80, 1); }
          // her (left) and you (right)
          ctx.fillStyle = '#3a5a9a'; ctx.beginPath(); ctx.arc(X0 - 20, 175, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#7a5240'; ctx.beginPath(); ctx.arc(X0 - 20, 140, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 12px system-ui'; ctx.fillText('Victoria', X0 - 46, 215);
          ctx.fillStyle = '#555c70'; ctx.beginPath(); ctx.arc(X1 + 30, 178, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#d9b49a'; ctx.beginPath(); ctx.arc(X1 + 30, 143, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText('You', X1 + 18, 218);
          // the green zone on the timing bar + along the flight
          const bx = 40, bw = W - 80, by = H - 34;
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(bx, by, bw, 14);
          ctx.fillStyle = 'rgba(63,174,122,.9)'; ctx.fillRect(bx + bw * (zc - zone / 2), by, bw * zone, 14);
          const zp0 = pos(zc - zone / 2), zp1 = pos(Math.min(1, zc + zone / 2));
          ctx.strokeStyle = 'rgba(63,174,122,.55)'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(zp0.x, zp0.y); ctx.lineTo(zp1.x, zp1.y); ctx.stroke();
          let k = null;
          if (phase === 'fly') { k = (now - t0) / (dur * 1000); if (k > 1.06) { miss(); k = null; } }
          if (window.__vicRallyBot && phase === 'fly' && k != null && Math.abs(k - zc) < 0.03 && Math.random() < window.__vicRallyBot) press();   // test hook
          if (k != null) { const p = pos(Math.min(1.06, k)); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2f5bd1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.x - 11, p.y); ctx.quadraticCurveTo(p.x, p.y - 6, p.x + 11, p.y); ctx.stroke();
            ctx.fillStyle = '#ffd27a'; ctx.fillRect(bx + bw * Math.min(1, k) - 2, by - 4, 4, 22); }
          if (back) { const q = (now - back.t) / 600; if (q < 1) { const p = pos(back.k * (1 - q)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y - 30 * Math.sin(q * 3.14), 11, 0, 7); ctx.fill(); } else back = null; }
          if (flash && now - flash < 300) { ctx.fillStyle = 'rgba(255,80,80,.25)'; ctx.fillRect(0, 0, W, H); }
          requestAnimationFrame(draw);
        }
        requestAnimationFrame(draw);
        setTimeout(serve, 1600);
      });
    }

    function rallyButton(box) {
      if (document.getElementById('aVicRally')) return;
      const done = S.daily && S.daily.vicRally, lockd = (S.symp[ID] || 0) < CONFIG.rally.unlock, atDesk = S.loc === WORKLOC && workNow(S.day, S.min);
      const b = document.createElement('button'); b.id = 'aVicRally'; b.className = 'act'; b.setAttribute('data-noi18n', '');
      b.textContent = `🏐 Volleyball rally · Victoria (1 h)${done ? ' ✔ today' : lockd ? ` · from ❤${CONFIG.rally.unlock}` : atDesk ? ' · after her shift' : ''}`;
      b.disabled = !!(done || lockd || atDesk);
      b.onclick = () => { S.daily = S.daily || {}; S.daily.vicRally = 1; act(async () => {
          say('Victoria', `Victoria produces a volleyball from her bag like she's been carrying it around for fifteen years. She has. "Okay. Okay okay okay. Just a few. Don't laugh at my form. Sorry. Ready?"`);
          await waitNext('Play ▶');
          const res = await rally({ need: CONFIG.rally.need });
          if (S.ended) return { mins: 0 };
          const win = res.hits >= CONFIG.rally.need;
          delta(ID, win ? CONFIG.rally.reward.win : CONFIG.rally.reward.lose); CM.add(win ? CONFIG.rally.conf.win : CONFIG.rally.conf.lose);
          say('Victoria', (win ? rnd([`Victoria is out of breath and grinning like the girl in her old team photo. "That was — we were GOOD. Were we good? We were good!"`, `"${res.hits} out of ${res.balls}! Okay, I'm recruiting you. You're on my team now. Sorry, that's not optional."`]) : rnd([`"That's okay! That's totally okay. My serves are rusty. Sorry. It was fun though? It was fun."`, `Victoria picks the ball up and hugs it. "We'll get there. Same time tomorrow? Sorry. If you want."`])) + `\n\n(🏐 ${res.hits}/${res.balls} · ❤ +${win ? CONFIG.rally.reward.win : CONFIG.rally.reward.lose}${win ? ` · 💙 +${CONFIG.rally.conf.win}` : ''})`);
          if (win && !res.quit) {
            await waitNext();
            say('Victoria', `She drops onto the nearest bench, fanning herself, then looks at you, then at the floor in front of the bench. "I'm… really warm. And I've been sitting on a desk chair all day and now I've been jumping and things are… moving. Can I sit on you for a bit? To cool down? You can say no. Sorry."`);
            const c = await waitChoice([`🪑 "Sit. I've got you." (short cool-down sit)`, `"Maybe next time."`]);
            if (c === 0) {
              try { faceBack(ID, 'mg'); } catch (e) {}
              const o = await vicSit(S.loc, '🏐 Cool-down', `Victoria lowers herself onto you with a long sigh of relief. "Oh, that's better. Sorry. Okay. Two minutes." (Panic prompts: 1 = reassure, 2 = tease · Esc = tap out)`, { limit: CONFIG.rally.coolSit });
              if (S.ended) return { mins: 0 };
              CM.add(o.win ? CONFIG.conf.sitWin : o.tapped ? CONFIG.conf.sitTap : 0);
              say('Victoria', o.win ? `"Thank you. Sorry. Thank you." She helps you up and doesn't let go of your hand right away.` : o.tapped ? `"Too much? Too much. I'm sorry." She looks crushed for a second, then laughs. "Rally next time, sit… later."` : `You come round on the floor. Victoria is fanning you with her hand, horrified. "I'm SO sorry—"`);
            } else say('Victoria', `"Next time. Yeah. Totally. Sorry I asked!"`);
          }
          await waitNext(); return { mins: 60 };
        }, 60); };
      box.appendChild(b);
    }

    /* ---------- 🏆 the weekly Gym Rivalry vs Rin ---------- */
    const weekOf = (d) => Math.floor((d - wday(d)) / 7);
    // you ask her (Thu-Sun); the less confident she is, the likelier she says no
    const rivOpen = () => { try { const R = CONFIG.rivalry, h = S.min / 60; return R.days.includes(wday(S.day)) && h >= R.from && h < R.to && !(S.loc === WORKLOC && workNow(S.day, S.min)); } catch (e) { return false; } };
    const rivReady = () => (S.symp[ID] || 0) >= CONFIG.rivalry.minAffection;
    const rivAccept = () => { const [a, b] = CONFIG.rivalry.accept; return clamp(0.05 + 0.9 * (CM.get() - a) / (b - a), 0.05, 0.95); };
    const rivMood = () => { const p = rivAccept(); return p >= 0.8 ? 'she looks up for it' : p >= 0.5 ? 'she might go for it' : p >= 0.25 ? 'she seems unsure' : 'she\'d probably say no'; };
    const RIV_NO = {
      low: [`Victoria laughs, too high. "Me? Against Rin? No. No no. She'd destroy me. In front of people. Sorry. No."`, `"I can't. Not like this. Not with everyone watching." She looks down at herself, then away. "Sorry."`, `"Maybe when I'm… you know. Better." She won't meet your eyes.`],
      mid: [`Victoria chews her lip. "Not today. I'm not… ready. Ask me again? Sorry."`, `"Ugh. I want to. I really want to. Just — not today." She laughs it off.`],
      high: [`Victoria shrugs. "Not today, babe. I'm saving myself. Ask me tomorrow."`]
    };
    function rivalryButton(box) {
      if (document.getElementById('aVicRiv') || !rivOpen()) return;
      const done = S.vicRivWeek === weekOf(S.day), tried = S.vicRivTry === S.day, ok = rivReady();
      const b = document.createElement('button'); b.id = 'aVicRiv'; b.className = 'act'; b.setAttribute('data-noi18n', '');
      b.textContent = `🏆 Challenge Rin to a rematch (2 h)${done ? ' ✔ this week' : tried ? ' · asked today' : !ok ? ` · from ❤${CONFIG.rivalry.minAffection}` : ` · ${rivMood()}`}`;
      b.disabled = !!(done || tried || !ok);
      b.onclick = () => { S.vicRivTry = S.day; act(async () => {
          say('You', `"Hey. What if you took Rin on again? Today. Rally, sit-off, the works. I'll be your judge."`);
          await waitNext();
          if (Math.random() >= rivAccept()) {
            say('Victoria', rnd(RIV_NO[CM.tier()]) + `\n\n(🏆 She said no. Ask again another day — the more confident she is, the likelier she says yes.)`);
            await waitNext(); return { mins: 10 };
          }
          S.vicRivWeek = weekOf(S.day);
          say('Victoria', (CM.tier() === 'high' ? `Victoria cracks her knuckles. "Text her. Tell her the captain's coming." She's already reaching for her knee pads.` : CM.tier() === 'mid' ? `Victoria takes a long breath. "…Okay. Okay! Let's do it. Before I change my mind. Text her. No — I'll text her." Her hands are shaking a little. She's grinning.` : `Victoria stares at you for a long moment. Then, very quietly: "Okay. Okay. If you're there." She texts Rin before she can talk herself out of it.`)
            + (S.loc !== 'silownia' ? `\n\n${RIN_NAME()} answers in four seconds: "FINALLY. Back studio. Bring your knees, captain." You head to IronHer together.` : ''));
          await waitNext('To the back studio ▶');
          try { if (S.loc !== 'silownia') { S.loc = 'silownia'; } S.gymZone = 'floor'; S.focus = ID; renderScene(); } catch (e) {}
          return await rivalry();
        }, 120); };
      box.appendChild(b);
    }
    const RIN_NAME = () => (GIRLS[RIN] && GIRLS[RIN].name) || 'Rin';
    // ...or Rin brings it up herself (Thu-Sun, when Victoria isn't around): she texts the captain, and Victoria's confidence decides
    function rinRivalryButton(box) {
      if (document.getElementById('aRinRiv') || document.getElementById('aVicRiv') || !rivOpen()) return;
      const done = S.vicRivWeek === weekOf(S.day), tried = S.vicRivTry === S.day, ok = rivReady();
      const b = document.createElement('button'); b.id = 'aRinRiv'; b.className = 'act'; b.setAttribute('data-noi18n', '');
      b.textContent = `🏆 ${RIN_NAME()} wants a rematch with Victoria (2 h)${done ? ' ✔ this week' : tried ? ' · asked today' : !ok ? ` · needs Victoria ❤${CONFIG.rivalry.minAffection}` : ` · Victoria: ${rivMood()}`}`;
      b.disabled = !!(done || tried || !ok);
      b.onclick = () => { S.vicRivTry = S.day; act(async () => {
          const rn = RIN_NAME();
          try { S.focus = RIN; renderScene(); } catch (e) {}
          say(rn, rnd([`${rn} spins a volleyball on one finger. "You know the captain, right? Text her. Tell her I want a rematch. Rally, sit-off, the works. Tell her I said she's scared."`, `"Thursday league's dead without her." ${rn} tosses you her phone. "You text her. She ignores me. She won't ignore you."`]));
          await waitNext('📱 Text Victoria ▶');
          if (Math.random() >= rivAccept()) {
            say('📱 Victoria', rnd(RIV_NO[CM.tier()]) + `\n\n${rn} reads it over your shoulder and sighs. "Classic captain." (🏆 She said no. Try another day: the more confident she is, the likelier she says yes.)`);
            await waitNext(); return { mins: 10 };
          }
          S.vicRivWeek = weekOf(S.day);
          say('📱 Victoria', (CM.tier() === 'high' ? `"Tell her the captain's coming. Twenty minutes."` : CM.tier() === 'mid' ? `"…okay. OKAY. Before I change my mind. On my way."` : `"oh no. okay. okay. if you're there. on my way. sorry. on my way."`) + `\n\nTwenty minutes later the door bangs open. Victoria, knee pads already on. ${rn} grins. "Captain."`);
          await waitNext('To the back studio ▶');
          try { if (S.loc !== 'silownia') S.loc = 'silownia'; S.gymZone = 'floor'; S.focus = ID; renderScene(); } catch (e) {}
          return await rivalry();
        }, 120); };
      box.appendChild(b);
    }
    function r2Hud() {
      const w = document.getElementById('zk37'); if (!w || !R2) return;
      let h = document.getElementById('vicHud'); if (!h) { h = document.createElement('div'); h.id = 'vicHud'; h.setAttribute('data-noi18n', ''); (document.getElementById('zkScene') || w).appendChild(h); }
      const net = Math.max(0, R2.sat - R2.loss), k = Math.min(1, net / R2.target);
      h.innerHTML = `<div class="h">🏆 Round 2 · Sit-off</div>${RIN_NAME()}'s wall-sit: <b>${R2.target} s</b> · Victoria seated: <b>${Math.floor(net)} s</b>${R2.loss ? ` (−${R2.loss} for jumping up)` : ''}<div class="bar"><u style="width:${(k * 100).toFixed(1)}%"></u></div><span style="font-size:12px;opacity:.8">Keep her down: 1 = reassure after a fart (teasing a nervous Victoria makes her jump up) · Esc = tap out</span>`;
    }
    function goHud() {
      const w = document.getElementById('zk37'); if (!w || !GO) return;
      let h = document.getElementById('vicHud'); if (!h) { h = document.createElement('div'); h.id = 'vicHud'; h.setAttribute('data-noi18n', ''); (document.getElementById('zkScene') || w).appendChild(h); }
      h.innerHTML = `<div class="h">🏆 Round 3 · Gas-off — ${GO.turn === 'rin' ? RIN_NAME() + '\'s turn' : 'Victoria\'s turn'}</div>${RIN_NAME()} <b>${GO.rin}</b> — <b>${GO.vic}</b> Victoria<div style="font-size:12px;opacity:.85;margin-top:3px">Sniff (<b>E</b>) right after every fart to register it: mild 1 · distinct 2 · strong 3 · toxic 5 · ☠️ deadly 10. ${GO.turn === 'rin' ? 'Skip one of hers and she calls you out (double).' : 'Only the ones you sniff count for Victoria.'}</div>`;
    }
    async function rivalry() {
      const R = CONFIG.rivalry, rn = RIN_NAME();
      let vicW = 0, rinW = 0;
      window.__vicForceOutfit = 'gym';
      try {
        try { S.focus = ID; renderScene(); } catch (e) {}
        say('🏆 Gym Rivalry', `The back studio at IronHer. ${rn} is already there, bouncing on her toes in her trainer's kit, a whistle around her neck she definitely doesn't need. Victoria comes in from the desk in her old leggings and team T-shirt, sees you, and goes pink. "You came. You actually came. Sorry — hi."\n\n${rn}: "VICKY! My captain! My ex-captain! Ready to lose? You're gonna lose. I love you. You're gonna lose." She points at you. "You. Judge. Neutral. Totally neutral." She winks at you, which is not neutral.\n\nTHREE ROUNDS
• Round 1 — Rally: beat ${rn}'s score (Space in the green zone).
• Round 2 — Sit-off: Victoria has to stay seated on you longer than ${rn}'s wall-sit. Keep her calm (1 = reassure).
• Round 3 (only if it's 1-1) — Gas-off: sniff (E) every fart to register it.`);
        await waitNext('Round 1 ▶');
        // ROUND 1: rally
        const rinScore = R.rinRally[0] + Math.floor(Math.random() * (R.rinRally[1] - R.rinRally[0] + 1));
        say(rn, `${rn} goes first with one of the junior members feeding her balls. She's annoyingly good. "${rinScore} out of 12! Beat THAT, captain!" She's not even out of breath.\n\nVictoria, to you, quietly: "Okay. Okay. Just… keep it up. I'll serve gently. Sorry."`);
        await waitNext('Play ▶');
        const res = await rally({ title: `🏐 Round 1 · beat ${rn}'s ${rinScore}`, target: rinScore, targetName: rn, intro: `Victoria bounces the ball twice, the way she used to before a match. "Okay. For the title." She serves.` });
        if (S.ended) return { mins: 0 };
        const w1 = res.hits >= rinScore;   // ties go to the captain
        if (w1) vicW++; else rinW++;
        say('🏆 Round 1', w1 ? `${res.hits} to ${rinScore}. Victoria shrieks, then claps a hand over her mouth, then shrieks again. "SORRY. YES!" ${rn} throws her towel on the floor. "Rigged! The judge is clearly biased! …Good rally, Vicky."` : `${res.hits} to ${rinScore}. ${rn} does a lap of the studio with her arms up. Victoria laughs it off — "She was always the better setter" — but she's chewing her lip.`);
        await waitNext('Round 2 ▶');
        // ROUND 2: sit-off
        const target = R.rinWallSit[0] + Math.floor(Math.random() * (R.rinWallSit[1] - R.rinWallSit[0] + 1));
        say(rn, `${rn} slides down the wall into a wall-sit and stays there, chatting, while someone times her. At ${target} seconds she stands up, completely fine. "${target}. Your turn, captain. But you get to sit on something comfy." She looks at you. "Lucky."\n\nVictoria, very red: "I have to stay sitting on you for longer than ${target} seconds. If I panic and jump up, it doesn't count. Sorry in advance. For… all of it."`);
        try { faceBack(ID, 'mg'); } catch (e) {}
        await waitNext('Lie down ▶');
        R2 = { target, sat: 0, loss: 0 };
        let o;
        try { o = await vicSit('silownia', '🏆 Round 2 · Sit-off', `Victoria lowers herself onto you with ${rn} counting out loud. "One! Two! Engage those glutes, Vicky!" (Stay under her for ${target}+ s · 1 = reassure, 2 = tease · Esc = tap out)`, { limit: target + R.sitBuffer, fixed: true }); }
        finally { const net = R2 ? R2.sat - R2.loss : 0; R2 = Object.assign({ net }, R2); }
        const r2 = R2; R2 = null; try { const h = document.getElementById('vicHud'); if (h) h.remove(); } catch (e) {}
        if (S.ended) return { mins: 0 };
        const w2 = !o.tapped && o.win && r2.net >= r2.target;
        if (w2) vicW++; else rinW++;
        say('🏆 Round 2', w2 ? `Victoria stands up, a little wobbly, and looks at ${rn}. "${Math.floor(r2.net)} seconds." ${rn} stares. "…That's longer than mine." Victoria, very quietly: "Yeah. It is." She looks like she's grown an inch.` : o.tapped ? `You tap out. Victoria is off you in a heartbeat. "I'm sorry, I'm so sorry—" ${rn}, cheerfully: "Point to me! Don't worry Vicky, it's the judge's lungs, not you."` : `${Math.floor(r2.net)} seconds isn't enough. ${rn}: "Close! So close! Your form was great, it was all the jumping up." Victoria winces.`);
        await waitNext(vicW === rinW ? 'Tiebreaker ▶' : 'Result ▶');
        // ROUND 3: gas-off (only if 1-1)
        if (vicW === rinW) {
          say(rn, `${rn} blows the whistle she didn't need. "One-all! Tiebreaker! Old team rules." Victoria: "Rin, NO." ${rn}: "Rin, YES. Locker-room rules from 2006. Biggest wins. He judges. He sniffs, it counts." She's already lying down a towel. "Me first."\n\nHOW IT WORKS: Press E (sniff) right after every fart to register it. ${rn} goes first — skip one of hers and she calls you out (it counts double). Then Victoria — only the ones you sniff count for her.`);
          await waitNext(`${rn}'s turn ▶`);
          GO = { g: RIN, turn: 'rin', rin: 0, vic: 0, pending: [], sniffAt: 0, callouts: 0 };
          try {
            window.__fs50Variant = 'classic';
            await G('v433sit')(RIN, 'silownia', { src: 'vicgas', limit: R.gasTime, title: `🏆 Gas-off · ${rn}`, intro: `${rn} drops onto your face like she's sitting on a bench at a match. "Count 'em, judge. Every single one." (E = sniff to register · Esc = tap out)` });
            await new Promise(res2 => setTimeout(res2, CONFIG.rivalry.sniffWindow * 1000 + 300));
            if (S.ended) return { mins: 0 };
            const rinPts = GO.rin;
            say('🏆 Gas-off', `${rn} hops up. "${rinPts}! Beat that, foghorn." Victoria, scarlet: "Don't call me that in front of him!"\n\nThen, quieter, to you: "…I've been sitting on that desk chair since eight. I had the chili. I think I can beat that. Sorry. I KNOW I can beat that."`);
            try { faceBack(ID, 'mg'); } catch (e) {}
            await waitNext('Victoria\'s turn ▶');
            GO.g = ID; GO.turn = 'vic'; GO.pending = []; GO.sniffAt = 0;
            window.__fs50Variant = 'classic';
            await G('v433sit')(ID, 'silownia', { src: 'vicgas', limit: R.gasTime, title: '🏆 Gas-off · Victoria', intro: `Victoria settles onto you, takes a deep breath, and says, very formally, "Sorry in advance." (E = sniff to register · Esc = tap out)` });
            await new Promise(res2 => setTimeout(res2, CONFIG.rivalry.sniffWindow * 1000 + 300));
          } finally { var go = GO; GO = null; try { const h = document.getElementById('vicHud'); if (h) h.remove(); } catch (e) {} }
          if (S.ended) return { mins: 0 };
          const w3 = go.vic >= go.rin;   // ties go to the captain
          if (w3) vicW++; else rinW++;
          say('🏆 Gas-off', w3 ? `${go.vic} to ${go.rin}. ${rn} stares at the scoreboard, then at Victoria, then bursts out laughing and lifts her off the ground in a hug. "THAT'S MY CAPTAIN!" Victoria, mortified and glowing: "Put me down! Sorry! Don't put me down!"` : `${go.vic} to ${go.rin}. ${rn} wins on a technicality she invents on the spot. Victoria groans into her hands — and then, to everyone's surprise including her own, laughs. "Rematch. Next week. You're going DOWN, setter."`);
          await waitNext('Result ▶');
        }
        const won = vicW > rinW;
        delta(ID, won ? R.reward.win : R.reward.lose); CM.add(won ? R.conf.win : R.conf.lose);
        try { delta(RIN, 2); } catch (e) {}
        S.vicRivW = (S.vicRivW || 0) + (won ? 1 : 0); S.vicRivN = (S.vicRivN || 0) + 1;
        say('Victoria', (won ? `Victoria Sieger wins the Gym Rivalry, ${vicW}–${rinW}. ${rn} makes her a "trophy" out of a protein shaker and a sweatband. Victoria holds it over her head exactly the way she did in the photo, and then — in front of the whole back studio — she hugs you and doesn't apologise for anything.` : `${rn} takes it, ${rinW}–${vicW}. "Same time next week, captain." On the way out Victoria bumps your shoulder with hers. "Thanks for coming. Really. I'm… I'm going to win next week. Sorry. I mean it."`) + `\n\n(🏆 Rivalry ${S.vicRivW} win${S.vicRivW === 1 ? '' : 's'} of ${S.vicRivN} · ❤ +${won ? R.reward.win : R.reward.lose} · 💙 ${won ? '+' + R.conf.win : R.conf.lose})`);
        await waitNext();
        return { mins: 120 };
      } finally { window.__vicForceOutfit = null; R2 = null; GO = null; }
    }

    /* ---------- meeting her: the first time you're at the gym while she's on the desk ---------- */
    let metPend = false;
    function meetCheck() {
      try {
        if (metPend || !hasS() || S.ended || S.vicMet || (0, eval)('busy')) return;
        if (S.loc !== WORKLOC || !present(ID)) return;
        metPend = true;
        setTimeout(() => { metPend = false; if ((0, eval)('busy') || S.vicMet || S.loc !== WORKLOC || !present(ID)) return; S.vicMet = 1;
          act(async () => {
            try { S.focus = ID; renderScene(); } catch (e) {}
            say('Victoria', `Behind the IronHer front desk, a woman with a messy brown ponytail and glasses is fighting the card scanner. She's in a blue shirt and khakis that have clearly been sat in all day. She sees you, smiles, stands up to greet you — and a small, high squeak comes out of her as she leaves the chair.\n\nShe freezes. "That was the chair." Pause. "…That was not the chair. Hi. I'm so sorry. Welcome to IronHer. I'm Victoria. Please don't tell Rin."`);
            await waitNext();
            const c = await waitChoice([`"I didn't hear a thing." (kind)`, `"Pretty sure that was the chair." (play along)`, `"Wow." (tease)`]);
            if (c === 0) { delta(ID, 4); CM.add(2); say('Victoria', `Victoria looks at you as if you've just paid her the biggest compliment of her life. "You're nice. Okay. You're very nice. I'm here weekdays, eight to four. Sorry. I mean — come say hi?"`); }
            else if (c === 1) { delta(ID, 5); CM.add(1.5); say('Victoria', `"Bad chair," Victoria agrees solemnly. "Terrible chair. I'll report it." She's trying very hard not to laugh. "I'm here weekdays, eight to four. Come say hi. The chair will behave. Probably."`); }
            else { delta(ID, 1); CM.add(-4); say('Victoria', `"Yeah." She sits back down, very small. "Sorry." Then, because she can't help herself: "Lockers are on the left."`); }
            await waitNext();
            say('🏐 Victoria', `🔓 Victoria is someone you can get to know. Front desk at the gym, weekdays 8:00-16:00.\n• 💙 Her CONFIDENCE (top right) changes how she sits on you and where she goes. Be kind.\n• After her farts a prompt pops up: 1 = 💛 reassure, 2 = 😏 tease (great when she's confident, crushing when she isn't).\n• Her gas builds over her shift — lightest in the morning, worst right after work.\n• 🏐 Volleyball rally from ❤${CONFIG.rally.unlock}. 🏆 From ❤25 you can ask her to take on Rin (Thursday to Sunday) — if she's confident enough to say yes.`);
            await waitNext(); return { mins: 15 };
          }, 15);
        }, 600);
      } catch (e) { metPend = false; }
    }

    /* ---------- staying in character: gifts, group chats, Rin, talk answers ---------- */
    const GIFT_L = {
      2: [`Victoria holds the gift against her chest. "For me? You got this for ME?" She has to take her glasses off for a second. "Sorry. Allergies. Thank you."`, `"Oh, I love it. I love it. You didn't have to. I love it."`],
      1: [`"Aw, thank you! That's really sweet. Sorry, I didn't get you anything."`, `Victoria smiles at the gift. "That's lovely. Thank you."`],
      0: [`"Oh! Thank you. That's… thank you!" She puts it somewhere very carefully.`],
      '-1': [`Victoria looks at the gift for a long second. "Is this… a hint?" She laughs, a little too high. "No, it's fine. Thank you. It's fine."`, `"Oh. Ha. Right." She puts it away quickly and doesn't look at it again.`]
    };
    const GIFT_CONF = { 2: 2, 1: 0.5, 0: 0, '-1': -5 };
    const GTR_V = { pos: [`laughs a little too loudly and then apologises for it.`, `goes pink and smiles at the floor.`, `"Oh, I love that!"`], neu: [`nods politely.`, `smiles and says nothing.`], neg: [`shrinks a little in her seat.`, `says "sorry" for no reason at all.`] };
    const VIC_RIN = [`Victoria, to you: "Rin was my setter. In school. Best setter in the region." Rin: "Second best." Victoria: "You were the best." Rin, flustered for once: "…Shut up, captain."`, `Rin slaps Victoria on the back hard enough to dislodge her glasses. "Look at her! My captain! Get your knees up, Vicky, we're playing on Thursday!" Victoria: "Sorry. Yes. Thursday."`, `Victoria, quietly: "She's been telling me to 'get back in shape' for five years. She means it nicely. I think she means it nicely." Rin, who heard: "I mean it LOUDLY."`];
    const RIN_VIC = [`Rin: "Vicky! Posture! Even at the desk! ESPECIALLY at the desk!" Victoria sits up straight and apologises to nobody.`, `Rin, cheerfully oblivious: "Vicky used to spike so hard the other team cried. Now she just makes the front desk cry. With her farts. Love you, Vicky!" Victoria wants to die.`, `Rin: "Come to the Thursday session, Vicky! It'll be like old times! I'll even let you win! I won't let you win."`];
    try {
      const GB = G('GBANT');
      if (GB) {
        GB[ID] = [(o) => o === RIN_NAME() ? rnd(VIC_RIN) : `Victoria: "Oh — ${o}! Hi! Sorry. Hi."`, (o) => o === RIN_NAME() ? rnd(VIC_RIN) : `Victoria, to you: "${o} is so pretty. Is that weird to say? Sorry."`, (o) => o === RIN_NAME() ? rnd(VIC_RIN) : `Victoria smiles at ${o} and apologises for taking up the whole bench.`];
        if (GB[RIN]) GB[RIN] = GB[RIN].map(f => (o) => o === VI.name ? rnd(RIN_VIC) : f(o));
      }
    } catch (e) { warn('banter', e); }
    let giftCtx = null;
    { const _gf = G('gift'); if (typeof _gf === 'function') { window.__vicGift = async function (g, k) {
        if (g !== ID) return _gf.apply(this, arguments);
        try { const FL = G('FOODLIKE') || {}; const pref = (VI.likes[k] != null ? VI.likes[k] : (FL[ID] && FL[ID][k])) || 0; giftCtx = { pref: Math.max(-1, Math.min(2, pref)), k }; } catch (e) { giftCtx = { pref: 0 }; }
        try { return await _gf.apply(this, arguments); } finally { giftCtx = null; }
      }; (0, eval)('gift=window.__vicGift'); } }
    { const _say = G('say'); window.__vicSay = function (who, text) {
        try {
          if (typeof text === 'string') {
            if (giftCtx && /Prezent|Gift/.test(String(who))) {
              const i = text.indexOf('\n\n'); text = rnd(GIFT_L[giftCtx.pref]) + (i >= 0 ? text.slice(i) : '');
              const cv = GIFT_CONF[giftCtx.pref] + (giftCtx.k === 'odswiezacz' ? -5 : 0); giftCtx.pref = 0; giftCtx.k = null; if (cv) setTimeout(() => CM.add(cv, cv > 0 ? 'she loved the gift' : 'the gift felt like a hint'), 300);
            } else if (/Reakcje|Reactions/.test(String(who)) && text.indexOf(VI.name + ' (') >= 0) {
              text = text.split('\n').map(line => {
                const m = /^(.+?) \(([+−-]?\d+) ❤\): (.*)$/.exec(line); if (!m || m[1] !== VI.name) return line;
                if (m[3] === FILL.GCOMP || m[3] === FILL.GJEAL) return line;
                const v = parseInt(m[2].replace('−', '-'), 10) || 0;
                return `${m[1]} (${m[2]} ❤): Victoria ${rnd(GTR_V[v > 0 ? 'pos' : v < 0 ? 'neg' : 'neu'])}`;
              }).join('\n');
            } else if (CONF_REPLY.size) {   // a talk / event answer: confidence follows
              for (const [k, v] of CONF_REPLY) if (v && text.indexOf(k) >= 0) { setTimeout(() => CM.add(v, v > 0 ? 'that meant a lot' : 'that stung'), 400); break; }
            }
          }
        } catch (e) {}
        return _say.call(this, who, text);
      }; (0, eval)('say=window.__vicSay'); }

    /* ---------- the Intensity minigame: pyjama night, once she's confident ---------- */
    window.IF_ELIGIBLE = window.IF_ELIGIBLE || {};
    window.IF_ELIGIBLE[ID] = () => { try { return CM.get() >= CONFIG.conf.intensityAt && (S.symp[ID] || 0) >= 61; } catch (e) { return false; } };
    let vicStay = false;
    if (typeof stayOver === 'function') { const _so = stayOver; stayOver = async function (g) { if (g !== ID) return _so.apply(this, arguments); vicStay = true; try { return await _so.apply(this, arguments); } finally { vicStay = false; } }; }
    { const _l = libLv; libLv = function (g) { if (g === ID) return (vicStay && window.IF_ELIGIBLE[ID]()) ? 1 : 0; return _l.apply(this, arguments); }; }


    /* ---------- 🛎️ the gym in two parts: front desk (Victoria) and gym floor (Rin) ---------- */
    const ZONED = () => CONFIG.gymZones && WORKLOC === 'silownia';
    const atDeskNow = () => workNow(S.day, S.min);
    const rinAtDesk = () => !!(S.rinDrop && S.rinDrop.day === S.day && S.min < S.rinDrop.until);
    function zoneOf(g) {               // where at the gym a girl is (only Victoria and Rin are split)
      if (g === ID) return atDeskNow() ? 'desk' : 'floor';
      if (g === RIN) return rinAtDesk() ? 'desk' : 'floor';
      return null;                      // everyone else: visible in both parts
    }
    const gymZone = () => ((S.gymZone === 'floor' || !atDeskNow()) ? 'floor' : 'desk');   // off-shift, the desk part isn't its own room
    const hiddenByZone = (g) => { try { if (!ZONED() || !hasS() || S.loc !== 'silownia') return false; const z = zoneOf(g); return !!z && z !== gymZone(); } catch (e) { return false; } };
    { const _pr = G('present'); window.__vicPresent = function (g) { const r = _pr.apply(this, arguments); return r && !hiddenByZone(g); }; (0, eval)('present=window.__vicPresent'); }
    { const _h = G('here'); window.__vicHere = function () { const r = _h.apply(this, arguments); return Array.isArray(r) ? r.filter(g => !hiddenByZone(g)) : r; }; (0, eval)('here=window.__vicHere'); }
    { const _go = G('goTo'); if (typeof _go === 'function') { window.__vicGoTo = function (k) {
        try { if (k === 'silownia' && ZONED()) S.gymZone = atDeskNow() ? 'desk' : 'floor'; } catch (e) {}   // you come in through the lobby
        return _go.apply(this, arguments); }; (0, eval)('goTo=window.__vicGoTo'); } }
    // the lobby picture and name while you're at the desk
    const LS = LOCS && LOCS.silownia, LS0 = LS ? { img: LS.img, n: LS.n, d: LS.d, i: LS.i } : null;
    function applyZoneLook() {
      if (!LS) return;
      const desk = ZONED() && hasS() && S.loc === 'silownia' && gymZone() === 'desk';
      if (desk) { LS.img = IMG.bg_vic_desk ? 'bg_vic_desk' : LS0.img; LS.n = 'IronHer · Front desk'; LS.i = '🛎️'; LS.d = 'The IronHer lobby: turnstiles, a long wooden desk, a stack of rolled towels and a "JOIN TODAY!" sign. The gym floor is through the glass.'; }
      else { LS.img = LS0.img; LS.n = LS0.n; LS.d = LS0.d; LS.i = LS0.i; }
    }
    { const _rs = G('renderScene'); window.__vicRenderScene = function () { try { applyZoneLook(); } catch (e) {} return _rs.apply(this, arguments); }; (0, eval)('renderScene=window.__vicRenderScene'); }
    function zoneButton(box) {
      if (!ZONED() || S.loc !== 'silownia' || !atDeskNow() || document.getElementById('aVicZone')) return;
      const toFloor = gymZone() === 'desk';
      const b = document.createElement('button'); b.id = 'aVicZone'; b.className = 'act'; b.setAttribute('data-noi18n', '');
      b.textContent = toFloor ? `🏋️ Walk onto the gym floor (${CONFIG.zoneMins} min)` : `🛎️ Back to the front desk (${CONFIG.zoneMins} min)`;
      b.onclick = () => { if ((0, eval)('busy')) return; S.gymZone = toFloor ? 'floor' : 'desk'; S.focus = null; try { passTime(CONFIG.zoneMins); } catch (e) {} renderAll(); try { const g0 = fg(); if (g0) setFocus(g0); } catch (e) {} };
      box.prepend(b);
    }
    // Rin drifts over to the desk now and then
    const RIN_DESK = [
      { t: `Rin jogs over from the gym floor and leans on the desk, still bouncing on her toes. "Vicky! Posture! You're folding like a lawn chair!" Victoria sits up so fast her glasses slide down her nose. "Sorry—" Rin, to you: "Tell her. She listens to you."`,
        a: [[`"Her posture's fine. Leave her alone."`, 3, 2, 0, `Rin blinks. "Wow. Okay, bodyguard." Victoria looks at you like you've hung the moon.`], [`"She does slouch a bit, to be fair."`, -2, -3, 2, `Rin: "SEE?" Victoria laughs along, a beat too late.`]] },
      { t: `Rin plonks a protein shake on the desk. "For you, captain. Thirty grams. Vanilla." Victoria stares at it. "I didn't ask for—" "I know! That's why it's a gift!" Rin looks at you, beaming. "Isn't she lucky?"`,
        a: [[`"She'd rather have a coffee. Wouldn't you, Victoria?"`, 3, 2, 0, `Victoria, quietly: "…I really would." Rin shrugs and drinks the shake herself.`], [`"Very thoughtful, Rin."`, -1, -2, 2, `Rin glows. Victoria puts the shake in a drawer and doesn't look at it again.`]] },
      { t: `Rin wanders up to the desk mid-session and sniffs the air. "Vicky. Was that you? It's like — it's like a FOGHORN for the nose." She says it with total admiration. Victoria wants the floor to swallow her.`,
        a: [[`"That was me, actually." (take the bullet)`, 4, 3, -1, `Rin squints at you. "Huh. Respect." Victoria mouths 'thank you' so hard it's almost audible.`], [`Laugh.`, -2, -4, 2, `Rin laughs with you. Victoria laughs too, very small, and pulls her cardigan tighter.`]] },
      { t: `Rin leans on the desk between clients. "Remember the regional final? You served nine in a row. NINE. I set you up for every single one, but you served them." Victoria smiles at the desk. "You remember that?" "I remember everything, captain. Rematch. Any day you like. You're going down."`,
        a: [[`"My money's on Victoria."`, 3, 3, 1, `Rin: "Traitor! I love it." Victoria sits up a little straighter for the rest of her shift.`], [`"I don't know, Rin's in pretty good shape."`, -1, -3, 2, `Rin flexes. Victoria nods along. "She is. Yeah."`]] }
    ];
    let dropPend = false;
    function rinDropCheck() {
      try {
        if (dropPend || !ZONED() || !hasS() || S.ended || !S.vicMet || (0, eval)('busy')) return;
        if (S.loc !== 'silownia' || gymZone() !== 'desk' || !atDeskNow() || rinAtDesk()) return;
        if (whereAt(RIN, S.day, S.min) !== 'silownia') { S.rinDropT = S.min; return; }
        const k = 'rd' + S.day; S.rinDropN = S.rinDropN || {}; if ((S.rinDropN[k] || 0) >= CONFIG.rinDropsPerDay) return;
        if (S.rinDropT == null || S.rinDropD !== S.day || S.min < S.rinDropT) { S.rinDropT = S.min; S.rinDropD = S.day; return; }
        const steps = Math.floor((S.min - S.rinDropT) / 30); if (steps < 1) return;
        S.rinDropT += steps * 30;
        if (Math.random() > 1 - Math.pow(1 - CONFIG.rinDropChance, steps)) return;
        dropPend = true;
        setTimeout(() => { dropPend = false; if ((0, eval)('busy') || S.loc !== 'silownia' || gymZone() !== 'desk') return; rinDrop(); }, 500);
      } catch (e) { dropPend = false; }
    }
    function rinDrop(force) {
      S.rinDropN = S.rinDropN || {}; const k = 'rd' + S.day; S.rinDropN[k] = (S.rinDropN[k] || 0) + 1;
      S.rinDrop = { day: S.day, until: S.min + 45 };
      const D = RIN_DESK[(S.rinDropI = ((S.rinDropI || 0) + 1)) % RIN_DESK.length];
      act(async () => {
        try { S.focus = RIN; renderScene(); } catch (e) {}
        say(RIN_NAME() + ' 🏋️ → 🛎️', D.t);
        const c = await waitChoice(D.a.map(x => x[0]));
        const [, dv, cv, dr, txt] = D.a[c];
        delta(ID, dv); CM.add(cv, cv > 0 ? 'you had her back' : 'that stung'); if (dr) try { delta(RIN, dr); } catch (e) {}
        try { S.focus = ID; renderScene(); } catch (e) {}
        say(RIN_NAME() + ' & Victoria', txt + `\n\n(${RIN_NAME()} hangs around the desk for a while.)`);
        await waitNext(); return { mins: 10 };
      }, 10);
    }


    /* ---------- 🛎️ UNDER THE DESK — her shift minigame: you're under her, members check in, nobody can know ---------- */
    let DK = null;
    const GUESTS = [
      { n: 'a regular in a headband', a: `"Morning! Forgot my card. Again."`, v: { low: `"N-no problem! I'll — sorry — I'll look you up."`, mid: `"No worries, I'll look you up."`, high: `"Again? I'll let it slide. Go on in."` } },
      { n: 'a guy with a protein shaker', a: `"Do you sell those bars? The chocolate ones?"`, v: { low: `"Y-yes! Sorry. Three fifty. Sorry."`, mid: `"Three fifty. Chocolate's the good one."`, high: `"Three fifty. Don't tell anyone I've never eaten one."` } },
      { n: 'a pensioner in a tracksuit', a: `"Is the sauna on today, love?"`, v: { low: `"It's — yes! I think! Sorry. Yes."`, mid: `"It's on! Enjoy."`, high: `"Always on for you, Mr. Kowalski."` } },
      { n: 'a tired-looking student', a: `"Can I get a towel?"`, v: { low: `"Towel! Yes! Here. Sorry. Here."`, mid: `"Here you go."`, high: `"Here. Go get 'em."` } },
      { n: 'a woman with a yoga mat', a: `"Is the studio free at six?"`, v: { low: `"Um — let me check — sorry — yes. Yes, it's free."`, mid: `"Six is free. I'll put you down."`, high: `"It's yours. I'll put you down."` } },
      { n: 'a delivery driver', a: `"Sign here? …Are you okay? You look flushed."`, v: { low: `"FINE! I'm fine. Sorry. It's warm. Sorry."`, mid: `"Just warm in here! Thanks."`, high: `"Long shift. Where do I sign?"` } }
    ];
    const RIN_GUEST = { n: RIN_NAME(), a: `"VICKY! Why are you sitting so weird? Posture! …And why's your chair so low?"`, v: { low: `"It's — the chair's broken! Sorry! Go away! Sorry!"`, mid: `"New chair! Ergonomic! Go teach your class!"`, high: `"It's a very good chair, Rin. Go away."` }, rin: true };
    function deskHud() {
      const w = document.getElementById('zk37'); if (!w || !DK) return;
      let h = document.getElementById('vicHud'); if (!h) { h = document.createElement('div'); h.id = 'vicHud'; h.setAttribute('data-noi18n', ''); (document.getElementById('zkScene') || w).appendChild(h); }
      const sus = Math.round(DK.sus), col = sus < 40 ? '#7dffb0' : sus < 75 ? '#ffd27a' : '#ff8a8a';
      const g = DK.vis;
      h.style.borderColor = g ? '#ff8a8a' : 'rgba(122,162,255,.45)';
      h.innerHTML = `<div class="h">🛎️ Under the desk · ${g ? '🚶 ' + g.n + ' is at the desk — <span style="color:#ff8a8a">DON\'T MOVE</span>' : DK.next - DK.t < 2.2 ? '🚪 Someone\'s coming…' : 'Coast is clear — breathe, wriggle, whatever'}</div>`
        + `Suspicion <div class="bar"><u style="width:${sus}%;background:${col}"></u></div>`
        + `<span style="font-size:12px;opacity:.85">Members checked in: <b>${DK.guests}</b> · While someone is at the desk, anything but holding your breath (Space) makes a noise. Esc = tap out (you crawl out quietly).</span>`;
    }
    function deskNoise(why) {
      if (!DK || !DK.vis) return;
      const now = performance.now(); if (now - (DK.lastNoise || 0) < 600) return; DK.lastNoise = now;
      DK.sus = Math.min(100, DK.sus + CONFIG.desk.noise); DK.noises++;
      banner(`🔊 A noise under the desk!<small>${DK.vis.n}: "${rnd(['Did you hear that?', '…What was that?', 'Is there a dog under there?', 'Huh?'])}"</small>`);
      setTimeout(() => chat(CM.tier() === 'high' ? rnd([`Victoria, smooth: "Pipes. Old building."`, `Victoria doesn't blink. "Ventilation. It does that."`]) : CM.tier() === 'mid' ? rnd([`Victoria: "Pipes! Old building! Ha."`, `Victoria kicks you, very gently. "Ventilation."`]) : rnd([`Victoria, way too loud: "THAT WAS THE PIPES."`, `Victoria makes a strangled noise. "Sorry! Hiccups! Sorry!"`]), false), 300);
      deskCheck();
    }
    function deskFartDuringGuest(z) {
      const c = CM.get(), add = CONFIG.desk.fartSus * (c >= CONFIG.conf.high ? 0.35 : c < 34 ? 1.4 : 1) * (0.7 + smellLevel() / 4);
      DK.sus = Math.min(100, DK.sus + add);
      setTimeout(() => chat(c >= CONFIG.conf.high ? rnd([`The ${DK.vis ? DK.vis.n : 'member'} sniffs and frowns. Victoria, sweetly: "Leg day. The whole building smells like this."`, `Victoria doesn't even blink. "Mm. Somebody's protein shake. Have a good workout!"`]) : c < 34 ? rnd([`It slips out. Victoria goes scarlet. "S-SORRY. The chair! It's the CHAIR!"`, `Victoria makes a tiny despairing noise. The member takes a step back.`]) : rnd([`The member wrinkles their nose. Victoria: "…Gym smells! Ha. Sorry."`, `Victoria coughs loudly to cover it. It doesn't help.`]), false), 200);
      deskCheck();
    }
    function deskCheck() {
      if (!DK || DK.caught || DK.sus < 100) return;
      DK.caught = true;
      const z = Zk(); banner(`👀 Caught!<small>${DK.vis ? DK.vis.n : 'Someone'} leans over the desk…</small>`);
      setTimeout(() => { try { if (z && !z.done) G('zkEnd')('auto'); } catch (e) {} }, 1400);
    }
    function deskTick(z, dt) {
      if (z.phase !== 'sit') return;
      DK.t += dt; deskHud();
      if (DK.vis) {
        if (DK.t >= DK.vis.until) {
          const g = DK.vis; DK.vis = null; DK.guests++; DK.next = DK.t + CONFIG.desk.gap[0] + Math.random() * (CONFIG.desk.gap[1] - CONFIG.desk.gap[0]);
          chat(`${g.n[0].toUpperCase() + g.n.slice(1)} heads off to the changing rooms.`, true);
          // she let it build while they were here: now she lets it go
          if (DK.held) { DK.held = false; try { if (isFinite(z.nextF)) z.nextF = Math.min(z.nextF, z.t + 0.8); } catch (e) {} setTimeout(() => chat(CM.tier() === 'high' ? `Victoria, the second they're gone: "Okay. I've been holding that one for you."` : `Victoria, whispering: "Sorry — I held it as long as I could—"`, false), 300); }
          if (z.air < 25) setTimeout(() => { try { if (!z.done && CM.get() < CONFIG.conf.high) lift(z, 'care'); } catch (e) {} }, 500);
        } else {
          // she tries to hold it while someone's there (confident Victoria is good at it)
          if (isFinite(z.nextF) && z.nextF - z.t < 0.6 && !DK.heldTry) { DK.heldTry = true; const hold = CM.get() >= CONFIG.conf.high ? 0.9 : CM.get() < 34 ? 0.35 : 0.6; if (Math.random() < hold) { z.nextF = DK.vis.until + 0.3; DK.held = true; } }
        }
      } else {
        DK.sus = Math.max(0, DK.sus - CONFIG.desk.decay * dt);
        if (DK.t >= DK.next && DK.t < CONFIG.desk.time - 6) {
          const pool = (!DK.rinDone && DK.guests >= 2 && Math.random() < 0.35) ? [RIN_GUEST] : GUESTS;
          const g = rnd(pool); if (g.rin) DK.rinDone = true;
          const st = CONFIG.desk.stay[0] + Math.random() * (CONFIG.desk.stay[1] - CONFIG.desk.stay[0]);
          DK.vis = Object.assign({}, g, { until: DK.t + st * (g.rin ? 1.3 : 1) }); DK.heldTry = false; panicClose();
          banner(`🚶 ${g.n}<small>stay completely still</small>`);
          chat(`${g.rin ? '' : 'A member — '}${g.n}: ${g.a}`, true);
          setTimeout(() => { if (DK && DK.vis && DK.vis.n === g.n) chat(g.v[CM.tier()], false); }, 1300);
        }
      }
    }
    window.addEventListener('keydown', (e) => { if (DK && DK.vis && !e.repeat && e.key !== 'Escape' && e.code !== 'Space') deskNoise('key'); }, true);   // holding your breath (Space) is silent
    window.addEventListener('pointerdown', (e) => { if (DK && DK.vis && e.target && e.target.closest && e.target.closest('#zk37') && !e.target.closest('#zkStop')) { const bt = e.target.closest('button'); if (bt && /hold your breath|wstrzymaj/i.test(bt.textContent)) return; deskNoise('click'); } }, true);
    function deskButton(box) {
      if (document.getElementById('aVicDesk')) return;
      if (S.loc !== WORKLOC || !atDeskNowSafe()) return;
      const done = S.daily && S.daily.vicDesk, lockd = (S.symp[ID] || 0) < CONFIG.desk.unlock;
      const b = document.createElement('button'); b.id = 'aVicDesk'; b.className = 'act'; b.setAttribute('data-noi18n', '');
      b.textContent = `🛎️ Hide under her desk (1 h)${done ? ' ✔ today' : lockd ? ` · from ❤${CONFIG.desk.unlock}` : ''}`;
      b.disabled = !!(done || lockd);
      b.onclick = () => { S.daily = S.daily || {}; S.daily.vicDesk = 1; act(deskGame, 60); };
      box.appendChild(b);
    }
    const atDeskNowSafe = () => { try { return workNow(S.day, S.min) && (!CONFIG.gymZones || WORKLOC !== 'silownia' || S.gymZone !== 'floor'); } catch (e) { return false; } };
    async function deskGame() {
      const t = CM.tier();
      say('Victoria', t === 'high' ? `Victoria glances at the door, then at you, then at the gap under the front desk. She pushes her chair back. "In you get. Nobody comes round this side." She smiles slowly. "I'll be sitting on you for the rest of my shift. Try not to make a sound."` : t === 'mid' ? `Victoria looks at the gap under the desk, then at you, and turns pink. "You want to… under there? While I'm working?" She checks the door. "Okay. Okay! But you have to be SO quiet. If anyone finds out I'll die. Sorry. Get in."` : `Victoria stares at you. "Under the DESK? While people are coming in?" She's bright red. "That's — I'd be so — what if someone—" A long pause. "…You'd really want to? Okay. Okay. But please, please be quiet."`);
      await waitNext('Crawl under ▶');
      say('🛎️ Under the desk', `HOW IT WORKS\n• Victoria sits on you for the rest of her shift (about ${CONFIG.desk.time} s).\n• Members come to the desk every few seconds. While someone is there: DON'T MOVE — holding your breath (Space) is fine, anything else (sniffing, deep breaths, wriggling, panic answers) makes a noise and raises their suspicion. Between members you can do whatever you need.\n• Her farts while someone's at the desk raise suspicion too. She'll try to hold them — confident Victoria is much better at it — and let them go once they've gone.\n• Suspicion 100 = you're caught. Esc taps out (you crawl out quietly).`);
      await waitNext('Start ▶');
      try { faceBack(ID, 'mg'); } catch (e) {}
      DK = { t: 0, next: 3.5, vis: null, sus: 0, guests: 0, noises: 0, caught: false, held: false, rinDone: false };
      let o;
      try { o = await vicSit(WORKLOC, '🛎️ Under the desk', `Victoria scoots her chair in and settles down onto you, smoothing her khakis. Above you, the turnstile beeps. "Welcome to IronHer!"`, { limit: CONFIG.desk.time, fixed: true }); }
      finally { var dk = DK; DK = null; try { const h = document.getElementById('vicHud'); if (h) h.remove(); } catch (e) {} }
      if (S.ended) return { mins: 0 };
      const R = CONFIG.desk;
      if (dk.caught) {
        delta(ID, R.reward.caught); CM.add(R.conf.caught, 'you got caught');
        say('Victoria', CM.tier() === 'high' ? `The member leans over the desk and stares. You stare back. Victoria, without missing a beat: "He's fixing the chair. Have a good workout!" They leave very fast. Victoria bursts out laughing. "Okay. Maybe not again for a while."\n\n(❤ +${R.reward.caught} · 💙 ${R.conf.caught})` : `The member leans over the desk and sees you. There is a very long silence. Victoria makes a sound like a kettle. "He's — fixing — the CHAIR." They leave. Victoria puts her face on the desk and stays there for a full minute. "I'm going to have to move countries. Sorry. Not your fault. Sorry."\n\n(❤ +${R.reward.caught} · 💙 ${R.conf.caught})`);
      } else if (o.tapped) {
        delta(ID, R.reward.tap);
        say('Victoria', `You tap her ankle and slide out the back when the coast is clear. Victoria leans down, flustered. "You okay? That was… a lot. Sorry. Thank you."\n\n(❤ +${R.reward.tap})`);
      } else {
        const v = Math.round(R.reward.win + R.reward.perGuest * dk.guests);
        delta(ID, v); CM.add(R.conf.win, 'nobody noticed a thing');
        S.vicDeskWins = (S.vicDeskWins || 0) + 1;
        say('Victoria', (CM.tier() === 'high' ? `Her shift ends. Victoria stands up, stretches, and looks down at you, very pleased with herself. "${dk.guests} members. Not one of them knew. I could get used to this chair."` : `Her shift ends. Victoria scoots back and helps you out, red to the ears and grinning. "${dk.guests} people! Nobody knew! That was the most nervous I've been since the regional final. …Can we do it again? Sorry. Can we?"`) + `\n\n(🛎️ ${dk.guests} members · ${dk.noises} noise${dk.noises === 1 ? '' : 's'} · ❤ +${v} · 💙 +${R.conf.win})`);
      }
      await waitNext(); return { mins: 60 };
    }

    // a button for saving the workout pictures (no console needed); it disappears once her workout pictures are in
    function exportButton(box) {
      if (document.getElementById('aVicExp') || S.loc !== 'silownia' || gymArtOK() || !CONFIG.exportButton) return;
      const b = document.createElement('button'); b.id = 'aVicExp'; b.className = 'act'; b.setAttribute('data-noi18n', '');
      b.textContent = '🖼️ Save the workout pictures (for Victoria\'s art)';
      b.onclick = () => { const k = window.VIC_EXPORT_GYM(); try { toast(`🖼️ Saving ${k.length} pictures to your Downloads folder. (Turn this button off with exportButton: false at the top of victoria_mod.js.)`); } catch (e) {} };
      box.appendChild(b);
    }

    /* ---------- action buttons ---------- */
    { const _ra = renderActions; renderActions = function () {
        const r = _ra.apply(this, arguments);
        try {
          if (hasS() && S.loc === 'h_' + ID) { const fix = () => { const w = document.createTreeWalker(document.getElementById('actions') || document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/silk robe|szlafrok/i.test(n.textContent)) n.textContent = n.textContent.replace(/(👘\s*)?(silk robe|szlafrok)/i, '🏐 Team-shirt pyjamas'); }; fix(); setTimeout(fix, 40); setTimeout(fix, 250); }
          { const box0 = document.getElementById('actions'); if (box0 && hasS()) { zoneButton(box0); exportButton(box0); } }
          try { if (hasS() && S.vicMet && present(RIN) && !present(ID) && S.loc === 'silownia') { const bx = document.getElementById('actions'); if (bx) rinRivalryButton(bx); } } catch (e) {}
          if (!hasS() || !present(ID) || !S.vicMet) return r;
          const box = document.getElementById('actions'); if (!box) return r;
          rallyButton(box); rivalryButton(box); deskButton(box);
        } catch (e) { warn(e); }
        return r;
      }; }
    function rivTick() {}
    { const _ra = renderAll; renderAll = function () { try { syncGids(); applyTier(); } catch (e) {} const r = _ra.apply(this, arguments); try { CM.render(); meetCheck(); rivTick(); rinDropCheck(); } catch (e) {} return r; }; }
    setInterval(() => { try { syncGids(); CM.render(); meetCheck(); applyTier(); } catch (e) {} }, 1000);

    /* chat lines (needs scarlet_mod.js for the chat box; harmless without it) */
    const addQuips = () => applyTier(true);
    addQuips(); setTimeout(addQuips, 1500);

    /* ---------- 💺 Living Chair: she only turns up there once you've met her ---------- */
    { const _k8 = G('zkKey8'); if (typeof _k8 === 'function') { window.__vicKey8 = function (g) { if (g === ID && !(hasS() && S.vicMet)) return null; return _k8.apply(this, arguments); }; (0, eval)('zkKey8=window.__vicKey8'); } }

    /* ---------- 🏋️ the gym Workout minigame: at max confidence Victoria can take Rin's place ----------
       Needs her four workout pictures (gym52_vic_bench_up / _bench_down / _push_up / _push_down, same framing as Rin's).
       Until they exist this does nothing. VIC_EXPORT_GYM() saves the game's own workout pictures to copy the framing from. */
    const GYM_KEYS = ['bench_up', 'bench_down', 'push_up', 'push_down'];
    const VIC_GEOM = { up: { bx: .585, by: .61, off: .068, rx: .075, ry: .09 }, dn: { bx: .56, by: .61, off: .075, rx: .08, ry: .095 } };   // where her cheeks are in her bench pictures (for the jiggle)
    const gymArtOK = () => GYM_KEYS.every(k => IMG['gym52_vic_' + k]);
    let GYMV = null;   // the Victoria workout in progress
    function gymCameoRoll() {
      const C = CONFIG.gymCameo;
      if (!gymArtOK() || !hasS() || S.loc !== 'silownia') return false;
      if (CM.get() < C.at || (S.symp[ID] || 0) < C.affection) return false;
      if (whereAt(ID, S.day, S.min) !== 'silownia') return false;   // she has to be at the gym (desk or floor)
      return window.__vicGymForce || Math.random() < C.chance;
    }
    function gymStart() {
      const saved = {}; GYM_KEYS.forEach(k => { saved[k] = IMG['gym52_rin_' + k]; IMG['gym52_rin_' + k] = IMG['gym52_vic_' + k]; });
      saved.p_lana = IMG.p_lana; if (IMG.p_victoria) IMG.p_lana = IMG.p_victoria;
      try { const GE = window.GYM52 && GYM52.GEOM; if (GE) { saved.geom = JSON.parse(JSON.stringify(GE)); Object.assign(GE.up, VIC_GEOM.up); Object.assign(GE.dn, VIC_GEOM.dn); } } catch (e) {}
      const realSymp = S.symp;
      const px = new Proxy(realSymp, { get: (t, k) => k === RIN ? t[ID] : t[k], set: (t, k, v) => { t[k === RIN ? ID : k] = v; return true; } });
      S.symp = px;
      GYMV = { saved, realSymp, obs: null, t0: Date.now() };
      // her lines instead of Rin's, and her name on the labels
      const LINES = {}; const add = (arr, cat) => arr.forEach(x => LINES[x] = cat);
      add(["Hold still, I'm sitting.", "Seat's free? Good.", "Don't mind me. Keep pushing.", "Comfy seat. Keep going."], 'join');
      add(["Bored now.", "Fine. Breathe, rookie.", "That's enough charity for today."], 'leave');
      add(["Ten reps. Don't embarrass me.", "Elbows in. Breathe out on the push.", "Slower down, faster up. Go.", "Rest's over. Push-ups, rookie."], 'coach');
      add(["Oops. Keep lifting.", "Don't you dare stop now.", "Breathe through it. Or don't."], 'fart');
      const fix = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const todo = [];
        while ((n = w.nextNode())) todo.push(n);
        for (const n2 of todo) { let t = n2.textContent; const tt = t.trim().replace(/^[“"]|[”"]$/g, '');
          if (LINES[tt]) { n2.textContent = t.replace(tt, rnd(GYM_VIC[LINES[tt]])); continue; }
          if (/\bRin\b|\bRIN\b/.test(t)) n2.textContent = t.replace(/\bRin\b/g, 'Victoria').replace(/\bRIN\b/g, 'VICTORIA'); } };
      const hook = () => { const o = document.getElementById('gym52'); if (!o) return false; fix(o);
        GYMV.obs = new MutationObserver(() => { try { GYMV.obs.disconnect(); fix(o); GYMV.obs.observe(o, { subtree: true, childList: true, characterData: true }); } catch (e) {} });
        GYMV.obs.observe(o, { subtree: true, childList: true, characterData: true }); return true; };
      let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 50);
      const end = setInterval(() => { if (document.getElementById('gym52') || Date.now() - GYMV.t0 < 3000) return; clearInterval(end); gymStop(); }, 500);
      setTimeout(() => { try { toast(`🏋️ Victoria spots you from across the gym and wanders over, grinning. "Mind if I help?"`); } catch (e) {} }, 400);
    }
    function gymStop() {
      if (!GYMV) return; const G2 = GYMV; GYMV = null;
      try { if (G2.obs) G2.obs.disconnect(); } catch (e) {}
      GYM_KEYS.forEach(k => { IMG['gym52_rin_' + k] = G2.saved[k]; });
      if (G2.saved.p_lana !== undefined) IMG.p_lana = G2.saved.p_lana;
      try { const GE = window.GYM52 && GYM52.GEOM; if (GE && G2.saved.geom) { Object.assign(GE.up, G2.saved.geom.up); Object.assign(GE.dn, G2.saved.geom.dn); } } catch (e) {}
      try { const W2 = window.GYM52 && GYM52.wob; if (W2) W2.src = {}; } catch (e) {}
      try { if (S.symp !== G2.realSymp) S.symp = G2.realSymp; } catch (e) {}
    }
    // during her workout the game asks about "Rin": answer with Victoria
    { const _ln = G('libNow'); if (typeof _ln === 'function') { window.__vicLibNow = function (g) { if (GYMV && g === RIN) return 85; return _ln.apply(this, arguments); }; (0, eval)('libNow=window.__vicLibNow'); } }
    { const _cd = G('cond'); if (typeof _cd === 'function') { window.__vicCond = function (g) { if (GYMV && g === RIN) { const c = _cd.call(this, ID) || {}; return Object.assign({}, c, { gas: Math.max(2, Math.round(gasLevel())) }); } return _cd.apply(this, arguments); }; (0, eval)('cond=window.__vicCond'); } }
    { const _pr2 = G('present'); window.__vicPresent2 = function (g) { if (GYMV && g === RIN) return true; return _pr2.apply(this, arguments); }; (0, eval)('present=window.__vicPresent2'); }
    document.addEventListener('click', (e) => {
      try { const b = e.target && e.target.closest && e.target.closest('#actions button'); if (!b || GYMV) return;
        if (!(b.id === 'aGym52' || /Workout/i.test(b.textContent)) || b.disabled || S.loc !== 'silownia') return;
        if (gymCameoRoll()) gymStart();
      } catch (err) { warn(err); }
    }, true);
    window.VIC_EXPORT_GYM = () => {
      const keys = Object.keys(IMG).filter(k => /^gym52_(rin_)?(bench|push)_(up|down)$/.test(k) || /^gym52_vic_/.test(k));
      let i = 0;
      for (const k of keys) { const src = IMG[k]; if (!src || typeof src !== 'string') continue;
        const ext = (/^data:image\/(\w+)/.exec(src) || [, 'png'])[1].replace('jpeg', 'jpg');
        setTimeout(() => { const a = document.createElement('a'); a.href = src; a.download = k + '.' + ext; document.body.appendChild(a); a.click(); a.remove(); }, 400 * i++); }
      console.log('[Victoria mod] saving', keys.length, 'pictures:', keys.join(', '));
      return keys;
    };

    /* ---------- 🏋️ FACE SQUATS with Victoria: Rin's Face Squats minigame, her lines, only when she's confident (67+) ---------- */
    try {
      const MG = G('MG'), WP = window.WP51;
      if (MG && MG.plank && !MG.vsquat) {
        const P0 = MG.plank;
        MG.vsquat = Object.assign({}, P0, { id: 'vsquat', g: ID, n: 'Face Squats with Victoria', locs: ['silownia', 'h_' + ID], home: true, unlock: P0.unlock || 25,
          place: 'A mat on the gym floor (or her living-room rug): you lie down, Victoria does squats over you — every rep finishing on your face',
          btn: '💪 I\'M COUNTING', m1: '💪 Strength',
          intro: `Victoria drops a mat on the floor and points at it. "Lie down. Leg day. I do squats, you count — and every rep finishes on your face, so we know it's full range of motion." She's been on that desk chair since eight, and she's grinning. "First one to quit buys the shakes."`,
          lines: [`Victoria: "Ha! That one was for you!" — sitting down on your face.`, `"Breathe from your diaphragm. Deep. Yes, like that. Deeper."`, `Victoria hovers over you at the bottom of a squat and lets one go from five centimetres.`, `"Resistance training. For your nose."`, `"Count out loud, rookie. Oh — you can't."`, `"Rin does these with a barbell. I do them with you."`],
          ev: [{ q: `Victoria pauses at the bottom of a rep, right on your face. "Shaking already, rookie?"`, o: [[`"I'm just warming up."`, { m: -4, symp: 6 }, `"Ooh, a contender." She presses down and lets one go in your honour.`], [`Focus on your breathing`, { m: 8 }, `In, out. Better not to think about what.`], [`Offer a draw`, { m: 12, symp: -4 }, `"Draws are for setters." She sits down for a full five seconds.`]] },
            { q: `Victoria settles at the bottom of a rep and looks down at you, very pleased with herself. "Smell that? That's eight hours of desk chair."`, o: [[`Nod gravely from underneath`, { m: 4, symp: 4 }, `Victoria snorts with laughter and nearly loses her balance — straight onto you.`], [`"Rin's are worse."`, { m: 6, symp: -5 }, `"Excuse me?" Victoria punishes you with a rapid-fire volley.`], [`Hold your breath`, { m: -6, s: -2 }, `Squats without breathing: a new difficulty level. For you.`]] }] });
        if (WP && WP.CFG && WP.CFG.plank) { WP.CFG.vsquat = Object.assign({}, WP.CFG.plank, { open: [`"Leg day. Your face is the bench. Count my reps."`, `"Captain's squats. Don't move — breathe when I come up."`, `"Full range of motion, rookie. All the way down."`], where: 'gym mat' }); if (WP.NAME) WP.NAME.vsquat = 'Face Squats with Victoria'; }
      }
      const _mu = G('mgUnlocked');
      if (typeof _mu === 'function') { window.__vicMgUnlocked = function (D) {
          if (D && D.id === 'vsquat') { try { if (CM.get() < CONFIG.conf.high) return false; if (S.loc === WORKLOC && workNow(S.day, S.min)) return false; } catch (e) { return false; } }
          return _mu.apply(this, arguments); }; (0, eval)('mgUnlocked=window.__vicMgUnlocked'); }
    } catch (e) { warn('squats', e); }

    window.VIC_STATUS = () => { try { const st = { modLoaded: true, met: !!S.vicMet, affection: S.symp[ID] || 0, confidence: Math.round(CM.get()), gasNow: +gasLevel().toFixed(2), smellNow: +smellLevel().toFixed(2), gymZone: S.gymZone, whereNow: whereAt(ID, S.day, S.min), youAreAt: S.loc, outfit: outfitOf(ID), rivalryReady: rivReady(), rivalryThisWeek: S.vicRivWeek === weekOf(S.day), rivalryWins: S.vicRivW || 0 }; console.table(st); return st; } catch (e) { return String(e); } };
    window.VICTORIA = { CONFIG, CM, vicSit, rally, rivalry, lift, panicOpen, VS, rinDrop, deskGame, get DK() { return DK; }, gymStart, gymStop, rivAccept, applyTier, get GYMV() { return GYMV; }, zone: (z) => { if (z) { S.gymZone = z; renderAll(); } return S.gymZone; }, get R2() { return R2; }, get GO() { return GO; }, gasLevel, shiftF,
      conf: (v) => { if (v != null) CM.set(v); CM.render(); return CM.get(); } };
  }

  function VICTORIA_ART() {
    return {
      front: (window.__ART||{})['victoria_01_front'], back: (window.__ART||{})['victoria_02_back'], sit: (window.__ART||{})['victoria_03_sit'], thumb: (window.__ART||{})['victoria_04_thumb'],
      casualFront: (window.__ART||{})['victoria_05_casualFront'], casualBack: (window.__ART||{})['victoria_06_casualBack'], casualSit: (window.__ART||{})['victoria_07_casualSit'],
      gymFront: (window.__ART||{})['victoria_08_gymFront'], gymBack: (window.__ART||{})['victoria_09_gymBack'], gymSit: (window.__ART||{})['victoria_10_gymSit'],
      swimFront: (window.__ART||{})['victoria_11_swimFront'], swimBack: (window.__ART||{})['victoria_12_swimBack'], swimSit: (window.__ART||{})['victoria_13_swimSit'],
      homeFront: (window.__ART||{})['victoria_14_homeFront'], homeBack: (window.__ART||{})['victoria_15_homeBack'], homeSit: (window.__ART||{})['victoria_16_homeSit'],
      room: (window.__ART||{})['victoria_17_room'], desk: (window.__ART||{})['victoria_18_desk'],
      gymBenchUp: (window.__ART||{})['victoria_19_gymBenchUp'], gymBenchDown: (window.__ART||{})['victoria_20_gymBenchDown'], gymPushUp: (window.__ART||{})['victoria_21_gymPushUp'], gymPushDown: (window.__ART||{})['victoria_22_gymPushDown']
    };
  }
})();

/* =====================================================================================
   🛏️ Victoria's bed picture (sleepovers + the bed massage zones) and her own sleep lines
   ===================================================================================== */
(function () {
  'use strict';
  if (window.__victoriaBedMod) return; window.__victoriaBedMod = 1;
  const ID = 'victoria', G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const BED = { victoria: {
      zones: { back: [.38, .33], butt: [.58, .55], thighs: [.62, .75], calves: [.78, .62], feet: [.85, .55], sheet: [.75, .30] },
      txt: { talk: [`"…no phones in my lecture hall… mm…"`, `"…bump, set… SPIKE…"`, `"…cite your SOURCES…"`, `Victoria fell asleep with her glasses on again. They're slowly sliding down her nose with every snore.`],
        cud: `Victoria rolls toward you in her sleep and pulls you in against her, firm, like a teammate after a win. "Good hustle," she mumbles.`,
        roll: `Victoria shifts in her sleep and starts rolling over onto your side!`,
        m: { base: `"Morning. Coffee's in the pot. I have a lecture at nine, so we're doing this quickly."`, cud: `"Did I… hold onto you all night? That's… I'll just get the coffee." She's blushing behind the mug.`, free: `"You wriggled free? Good footwork. Points for agility."`, farts: `"Whatever you heard last night, we are not discussing it before I've had coffee. Or after."`, out: `"You spent the night on the very edge? It's a queen. There's room. Sit closer to the net next time."`, squish: `"I dreamt I was sitting on a little squeaky volleyball… that was YOU? Oh no. Are you okay?"` } }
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

/* =====================================================================================
   VICTORIA · 💕 THE DATE: "I've still got it"
   First date: the game's own 💕 button at ❤80 (needs a 📱 date permit). After that, "🏐 Another date night"
   at her flat in the evening (also needs a permit).
   1) 🍔 The bar, in her ribbed knit dress: she eats like she's still in training. Egg her on, or don't.
   2) 🏐 The walk home: a pickup game on the park's sand court. She plays in her dress, barefoot, and the
      students can't believe it. "Do you play professionally?!" She doesn't. She never did after college.
      But for one night she's got it, and her Confidence jumps.
   3) 🏠 Home, wiped out, down to her underwear: "My legs are done. I need to rest them. On you."
      💦 The sweaty sit: a heavy dinner + a hard game in a dress that doesn't breathe. A high smell floor from the
      start, lots of small ones early (too soon after dinner), and SWEAT ON YOUR SCREEN: it fogs and drips the
      longer she sits, hides her tells, and stays on your face afterwards until you wipe it off.
   ===================================================================================== */
(function () {
  'use strict';
  if (window.__vicDateMod) return; window.__vicDateMod = 1;
  const ID = 'victoria';
  const G = (n) => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const warn = (...a) => { try { console.warn('[Victoria date]', ...a); } catch (e) {} };
  const hasS = () => { try { return typeof S !== 'undefined' && !!S; } catch (e) { return false; } };
  const A = () => window.__ART || {};
  const CONFIG = {
    sit: { limit: 75, smellFloor: 62, early: 22, earlyEvery: [2.5, 4.5], earlyDmg: 0.55 },   // the date sit
    sweat: { perSec: 1.4, max: 100, wipeMins: 5, fadePerHour: 12 },                          // the sweat on your screen
    hearts: { game: 4, sit: 6, tap: 2 }, conf: { game: 15, sit: 5 }
  };
  const say = (t) => G('say')('Victoria', t);
  const sayAs = (who, t) => G('say')(who, t);
  const next = () => G('waitNext')();
  const choose = (o) => G('waitChoice')(o);
  const delta = (k, v) => { try { G('delta')(k, v); } catch (e) {} };
  const conf = (v) => { try { const C = window.VICTORIA && VICTORIA.CM; if (C) C.set(Math.min(100, C.get() + v)); } catch (e) {} };
  const N = () => window.NAUSEA || null;

  /* ---------- art ---------- */
  function installArt() {
    const IMG = G('IMG'), GUST = G('GUST'), ZDM = (window.__v43zd && __v43zd.ZDM) || G('ZDM'); if (!IMG) return false;
    const a = A(), put = (k, v) => { if (v) IMG[k] = v; };
    put('fb_' + ID + '_date', a.victoria_23_dateFront); put('bk_' + ID + '_date', a.victoria_24_dateBack);
    put('fb_' + ID + '_sweat', a.victoria_25_sweatFront); put('bk_' + ID + '_sweat', a.victoria_26_sweatBack);
    put('zk_' + ID + '_sweat', a.victoria_27_sweatSit);
    if (IMG['zk_' + ID + '_casual'] && !IMG['zk_' + ID + '_date']) IMG['zk_' + ID + '_date'] = IMG['zk_' + ID + '_casual'];
    if (GUST) { GUST['fb_' + ID + '_date'] = [0.53, 0.5]; GUST['bk_' + ID + '_date'] = [0.45, 0.5]; GUST['fb_' + ID + '_sweat'] = [0.55, 0.5]; GUST['bk_' + ID + '_sweat'] = [0.42, 0.5];
      GUST['zk_' + ID + '_sweat'] = [0.5, 0.77]; if (GUST['zk_' + ID + '_casual']) GUST['zk_' + ID + '_date'] = GUST['zk_' + ID + '_casual'].slice(); }
    try { if (ZDM) { ZDM.bk = ZDM.bk || {}; ZDM.zkw = ZDM.zkw || {}; ZDM.bk['bk_' + ID + '_date'] = [0.45, 0.52, 0.7]; ZDM.bk['bk_' + ID + '_sweat'] = [0.42, 0.52, 0.7]; ZDM.zkw['zk_' + ID + '_sweat'] = [1, 1, 1, 1, 1]; } } catch (e) {}
    try { const C = G('ZKCAL_DEF'), src = C && (C['zk_karolina|mini'] || C['zk_lana|mini']); if (src) C['zk_' + ID + '_sweat|mini'] = Object.assign({}, src, { bx: 0.5, by: 0.77 }); } catch (e) {}
    try { const OUTN = G('OUTN'); if (OUTN) { if (!OUTN.date) OUTN.date = '💕 Date night'; if (!OUTN.sweat) OUTN.sweat = '💦 After the game'; } } catch (e) {}
    return true;
  }

  /* ---------- 💦 sweat on your screen ---------- */
  function sweatLvl() { return hasS() ? (S.vicSweat || 0) : 0; }
  function sweatDraw() {
    let el = document.getElementById('vicSweat'); const v = sweatLvl();
    if (v <= 0.5) { if (el) el.remove(); return; }
    if (!document.getElementById('vicSweatCss')) { const st = document.createElement('style'); st.id = 'vicSweatCss';
      st.textContent = `#vicSweat{position:fixed;inset:0;pointer-events:none;z-index:25000;transition:opacity .6s}
#vicSweat .fog{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(255,255,255,0) 38%,rgba(236,232,220,.55) 78%,rgba(226,220,204,.85) 100%);backdrop-filter:blur(1.5px)}
#vicSweat .d{position:absolute;width:9px;height:14px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.95),rgba(220,230,235,.55) 45%,rgba(160,175,180,.35) 75%,rgba(120,130,135,.2));box-shadow:0 1px 2px rgba(0,0,0,.15);animation:vicDrip linear infinite}
#vicSweat .d::after{content:'';position:absolute;left:3px;top:-18px;width:3px;height:20px;border-radius:2px;background:linear-gradient(rgba(220,230,235,0),rgba(220,230,235,.45))}
@keyframes vicDrip{0%{transform:translateY(-10px)}100%{transform:translateY(55vh)}}`;
      document.head.appendChild(st); }
    if (!el) { el = document.createElement('div'); el.id = 'vicSweat'; el.innerHTML = '<div class="fog"></div>'; document.body.appendChild(el); }
    el.style.opacity = Math.min(1, v / 70).toFixed(2);
    const want = Math.round(4 + v / 6), have = el.querySelectorAll('.d').length;
    for (let k = have; k < want; k++) { const d = document.createElement('div'); d.className = 'd';
      const edge = Math.random(); d.style.left = (edge < 0.5 ? Math.random() * 22 : 78 + Math.random() * 22) + 'vw'; d.style.top = (Math.random() * 45) + 'vh';
      d.style.animationDuration = (5 + Math.random() * 7) + 's'; d.style.animationDelay = (-Math.random() * 8) + 's'; el.appendChild(d); }
  }
  function setSweat(v) { if (!hasS()) return; S.vicSweat = Math.max(0, Math.min(CONFIG.sweat.max, v)); sweatDraw(); }
  async function wipe() { setSweat(0); G('say')('💦', `You find a towel and wipe Victoria off your face. It takes a while. It takes two towels.`); await next(); return { mins: CONFIG.sweat.wipeMins }; }

  /* ---------- 💕 the date ---------- */
  const DATE_CD = 3;   // days between date nights
  function nightPark(on) {   // the park picture is daytime: make it night for the walk home
    try { let st = document.getElementById('vicNightCss'); if (!st) { st = document.createElement('style'); st.id = 'vicNightCss';
        st.textContent = 'body.vicNightPark #sceneBg{filter:brightness(.38) saturate(.7) hue-rotate(-14deg) contrast(1.08)!important;transition:filter .8s}' +
          '#vicFlood{position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse 40% 55% at 30% 0%,rgba(255,244,200,.30),transparent 70%),radial-gradient(ellipse 40% 55% at 72% 0%,rgba(255,244,200,.26),transparent 70%),linear-gradient(180deg,rgba(10,18,48,.35),rgba(10,14,30,.15));mix-blend-mode:screen;transition:opacity .8s}';
        document.head.appendChild(st); }
      document.body.classList.toggle('vicNightPark', !!on);
      let f = document.getElementById('vicFlood'); const bg = document.getElementById('sceneBg');
      if (on && !f && bg && bg.parentNode) { f = document.createElement('div'); f.id = 'vicFlood'; const cs = getComputedStyle(bg); f.style.position = cs.position === 'fixed' ? 'fixed' : 'absolute'; f.style.zIndex = cs.zIndex === 'auto' ? '0' : cs.zIndex; bg.parentNode.insertBefore(f, bg.nextSibling); }
      if (!on && f) f.remove();
    } catch (e) {}
  }
  async function dateNight() {
    try { S.vicLastDate = S.day || 0; } catch (e) {}
    const D = (S.vicDate = S.vicDate || { n: 0 }); D.n++; const first = D.n === 1;
    const loc0 = S.loc; let food = 0;
    window.__vicAt = 'bar'; window.__vicForceOutfit = 'date'; S.loc = 'bar';
    try {
      try { G('renderAll')(); } catch (e) {}
      // 1) the bar
      say(first ? `Victoria's waiting at the bar in a ribbed knit dress and heels, glasses on, hair up. She stands when she sees you, sits, stands again. "Hi. I dressed up. Is it too much? It's too much." It's not too much.`
        : `Victoria's already at the bar in the knit dress, glasses on, and she's already ordered for both of you. "I was hungry. I'm always hungry. You know this about me by now."`);
      await next();
      say(`She reads the menu like a playbook. "Double burger. Loaded fries. And the wings." She looks up. "I used to burn four thousand calories a day. My stomach never got the memo that I stopped."`);
      let i = await choose([`"Get the nachos too."`, `"That's plenty."`]);
      if (i === 0) { food = 1; say(`"The nachos TOO?" Her eyes light up behind her glasses. "You're a bad influence. I love it." She eats every bite, and some of yours.`); }
      else say(`"Probably for the best." She still steals three of your fries. "Tax."`);
      await next();
      say(`Over dessert she tells you about college: two-a-day practices, the conference final, the knee that never quite came back. She's laughing, but she's turning her glass round and round. "I haven't touched a ball in years. Isn't that stupid?"`);
      i = await choose([`"It's not stupid. You just stopped."`, `"Bet you've still got it."`]);
      delta(ID, 2); say(i === 0 ? `"I just stopped," she repeats, quietly. "Yeah." She smiles at you like you said something much bigger.` : `"Oh, I absolutely do NOT still have it." She says it fast. Like she's been told so. Like she's the one who told her.`);
      await next();

      // 2) the walk home: a pickup game
      window.__vicAt = 'park'; S.loc = 'park'; try { G('renderAll')(); } catch (e) {} nightPark(1);
      say(`On the walk home you pass the park's sand court. The floodlights are on and a gang of students is playing pickup, five on four. One of them shouts over: "Hey! You guys wanna make it even?"\n\nVictoria looks at the court. Then at her dress. Then at her heels.`);
      i = await choose([`"Go on. I'll hold your shoes."`, `"You're in a dress…"`]);
      say(i === 0 ? `She hands you her heels without a word, pushes her glasses up her nose, and walks onto the sand.` : `"I'm in a dress," she agrees, and kicks off her heels anyway. "Hold these."`);
      await next();
      const RALLY = [
        [`First point: the ball comes straight at her. She digs it up out of the sand like it's nothing, in a knit dress, barefoot.`, [`Cheer like an idiot`, `Call "MINE!" for her`]],
        [`They're testing her now: a hard serve, right at the line. She doesn't even move her feet. She just bumps it to the setter, perfectly.`, [`Keep score out loud`, `Shout "THAT'S MY DATE!"`]],
        [`Match point. The setter puts it up, high and slow. Victoria takes three steps, jumps higher than anyone on the court has any right to expect, and SPIKES it.`, [`Lose your mind`, `Stand there with her shoes, speechless`]]
      ];
      for (const [t, o] of RALLY) { say(t); await choose(o); }
      say(`The ball craters the sand. Nobody on the other side even moves.\n\nShe lands, breathing hard. Her dress is soaked through, dark patches everywhere, sand to her knees, glasses steamed up. She's grinning like you've never seen her grin.`);
      window.__vicForceOutfit = 'sweat'; try { G('renderAll')(); } catch (e) {}
      await next();
      sayAs('A student', `"WHOA. Do you play PROFESSIONALLY?!"`);
      await next();
      say(`Victoria laughs, pushing her glasses up her sweaty nose. "…No. College. A long time ago."\n\nThe kid shakes his head. "You should, though. Seriously."\n\nShe walks back to you with her heels dangling from one finger, still breathing hard, and says, very quietly, mostly to herself: "…I've still got it."`);
      delta(ID, CONFIG.hearts.game); conf(CONFIG.conf.game);
      await next();

      // 3) home
      nightPark(0); window.__vicAt = null; S.loc = 'h_' + ID; window.__vicForceOutfit = 'sweat'; try { G('renderAll')(); } catch (e) {}
      say(`Back at hers she peels the soaked dress off on the way through the door, down to her underwear and an old team T-shirt, and collapses onto the sofa. Onto you.\n\n"My legs are DONE." She sighs and doesn't move. "I need to rest them. On you. For a while." She's still steaming. She's still talking about the spike.`);
      await next();
      // the sweaty sit
      window.__vicSweatSit = { food };
      let iv = null, nextEarly = 3, startSweat = sweatLvl();
      iv = setInterval(() => { try {
          const Z = G('ZK'), P = window.__zkPriv; if (!Z || Z.done || !P || Z.phase !== 'sit') return;
          Z.smell = Math.max(Z.smell || 0, CONFIG.sit.smellFloor + (food ? 8 : 0));
          const t = P.sit || 0;
          setSweat(Math.max(sweatLvl(), startSweat + t * CONFIG.sweat.perSec));
          if (t < CONFIG.sit.early && t >= nextEarly) { nextEarly = t + CONFIG.sit.earlyEvery[0] + Math.random() * (CONFIG.sit.earlyEvery[1] - CONFIG.sit.earlyEvery[0]);
            const k = window.__zkDmg; window.__zkDmg = CONFIG.sit.earlyDmg; try { G('zkFart')(); } finally { window.__zkDmg = k; }
            try { G('zkMsg')(rnd([`A small one. Her stomach is not happy about a sprint on top of a double burger.`, `Another little one. "…Sorry. Too soon after dinner. Way too soon."`, `Her stomach gurgles, loud, and something small escapes. She doesn't even stop talking about the spike.`])); } catch (e) {} }
          if (Math.random() < 0.012) try { G('zkMsg')(rnd([`She's absolutely drenched. It's soaking into you.`, `"Did you SEE that spike?" She shifts, animated, replaying it with her whole body. You feel every bit of the replay.`, `Steam is literally rising off her.`, `"I've still got it," she murmurs, to nobody. She sounds so happy.`])); } catch (e) {}
        } catch (e) {} }, 100);
      let r = null;
      try { r = await G('v433sit')(ID, 'h_' + ID, { src: 'vicdate', limit: CONFIG.sit.limit, title: '💦 Victoria: resting her legs', intro: `Victoria flops down on you, soaked through, heavy, happy and exhausted. "Just let me rest my legs." She's sweating buckets, she ate like a linebacker, and she played on a full stomach. Hold your breath when it counts. The sweat will fog your view the longer she stays.` }); }
      finally { clearInterval(iv); window.__vicSweatSit = null; }
      if (S.ended) return { mins: 0 };
      const cr = (window.__zkLast || {}).cr;
      if (r && r.win) { delta(ID, CONFIG.hearts.sit); conf(CONFIG.conf.sit);
        say(`She finally stirs, stretches, and looks down at you, red-faced and dripping (most of it hers). "Oh my god. I sat on you for ages." She doesn't look sorry at all. "Best date I've had since college. Maybe ever." She kisses your sweaty forehead. "Same time next week? I'll bring a ball."`); }
      else if (cr) say(`You black out somewhere between the spike replay and her stomach. You come round with Victoria kneeling over you, mortified, fanning you with a game program. "I'm so sorry. I'm SO sorry. I'm disgusting right now, I know I am." She's also still smiling. She can't help it.`);
      else { delta(ID, CONFIG.hearts.tap); say(`You tap out, gasping. Victoria rolls off you, laughing, apologising. "Okay, yes, fair, I am a swamp right now." She throws you a towel. You're going to need it.`); }
      await next();
      say(`💦 Her sweat is still all over your face. It'll fade on its own, slowly, or you can wipe it off.`); await next();
      S.flags = S.flags || {}; S.flags[ID + '_date'] = 1; window.__vicSweatSkip = 1;   // the date's own hours don't dry you off
    } catch (e) { warn('date', e); }
    finally { nightPark(0); window.__vicAt = null; window.__vicForceOutfit = null; if (S.loc === 'bar' || S.loc === 'park') S.loc = loc0; }
    return { mins: 240 };
  }

  /* ---------- hooks ---------- */
  let tries = 0;
  (function install() {
    const ok = typeof G('dateEv') === 'function' && typeof G('whereAt') === 'function' && typeof G('cond') === 'function' && G('GIRLS') && G('GIRLS')[ID] && installArt();
    if (!ok) { if (tries++ < 120) setTimeout(install, 500); return; }
    const _de = G('dateEv'); window.__vicDateEv = function (g) { if (g === ID) { try { if (S.inv && S.inv.pozwolenie > 0) S.inv.pozwolenie--; } catch (e) {} return dateNight(); } return _de.apply(this, arguments); }; (0, eval)('dateEv=window.__vicDateEv');
    const _w = G('whereAt'); window.__vicWhere = function (g) { if (g === ID && window.__vicAt) return window.__vicAt; return _w.apply(this, arguments); }; (0, eval)('whereAt=window.__vicWhere');
    // the sit after dinner: a full stomach, a hard game, a dress that doesn't breathe
    const _c = G('cond'); window.__vicCond = function (g) { const r = _c.apply(this, arguments);
      try { const F = window.__vicSweatSit; if (g === ID && F && r) { const o = Object.assign({}, r); o.gas = Math.min(5, (o.gas || 0) + 1 + (F.food ? 1 : 0)); o.smell = Math.min(4, (o.smell || 0) + 2); return o; } } catch (e) {}
      return r; }; (0, eval)('cond=window.__vicCond');
    // the sweat fades over time (you can't wipe it during a sit)
    const _pt = G('passTime'); if (typeof _pt === 'function') { window.__vicPT = function (m) { const r = _pt.apply(this, arguments); try { if (window.__vicSweatSkip) { window.__vicSweatSkip = 0; } else if (sweatLvl() > 0 && m > 0) setSweat(sweatLvl() - CONFIG.sweat.fadePerHour * m / 60); } catch (e) {} return r; }; (0, eval)('passTime=window.__vicPT'); }
    const _ra = G('renderActions'); window.__vicDateRA = function () { const r0 = _ra.apply(this, arguments);
      try { if (!hasS() || S.ended) return r0; const box = document.getElementById('actions'); if (!box) return r0; sweatDraw();
        if (sweatLvl() > 0.5 && !document.getElementById('aVicWipe')) { const b = document.createElement('button'); b.id = 'aVicWipe'; b.className = 'act'; b.setAttribute('data-noi18n', ''); b.textContent = `💦 Wipe Victoria's sweat off your face (${CONFIG.sweat.wipeMins} min)`; b.onclick = () => G('act')(wipe, 0); box.appendChild(b); }
        if (S.loc === 'h_' + ID && S.flags && S.flags[ID + '_date'] && !document.getElementById('aVicDate')) { const h = (S.min || 0) / 60, d = S.daily || {}, permit = !!(S.inv && S.inv.pozwolenie > 0);
          const home = G('present')(ID), wait = DATE_CD - ((S.day || 0) - (S.vicLastDate != null ? S.vicLastDate : -99));
          if (h >= 17 && h < 21 && !d.vicDate && home) { const b = document.createElement('button'); b.id = 'aVicDate'; b.className = 'act'; b.setAttribute('data-noi18n', '');
            b.textContent = wait > 0 ? `🏐 Another date night (she's free again in ${wait} day${wait > 1 ? 's' : ''})` : permit ? '🏐 Another date night (bar → the court → hers)' : '🏐 Another date night (needs 📱 a date permit)'; b.disabled = !permit || wait > 0;
            b.onclick = () => G('act')(async () => { (S.daily = S.daily || {}).vicDate = 1; try { S.inv.pozwolenie--; } catch (e) {} return dateNight(); }, 0); box.appendChild(b); } }
      } catch (e) {}
      return r0; }; (0, eval)('renderActions=window.__vicDateRA');
    window.VIC_DATE = { dateNight, CONFIG, setSweat, wipe };
  })();
})();
