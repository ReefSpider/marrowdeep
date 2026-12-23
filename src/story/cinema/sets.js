'use strict';
/* ===== sets: the places the story happens in =====
   SCENERY[name](s, o)   s.geo(seed) gives a builder (render/geo.js); s.part(seed, fn) a piece that moves; s.live.push(fn(t, k, S)) runs each frame.
   Drawn for ink: pale stone takes the light, dark cloth stays black, only fire, blood and the sky are red. */
const SCENERY = {};
const PALE = '#c9c1b2',
  STONE = '#aba397',
  DIM = '#7d766d',
  DARK = '#2c2827',
  WOOD = '#8d7f6c',
  INKY = '#141111',
  LIT = '#f4ecdc';
/* ---------- the prop room ---------- */
const MK = {
  ground(g, x0, x1, z0, z1, fn, o = {}) {
    const c = o.c || STONE;
    g.style({ c, m: o.m == null ? MAT.rock : o.m, k: o.k || 0.4, j: 0 });
    g.land(x0, x1, z0, z1, o.nx || 48, o.nz || 36, fn, (x, y, z) => tone(c, 0.78 + hsh(Math.round(x), Math.round(z)) * (o.v == null ? 0.36 : o.v)));
  },
  /* a floor of big worn flags */
  flags(g, x0, x1, z0, z1, y = 0, o = {}) {
    const s = o.s || 34;
    for (let z = z0; z < z1; z += s)
      for (let x = x0 + ((Math.round((z - z0) / s) & 1) * s) / 2 - s / 2; x < x1; x += s) {
        g.style({ c: o.c || STONE, m: MAT.plaster, k: 0.7, j: 0.1 });
        const q = o.gap == null ? 0.9 : o.gap;
        g.box(x + s / 2, y - 6 - (o.rough || 0) * g.r(), z + s / 2, s - q, 6, s - q, { b: 0.5, skip: 'b' });
      }
    g.style({ c: INKY, m: 0 });
    g.face([[x0 - 40, y - 5, z0 - 40], [x1 + 40, y - 5, z0 - 40], [x1 + 40, y - 5, z1 + 40], [x0 - 40, y - 5, z1 + 40]], [0, 1, 0]);
  },
  cobbles(g, x0, x1, z0, z1, y, r = 6) {
    g.style({ c: INKY, m: 0 });
    g.face([[x0, y - 1, z0], [x1, y - 1, z0], [x1, y - 1, z1], [x0, y - 1, z1]], [0, 1, 0]);
    let i = 0;
    for (let z = z0; z < z1; z += r * 1.5, i++)
      for (let x = x0 + (i & 1) * r; x < x1; x += r * 2.1) {
        g.style({ c: PALE, m: 0, j: 0.16 });
        g.lathe(x + g.rnd(-1, 1), y - 1, z + g.rnd(-0.6, 0.6), [[r * g.rnd(0.78, 0.98), 0], [r * 0.8, r * 0.18], [0.1, r * 0.26]], 7, { sz: 0.72 });
      }
  },
  checker(g, x0, x1, z0, z1, y, s) {
    let i = 0;
    for (let z = z0; z < z1; z += s, i++)
      for (let x = x0, k = 0; x < x1; x += s, k++) {
        g.style({ c: (i + k) & 1 ? '#efe7d8' : '#1a1615', m: 0, j: 0.04 });
        g.face([[x, y, z], [x + s, y, z], [x + s, y, z + s], [x, y, z + s]], [0, 1, 0]);
      }
  },
  column(g, x, y, z, r, h, o = {}) {
    g.style({ c: o.c || PALE, m: MAT.plaster, k: 0.5, j: 0.05 });
    g.box(x, y, z, r * 3.1, r * 0.7, r * 3.1, { b: r * 0.12 });
    g.box(x, y + r * 0.7, z, r * 2.7, r * 0.5, r * 2.7, { b: r * 0.12 });
    g.lathe(x, y + r * 1.2, z, [[r * 1.3, 0], [r * 1.3, r * 0.4], [r, r * 0.7], [r * 0.9, h - r * 3], [r * 1.15, h - r * 2.6], [r * 1.5, h - r * 1.9]], o.seg || 12);
    g.box(x, y + h - r * 0.75, z, r * 3.3, r * 0.75, r * 3.3, { b: r * 0.12 });
  },
  banner(g, x, y, z, w, h, o = {}) {
    g.style({ c: o.c || '#d8d0c0', m: o.m || 0, j: 0.03 });
    g.cloth(x - w / 2, y, x + w / 2, y, z, h, { cut: o.cut || 'v', sway: o.sway == null ? 0.25 : o.sway, folds: 2, n: 8, m: 6, fold: w * 0.05 });
    g.style({ c: DIM, m: 0 });
    g.box(x, y - 1, z, w * 1.2, 2, 2);
  },
  flag(g, x, y, z, h, o = {}) {
    g.at(x, y, z, { rz: o.lean || 0 }, () => {
      g.style({ c: WOOD, m: 0 });
      g.box(0, 0, 0, h * 0.024, h, h * 0.024);
      g.style({ c: o.c || '#e2d9c8', m: 0 });
      g.cloth(1, h - 1, h * 0.36, h - 4, 0, h * 0.36, { cut: 'rag', sway: 1.6, n: 8, m: 6, fold: 3 });
    });
  },
  steps(g, x, y, z, w, d, n, rise, run) {
    for (let i = 0; i < n; i++) {
      g.style({ c: PALE, m: MAT.plaster, k: 0.6, j: 0.06 });
      g.box(x, y + i * rise, z - (i * run) / 2, w - i * run * 1.3, rise, d - i * run, { b: 0.6 });
    }
  },
  candle(g, x, y, z, h = 10, r = 2.2) {
    g.style({ c: '#efe6d4', m: 0, j: 0.04 });
    g.lathe(x, y, z, [[r * 1.15, 0], [r, h * 0.2], [r * 0.95, h * 0.9], [r * 1.1, h]], 8);
    g.prism(x, y + h - 0.1, z, r * 1.05, r * 0.9, 0.3, 8, { cap: 1 });
    MK.flame(g, x, y + h, z, r * 0.8, r * 4.4);
  },
  /* a candle's flame: a drop of red */
  flame(g, x, y, z, r, h) {
    g.style({ c: '#ff2a16', m: 0, e: 1, j: 0 });
    g.lathe(x, y, z, [[0.05, 0], [r * 0.9, h * 0.2], [r, h * 0.34], [r * 0.6, h * 0.66], [0.04, h]], 8);
  },
  candelabrum(g, x, y, z, k = 1) {
    g.style({ c: DIM, m: 0, j: 0.05 });
    g.lathe(x, y, z, [[7 * k, 0], [5 * k, 2 * k], [1.6 * k, 5 * k], [1.2 * k, 44 * k], [2.4 * k, 46 * k]], 8);
    for (const q of [-1, 1]) g.tube([[x, y + 34 * k, z], [x + q * 8 * k, y + 36 * k, z], [x + q * 10 * k, y + 43 * k, z]], 0.9 * k, 0.9 * k, 5);
    for (const q of [-10, 0, 10]) MK.candle(g, x + q * k, y + (q ? 43 : 46) * k, z, 8 * k, 1.7 * k);
  },
  brazier(g, x, y, z, k = 1) {
    g.style({ c: DIM, m: 0, j: 0.08 });
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.4;
      g.tube([[x + Math.cos(a) * 7 * k, y, z + Math.sin(a) * 7 * k], [x + Math.cos(a) * 3 * k, y + 22 * k, z + Math.sin(a) * 3 * k]], 0.9 * k, 0.8 * k, 5);
    }
    g.lathe(x, y + 20 * k, z, [[4 * k, 0], [8 * k, 5 * k], [8.6 * k, 7 * k]], 10);
    g.sheet(x, y + 25 * k, z + 1, 17 * k, 30 * k, MAT.fire, { q: 1.6 });
  },
  /* a wall of cut stone with a ragged top */
  ruined(g, x0, x1, y, z, h, d, o = {}) {
    let x = x0;
    while (x < x1) {
      const w = g.rnd(12, 26),
        q = Math.abs(((x + w / 2 - (x0 + x1) / 2) / (x1 - x0)) * 2);
      g.style({ c: o.c || PALE, m: MAT.ashlar, k: 0.62, j: 0.06 });
      g.box(x + w / 2, y, z, w + 0.4, h * (o.dip ? 1 - o.dip * (1 - q) : 1) * g.rnd(0.72, 1), d, { b: 1.2 });
      x += w;
    }
  },
  rubble(g, n, x0, x1, z0, z1, y, r0, r1, c) {
    for (let i = 0; i < n; i++) {
      const x = g.rnd(x0, x1),
        z = g.rnd(z0, z1),
        r = g.rnd(r0, r1),
        yy = typeof y === 'function' ? y(x, z) : y;
      g.style({ c: c || PALE, m: MAT.plaster, k: 0.7, j: 0.12 });
      if (g.r() < 0.5) g.at(x, yy, z, { ry: g.rnd(-0.8, 0.8), rz: g.rnd(-0.35, 0.35), rx: g.rnd(-0.3, 0.3) }, () => g.box(0, -r * 0.3, 0, r * g.rnd(1.2, 2.2), r * g.rnd(0.7, 1.1), r * g.rnd(1, 1.6), { b: r * 0.08 }));
      else g.rock(x, yy + r * 0.2, z, r * 1.2, r * 0.8, r, { n: 7, m: 4 });
    }
  },
  /* town houses drawn for ink: pale plaster, black beams */
  house(g, x, y, z, w, h, d, o = {}) {
    KIT3.house(g, x, y, z, w, h, d, Object.assign({ wall: PALE, roof: '#6d665e', beam: INKY, lit: 0.12, glow: [LIT] }, o));
  },
  wall(g, x0, x1, y, z, h, d, o = {}) {
    g.style({ c: o.c || PALE, m: MAT.ashlar, k: o.k || 0.5, j: 0.03 });
    g.box((x0 + x1) / 2, y, z, x1 - x0, h, d);
    g.style({ c: o.c || PALE, m: 0, j: 0.05 });
    g.box((x0 + x1) / 2, y + h * 0.9, z + 1, x1 - x0, h * 0.05, d + 4);
    g.merlons(x0, x1, y + h, z + d * 0.36, h * 0.13, h * 0.13, d * 0.3, 0.8);
  },
  tower(g, x, y, z, r, h, o = {}) {
    KIT3.tower(g, x, y, z, r, h, Object.assign({ c: PALE, rc: '#57504a', lit: 0, win: 2, k: 0.6 }, o));
  },
  /* the palace gate: twin turrets, an arch, bricked up or not */
  gate(g, x, y, z, k = 1, o = {}) {
    g.at(x, y, z, { s: k }, () => {
      for (const q of [-1, 1]) {
        g.style({ c: PALE, m: MAT.ashlar, k: 0.8 });
        g.lathe(q * 46, 0, 0, [[15, 0], [15, 4], [12, 7], [11.4, 92], [15, 98], [15, 104]], 12);
        for (let i = 0; i < 6; i++) g.box(q * 46 + Math.cos(i * 1.05) * 12.5, 104, Math.sin(i * 1.05) * 12.5, 6, 8, 6);
      }
      g.style({ c: PALE, m: MAT.ashlar, k: 0.8 });
      g.archWall(0, 0, -4, 76, 92, 46, 42, 16, { n: 12 });
      g.style({ c: PALE, m: 0, j: 0.1 });
      g.arch(0, 0, 5, 46, 42, 7, 5, { n: 13 });
      g.box(0, 92, -2, 72, 5, 18, { b: 1 });
      g.merlons(-30, 30, 97, -2, 8, 9, 8);
      if (o.shut !== 0) {
        g.style({ c: '#d9d1c1', m: MAT.brick, k: 1.3 });
        g.face([[-23, 0, -4], [23, 0, -4], [23, 42, -4], [-23, 42, -4]], [0, 0, 1]);
        for (let i = 0; i < 8; i++) {
          const a0 = (i / 8) * Math.PI,
            a1 = ((i + 1) / 8) * Math.PI;
          g.poly([[0, 42, -4], [Math.cos(a0) * 23, 42 + Math.sin(a0) * 23, -4], [Math.cos(a1) * 23, 42 + Math.sin(a1) * 23, -4]]);
        }
      }
      if (o.flags !== 0) for (const [q, h] of [[-46, 34], [0, 44], [46, 34]]) MK.flag(g, q, q ? 110 : 104, 0, h);
    });
  },
  /* a dead tree that reads in ink */
  tree(g, x, y, z, h, o = {}) {
    g.style({ c: o.c || PALE, m: MAT.bark, k: 0.8, j: 0.08 });
    g.tree(x, y, z, h, Object.assign({ depth: 4, spread: 0.72, r: h * 0.05 }, o));
  },
  /* a window in a thick wall, looking out */
  window(g, x, y, z, w, h, o = {}) {
    g.style({ c: STONE, m: MAT.ashlar, k: 0.8, j: 0.04 });
    g.archWall(x, y - 90, z, w * 5, 90 + h * 2.4, w, 90 + h, 14, { n: 14 });
    g.style({ c: STONE, m: MAT.ashlar, k: 0.8 });
    g.box(x, y - 90, z, w, 90, 14);
    g.style({ c: PALE, m: 0, j: 0.12 });
    g.arch(x, y, z + 7.5, w, h, w * 0.13, 4, { n: 13 });
    g.box(x, y - 3, z + 6, w * 1.35, 4, 20, { b: 0.8 });
    if (o.lead !== 0) {
      g.style({ c: DIM, m: 0 });
      g.box(x, y, z - 2, w * 0.045, h + w * 0.48, 2);
      g.box(x, y + h * 0.62, z - 2, w, w * 0.045, 2);
    }
  },
  /* birds that fly: path(t, i) gives [x, y, z, heading]; k is their size */
  flock(s, n, k, path, c = INKY) {
    for (let i = 0; i < n; i++) {
      const wing = q =>
          s.part(700 + i, g => {
            g.style({ c, m: 0, j: 0 });
            g.poly([[-2.6, 0, 0], [2.4, 0, 0], [1, 0, q * 6], [-1.6, 0, q * 11], [-3.4, 0, q * 5]]);
          }),
        body = s.part(690, g => {
          g.style({ c, m: 0, j: 0 });
          g.rock(0, 0, 0, 5, 1.5, 1.6, { n: 6, m: 4 });
          g.poly([[-3, 0, -1], [-8, 0, -2], [-8, 0, 2], [-3, 0, 1]]);
          g.poly([[4, 0.8, 0], [7.6, 0, 0], [4, -0.6, 0]]);
        }),
        L_ = wing(-1),
        R_ = wing(1);
      s.live.push(t => {
        const [x, y, z, h] = path(t, i),
          f = Math.sin(t * 9 + i * 2.1) * 0.75 + 0.15;
        for (const [m, q] of [[body, 0], [L_, 1], [R_, -1]]) {
          m.position.set(x, y, z);
          m.rotation.set(0, h, 0, 'YXZ');
          if (q) m.rotateX(q * f);
          m.scale.setScalar(k);
        }
      });
    }
  },
  crow(g) {
    g.style({ c: INKY, m: 0 });
    g.rock(0, 0, 0, 5, 1.7, 1.7, { n: 6, m: 4 });
    g.prism(5, 0, 0, 1, 0, 0.1, 4);
    g.poly([[4.4, 0.6, 0], [8, 0, 0], [4.4, -0.6, 0]]);
    g.poly([[-4, 0.5, 0.2], [-9, 0.4, 1.6], [-9, -0.3, -1.6]]);
  },
  /* a barn on posts, its roof half burnt away */
  barn(g, x, y, z, w, h, d) {
    for (let k = 0; k <= 4; k++)
      for (const q of [-1, 1]) {
        g.style({ c: PALE, m: MAT.plank, k: 1.2, j: 0.1 });
        g.box(x - w / 2 + (k * w) / 4, y, z + (q * d) / 2, 5, h, 5);
      }
    g.box(x, y + h, z + d / 2, w * 1.06, 5, 5);
    g.box(x, y + h, z - d / 2, w * 1.06, 5, 5);
    for (let k = 0; k <= 8; k++) {
      const X = x - w / 2 + (k * w) / 8;
      g.style({ c: PALE, m: 0, j: 0.12 });
      for (const q of [-1, 1]) if (g.r() < 0.86) g.tube([[X, y + h, z + (q * d) / 1.8], [X, y + h * 1.8, z]], 1.8, 1.6, 5);
    }
    g.box(x, y + h * 1.79, z, w, 3, 3);
    for (let k = 0; k < 9; k++) {
      g.style({ c: STONE, m: MAT.plank, k: 1.2, j: 0.2 });
      g.box(x - w / 2 + g.r() * w, y, z - d / 2 - 2, g.rnd(8, 18), h * g.rnd(0.5, 1), 2);
    }
  },
};

