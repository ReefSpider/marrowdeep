'use strict';
/* The trailer: filmed in the real game, one frame at a time, 1920×1080 at 30 frames a second, with the game's own sound.
     node steam/trailer.js look <scene …>       a quick sheet of small pictures, to see what happens → out/trailer/look-<scene>.png
     node steam/trailer.js still <scene@1.5 …>  one frame at full size, as it will be filmed → out/trailer/still-<scene>-1.50.jpg
                                                (PLAIN=1: without the trailer's words and fades, as a .png for the store)
     node steam/trailer.js film <scene …>       the real thing → out/trailer/<scene>.mp4 and .wav
     node steam/trailer.js music                the score, laid out from the game's own loops → out/trailer/_music.wav
     node steam/trailer.js cut                  joins them → out/trailer/marrowdeep-trailer.mp4
   Needs ffmpeg. A scene (trailer-scenes.js) is one of shots.js's (stage.js says how it is set) plus
     len seconds · from: what happens before the camera runs · ev [[second, code]] · every: code run at each step
     say [[from, to, words, small words]] · fade [in, out]
     shot: a cutscene frame that moves instead of the game · title: the title screen without its menu · coop: how many friends */
const fs = require('fs'),
  path = require('path'),
  { spawn, execFileSync } = require('child_process'),
  { open } = require('../../tools/balance/open.js'),
  { stage, HELP } = require('./stage.js'),
  { SCENES, ORDER, SCORE, BEAT } = require('./trailer-scenes.js');
const OUT = path.join(__dirname, 'out/trailer'),
  TOOLS = path.join(__dirname, '../../tools/balance'),
  FPS = 30,
  RATE = 48000,
  PLAIN = !!process.env.PLAIN,
  TAIL = 3; /* seconds a scene's sound may ring on into the next */
const real = l => l.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 2).join(' | ').slice(0, 300);

