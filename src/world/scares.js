'use strict';
/* ===== scares (v16) =====
   - A new scream: four detuned saw voices pushed through three vowel formants and a distortion curve, rising and then
     breaking into a fast flutter, over a breath of noise and a sub thump. It replaces the old stinger on the face.
   - The face is no longer one face. Six of them (art/figures/faces.js), never the same twice in a row: the original, a
     face of many eyes, a sewn mouth, a hanged face upside down, a ring of teeth, and one pressing out through the stone.
   - Some ordinary chests are Coffer-Maws (15%, 10% on the first descent; never reliquaries or hidden chests). Open one
     and it leaps out screaming. Kill it and it coughs up a reliquary. A careful eye can catch a chest breathing first.
   - Wall-Born (beasts.js) burst out of the stone with the same scream.
   - In co-op only the host spawns the foes behind you, so guests no longer get foes that vanish a moment later. */
AU.shriek2 = function (vol) {
  if (!this.c) return;
  const c = this.c,
    t = c.currentTime,
    v = vol == null ? 1 : vol;
  const ws = c.createWaveShaper();
  const n = 1024,
    cv = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 2 - 1;
    cv[i] = Math.tanh(x * 4.5);
  }
  ws.curve = cv;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.55 * v, t + 0.03);
  g.gain.setValueAtTime(0.55 * v, t + 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
  const mix = c.createGain();
  mix.gain.value = 0.35;
  mix.connect(ws);
  ws.connect(g);
  this.out(g, 0.45);
  const fm = [
    [880, 7],
    [1450, 8],
    [2550, 9],
  ].map(([f, q]) => {
    const b = c.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.setValueAtTime(f * 0.8, t);
    b.frequency.linearRampToValueAtTime(f * 1.15, t + 0.3);
    b.Q.value = q;
    b.connect(mix);
    return b;
  });
  const lfo = c.createOscillator();
  lfo.frequency.setValueAtTime(7, t);
  lfo.frequency.linearRampToValueAtTime(26, t + 0.5);
  const lg = c.createGain();
  lg.gain.setValueAtTime(15, t);
  lg.gain.linearRampToValueAtTime(80, t + 0.6);
  lfo.connect(lg);
  lfo.start(t);
  lfo.stop(t + 1.3);
  for (const d of [-18, -6, 7, 19]) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.detune.value = d;
    o.frequency.setValueAtTime(480, t);
    o.frequency.exponentialRampToValueAtTime(1180, t + 0.22);
    o.frequency.exponentialRampToValueAtTime(980, t + 1.2);
    lg.connect(o.frequency);
    for (const b of fm) o.connect(b);
    o.start(t);
    o.stop(t + 1.3);
  }
  this.noise(0.9, 5200, 1300, 1.4, 0.4 * v, 'bandpass', 0.6);
  this.tone('sine', 90, 38, 0.45, 0.6 * v, 0.4);
};
/* the face, in six kinds */
const FACE_KINDS = ['classic', 'eyes', 'stitch', 'hang', 'maw', 'wall'];
let lastFace = '';
/* one frame of a face (art/figures/faces.js): too close, out of true, on a bad signal. v: { kind, scale, open, red } */
const ScareTape = (() => {
  let noise = null;
  function make() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d'),
      d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const n = Math.random();
      d.data[i] = d.data[i + 1] = d.data[i + 2] = n > 0.5 ? 255 : 0;
      d.data[i + 3] = Math.abs(n - 0.5) * 84;
    }
    g.putImageData(d, 0, 0);
    return c;
  }
  return {
    over(g, w, h, red) {
      noise = noise || make();
      if (red) {
        g.globalCompositeOperation = 'multiply';
        g.fillStyle = '#ff2a18';
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
      }
      const ox = Math.random() * 256,
        oy = Math.random() * 256;
      g.imageSmoothingEnabled = false;
      for (let y = -oy; y < h; y += 512) for (let x = -ox; x < w; x += 512) g.drawImage(noise, x, y, 512, 512);
      g.fillStyle = 'rgba(0,0,0,.3)';
      for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
      for (let i = 0; i < 4; i++) {
        const y = Math.random() * h,
          b = 8 + Math.random() * 26;
        g.drawImage(scareCv, 0, y, w, b, (Math.random() - 0.5) * 90, y, w, b);
      }
    },
  };
})();
function drawFaceKind(v) {
  const g = scareCv.getContext('2d'),
    w = scareCv.width,
    h = scareCv.height,
    s = (h / 50) * (v.scale || 1),
    j = () => Math.random() - 0.5;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = v.red ? '#140000' : '#000';
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(w / 2 + j() * 26, h * 0.52 + j() * 18);
  g.rotate(j() * 0.1);
  g.scale(s, s);
  Faces.draw(g, v.kind, v.open || 0);
  g.restore();
  ScareTape.over(g, w, h, v.red);
}
/* the full-screen face, any kind, now with the scream */
function scareFace(scale, kind) {
  if (!SETTINGS.scares || RM) return;
  if (!kind) {
    const ks = FACE_KINDS.filter(k => k !== lastFace);
    kind = pick(ks);
  }
  lastFace = kind;
  AU.shriek2(1);
  AU.stinger();
  shake(12);
  hurtV = 1;
  const sc = scale || 1;
  const seq = [
    [0, { scale: sc, open: 0, kind }],
    [70, { scale: sc * 1.25, open: 1, kind }],
    [150, null],
    [190, { scale: sc * 1.6, open: 1, red: 1, kind }],
    [320, null],
  ];
  for (const [ms, v] of seq)
    setTimeout(() => {
      if (v) {
        scareCv.style.display = 'block';
        drawFaceKind(v);
      } else scareCv.style.display = 'none';
    }, ms);
}
/* a shorter flash for creatures that leap out (only one frame of face, then the creature itself) */
function scareFlash(kind) {
  if (!SETTINGS.scares || RM) return;
  lastFace = kind;
  scareCv.style.display = 'block';
  drawFaceKind({ scale: 1.3, open: 1, kind, red: 1 });
  setTimeout(() => {
    scareCv.style.display = 'none';
  }, 110);
}
/* co-op guests: no local foes behind you (the host's would replace them a moment later) */
around(
  'scareBehind',
  'world/scares',
  o =>
    function () {
      if (typeof COOP !== 'undefined' && COOP && !NET.host) return false;
      return o();
    }
);

