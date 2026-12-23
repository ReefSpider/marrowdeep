'use strict';
/* ===== the player: puts a scene on, shows its words, listens for the keys =====
     playScene(id, onEnd, o)   a scene from story/script.js (o.shots: a list of its own · o.replay: watched again ·
                               o.from 'game': the game's picture turns into the first shot, and the last one back into it
                               unless o.to is 'black')
     sceneEnd()                end it now
     SC.on                     true from the first fade to the last. mode is 'scene': the world stands still behind it
                               (in co-op it carries on).
   A tap does nothing: you come into a scene out of a fight, with every finger still on the keys. Holding E, Space, Enter
   or Esc, or the Skip button, for SkipHold.secs skips the scene; in co-op it casts your vote (net/party.js).
   The clock is the main loop's (sceneTick), so nothing runs on while the page is hidden. Scenes play once per character
   (seenIntro 'mg:<id>'); the pause menu can play them again. */
const SC = { on: false, stage: '', id: '', list: [], i: -1, line: -1, t: 0, st: 0, lt: 0, want: false, ready: false, onEnd: null, prev: 'play', queue: [], replay: false, keep: false, game: false, home: false };
function sceneSeen(id) {
  return !!seenIntro['mg:' + id];
}
const wordTime = t => Math.max(1.9, 1.15 + t.split(/\s+/).length * 0.3);

