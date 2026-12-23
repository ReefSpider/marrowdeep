'use strict';
/* ===== cine: cut-in strips, epigraph titles, toasts, in-world loot roll panels ===== */
/* ---------- the cut-in: a strip of a face across the screen, in the story's inks ----------
   Faces come from the story panels where there is one, or are drawn from the character himself, seen close.
     cutIn(who, title, jp, seconds)   who: 'hero', a boss, or 'wound' */
const CUTCV = $('#cutinCv'),
  CUTG = CUTCV.getContext('2d');
CUTG.imageSmoothingEnabled = false;
let cutinAnim = null;
const STRIP = {
  /* a cut-out from the story: [name, where the face's middle is, the top of what is shown, how much of it, top to bottom] */
  hero: { cut: ['hood', 268, 78, 272] },
  merrow: { cut: ['merrow-eyes', 263, 128, 262] },
  rook: { cut: ['rook-face', 272, 26, 300] },
  mother: { cut: ['agathe', 306, 36, 186] },
  saint: { cut: ['saint-face', 306, 6, 178] },
  count: { cut: ['count-face', 296, 40, 270] },
  choir: { cut: ['choir-mouths', 300, 0, 150] },
  wound: { cut: ['eye', 144, 0, 129] },
  odo: { cut: ['odo', 104, 0, 104] },
  /* the figure itself: [how many heads tall the strip is, how far round, how he stands, where the face is if his own code draws it] */
  sisters: { fig: [3.4, 0.75, { cur: 1 }] },
  preacher: { fig: [3.2, 0.6, {}] },
  piet: { fig: [3.2, 0.8, { shieldOff: 1e9 }] },
  brann: { fig: [3.8, 0.8, {}] },
  tithe: { fig: [0, 0.7, {}, [15, 86, 19]] },
  gideon: { fig: [3.4, 0.8, {}] },
};
const STRIP_W = 320,
  STRIP_H = 45,
  STRIP_K = 3 /* its pixels are the size of the game's own */,
  STRIP_M = 12 /* what hangs over the edges, to drift */,
  STRIPS = {};
/* where along the strip a face looks out: the words have the left */
const STRIP_AT = 0.62;
/* red channel bone, green red ink, blue dots: the cut-outs' own code, printed at the strip's size.
   at: the face's middle, the top of what is shown and how much of it; without it the picture fills the strip */
