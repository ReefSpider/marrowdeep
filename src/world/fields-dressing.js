'use strict';
/* ===== what stands in the Quiet Fields =====
   3D things for the hand-built first level (world/quiet-fields.js), and the burning barn that ends any map of the region.
   Lv.movers = [{ g: Geo, x, y, z, turn(t, mesh) }]: meshes of their own that move; everything else is part of the ground. */
const MILL = { r: 46, h: 176, z: -92, hub: 168, sail: 112 };
const WOOD_D = '#3a2a1e',
  WOOD_M = '#5a4230';

/* ---------- moving parts ---------- */
after('looksLevel', 'world/fields-dressing', function (_, Lv) {
  for (const m of Lv.movers || []) Render.world.add((m.mesh = m.g.mesh()));
});
before('render', 'world/fields-dressing', function () {
  for (const m of (L && L.movers) || []) {
    if (!m.mesh || Math.abs(m.x - camR.x - W / 2) > W) continue;
    m.mesh.position.set(m.x, m.y, m.z);
    m.turn(time, m.mesh);
    m.mesh.updateMatrix();
  }
});

/* ---------- the mill ---------- */
function dressMill(Lv, g, x, y) {
  const { r, h, z } = MILL;
  /* stone foot, boarded tower, a cap that turns to the wind */
  g.style({ c: '#5b524c', m: MAT.brick, k: 0.7, j: 0.06, g: [0.6, 1.1] });
  g.lathe(x, y - 30, z, [[r + 7, 0], [r + 5, 30], [r + 2, 66]], 10);
  g.style({ c: '#6a4e38', m: MAT.plank, k: 0.8, j: 0.1, g: [0.7, 1.05] });
  g.lathe(x, y + 36, z, [[r + 1, 0], [r - 6, 60], [r - 13, h - 44]], 10);
  g.style({ c: WOOD_D, m: MAT.plank, j: 0.08 });
  for (const [yy, k] of [[34, 5], [96, -1], [h - 12, -10]]) g.lathe(x, y + yy, z, [[r + k, 0], [r + k + 3, 1.5], [r + k + 3, 5], [r + k, 6.5]], 10);
  g.style({ c: '#33262a', m: MAT.shingle, k: 0.7, j: 0.08 });
  g.lathe(x, y + h - 8, z, [[r - 5, 0], [r - 8, 12], [r - 20, 34], [5, 50], [0, 56]], 10);
  /* a door, somebody's lamp in the windows */
  const f = z + r + 3;
  g.style({ c: '#1a1210', m: 0 });
  g.box(x - 8, y, f + 1, 24, 40, 4);
  g.style({ c: WOOD_M, m: MAT.plank, j: 0.1 });
  g.at(x - 20, y, f + 4, { ry: -0.9 }, () => g.box(9, 0, 0, 20, 38, 2));
  g.style({ c: WOOD_D, m: MAT.plank });
  for (const q of [-13, 13]) g.box(x - 8 + q, y, f + 4, 4, 42, 4);
  g.box(x - 8, y + 40, f + 4, 34, 5, 5);
  for (const [dx, yy, w] of [[14, 62, 11], [-14, 104, 10], [10, 128, 9]]) {
    g.style({ c: WOOD_D, m: 0 });
    g.box(x + dx, y + yy - 2, f - 7, w + 5, w * 1.5 + 5, 5);
    g.style({ c: '#d98a3a', m: 0, e: 0.42 });
    g.box(x + dx, y + yy, f - 4, w, w * 1.5, 3);
    g.style({ c: WOOD_D, m: 0 });
    g.box(x + dx, y + yy, f - 2, 1.4, w * 1.5, 1);
    g.box(x + dx, y + yy + w * 0.7, f - 2, w, 1.4, 1);
    g.glow(x + dx, y + yy + 6, -20, 46, 0.55, [1, 0.6, 0.26], 0.2);
  }
  /* sacks, a stone nobody will turn again */
  LEVEL_PROPS.sacks(g, x + 36, y, -44);
  LEVEL_PROPS.barrel(g, x - 44, y, -40);
  LEVEL_PROPS.barrel(g, x - 58, y, -46);
  g.style({ c: '#7a736a', m: MAT.flat, j: 0.06 });
  g.at(x + 66, y + 14, -46, { rx: 1.35, rz: 0.2 }, () => g.prism(0, 0, 0, 17, 17, 7, 12, { cap: 1 }));
  /* the sails: one is still whole */
  const s = new Geo(77);
  s.style({ c: '#4a3526', m: 0, j: 0.06 });
  s.prism(0, 0, -3, 6, 6, 1, 8);
  s.box(0, -5, 0, 10, 10, 14);
  for (let i = 0; i < 4; i++)
    s.at(0, 0, 0, { rz: (i * Math.PI) / 2 + 0.3 }, () => {
      const n = MILL.sail;
      s.style({ c: '#4a3526', m: 0, j: 0.08 });
      s.box(0, 4, 2, 4, n, 4);
      for (let k = 0; k < 8; k++) if (!(i === 1 && k > 5)) s.box(9, 22 + k * 11.4, 2, 22, 1.5, 1.5);
      s.box(20, 20, 2, 1.6, i === 1 ? 62 : 86, 1.6);
      s.style({ c: ['#a08a68', '#7a6a54', '#8f7a5c', '#6a5a48'][i], m: 0, j: 0.12 });
      const to = [8, 3, 6, 2][i];
      for (let k = 0; k < to; k++) {
        const y0 = 21 + k * 11.4,
          tear = s.r() < 0.35 ? s.rnd(4, 12) : 20;
        s.poly([[1, y0, 0.6], [1 + tear, y0 + s.rnd(-1, 2), 0.6], [1 + tear * s.rnd(0.8, 1), y0 + 11, 0.6], [1, y0 + 11.6, 0.6]]);
      }
    });
  (Lv.movers = Lv.movers || []).push({ g: s, x, y: y + MILL.hub, z: z + r - 2, turn: (t, m) => (m.rotation.z = -t * 0.32) });
}