/* ---------- in the page, before the scene is set ---------- */
const BEFORE = ([seed, secs, rate]) => {
  /* the same hour, the same dice every time, and separate dice for whatever only draws */
  __t = 120000;
  time = 50;
  const dice = mulberry(seed),
    paint = mulberry(seed + 77);
  let now = dice;
  Math.random = () => now();
  RNG = () => now();
  const own = f => function (...a) { const w = now; now = paint; try { return f.apply(this, a); } finally { now = w; } };
  render = own(render);
  Render.frame = own(Render.frame);
  Cine.frame = own(Cine.frame);
  /* sound goes into a file of its own, at the moment of the film it belongs to */
  window.__a0 = __t;
  window.AudioContext = function () {
    const c = new OfflineAudioContext(2, Math.ceil(rate * secs), rate);
    Object.defineProperty(c, 'currentTime', { get: () => Math.max(0, (__t - __a0) / 1000) });
    c.resume = () => Promise.resolve();
    window.__ac = c;
    return c;
  };
  Object.assign(SETTINGS, { gfx: '2', music: 0, sfx: 1, master: 1, shake: 0.6 });
  Render.setQuality('2');
  /* the page's own animations run on the film's clock too */
  const born = new Map();
  window.__css = () => {
    for (const a of document.getAnimations()) {
      if (!born.has(a)) { born.set(a, __t); try { a.pause(); } catch (e) {} }
      const t = __t - born.get(a), end = a.effect ? a.effect.getComputedTiming().endTime : 0;
      try { if (t >= end) a.finish(); else a.currentTime = t; } catch (e) {}
    }
  };
  const st = document.createElement('style');
  st.textContent = `#trl{position:absolute;left:0;right:0;top:15%;z-index:90;text-align:center;pointer-events:none;opacity:0;padding:calc(var(--u)*1.1) 0 calc(var(--u)*1.3);background:linear-gradient(90deg,rgba(5,3,4,0) 12%,rgba(5,3,4,.72) 34%,rgba(5,3,4,.72) 66%,rgba(5,3,4,0) 88%)}
#trl b{display:block;font-family:var(--fd);font-weight:400;font-size:calc(var(--u)*5.2);line-height:1.05;color:#f2e6cc;text-shadow:0 0 calc(var(--u)*1.4) #000,0 calc(var(--u)*.2) 0 #1a0505}
#trl i{display:block;margin-top:calc(var(--u)*.5);font-family:var(--fb);font-size:calc(var(--u)*2.1);color:#d8b98a;text-shadow:0 0 calc(var(--u)*.8) #000}
#trl.low{top:auto;bottom:0;height:12.2%;padding:0;background:none;display:flex;align-items:center;justify-content:center}
#trl.low b{font-size:calc(var(--u)*3.5)}
#trf{position:absolute;inset:-2px;z-index:95;background:#050304;opacity:0;pointer-events:none}
.deed,#coach,#lesson,#toast,#epi,#prompt,#dpsm,#spN,#caption,#bark,#bossname{display:none!important}`;
  document.head.append(st);
  for (const id of ['trl', 'trf']) { const d = document.createElement('div'); d.id = id; document.querySelector('#stage').append(d); }
};
/* a cutscene's shot, on its own */
const SHOT = async id => {
  $('#title').hidden = hud.hidden = true;
  TitleStage.stop();
  for (const x of document.querySelectorAll('.screen')) x.hidden = true;
  const d = SHOTS[id];
  Cine.init();
  await Cine.load([d]);
  Object.assign(Cine.S, { fade: 1, bar: 0.122 });
  Cine.show(Object.assign({}, d, { tr: 'cut' }));
  Object.assign(Cine.S, { clock: 0, t: 0, jolt: 0, flash: 0 });
  Cine.draw();
};
/* the title screen with nothing on it but the name */
const TITLE = async () => {
  const st = document.createElement('style');
  st.textContent = '#title>*:not(h1),#labels,#loading,.keyhint,.ver,.cog,#cog,#titleRow{display:none!important}#title{pointer-events:none}';
  document.head.append(st);
  const draw = render, frame3 = Render.frame, ink = Cine.frame;
  window.__draw = on => { render = on ? draw : () => {}; Render.frame = on ? frame3 : () => {}; Cine.frame = on ? ink : () => {}; };
  window.relK = () => {};
};
/* words and fades at second t of a scene */
const WORDS = ([t, say, fade, len, low]) => {
  const w = document.querySelector('#trl'),
    s = (say || []).find(x => t >= x[0] && t < x[1]);
  if (s) {
    const h = `<b>${s[2]}</b>${s[3] ? `<i>${s[3]}</i>` : ''}`;
    if (w.innerHTML !== h) w.innerHTML = h;
    w.classList.toggle('low', !!low);
    w.style.opacity = Math.min(1, (t - s[0]) / 0.18, (s[1] - t) / 0.2);
  } else w.style.opacity = 0;
  const [a, b] = fade || [0, 0];
  document.querySelector('#trf').style.opacity = Math.max(a ? 1 - t / a : 0, b ? 1 - (len - t) / b : 0, 0);
};

