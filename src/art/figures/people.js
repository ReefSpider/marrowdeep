'use strict';
/* ===== The named and the nameless who don't fight you: Cassian on the walls, Ilse by the fire, the Tengu,
   the merchant, the Watcher, and the oni you can call ===== */
Object.assign(FOE_HEADS, {
  cassian(S, K, e) {
    Body.H.face(K.skin, { brow: Fig.mat('#8a6a34') });
    const h = Fig.mat('#d2b169');
    Body.H.hair(h, { spikes: 4, low: 0.04, sp: 0.7 });
    Fig.tube([[-0.6, 0.4, 0.62], [-1.0, -0.4, 0.8], [-0.9, -1.3, 0.7]], [0.52, 0.46, 0.05], h, { n: 6 });
  },
  tengu(S, K, e) {
    const { ball, tube, line, dot } = Fig,
      red = Fig.mat('#b32a1e', 'skin'),
      white = Fig.mat('#dcd6c8', 'fur');
    ball([0, 0.14, 0], [1, 1.06, 0.88], red, { n: 10, m: 6 });
    tube([[0.2, -0.3, 0], [0.42, -0.9, 0]], [[0.7, 0.66], [0.4, 0.36]], red, { n: 8, ink: -1 });
    /* the nose that gives him away */
    tube([[0.8, 0.04, 0], [1.9, 0.12, 0], [3.0, 0.26, 0], [3.25, 0.28, 0]], [0.28, 0.24, 0.27, 0.12], red, { n: 7, ink: 0.05 });
    line([1.02, 0.42, -0.4], [0.7, 0.62, 0.8], white, 5, { bias: 0.4, w: 2 });
    for (const z of [0.42, -0.32]) dot([0.98, 0.2, z], Fig.mat('#ffe6a0', 'glow'), 4, { bias: 0.4 });
    line([0.86, -0.5, -0.1], [0.66, -0.56, 0.46], Fig.VOID, 0, { bias: 0.35 });
    ball([-0.24, 0.24, 0], [1.06, 1.08, 1.0], white, { n: 9, m: 4, lat0: -0.1 });
    for (let i = 0; i < 6; i++) tube([[-0.5 - i * 0.05, 0.5 - i * 0.24, 0.3 + i * 0.1], [-1.5 - (i % 2) * 0.4, 0.2 - i * 0.36, 0.6 + i * 0.06]], [0.34, 0.03], white, { n: 5, ink: 0.1 });
    Body.H.beard(white, 1.7);
    /* a small black cap tied to the brow */
    tube([[0.42, 0.98, 0], [0.5, 1.66, 0]], [[0.34, 0.36], [0.28, 0.3]], Fig.mat('#1c161c'), { n: 6, ink: 0.05 });
    line([0.9, 0.86, 0.3], [-0.4, 0.7, 1.0], Fig.mat('#1c161c'), 1, { bias: 0.4 });
  },
  /* the Pale Merchant: where a face should be, nothing at all */
  faceless(S, K, e) {
    Body.H.hood(K.cloth, { point: 1.3, deep: 0.6 });
    Fig.ball([0.42, 0.0, 0.03], [0.62, 1.04, 0.74], Fig.mat('#d8d2c4', 'bone'), { n: 10, m: 7, ink: 0.02 });
    Fig.line([1.02, 0.28, 0.04], [1.0, -0.4, 0.06], Fig.mat('#bdb6a8', 'bone'), 2, { bias: 0.3 });
  },
  watcher(S, K, e) {
    const { ball, line } = Fig,
      f = Fig.mat('#d6cebc', 'bone');
    ball([0, 0.05, 0], [0.96, 1.3, 0.86], f, { n: 10, m: 7 });
    for (const z of [0.36, -0.3]) {
      ball([0.84, 0.22, z], [0.2, 0.32, 0.22], Fig.VOID, { n: 6, m: 4, ink: -1 });
      figMark(e, 'eyes', [1.04, 0.22, z]);
    }
    ball([0.86, -0.62, 0], [0.18, 0.34, 0.2], Fig.VOID, { n: 6, m: 4, ink: -1 });
    line([0.9, 0.0, 0.34], [0.8, -0.8, 0.4], Fig.VOID, 0, { bias: 0.3 });
  },
  oni(S, K, e) {
    FOE_HEADS.demon(S, K, e);
    const w = Fig.mat('#dcd3bd', 'fur');
    for (let i = 0; i < 7; i++) {
      const a = 0.9 + i * 0.36;
      Fig.tube([[Math.cos(a) * 0.8 - 0.1, Math.sin(a) * 0.84 + 0.1, (i % 3 - 1) * 0.4], [Math.cos(a) * 1.7 - 0.5, Math.sin(a) * 1.5 + 0.3, (i % 3 - 1) * 0.6]], [0.42, 0.04], w, { n: 5, ink: 0.1 });
    }
    for (const s of [1, -1]) Fig.tube([[0.9, -0.7, s * 0.34], [1.1, -0.16, s * 0.42]], [0.16, 0.03], Fig.mat('#e6dcc0', 'bone'), { n: 4, ink: 0.02 });
  },
});
Arms.A.fan = m => {
  const { tube, poly } = Fig,
    f = Fig.mat('#3a3038');
  tube([[-1.4, 0, 0], [1.6, 0, 0]], [0.36, 0.36], Arms.M.woodD, { n: 5 });
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.24,
      c = Math.cos(a),
      s = Math.sin(a);
    poly([[1.4, 0, 0.1 * i], [1.4 + c * 4.6 - s * 0.9, s * 4.6 + c * 0.9, 0.1 * i], [1.4 + c * 6.4, s * 6.4, 0.1 * i], [1.4 + c * 4.6 + s * 0.9, s * 4.6 - c * 0.9, 0.1 * i]], f, { v: 0.42 + (i % 2) * 0.16, ink: 0.02 });
  }
  return [7, 0, 0];
};
Arms.A.kanabo = m => {
  const { tube, ball } = Fig;
  tube([[-3, 0, 0], [4, 0, 0]], [0.6, 0.7], Arms.M.leather, { n: 6 });
  tube([[4, 0, 0], [10, 0, 0], [19, 0, 0], [20, 0, 0]], [0.8, 1.5, 2.2, 1.6], Arms.M.dark, { n: 8, flat: 1 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const a = (j / 5) * 6.283 + (i % 2) * 0.6,
      r = 1.4 + i * 0.2;
    tube([[8 + i * 2.6, Math.cos(a) * r, Math.sin(a) * r], [8 + i * 2.6, Math.cos(a) * (r + 1), Math.sin(a) * (r + 1)]], [0.45, 0.04], Arms.M.steel, { n: 4, ink: 0.05 });
  }
  return [20, 0, 0];
};
const PEOPLE = {
  cassian: { h: 31, b: 1.08, body: 'plate', metal: '#5b5d69', cloth: '#26304a', skin: '#cfa888', head: 'cassian', move: 'cut', weapon: 'sword', gilt: 1, eye: null, cape: '#2f3f63' },
  tengu: { h: 29, b: 1.1, hunch: 0.25, body: 'robe', cloth: '#a56a26', skin: '#b32a1e', head: 'tengu', move: 'hold', weapon: 'fan', eye: null, wings: { span: 13, chord: 7, rag: 2.4, hang: 1 }, wingCol: '#1f1a20', cord: 1 },
  merchant: { h: 32, b: 1.02, hunch: 0.45, body: 'robe', cloth: '#3f3640', skin: '#8a7f74', head: 'faceless', move: 'cast', weapon: 'staff', top: 'lamp', glow: '#ffd890', eye: null, trader: 1, capelet: '#332b34' },
  watcher: { h: 54, b: 0.62, arm: 0.235, hd: 0.72, body: 'rags', cloth: '#120e14', skin: '#0e0b10', head: 'watcher', move: 'still', eye: '#fffdf0' },
  oni: { h: 50, b: 1.5, hd: 0.9, hunch: 0.25, skin: '#96221c', body: 'bare', cloth: '#b98a34', head: 'oni', move: 'slam', weapon: 'kanabo', eye: '#ffd27a', belly: 0.5 },
};
GUARD.hold = { rest: [0.24, 0.52, 0], wind: [0.2, 0.7, 0], hit: [0.3, 0.6, 0], off: [[0.1, 0.42], [0.16, 0.6], [0.1, 0.5]] };
GUARD.still = { rest: [0.02, 0.3, 0], wind: [0.02, 0.3, 0], hit: [0.02, 0.3, 0], off: [[0.05, 0.3], [0.05, 0.3], [0.05, 0.3]] };
FIRE_OF.merchant = ['#ffd890', 70, 0.8];
/* someone who isn't a foe still needs somewhere to remember their pose */
const personOf = (id, o) => Object.assign(PERSON[id] || (PERSON[id] = { type: id, seed: 1.7, walk: 0, vx: 0, face: 1, state: 'chase', x: 0, y: 0 }), o);
const PERSON = {};

/* ---------- Ilse, on the settle by the fire ---------- */
function drawIlse(c) {
  const F = Fig,
    B = Body,
    { mat, tube, ball, sheet, line, dot } = F,
    t = time,
    br = Math.sin(t * 1.5) * 0.25,
    gown = mat('#6b2a3e'),
    dark = mat('#3c1826'),
    skin = mat('#d3ab8c', 'skin'),
    shawl = mat('#b7a585'),
    hair = mat('#3a2620');
  const D = { h: 27, b: 0.86, hd: 1.02, neck: 0.055 },
    look = Math.sin(t * 0.35) * 0.18,
    J = { x: -0.4, y: 2.6, yaw: 0.62, lean: 0.02, nod: 0.1 + Math.sin(t * 0.5) * 0.03, look, feet: [[6.2, -8.6, 0.1], [7, -8.6, 0.1]], hands: [[5.4, 6.2 + br, 1.4], [6, 6.4 + br, -1.6]], elbow: [[-0.5, -0.9, 0.6], [-0.4, -0.9, -0.5]] },
    S = B.skel(D, J);
  F.begin(c);
  /* skirts over the edge of the seat, down to the floor */
  tube([[-1.6, 1.6, 0], [2.6, 3.2, 0], [5.8, 2.4, 0], [7.4, -1.4, 0], [7.8, -5.6, 0], [8.1, -8.4, 0]], [[3.1, 2.4], [3.4, 2.5], [3.6, 2.5], [4, 2.7], [4.6, 3], [5.4, 3.4]], gown, { n: 12, cap: 0, inside: dark });
  for (const z of [-2.6, 0.2, 2.8]) line([5.6, 4 - Math.abs(z) * 0.2, z], [9.8, -7.4, z * 1.5], gown, 1, { bias: 1.8 });
  for (const i of [1, 0]) B.boot(S, i, dark, { hi: 0, k: 0.8 });
  B.torso(S, gown, { w: [2.3, 1.7, 2.3, 2.3], dp: [1.8, 1.3, 1.8, 1.2] });
  line(B.onChest(S, 0.9, 0, 0.15), B.onChest(S, 0.2, 0, 0.15), dark, 1, { bias: 0.6 });
  B.belt(S, dark, null, { h: 0.4 });
  B.arm(S, 1, gown, [1.05, 0.88, 0.66]);
  B.hand(S, 1, skin, { k: 0.8 });
  B.neck(S, skin, 0.86);
  B.mantle(S, shawl, { l: 3.8, w: 3.7, dp: 2.6, rag: 0.9, seed: 2 });
  /* what she has been mending: your cloak */
  sheet([0, 1, 2, 3].map(i => [0, 1, 2, 3, 4].map(j => [3.4 + j * 1.3, 5.6 - i * 1.5 + br + Math.sin(j * 1.7) * 0.4, 3.4 + i * 0.7 - j * 0.3])), mat('#a39379'), { rag: 1.6, seed: 4, ink: 0.2, back: mat('#6d1a1c') });
  B.inHead(S, () => {
    B.H.face(skin, { brow: hair });
    ball([-0.18, 0.28, 0], [1.08, 1.06, 0.98], hair, { n: 10, m: 5, lat0: -0.06 });
    ball([-1.02, 0.5, 0], [0.62, 0.62, 0.6], hair, { n: 8, m: 4, ink: 0.05 });
    tube([[0.4, 0.9, 0.62], [0.2, 0.2, 0.94], [0.0, -0.5, 0.86]], [0.24, 0.2, 0.04], hair, { n: 5 });
  });
  dot(B.onChest(S, 0.8, 0.06, 0.9), mat('#7fd6a8', 'glow'), 4, { bias: 1.4, w: 2 });
  B.arm(S, 0, gown, [1.05, 0.88, 0.66]);
  B.hand(S, 0, skin, { k: 0.8 });
  F.end(c);
}

/* ---------- the Tengu; also drawn on his own screen ---------- */
function drawTenguAt(g, x, y, s, face, t) {
  g.save();
  g.translate(x, y);
  g.scale(s * face, s);
  drawFoe(g, personOf('tengu', { face }), PEOPLE.tengu);
  g.restore();
}
/* ---------- the merchant: a hood, a lantern, and everything he owns on his back ---------- */
function merchantPack(S, K) {
  const F = Fig,
    B = Body,
    u = S.u,
    { mat, tube, ball, box, line } = F,
    p = B.add(B.add(S.ch, S.axC.f, -4.4 * u), [0, -3.4 * u, 0]);
  box(p, [5.4 * u, 11 * u, 7 * u], mat('#5a4230'), { ink: 0.2 });
  for (const z of [-3.6, 3.6]) line(B.add(p, [-2.4 * u, 2 * u, z * u]), B.add(p, [2.4 * u, 9 * u, z * u]), mat('#2f2118'), 1, { bias: 0.4, w: 2 });
  tube([B.add(p, [0, 12 * u, -5 * u]), B.add(p, [0, 12 * u, 5 * u])], [1.9 * u, 1.9 * u], mat('#7a2a26'), { n: 9 });
  tube([B.add(p, [-0.6 * u, 15 * u, -4 * u]), B.add(p, [-0.6 * u, 15 * u, 4 * u])], [1.5 * u, 1.5 * u], mat('#8a7a58'), { n: 8 });
  /* pots, a sword that isn't his, a birdcage, a row of keys */
  ball(B.add(p, [-3.4 * u, 2.4 * u, 3 * u]), [1.8 * u, 1.9 * u, 1.8 * u], mat('#6b6f72', 'metal'), { n: 8, m: 4 });
  F.at(B.add(p, [-1.4 * u, 6 * u, 4.4 * u]), { rz: 1.9, s: u * 0.8 }, () => Arms.A.sword(Arms.M.steel));
  for (let i = 0; i < 4; i++) line(B.add(p, [(-1.6 + i) * u, 0.4 * u, 4 * u]), B.add(p, [(-1.6 + i) * u, (-1.6 - (i % 2)) * u, 4 * u]), mat('#b08d42', 'metal'), 4, { bias: 0.6 });
  F.at(B.add(p, [-3.2 * u, 12 * u, 0]), { s: u }, () => {
    for (let i = 0; i < 6; i++) tube([[Math.cos(i * 1.05) * 1.7, 0, Math.sin(i * 1.05) * 1.7], [Math.cos(i * 1.05) * 1.7, 2.6, Math.sin(i * 1.05) * 1.7], [0, 4, 0]], [0.16, 0.16, 0.16], mat('#8f8468', 'metal'), { n: 4, ink: 0.2 });
  });
}
function drawMerchantFig(c, face) {
  drawFoe(c, personOf('merchant', { face }), PEOPLE.merchant);
}

/* ---------- the Watcher ---------- */
function drawWatcher(c, w) {
  const e = personOf('watcher', { face: 1 });
  drawFoe(c, e, PEOPLE.watcher);
  w._eyes = e._eyes;
}

/* ---------- the oni ---------- */
function drawOni(c, ph, sw) {
  drawFoe(c, personOf('oni', { walk: ph, vx: 30, state: sw > 0.45 ? 'strike' : sw > 0 ? 'wind' : 'chase' }), PEOPLE.oni);
}

/* ---------- Cassian, at your shoulder in Kesh ---------- */
function drawCas(c) {
  CAS.state = CAS.atk > 0.12 ? 'wind' : CAS.atk > 0 || CAS.atkT > 0.5 ? 'strike' : 'chase';
  CAS.seed = 2;
  drawFoe(c, CAS, PEOPLE.cassian);
}