/* ---------- the camp ---------- */
function tent(g, x, y, z, w, h, col, open) {
  g.style({ c: col, m: MAT.damask, k: 1.4, j: 0.05, g: [0.6, 1.1] });
  const d = 34;
  for (const s of [-1, 1]) {
    g.poly(s < 0 ? [[x - w / 2, y, z + d / 2], [x, y + h, z + d / 2], [x, y + h, z - d / 2], [x - w / 2, y, z - d / 2]] : [[x, y + h, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x, y + h, z - d / 2]]);
  }
  g.poly([[x - w / 2, y, z + d / 2], [x - 2, y, z + d / 2 + 1], [x, y + h, z + d / 2]]);
  g.poly([[x + (open ? 9 : 2), y, z + d / 2 + (open ? 7 : 1)], [x + w / 2, y, z + d / 2], [x, y + h, z + d / 2]]);
  g.style({ c: '#0c0708', m: 0 });
  g.poly([[x - 4, y, z + d / 2 - 1], [x + 10, y, z + d / 2 - 1], [x, y + h * 0.9, z + d / 2 - 1]]);
  g.style({ c: WOOD_D, m: MAT.bark });
  g.tube([[x, y - 2, z + d / 2 + 1], [x, y + h + 9, z + d / 2 + 1]], 1.3, 1, 5);
  g.style({ c: '#a18a5c', m: 0 });
  for (const s of [-1, 1]) g.tube([[x, y + h + 2, z + d / 2 + 1], [x + s * (w / 2 + 12), y, z + d / 2 + 8]], 0.4, 0.4, 3);
}
function dressCamp(g, x, y) {
  tent(g, x + 20, y, -40, 62, 46, '#7a3a30', 1);
  tent(g, x + 262, y, -44, 70, 52, '#5e4a38', 0);
  tent(g, x + 372, y, -40, 78, 60, '#7a3a30', 1);
  LEVEL_PROPS.rackspears(g, x + 318, y, -36);
  LEVEL_PROPS.crate(g, x + 96, y, -34);
  LEVEL_PROPS.sacks(g, x + 116, y, -40);
  LEVEL_PROPS.table(g, x + 176, y, -36);
  /* the fire everyone is sitting at */
  g.style({ c: '#4a4442', m: MAT.flat, j: 0.12 });
  for (let i = 0; i < 9; i++) g.rock(x + 222 + Math.cos(i * 0.7) * 13, y + 1, -26 + Math.sin(i * 0.7) * 8, 3.4, 2.6, 3, { n: 6, m: 4 });
  g.style({ c: '#2a1a12', m: MAT.bark });
  for (const a of [-0.6, 0.1, 0.7]) g.tube([[x + 222 - Math.cos(a) * 11, y + 2, -26 + Math.sin(a) * 6], [x + 222 + Math.cos(a) * 11, y + 5, -26 - Math.sin(a) * 6]], 1.8, 1.4, 5);
  KIT3.fire(g, x + 222, y + 2, -25, 17, 30, { smoke: 0 });
  g.glow(x + 222, y + 16, -10, 170, 1.05, [1, 0.56, 0.22], 0.3);
}
/* your face on a post, by a man who has never seen it */
function notice(g, x, y, z) {
  g.style({ c: WOOD_D, m: MAT.bark, j: 0.1, g: [0.6, 1.1] });
  g.at(x, y, z, { rz: g.rnd(-0.06, 0.06) }, () => {
    g.box(0, -2, 0, 4, 42, 4);
    g.box(0, 34, 0, 22, 3, 3);
    g.style({ c: '#d8c9a2', m: 0, j: 0.03 });
    g.poly([[-9, 14, 3], [9, 13, 3.4], [9.6, 35, 3], [-9.4, 36, 3]]);
    g.style({ c: '#4a2a22', m: 0 });
    g.poly([[-4.4, 20, 3.6], [4.4, 20, 3.6], [4.8, 28, 3.6], [0, 31, 3.6], [-4.8, 28, 3.6]]);
    g.style({ c: '#d8c9a2', m: 0 });
    for (const s of [-2, 2]) g.box(s, 25, 3.8, 1.5, 1.2, 0.3);
    g.box(0, 22, 3.8, 3.4, 0.8, 0.3);
    g.style({ c: '#8a1a16', m: 0 });
    g.box(0, 32.4, 3.6, 13, 1.7, 0.3);
    for (const q of [16.6, 18.2]) g.box(0, q, 3.6, 12, 0.7, 0.3);
  });
}
/* the last people on this road who did not pay */
function gibbet(g, x, y, z) {
  g.style({ c: WOOD_D, m: MAT.bark, j: 0.1, g: [0.6, 1.1] });
  for (const q of [-46, 46]) g.box(x + q, y - 3, z, 6, 98, 6);
  g.box(x, y + 90, z, 112, 6, 7);
  for (const s of [-1, 1]) g.tube([[x + s * 46, y + 70, z], [x + s * 28, y + 91, z]], 2, 2, 4);
  for (const [q, l, c] of [[-24, 24, '#4c3f36'], [4, 32, '#3c3430'], [28, 20, '#5a4438']]) {
    g.style({ c: '#a18a5c', m: 0 });
    g.tube([[x + q, y + 90, z], [x + q, y + 90 - l, z]], 0.6, 0.6, 4);
    const t = y + 90 - l;
    g.style({ c: '#8f8068', m: 0, w: 0.25 });
    g.rock(x + q + 1.6, t - 2, z, 3.6, 4.4, 3.4, { n: 7, m: 5 });
    g.style({ c, m: MAT.damask, k: 2 });
    g.cloth(x + q - 6, t - 6, x + q + 6, t - 6, z, 27, { cut: 'rag', sway: 0.5, n: 6 });
  }
}