/* ---------- several of you: tabs of one browser in one descent, all on stepped time ---------- */
async function crew(page, more, s) {
  const friends = [];
  for (let i = 0; i < s.coop; i++) friends.push(await more('?net=local'));
  const all = [page, ...friends];
  for (const p of friends) await p.addScriptTag({ path: path.join(TOOLS, 'clock.js') });
  for (const p of all) {
    await p.addScriptTag({ path: path.join(TOOLS, 'botlib.js') });
    await p.evaluate(HELP => {
      (0, eval)(HELP);
      const draw = render, frame3 = Render.frame, ink = Cine.frame, eye = () => { camR.x = Math.round(camClampX(cam.x)); camR.y = Math.round(camClampY(cam.y)); };
      window.__draw = on => { render = on ? draw : eye; Render.frame = on ? frame3 : () => {}; Cine.frame = on ? ink : () => {}; };
      __draw(false);
      saveGame = () => {};
      hurtPlayer = () => {}; /* nobody falls before the camera runs */
      die = () => {};
      for (const id of Object.keys(STORY)) seenIntro['mg:' + id] = 1;
      for (const id of Object.keys(GT)) Coach.learn('g:' + id);
    }, HELP);
  }
  /* everybody's time moves together; the messages between them go at the speed of this loop */
  const tick = async (n, k = 2) => { for (let i = 0; i < n; i++) for (const p of all) await p.evaluate(k => stepG(1000 / 60, k), k); };
  const until = async (f, what, ...a) => { for (let i = 0; i < 400; i++) { if (await f()) return; await tick(4); } throw new Error('co-op: ' + what); };
  const card = () => Promise.all(all.map(p => p.evaluate(() => { const x = [...document.querySelectorAll('#cardBtns button')].find(z => !z.disabled); if (mode === 'card' && x && !$('#card').hidden) x.click(); })));
  const playing = async id => { await card(); return (await Promise.all(all.map(p => p.evaluate(id => mode === 'play' && !SC.on && (!id || L.def.id === id), id)))).every(Boolean); };
  await page.click('#coopBtn');
  await tick(20);
  await page.click('#cpHost');
  await until(() => page.evaluate(() => document.querySelector('.cpcode') && document.querySelector('.cpcode').textContent.length > 2), 'no code');
  const code = await page.evaluate(() => NET.code),
    names = ['Sam', 'Ines', 'Bram'];
  for (let i = 0; i < friends.length; i++) {
    const p = friends[i];
    await p.click('#coopBtn');
    await tick(12);
    await p.fill('#cpName', names[i]);
    await p.fill('#cpCode', code);
    await p.click('#cpJoin');
    await until(() => page.evaluate(n => NET.seats && NET.seats.length > n, i + 1), names[i] + ' did not get in');
  }
  await page.evaluate(() => { for (const x of NET.seats) PARTY.knows[x.s] = new Set(Object.keys(seenIntro)); });
  await page.click('#cpStart');
  await until(() => playing(), 'did not start');
  for (const p of all) await p.evaluate(() => { META.mem = ['fields', 'merrow', 'brann', 'gideon']; });
  await page.evaluate(lv => goLevel(lv), s.lv);
  await until(async () => playing(await page.evaluate(lv => LEVELS[lv].id, s.lv)), 'did not get to the level');
  await tick(60);
  const KIT = [
    [['Oath of Ash', 'Hollowmere Colours', 'Sallet'], ['slam', 'hem', 'iai', 'hound']],
    [["Widow's Promise", null, 'Barbute'], ['iai', 'hem', 'teth', 'bell']],
    [['Hunger Moon', null, null], ['hem', 'slam', 'hound', 'iai']],
    [["The Pale Clerk's Quill", 'Hollowmere Colours', null], ['hem', 'bell', 'iai', 'slam']],
  ];
  for (let i = 0; i < all.length; i++)
    await all[i].evaluate(([n, l]) => {
      cut = null; bars(false); mode = 'play'; hud.hidden = false;
      P.lvl = 14;
      const u = UNIQUES.find(u => u.name === n[0]) || UNIQUES.filter(u => u.slot === 'weapon')[NET.me * 3];
      P.equip.weapon = mkFixed({ ...u }, 4);
      P.equip.armor = n[1] ? mkFixed({ ...UNIQUES.find(u => u.name === n[1]) }, 4) : mkBase('Brigandine');
      if (n[2]) P.equip.helm = mkBase(n[2]);
      P.skills = new Set(['off', 'exe', ...l]);
      syncArts();
      P.arts = l;
      calcStats();
      P.life = P.stats.life * 0.85; P.gold = 1840; P.grit = 100; P.potions = 4;
      hurtPlayer = () => {};
      aimMouse = false;
      BOT.skill = 2; BOT.fresh();
    }, KIT[i % KIT.length]);
  const spot = await page.evaluate(() => {
    enemies = [];
    for (const n of [18, 16, 14, 12, 10]) for (let y = 6; y < L.h - 2; y++) for (let x = 10; x < L.w - 24; x++) if ([...Array(n)].every((_, i) => tileAt(x + i, y) === 1 && [1, 2, 3, 4, 5].every(k => tileAt(x + i, y - k) === 0))) return [x + 4, y];
  });
  for (let i = 0; i < all.length; i++) await all[i].evaluate(([[x, y], i]) => { P.x = x * T + [0, -26, 150, 26][i]; P.y = y * T; P.vx = P.vy = 0; P.face = i === 2 ? -1 : 1; cam.x = camClampX(P.x - W * 0.4); }, [spot, i]);
  await tick(20);
  await page.evaluate(() => { for (const [t, dx, hp] of [['ghoul', 58, 700], ['pikeman', 74, 700], ['ghoul', 88, 700], ['brute', 104, 1500], ['ghoul', 122, 700], ['guard', 176, 700], ['ghoul', 196, 700], ['ghoul', -70, 700], ['taker', -92, 700]]) foe(t, dx, { hp }); });
  await tick(6);
  return {
    friends,
    /* the friends' half of every step */
    step: async () => { for (const p of friends) await p.evaluate(() => { if (mode === 'play' && !P.dead) { P.grit = Math.max(P.grit, 60); BOT.step(); } stepG(1000 / 60, 1); }); },
  };
}