/* ---------- Coffer-Maws ---------- */
const MIMIC_P = () => (ngp === 0 ? 0.1 : 0.15);
after('loadLevel', 'world/scares', function (r, idx, opt) {
  if (!L || L.def.kind === 'cabin' || L.def.kind === 'boss') return;
  const v = typeof LVVAR !== 'undefined' ? LVVAR.v % 9973 : 0;
  for (const c of chests) {
    if (c.tier === 0 && !c.secret && !c.falling && hsh(c.x * 0.37 + v, c.y * 0.11 + idx) < MIMIC_P()) c.mimic = 1;
  }
});
function mimicBurst(c, spawn) {
  if (!c || c.open) return;
  c.open = true;
  c.t = 0;
  AU.shriek2(1.1);
  AU.boom(0.8);
  shake(10);
  impactT = 0.06;
  scareFlash('maw');
  for (let i = 0; i < 20; i++)
    part({
      x: c.x + rnd(-8, 8),
      y: c.y - 10,
      vx: rnd(-160, 160),
      vy: rnd(-220, -60),
      g: 500,
      life: rnd(0.4, 0.9),
      col: pick(['#5a3a1e', '#e8dcc0', '#6a0e10']),
    });
  if (spawn) {
    const e = mkEnemyAt('mimic', c.x, c.y);
    e.face = Math.sign(P.x - c.x) || 1;
    e.state = 'leap';
    e.st = 0.15;
    e.vy = -320;
    e.vx = e.face * 170;
    enemies.push(e);
  }
  unlockCodex('mimic');
  toast('It was never a chest.');
  if (mode === 'case' || mode === 'card') {
    mode = 'play';
    hud.hidden = false;
  }
}
around(
  'openChest',
  'world/scares',
  o =>
    function (c) {
      if (!c || c.open || !c.mimic) return o(c);
      if (COOP && NET.seats.length >= 2) return o(c); /* asked for like any other: hostChest below has the surprise */
      mimicBurst(c, true);
    }
);
around(
  'hostChest',
  'world/scares',
  o =>
    function (ci, s, mf) {
      const c = chests[ci];
      if (c && c.mimic && !c.open) {
        mimicBurst(c, true);
        bcast({ t: 'mim', ep: NET.epoch, ci });
        return;
      }
      return o(ci, s, mf);
    }
);
around(
  'onMsg',
  'world/scares',
  o =>
    function (s, m) {
      if (m && m.t === 'mim') {
        if (!NET.host && m.ep === NET.epoch) mimicBurst(chests[m.ci], false);
        return;
      }
      return o(s, m);
    }
);
around(
  'killEnemy',
  'world/scares',
  o =>
    function (e, dir, crit) {
      const was = e.dead;
      o(e, dir, crit);
      if (!was && e.dead && e.type === 'mimic') {
        dropChest(e, 1);
        toast('The Coffer-Maw coughs up what it swallowed.');
      }
    }
);
/* the tell: now and then a Coffer-Maw breathes, or a single eye opens under the lid */
after('drawEnemies', 'world/scares', function (_) {
  for (const c of chests) {
    if (!c.mimic || c.open) continue;
    const ph = (time + c.x * 0.01) % 5.5;
    if (ph > 0.6) continue;
    const sx = c.x - camR.x,
      sy = c.y - camR.y;
    ectx.fillStyle = `rgba(255,210,120,${(1 - ph / 0.6).toFixed(2)})`;
    ectx.fillRect(Math.round(sx + 3), Math.round(sy - 11), 1, 1);
    if (ph < 0.3) {
      ctx.fillStyle = 'rgba(120,20,20,.8)';
      ctx.fillRect(Math.round(sx - 2), Math.round(sy - 9), 1, 2);
    }
  }
});
