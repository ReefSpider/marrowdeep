'use strict';
/* The trailer: filmed in the real game, one frame at a time, 1920×1080 at 30 frames a second, with the game's own sound.
     node steam/trailer.js look <scene …>    a quick sheet of small pictures, to see what happens → out/trailer/look-<scene>.png
     node steam/trailer.js film <scene …>    the real thing → out/trailer/<scene>.mp4 and .wav
     node steam/trailer.js music             the score, played by the game's own music engine → out/trailer/music.wav
     node steam/trailer.js cut               joins them → out/trailer/marrowdeep-trailer.mp4
   Needs ffmpeg. A scene is one of shots.js's (stage.js says how it is set) plus
     len seconds · from: what happens before the camera runs · ev [[second, code]] · every: code run at each step
     say [[from, to, words, small words]] · fade [in, out] · shot: a cutscene frame that moves instead of the game */
const fs = require('fs'),
  path = require('path'),
  { spawn, execFileSync } = require('child_process'),
  { open } = require('../../tools/balance/open.js'),
  { stage } = require('./stage.js');
const OUT = path.join(__dirname, 'out/trailer'),
  FPS = 30,
  RATE = 48000;
const { SCENES, ORDER, SCORE } = require('./trailer-scenes.js');

/* ---------- in the page, before the scene is set ---------- */
const BEFORE = ([seed, secs, rate, music]) => {
  /* the same dice every time, and separate ones for whatever only draws */
  const dice = mulberry(seed),
    paint = mulberry(seed + 77);
  let now = dice;
  Math.random = () => now();
  RNG = () => dice();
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
  Object.assign(SETTINGS, { gfx: '2', music: music ? 0.8 : 0, sfx: music ? 0 : 1, master: 1, shake: 0.6 });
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
#trl.low{top:auto;bottom:4%;background:none}
#trf{position:absolute;inset:-2px;z-index:95;background:#050304;opacity:0;pointer-events:none}
.deed,#coach,#lesson,#toast,#epi,#prompt,#dpsm,#spN{display:none!important}`;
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

async function run(name, how) {
  const s = SCENES[name],
    big = how === 'film',
    vp = big ? { width: 1920, height: 1080 } : { width: 640, height: 360 },
    { browser, page, errs } = await open('', { vp }),
    gap = big ? 1 : s.look || 5; /* a look takes one frame in five */
  await page.addScriptTag({ path: path.join(__dirname, '../../tools/balance/clock.js') });
  await page.evaluate(BEFORE, [s.seed || 7, s.len + 3, RATE, false]);
  if (s.bot != null) await page.addScriptTag({ path: path.join(__dirname, '../../tools/balance/botlib.js') });
  const why = s.shot ? await page.evaluate(SHOT, s.shot) : await stage(page, s);
  if (why) throw new Error(name + ': ' + why);
  await page.evaluate(() => { AU.init(); SMP.load(); });
  await page.waitForFunction(() => SMP.FILES.every(n => SMP.buf[n]), null, { timeout: 30000 }).catch(() => console.log(name, 'not every sound loaded'));
  await page.evaluate(([bot, still]) => {
    if (bot != null) { BOT.skill = bot; BOT.fresh(); }
    if (!still) for (let i = 0; i < 24; i++) stepG(33, 1);
  }, [s.bot, !!s.shot]);
  const ev = (s.ev || []).slice();
  let ei = 0;
  const at0 = s.botAt == null ? -99 : s.botAt;
  const step = (t, on) => {
    const code = [];
    while (ei < ev.length && ev[ei][0] <= t + 1e-6) code.push(ev[ei++][1]);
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
    }, [code, s.every, t >= at0 ? s.bot : null, !!s.kesh && !s.nohand, on]);
  };
  for (let t = -(s.from || 0); t < -1e-6; t += 1 / 60) await step(t, t > -4 / 60);
  await page.evaluate(() => { window.__a0 = __t; });
  const dir = fs.mkdtempSync('/tmp/trailer-');
  let ff, done;
  if (big) {
    ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(OUT, name + '.part.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    done = new Promise((ok, no) => ff.on('close', c => (c ? no(new Error('ffmpeg ' + c)) : ok())));
  }
  const n = Math.round(s.len * FPS);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const t = i / FPS,
      shoot = i % gap === 0;
    if (s.shot) await page.evaluate(([t, dt]) => { __t += dt * 1000; if (dt) { Object.assign(Cine.S, { clock: t, t }); Cine.draw(); } __css(); }, [(s.at || 0) + t, shoot ? 1 / FPS : 0]);
    else {
      await step(t, false);
      await step(t + 1 / 60, shoot);
    }
    if (!shoot) continue;
    await page.evaluate(WORDS, [t, s.say, s.fade, s.len, !!(s.shot || s.low)]);
    const pic = await page.screenshot({ type: 'jpeg', quality: big ? 93 : 80 });
    if (big) { if (!ff.stdin.write(pic)) await new Promise(r => ff.stdin.once('drain', r)); }
    else fs.writeFileSync(path.join(dir, String(k++).padStart(3, '0') + '.jpg'), pic);
    if (big && i % 30 === 29) process.stdout.write('.');
  }
  if (big) {
    ff.stdin.end();
    await done;
    fs.renameSync(path.join(OUT, name + '.part.mp4'), path.join(OUT, name + '.mp4'));
    fs.writeFileSync(path.join(OUT, name + '.wav'), await sound(page));
  } else execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, '%03d.jpg'), '-vf', `scale=320:-1,tile=6x${Math.ceil(k / 6)}:padding=3`, '-frames:v', '1', path.join(OUT, `look-${name}.png`)]);
  console.log(name, big ? 'filmed' : k + ' pictures', errs.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 2).join(' | ').slice(0, 300));
  await browser.close();
}
/* what the scene sounded like, as a 16-bit wav */
async function sound(page) {
  const b64 = await page.evaluate(async () => {
    const b = await __ac.startRendering(),
      n = b.length,
      o = new Int16Array(n * 2),
      l = b.getChannelData(0),
      r = b.getChannelData(1);
    for (let i = 0; i < n; i++) {
      o[i * 2] = Math.max(-1, Math.min(1, l[i] * 0.7)) * 32767;
      o[i * 2 + 1] = Math.max(-1, Math.min(1, r[i] * 0.7)) * 32767;
    }
    const u = new Uint8Array(o.buffer);
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  });
  const pcm = Buffer.from(b64, 'base64'),
    h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const [how, ...want] = process.argv.slice(2);
  if (how === 'look' || how === 'film') for (const n of want.length ? want : ORDER) await run(n, how);
  else console.log('look, film, music or cut');
})().catch(e => {
  console.error(e);
  process.exit(1);
});