/* ---------- the burning barn: the last room of any map of the region ---------- */
function dressBarn(Lv, at, ox, oy) {
  const x0 = ox * T,
    x1 = (ox + RW) * T,
    y = -(oy + 14) * T,
    z = -58,
    mid = (x0 + x1) / 2,
    G = x => at((x / T) | 0),
    H1 = 132,
    H2 = 214,
    roofY = x => y + H1 + (H2 - H1) * (1 - Math.abs(x - mid) / (mid - x0));
  /* the back wall, board by board, with the fire showing through */
  for (let x = x0 + 5; x < x1 - 4; x += 10.4) {
    const g = G(x),
      n = hsh(x * 3, oy),
      top = roofY(x) - 6;
    if (n > 0.86) continue;
    const h = n > 0.66 ? (top - y) * (0.35 + n * 0.5) : top - y;
    g.style({ c: g.pick(['#3a2a20', '#33241c', '#44311f', '#2c201a']), m: MAT.plank, k: 0.9, j: 0.1, g: [0.75, 1.05] });
    g.box(x, y - 6, z, 9.7, h + 6, 2.4, { tx: n > 0.66 ? 0.5 : 1 });
  }
  /* the frame: posts, ties, braces, rafters */
  const beam = (g, a, b, r) => {
    g.style({ c: '#2a1d16', m: MAT.plank, j: 0.08, k: 0.8 });
    g.tube([a, b], r, r, 4);
  };
  for (let i = 0; i <= 4; i++) {
    const x = x0 + 14 + (i * (x1 - x0 - 28)) / 4,
      g = G(x);
    g.style({ c: '#33241a', m: MAT.plank, j: 0.08, g: [0.7, 1.05] });
    g.box(x, y - 4, z + 8, 11, roofY(x) - y - 8, 11, { b: 1.2 });
    if (i < 4) {
      const x2 = x + (x1 - x0 - 28) / 4;
      beam(g, [x, y + H1 - 6, z + 8], [x2, y + H1 - 6, z + 8], 5);
      beam(g, [x, y + H1 - 46, z + 8], [x + 32, y + H1 - 8, z + 8], 3.4);
      beam(g, [x2, y + H1 - 46, z + 8], [x2 - 32, y + H1 - 8, z + 8], 3.4);
      if (i !== 2) beam(g, [x, roofY(x) - 4, z + 8], [x2, roofY(x2) - 4, z + 8], 5);
      else beam(g, [x, roofY(x) - 4, z + 8], [x + 46, roofY(x) + 8, z + 8], 5); /* that one has come down */
    }
  }
  const c = G(mid);
  c.style({ c: '#2a1d16', m: MAT.plank, j: 0.08 });
  c.at(mid + 60, y, z + 22, { rz: -0.66 }, () => c.box(0, 0, 0, 8, 150, 8));
  /* the doors stand at both ends, big enough for a wagon */
  for (const [x, s] of [[x0 - 4, 1], [x1 + 4, -1]]) {
    const g = G(clamp(x, 0, Lv.w * T - 1));
    g.style({ c: '#33241a', m: MAT.plank, j: 0.08 });
    g.box(x, y - 4, -52, 10, 112, 10);
    g.box(x + s * 8, y + 104, -30, 9, 9, 62);
  }
  /* hay, tools, a cart that will not be leaving */
  for (const [q, f] of [[52, 1], [150, 0], [262, 0], [352, 1]]) {
    const g = G(x0 + q);
    LEVEL_PROPS.hay(g, x0 + q, y, -44);
    LEVEL_PROPS.hay(g, x0 + q + 20, y, -50);
    if (f) KIT3.fire(g, x0 + q + 6, y + 12, -40, 24, 38, { smoke: 0 });
  }
  LEVEL_PROPS.wheel(c, mid - 10, y, -40);
  LEVEL_PROPS.ladder(c, mid + 118, y, -46, 60, 200);
  /* and all of it is on fire */
  for (const [q, h, w, hh] of [[30, 96, 34, 60], [96, 128, 30, 54], [178, 176, 40, 70], [236, 168, 44, 74], [318, 124, 32, 58], [388, 92, 34, 60], [206, 2, 34, 50]]) {
    const g = G(x0 + q);
    KIT3.fire(g, x0 + q, y + h, z - 4, w, hh, { smoke: 0 });
    g.glow(x0 + q, y + h * 0.7 + 10, -20, 150, 0.7, [1, 0.45, 0.16], 0.4);
  }
  c.sheet(mid + 40, y + H2 - 30, z - 20, 330, 420, MAT.smoke, { c: '#2a1a1a', e: 1, q: 1.4 });
}