/* ---------- the war, the court, the crime ---------- */
/* the wall at Kesh: broken masonry, the city burning behind it, an army going by below */
SCENERY.kesh = s => {
  const g = s.geo(3),
    f = s.geo(5);
  const top = (x, z) => 9 * Math.exp(-(x * x + z * z * 1.4) / 5200) + Math.sin(x * 0.05 + z * 0.07) * 1.6 - Math.max(0, -z - 34) * 0.72 - Math.max(0, Math.abs(x) - 130) * 0.05;
  MK.ground(g, -420, 420, -330, 220, top, { nx: 64, nz: 42, k: 0.42 });
  MK.rubble(g, 130, -280, 280, -60, 40, top, 2, 8);
  MK.rubble(g, 40, -200, 200, 40, 130, top, 1.5, 4.5);
  for (const q of [-1, 1]) MK.rubble(g, 14, q * 120 - 50, q * 120 + 50, -20, 60, top, 7, 15);
  MK.ruined(g, -330, -96, -24, -62, 118, 34, { dip: 0.3 });
  MK.ruined(g, 112, 330, -24, -50, 126, 34, { dip: 0.45 });
  MK.tower(g, -214, -20, -120, 34, 168, { roof: 'merlon' });
  MK.tower(g, 250, -20, -140, 40, 132, { roof: 'none' });
  for (const [x, z, h, r] of [[-120, -44, 74, 0.1], [138, -40, 82, -0.14]]) MK.flag(g, x, top(x, z) - 4, z, h, { lean: r });
  /* the plain, and everyone who marched on it */
  const plain = (x, z) => -120 + Math.sin(x * 0.006) * 6;
  f.style({ c: '#4a4440', m: MAT.soil, k: 0.1, j: 0 });
  f.land(-1900, 1900, -2600, -240, 40, 30, plain);
  for (const [z, st, n] of [[-300, 9, 7], [-450, 11, 7], [-640, 13, 8]]) KIT3.host(f, -620, 620, plain, z, n, { step: st, h: 19, gap: 19, fire: 0.05, cols: ['#d8cfbe', '#b8af9f', '#8a8276'] });
  for (let i = 0; i < 12; i++) {
    const x = -1300 + i * 236 + f.rnd(-60, 60),
      z = -900 - (i % 3) * 240;
    MK.tower(f, x, -120, z, 40 + (i % 4) * 11, 300 + ((i * 71) % 190), { c: '#b8b0a2', roof: i % 3 ? 'cone' : 'merlon', rc: '#4a433e', lit: 0.5, k: 0.3, win: 3 });
    KIT3.wall(f, x, x + 240, -120, z - 40, 190, 40, { c: '#a39b8e', k: 0.3 });
    if (i % 2) KIT3.fire(f, x + 120, 40, z - 10, 130, 220, { smoke: 0 });
  }
  KIT3.fire(g, -176, 34, -86, 46, 74, { smoke: 0 });
  KIT3.fire(g, 186, 24, -76, 58, 92, { smoke: 0 });
  KIT3.fire(f, -420, -120, -420, 90, 190, { smoke: 0 });
  KIT3.fire(f, 470, -120, -460, 110, 220, { smoke: 0 });
};
/* what was left of the town, the morning after */
SCENERY.ruins = s => {
  const g = s.geo(21),
    f = s.geo(23);
  const y = (x, z) => Math.sin(x * 0.04 + z * 0.05) * 1.6 + Math.max(0, -z - 60) * 0.08;
  MK.ground(g, -420, 420, -420, 200, y);
  MK.rubble(g, 90, -240, 260, -150, 60, y, 2, 7);
  MK.rubble(g, 18, 90, 190, -90, -20, y, 8, 18);
  MK.ruined(g, 40, 260, -4, -86, 116, 26, { dip: 0.1 });
  g.style({ c: PALE, m: MAT.ashlar, k: 0.7 });
  g.archWall(-58, -4, -150, 96, 92, 34, 40, 20, { p: 1 });
  MK.ruined(g, -230, -110, -4, -140, 80, 24, { dip: 0.4 });
  for (let i = 0; i < 8; i++) MK.tower(f, -620 + i * 180, -20, -560 - (i % 3) * 130, 30 + (i % 3) * 8, 150 + ((i * 53) % 90), { roof: 'none', c: DIM });
  KIT3.fire(f, -260, 10, -470, 50, 90, { sc: '#5a5450' });
  KIT3.fire(f, 210, 10, -520, 60, 100, { sc: '#5a5450' });
};
SCENERY.granary = s => {
  const g = s.geo(31);
  const y = (x, z) => Math.sin(x * 0.03 + z * 0.06) * 1.5;
  MK.ground(g, -520, 520, -420, 220, y);
  MK.barn(g, -150, 0, -130, 190, 62, 80);
  MK.barn(g, 128, 0, -120, 220, 78, 90);
  MK.rubble(g, 40, -300, 300, -60, 60, y, 1.5, 5);
  for (const [x, z, w, h] of [[-206, -134, 44, 84], [-150, -140, 60, 124], [-96, -132, 40, 78], [66, -128, 54, 110], [126, -136, 76, 156], [196, -128, 50, 106], [-300, -220, 60, 100], [286, -230, 70, 120]]) KIT3.fire(g, x, 0, z, w, h, { smoke: 0 });
};
/* the main street on the day he came home */
SCENERY.triumph = s => {
  const g = s.geo(41),
    f = s.geo(43);
  MK.cobbles(g, -190, 190, -160, 150, 0, 6);
  MK.gate(g, 0, 0, -120, 2.3, { shut: 0, flags: 0 });
  for (const q of [-1, 1]) {
    MK.wall(g, q > 0 ? 130 : -420, q > 0 ? 420 : -130, 0, -128, 168, 34);
    MK.house(g, q * 168, 0, 10, 90, 120, 80, { front: q > 0 });
    MK.house(g, q * 176, 0, 100, 96, 104, 70);
    for (const z of [-60, 30]) MK.banner(g, q * 104, 172, z, 30, 88, { sway: 0.5 });
  }
  for (let i = 0; i < 9; i++) MK.tower(f, -520 + i * 130, 0, -480 - (i % 3) * 90, 26 + (i % 3) * 7, 190 + ((i * 59) % 120), { c: '#57514c', roof: i & 1 ? 'cone' : 'merlon', rc: '#443f3b' });
  for (let i = 0; i < 14; i++) MK.house(f, -430 + i * 66, 0, -330 - (i % 2) * 40, 74, 70 + ((i * 31) % 40), 50, { wall: '#6d665e', roof: '#443f3b', timber: false, lit: 0 });
};
/* the throne room */
SCENERY.throne = s => {
  const g = s.geo(11);
  MK.flags(g, -260, 260, -330, 330, 0, { s: 40 });
  MK.steps(g, 0, 0, -78, 190, 120, 5, 6, 15);
  for (const q of [-1, 1])
    for (let i = 0; i < 6; i++) {
      MK.column(g, q * 122, 0, 110 - i * 86, 11, 170);
      if (i < 5) {
        g.style({ c: PALE, m: MAT.plaster, k: 0.5 });
        g.at(q * 122, 168, 67 - i * 86, { ry: Math.PI / 2 }, () => g.arch(0, 0, 0, 58, 0, 9, 20, { ring: 1, p: 1, n: 10 }));
        MK.banner(g, q * 150, 178, 67 - i * 86, 34, 92);
      }
    }
  g.style({ c: STONE, m: MAT.ashlar, k: 0.6, j: 0.03 });
  g.archWall(0, 0, -335, 700, 420, 86, 190, 20, { p: 1, n: 14 });
  for (const q of [-1, 1]) {
    g.box(q * 262, 0, 0, 16, 420, 700);
    for (let i = 0; i < 4; i++) {
      g.style({ c: LIT, m: 0, e: 0.8 });
      g.box(q * 253, 70, 40 - i * 86, 1, 90, 18);
    }
    g.style({ c: STONE, m: MAT.ashlar, k: 0.6 });
  }
  /* tall window behind the throne, its lead in black against the light */
  g.style({ c: LIT, m: 0, e: 0.75 });
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 9 - Math.abs(i); j++) g.box(i * 15, 78 + j * 17, -344, 13, 15, 1);
  for (const q of [-1, 1]) MK.brazier(g, q * 82, 0, 24, 1.05);
};
/* a long table, candles, tall windows */
SCENERY.feast = s => {
  const g = s.geo(51);
  MK.flags(g, -240, 240, -240, 200, 0, { s: 38 });
  g.style({ c: STONE, m: MAT.ashlar, k: 0.6, j: 0.03 });
  g.box(0, 0, -200, 560, 300, 20);
  for (let i = -3; i <= 3; i++) {
    MK.column(g, i * 74 + 37, 0, -180, 7, 150);
    g.style({ c: LIT, m: 0, e: 0.7 });
    for (const q of [-6, 6]) g.box(i * 74 + q, 56, -189, 9, 76, 1);
    if (i & 1) MK.banner(g, i * 74, 150, -168, 30, 70);
  }
  g.style({ c: PALE, m: MAT.plank, k: 1, j: 0.08 });
  for (let i = 0; i < 4; i++) g.box(0, 27, -9 + i * 6, 260, 3, 5.6, { b: 0.4, under: 1 });
  for (const x of [-110, 0, 110]) g.box(x, 0, 0, 7, 27, 16);
  for (const [x, z] of [[-74, -4], [-92, 5], [66, -4], [84, 4], [52, 6]]) MK.candle(g, x, 30, z, g.rnd(8, 14), 1.8);
  g.style({ c: LIT, m: 0, j: 0.06 });
  for (const [x, z, r] of [[-40, 4, 6], [40, -2, 7], [100, -2, 6]]) g.lathe(x, 30, z, [[r, 0], [r * 1.1, 1.4], [r * 0.7, 1]], 10);
};
/* a stair that winds down round nothing */
SCENERY.spiral = s => {
  const g = s.geo(61),
    R0 = 34,
    R1 = 92;
  for (let i = -26; i < 54; i++) {
    const a = i * 0.26,
      y = -i * 7.4;
    g.style({ c: PALE, m: MAT.plaster, k: 0.8, j: 0.08 });
    const P = (r, t) => [Math.cos(t) * r, 0, Math.sin(t) * r],
      A = P(R0, a),
      B = P(R1, a),
      C = P(R1, a + 0.3),
      D = P(R0, a + 0.3);
    const Y = (p, q) => [p[0], y + q, p[2]];
    g.poly([Y(A, 0), Y(D, 0), Y(C, 0), Y(B, 0)].reverse());
    g.poly([Y(A, -9), Y(B, -9), Y(B, 0), Y(A, 0)], tone(STONE, 0.9));
    g.poly([Y(A, -9), Y(A, 0), Y(D, 0), Y(D, -9)], tone(STONE, 0.7));
    g.poly([Y(A, -9), Y(D, -9), Y(C, -9), Y(B, -9)], tone(STONE, 0.5));
  }
  /* the shaft it winds down */
  for (let r = 0; r < 34; r++)
    for (let i = 0; i < 20; i++) {
      const a = ((i + (r & 1) * 0.5) / 20) * 6.283;
      g.style({ c: STONE, m: 0, j: 0.12 });
      g.at(Math.cos(a) * 100, 190 - r * 18, Math.sin(a) * 100, { ry: -a + Math.PI / 2 }, () => g.box(0, 0, 0, 30, 17, 8 + g.rnd(0, 2), { b: 0.7 }));
    }
};
/* the door under the palace, and what is built round it */
SCENERY.altar = s => {
  const g = s.geo(71);
  MK.flags(g, -300, 300, -420, 320, 0, { s: 46, rough: 1.5 });
  MK.steps(g, 0, 0, -150, 250, 120, 4, 6, 16);
  for (const q of [-1, 1])
    for (let i = 0; i < 6; i++) {
      MK.column(g, q * (118 + i * 4), 0, 130 - i * 96, 15, 230, { c: i > 2 ? DIM : PALE });
      if (i > 1) MK.column(g, q * (210 + i * 6), 0, 90 - i * 96, 13, 210, { c: DIM });
    }
  for (const q of [-1, 1]) for (let i = 0; i < 5; i++) MK.candle(g, q * (52 + i * 12), 18 - i * 3, -118 + (i % 2) * 6, 5 + (i % 3) * 3, 1.7);
  g.style({ c: DARK, m: MAT.rock, k: 0.4 });
  g.box(0, 0, -420, 900, 500, 20);
};
/* a desk by candle light, seen from above */
SCENERY.desk = s => {
  const g = s.geo(81);
  for (let i = 0; i < 9; i++) {
    g.style({ c: '#5a5048', m: MAT.plank, k: 1.1, j: 0.14 });
    g.box(0, -4, -76 + i * 19, 320, 4, 18.4, { b: 0.5 });
  }
  MK.candle(g, -64, 0, -34, 20, 5);
};
/* the king's room */
SCENERY.bedroom = (s, o) => {
  const g = s.geo(91);
  MK.flags(g, -230, 230, -170, 200, 0, { s: 32 });
  g.style({ c: STONE, m: MAT.ashlar, k: 0.6, j: 0.03 });
  if (o.door) {
    g.archWall(0, 0, -96, 520, 260, 74, 92, 18, { n: 14 });
    g.style({ c: PALE, m: 0, j: 0.1 });
    g.arch(0, 0, -86, 74, 92, 10, 5, { n: 15 });
    g.style({ c: LIT, m: 0, e: 0.8 });
    g.face([[-140, 0, -210], [140, 0, -210], [140, 200, -210], [-140, 200, -210]], [0, 0, 1]);
  } else {
    g.box(0, 0, -150, 520, 260, 18);
    g.archWall(-216, 0, 0, 10, 10, 1, 1, 1);
  }
  /* the wall the moon comes in by */
  g.at(-190, 0, -30, { ry: Math.PI / 2 }, () => {
    g.style({ c: STONE, m: MAT.ashlar, k: 0.6 });
    g.box(-90, 0, 0, 120, 260, 12);
    g.box(90, 0, 0, 120, 260, 12);
    g.box(0, 0, 0, 62, 46, 12);
    g.box(0, 150, 0, 62, 110, 12);
    g.style({ c: DARK, m: 0 });
    for (const q of [-10, 10]) g.box(q, 46, 0, 2.6, 104, 3);
    for (const q of [72, 98, 124]) g.box(0, q, 0, 60, 2.6, 3);
  });
  if (o.door) return;
  g.style({ c: '#b81616', m: 0, j: 0 });
  g.lathe(58, 0.2, 2, [[15, 0], [15, 0.1], [0.1, 0.12]], 13, { sz: 0.5 });
  g.lathe(40, 0.2, 10, [[7, 0], [7, 0.1], [0.1, 0.12]], 10, { sz: 0.5 });
};
/* the hall where he was judged */
SCENERY.court = (s, o) => {
  const g = s.geo(101);
  if (o.checker) MK.checker(g, -270, 270, -270, 270, 0, 30);
  else MK.flags(g, -270, 270, -270, 270, 0, { s: 44 });
  if (!o.checker) {
    g.style({ c: PALE, m: MAT.plaster, k: 0.6 });
    g.lathe(0, 0, 0, [[56, 0], [56, 4], [0.1, 4]], 24);
    g.lathe(0, 4, 0, [[46, 0], [46, 4], [0.1, 4]], 24);
  }
  for (const q of [-1, 1]) {
    for (let i = 0; i < 5; i++) MK.column(g, q * 150, 0, 120 - i * 86, 8, 84);
    /* the gallery */
    g.style({ c: PALE, m: MAT.plaster, k: 0.7 });
    g.box(q * 190, 84, -40, 110, 7, 460, { b: 1, under: 1 });
    g.box(q * 137, 91, -40, 5, 3, 460);
    g.box(q * 137, 108, -40, 6, 4, 460, { b: 0.8 });
    for (let i = 0; i < 38; i++) g.lathe(q * 137, 94, 180 - i * 11.6, [[1.6, 0], [2.6, 4], [1.3, 9], [2.2, 14]], 6);
    for (let i = 0; i < 5; i++) MK.column(g, q * 150, 91, 120 - i * 86, 7, 130);
    g.style({ c: STONE, m: MAT.ashlar, k: 0.6 });
    g.box(q * 250, 0, 0, 14, 320, 560);
  }
  g.style({ c: STONE, m: MAT.ashlar, k: 0.6 });
  g.archWall(0, 0, -250, 540, 330, 80, 150, 18, { n: 14 });
  g.style({ c: LIT, m: 0, e: 0.7 });
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 10 - Math.abs(i); j++) g.box(i * 14, 60 + j * 14, -258, 12, 12, 1);
  for (const q of [-1, 1]) MK.banner(g, q * 78, 220, -236, 34, 110);
  if (o.checker) for (const q of [-1, 1]) MK.candelabrum(g, q * 84, 0, -40, 1.3);
};
/* a street of leaning houses. o.lit: how many windows are awake; o.one: only the one that matters */
SCENERY.street = (s, o) => {
  const g = s.geo(o.seed || 111),
    f = s.geo(113);
  MK.cobbles(g, -84, 84, -330, 170, 0, 6.4);
  for (const q of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const w = g.rnd(62, 78),
        z = 104 - i * 74;
      g.at(q * (86 + g.rnd(0, 8)), 0, z, { ry: q > 0 ? -Math.PI / 2 : Math.PI / 2, rz: g.rnd(-0.02, 0.02) }, () => MK.house(g, 0, 0, -30, w, g.rnd(74, 112), 56, { lit: o.lit || 0, front: i % 2 === 0, rh: g.rnd(36, 54) }));
      if (i % 2 === 0) {
        g.style({ c: INKY, m: 0 });
        g.box(q * 52, 0, z - 36, 2, 56, 2);
        g.box(q * 47, 55, z - 36, 12, 1.6, 1.6);
        g.style({ c: LIT, m: 0, e: o.lamps === 0 ? 0 : 0.7 });
        g.box(q * 42, 44, z - 36, 5, 8, 5, { tx: 0.8 });
      }
    }
  for (let i = 0; i < 9; i++) MK.house(f, -260 + i * 64, 0, -430 - (i % 3) * 40, 70, 90 + ((i * 37) % 50), 60, { lit: 0, wall: STONE });
  MK.wall(f, -500, 500, 40, -640, 150, 30, { c: DIM, k: 0.3 });
  for (let i = 0; i < 5; i++) MK.tower(f, -240 + i * 120, 40, -650, 20, 190 + ((i * 47) % 60), { c: DIM, roof: 'cone' });
  if (o.one) {
    g.style({ c: LIT, m: 0, e: 1 });
    g.box(-50.4, 52, -44, 1, 13, 10);
  }
};
/* looking out of her window over the roofs */
SCENERY.window = (s, o) => {
  const g = s.geo(121),
    f = s.geo(123);
  MK.window(g, 0, 0, 0, 74, 58);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++) MK.house(f, -420 + i * 76 + (j & 1) * 34, -90 - j * 8, -170 - j * 100, 62, 44 + ((i * 29 + j * 13) % 36), 50, { lit: o.lit == null ? 0.08 : o.lit, wall: j > 1 ? STONE : PALE, roof: j > 1 ? '#57504a' : '#6d665e', rh: 34 });
  MK.wall(f, -700, 700, -90, -640, 110, 30, { c: DIM, k: 0.3 });
  for (let i = 0; i < 7; i++) MK.tower(f, -480 + i * 160, -90, -660, 24, 170 + ((i * 43) % 90), { c: DIM, roof: 'cone' });
};
/* the great church */
SCENERY.nave = (s, o) => {
  const g = s.geo(131);
  MK.flags(g, -170, 170, -420, 360, 0, { s: 40 });
  MK.steps(g, 0, 0, -250, 210, 120, 4, 6, 16);
  for (const q of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const z = 260 - i * 88;
      MK.column(g, q * 104, 0, z, 10, 170);
      g.style({ c: PALE, m: MAT.plaster, k: 0.5 });
      if (i < 7) g.at(q * 104, 168, z - 44, { ry: Math.PI / 2 }, () => g.arch(0, 0, 0, 62, 0, 8, 16, { ring: 1, p: 1, n: 10 }));
      /* ribs of the vault */
      g.tube([[q * 104, 196, z], [q * 84, 262, z], [q * 44, 306, z], [0, 322, z]], 4, 4, 6);
      g.style({ c: STONE, m: MAT.ashlar, k: 0.7 });
      g.box(q * 190, 0, z - 44, 12, 340, 88);
      g.style({ c: LIT, m: 0, e: o.dark ? 0.2 : 0.75 });
      for (const w of [-9, 9]) g.box(q * 183, 62, z - 44 + w, 1, 104, 13, {});
      g.prism(q * 183, 166, z - 44, 14, 0, 24, 4, { a: 0.78 });
    }
  g.style({ c: STONE, m: MAT.ashlar, k: 0.6 });
  g.archWall(0, 0, -400, 420, 420, 110, 190, 18, { p: 1, n: 16 });
  /* the great window */
  g.style({ c: LIT, m: 0, e: o.dark ? 0.25 : 0.8 });
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 11 - Math.abs(i); j++) g.box(i * 15, 66 + j * 18, -410, 13, 16, 1);
  if (o.pews !== 0) for (const q of [-1, 1]) for (let i = 0; i < 6; i++) {
    g.style({ c: DARK, m: 0 });
    g.box(q * 60, 0, 190 - i * 40, 62, 15, 5);
    g.box(q * 60, 15, 187 - i * 40, 64, 14, 2);
  }
  for (const q of [-1, 1]) MK.candelabrum(g, q * 70, 24, -210, 1.2);
};
/* on the city wall at night, everything under the sky */
SCENERY.wall = (s, o) => {
  const g = s.geo(141),
    f = s.geo(143);
  g.style({ c: PALE, m: MAT.ashlar, k: 0.6, j: 0.03 });
  g.box(0, -60, 0, 900, 60, 60);
  g.merlons(-440, 440, 0, 25, 22, 15, 9, 0.9);
  for (const q of [-1, 1]) MK.tower(g, q * 230, -60, -10, 40, 170, { roof: 'merlon', flag: '#d8d0c0' });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 16; i++) MK.house(f, -620 + i * 84 + j * 30, -90, -200 - j * 90, 70, 50 + ((i * 31 + j * 17) % 50), 54, { lit: 0.2, wall: j ? STONE : PALE });
  for (let i = 0; i < 10; i++) MK.tower(f, -700 + i * 156, -90, -520 - (i % 2) * 80, 28 + (i % 3) * 8, 210 + ((i * 67) % 160), { c: STONE, roof: i % 3 ? 'cone' : 'merlon', lit: 0.4 });
};
/* the straight road home, under an empty sky */
SCENERY.road = s => {
  const g = s.geo(151),
    f = s.geo(153);
  const y = (x, z) => (Math.abs(x) < 34 ? -1.4 + Math.sin(x * 0.4) * 0.5 : Math.sin(x * 0.02 + z * 0.013) * 5 + Math.min(6, (Math.abs(x) - 34) * 0.05));
  g.style({ c: DARK, m: MAT.soil, k: 0.5, j: 0 });
  g.land(-700, 700, -1500, 200, 70, 60, y, (x, yy, z) => (Math.abs(x) < 34 ? tone(PALE, 0.8 + hsh(Math.round(x), Math.round(z)) * 0.4) : hsh(Math.round(x / 9), Math.round(z / 30)) > 0.62 ? tone(PALE, 0.9) : tone(DARK, 1)));
  for (let z = 190; z > -1500; z -= 7 + Math.max(0, -z) * 0.02) {
    const w = 7 + Math.max(0, -z) * 0.02;
    for (const [a, b] of [[-30, -15], [-9, 9], [15, 30]]) {
      if (g.r() < 0.12) continue;
      g.style({ c: LIT, m: 0, j: 0.1 });
      const q = g.rnd(-2, 2);
      g.face([[a + q, 1.6, z], [b + q, 1.6, z], [b + q, 1.6, z - w * 0.93], [a + q, 1.6, z - w * 0.93]], [0, 1, 0]);
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = (g.r() < 0.5 ? -1 : 1) * g.rnd(40, 260),
      z = g.rnd(-420, 130);
    g.style({ m: 0 }).tuft(x, y(x, z) - 1, z, 9, g.rnd(8, 18), 5, [INKY, DARK], { sway: 0.8, w: 1 });
  }
  for (const [z, h, sd] of [[-1700, 150, 3], [-2600, 260, 8]]) KIT3.ridge(f, -3600, 3600, z, 500, h, sd, { rock: DARK, snow: 0, wide: 1800, step: 90 });
};
/* out of the gate and away */
SCENERY.gateroad = s => {
  const g = s.geo(161);
  const y = (x, z) => Math.sin(x * 0.012) * 4 - Math.max(0, x) * 0.03 + Math.max(0, -z - 40) * 0.02;
  g.style({ c: DARK, m: MAT.soil, k: 0.5, j: 0 });
  g.land(-460, 700, -300, 170, 70, 30, y, (x, yy, z) => (Math.abs(z - 4 - Math.sin(x * 0.01) * 8) < 20 ? tone(PALE, 0.8 + hsh(Math.round(x), Math.round(z)) * 0.4) : tone(DARK, 1)));
  g.at(-190, y(-210, 0) - 6, -150, { ry: 0.42 }, () => {
    MK.gate(g, 0, 0, 0, 1.1, { shut: 0 });
    MK.wall(g, 58, 560, -6, -8, 62, 20, { c: DIM, k: 0.7 });
    MK.wall(g, -400, -58, -6, -8, 62, 20, { c: DIM, k: 0.7 });
    MK.tower(g, 190, -6, -10, 19, 104, { c: DIM, roof: 'cone' });
    MK.tower(g, -150, -6, -10, 22, 116, { c: DIM, roof: 'cone' });
  });
  for (let i = 0; i < 40; i++) {
    const x = g.rnd(-120, 460),
      z = g.pick([g.rnd(-70, -26), g.rnd(34, 90)]);
    g.style({ m: 0 }).tuft(x, y(x, z) - 1, z, 8, g.rnd(7, 15), 5, [INKY, DARK], { sway: 0.9, w: 1 });
  }
};

/* ---------- the road home ---------- */
SCENERY.snowcamp = s => {
  const g = s.geo(171),
    f = s.geo(173);
  const y = (x, z) => Math.sin(x * 0.016 + z * 0.02) * 4 + Math.sin(x * 0.007) * 5 + Math.max(0, -z - 90) * 0.06;
  MK.ground(g, -520, 520, -520, 200, y, { m: MAT.snow, c: '#d8d0c2', v: 0.1, nx: 60, nz: 40 });
  MK.tree(g, -128, y(-128, -30) - 4, -30, 150, { lean: 0.3 });
  MK.tree(g, 150, y(150, -90) - 4, -90, 120, { lean: -0.2 });
  MK.tree(g, 60, y(60, -230) - 4, -230, 110);
  MK.tree(g, -230, y(-230, -220) - 4, -220, 140);
  g.style({ c: WOOD, m: MAT.bark });
  for (let i = 0; i < 6; i++) g.tube([[34 + Math.cos(i * 1.05) * 9, y(34, 14), 14 + Math.sin(i * 1.05) * 9], [34, y(34, 14) + 5, 14]], 1.3, 1, 5);
  for (let i = 0; i < 10; i++) g.rock(34 + Math.cos(i * 0.63) * 12, y(34, 14), 14 + Math.sin(i * 0.63) * 12, 2.6, 2, 2.4, { n: 6, m: 4 });
  g.sheet(34, y(34, 14) + 2, 15, 19, 32, MAT.fire, { q: 1.6 });
  KIT3.ridge(f, -2400, 2400, -1100, 500, 260, 7, { rock: DIM, snow: '#d8d0c2', snowAt: 0.3, wide: 1400, step: 80 });
};
/* a stone sill with nothing past it */
SCENERY.sill = s => {
  const g = s.geo(181);
  g.style({ c: STONE, m: MAT.ashlar, k: 0.9 });
  g.archWall(0, -60, 0, 420, 260, 104, 96, 22, { n: 16 });
  g.style({ c: PALE, m: 0, j: 0.14 });
  g.arch(0, -20, 12, 104, 56, 12, 6, { n: 15 });
  g.style({ c: PALE, m: MAT.plaster, k: 0.8 });
  g.box(0, -26, 8, 130, 8, 34, { b: 1.4 });
  g.box(0, -70, 0, 104, 46, 22);
  g.style({ c: LIT, m: MAT.snow });
  for (let x = -60; x < 60; x += 9) g.rock(x, -18.6, 8 + g.rnd(-8, 8), 8, 1.6, 7, { n: 7, m: 4 });
};
SCENERY.fen = (s, o) => {
  const g = s.geo(191),
    f = s.geo(193);
  const mud = (x, z) => -3 + Math.sin(x * 0.03 + z * 0.04) * 2.6 + Math.sin(x * 0.011) * 2;
  MK.ground(g, -460, 460, -520, 180, mud, { c: DARK, m: MAT.soil, v: 0.2 });
  g.style({ c: INKY, m: 0 });
  g.face([[-900, -2.4, -900], [900, -2.4, -900], [900, -2.4, 200], [-900, -2.4, 200]], [0, 1, 0]);
  /* light on the water */
  for (let i = 0; i < 130; i++) {
    g.style({ c: PALE, m: 0, j: 0.1 });
    const x = g.rnd(-300, 300),
      z = g.rnd(-420, 120);
    g.box(x, -2.3, z, g.rnd(6, 26), 0.2, g.rnd(0.6, 1.6));
  }
  for (const [x, z, h, l] of [[-150, -60, 210, 0.3], [168, -90, 230, -0.3], [-60, -210, 220, 0.1], [70, -280, 240, -0.1], [250, -240, 230, 0], [-280, -200, 240, 0.1]]) {
    g.style({ c: z > -100 ? PALE : STONE, m: MAT.bark, k: 0.7, j: 0.06 });
    g.tree(x, -6, z, h, { depth: 4, spread: 0.8, r: h * 0.055, lean: l, droop: 0.5, leaf: (q, X, Y, Z) => {
      if (q.r() > 0.5) return;
      q.tuft(X, Y, Z, 6, -q.rnd(14, 40), 7, [STONE, DIM, PALE], { sway: 0.8, w: 1.1 });
      q.style({ c: z > -100 ? PALE : STONE, m: MAT.bark, k: 0.7 });
    } });
  }
  for (let i = 0; i < 40; i++) {
    const q = i & 1 ? 1 : -1,
      x = q * g.rnd(60, 230),
      z = g.rnd(-120, 110);
    g.style({ m: 0 }).tuft(x, mud(x, z) - 2, z, 10, g.rnd(18, 40), 6, [PALE, STONE, DIM], { sway: 0.6, w: 1 });
  }
  if (o.huts) for (const [x, z] of [[-190, -330], [200, -360]]) {
    for (const q of [-18, 18]) for (const r of [-12, 12]) f.style({ c: DIM, m: 0 }).box(x + q, -8, z + r, 3, 44, 3);
    MK.house(f, x, 36, z, 50, 28, 34, { timber: false, wall: STONE, lit: 0.6 });
  }
};
/* cages along the road, in the rain */
SCENERY.gallows = s => {
  const g = s.geo(201);
  const y = (x, z) => Math.sin(x * 0.02 + z * 0.02) * 3 + Math.max(0, -z - 80) * 0.05;
  MK.ground(g, -460, 460, -520, 180, y, { m: MAT.soil, c: STONE });
  for (let i = 0; i < 40; i++) {
    g.style({ c: LIT, m: 0 });
    g.box(g.rnd(-60, 60) - i * 1, y(0, 60 - i * 12) + 1.6, 60 - i * 12, g.rnd(14, 40), 0.3, g.rnd(1, 3));
  }
  for (let i = 0; i < 6; i++) {
    const x = (i & 1 ? 1 : -1) * (66 + i * 5),
      z = -40 - i * 62,
      Y = y(x, z) - 3,
      q = x > 0 ? -1 : 1;
    g.style({ c: PALE, m: MAT.bark, k: 1, j: 0.08 });
    g.box(x, Y, z, 6, 96, 6);
    g.box(x + q * 17, Y + 90, z, 42, 5, 5);
    g.tube([[x, Y + 70, z], [x + q * 20, Y + 91, z]], 2, 2, 5);
    LEVEL_PROPS.cage(g, x + q * 32, Y + 40, z, 48, 50);
  }
  g.style({ c: STONE, m: MAT.rock, k: 0.6 });
  g.rock(70, 6, -20, 40, 46, 26, { n: 9, m: 6 });
};
SCENERY.camp = s => {
  const g = s.geo(211);
  const y = (x, z) => Math.sin(x * 0.03 + z * 0.02) * 1.4;
  MK.ground(g, -460, 460, -460, 180, y, { m: MAT.soil, c: STONE });
  for (let i = 0; i < 60; i++) {
    g.style({ c: LIT, m: 0 });
    g.box(g.rnd(-220, 220), 1.5, g.rnd(-60, 110), g.rnd(14, 46), 0.3, g.rnd(1, 3));
  }
  for (const [x, z, k] of [[-150, -190, 1], [0, -240, 1.4], [160, -190, 1.1], [-290, -260, 1.2], [300, -280, 1.2]]) {
    g.style({ c: PALE, m: MAT.plaster, k: 0.5 });
    g.lathe(x, 0, z, [[60 * k, 0], [58 * k, 34 * k], [66 * k, 36 * k], [2, 92 * k]], 14);
    MK.flag(g, x, 88 * k, z, 40 * k);
  }
  for (let x = -420; x < 420; x += 12) {
    g.style({ c: PALE, m: MAT.bark, j: 0.12 });
    g.box(x, 0, -330, 9, g.rnd(74, 88), 9);
    g.prism(x, 80, -330, 5, 0, 14, 5);
  }
};
/* the church he burned, or what is left of it */
SCENERY.church = (s, o) => {
  const g = s.geo(221);
  const y = (x, z) => Math.sin(x * 0.02 + z * 0.03) * 3 + Math.max(0, -z - 50) * 0.12;
  MK.ground(g, -460, 460, -460, 180, y, { m: o.fire ? MAT.soil : MAT.snow, c: o.fire ? STONE : PALE });
  const Z = -230,
    Y = y(70, Z) - 4;
  if (o.fire) {
    g.at(60, Y, Z, { ry: -0.25, s: 1.15 }, () => {
      g.style({ c: '#3a0d0d', m: 0 });
      g.box(-18, 0, 0, 96, 62, 56);
      g.gable(-18, 62, 0, 102, 44, 62);
      g.box(46, 0, 0, 34, 110, 34);
      g.prism(46, 110, 0, 25, 0, 62, 4, { a: 0.785 });
      g.box(46, 168, 0, 3.4, 26, 3.4);
      g.box(46, 182, 0, 15, 3.4, 3.4);
      g.style({ c: '#ff3a20', m: 0, e: 1 });
      for (const q of [-52, -28, -4]) {
        g.box(q, 12, 28.4, 11, 26, 0.6);
        g.prism(q, 38, 28.4, 7, 0, 10, 4, { a: 0.785 });
      }
      g.box(46, 58, 17.4, 9, 22, 0.6);
    });
    for (const [x, z, w, h] of [[0, -262, 50, 120], [44, -266, 60, 170], [92, -262, 50, 130], [128, -258, 40, 90], [-34, -240, 34, 64], [20, -196, 26, 44], [104, -194, 28, 52]]) KIT3.fire(g, x, y(x, z) - 2, z, w, h, { smoke: 0 });
  } else {
    g.at(40, Y, -320, { s: 0.78, ry: -0.2 }, () => {
      g.style({ c: PALE, m: MAT.ashlar, k: 0.9 });
      const H = [66, 104, 118, 90, 58];
      for (let i = 0; i < 5; i++) g.archWall(-92 + i * 44, 0, 0, 44, H[i], 20, Math.max(16, H[i] - 66), 14, { p: 1 });
      g.box(104, 0, 0, 38, 126, 34);
      g.prism(104, 126, 0, 28, 0, 58, 4, { a: 0.785 });
      g.box(104, 180, 0, 3.4, 26, 3.4);
      g.box(104, 194, 0, 15, 3.4, 3.4);
      g.sheet(20, 90, -20, 150, 260, MAT.smoke, { c: '#8a8278', q: 0.6 });
      g.sheet(-60, 50, -16, 110, 210, MAT.smoke, { c: '#6a645c', q: 0.6 });
    });
    MK.rubble(g, 70, -120, 190, -290, -70, y, 2, 8);
  }
};
SCENERY.snowwall = s => {
  const g = s.geo(231);
  const y = (x, z) => Math.sin(x * 0.03 + z * 0.03) * 1.6 + (z < -30 ? 3 : 0);
  MK.ground(g, -420, 420, -420, 200, y, { m: MAT.snow, c: '#d8d0c2', v: 0.1 });
  MK.ruined(g, -10, 300, -4, -46, 132, 30, { dip: 0 });
  MK.ruined(g, -70, -6, -4, -44, 70, 28, { dip: 0.2 });
  for (let x = -66; x < 290; x += 17) {
    g.style({ c: LIT, m: MAT.snow });
    g.rock(x, x < -6 ? 58 : 122, -44, 12, 6, 17, { n: 7, m: 4 });
  }
  MK.tower(g, -230, -4, -230, 34, 160, { roof: 'merlon' });
  MK.wall(g, -420, -80, -4, -260, 96, 24, { c: STONE });
  MK.rubble(g, 30, -160, 120, -20, 60, y, 1.5, 5);
};
/* one tall window, high on the palace */
SCENERY.palace = s => {
  const g = s.geo(241);
  g.style({ c: STONE, m: MAT.ashlar, k: 0.7, j: 0.03 });
  g.archWall(0, 40, 0, 300, 320, 66, 116, 20, { p: 1, n: 16 });
  g.box(0, -160, 0, 300, 200, 20);
  g.style({ c: PALE, m: 0, j: 0.1 });
  g.arch(0, 40, 12, 66, 116, 10, 8, { p: 1, n: 15 });
  g.box(0, 34, 16, 96, 6, 26, { b: 1.2 });
  g.box(0, 40, 2, 4, 150, 4);
  for (const q of [-1, 1]) {
    g.arch(q * 17, 40, 2, 27, 92, 3, 4, { p: 1, n: 9 });
    g.style({ c: PALE, m: MAT.ashlar, k: 0.9 });
    g.box(q * 62, -160, 14, 22, 340, 26, { b: 1.4 });
    g.prism(q * 62, 180, 14, 16, 0, 60, 4, { a: 0.785 });
    g.box(q * 150, -160, 14, 26, 420, 34, { b: 1.4 });
    g.style({ c: LIT, m: MAT.snow });
    g.box(q * 62, 180, 14, 24, 3, 28, { b: 1 });
  }
  g.box(0, 40, 18, 92, 3, 22, { b: 1 });
};

/* ---------- Hollowmere ---------- */
SCENERY.citygate = (s, o) => {
  const g = s.geo(251),
    f = s.geo(253);
  MK.flags(g, -260, 260, -60, 320, 0, { s: 42, rough: 1 });
  MK.gate(g, 0, 0, -80, 2.2, { shut: o.open ? 0 : 1 });
  MK.wall(g, -900, -118, 0, -92, 150, 40);
  MK.wall(g, 118, 900, 0, -92, 150, 40);
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) MK.banner(g, q * (190 + i * 130), 120, -70, 40, 74, { sway: 0.5, c: DARK });
  for (let i = 0; i < 12; i++) MK.tower(f, -780 + i * 140 + (i > 4 ? 60 : 0) - (i < 6 ? 60 : 0), 0, -330 - (i % 3) * 90, 30, 170 + ((i * 61) % 100), { c: DIM, roof: 'cone', lit: 0.3 });
};
SCENERY.bridge = (s, o) => {
  const g = s.geo(261),
    f = s.geo(263);
  MK.flags(g, -54, 54, -520, 260, 0, { s: 27, rough: 0.6 });
  for (const q of [-1, 1]) {
    g.style({ c: PALE, m: MAT.plaster, k: 0.7 });
    g.box(q * 60, 18, -130, 8, 5, 780, { b: 1 });
    for (let z = 250; z > -520; z -= 13) g.lathe(q * 60, 0, z, [[2.4, 0], [3.8, 6], [1.8, 12], [3, 18]], 6);
    for (let z = 210; z > -520; z -= 92) {
      g.style({ c: PALE, m: MAT.plaster, k: 0.7 });
      g.box(q * 60, 0, z, 16, 30, 16, { b: 1.2 });
      g.box(q * 60, 30, z, 19, 4, 19, { b: 1 });
    }
  }
  g.style({ c: STONE, m: MAT.ashlar, k: 0.6 });
  g.box(0, -40, -130, 132, 36, 780);
  MK.gate(g, 0, 0, -540, 2.4, { shut: o.open ? 0 : 1 });
  MK.wall(f, -1300, -124, -200, -552, 370, 40);
  MK.wall(f, 124, 1300, -200, -552, 370, 40);
  for (let i = 0; i < 13; i++) MK.tower(f, -900 + i * 150, -200, -760 - (i % 3) * 90, 36, 440 + ((i * 61) % 220), { c: DIM, roof: 'cone', lit: 0.4, win: 4 });
  if (o.kegs) for (let i = 0; i < 9; i++) for (const q of [-1, 1]) {
    g.at(q * 42, 0, 60 - i * 26, { s: 1.7 }, () => LEVEL_PROPS.barrel(g, 0, 0, 0));
  }
};
/* the bridge going up */
SCENERY.blast = s => {
  const g = s.geo(271),
    f = s.geo(273);
  MK.gate(f, -250, -40, -420, 2.2, { shut: 0 });
  MK.wall(f, -1200, -360, -200, -430, 330, 40);
  MK.wall(f, -140, 1200, -200, -430, 330, 40);
  for (const [x, y, z, r, w] of [[-190, -30, -150, -0.12, 180], [170, -60, -130, 0.3, 220]]) g.at(x, y, z, { rz: r }, () => {
    g.style({ c: PALE, m: MAT.ashlar, k: 0.7 });
    g.box(0, -30, 0, w, 40, 70);
    MK.flags(g, -w / 2, w / 2, -34, 34, 14, { s: 22 });
    g.box(0, 34, 32, w, 5, 7);
    for (let q = -w / 2 + 8; q < w / 2; q += 13) g.lathe(q, 12, 32, [[2.4, 0], [3.8, 7], [1.8, 14], [3, 22]], 6);
  });
  for (const [x, y, z, w, h] of [[-120, -30, -170, 70, 110], [-236, -10, -190, 54, 84], [96, -60, -160, 80, 126], [200, -40, -170, 50, 80], [10, -120, -220, 60, 90]]) KIT3.fire(g, x, y, z, w, h, { smoke: 0 });
  /* pieces of it, hanging in the air */
  const r = mulberry(5);
  for (let i = 0; i < 26; i++) {
    const m = s.part(300 + i, q => {
        q.style({ c: PALE, m: MAT.plaster, k: 0.8, j: 0.1 });
        const k = 3 + r() * 11;
        q.box(0, -k / 2, 0, k * (1 + r()), k, k * (0.8 + r() * 0.6), { b: k * 0.08, under: 1, back: 1 });
      }),
      p = [r() * 340 - 170, r() * 200 - 90, r() * 190 - 130],
      v = [p[0] * 0.09, 14 + r() * 16, 6 + r() * 14],
      w = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
    s.live.push(t => {
      m.position.set(p[0] + v[0] * t, p[1] + v[1] * t - 5 * t * t, p[2] + v[2] * t);
      m.rotation.set(w[0] * t, w[1] * t, w[2] * t);
    });
  }
};
/* a ledger on a stand, and the cages behind it */
SCENERY.vault = (s, o) => {
  const g = s.geo(281);
  MK.flags(g, -240, 240, -240, 200, 0, { s: 34, rough: 1 });
  g.style({ c: STONE, m: MAT.ashlar, k: 0.7 });
  g.box(0, 0, -170, 520, 260, 20);
  /* drawers, hundreds of them, one for every household */
  for (let j = 0; j < 9; j++) for (let i = -9; i <= 9; i++) {
    g.style({ c: PALE, m: MAT.plank, k: 1.4, j: 0.12 });
    g.box(i * 22, 8 + j * 17, -157, 20, 15, 5, { b: 0.7 });
    g.style({ c: INKY, m: 0 });
    g.box(i * 22, 14 + j * 17, -154, 5, 2.4, 1.4);
  }
  if (o.book) {
    g.style({ c: PALE, m: MAT.plaster });
    g.box(0, 0, 0, 90, 5, 40, { b: 1 });
    for (const q of [-34, 34]) g.lathe(q, 5, 0, [[7, 0], [4, 4], [3.4, 16], [6, 20]], 9);
    g.box(0, 25, 0, 104, 5, 46, { b: 1 });
    MK.candle(g, -44, 30, 6, 12, 2.4);
    MK.candle(g, 46, 30, 2, 8, 2.4);
  }
  if (o.cage) {
    for (let i = 0; i <= 12; i++) {
      g.style({ c: DIM, m: 0 });
      g.box(-78 + i * 13, 0, -70, 2, 92, 2);
    }
    g.box(0, 92, -70, 162, 4, 4);
    g.box(0, 46, -70, 162, 3, 3);
    g.at(80, 0, -70, { ry: -1.1 }, () => {
      for (let i = 0; i <= 5; i++) g.box(i * 11, 0, 0, 2, 90, 2);
      for (const y of [0, 44, 88]) g.box(28, y, 0, 58, 3, 3);
    });
  }
};
SCENERY.tent = s => {
  const g = s.geo(291);
  MK.ground(g, -200, 200, -200, 160, () => 0, { m: MAT.soil, c: DIM });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283,
      b = ((i + 1) / 12) * 6.283;
    g.style({ c: DIM, m: MAT.plaster, k: 0.5, j: 0.12 });
    if (Math.sin(a + 0.26) > 0.3) continue; /* the side we look in by is open */
    g.poly([[Math.cos(a) * 150, 0, -40 + Math.sin(a) * 150], [Math.cos(b) * 150, 0, -40 + Math.sin(b) * 150], [Math.cos(b) * 140, 84, -40 + Math.sin(b) * 140], [Math.cos(a) * 140, 84, -40 + Math.sin(a) * 140]]);
    g.poly([[Math.cos(a) * 146, 82, -40 + Math.sin(a) * 146], [Math.cos(b) * 146, 82, -40 + Math.sin(b) * 146], [0, 190, -40]]);
    if (i % 2) MK.banner(g, Math.cos(a) * 132, 96, -40 + Math.sin(a) * 132, 26, 52);
  }
  g.style({ c: PALE, m: MAT.bark });
  g.box(-70, 0, -70, 6, 160, 6);
  g.box(80, 0, -90, 6, 160, 6);
};
SCENERY.field = s => {
  const g = s.geo(301);
  const y = (x, z) => Math.sin(x * 0.02 + z * 0.04) * 1.5;
  MK.ground(g, -460, 460, -460, 200, y, { m: MAT.soil, c: STONE });
  for (let i = 0; i < 40; i++) {
    g.style({ c: LIT, m: 0 });
    g.box(g.rnd(-220, 220), 1.6, g.rnd(-160, 110), g.rnd(10, 40), 0.3, g.rnd(1, 3));
  }
  for (let x = -420; x < 420; x += 34) {
    g.style({ c: PALE, m: MAT.bark, j: 0.1 });
    g.box(x, 0, -150, 4, 24, 4);
    if (x < 380) for (const h of [9, 19]) g.box(x + 17, h, -150, 34, 3, 2.4);
  }
  g.at(190, 0, -210, { ry: -0.3 }, () => {
    for (let i = 0; i < 6; i++) g.style({ c: PALE, m: MAT.plank }).box(-100 + i * 40, 0, 26, 5, 52, 5);
    g.box(0, 0, -30, 220, 54, 4);
    g.style({ c: DIM, m: MAT.shingle, k: 0.7 });
    g.gable(0, 52, 0, 240, 36, 86);
  });
  for (const [x, h] of [[-190, 110], [-120, 90], [-70, 76]]) MK.flag(g, x, 0, -190, h);
};

