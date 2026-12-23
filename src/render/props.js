'use strict';
/* ===== props: the things that stand about =====
   LEVEL_PROPS.name(g, x, y, z, depth, headroom)   x,z centre, y the floor (up is +). Always built behind the play plane.
   WALL_DECOR.name(g, cx, floor, z, bayWidth, height, wallLook)   things on the back wall of a room.
   A region lists the ones it uses in src/render/looks.js. */
const WOODS = ['#6a4a30', '#553a26', '#7a5636'];
const LEVEL_PROPS = {
  barrel(g, x, y, z) {
    g.style({ c: g.pick(WOODS), m: MAT.bark, j: 0.1, g: [0.7, 1.1] });
    g.lathe(x, y, z, [[5.4, 0], [6.6, 5], [6.6, 9], [5.4, 14]], 9);
    g.style({ c: '#2e2a2a', m: 0, j: 0.05 });
    for (const h of [2.4, 10.6]) g.lathe(x, y + h, z, [[6.5, 0], [6.7, 1.5]], 9);
    g.style({ c: '#3a2818', m: MAT.plank });
    g.prism(x, y + 13.2, z, 5.2, 5.2, 0.6, 9, { cap: 1 });
  },
  crate(g, x, y, z) {
    const s = g.rnd(11, 15);
    g.at(x, y, z, { ry: g.rnd(-0.5, 0.5) }, () => {
      g.style({ c: g.pick(WOODS), m: MAT.plank, j: 0.12, g: [0.75, 1.1] });
      g.box(0, 0, 0, s, s, s);
      g.style({ c: tone(WOODS[1], 0.72), m: 0 });
      for (const h of [0, s - 1.8]) g.box(0, h, s / 2 + 0.2, s + 1, 1.8, 1);
      for (const h of [-1, 1]) g.box((h * (s - 1.4)) / 2, 0, s / 2 + 0.4, 1.8, s, 1);
      if (g.r() < 0.4) g.at(g.rnd(-2, 2), s, 0, { ry: 0.5, s: 0.72 }, () => {
        g.style({ c: g.pick(WOODS), m: MAT.plank, j: 0.12 });
        g.box(0, 0, 0, s, s, s);
      });
    });
  },
  sacks(g, x, y, z) {
    for (let i = 0; i < 4; i++) {
      g.style({ c: '#7a6a4c', m: MAT.damask, k: 3, j: 0.18, g: [0.7, 1.05] });
      g.rock(x + (i - 1.5) * 6 * (i === 3 ? 0 : 1) + (i === 3 ? -2 : 0), y + (i === 3 ? 9 : 3), z + g.rnd(-3, 3), 5.6, 4.6, 4.4, { n: 8, m: 5 });
    }
  },
  hay(g, x, y, z) {
    g.style({ c: '#8a7038', m: MAT.bark, k: 1.6, j: 0.08, g: [0.6, 1.1] });
    g.rock(x, y + 5, z, 17, 13, 12, { n: 10, m: 6, half: 1 });
    g.style({ c: '#a88a48', m: 0 });
    g.tuft(x, y + 8, z + 8, 26, 9, 13, ['#a88a48', '#8a7038', '#c4a65c'], { sway: 0.2, dz: 0.4 });
  },
  sheaf(g, x, y, z) {
    g.tuft(x, y, z, 30, 26, 5.4, ['#b8923e', '#8c6c30', '#d2b05c'], { sway: 0.3, w: 0.8, ear: '#dcc074' });
    g.style({ c: '#5a4426', m: 0 });
    g.lathe(x, y + 9, z, [[4.4, 0], [4.4, 2]], 8);
  },
  fence(g, x, y, z) {
    for (let i = -1; i <= 1; i++) {
      g.style({ c: g.pick(['#4a3a2c', '#3a2e24', '#54443a']), m: MAT.bark, j: 0.12, g: [0.6, 1.1] });
      g.at(x + i * 13, y, z, { rz: g.rnd(-0.14, 0.14) }, () => g.box(0, -1, 0, 2.6, g.rnd(15, 21), 2.6, { tx: 0.7 }));
    }
    for (const h of [6, 12]) {
      g.style({ c: '#46382c', m: MAT.bark, j: 0.14 });
      g.tube([[x - 17, y + h + g.rnd(-2, 2), z + 1.8], [x, y + h, z + 1.8], [x + 17, y + h + g.rnd(-3, 2), z + 1.8]], 1.1, 1, 4);
    }
  },
  grave(g, x, y, z) {
    const t = g.r();
    g.style({ c: g.pick(['#5c5a5a', '#4c4a4e', '#666058']), m: MAT.plaster, j: 0.1, g: [0.6, 1.15] });
    g.at(x, y - 1, z, { rz: g.rnd(-0.16, 0.16), ry: g.rnd(-0.3, 0.3) }, () => {
      if (t < 0.4) {
        g.box(0, 0, 0, 10, 12, 3.4, { b: 0.6 });
        g.lathe(0, 12, 0, [[5, 0], [4.4, 2.6], [2.6, 4.4], [0, 5]], 10, { sz: 0.34 });
      } else if (t < 0.75) {
        g.box(0, 0, 0, 3.4, 20, 3, { b: 0.6 });
        g.box(0, 11.5, 0, 12, 3.4, 2.8, { b: 0.6 });
      } else {
        g.box(0, 0, 0, 12, 3, 7, { b: 0.8 });
        g.box(0, 3, 0, 8, 17, 4, { b: 0.8, tx: 0.7 });
      }
    });
  },
  skulls(g, x, y, z) {
    for (let i = 0; i < 6; i++) LEVEL_PROPS.skull(g, x + (i % 4) * 5 - 8 + g.rnd(-1, 1), y + (i > 3 ? 4.4 : 0), z + g.rnd(-2, 3));
  },
  skull(g, x, y, z, k = 1) {
    if (typeof k !== 'number' || k > 6) k = 1;
    g.style({ c: '#c2b593', m: 0, j: 0.12, g: [0.7, 1.1] });
    g.at(x, y, z, { ry: g.rnd(-0.9, 0.9), rz: g.rnd(-0.3, 0.3), s: k }, () => {
      g.rock(0, 3, 0, 2.6, 2.7, 2.8, { n: 8, m: 6 });
      g.box(0, 0, 1.2, 2.8, 1.9, 2.4, { tx: 1.1 });
      g.style({ c: '#120c0a', m: 0, j: 0 });
      for (const s of [-1, 1]) g.box(s * 1.05, 2.3, 2.5, 1.2, 1.3, 0.8);
      g.box(0, 1.6, 2.7, 0.6, 0.8, 0.6);
    });
  },
  bones(g, x, y, z) {
    g.style({ c: '#a89a7a', m: 0, j: 0.14 });
    for (let i = 0; i < 7; i++) {
      const a = g.rnd(-0.6, 0.6) + (i & 1 ? 1.2 : 0),
        l = g.rnd(5, 11),
        px = x + g.rnd(-9, 9),
        pz = z + g.rnd(-5, 5);
      g.tube([[px, y + 0.8, pz], [px + Math.cos(a) * l, y + 0.8 + g.rnd(0, 2), pz + Math.sin(a) * l * 0.6]], 0.75, 0.75, 4);
    }
    LEVEL_PROPS.skull(g, x + g.rnd(-5, 5), y, z + 3);
  },
  coffin(g, x, y, z) {
    const lean = g.r() < 0.5;
    g.at(x, y, z, { rz: lean ? g.rnd(-0.12, 0.12) : 0, rx: lean ? -0.12 : -1.5 }, () => {
      g.style({ c: '#46301f', m: MAT.plank, j: 0.1, g: [0.7, 1.1] });
      const P = [[-4, 0], [4, 0], [7, 21], [4.4, 30], [-4.4, 30], [-7, 21]];
      g.poly(P.map(p => [p[0], p[1], 4]));
      for (let i = 0; i < 6; i++) {
        const a = P[i],
          b = P[(i + 1) % 6];
        g.poly([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 4], [a[0], a[1], 4]], tone('#46301f', 0.7));
      }
      g.style({ c: '#8a7444', m: 0 });
      g.box(0, 12, 4.4, 1.4, 13, 0.8);
      g.box(0, 19.4, 4.4, 6, 1.4, 0.8);
    });
  },
  candles(g, x, y, z) {
    for (let i = 0; i < 7; i++) {
      const h = g.rnd(2.4, 9),
        px = x + g.rnd(-8, 8),
        pz = z + g.rnd(-4, 5);
      g.style({ c: '#d8caa6', m: 0, j: 0.08, g: [0.6, 1.1] });
      g.prism(px, y, pz, 1.4, 1.15, h, 6, { cap: 1 });
      g.style({ c: '#ffb04a', m: 0, e: 1, j: 0 });
      g.prism(px, y + h, pz, 0.7, 0, 2.6, 4);
    }
    g.glow(x, y + 9, z, 58, 0.5, [1, 0.66, 0.32], 0.08);
  },
  pew(g, x, y, z) {
    g.at(x, y, z, { ry: g.rnd(-0.15, 0.15), rz: g.r() < 0.4 ? 0.12 : 0 }, () => {
      g.style({ c: '#3c2a1e', m: MAT.plank, j: 0.1, g: [0.7, 1.1] });
      g.box(0, 5.4, 0, 27, 1.8, 7);
      g.box(0, 6, -3.6, 27, 11, 1.6);
      for (const s of [-1, 1]) g.box(s * 13.4, 0, -0.6, 1.8, 13, 8.6, { b: 0.7 });
    });
  },
  statue(g, x, y, z, d, head) {
    if (head < 70) return LEVEL_PROPS.grave(g, x, y, z);
    const c = g.pick(['#6a665e', '#5a5854']);
    g.style({ c, m: MAT.flat, j: 0.05 });
    g.box(x, y, z, 17, 7, 14, { b: 1.2 });
    g.box(x, y + 7, z, 13, 5, 11, { b: 1 });
    g.style({ c, m: MAT.plaster, j: 0.05, g: [0.75, 1.15] });
    g.lathe(x, y + 12, z, [[6.6, 0], [5.6, 6], [4.6, 15], [5.8, 24], [5.2, 28], [2.4, 31]], 9, { sz: 0.8 });
    g.lathe(x, y + 41, z + 0.4, [[2.6, 0], [3.6, 2.4], [3.8, 5], [2.6, 8], [0, 9.6]], 9);
    g.style({ c: '#0c0a0b', m: 0, j: 0 });
    g.box(x, y + 43, z + 3.2, 3.4, 4, 1.2);
    g.style({ c, m: 0, j: 0.05 });
    for (const s of [-1, 1]) g.tube([[x + s * 5, y + 37, z], [x + s * 6, y + 29, z + 3], [x + s * 1, y + 27, z + 6]], 1.9, 1.4, 6);
    g.box(x, y + 12, z + 6.4, 1.6, 19, 1.2);
    g.box(x, y + 27, z + 6.4, 6, 1.4, 1.4);
  },
  brokencol(g, x, y, z) {
    const c = '#6a6258',
      h = g.rnd(14, 38);
    g.style({ c, m: MAT.plaster, j: 0.08, g: [0.7, 1.1] });
    g.box(x, y, z, 15, 4, 15, { b: 1 });
    g.lathe(x, y + 4, z, [[5.6, 0], [5, 3], [4.8, h * 0.8], [4.1, h]], 9);
    g.rock(x + g.rnd(9, 16), y + 2, z + 4, 6, 4.4, 5, { n: 7 });
  },
  lamppost(g, x, y, z, d, head) {
    const h = Math.min(46, head - 10);
    if (h < 26) return;
    g.style({ c: '#1c1a1e', m: 0, j: 0.05 });
    g.box(x, y, z, 5, 3, 5, { b: 0.6 });
    g.prism(x, y + 3, z, 1.3, 1, h, 6);
    g.tube([[x, y + h, z], [x + 4, y + h + 4, z], [x + 8, y + h + 2, z]], 0.8, 0.8, 4);
    g.box(x + 8, y + h - 7, z, 5, 1, 5);
    g.prism(x + 8, y + h, z, 3.6, 0, 3, 4, { a: 0.78 });
    g.style({ c: '#ffc468', m: 0, e: 0.95, j: 0 });
    g.box(x + 8, y + h - 6, z, 3.4, 5.6, 3.4);
    g.glow(x + 8, y + h - 4, z, 96, 0.62, [1, 0.74, 0.42], 0.03);
  },
  gallows(g, x, y, z) {
    g.style({ c: '#46301f', m: MAT.plank, j: 0.1, g: [0.65, 1.1] });
    g.box(x - 12, y, z, 4.4, 58, 4.4);
    g.box(x + 1, y + 54, z, 34, 4, 4);
    g.tube([[x - 12, y + 42, z], [x, y + 54, z]], 1.6, 1.6, 4);
    g.box(x - 6, y, z, 34, 3, 16);
    g.style({ c: '#9a8a64', m: 0 });
    g.tube([[x + 12, y + 54, z], [x + 12, y + 42, z]], 0.6, 0.6, 4);
    g.lathe(x + 12, y + 35, z, [[2.4, 0], [3, 2], [2.4, 6]], 7, { sz: 0.4 });
  },
  cage(g, x, y, z, d, head) {
    if (head < 80) return;
    const top = y + head - 2,
      cy = y + head * g.rnd(0.48, 0.62);
    g.style({ c: '#38323a', m: 0, j: 0.1 });
    g.chain(x, top, z, top - cy - 22, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.28;
      g.tube([[x + Math.cos(a) * 6.5, cy, z + Math.sin(a) * 6.5], [x + Math.cos(a) * 6.8, cy + 13, z + Math.sin(a) * 6.8], [x, cy + 22, z]], 0.65, 0.65, 4);
    }
    for (const h of [0, 12]) g.lathe(x, cy + h, z, [[7, 0], [7, 1.4]], 8);
    g.style({ c: '#a89a7a', m: 0, j: 0.1 });
    LEVEL_PROPS.skull(g, x, cy + 2, z);
    g.tube([[x - 2, cy + 1, z], [x + 3, cy + 1.4, z + 2]], 0.7, 0.7, 4);
  },
  chandelier(g, x, y, z) {
    const top = -y < 0 ? y : y;
    g.style({ c: '#4a3c2a', m: 0, j: 0.08 });
    g.chain(x, top, z, 26, 0.9);
    g.lathe(x, top - 32, z, [[12, 0], [12.6, 1.8]], 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.28;
      g.style({ c: '#4a3c2a', m: 0 });
      g.tube([[x, top - 24, z], [x + Math.cos(a) * 12, top - 31, z + Math.sin(a) * 12]], 0.5, 0.5, 4);
      g.style({ c: '#e0d2ae', m: 0 });
      g.prism(x + Math.cos(a) * 12, top - 30, z + Math.sin(a) * 12, 1, 1, 3.4, 5);
      g.style({ c: '#ffb04a', m: 0, e: 1 });
      g.prism(x + Math.cos(a) * 12, top - 26.6, z + Math.sin(a) * 12, 0.6, 0, 2.2, 4);
    }
    g.glow(x, top - 30, z, 110, 0.7, [1, 0.7, 0.36], 0.04);
  },
  brazier(g, x, y, z) {
    g.style({ c: '#2a2628', m: MAT.iron, j: 0.08 });
    for (let i = 0; i < 3; i++) {
      const a = i * 2.09 + 0.5;
      g.tube([[x + Math.cos(a) * 6, y, z + Math.sin(a) * 6], [x + Math.cos(a) * 2, y + 9, z + Math.sin(a) * 2], [x + Math.cos(a) * 5, y + 15, z + Math.sin(a) * 5]], 0.9, 0.9, 4);
    }
    g.lathe(x, y + 11, z, [[3.4, 0], [6.8, 3], [7.4, 5]], 9);
    g.style({ c: '#ff8a34', m: MAT.rock, e: 0.95 });
    g.rock(x, y + 15, z, 6, 2.4, 6, { n: 8 });
    g.sheet(x, y + 14, z + 4, 13, 21, MAT.fire);
    g.glow(x, y + 20, z, 112, 0.8, [1, 0.54, 0.22], 0.1);
  },
  nest(g, x, y, z) {
    g.style({ c: '#5a4c3a', m: MAT.bone, k: 1.6, j: 0.08, g: [0.6, 1.1] });
    g.rock(x, y, z, 24, 9, 11, { n: 12, m: 6, half: 1 });
    g.style({ c: '#070405', m: 0, j: 0 });
    g.rock(x, y + 6.4, z + 4, 8, 3, 5, { n: 9 });
    LEVEL_PROPS.bones(g, x - 10, y + 2, z + 8);
    LEVEL_PROPS.skull(g, x + 13, y + 3, z + 7);
  },
  vent(g, x, y, z) {
    g.style({ c: '#2a2224', m: MAT.iron, j: 0.06 });
    g.box(x, y - 1, z, 16, 2.4, 18, { b: 0.6 });
    g.style({ c: '#ff6a20', m: 0, e: 0.6 });
    for (let i = -2; i <= 2; i++) g.box(x + i * 2.8, y + 1.2, z, 1.2, 0.5, 14);
  },
  boulders(g, x, y, z) {
    for (let i = 0; i < 4; i++) {
      g.style({ c: g.pick(['#4c5058', '#3c4048', '#5a5e66']), m: MAT.rock, j: 0.1, g: [0.7, 1.15] });
      const r = g.rnd(4, 11);
      g.rock(x + g.rnd(-14, 14), y + r * 0.4, z + g.rnd(-5, 4), r * 1.2, r, r, { n: 8, m: 5 });
    }
  },
  cairn(g, x, y, z) {
    let h = y;
    for (let i = 0; i < 5; i++) {
      const r = 6.4 - i * 1.1;
      g.style({ c: g.pick(['#6a6e74', '#565a62']), m: MAT.flat, j: 0.14 });
      g.rock(x + g.rnd(-0.8, 0.8), h + r * 0.4, z, r, r * 0.5, r * 0.8, { n: 7 });
      h += r * 0.78;
    }
  },
  shrineflag(g, x, y, z) {
    g.style({ c: '#4a3a2c', m: MAT.bark, j: 0.1 });
    g.box(x, y, z, 2.2, 44, 2.2);
    for (let i = 0; i < 4; i++) {
      g.style({ c: g.pick(['#b89a54', '#c8c4ba', '#8c2a26', '#5a6a74']), m: MAT.damask, k: 3, j: 0.1 });
      g.cloth(x + 1, y + 42 - i * 9, x + 13, y + 41 - i * 9, z, 7.4, { sway: 1.6, n: 4, m: 3 });
    }
  },
  deadtree(g, x, y, z, d, head) {
    if (head < 60) return LEVEL_PROPS.stump(g, x, y, z);
    g.style({ c: '#2a2220', m: MAT.bark, j: 0.1, g: [0.7, 1.1] });
    g.tree(x, y, z, Math.min(head, 110), { depth: 3, spread: 0.7 });
  },
  stump(g, x, y, z) {
    g.style({ c: '#3c3028', m: MAT.bark, j: 0.1, g: [0.6, 1.1] });
    g.lathe(x, y - 1, z, [[8, 0], [5.6, 4], [5, 10]], 9);
    g.style({ c: '#7a6448', m: 0 });
    g.prism(x, y + 8.8, z, 4.8, 4.8, 0.4, 9, { cap: 1 });
  },
  mushrooms(g, x, y, z) {
    for (let i = 0; i < 5; i++) {
      const h = g.rnd(3, 9),
        px = x + g.rnd(-9, 9),
        pz = z + g.rnd(-4, 4);
      g.style({ c: '#8a8a72', m: 0, j: 0.1 });
      g.prism(px, y, pz, 0.9, 0.7, h, 5);
      g.style({ c: '#8aa048', m: 0, j: 0.16, e: 0.22 });
      g.lathe(px, y + h - 0.6, pz, [[h * 0.42, 0], [h * 0.36, 1.1], [0, 2.4]], 7);
    }
  },
  reeds(g, x, y, z) {
    g.tuft(x, y, z, 18, 30, 11, ['#4a6230', '#3a4c28', '#6a7c3a', '#4a3a50'], { sway: 0.8, w: 0.8 });
  },
  boat(g, x, y, z) {
    g.style({ c: '#3a2c20', m: MAT.plank, j: 0.1, g: [0.7, 1.1] });
    g.at(x, y + 1, z, { rz: 0.09, ry: 0.2 }, () => {
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n,
          f = t => [(t - 0.5) * 44, Math.sin(t * Math.PI) * 7, Math.pow(Math.abs(t - 0.5) * 2, 3) * 7];
        const A = f(a),
          B = f(b);
        g.poly([[A[0], 9 + A[2], A[1]], [B[0], 9 + B[2], B[1]], [B[0] * 0.86, 0, B[1] * 0.4], [A[0] * 0.86, 0, A[1] * 0.4]]);
        g.poly([[A[0], 9 + A[2], -A[1]], [B[0], 9 + B[2], -B[1]], [B[0] * 0.86, 0, -B[1] * 0.4], [A[0] * 0.86, 0, -A[1] * 0.4]]);
      }
      g.box(0, 6, 0, 3, 1.4, 12);
    });
  },
  ribs(g, x, y, z) {
    g.style({ c: '#bdb092', m: 0, j: 0.08, g: [0.6, 1.1] });
    for (let i = 0; i < 6; i++) {
      const h = 28 - Math.abs(i - 2.5) * 4,
        px = x + (i - 2.5) * 9;
      for (const s of [-1, 1]) g.tube([[px, y - 2, z + s * 12], [px + 2, y + h * 0.6, z + s * 13], [px + 5, y + h, z + s * 6], [px + 7, y + h + 1, z + s * 1]], 1.7, 0.7, 5);
    }
    g.tube([[x - 26, y + 23, z], [x, y + 30, z], [x + 32, y + 22, z]], 2, 1.6, 5);
  },
  wreck(g, x, y, z) {
    g.style({ c: '#4a3a2c', m: MAT.plank, j: 0.12 });
    g.at(x, y, z, { rz: 0.16 }, () => {
      g.box(0, 7, 0, 30, 2, 13);
      g.box(0, 9, -6, 30, 8, 1.6);
      for (const s of [-1, 1]) LEVEL_PROPS.wheel(g, s * 10, 7, 7.4);
    });
  },
  wheel(g, x, y, z) {
    g.style({ c: '#4a3626', m: MAT.plank, j: 0.08 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.28,
        b = ((i + 1) / 10) * 6.28;
      g.tube([[x + Math.cos(a) * 7, y + Math.sin(a) * 7, z], [x + Math.cos(b) * 7, y + Math.sin(b) * 7, z]], 1, 1, 4);
      if (i % 2 === 0) g.tube([[x, y, z], [x + Math.cos(a) * 7, y + Math.sin(a) * 7, z]], 0.7, 0.6, 4);
    }
  },
  stall(g, x, y, z) {
    g.style({ c: WOODS[1], m: MAT.plank, j: 0.1 });
    g.box(x, y, z, 32, 10, 9, { b: 0.7 });
    for (const s of [-1, 1]) g.box(x + s * 15, y, z - 3, 2, 32, 2);
    for (let i = 0; i < 6; i++) {
      g.style({ c: i & 1 ? '#8c2c28' : '#c8bc9c', m: MAT.damask, k: 3, j: 0.05 });
      g.poly([[x - 18 + i * 6, y + 27, z + 9], [x - 12 + i * 6, y + 27, z + 9], [x - 12 + i * 6, y + 34, z - 5], [x - 18 + i * 6, y + 34, z - 5]]);
      g.poly([[x - 18 + i * 6, y + 23.4, z + 9], [x - 15 + i * 6, y + 22.2, z + 9], [x - 12 + i * 6, y + 23.4, z + 9], [x - 12 + i * 6, y + 27, z + 9], [x - 18 + i * 6, y + 27, z + 9]]);
    }
    for (let i = 0; i < 6; i++) {
      g.style({ c: g.pick(['#8a3a24', '#a88a3c', '#5c6a34', '#b0a080']), m: 0, j: 0.2 });
      g.rock(x - 12 + i * 4.8, y + 11.6, z + 1, 2.4, 2, 2.2, { n: 7 });
    }
  },
  washing(g, x, y, z, d, head) {
    if (head < 60) return;
    const h = Math.min(head - 14, 74);
    g.style({ c: '#3a3028', m: 0 });
    g.rope(x - 34, y + h, x + 34, y + h + 5, z, 6, 0.4);
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.7) / 6.6,
        px = x - 34 + 68 * u,
        py = y + h + 5 * u - 24 * u * (1 - u);
      g.style({ c: g.pick(['#a8a294', '#c4b898', '#6e6a40', '#7a4a3a', '#5c646a']), m: MAT.damask, k: 3, j: 0.1 });
      g.cloth(px - 4, py, px + 4, py, z, g.rnd(10, 17), { sway: 1.1, n: 4, m: 3, folds: 2 });
    }
  },
  sign(g, x, y, z, d, head) {
    if (head < 50) return;
    g.style({ c: '#2e2620', m: MAT.plank, j: 0.05 });
    g.box(x, y, z, 3, 44, 3);
    g.box(x + 9, y + 40, z, 20, 2, 2);
    g.style({ c: g.pick(['#7a5a34', '#5a6a70', '#7a3228']), m: MAT.plank, j: 0.08 });
    g.box(x + 11, y + 26, z, 13, 10, 1.6, { b: 0.6 });
    g.style({ c: '#d8b45a', m: 0 });
    g.prism(x + 11, y + 28.4, z + 1, 2.8, 2.8, 5, 5);
  },
  table(g, x, y, z) {
    g.style({ c: '#3a1a18', m: MAT.damask, k: 1.4, j: 0.05, g: [0.6, 1.1] });
    g.box(x, y, z, 38, 13, 13, { tx: 0.97 });
    g.style({ c: '#d2c49c', m: 0 });
    g.box(x, y + 13, z, 36, 1, 12);
    for (let i = 0; i < 5; i++) {
      g.style({ c: g.pick(['#c4a04c', '#a88238', '#8c2a26', '#dcd0ae']), m: 0, j: 0.12 });
      g.lathe(x - 14 + i * 7, y + 14, z + g.rnd(-3, 3), i & 1 ? [[2.4, 0], [3, 1], [0.6, 1.4]] : [[1.4, 0], [0.5, 1.4], [0.5, 3], [1.7, 4], [1.7, 6.4]], 8);
    }
    LEVEL_PROPS.candelabra(g, x + 4, y + 14, z - 3, 0.6);
  },
  candelabra(g, x, y, z, k = 1) {
    if (k > 4) k = 1;
    g.style({ c: '#a88238', m: 0, j: 0.06, g: [0.7, 1.2] });
    const h = 32 * k;
    g.lathe(x, y, z, [[4.6 * k, 0], [4 * k, 1.4 * k], [0.9 * k, 3 * k], [0.8 * k, h]], 7);
    for (const s of [-1, -0.5, 0, 0.5, 1]) {
      g.style({ c: '#a88238', m: 0 });
      if (s) g.tube([[x, y + h * 0.7, z], [x + s * 8 * k, y + h * 0.74, z], [x + s * 9 * k, y + h * 0.94, z]], 0.7 * k, 0.6 * k, 4);
      const px = x + s * 9 * k,
        py = y + h * (s ? 0.94 : 1);
      g.style({ c: '#e8dcb8', m: 0 });
      g.prism(px, py, z, 1 * k, 1 * k, 5 * k, 5);
      g.style({ c: '#ffbe5a', m: 0, e: 1 });
      g.prism(px, py + 5 * k, z, 0.8 * k, 0, 3 * k, 4);
    }
    g.glow(x, y + h, z, 78, 0.56, [1, 0.7, 0.36], 0.06);
  },
  armour(g, x, y, z) {
    const m = '#74767c';
    g.style({ c: '#2a1e18', m: MAT.plank });
    g.box(x, y, z, 12, 4, 10, { b: 0.8 });
    g.style({ c: m, m: 0, j: 0.06, g: [0.6, 1.25] });
    for (const s of [-1, 1]) g.lathe(x + s * 2.6, y + 4, z, [[1.8, 0], [1.5, 5], [2, 9], [2.4, 14]], 7);
    g.lathe(x, y + 17, z, [[3.6, 0], [3.2, 3], [4.8, 10], [4.4, 14], [1.6, 16]], 9, { sz: 0.75 });
    for (const s of [-1, 1]) {
      g.rock(x + s * 5.6, y + 30, z, 2.6, 2.4, 2.8, { n: 8 });
      g.tube([[x + s * 6, y + 29, z], [x + s * 6.6, y + 22, z + 1], [x + s * 2, y + 18, z + 4]], 1.4, 1.2, 6);
    }
    g.lathe(x, y + 33.4, z, [[2.4, 0], [2.9, 3], [2.4, 6], [0, 7.4]], 9);
    g.style({ c: '#0a0808', m: 0 });
    g.box(x, y + 36.4, z + 2.7, 3.6, 0.9, 0.8);
    g.style({ c: '#8a8c92', m: 0 });
    g.box(x, y + 4, z + 5, 1.6, 17, 1);
    g.box(x, y + 20, z + 5, 6, 1.4, 1.4);
  },
  crucible(g, x, y, z) {
    g.style({ c: '#3a2c2a', m: MAT.iron, j: 0.08, g: [0.6, 1.1] });
    g.lathe(x, y, z, [[7, 0], [9, 5], [9.6, 14], [10.6, 16]], 10);
    g.style({ c: '#ff8a2a', m: MAT.rock, e: 1 });
    g.prism(x, y + 14.6, z, 9.2, 9.2, 0.4, 10, { cap: 1 });
    g.glow(x, y + 18, z, 90, 0.7, [1, 0.45, 0.16], 0.05);
  },
  hook(g, x, y, z, d, head) {
    if (head < 70) return;
    g.style({ c: '#3c363c', m: 0, j: 0.1 });
    const L_ = head * g.rnd(0.3, 0.52);
    g.chain(x, y + head, z, L_, 1);
    const yy = y + head - L_;
    g.tube([[x, yy, z], [x, yy - 7, z], [x + 4, yy - 10, z], [x + 6, yy - 6, z]], 1, 0.4, 5);
  },
  pots(g, x, y, z) {
    for (let i = 0; i < 3; i++) {
      const k = g.rnd(0.7, 1.2);
      g.style({ c: g.pick(['#7a4a34', '#5c4a40', '#8a6a48']), m: MAT.plaster, j: 0.12, g: [0.6, 1.15] });
      g.lathe(x + i * 9 - 9, y, z + g.rnd(-3, 3), [[2.4 * k, 0], [4.6 * k, 4 * k], [4 * k, 8 * k], [2 * k, 10 * k], [2.8 * k, 11.4 * k]], 9);
    }
  },
  ladder(g, x, y, z, d, head) {
    const h = Math.min(head, 66);
    g.style({ c: '#54402c', m: MAT.plank, j: 0.08 });
    for (const s of [-1, 1]) g.tube([[x + s * 5, y, z + 6], [x + s * 5, y + h, z - 4]], 1.1, 1.1, 4);
    for (let i = 1; i < h / 7; i++) g.tube([[x - 5, y + i * 7, z + 6 - (i * 70) / h], [x + 5, y + i * 7, z + 6 - (i * 70) / h]], 0.8, 0.8, 4);
  },
  rackspears(g, x, y, z) {
    g.style({ c: WOODS[1], m: MAT.plank, j: 0.08 });
    g.box(x, y, z, 24, 3, 6);
    g.box(x, y + 16, z - 1, 24, 2.4, 3);
    for (const s of [-1, 1]) g.box(x + s * 11, y, z - 1, 2.4, 19, 3);
    for (let i = 0; i < 5; i++) {
      g.style({ c: '#6e5238', m: 0, j: 0.1 });
      g.tube([[x - 9 + i * 4.5, y + 2, z + 2], [x - 9 + i * 4.5 + g.rnd(-1, 1), y + 42, z - 3]], 0.6, 0.6, 4);
      g.style({ c: '#a8acb0', m: 0, j: 0.1 });
      g.prism(x - 9 + i * 4.5, y + 41, z - 3, 1.3, 0, 7, 4);
    }
  },
};
const WALL_DECOR = {
  banner(g, cx, f, z, bw, h, Wl) {
    g.style({ c: '#2a1e14', m: MAT.plank });
    g.box(cx, f + 112, z + 3, 30, 2.4, 2.4);
    g.style({ c: g.pick(Wl.banner || ['#6a1a1c', '#54161a']), m: MAT.damask, k: 1.3, j: 0.06 });
    g.cloth(cx - 12, f + 111, cx + 12, f + 111, z + 4, g.rnd(56, 78), { cut: 'v', sway: 0.5, n: 7 });
  },
  rags(g, cx, f, z, bw, h, Wl) {
    for (let i = 0; i < 3; i++) {
      g.style({ c: g.pick(Wl.banner || ['#4a2a28', '#3c3a34']), m: MAT.damask, k: 2, j: 0.1 });
      g.cloth(cx - 20 + i * 14, f + 96 + g.rnd(-8, 12), cx - 8 + i * 14, f + 96 + g.rnd(-8, 12), z + 3, g.rnd(24, 50), { cut: 'rag', sway: 0.6 });
    }
  },
  shields(g, cx, f, z) {
    g.style({ c: '#5a4632', m: MAT.plank });
    for (const s of [-1, 1]) g.tube([[cx - s * 14, f + 62, z + 3], [cx + s * 14, f + 96, z + 3]], 0.9, 0.9, 4);
    g.style({ c: '#6a2222', m: MAT.plaster, j: 0.05 });
    g.lathe(cx, f + 79, z + 1, [[11, 0], [10, 2.4], [4, 4], [0, 4.4]], 12);
  },
  portrait(g, cx, f, z) {
    g.style({ c: '#a07c34', m: MAT.flat, j: 0.05, g: [0.8, 1.2] });
    g.box(cx, f + 58, z + 2, 36, 48, 4, { b: 1.6 });
    g.style({ c: '#1c1214', m: MAT.plaster });
    g.box(cx, f + 63, z + 4, 27, 38, 1);
    g.style({ c: '#c8b896', m: 0, g: [0.6, 1.1] });
    g.lathe(cx, f + 80, z + 4.6, [[3, 0], [5, 4], [5.4, 9], [4, 13], [0, 15]], 9, { sz: 0.2 });
    g.style({ c: '#4a1a1c', m: MAT.damask, k: 2 });
    g.lathe(cx, f + 63.4, z + 4.4, [[11, 0], [10, 8], [5, 15], [2.4, 17]], 9, { sz: 0.14 });
    g.style({ c: '#0c0808', m: 0 });
    for (const s of [-1, 1]) g.box(cx + s * 2, f + 86.6, z + 5.8, 1.5, 1.4, 0.6);
  },
  niche(g, cx, f, z, bw, h, Wl) {
    g.style({ c: Wl.trim || Wl.col[0], m: MAT.flat, j: 0.05 });
    g.arch(cx, f + 30, z + 2, 24, 30, 4, 5, { p: Wl.pointed, n: 8 });
    g.box(cx, f + 26, z + 3, 34, 4, 8, { b: 1 });
    g.style({ c: tone(Wl.col[0], 0.34), m: Wl.mat });
    g.box(cx, f + 30, z + 0.6, 24, 32, 0.4);
    LEVEL_PROPS.skull(g, cx - 6, f + 30, z + 4, 1.3);
    LEVEL_PROPS.skull(g, cx + 5, f + 30, z + 4, 1.3);
    LEVEL_PROPS.candles(g, cx, f + 30, z + 4);
  },
  ossuary(g, cx, f, z, bw) {
    for (let r = 0; r < 3; r++) {
      g.style({ c: '#3c332a', m: MAT.plank, j: 0.06 });
      g.box(cx, f + 14 + r * 30, z + 5, bw - 14, 3, 11, { b: 0.7 });
      for (let i = 0; i < 6; i++) if (g.r() < 0.78) LEVEL_PROPS.skull(g, cx - bw * 0.36 + i * bw * 0.145, f + 17 + r * 30, z + 6, 1.35);
    }
  },
  chains(g, cx, f, z, bw, h) {
    g.style({ c: '#36303a', m: 0, j: 0.12 });
    for (let i = 0; i < 3; i++) g.chain(cx - 18 + i * 17 + g.rnd(-3, 3), f + h - 6, z + 4, g.rnd(50, 130), 1.1);
  },
  furnace(g, cx, f, z) {
    g.style({ c: '#2c2020', m: MAT.brick, j: 0.05 });
    g.box(cx, f - 12, z + 5, 52, 74, 12, { b: 2, tx: 0.88 });
    g.style({ c: '#3a2c2a', m: MAT.flat, j: 0.08 });
    g.arch(cx, f - 6, z + 11.6, 26, 22, 5, 3, { n: 8 });
    g.style({ c: '#ff7a22', m: MAT.rock, e: 1 });
    g.box(cx, f - 8, z + 11.4, 26, 30, 0.6);
    g.style({ c: '#ffc25a', m: MAT.rock, e: 1 });
    g.rock(cx, f - 3, z + 11.4, 10, 6, 1.4, { n: 9 });
    g.style({ c: '#120c0c', m: 0 });
    for (const o of [-8, 0, 8]) g.box(cx + o, f - 8, z + 13.2, 1.7, 36, 1.4);
    g.glow(cx, f + 6, z + 14, 130, 0.8, [1, 0.42, 0.14], 0.08);
  },
  pipes(g, cx, f, z, bw, h) {
    for (let i = 0; i < 3; i++) {
      g.style({ c: g.pick(['#4a3630', '#3a3234', '#5a4436']), m: MAT.iron, j: 0.08 });
      g.lathe(cx - 18 + i * 17, f - 12, z + 5, [[4, 0], [4, h * 0.5], [5, h * 0.5], [5, h * 0.5 + 4], [4, h * 0.5 + 4], [4, h]], 8);
    }
  },
  shelf(g, cx, f, z, bw) {
    g.style({ c: '#33241a', m: MAT.plank, j: 0.06 });
    g.box(cx, f - 12, z + 5, bw - 16, 100, 2);
    for (let r = 0; r < 4; r++) {
      g.style({ c: '#46321f', m: MAT.plank, j: 0.06 });
      g.box(cx, f + 6 + r * 21, z + 8, bw - 16, 2.4, 9);
      for (let x = -bw / 2 + 12; x < bw / 2 - 12; ) {
        const w = g.rnd(1.8, 3.6),
          hh = g.rnd(10, 16);
        g.style({ c: g.pick(['#6a2a24', '#3c4a42', '#6a5632', '#2c3440', '#7a6a4a']), m: 0, j: 0.16 });
        g.box(cx + x, f + 8.4 + r * 21, z + 8, w, hh, 6);
        x += w + (g.r() < 0.12 ? 5 : 0.3);
      }
    }
  },
  door(g, cx, f, z, bw, h, Wl) {
    g.style({ c: '#3c2a1c', m: MAT.plank, j: 0.05 });
    g.box(cx, f - 14, z + 1, 28, 62, 3);
    g.style({ c: Wl.trim || Wl.col[0], m: MAT.flat, j: 0.08 });
    g.arch(cx, f - 14, z + 2.4, 28, 52, 5, 5, { n: 8, p: Wl.pointed });
    g.style({ c: '#1e1a1a', m: MAT.iron });
    for (const o of [8, 40]) g.box(cx, f - 14 + o, z + 3.4, 28, 3, 1.4);
  },
  shutter(g, cx, f, z, bw, h, Wl) {
    /* a lit window in a house front */
    for (let r = 0; r < 2; r++) {
      const y = f + 30 + r * 62;
      const on = g.r() < (Wl.lit == null ? 0.55 : Wl.lit);
      g.style({ c: on ? '#ffbe62' : '#14100f', m: 0, e: on ? 0.72 : 0, j: 0.08 });
      g.box(cx, y, z + 0.8, 17, 22, 0.6);
      g.style({ c: Wl.beam || '#3a2a1e', m: MAT.plank, j: 0.06 });
      for (const s of [-1, 0, 1]) g.box(cx + s * 9, y - 1, z + 2, s ? 2.4 : 1.4, 25, 2.6);
      for (const o of [-2, 11, 23]) g.box(cx, y + o, z + 2, 21, o === 11 ? 1.4 : 2.6, 3);
      if (g.r() < 0.6)
        for (const s of [-1, 1]) {
          g.style({ c: g.pick(Wl.shut || ['#4a5a5a', '#6a3a2c', '#5a5236']), m: MAT.plank, j: 0.08 });
          g.box(cx + s * 15, y - 1, z + 2, 8.6, 24, 1.6);
        }
    }
  },
  halfbeam(g, cx, f, z, bw, h, Wl) {
    g.style({ c: Wl.beam || '#3a2a1e', m: MAT.plank, j: 0.06 });
    g.box(cx, f + 58, z + 1.6, bw, 5, 3.4);
    g.tube([[cx - bw * 0.42, f - 4, z + 2], [cx + bw * 0.42, f + 56, z + 2]], 2, 2, 4);
    g.tube([[cx - bw * 0.42, f + 64, z + 2], [cx + bw * 0.42, f + 124, z + 2]], 2, 2, 4);
  },
};