/* ---------- a scene, set and ready: at(t) moves it one film frame on ---------- */
async function ready(name, big) {
  const s = SCENES[name],
    vp = big ? { width: 1920, height: 1080 } : { width: 640, height: 360 },
    { browser, page, errs, more } = await open(s.coop ? '?net=local' : '', { vp });
  await page.addScriptTag({ path: path.join(TOOLS, 'clock.js') });
  await page.evaluate(BEFORE, [s.seed || 7, s.len + TAIL, RATE]);
  if (s.bot != null) await page.addScriptTag({ path: path.join(TOOLS, 'botlib.js') });
  let band = null,
    why = null;
  if (s.shot) why = await page.evaluate(SHOT, s.shot);
  else if (s.title) why = await page.evaluate(TITLE);
  else if (s.coop) band = await crew(page, more, s);
  else why = await stage(page, s);
  if (why) throw new Error(name + ': ' + why);
  await page.evaluate(() => { AU.init(); SMP.load(); });
  await page.waitForFunction(() => SMP.FILES.every(n => SMP.buf[n]), null, { timeout: 30000 }).catch(() => console.log(name, 'not every sound loaded'));
  const bot = s.coop ? 2 : s.bot;
  await page.evaluate(([bot, still]) => {
    if (bot != null) { BOT.skill = bot; BOT.fresh(); }
    if (!still) for (let i = 0; i < 24; i++) stepG(33, 1);
  }, [bot, !!(s.shot || s.coop || s.title)]);
  const ev = (s.ev || []).slice().sort((a, b) => a[0] - b[0]);
  let ei = 0;
  const step = async (t, on) => {
    const code = [];
    while (ei < ev.length && ev[ei][0] <= t + 1e-6) code.push(ev[ei++][1]);
    if (band) await band.step();
    return page.evaluate(([code, every, bot, hand_, on]) => {
      for (const j of code) (0, eval)(j);
      if (every) (0, eval)(every);
      if (hand_) hand();
      if (bot != null) { if (mode === 'play' && !P.dead) BOT.step(); }
      if (on) __draw(true);
      stepG(1000 / 60, 1);
      if (on) __draw(false);
      relK();
      __css();
    }, [code, s.every, t >= (s.botAt == null ? -99 : s.botAt) ? bot : null, !!s.kesh && !s.nohand, on]);
  };
  for (let t = -(s.from || 0); t < -1e-6; t += 1 / 60) await step(t, t > -4 / 60);
  await page.evaluate(() => { window.__a0 = __t; });
  return {
    s, page, browser, errs,
    /* one film frame: two steps of the game, the second one drawn if somebody is looking */
    at: async (t, shoot) => {
      if (s.shot) await page.evaluate(([t, dt]) => { __t += dt * 1000; if (dt) { Object.assign(Cine.S, { clock: t, t }); Cine.draw(); } __css(); }, [(s.at || 0) + t, shoot ? 1 / FPS : 0]);
      else {
        await step(t, false);
        await step(t + 1 / 60, shoot);
      }
      if (shoot && !PLAIN) await page.evaluate(WORDS, [t, s.say, s.fade, s.len, !!s.shot]);
    },
    pic: q => page.screenshot({ type: 'jpeg', quality: q }),
  };
}
/* where everything ended up: the same scene must end the same way however many of its frames are drawn */
const end = p => p.evaluate(() => (typeof P === 'undefined' || !P ? '' : [P.x.toFixed(1), P.y.toFixed(1), Math.round(P.grit), enemies.reduce((n, e) => n + Math.round(e.hp || 0), 0), enemies.filter(e => !e.dead).length].join(' ')));
async function look(name) {
  const { s, page, at, pic, browser, errs } = await ready(name, false),
    gap = s.look || 5, /* one picture in five */
    dir = fs.mkdtempSync('/tmp/trailer-');
  let k = 0;
  for (let i = 0; i < Math.round(s.len * FPS); i++) {
    await at(i / FPS, true); /* every frame is drawn, as when filming: a drawn frame can nudge what happens next */
    if (i % gap === 0) fs.writeFileSync(path.join(dir, String(k++).padStart(3, '0') + '.jpg'), await pic(80));
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, '%03d.jpg'), '-vf', `scale=320:-1,tile=6x${Math.ceil(k / 6)}:padding=3`, '-frames:v', '1', path.join(OUT, `look-${name}.png`)]);
  console.log(name, k, 'pictures', await end(page), real(errs));
  await browser.close();
}
async function still(name, times) {
  const { s, page, at, pic, browser, errs } = await ready(name, true),
    want = new Set(times.map(t => Math.round(t * FPS)));
  for (let i = 0; i < Math.round(s.len * FPS) && want.size; i++) {
    await at(i / FPS, true);
    if (want.delete(i)) fs.writeFileSync(path.join(OUT, `still-${name}-${(i / FPS).toFixed(2)}.${PLAIN ? 'png' : 'jpg'}`), PLAIN ? await page.screenshot({ type: 'png' }) : await pic(93));
  }
  console.log(name, real(errs));
  await browser.close();
}
async function film(name) {
  const t0 = Date.now(),
    { s, page, at, pic, browser, errs } = await ready(name, true),
    part = path.join(OUT, name + '.part.mp4'),
    ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), part], { stdio: ['pipe', 'inherit', 'inherit'] }),
    done = new Promise((ok, no) => ff.on('close', c => (c ? no(new Error('ffmpeg ' + c)) : ok())));
  for (let i = 0; i < Math.round(s.len * FPS); i++) {
    await at(i / FPS, true);
    if (!ff.stdin.write(await pic(93))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  fs.renameSync(part, path.join(OUT, name + '.mp4'));
  fs.writeFileSync(path.join(OUT, name + '.wav'), await sound(page, 0.7));
  console.log(name, 'filmed in', Math.round((Date.now() - t0) / 1000), 's', await end(page), real(errs));
  await browser.close();
}
/* what the page's sound file holds, as a 16-bit wav */
async function sound(page, k) {
  const b64 = await page.evaluate(async k => {
    const b = await __ac.startRendering(),
      n = b.length,
      o = new Int16Array(n * 2),
      l = b.getChannelData(0),
      r = b.getChannelData(1);
    for (let i = 0; i < n; i++) {
      o[i * 2] = Math.max(-1, Math.min(1, l[i] * k)) * 32767;
      o[i * 2 + 1] = Math.max(-1, Math.min(1, r[i] * k)) * 32767;
    }
    const u = new Uint8Array(o.buffer);
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  }, k);
  const pcm = Buffer.from(b64, 'base64'),
    h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
/* ---------- the score ---------- */
async function music() {
  const secs = ORDER.reduce((n, k) => n + SCENES[k].len, 0),
    { browser, page } = await open('', { vp: { width: 640, height: 360 } });
  const missing = await page.evaluate(async ([SCORE, BEAT, secs, rate]) => {
    const c = (window.__ac = new OfflineAudioContext(2, Math.ceil(rate * secs), rate)),
      bus = c.createDynamicsCompressor(),
      wet = c.createConvolver(),
      bad = [];
    Object.assign(bus.threshold, { value: -14 });
    bus.ratio.value = 2.5;
    bus.attack.value = 0.02;
    bus.release.value = 0.3;
    bus.connect(c.destination);
    /* a stone hall */
    const ir = c.createBuffer(2, rate * 3, rate),
      d = mulberry(5);
    for (let k = 0; k < 2; k++) for (let i = 0, a = ir.getChannelData(k); i < a.length; i++) a[i] = (d() * 2 - 1) * Math.pow(1 - i / a.length, 3.2) * 0.35;
    wet.buffer = ir;
    wet.connect(bus);
    for (const [name, at, len, v, o = {}] of SCORE) {
      const r = await fetch('audio/' + name + '.ogg');
      if (!r.ok) { bad.push(name); continue; }
      const s = c.createBufferSource(),
        g = c.createGain(),
        t0 = at * BEAT,
        t1 = Math.min(secs, t0 + len * BEAT),
        a = o.in || 0.004,
        z = o.out || 0.12;
      s.buffer = await c.decodeAudioData(await r.arrayBuffer());
      s.loop = true;
      s.playbackRate.value = o.bpm ? 90 / o.bpm : 1;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(v, t0 + a);
      g.gain.setValueAtTime(v, Math.max(t0 + a, t1 - z));
      g.gain.linearRampToValueAtTime(0, t1);
      s.connect(g);
      g.connect(bus);
      if (o.wet) { const w = c.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(wet); }
      s.start(t0, o.off || 0);
      s.stop(t1 + 0.05);
    }
    return bad;
  }, [SCORE, BEAT, secs, RATE]);
  if (missing.length) throw new Error('no such loop: ' + missing);
  fs.writeFileSync(path.join(OUT, '_music.wav'), await sound(page, 0.6));
  console.log('music', secs.toFixed(2), 's');
  await browser.close();
}
/* ---------- all of it ---------- */
function cut() {
  const ff = a => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a], { stdio: ['ignore', 'pipe', 'inherit'] }),
    f = n => path.join(OUT, n),
    list = ORDER.map(n => `file '${f(n + '.mp4')}'`).join('\n');
  for (const n of ORDER) for (const x of ['.mp4', '.wav']) if (!fs.existsSync(f(n + x))) throw new Error('not filmed yet: ' + n + x);
  fs.writeFileSync(f('_list.txt'), list);
  ff(['-f', 'concat', '-safe', '0', '-i', f('_list.txt'), '-c', 'copy', f('_picture.mp4')]);
  /* each scene's sound where it belongs, ringing on a little into the next one */
  let t = 0;
  const secs = ORDER.reduce((n, k) => n + SCENES[k].len, 0),
    chains = ORDER.map((n, i) => {
      const s = SCENES[n], hard = s.ring == null ? 0.7 : s.ring,
        c = `[${i}:a]atrim=0:${s.len + hard},afade=t=in:d=0.02,afade=t=out:st=${s.len}:d=${hard},volume=${s.vol == null ? 1 : s.vol},adelay=${Math.round(t * 1000)}:all=1[a${i}]`;
      t += s.len;
      return c;
    });
  const mix = `${chains.join(';')};${ORDER.map((_, i) => `[a${i}]`).join('')}amix=inputs=${ORDER.length}:normalize=0:duration=longest[fx];[fx]asplit[fx1][key];[${ORDER.length}:a][key]sidechaincompress=threshold=0.09:ratio=2.2:attack=8:release=260[mu];[mu][fx1]amix=inputs=2:normalize=0,atrim=0:${secs}`;
  const ins = [...ORDER.map(n => f(n + '.wav')), f('_music.wav')].flatMap(x => ['-i', x]);
  ff([...ins, '-filter_complex', mix + '[o]', '-map', '[o]', '-ar', String(RATE), '-c:a', 'pcm_s24le', f('_mix.wav')]);
  /* as loud as other trailers, with nothing over the top: measured first, then set */
  const m = spawnText(['-i', f('_mix.wav'), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']),
    j = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1));
  ff(['-i', f('_picture.mp4'), '-i', f('_mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `loudnorm=I=-15:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=${RATE}`, '-c:a', 'aac', '-b:a', '320k', '-ar', String(RATE), '-movflags', '+faststart', '-shortest', f('marrowdeep-trailer.mp4')]);
  console.log('marrowdeep-trailer.mp4', secs.toFixed(2), 's', (fs.statSync(f('marrowdeep-trailer.mp4')).size / 1e6).toFixed(1), 'MB; mix was', j.input_i, 'LUFS');
}
const spawnText = a => require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8', maxBuffer: 1e8 }).stderr;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const [how, ...want] = process.argv.slice(2);
  if (how === 'look') for (const n of want.length ? want : ORDER) await look(n);
  else if (how === 'film') for (const n of want.length ? want : ORDER) await film(n);
  else if (how === 'still') for (const w of want) { const [n, t] = w.split('@'); await still(n, (t || '1').split(',').map(Number)); }
  else if (how === 'music') await music();
  else if (how === 'cut') cut();
  else console.log('look, still, film, music or cut');
})().catch(e => {
  console.error(e);
  process.exit(1);
});