/* ---------- all together ---------- */
{
  const grow = LOOK3.meadow.extra;
  LOOK3.meadow.extra = (Lv, at, d) => {
    grow(Lv, at, d);
    const Y = x => -qfGround(x) * T,
      A = (x, fn, ...a) => fn(at(x), x * T, Y(x), ...a);
    if (!Lv.fieldsMap) {
      const r = Lv.rooms && Lv.rooms[Lv.rooms.length - 1];
      if (r && Lv.def.kind !== 'boss') dressBarn(Lv, at, r.x * RW, r.y * RH);
      return;
    }
    A(20, gibbet, -34);
    for (const x of [33, 45, 90, 137, 183]) A(x, notice, -20);
    for (const x of [12, 36, 56, 59, 62, 71, 74, 80]) A(x, LEVEL_PROPS.fence, -54);
    for (const x of [40, 86, 139, 178, 218]) A(x, LEVEL_PROPS.hay, -44);
    for (const x of [38, 84, 92, 138, 141, 176, 217]) A(x, LEVEL_PROPS.sheaf, -30);
    A(10, LEVEL_PROPS.wreck, -30);
    const top = at(107);
    top.style({ c: '#2a2220', m: MAT.bark, j: 0.1, g: [0.7, 1.1] });
    top.tree(107 * T, Y(107) - 2, -46, 170, { depth: 5, spread: 0.72, lean: 0.1 });
    dressMill(Lv, at(QF.mill), QF.mill * T, -30 * T);
    dressCamp(at(QF.camp + 8), QF.camp * T, -28 * T);
    dressBarn(Lv, at, QF.barn, 16);
  };
}