/* ---------- the Pit ---------- */
SCENERY.shaft = (s, o) => {
  /* looking up, or down, a hole too deep to have an end */
  const g = s.geo(311);
  for (let r = 0; r < 60; r++)
    for (let i = 0; i < 18; i++) {
      if (g.r() < 0.1) continue;
      const a = ((i + (r & 1) * 0.5) / 18) * 6.283,
        R = 120 + Math.sin(a * 3 + r * 0.2) * 8;
      g.style({ c: r % 7 === 0 ? PALE : STONE, m: MAT.plaster, k: 0.8, j: 0.14 });
      g.at(Math.cos(a) * R, -60 + r * 26, Math.sin(a) * R, { ry: -a + Math.PI / 2 }, () => g.box(0, 0, 0, 40, 24, 12 + g.rnd(0, 9), { b: 1 }));
    }
  if (o.floor) {
    MK.ground(g, -170, 170, -170, 170, (x, z) => Math.sin(x * 0.1 + z * 0.08) * 2, { m: MAT.bone, k: 1.4 });
    MK.rubble(g, 60, -100, 100, -100, 60, 0, 2, 8);
  }
  g.style({ c: LIT, m: 0, e: 1 });
  g.lathe(0, 1500, 0, [[120, 0], [0.1, 1]], 18);
};
SCENERY.bones = s => {
  const g = s.geo(321);
  MK.ground(g, -320, 320, -420, 160, (x, z) => Math.sin(x * 0.03 + z * 0.02) * 6 + Math.max(0, -z - 60) * 0.1, { m: MAT.bone, k: 1.3, c: PALE });
  for (let i = 0; i < 26; i++) LEVEL_PROPS.skull(g, g.rnd(-150, 150), g.rnd(-2, 3), g.rnd(-120, 40), g.rnd(1, 2.6));
  for (let i = 0; i < 12; i++) g.at(g.rnd(-220, 220), 0, g.rnd(-260, -60), { s: g.rnd(1, 2.6), ry: g.rnd(-1, 1) }, () => LEVEL_PROPS.ribs(g, 0, 0, 0));
  for (let i = 0; i < 8; i++) MK.column(g, -260 + i * 74, -8, -260 - (i % 2) * 90, 14, 260, { c: DIM });
};
/* a nursery cut into the rock */
SCENERY.crypt = s => {
  const g = s.geo(331);
  MK.flags(g, -220, 220, -190, 180, 0, { s: 32, rough: 1.4 });
  g.style({ c: STONE, m: MAT.ashlar, k: 0.8 });
  for (let i = -2; i <= 2; i++) g.archWall(i * 88, 0, -120, 88, 200, 54, 60, 24, { n: 12 });
  g.style({ c: DARK, m: MAT.rock });
  g.box(0, 0, -190, 520, 240, 20);
  for (const [x, y, z] of [[70, 44, -92], [80, 44, -90], [90, 44, -92], [-92, 0, -70], [-84, 0, -64], [104, 0, -60]]) MK.candle(g, x, y, z, g.rnd(5, 11), 2);
  g.style({ c: PALE, m: 0 });
  g.box(80, 40, -94, 44, 4, 18, { b: 1 });
};
SCENERY.table = s => {
  /* a table under a window, the sky red outside */
  const g = s.geo(341);
  g.style({ c: STONE, m: MAT.ashlar, k: 0.9 });
  g.archWall(60, -30, -70, 420, 240, 60, 80, 16, { n: 14 });
  g.style({ c: PALE, m: 0, j: 0.12 });
  g.arch(60, 8, -61, 60, 42, 9, 4, { n: 13 });
  g.box(60, 4, -58, 86, 5, 18, { b: 1 });
  g.style({ c: DARK, m: 0 });
  g.box(60, 8, -72, 3, 72, 3);
  g.box(60, 40, -72, 60, 3, 3);
  g.style({ c: '#d01818', m: 0, e: 0.8 });
  g.face([[-40, -20, -110], [160, -20, -110], [160, 140, -110], [-40, 140, -110]], [0, 0, 1]);
  for (let i = 0; i < 7; i++) {
    g.style({ c: STONE, m: MAT.plank, k: 1.2, j: 0.12 });
    g.box(0, -4, -46 + i * 17, 360, 4, 16.4, { b: 0.5 });
  }
};
/* light like a halo, in wedges */
SCENERY.glory = s => {
  s.part(351, g => {
    g.style({ c: LIT, m: 0, e: 0.9, j: 0 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.283,
        w = 0.07 + (i % 3) * 0.02,
        R = 130 + (i % 2) * 60 + (i % 3) * 30;
      g.poly([[Math.cos(a - w) * 40, Math.sin(a - w) * 40, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(a + w) * 40, Math.sin(a + w) * 40, 0]]);
    }
    g.lathe(0, 0, 0, [[0.1, 0]], 3);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 6.283,
        b = ((i + 1) / 28) * 6.283;
      g.poly([[0, 0, 0], [Math.cos(a) * 62, Math.sin(a) * 62, 0], [Math.cos(b) * 62, Math.sin(b) * 62, 0]]);
    }
  });
  const m = s.group.children[s.group.children.length - 1];
  s.live.push(t => {
    m.position.set(0, 74, -60);
    m.rotation.z = t * 0.05;
  });
};
/* the last field: broken arches, flags, everyone he ever lost on their knees */
SCENERY.lastfield = s => {
  const g = s.geo(361);
  const y = (x, z) => Math.sin(x * 0.02 + z * 0.02) * 3 + Math.max(0, -z - 120) * 0.05;
  MK.ground(g, -640, 640, -720, 200, y, { m: MAT.soil, c: STONE });
  for (let i = 0; i < 14; i++) MK.flag(g, g.rnd(-380, 380), 0, g.rnd(-420, -80), g.rnd(60, 100), { lean: g.rnd(-0.25, 0.25) });
  for (const [x, z] of [[-220, -330], [180, -380], [330, -280], [-380, -300]]) g.at(x, 0, z, {}, () => {
    g.style({ c: PALE, m: MAT.ashlar, k: 0.6 });
    g.archWall(0, 0, 0, 110, 150, 50, 70, 24, { p: 1 });
  });
  for (let i = 0; i < 20; i++) g.at(g.rnd(-300, 300), 0, g.rnd(-300, 20), { s: g.rnd(0.7, 1.6), ry: g.rnd(-1, 1) }, () => LEVEL_PROPS.bones(g, 0, 0, 0));
};
/* the mountain's broken ribs, and what looks down through them */
SCENERY.ribs = s => {
  const g = s.geo(371),
    f = s.geo(373);
  MK.ground(g, -460, 460, -420, 160, (x, z) => Math.sin(x * 0.03 + z * 0.02) * 4 + Math.abs(x) * 0.05, { m: MAT.rock, c: STONE });
  for (const q of [-1, 1]) for (let i = 0; i < 5; i++) {
    const x = q * (110 + i * 26),
      z = 30 - i * 62,
      h = 120 + i * 26;
    g.style({ c: PALE, m: MAT.bone, k: 1, j: 0.05 });
    g.tube([[x, -8, z], [x + q * 26, h * 0.4, z], [x + q * 8, h * 0.8, z], [x - q * 40, h, z], [x - q * 66, h * 0.94, z]], 12, 2, 7);
  }
  MK.rubble(g, 50, -200, 200, -140, 50, 0, 2, 9);
  for (let i = 0; i < 11; i++) MK.tower(f, -600 + i * 120, -60, -640 - (i % 2) * 70, 22 + (i % 3) * 8, 150 + ((i * 57) % 130), { c: DARK, roof: i % 3 ? 'cone' : 'none', rc: DARK, win: 0 });
  for (let i = 0; i < 7; i++) KIT3.fire(f, -480 + i * 160, -50, -600, 120, 110 + ((i * 37) % 70), { smoke: 0 });
};