function stripPrint(src, at) {
  const c = document.createElement('canvas'),
    k = STRIP_K,
    w = (c.width = (STRIP_W + 40) * k),
    h = (c.height = (STRIP_H + STRIP_M) * k),
    g = c.getContext('2d', { willReadFrequently: true });
  if (at) {
    const z = h / at[2];
    g.drawImage(src, w * STRIP_AT - at[0] * z, -at[1] * z, src.width * z, src.height * z);
  } else {
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, w, h);
  }
  const im = g.getImageData(0, 0, w, h),
    d = im.data;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] < 128) {
        d[i + 3] = 0;
        continue;
      }
      const on = d[i + 2] > 128 ? (((x >> 1) + (y >> 1)) & 1) === 0 : d[i] > 128,
        q = d[i + 1] > 150 ? [204, 23, 26] : d[i + 1] > 107 ? [94, 8, 13] : on ? [236, 230, 215] : [13, 9, 10];
      d[i] = q[0];
      d[i + 1] = q[1];
      d[i + 2] = q[2];
      d[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return c;
}
function stripFor(kind) {
  if (STRIPS[kind] !== undefined) return STRIPS[kind];
  const s = STRIP[kind] || STRIP.hero;
  STRIPS[kind] = null;
  if (s.cut) {
    cutLoad(s.cut[0]).then(t => {
      if (t) STRIPS[kind] = stripPrint(t.image, s.cut.slice(1));
    });
    return null;
  }
  const [tall, yaw, how, own] = s.fig,
    e = Object.assign(Object.create(spawnBoss(kind)), { anim: 1.3, state: 'idle', vx: 0, phase: 1, dead: false, x: P.x + 60, y: P.y }, how),
    c = document.createElement('canvas'),
    g = c.getContext('2d'),
    cw = STRIP_W + 40,
    ch = STRIP_H + STRIP_M;
  /* drawn small and blown up, so its lines are as heavy as the panels' */
  c.width = cw;
  c.height = ch;
  const shoot = (S, ox, oy, up) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.setTransform(S, 0, 0, S, ox, oy);
    Fig.light(0.42, 0.7, 0.58);
    Fig.view({ yaw, dist: 190, hc: up + 3, S, ox, oy, up });
    Fig.ink(true);
    try {
      BDRAW[kind](g, e);
    } finally {
      Fig.view(null);
      Fig.ink(false);
      Fig.light(-0.38, 0.66, 0.65);
    }
  };
  /* once small to find his face, then again with it filling the strip */
  const by = ch - 2;
  shoot(1.6, 160, by, 40);
  const f = own ? { x: 160 + own[0] * 1.6, y: by - own[1] * 1.6, r: own[2] * 1.6 } : Body.face,
    S = ch / (own ? own[2] * 2.1 : (f.r / 1.6) * tall),
    fx = (f.x - 160) / 1.6,
    fy = (by - f.y) / 1.6;
  shoot(S, cw * STRIP_AT - fx * S, ch * 0.53 + fy * S, fy);
  return (STRIPS[kind] = stripPrint(c));
}
function cutIn(kind, title, jp, dur) {
  const el = $('#cutin'),
    red = kind === 'hero' && P && P.houndT > 0;
  el.hidden = false;
  $('#cutinT').textContent = title || '';
  $('#cutinJ').textContent = jp || '';
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  const t0 = performance.now(),
    D = (dur || 1.8) * 1000,
    q = STRIPS[kind] !== undefined ? kind : STRIP[kind] ? kind : 'hero';
  AU.noise(0.5, 400, 4000, 1, 0.3, 'bandpass', 0.4);
  if (cutinAnim) cancelAnimationFrame(cutinAnim);
  let last = -1;
  const step = now => {
    const t = (now - t0) / 1000,
      f = Math.floor(t * 14);
    if (f !== last) {
      last = f;
      const g = CUTG,
        W_ = CUTCV.width,
        H_ = CUTCV.height,
        k = W_ / STRIP_W;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = red ? '#5e080d' : '#0d090a';
      g.fillRect(0, 0, W_, H_);
      /* the air rushing past */
      g.fillStyle = red ? '#cc171a' : '#ece6d7';
      for (let i = 0; i < 26; i++) {
        const y = hsh(i, 3) * H_,
          l = (30 + hsh(i, 5) * 110) * k,
          x = ((hsh(i, 9) + t * (1.6 + hsh(i, 11) * 1.4)) % 1.3) * (W_ + l) - l;
        g.fillRect(Math.round(W_ - x - l), Math.round(y), Math.round(l), hsh(i, 13) < 0.2 ? 2 : 1);
      }
      const art = stripFor(q);
      if (art) {
        const j = f < 4 ? [6, -4, 2, 0][f] : 0,
          drift = Math.min(1, t / (D / 1000)) * 18 * k;
        g.imageSmoothingEnabled = false;
        g.drawImage(art, Math.round(-30 * k + drift + j), Math.round((-STRIP_M / 2) * k + (f === 1 ? 2 : 0)), (STRIP_W + 40) * k, (STRIP_H + STRIP_M) * k);
      }
    }
    if (now - t0 < D) cutinAnim = requestAnimationFrame(step);
    else {
      el.classList.remove('on');
      setTimeout(() => {
        if (!el.classList.contains('on')) el.hidden = true;
      }, 300);
      cutinAnim = null;
    }
  };
  cutinAnim = requestAnimationFrame(step);
}
let epiTill = 0; /* until when a place's caption is up (performance.now) */
function epigraph(id) {
  const e = EPIGRAPH[id];
  if (!e) return;
  epiTill = performance.now() + 7000;
  const el = $('#epi');
  el.querySelector('b').textContent = e.k;
  el.querySelector('span').textContent = e.r;
  el.querySelector('em').textContent = e.t;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
}

/* ---------- loot that drops in the world rolls its stats where it lands, and time slows to watch ---------- */
let dropQ = [],
  dropActive = null,
  dropLive = [],
  dropSlow = 0;
/* rolls play in the top right, two at a time side by side, out of the way of the fight */
function dropRoll(it, wx, wy) {
  if (!it || it.rarity < 1 || !it.aff.some(varies)) return;
  if (dropQ.length > 3) return;
  dropQ.push({ it, wx, wy });
  nextDropRoll();
}
function nextDropRoll() {
  dropLive = dropLive.filter(b => b.isConnected);
  if (dropLive.length >= 2) return;
  const d = dropQ.shift();
  if (!d) {
    dropActive = dropLive[0] || null;
    return;
  }
  const layer = $('#drolls');
  const box = document.createElement('div');
  box.className = 'droll tt';
  box._it = d.it;
  layer.appendChild(box);
  dropLive.push(box);
  dropActive = box;
  if (d.it.rarity >= 4) {
    dropSlow = 0.5;
  }
  const icon = iconEl(d.it);
  icon.className = 'dri';
  statReel(
    d.it,
    box,
    () => {
      const q = box.querySelector('#rq');
      if (q) q.hidden = false;
      if (!dropLive.some(b => b !== box && !b.classList.contains('done'))) dropSlow = 0;
      box.classList.add('done');
      setTimeout(() => {
        box.classList.add('out');
        setTimeout(() => {
          box.remove();
          dropLive = dropLive.filter(b => b !== box);
          if (dropActive === box) dropActive = dropLive[0] || null;
          nextDropRoll();
        }, 400);
      }, 2000);
    },
    { fast: true }
  );
  box.insertBefore(icon, box.firstChild);
  if (dropQ.length && dropLive.length < 2) nextDropRoll();
}