/* ---------- skipping: hold, don't tap ---------- */
const SkipHold = {
  secs: 0.8,
  keys: new Set(['e', 'Enter', 'space', 'Escape']),
  by: null /* what is being held */,
  k: 0 /* how far along, 0 to 1 */,
  lit: 0 /* somebody tried a key: show them how */,
  press(by) {
    this.by = by;
    this.lit = 2.4;
  },
  release(by) {
    if (by == null || this.by === by) this.by = null;
  },
  reset() {
    this.by = null;
    this.k = this.lit = 0;
  },
  /* true once each time it has been held long enough */
  tick(dt, secs) {
    this.lit -= dt;
    if (this.by == null) {
      this.k = Math.max(0, this.k - dt * 3);
      return false;
    }
    this.k += dt / (secs || this.secs);
    if (this.k < 1) return false;
    this.k = 1;
    this.by = null;
    return true;
  },
};
/* the button that says so, on a scene and under a chest's reel: how far it has been held, whether you have asked, who else has */
function skipButton(host) {
  const b = document.createElement('button');
  b.className = 'holdskip';
  b.type = 'button';
  b.innerHTML = `<span class="vo"></span><span class="t">${window.MOBILE ? 'Hold to skip' : 'Hold <kbd>E</kbd> to skip'}<i></i></span>`;
  b.addEventListener('pointerdown', e => {
    e.stopPropagation();
    b.setPointerCapture(e.pointerId);
    SkipHold.press('button');
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => SkipHold.release('button'));
  b.addEventListener('contextmenu', e => e.preventDefault());
  host.appendChild(b);
  let was = '';
  b.draw = want => {
    const voters = skipVoters(),
      lit = want || SkipHold.lit > 0,
      s = (want ? 'w' : '') + (lit ? 'l' : '') + voters.map(v => v.n + (v.v ? 1 : 0)).join();
    b.style.setProperty('--k', want ? 1 : SkipHold.k.toFixed(3));
    if (s === was) return;
    was = s;
    b.classList.toggle('want', !!want);
    b.classList.toggle('lit', lit);
    b.firstChild.innerHTML = voters.some(v => v.v) ? voters.map(v => `<span class="${v.v ? 'ok' : ''}" style="--c:${v.c}">${v.n.replace(/</g, '&lt;')}</span>`).join('') : '';
  };
  return b;
}
/* a scene, one of the old camera cuts, or a chest's reel on the screen */
const skippable = () => SC.on || mode === 'cut' || (mode === 'case' && caseState && !caseState.landed);
/* may what is on the screen be skipped now that you have asked? Alone, yes. In co-op net/party.js asks the others */
function skipAgreed() {
  return true;
}
/* who has asked, for the names beside the button: [{ n: name, c: colour, v: asked }] */
function skipVoters() {
  return [];
}

/* ---------- the page: subtitles, the Japanese line, title cards, brushwork ---------- */
const SceneUI = (() => {
  let el, q, g, cv, sk;
  function build() {
    if (el) return;
    el = document.createElement('div');
    el.id = 'scene';
    el.hidden = true;
    el.innerHTML = `<canvas width="480" height="270"></canvas><div class="jp"></div><div class="ttl"><b></b><i></i><span></span></div><div class="who"><span></span><b></b><em></em></div><div class="words"><p></p></div>`;
    stage.appendChild(el);
    q = s => el.querySelector(s);
    cv = q('canvas');
    g = cv.getContext('2d');
    el.addEventListener('pointerdown', () => (SkipHold.lit = 2.4));
    sk = skipButton(el);
  }
  const show = on => {
    build();
    el.hidden = !on;
    if (!on) clear();
  };
  function word(w) {
    const s = q('.words'),
      p = q('.words p');
    s.classList.remove('on');
    if (!w) return;
    const [who, t] = Array.isArray(w) ? w : ['', w];
    p.className = who === 'letter' ? 'let' : who ? 'say' : '';
    p.textContent = '';
    if (who && who !== 'letter') {
      const b = document.createElement('b');
      b.textContent = who;
      p.append(b, ' ');
    }
    p.append(t);
    void s.offsetWidth;
    s.classList.add('on');
  }
  function jp(t) {
    const j = q('.jp');
    j.classList.remove('on');
    if (!t) return;
    j.textContent = t;
    void j.offsetWidth;
    j.classList.add('on');
  }
  function title(o) {
    const t = q('.ttl');
    t.classList.remove('on');
    if (!o) return;
    q('.ttl b').textContent = o.title;
    q('.ttl i').textContent = o.name || '';
    q('.ttl span').textContent = o.jp || '';
    void t.offsetWidth;
    t.classList.add('on');
  }
  /* somebody's name, thrown at the picture: { name, jp, sub, side: 'l' | 'r', big } */
  function name(o) {
    const n = q('.who');
    n.className = 'who';
    if (!o) return;
    q('.who span').textContent = o.jp || '';
    q('.who b').textContent = o.name;
    q('.who em').textContent = o.sub || '';
    void n.offsetWidth;
    n.className = 'who on ' + (o.side || 'l') + (o.big ? ' big' : '');
  }
  /* a character cut as if in lino, on the picture's own grid: [red, ink edge] */
  const glyphs = {};
  function glyph(ch, h, col) {
    const k = ch + h + col;
    if (glyphs[k]) return glyphs[k];
    const pad = 6,
      n = h + pad * 2,
      a = document.createElement('canvas');
    a.width = a.height = n;
    const c = a.getContext('2d', { willReadFrequently: true });
    c.font = `800 ${h}px "Shippori Mincho", serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(ch, n / 2, n / 2 + h * 0.04);
    const s = c.getImageData(0, 0, n, n).data,
      on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && s[(y * n + x) * 4 + 3] > 118,
      d = c.createImageData(n, n),
      r = mulberry(ch.charCodeAt(0) + h);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4;
        if (on(x, y)) {
          /* the brush runs dry in places */
          const dry = Math.sin(x * 0.9 + y * 0.23 + ch.charCodeAt(0)) + Math.sin(y * 0.31 - x * 0.12) > 1.62 && r() < 0.8;
          d.data.set(dry ? [16, 11, 12, 255] : [...col, 255], i);
        } else {
          let e = 0;
          for (let b = -2; b <= 2 && !e; b++) for (let a_ = -2; a_ <= 2; a_++) if (on(x + a_, y + b)) (e = 1), (a_ = 9);
          if (e) d.data.set([13, 9, 10, 255], i);
        }
      }
    c.putImageData(d, 0, 0);
    return (glyphs[k] = a);
  }
  const RED = [204, 24, 28],
    DARK = [58, 9, 14];
  let mark = null;
  function brush(o) {
    mark = o ? Object.assign({ t: 0 }, o) : null;
    if (!o && g) g.clearRect(0, 0, 480, 270);
  }
  function tick(dt) {
    if (!mark) return;
    const m = mark;
    m.t += dt;
    const f = Math.floor(m.t * 12);
    if (f === m.f) return;
    m.f = f;
    const a = glyph(m.ch, m.h, m.dark ? DARK : RED),
      n = a.width,
      z = m.dark ? 1 : [1.7, 1.28, 1.08][f] || 1,
      j = !m.dark && f < 6 && !RM ? [((f * 7) % 3) - 1, ((f * 5) % 3) - 1] : [0, 0],
      w = Math.round(n * z);
    g.clearRect(0, 0, 480, 270);
    g.imageSmoothingEnabled = false;
    g.drawImage(a, Math.round(m.x * 480 - w / 2) + j[0], Math.round(m.y * 270 - w / 2) + j[1], w, w);
    /* and flakes away */
    const k = m.hold ? clamp((m.t - m.hold) / 0.5, 0, 1) : 0;
    if (k > 0) {
      const r = mulberry(9);
      for (let y = 0; y < 270; y += 3) for (let x = 0; x < 480; x += 3) if (r() < k) g.clearRect(x, y, 3, 3);
      if (k >= 1) mark = null;
    }
  }
  function clear() {
    if (!el) return;
    word(null);
    jp(null);
    title(null);
    name(null);
    brush(null);
  }
  const fonts = list => (document.fonts ? Promise.all([document.fonts.load('800 80px "Shippori Mincho"', list || '落'), document.fonts.load('60px "Pirata One"', 'Act')]).catch(() => 0) : Promise.resolve());
  return { build, show, word, jp, title, name, brush, tick, skip: want => sk.draw(want), clear, fonts, get el() { return el; } };
})();

/* ---------- the sound of a place: wind, rain, fire, a crowd, water — made from one loop of noise ---------- */
const SceneSound = (() => {
  const BEDS = {
    wind: [['bandpass', 360, 0.8, 0.16, 0.13, 190], ['bandpass', 900, 1.6, 0.035, 0.21, 380]],
    storm: [['bandpass', 420, 0.7, 0.26, 0.2, 240], ['highpass', 2400, 0.5, 0.02, 0.3, 0]],
    rain: [['highpass', 1500, 0.4, 0.075, 0.05, 0], ['lowpass', 240, 0.7, 0.12, 0.09, 60]],
    fire: [['lowpass', 420, 0.8, 0.17, 0.6, 130], ['bandpass', 1300, 0.9, 0.02, 1.7, 500]],
    crowd: [['bandpass', 620, 1.4, 0.16, 1.1, 120], ['bandpass', 1150, 2.2, 0.06, 1.9, 220]],
    hall: [['lowpass', 170, 1.1, 0.16, 0.07, 40]],
    deep: [['lowpass', 110, 1.6, 0.3, 0.05, 30], ['bandpass', 340, 3, 0.03, 0.11, 90]],
    fall: [['bandpass', 700, 0.7, 0.34, 0.4, 420], ['lowpass', 130, 1, 0.3, 0.1, 40]],
  };
  const SET_BED = { kesh: 'fire', ruins: 'wind', granary: 'fire', triumph: 'crowd', throne: 'hall', feast: 'hall', spiral: 'deep', altar: 'deep', desk: 'hall', bedroom: 'hall', court: 'hall', street: 'wind', window: 'wind', nave: 'hall', wall: 'wind', road: 'wind', gateroad: 'wind', snowcamp: 'wind', sill: 'wind', fen: 'wind', gallows: 'rain', camp: 'rain', church: 'wind', snowwall: 'wind', palace: 'wind', citygate: 'wind', bridge: 'wind', blast: 'fire', vault: 'deep', tent: 'wind', field: 'wind', shaft: 'fall', bones: 'deep', crypt: 'hall', table: 'hall', glory: 'hall', lastfield: 'wind', ribs: 'storm', strata: 'deep', dawn: 'wind', door: 'wind' };
  let cur = '',
    bus = null,
    nodes = [];
  function to(name) {
    if (!AU.c || name === cur) return;
    cur = name;
    const c = AU.c,
      t = c.currentTime;
    if (bus) {
      const old = nodes;
      bus.gain.setTargetAtTime(0, t, 0.35);
      nodes = [];
      setTimeout(() => old.forEach(n => n.stop()), 2200);
      bus = null;
    }
    if (!name || !BEDS[name]) return;
    bus = c.createGain();
    bus.gain.setValueAtTime(0, t);
    bus.gain.setTargetAtTime(1, t, 0.5);
    AU.out(bus, 0.25);
    for (const [type, f, q, v, rate, sweep] of BEDS[name]) {
      const s = c.createBufferSource(),
        b = c.createBiquadFilter(),
        a = c.createGain(),
        l = c.createOscillator(),
        lf = c.createGain(),
        la = c.createGain();
      s.buffer = AU.nb;
      s.loop = true;
      s.playbackRate.value = 0.8 + Math.random() * 0.3;
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      a.gain.value = v * 0.8;
      l.frequency.value = rate;
      lf.gain.value = sweep;
      la.gain.value = v * 0.35;
      l.connect(lf).connect(b.frequency);
      l.connect(la).connect(a.gain);
      s.connect(b).connect(a).connect(bus);
      s.start(t, Math.random() * 0.9);
      l.start(t);
      nodes.push(s, l);
    }
  }
  let ck = 0;
  /* sparks snap now and then */
  function tick(dt) {
    if (cur !== 'fire' || !AU.c) return;
    ck -= dt;
    if (ck > 0) return;
    ck = 0.05 + Math.random() * 0.35;
    AU.noise(0.02 + Math.random() * 0.03, 2600, 900, 2, 0.05 + Math.random() * 0.09, 'bandpass', 0.15);
  }
  return { to, tick, bed: d => d.snd0 || SET_BED[d.set] || 'hall', get cur() { return cur; } };
})();

/* ---------- a scene ---------- */
function scenePreload(ids) {
  if (typeof THREE === 'undefined') return;
  Cine.load(ids.flatMap(id => STORY[id] || []).flatMap(p => [shotFor(p), ...(p.also || [])])).catch(() => 0);
}
function playScene(id, onEnd, o = {}) {
  const list = o.shots || STORY[id];
  if (!list || !list.length) {
    if (onEnd) onEnd();
    return false;
  }
  if (SC.on) {
    SC.queue.push([id, onEnd, o]);
    return true;
  }
  SkipHold.reset();
  Object.assign(SC, { on: true, stage: 'in', id, i: -1, line: -1, t: 0, st: 0, onEnd, want: false, ready: false, replay: !!o.replay, keep: !!o.keepMood, game: o.from === 'game', home: o.from === 'game' && o.to !== 'black', prev: mode === 'cut' || mode === 'scene' ? 'play' : mode });
  SC.list = list.map(p => ({ p, d: shotFor(p, SC.replay) }));
  mode = 'scene';
  hud.hidden = true;
  caption('');
  if (typeof msgHold === 'function') msgHold(1e6);
  if (!SC.keep && typeof MUS !== 'undefined') MUS.setMood('cut');
  if (!SC.keep) AU.setTension(0);
  Cine.init();
  SceneUI.build();
  if (SC.game) {
    /* the picture stops where it is and the bars come in over it */
    Cine.open();
    Object.assign(Cine.S, { bar: 0, fade: 1 });
    render();
    Cine.game(0, ...(o.at || [0.6, 0.55]));
    Cine.S.gameTo = 1;
  }
  const kan = list.map(p => (p.kanji ? p.kanji[0] : '')).join(''),
    go = () => (SC.ready = true);
  Promise.race([Promise.all([Cine.load(SC.list.map(q => q.d)), SceneUI.fonts(kan)]), new Promise(r => setTimeout(r, 7000))]).then(go, go);
  return true;
}
function sceneShot(i) {
  const { p, d } = SC.list[i];
  Object.assign(SC, { i, line: -1, st: 0, lt: 0, stage: 'run', words: p.words || [], dur: p.title ? 4.2 : d.dur || 6, lead: p.lead == null ? (i ? 0.45 : 0.9) : p.lead });
  Cine.show(p.title ? Object.assign({}, d, { tr: 'cut' }) : i && SC.dip ? Object.assign({}, d, { tr: 'cut' }) : d);
  Cine.S.fadeTo = 1;
  SC.dip = 0;
  SceneUI.word(null);
  SceneUI.jp(p.jp && !p.title ? p.jp : null);
  SceneUI.title(p.title ? p : null);
  SceneUI.name(null);
  SC.nm = p.nm;
  if (p.title) {
    SceneUI.brush({ ch: p.kanji, x: 0.5, y: 0.5, h: 176, dark: 1 });
    AU.bell && AU.bell();
  } else if (!p.kanji) SceneUI.brush(null);
  SC.mark = p.kanji && !p.title ? p.kanji : null;
  SceneSound.to(p.title ? '' : SceneSound.bed(d));
  if (i && !p.title && (d.tr === 'cut' || d.tr === 'wipe' || d.tr === 'iris')) AU.noise(0.3, 1500, 300, 0.8, 0.12, 'bandpass', 0.25);
  for (const b of d.hits || []) if (b[0] <= 0) sceneHit(b);
}
/* a sound at a moment of a shot: [seconds, one of AU's or a function, how] */
function sceneHit([, what, how]) {
  if (typeof what === 'function') what(how);
  else if (AU[what]) AU[what](how);
}
function sceneLine(k) {
  SC.line = k;
  SC.lt = 0;
  const w = SC.words[k];
  SceneUI.word(w);
  SC.len = w ? wordTime(Array.isArray(w) ? w[1] : w) : 0;
}
/* the picture goes to black before a shot marked 'black' and before a title */
function sceneGo(i) {
  if (i >= SC.list.length) {
    sceneOut();
    return;
  }
  const { p, d } = SC.list[i];
  if (i > 0 && (p.title || d.tr === 'black')) {
    SC.stage = 'dip';
    SC.to = i;
    SC.t = 0;
    SC.dip = 1;
    Cine.S.fadeTo = 0;
    SceneUI.word(null);
    SceneUI.jp(null);
  } else sceneShot(i);
}
function sceneOut() {
  if (!SC.on || SC.stage === 'out') return;
  SC.stage = 'out';
  SC.t = 0;
  if (SC.home) {
    /* the colour comes back, from where you stand */
    render();
    Cine.game(1, clamp((P.x - camR.x) / W, 0.1, 0.9), clamp(1 - (P.y - 20 - camR.y) / H, 0.1, 0.9));
    Cine.S.barTo = 0;
  } else Cine.S.fadeTo = 0;
  SceneUI.clear();
  SceneSound.to('');
}
function sceneEnd() {
  if (!SC.on) return;
  if (SC.stage === 'in') sceneClose();
  else sceneOut();
}
function sceneClose() {
  if (!SC.on) return;
  Cine.close();
  SceneUI.show(false);
  SceneSound.to('');
  SC.on = false;
  SC.stage = '';
  SC.list = [];
  if (typeof MSG !== 'undefined') MSG.hold = 0;
  if (SC.id && STORY[SC.id]) seenIntro['mg:' + SC.id] = 1;
  mode = SC.prev;
  U.uFade.value = SC.home ? 1 : 0;
  fadeTarget = 1;
  if (mode === 'play') {
    hud.hidden = false;
    if (!SC.keep && typeof MUS !== 'undefined' && L) MUS.setMood(moodFor(L.def));
  }
  const f = SC.onEnd;
  SC.onEnd = null;
  if (f) f();
  const q = SC.queue.shift();
  if (q) setTimeout(() => playScene(...q), 50);
}
/* called by the main loop before it draws; dt in seconds */
function sceneTick(dt) {
  if (!SC.on) return;
  SC.t += dt;
  if (SC.stage === 'in') {
    if (!SC.game) fadeTarget = 0;
    if (SC.ready && SC.game && SC.t > 0.12) {
      SceneUI.show(true);
      Cine.S.gameTo = 0;
      sceneShot(0);
    } else if (SC.ready && !SC.game && SC.t > 0.5) {
      Cine.open();
      SceneUI.show(true);
      sceneShot(0);
    }
    return;
  }
  /* holding again takes it back */
  if (SkipHold.tick(dt)) {
    SC.want = !SC.want;
    SkipHold.k = 0;
  }
  SceneUI.skip(SC.want);
  if (SC.want && SC.stage !== 'out' && skipAgreed()) sceneEnd();
  SceneUI.tick(dt);
  SceneSound.tick(dt);
  if (SC.stage === 'dip') {
    if (SC.t > 0.5) sceneShot(SC.to);
    return;
  }
  if (SC.stage === 'out') {
    if (SC.t > (SC.home ? 0.66 : 0.5)) sceneClose();
    return;
  }
  const s0 = SC.st,
    d = SC.list[SC.i].d;
  SC.st += dt;
  SC.lt += dt;
  for (const b of d.hits || []) if (s0 < b[0] && SC.st >= b[0]) sceneHit(b);
  if (SC.nm && SC.st >= SC.nm.at) {
    SceneUI.name(SC.nm);
    SC.nm = null;
  }
  if (SC.mark && SC.st > (SC.mark[4] || 0.35)) {
    const [ch, x, y, h] = SC.mark;
    SC.mark = null;
    SceneUI.brush({ ch, x, y, h, hold: 1.7 });
    Cine.S.jolt = Math.max(Cine.S.jolt, 0.9);
    AU.boom && AU.boom(0.7);
  }
  if (SC.line < 0) {
    if (SC.words.length && SC.st > SC.lead) sceneLine(0);
  } else if (SC.lt > SC.len && SC.line + 1 < SC.words.length) sceneLine(SC.line + 1);
  const said = !SC.words.length || (SC.line === SC.words.length - 1 && SC.lt > SC.len);
  if (said && SC.st > SC.dur) sceneGo(SC.i + 1);
}

addEventListener(
  'keydown',
  ev => {
    if (!skippable()) return;
    const k = norm(ev),
      hold = SkipHold.keys.has(k);
    if (!hold && !GAMEKEYS.has(k) && !ACT[k]) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if (ev.repeat) return; /* held since before it began */
    if (hold) SkipHold.press(k);
    else SkipHold.lit = 2.4;
  },
  true
);
addEventListener('keyup', ev => SkipHold.release(norm(ev)), true);
stage.addEventListener('pointerdown', () => skippable() && !SC.on && SkipHold.press('pointer'));
addEventListener('pointerup', () => SkipHold.release('pointer'));
addEventListener('blur', () => SkipHold.release());
BG_MODES.add('scene');
/* co-op pulls you out of whatever is on the screen when the party moves on */
before('closeMenus', 'story/player', function () {
  if (SC.on) sceneClose();
});