/* ---------- home ---------- */
SCENERY.dawn = s => {
  const g = s.geo(381),
    f = s.geo(383);
  const y = (x, z) => -10 + Math.sin(x * 0.01 + z * 0.02) * 8;
  MK.ground(g, -900, 900, -900, 200, y, { m: MAT.soil, c: DARK, v: 0.4 });
  MK.wall(g, -260, 420, -10, -330, 70, 24);
  for (const x of [-250, -80, 90, 260, 410]) MK.tower(g, x, -10, -326, 24, 104, { roof: 'merlon' });
  g.at(90, -10, -322, {}, () => MK.gate(g, 0, 0, 0, 0.9, { shut: 0 }));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) MK.house(g, -220 + i * 60 + (j & 1) * 26, -6 + j * 16, -390 - j * 62, 52, 40 + ((i * 29 + j * 11) % 34), 44, { lit: 0, wall: j > 1 ? STONE : PALE });
  KIT3.cathedral(g, 150, 44, -600, 1.5, { c: PALE, rc: '#57504a', glow: LIT });
  for (let i = 0; i < 6; i++) MK.tower(g, -160 + i * 96, 30, -640, 18, 150 + ((i * 41) % 70), { roof: 'cone', c: STONE });
  KIT3.ridge(f, -2600, 2600, -1300, 600, 260, 13, { rock: DARK, snow: 0, wide: 1700, step: 90 });
  MK.flock(s, 6, 1.7, (t, i) => [-150 + t * (15 + i * 2) + i * 44, 118 + Math.sin(t * 0.8 + i * 2) * 9 + (i % 3) * 20, -120 - i * 34, -0.1], PALE);
};
/* her door */
SCENERY.door = (s, o) => {
  const g = s.geo(391);
  MK.cobbles(g, -170, 170, -30, 200, 0, 7);
  g.style({ c: STONE, m: MAT.ashlar, k: 0.9, j: 0.05 });
  g.archWall(0, 0, -30, 420, 240, 62, 66, 20, { n: 14 });
  g.style({ c: PALE, m: 0, j: 0.14 });
  g.arch(0, 0, -19, 62, 66, 11, 5, { n: 13 });
  g.box(0, 0, -20, 84, 4, 34, { b: 1 });
  g.style({ c: LIT, m: 0, e: 1 });
  g.face([[-60, 0, -74], [60, 0, -74], [60, 130, -74], [-60, 130, -74]], [0, 0, 1]);
  const m = s.part(393, q => {
    /* hung on its left edge */
    for (let i = 0; i < 6; i++) {
      const x = 5 + i * 10,
        h = 66 + Math.sqrt(Math.max(0, 31 * 31 - (x - 31) * (x - 31)));
      q.style({ c: PALE, m: MAT.plank, k: 1, j: 0.12 });
      q.box(x, 0, 0, 9.6, h, 4, { b: 0.5, back: 1 });
    }
    q.style({ c: INKY, m: 0 });
    for (const y of [14, 60]) q.box(30, y, 0, 58, 5, 5.4, { back: 1 });
    q.lathe(52, 36, 3, [[3, 0], [3, 1]], 8);
  });
  const o0 = o.from == null ? 0 : o.from,
    o1 = o.to == null ? 1.9 : o.to;
  s.live.push(t => {
    m.position.set(31, 4, -22);
    const k = clamp((t - (o.at || 0.8)) / (o.t || 2.6), 0, 1);
    m.rotation.y = Math.PI + (o0 + (o1 - o0) * (k * k * (3 - 2 * k)));
  });
  for (const q of [-1, 1]) {
    g.style({ m: 0 }).tuft(q * 60, 0, -14, 12, 16, 9, [PALE, STONE], { sway: 0.5, w: 1 });
    g.style({ c: WOOD, m: MAT.plank });
    g.box(q * 108, 0, -8, 30, 16, 14, { b: 0.8 });
  }
};
/* the city cut open from the street to the Pit: the camera goes down past all of it */
SCENERY.strata = s => {
  const g = s.geo(401),
    f = s.geo(403),
    W2 = 300;
  /* the street */
  MK.cobbles(g, -W2, W2, -40, 58, 0, 6);
  for (let i = 0; i < 9; i++) MK.house(g, -280 + i * 70, 0, -70 - (i % 2) * 10, 66, g.rnd(70, 104), 50, { lit: 0.22, rh: g.rnd(34, 50) });
  KIT3.cathedral(f, 60, 0, -330, 0.9, { c: DIM, rc: '#57504a', glow: LIT });
  /* what it stands on: courses of stone, then earth with bones in it */
  const layer = (y0, y1, z, c, m, r) => {
    for (let y = y0; y > y1; y -= r) for (let x = -W2 + (Math.round(y / r) & 1) * r; x < W2; x += r * 2) {
      if (g.r() < 0.06) continue;
      g.style({ c, m, k: 0.7, j: 0.14 });
      g.box(x, y - r, z - g.r() * 5, r * 2 - 1.4, r - 1.2, 26, { b: 1 });
    }
  };
  layer(-6, -62, 52, PALE, MAT.plaster, 14);
  /* the older city: streets with a roof of stone over them */
  MK.ground(g, -W2 - 80, W2 + 80, -300, 60, () => -214, { m: MAT.rock, c: STONE });
  for (let i = 0; i < 7; i++) MK.column(g, -252 + i * 84, -214, 30 - (i % 2) * 40, 9, 156, { c: PALE });
  for (let i = 0; i < 4; i++) g.at(-210 + i * 140, -214, -90 - (i % 2) * 40, {}, () => {
    g.style({ c: PALE, m: MAT.ashlar, k: 0.8 });
    g.archWall(0, 0, 0, 120, 120, 44, 74, 26, { p: 1 });
    g.gable(0, 120, 0, 126, 40, 34);
  });
  for (let i = 0; i < 6; i++) LEVEL_PROPS.statue(g, -210 + i * 84, -214, 14, 1);
  for (let i = 0; i < 8; i++) MK.candle(g, -200 + i * 54 + g.rnd(-12, 12), -214, 34 + g.rnd(-6, 10), g.rnd(7, 13), 2);
  layer(-216, -330, 52, STONE, MAT.bone, 17);
  for (let i = 0; i < 26; i++) LEVEL_PROPS.skull(g, g.rnd(-240, 240), g.rnd(-322, -228), 68, g.rnd(1, 2.2));
  /* the Pit */
  MK.ground(g, -W2 - 160, W2 + 160, -460, 90, (x, z) => -640 + Math.sin(x * 0.03 + z * 0.03) * 9 + Math.max(0, -z - 40) * 0.12, { m: MAT.bone, k: 1.3, c: PALE });
  for (let i = 0; i < 9; i++) g.at(g.rnd(-230, 230), -640, g.rnd(-260, -30), { s: g.rnd(1.2, 2.8), ry: g.rnd(-1, 1) }, () => LEVEL_PROPS.ribs(g, 0, 0, 0));
  for (let i = 0; i < 30; i++) LEVEL_PROPS.skull(g, g.rnd(-180, 180), -640, g.rnd(-140, 40), g.rnd(1.2, 3));
  for (let i = 0; i < 10; i++) MK.column(g, -330 + i * 73, -650, -330 - (i % 2) * 70, 15, 330, { c: DIM });
  for (let i = 0; i < 5; i++) KIT3.fire(f, -260 + i * 130, -640, -400, 90, 90 + ((i * 31) % 60), { smoke: 0 });
  for (let i = 0; i < 7; i++) {
    g.style({ c: DIM, m: 0 });
    g.chain(-210 + i * 70 + g.rnd(-10, 10), -332, 10 - (i % 3) * 50, g.rnd(50, 140), 1.4);
  }
};
/* where they made saints: three mouths of fire, and the ones they made */
SCENERY.kiln = s => {
  const g = s.geo(411),
    f = s.geo(413);
  MK.flags(g, -230, 230, -260, 130, 0, { s: 30, rough: 2 });
  for (const [x, w] of [[-150, 1], [0, 1.35], [150, 1]]) g.at(x, 0, -190, { s: w }, () => {
    g.style({ c: PALE, m: MAT.ashlar, k: 0.8 });
    g.archWall(0, 0, 0, 104, 140, 58, 78, 40, { p: 1 });
    g.style({ c: DARK, m: 0 });
    g.box(0, 0, -30, 70, 90, 2);
    for (let i = -2; i <= 2; i++) {
      g.style({ c: INKY, m: 0 });
      g.box(i * 12, 0, 8, 2.4, 66, 2.4);
    }
    g.box(0, 34, 8, 56, 2.4, 2.4);
    g.sheet(-10, -4, -12, 46, 92, MAT.fire, { q: 2 });
    g.sheet(14, -4, -18, 40, 74, MAT.fire, { q: 5 });
  });
  for (const x of [-222, -76, 76, 222]) MK.column(g, x, 0, -160, 13, 190, { c: STONE });
  for (const [x, z] of [[-104, -60], [104, -60], [-150, 30], [150, 30]]) {
    LEVEL_PROPS.statue(g, x, 0, z, 1);
    /* the nails */
    for (let i = 0; i < 7; i++) {
      g.style({ c: LIT, m: 0 });
      g.tube([[x + g.rnd(-7, 7), g.rnd(16, 44), z + 5], [x + g.rnd(-12, 12), g.rnd(16, 48), z + 19]], 0.7, 0.2, 4);
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = -196 + i * 56,
      h = 70 + ((i * 43) % 60),
      z = -96 + (i % 3) * 44;
    g.style({ c: DIM, m: 0 });
    g.chain(x, 210, z, h, 1.5);
    if (i % 2) LEVEL_PROPS.cage(g, x, 210 - h - 40, z, 1, 0);
  }
  MK.rubble(g, 24, -200, 200, -120, 60, 0, 2, 6);
};
