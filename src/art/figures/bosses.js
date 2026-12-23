'use strict';
/* ===== Bosses =====
   The fight keeps its own clock (e.pat.name, e.pat.t). bossBeat() reads it, so a sword is up while the red mark is
   on the floor and down when the blow lands. When a boss is broken it goes to one knee. */
const BOSS_BLOWS = {
    duel: [0.55, 0.85, 1.15],
    wave: [0.5, 1],
    flame: [0.5, 0.85, 1.2],
    sunder: [1.1],
    slam: [0.8],
    slam3: [0.8, 1.5, 2.2],
    net: [0.45],
    firewalk: [0.6],
    advance: [0.5, 1.1, 1.7],
    oil: [0.5, 0.78, 1.06, 1.34],
    roll: [0.45],
    hook: [0.55],
    pull: [2],
  },
  BOSS_RUSH = { charge: 0.7, trample: 0.7, lance: 0.6, pass: 0.9 };
function bossBeat(e) {
  const p = e.pat;
  if (e.dead) return 'dead';
  if (e.state === 'stagger') return 'kneel';
  if (!p) return (e.openT || 0) > time ? 'spent' : 'chase';
  const n = p.name,
    t = p.t;
  if (p.hold > 0 && p.ord) return 'cast';
  if (n === 'guard') return 'guard';
  if (n === 'challenge') return p.cut ? (t < (p.glint || 0) + 0.75 ? 'strike' : 'chase') : 'wind';
  if (n === 'leap') return p.hit ? 'strike' : 'wind';
  if (BOSS_RUSH[n]) return t < BOSS_RUSH[n] ? 'wind' : 'rush';
  let hits = BOSS_BLOWS[n];
  if (n === 'shieldchain' && typeof M53 !== 'undefined') hits = M53.chain;
  if (hits) {
    let last = -9,
      next = null;
    for (const h of hits)
      if (t >= h) last = h;
      else if (next == null) next = h;
    if (t - last < 0.17) return 'strike';
    if (next != null) return 'wind';
    return t - last < 0.4 ? 'strike' : 'chase';
  }
  return 'cast';
}
/* the person-drawing code sees the boss through this: same body, its own idea of what it is doing */
function bossActor(e, st) {
  const E = e._as || (e._as = Object.create(e));
  E.state = st === 'cast' || st === 'guard' ? 'cast' : st === 'spent' ? 'chase' : st;
  E.beat = st;
  E.walk = (e.anim || 0) * 3.2;
  const still = !e.vx || st === 'cast' || st === 'guard' || st === 'kneel';
  E.vx = still ? 0 : e.vx;
  E.dead = e.dead;
  return E;
}
function bossSeen(e, E) {
  e._eyes = E._eyes;
  e._fire = E._fire;
  e._tip = E._tip;
}

/* ---------- their faces ---------- */
Object.assign(FOE_HEADS, {
  /* Merrow: a nasal helm and a curtain of mail, rimed with frost */
  merrow(S, K, e) {
    const { tube, ball, line, dot, VOID } = Fig;
    tube([[0, -1.9, 0], [0, -1.0, 0], [0, 0.05, 0]], [[1.9, 1.7], [1.12, 1.2], [1.02, 1.08]], K.mail, { n: 12, cap: 0 });
    ball([0.42, 0.02, 0], [0.66, 0.3, 0.72], VOID, { n: 8, m: 4, ink: -1 });
    for (const z of [0.36, -0.28]) dot([1.08, 0.04, z], K.eye, 4, { bias: 0.5 });
    figMark(e, 'eyes', [1.08, 0.04, 0.36]);
    tube([[-0.05, 0.16, 0], [-0.06, 0.7, 0], [-0.12, 1.3, 0], [-0.18, 1.85, 0], [-0.2, 2.02, 0]], [[1.12, 1.18], [1.02, 1.08], [0.66, 0.72], [0.18, 0.2], [0.02, 0.02]], K.metal, { n: 11, ink: 0.1 });
    tube([[-0.05, 0.1, 0], [-0.05, 0.4, 0]], [[1.2, 1.26], [1.14, 1.2]], K.trim, { n: 12, ink: 0.02, cap: 0 });
    tube([[1.18, 0.5, 0], [1.24, -0.5, 0]], [[0.16, 0.12], [0.22, 0.1]], K.trim, { n: 5, ink: 0.02 });
    for (let i = 0; i < 5; i++) line([0.2 - i * 0.24, -0.9, 1.0], [0.24 - i * 0.24, -1.5 - (i % 2) * 0.4, 1.25], Fig.mat('#dfe8ee', 'bone'), 4, { bias: 0.4 });
  },
  /* Piet: a boy's face under his father's helm */
  piet(S, K, e) {
    const { ball, tube, line } = Fig;
    Body.H.face(K.skin, { brow: Fig.mat('#8a6a34') });
    tube([[0.05, -1.7, 0], [0.02, -1.0, 0], [-0.02, -0.3, 0]], [[1.7, 1.5], [1.08, 1.1], [0.98, 0.98]], K.mail, { n: 11, cap: 0 });
    ball([-0.1, 0.4, 0], [1.2, 1.12, 1.04], K.metal, { n: 10, m: 4, lat0: 0 });
    tube([[-0.08, 0.34, 0], [-0.08, 0.6, 0]], [[1.16, 1.32], [1.08, 1.2]], K.metal, { n: 12, ink: 0.05 });
    line([-0.1, 1.5, 0.1], [0.94, 0.7, 0.2], K.metal, 5, { bias: 0.4 });
    for (let i = 0; i < 3; i++) tube([[0.7 - i * 0.2, 0.5, 0.5 + i * 0.16], [1.12 - i * 0.3, 0.12, 0.5 + i * 0.22]], [0.24, 0.04], Fig.mat('#b08c48'), { n: 5, ink: 0.05 });
    figMark(e, 'eyes', [0.95, 0.06, 0.4]);
  },
  /* Gideon: bareheaded, fair, sure of himself */
  gideon(S, K, e) {
    Body.H.face(K.skin, { brow: Fig.mat('#7a5524') });
    const h = Fig.mat('#c79a4a');
    Body.H.hair(h, { spikes: 4, low: 0.05, sp: 0.8 });
    Fig.tube([[-0.6, 0.3, 0.6], [-0.9, -0.5, 0.8], [-0.7, -1.2, 0.7]], [0.5, 0.42, 0.05], h, { n: 6 });
    Fig.line([0.94, 0.3, 0.5], [0.78, -0.42, 0.62], Fig.mat('#7d1a18'), 3, { bias: 0.4 });
    figMark(e, 'eyes', [0.95, 0.06, 0.4]);
  },
  /* the Preacher: skin on a skull, the hood thrown back */
  preacher(S, K, e) {
    const { ball, tube, line, dot, VOID } = Fig;
    ball([0, 0.2, 0], [1.02, 1.04, 0.84], K.skin, { n: 10, m: 6 });
    tube([[0.22, -0.2, 0], [0.42, -0.74, 0], [0.5, -1.06, 0]], [[0.6, 0.6], [0.5, 0.46], [0.28, 0.26]], K.skin, { n: 8, ink: -1 });
    for (const z of [0.4, -0.3]) {
      ball([0.8, 0.08, z], [0.26, 0.28, 0.24], VOID, { n: 6, m: 3, ink: -1 });
      dot([1.04, 0.1, z], K.eye, 4, { bias: 0.4 });
      figMark(e, 'eyes', [1.04, 0.1, z]);
    }
    line([0.4, -0.14, 0.8], [0.72, -0.6, 0.56], VOID, 0, { bias: 0.3 });
    ball([0.7, -0.64, 0.04], [0.28, 0.24, 0.34], VOID, { n: 6, m: 4, ink: -1 });
    for (let i = 0; i < 6; i++) tube([[-0.4 - i * 0.06, 0.7 - i * 0.18, 0.2 + i * 0.1], [-1.3 - i * 0.06, 0.2 - i * 0.3 + Math.sin(time * 3 + i) * 0.1, 0.4 + i * 0.1]], [0.16, 0.03], Fig.mat('#a39c8c'), { n: 4, ink: 0.1 });
    tube([[-0.2, -1.2, 0], [-0.8, -0.9, 0], [-1.2, -1.2, 0]], [[1.3, 0.7], [1.2, 0.7], [0.5, 0.4]], K.cloth, { n: 9 });
  },
  /* the sisters: one with no eyes, one with no mouth, one with too many fingers */
  eyeless(S, K, e) {
    Body.H.face(K.skin, { eyes: 0 });
    Fig.tube([[0.02, 0.0, 0], [0.02, 0.32, 0]], [[0.94, 1.08], [0.94, 1.08]], Fig.mat('#b9b094', 'bone'), { n: 11, ink: 0.02, cap: 0 });
    for (const z of [0.36, -0.28]) Fig.line([1.06, -0.02, z], [0.9, -0.95, z * 1.1], Fig.mat('#7d1a18'), 3, { bias: 0.4 });
    Body.H.wreath(Fig.mat('#4a4a44'), { n: 11, l: 5.2 });
    Body.H.hood(K.cloth, { face: 1, point: 1.1, deep: 0.3 });
  },
  mouthless(S, K, e) {
    const { ball, dot, line, VOID } = Fig;
    ball([0, 0.1, 0], [1, 1.12, 0.86], K.skin, { n: 10, m: 6 });
    Fig.tube([[0.2, -0.3, 0], [0.4, -1.0, 0]], [[0.64, 0.6], [0.34, 0.32]], K.skin, { n: 7, ink: -1 });
    for (const z of [0.4, -0.3]) {
      ball([0.84, 0.14, z], [0.22, 0.3, 0.24], VOID, { n: 6, m: 3, ink: -1 });
      dot([1.04, 0.14, z], K.eye, 4, { bias: 0.4 });
      figMark(e, 'eyes', [1.04, 0.14, z]);
    }
    /* where a mouth was, thread */
    for (let i = 0; i < 4; i++) line([0.94 - i * 0.06, -0.38, -0.2 + i * 0.2], [0.94 - i * 0.06, -0.7, -0.14 + i * 0.2], VOID, 0, { bias: 0.4 });
    line([0.96, -0.54, -0.26], [0.74, -0.54, 0.5], VOID, 0, { bias: 0.35 });
    Body.H.hood(K.cloth, { face: 1, point: 0.7, deep: 0.55 });
    /* a crown of thorns or roots */
    for (let i = 0; i < 6; i++) {
      const a = 0.3 + i * 0.5;
      Fig.tube([[Math.cos(a) * 0.9 - 0.2, 1.2, Math.sin(a) * 0.9], [Math.cos(a) * 1.5 - 0.3, 2.3 + (i % 2) * 0.5, Math.sin(a) * 1.4]], [0.18, 0.03], Fig.mat('#5a5040'), { n: 4 });
    }
  },
  fingered(S, K, e) {
    FOE_HEADS.hag(S, K, e);
    Body.H.hood(K.cloth, { face: 1, point: 1.4, deep: 0.2 });
  },
  brann(S, K, e) {
    Body.H.great(K.metal, { trim: K.trim, eye: K.eye });
    figMark(e, 'eyes', [1.14, 0.14, 0.44]);
    Body.H.crown(K.trim, { y: 0.98, r: 1.14, h: 0.8 });
    Body.H.plume(K.red, { l: 4.0, sway: Math.sin(time * 2.4) * 0.3 });
    Fig.tube([[-0.1, 1.2, 0], [-0.14, 2.0, 0]], [0.4, 0.24], K.trim, { n: 6 });
  },
  rook(S, K, e) {
    Body.H.great(K.metal, { trim: K.trim, eye: K.eye });
    figMark(e, 'eyes', [1.14, 0.14, 0.44]);
    /* swan wings either side of the helm */
    const w = Fig.mat('#ddd6c2', 'bone');
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) Fig.poly([[0.1, 0.5 - i * 0.16, s * 1.12], [-0.5 - i * 0.34, 1.7 - i * 0.26, s * (1.4 + i * 0.05)], [-1.3 - i * 0.36, 2.9 - i * 0.62, s * 1.5], [-0.7 - i * 0.3, 1.2 - i * 0.3, s * 1.3]], s < 0 ? Body.dim(w) : w, { v: (s < 0 ? 0.4 : 0.66) - i * 0.07, ink: 0.05 });
  },
  odo(S, K, e) {
    Body.H.great(K.metal, { trim: K.metal, eye: K.eye });
    Fig.dot([1.22, 0.14, -0.22], K.eye, 4, { bias: 0.7 });
    figMark(e, 'eyes', [1.14, 0.14, 0.44]);
    figMark(e, 'eyes', [1.22, 0.14, -0.22]);
    /* antlers of black iron */
    const a = Fig.mat('#3b3331', 'metal');
    for (const s of [-1, 1]) {
      const M = s < 0 ? Body.dim(a) : a,
        q = [[-0.1, 1.1, s * 0.5], [-0.5, 2.4, s * 1.4], [0, 3.6, s * 2.1], [0.5, 4.8, s * 1.9]];
      Fig.tube(q, [0.3, 0.26, 0.2, 0.03], M, { n: 5 });
      Fig.tube([q[1], [0.7, 3.2, s * 1.5]], [0.2, 0.03], M, { n: 4 });
      Fig.tube([q[2], [-1.0, 4.4, s * 2.7]], [0.18, 0.03], M, { n: 4 });
      Fig.tube([q[2], [0.9, 4.0, s * 2.5]], [0.16, 0.03], M, { n: 4 });
    }
    /* the noose round his neck */
    Fig.tube([[0, -1.3, 0], [0, -1.05, 0]], [[1.3, 1.36], [1.26, 1.3]], K.rope, { n: 11, ink: 0.02 });
    Fig.tube([[0.9, -1.3, 0.7], [1.0, -2.4, 0.9], [0.7, -3.6, 0.9]], [0.2, 0.2, 0.18], K.rope, { n: 5 });
  },
  /* the Count: bloodless, long white hair, a tall crown */
  count(S, K, e) {
    const { tube, line, dot, ball, VOID } = Fig;
    ball([0, 0.16, 0], [1, 1.1, 0.8], K.skin, { n: 10, m: 6 });
    tube([[0.16, -0.1, 0], [0.34, -0.74, 0], [0.46, -1.2, 0]], [[0.64, 0.72], [0.46, 0.5], [0.2, 0.22]], K.skin, { n: 8, ink: -1 });
    tube([[0.98, 0.2, 0], [1.22, -0.24, 0]], [0.12, 0.17], K.skin, { n: 5, ink: 0.02 });
    line([1.0, 0.34, -0.36], [0.82, 0.28, 0.66], K.skin, 0, { bias: 0.25, w: 1 });
    for (const z of [0.38, -0.3]) dot([0.98, 0.1, z], z > 0 ? K.eye : VOID, z > 0 ? 4 : 0, { bias: 0.4 });
    figMark(e, 'eyes', [0.98, 0.1, 0.38]);
    line([0.5, -0.2, 0.7], [0.62, -0.7, 0.46], K.skin, 1, { bias: 0.3 });
    line([0.84, -0.62, -0.1], [0.72, -0.62, 0.36], VOID, 0, { bias: 0.3 });
    const h = Fig.mat('#c9c3b4', 'bone');
    Body.H.wreath(h, { n: 10, l: 4.4, blow: -0.5, open: 1.6 });
    Body.H.crown(K.trim, { y: 0.98, r: 1.12, h: 1.7 });
    /* the crack that runs down from it */
    if (e.phase > 1 || e.hp < (e.maxhp || 1) * 0.5) for (const [a, b] of [[[0.9, 1.0, 0.3], [0.96, 0.4, 0.44]], [[0.96, 0.4, 0.44], [0.86, -0.1, 0.5]], [[0.86, -0.1, 0.5], [0.8, -0.8, 0.36]]]) line(a, b, Fig.mat('#ff4a30', 'glow'), 3, { bias: 0.5 });
  },
});

/* ---------- who they are ---------- */
const BOSS_D = {
  merrow: { h: 32, b: 1.16, body: 'plate', metal: '#6b7a86', cloth: '#3f4f59', head: 'merrow', move: 'cut', weapon: 'sword', cape: '#4a5b66', tab: '#2f4a56', eye: '#bfe6ff', fur: '#b9b6ac' },
  piet: { h: 31, b: 1.08, body: 'mail', metal: '#7d868e', cloth: '#4d5a6e', skin: '#c9a283', head: 'piet', move: 'cut', weapon: 'sword', shield: 'pavise', tab: '#394a66', eye: '#ffe0b0', cape: '#35445c' },
  gideon: { h: 32, b: 1.18, body: 'plate', metal: '#4b4a52', cloth: '#7d2125', skin: '#cda685', head: 'gideon', move: 'cut', weapon: 'great', cape: '#8e2226', tab: '#8e2226', gilt: 1, eye: '#ffe0a0', torch: 1 },
  preacher: { h: 33, b: 0.92, hunch: 0.35, arm: 0.175, body: 'robe', cloth: '#554633', skin: '#b7a588', head: 'preacher', move: 'raise', weapon: 'lantern', eye: '#ffb050', cord: 1, cape: '#3b3024' },
  sister0: { h: 28, b: 0.96, hunch: 0.62, arm: 0.18, body: 'robe', cloth: '#584862', skin: '#a8a585', head: 'eyeless', move: 'cast', weapon: 'staff', top: 'skull', eye: '#b8ff70', bones: 1 },
  sister1: { h: 30, b: 0.92, hunch: 0.3, arm: 0.18, body: 'robe', cloth: '#3f5a4e', skin: '#b4b494', head: 'mouthless', move: 'claw', weapon: null, eye: '#e6ffc0', fur: '#3d4a3a' },
  sister2: { h: 29, b: 1.05, hunch: 0.7, arm: 0.2, body: 'robe', cloth: '#574f30', skin: '#a6ab7e', head: 'fingered', move: 'claw', weapon: null, eye: '#ffe070', fingers: 1 },
  brann: { h: 35, b: 1.34, body: 'plate', metal: '#7c828c', cloth: '#1a171d', head: 'brann', move: 'slam', weapon: 'hammer', cape: '#6d1519', fur: '#c4bcae', tab: '#17141a', gilt: 1, eye: '#ffb050', baton: 1 },
  count: { h: 35, b: 1.1, body: 'plate', metal: '#34333d', cloth: '#1d1b24', skin: '#c9c2b6', head: 'count', move: 'cut', weapon: 'great', cape: '#4c1218', fur: '#5b4a4c', tab: '#241c26', gilt: 1, eye: '#ff3a2a' },
  odo: { h: 32, b: 1.12, body: 'mail', metal: '#5f4a3d', cloth: '#3b2d26', head: 'odo', move: 'slam', weapon: 'gallows', cape: '#2a1d19', eye: '#ffd27a', tab: '#3a2620' },
  rook: { h: 33, b: 1.26, body: 'plate', metal: '#8a8f99', cloth: '#6a141b', head: 'rook', move: 'cut', weapon: 'great', cape: '#7a1820', tab: '#7a1820', gilt: 1, eye: '#ffe0a0', banner: 1 },
};
GUARD.raise = { rest: [0.24, 0.66, 0], wind: [0.14, 0.98, 0], hit: [0.36, 0.5, 0], off: [[0.22, 0.5], [0.3, 0.74], [0.1, 0.46]] };
/* a pole with a beam, a hook and a rope: the tool of Odo's trade */
Arms.A.gallows = (m, o = {}) => {
  const { tube, line } = Fig,
    L_ = o.l || 17,
    M = Arms.M;
  tube([[-8, 0, 0], [L_, 0, 0]], [0.55, 0.55], M.woodD, { n: 6, ink: 0.15 });
  tube([[L_ - 0.6, 0.6, 0], [L_ - 0.6, -5.2, 0]], [0.55, 0.5], M.woodD, { n: 6, ink: 0.1 });
  tube([[L_ - 4.4, -0.2, 0], [L_ - 0.8, -3.4, 0]], [0.36, 0.36], M.woodD, { n: 5 });
  const p = [];
  for (let i = 0; i <= 7; i++) {
    const a = -1.3 + (i / 7) * 3.8;
    p.push([L_ + 1 + Math.cos(a) * 2, 1.2 + Math.sin(a) * 2, 0]);
  }
  tube(p, p.map((_, i) => 0.5 - i * 0.06), M.rust, { n: 5 });
  return [L_ + 3, 1, 0];
};
/* extra parts the shared body doesn't have */
function bossExtras(S, K, e, D, J) {
  const F = Fig,
    B = Body,
    u = S.u;
  if (D.torch) {
    /* carried behind him in the off hand, high */
    let q = null;
    F.at(S.ha[1], { rz: 1.35, s: u }, () => {
      q = F.world(Arms.A.torch(K.steel));
    });
    F.at(q, {}, () => Arms.fire(0, 0, 1.5 * u, time));
    e._fire.push(F.mark([q[0], q[1] + 2.4 * u, q[2]]));
  }
  if (D.banner) {
    const b = B.add(B.add(S.nk, S.axC.f, -2.4 * u), [0, -5 * u, 0]),
      top = [b[0] - 2 * u, b[1] + 27 * u, b[2]];
    F.tube([b, top], [0.4 * u, 0.36 * u], Arms.M.wood, { n: 5 });
    const rows = [],
      w = 13 * u;
    for (let i = 0; i < 4; i++) {
      const r = [];
      for (let j = 0; j <= 7; j++) {
        const q = j / 7,
          s = Math.sin(time * 3.4 - q * 4.2 + i * 0.3) * q * 1.4 * u;
        r.push([top[0] - q * w, top[1] - 0.5 * u - i * 2.6 * u + s, top[2] + Math.cos(time * 3.4 - q * 4.2) * q * 1.6 * u]);
      }
      rows.push(r);
    }
    F.sheet(rows, K.cape, { ink: 0.2, back: B.dim(K.cape, 0.3) });
    for (const i of [0, 3]) for (let j = 0; j < 7; j++) F.line(rows[i][j], rows[i][j + 1], K.trim, 4, { bias: 0.4 });
    F.line(rows[1][3], rows[2][3], K.trim, 5, { bias: 0.6, w: 2 });
    F.line(rows[1][2], rows[2][4], K.trim, 5, { bias: 0.6 });
    F.line(rows[1][4], rows[2][2], K.trim, 5, { bias: 0.6 });
    F.ball(B.add(top, [0, 0.8 * u, 0]), 0.9 * u, K.trim, { n: 6, m: 3 });
  }
  if (D.fingers)
    for (const i of [1, 0]) {
      /* far too many, far too long */
      const d = B.unit(B.sub(S.ha[i], S.el[i])),
        m = i ? B.dim(K.skin) : K.skin;
      F.ball(B.add(S.ha[i], d, 0.8 * u), [1.7 * u, 1.6 * u, 1.5 * u], m, { n: 7, m: 4 });
      for (let j = 0; j < 7; j++) {
        const q = (j - 3) * 0.34,
          c = Math.cos(q),
          s = Math.sin(q),
          v = [d[0] * c - d[1] * s, d[1] * c + d[0] * s, (j % 2 ? 0.35 : -0.2)],
          w = Math.sin(time * 4 + j * 1.3 + i) * 0.5 * u,
          a = B.add(S.ha[i], v, 2 * u),
          b = B.add(a, v, 2.9 * u),
          t = [b[0] + v[0] * 2.4 * u + 0.6 * u, b[1] + v[1] * 2.4 * u - 1.4 * u + w, b[2] + v[2] * u];
        F.tube([a, b, t], [0.48 * u, 0.4 * u, 0.05], m, { n: 5, ink: 0.1 });
      }
    }
  if (D.baton && e.beat === 'cast') {
    const p = S.ha[1],
      t = B.add(p, [-0.6 * u, 6.4 * u, 0]);
    F.tube([B.add(p, [0, -1.4 * u, 0]), t], [0.42 * u, 0.42 * u], K.trim, { n: 6 });
    F.ball(t, 0.9 * u, K.trim, { n: 6, m: 3 });
  }
  if (e.kind === 'preacher') {
    /* the cross he wears, and in the end the fire he wears */
    const c = B.onChest(S, 0.72, 0.1, 0.6);
    F.line(c, B.add(c, [0.3 * u, -4 * u, 0.4 * u]), K.trim, 4, { bias: 1.2 });
    F.line(B.add(c, [-1.1 * u, -1.2 * u, 0.2 * u]), B.add(c, [1.3 * u, -1.2 * u, 0.4 * u]), K.trim, 4, { bias: 1.2 });
    if (e.phase > 2)
      for (const [p, k] of [[S.sh[0], 1.5], [S.sh[1], 1.3], [B.add(S.nk, [-1.6 * u, 0.6 * u, 0]), 1.8], [B.add(S.P, [-2.4 * u, -3 * u, 1 * u]), 1.4]]) {
        F.at(p, {}, () => Arms.fire(0, 0, k * u, time + k * 3));
        e._fire.push(F.mark(B.add(p, [0, 2 * u, 0])));
      }
  }
  if (e.kind === 'odo') {
    /* the ledger of debts chained to his belt */
    const p = B.add(S.hp[0], [0.6 * u, -1.4 * u, 1.3 * u]);
    F.box(B.add(p, [0, -3.4 * u, 0]), [2.8 * u, 3.4 * u, 1.1 * u], F.mat('#6a4a2e'), { ink: 0.05 });
    F.line(B.add(p, [0, 0.4 * u, 0]), B.add(p, [0, -0.6 * u, 0]), K.metal, 4, { bias: 1 });
  }
}
/* one knee on the ground, weight on the weapon */
function kneelPose(J, h) {
  const u = h / 30;
  J.x = -0.6 * u;
  J.y = h * 0.29;
  J.feet = [[-5.2 * u, 0.6 * u, -1.2], [3.8 * u, 0, 0]];
  J.knee = [[1, -0.6, 0.3], [1, 0.4, -0.3]];
  J.lean = 0.42 + Math.sin(time * 5) * 0.03;
  J.nod = 0.42;
  J.twist = 0.1;
  J.hipYaw = 0;
  J.hands = [[5.2 * u, h * 0.4, 2.6 * u], [2.6 * u, h * 0.24, -2.6 * u]];
  J.elbow = [[-0.4, 0.7, 0.6], [-0.4, -0.6, -0.5]];
  J.wa = 1.25;
}
function guardPose(J, h, a) {
  const u = h / 30;
  J.feet = [[-4.4 * u, 0, 0], [3.4 * u, 0, 0]];
  J.y = h * 0.42;
  J.lean = 0.16;
  J.hands[1] = [5.2 * u, h * 0.5, 0.4 * u];
  J.hands[0] = [-2.4 * u, h * 0.62, 3.4 * u];
  J.wa = -2.5;
}
/* ---------- the ones who are men, or were ---------- */
function drawGentry(c, e, D) {
  const st = bossBeat(e),
    E = bossActor(e, st === 'rush' ? 'strike' : st);
  if (e.kind === 'piet') {
    if (e.rollT != null) {
      c.save();
      c.translate(0, -10);
      c.rotate(e.rollT * 14);
      c.translate(0, 10);
      E.state = 'chase';
    }
    D = (e.shieldOff || 0) > time ? PIET_BARE : D;
  }
  drawFoe(c, E, D);
  if (e.kind === 'piet' && e.rollT != null) c.restore();
  bossSeen(e, E);
}
const PIET_BARE = { ...BOSS_D.piet, shield: 0 };
Object.assign(BDRAW, {
  piet: (c, e) => drawGentry(c, e, BOSS_D.piet),
  gideon: (c, e) => drawGentry(c, e, BOSS_D.gideon),
  preacher: (c, e) => drawGentry(c, e, BOSS_D.preacher),
  merrow(c, e) {
    drawGentry(c, e, BOSS_D.merrow);
    if ((e.buried || 0) > time) {
      /* up to the chest in snow */
      const k = clamp((e.buried - time) / 3.6, 0, 1),
        snow = Fig.mat('#c9d2de', 'bone');
      Fig.begin(c);
      for (let i = 0; i < 9; i++) Fig.ball([-14 + i * 3.6, -1 + 2 * k, 5 - (i % 3) * 2], [5.4, (9 + ((i * 5) % 4)) * k + 1.6, 4], snow, { n: 8, m: 4 });
      Fig.end(c);
    }
  },
  brann(c, e) {
    const p = e.pat && e.pat.name,
      firing = p === 'barrage' || p === 'creep',
      t = e.anim || 0;
    /* the mangonel at his back */
    const wood = Fig.mat('#5d432c'),
      iron = Fig.mat('#5c6066', 'metal'),
      rope = Fig.mat('#a08a5e'),
      arm = firing ? 1.15 - Math.max(0, Math.sin(t * 6)) * 1.5 : 0.2;
    e._fire2 = null;
    Fig.begin(c);
    Fig.at([-21, 0, -7], { ry: -0.35, s: 0.9 }, () => {
      for (const z of [-4.6, 4.6]) {
        Fig.box([0, 3, z], [27, 2, 1.8], wood);
        Fig.tube([[-7, 4, z], [1, 20, z]], [0.9, 0.9], wood, { n: 5 });
        Fig.tube([[9, 4, z], [2, 20, z]], [0.9, 0.9], wood, { n: 5 });
        for (const x of [-9.4, 9.4]) Fig.tube([[x, 3, z - 0.8 * Math.sign(z)], [x, 3, z + 1.4 * Math.sign(z)]], [3.2, 3.2], wood, { n: 11, side: [1, 0, 0] });
      }
      Fig.box([-9, 3, 0], [1.8, 2, 9], wood);
      Fig.box([9, 3, 0], [1.8, 2, 9], wood);
      Fig.tube([[1.4, 20, -6], [1.4, 20, 6]], [1.1, 1.1], iron, { n: 6 });
      for (let i = 0; i < 5; i++) Fig.tube([[-1, 7, -3 + i * 1.5], [2, 7, -3 + i * 1.5]], [1.7, 1.7], rope, { n: 7, ink: 0.05 });
      Fig.at([0.6, 7, 0], { rz: Math.PI * 0.5 + arm }, () => {
        Fig.tube([[-2, 0, 0], [18, 0, 0]], [1.0, 0.8], wood, { n: 6 });
        Fig.tube([[18, -0.4, 0], [18, 1.2, 0]], [1.4, 2.8], iron, { n: 9 });
        Fig.ball([18, 1.6, 0], 2, Fig.mat('#ff9a3a', 'glow'), { n: 7, m: 4, ink: 0.1 });
        e._fire2 = Fig.mark([18, 2, 0]);
      });
    });
    Fig.end(c);
    drawGentry(c, e, BOSS_D.brann);
    if (e._fire && e._fire2) e._fire.push(e._fire2);
  },
  sisters: (c, e) => sisterFig(c, e, e.cur || 0, false),
});
/* the two who wait in their pools go through this name, which bosses/scale.js enlarges */
function dSister(c, e, i, dim) {
  return sisterFig(c, e, i, dim);
}
function sisterFig(c, e, i, dim) {
  const E = dim ? (e._wait = e._wait || [])[i] || (e._wait[i] = Object.create(e)) : null;
  c.save();
  if (dim) c.globalAlpha *= 0.55;
  if (E) {
    /* the ones waiting in their pools: only down to the waist */
    E.state = 'chase';
    E.pat = null;
    E.vx = 0;
    E.walk = 0;
    E.seed = i * 2;
    c.beginPath();
    c.rect(-60, -90, 120, 84);
    c.clip();
    drawFoe(c, E, BOSS_D['sister' + i]);
  } else drawGentry(c, e, BOSS_D['sister' + i]);
  c.restore();
}

/* ---------- on horseback ---------- */
function bossRider(c, e, o) {
  const st = bossBeat(e),
    p = e.pat && e.pat.name,
    a = figMem(e),
    run = st === 'rush' || Math.abs(e.vx || 0) > 60,
    rear = figEase(a, 'rr', e.rear || (e.shyT || 0) > time || (st === 'wind' && BOSS_RUSH[p]) ? 0.4 : 0, 8),
    ph = (e.anim || 0) * (run ? 11 : 4),
    k = o.k,
    bob = (run ? Math.sin(ph) * 0.9 : 0) * k,
    D = o.D,
    K = foeCloth(D),
    lance = p === 'lance' || p === 'charge' || p === 'trample' || p === 'pass',
    call = st === 'cast',
    wa = figEase(a, 'wa', st === 'rush' ? 0.03 : lance ? -0.12 : call ? -1.5 : st === 'wind' ? -2.0 : st === 'strike' ? 0.5 : -1.0, st === 'strike' ? 30 : 9);
  e._eyes = [];
  e._fire = [];
  e._tip = null;
  Fig.begin(c);
  Fig.at([-7 * rear, 0, 0], { rz: rear }, () => {
    const moving = run ? 1 : clamp(Math.abs(e.vx || 0) / 20, 0, 1);
    Beasts.horse({ k, ph, run, still: moving, nod: run ? 0.5 : 0.12, leather: K.leather, mark: e, pose: rear > 0.1 ? (end, s) => (end < 0 ? [0.5 + s * 0.6, 0] : [3.4 + s, 6 + s]) : null, ...o.horse });
    const y = 21.2 * k + bob,
      hx = call ? 1.6 : lance ? 3.4 : 4.4,
      hy = y + (call ? 14.5 : lance ? 4.6 : st === 'wind' ? 13 : 6.2),
      J = Beasts.seat(D, y, {
        x: -1.8 * k,
        lean: st === 'rush' ? 0.36 : 0.05,
        hands: [[figEase(a, 'hx', hx, 12), figEase(a, 'hy', hy, 12), 3.8], [6.4 * k, y + 3.4, -1.6]],
        elbow: [[-1, -0.5, 0.6], [-0.4, -0.8, -0.5]],
      }),
      S = Body.skel(D, J);
    if (D.banner) bossExtras(S, K, e, { banner: 1 }, J);
    Beasts.man(S, D, K, e, { weapon: o.weapon, arm: o.arm, wa, ws: 1, pennon: o.pennon });
    if (o.after) o.after(S, K, e);
    Fig.line(S.ha[1], [12.8 * k, 25.4 * k + bob, 0.6], K.leather, 2, { bias: 0.4 });
  });
  Fig.end(c);
}
BDRAW.odo = function (c, e) {
  if (!e.mounted) return drawGentry(c, e, BOSS_D.odo);
  bossRider(c, e, {
    k: 0.86,
    D: BOSS_D.odo,
    weapon: 'gallows',
    arm: { l: 21 },
    horse: { coat: Fig.mat('#4a3f3a', 'fur'), mane: Fig.mat('#17120f'), dead: 1, skull: 1, eye: Fig.mat('#ff6a2a', 'glow') },
    after(S, K) {
      /* nooses and a cage of bones swinging from the saddle */
      const rope = K.rope,
        s = Math.sin((e.anim || 0) * 3) * 1.2;
      for (const x of [-7.6, -4.4]) {
        Fig.tube([[x, 16, 4.6], [x + s * 0.4, 11, 5], [x + s * 0.7 - 0.9, 9, 5], [x + s * 0.8, 7.2, 5], [x + s * 0.7 + 0.9, 9, 5], [x + s * 0.4, 11, 5]], [0.24, 0.24, 0.24, 0.24, 0.24, 0.24], rope, { n: 4 });
      }
      Fig.at([-10.5 + s * 0.5, 9.4, 4.4], { rz: s * 0.05 }, () => {
        Fig.tube([[0, 5.6, 0], [0, 6.6, 0]], [0.3, 0.3], K.metal, { n: 4 });
        for (const y of [0, 5.4]) Fig.tube([[0, y, 0], [0, y + 0.5, 0]], [2.4, 2.4], K.metal, { n: 8, ink: 0.05 });
        Fig.at([0, 2.4, 0], { s: 1.4, ry: -0.7 }, () => Body.H.skull(Fig.mat('#cbbd98', 'bone')));
        for (let i = 0; i < 7; i++) Fig.line([Math.cos(i * 0.9) * 2.2, 0.4, Math.sin(i * 0.9) * 2.2], [Math.cos(i * 0.9) * 2.2, 5.4, Math.sin(i * 0.9) * 2.2], K.metal, 3, { bias: 0.2 });
      });
    },
  });
};
BDRAW.rook = function (c, e) {
  c.save();
  c.scale(1.1, 1.1);
  if (!e.mounted) drawGentry(c, e, BOSS_D.rook);
  else
    bossRider(c, e, {
      k: 0.94,
      D: BOSS_D.rook,
      weapon: 'spear',
      arm: { l: 30, b: 9 },
      horse: { coat: Fig.mat('#5a4638', 'fur'), mane: Fig.mat('#241a16'), bard: Fig.mat('#7d1a22'), trim: Fig.mat('#c79f48', 'metal'), armour: Fig.mat('#8a8f99', 'metal') },
      pennon() {
        const r = Fig.mat('#8d1c22'),
          rows = [];
        for (let i = 0; i < 3; i++) {
          const q = [];
          for (let j = 0; j < 5; j++) q.push([26 - j * 2, 0.4 + i * (2.2 - j * 0.42) + Math.sin(time * 6 - j * 0.9) * 0.24 * j, 0.3]);
          rows.push(q);
        }
        Fig.sheet(rows, r, { ink: 0.1 });
        Fig.tube([[2, 0, 0], [3.4, 0, 0]], [0.6, 2.0], Fig.mat('#c79f48', 'metal'), { n: 9 });
      },
    });
  c.restore();
};

/* ---------- the great ones ---------- */
/* an arm in three parts, ending in a hand like a rake */
function longArm(p0, p1, p2, m, o = {}) {
  const { tube, line } = Fig,
    r = o.r || 1.9,
    d = Body.unit(Body.sub(p2, p1)),
    mid = Body.mix(p1, p2, 0.5);
  tube([p0, Body.mix(p0, p1, 0.5), p1], [r, r * 0.86, r * 0.72], m, { n: 7, ink: 0.3 });
  Fig.ball(p1, r * 0.95, m, { n: 7, m: 4, ink: 0.1 });
  tube([p1, mid, p2], [r * 0.74, r * 0.62, r * 0.46], m, { n: 7, ink: 0.3 });
  line(Body.add(p1, [0, 0, r * 0.7]), Body.add(p2, [0, 0, r * 0.5]), m, 1, { bias: 0.5 });
  const n = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    s = Body.unit(Body.cross(d, n)),
    q = Body.cross(s, d);
  Fig.ball(Body.add(p2, d, r * 0.7), [r * 0.86, r * 0.8, r * 0.7], m, { n: 7, m: 4, ink: 0.1 });
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.36 * (o.open == null ? 1 : o.open),
      v = Body.unit([d[0] + q[0] * a + s[0] * a * 0.5, d[1] + q[1] * a + s[1] * a * 0.5, d[2] + q[2] * a + s[2] * a * 0.5]),
      k = Body.add(p2, v, r * 2.3),
      t = Body.add(Body.add(k, v, r * 1.3), o.curl || [0, -r * 1.1, 0]);
    tube([Body.add(p2, v, r * 0.8), k, t], [r * 0.36, r * 0.3, 0.06], m, { n: 5, ink: 0.15 });
  }
}
BDRAW.mother = function (c, e) {
  const { mat, tube, ball, sheet, line, at, VOID, mark } = Fig,
    t = e.anim || 0,
    p = e.pat && e.pat.name,
    a = figMem(e),
    skin = mat('#a9a392', 'skin'),
    gown = mat('#474050'),
    hair = mat('#26242e'),
    call = p && !p.startsWith('slam') && p !== 'sweep',
    up = figEase(a, 'up', call ? 1 : 0, 5),
    sw = figEase(a, 'sw', p === 'sweep' ? 1 : 0, 8),
    kn = figEase(a, 'kn', e.state === 'stagger' ? 1 : 0, 7),
    br = Math.sin(t * 1.4);
  e._eyes = [];
  e._fire = [];
  Fig.begin(c);
  at([0, 0, 0], { ry: -0.4 }, () => {
    const H = 78 - kn * 22 + br * 0.6,
      lean = 7 + kn * 9 + sw * 5;
    /* the gown, wider than any door */
    const rows = [],
      n = 22;
    for (let i = 0; i <= 6; i++) {
      const k = i / 6,
        r = [];
      for (let j = 0; j <= n; j++) {
        const q = (j / n) * Math.PI * 2,
          w = 7.5 + Math.pow(k, 1.35) * 15 + Math.sin(q * 7 + k * 2) * 1.5 * k;
        r.push([Math.cos(q) * w + lean * (1 - k) * 0.4 + Math.sin(t * 0.9 + k * 2) * k * 0.8, (H - 26) * (1 - k) + 1, Math.sin(q) * w * 0.9]);
      }
      rows.push(r);
    }
    sheet(rows, gown, { rag: 6, seed: 8, back: Body.dim(gown, 0.6), flip: true, ink: 0.4 });
    for (let j = 1; j < n; j += 2) for (let i = 1; i < 6; i++) line(rows[i][j], rows[i + 1][j], gown, i < 3 ? 2 : 1, { bias: 0.4 });
    /* a trunk with nothing in it */
    const hip = [lean * 0.4, H - 27, 0],
      chest = [lean * 0.8, H - 8, 0],
      nk = [lean * 1.15, H + 1, 0];
    tube([hip, Body.mix(hip, chest, 0.4), Body.mix(hip, chest, 0.8), chest, nk], [[6.6, 5], [5.2, 3.8], [7.4, 5.4], [7.6, 5], [3, 2.8]], skin, { n: 12 });
    for (let i = 0; i < 6; i++) {
      const y = H - 9 - i * 2.4,
        x = lean * (0.78 - i * 0.045);
      for (const z of [0.8, -0.8]) line([x + 5.1, y - 0.9, z], [x + 1.6, y + 0.9, z * 8.4], skin, 1, { bias: 0.9 });
    }
    if (e.phase > 1) {
      /* it opens down the middle */
      const o = 1.1 + Math.sin(t * 6) * 0.3;
      tube([[lean * 0.95 + 3.8, H - 2, 0], [lean * 0.8 + 4.7, H - 10, 0], [lean * 0.6 + 3.8, H - 20, 0], [lean * 0.45 + 4, H - 27, 0]], [[0.4, 1], [2.4 * o, 1.6], [2 * o, 1.6], [0.4, 1]], VOID, { n: 8, ink: 0.02 });
      const tooth = mat('#ddd0a6', 'bone'),
        red = mat('#ff3a24', 'glow');
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) tube([[lean * 0.86 + 5.3 - i * 0.16, H - 5 - i * 3, s * 2.4 * o], [lean * 0.86 + 6 - i * 0.16, H - 5.6 - i * 3, s * 0.3]], [0.5, 0.05], tooth, { n: 4 });
      line([lean * 0.8 + 5.2, H - 7, 0], [lean * 0.6 + 5, H - 22, 0], red, 3, { bias: 0.3, w: 2 });
      for (const y of [8, 14, 20]) e._fire.push(mark([lean * 0.7 + 5, H - y, 0]));
    }
    /* four arms */
    for (const [s, j] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) {
      if (p && p.startsWith('slam') && s > 0 && j === 0) continue;
      const m = s < 0 ? Body.dim(skin) : skin,
        w = Math.sin(t * 1.5 + j * 2 + s) * 1.8,
        sh = [chest[0] - 0.5, H - 4 - j * 6, s * 7],
        el = [chest[0] - 9 + j * 8 - up * 2 - sw * 7, H + 13 - j * 14 + w + up * 6, s * (17 - j * 2)],
        ha = [chest[0] + 11 + j * 6 - up * 10 + sw * (s > 0 ? 18 : -20), H + 2 - j * 24 + w * 1.4 + up * (26 + j * 14) - sw * 10, s * (14 - j * 4)];
      longArm(sh, el, ha, m, { r: 1.95, curl: up > 0.5 ? [0, 0.6, 0] : [0.4, -2.2, 0], open: 1 + up * 0.6 });
    }
    /* a head bowed under all that hair */
    at([nk[0] + 3.4, nk[1] + 5.6, 0], { rz: -0.42 - kn * 0.3 + br * 0.02, s: 5.6 }, () => {
      ball([0, 0, 0], [1, 1.16, 0.9], skin, { n: 10, m: 6 });
      tube([[0.2, -0.4, 0], [0.5, -1.2, 0]], [[0.62, 0.62], [0.3, 0.3]], skin, { n: 8, ink: -1 });
      ball([0.74, -0.62, 0], [0.34, 0.36 + up * 0.4, 0.3], VOID, { n: 7, m: 4, ink: -1 });
      ball([-0.16, 0.26, 0], [1.16, 1.12, 1.04], hair, { n: 11, m: 5, lat0: -0.1 });
      const N_ = 15;
      for (let i = 0; i < N_; i++) {
        const q = -2.7 + (i / (N_ - 1)) * 5.4,
          l = 5.4 + ((i * 7) % 5) * 0.7,
          x = Math.cos(q) * 1.02,
          z = Math.sin(q) * 0.96,
          g = Math.sin(t * 1.7 + i * 0.9) * 0.16;
        const part = Math.abs(q) < 0.24 ? 0.55 : 1;
        tube([[x * 0.7, 0.86, z * 0.7], [x * 1.1, 0.1, z * 1.1], [x * 1.05 + 0.5 + g, -l * 0.45 * part, z * 1.2], [x * 0.7 + 1.3 + g * 2, -l * part, z * 1.24]], [0.3, 0.27, 0.22, 0.03], z < -0.3 ? Body.dim(hair, 0.25) : hair, { n: 5, ink: 0.15 });
      }
      e._eyes.push(mark([1.06, 0.02, 0.34]), mark([1.06, 0.02, -0.34]));
      if (e.phase > 1) for (const z of [0.34, -0.34]) Fig.dot([1.16, 0.02, z], mat('#ff4a30', 'glow'), 4, { bias: 0.6, w: 2 });
      for (const z of [0.36, -0.3]) line([1.1, -0.1, z], [0.96, -0.9, z], mat('#7d1a18'), 3, { bias: 0.35 });
    });
  });
  Fig.end(c);
};
BDRAW.choir = function (c, e) {
  const { mat, tube, ball, line, at, VOID, mark, dot } = Fig,
    t = e.anim || 0,
    a = figMem(e),
    sing = figEase(a, 'sg', e.pat ? 1 : 0, 7),
    kn = figEase(a, 'kn', e.state === 'stagger' ? 1 : 0, 7),
    gold = mat('#9a7a40', 'metal'),
    dark = mat('#3a2f2c', 'metal'),
    flesh = mat('#6e343a', 'skin'),
    face = mat('#cfc6ac', 'bone'),
    veil = mat('#3a3340');
  e._eyes = [];
  e._fire = [];
  Fig.begin(c);
  at([0, 33, 0], { ry: -0.42 + Math.sin(t * 0.7) * 0.12, rz: Math.sin(t * 0.9) * 0.05 + kn * 0.35 }, () => {
    /* chains up into the dark */
    for (const x of [-14, 0, 14]) for (let i = 0; i < 9; i++) line([x + Math.sin(t + i * 0.4) * 0.4, 30 + i * 4 - Math.abs(x) * 0.36, 0], [x + Math.sin(t + i * 0.4) * 0.4, 33 + i * 4 - Math.abs(x) * 0.36, 0], dark, i % 2 ? 4 : 2, { w: i % 2 ? 1 : 2, bias: 0.2 });
    /* the great ring */
    const P_ = [],
      R_ = [];
    for (let i = 0; i <= 30; i++) {
      const q = (i / 30) * Math.PI * 2;
      P_.push([0, Math.sin(q) * 30, Math.cos(q) * 30]);
      R_.push([2.1, 1.7]);
    }
    const Q_ = P_.map(q => [0, q[1], q[2]]);
    /* it faces the viewer: x along the ring's width */
    const ring = Q_.map(q => [q[2], q[1], 0]);
    tube(ring, R_, gold, { n: 6, side: [0, 0, 1], cap: 0 });
    for (let i = 0; i < 16; i++) {
      const q = (i / 16) * Math.PI * 2,
        x = Math.cos(q),
        y = Math.sin(q);
      tube([[x * 30, y * 30, 1.6], [x * 30, y * 30 + 4.2, 1.6]], [0.9, 0.8], mat('#d9cba6', 'bone'), { n: 6 });
      if (i % 2 === 0) e._fire.push(mark([x * 30, y * 30 + 5.6, 1.6]));
      tube([[x * 28, y * 28, 0], [x * 15, y * 15, 0]], [0.7, 1.3], dark, { n: 5 });
    }
    /* a heart of raw flesh, and the seventh mouth in the middle of it */
    ball([0, 0, 0], [17, 16, 8], flesh, { n: 14, m: 8 });
    for (let i = 0; i < 9; i++) {
      const q = i * 0.7 + 0.3;
      line([Math.cos(q) * 7, Math.sin(q) * 7, 7.4], [Math.cos(q + 0.2) * 15, Math.sin(q + 0.2) * 14, 3.6], flesh, 1, { bias: 0.8 });
    }
    const last = e.phase > 2 ? 1 : 0.32,
      o = (2.4 + sing * 2.6 * Math.abs(Math.sin(t * 7))) * last;
    ball([0, -1, 6.4], [5.8 * (0.6 + last * 0.4), o + 0.6, 2.4], VOID, { n: 11, m: 5, ink: 0.02 });
    const bone = mat('#e2d6b0', 'bone');
    for (let i = 0; i < 7; i++) {
      const x = (-4.4 + i * 1.46) * (0.6 + last * 0.4),
        h = Math.sqrt(1 - Math.pow(x / 6, 2));
      tube([[x, -1 + (o + 0.6) * h, 8.4], [x, -1 + (o + 0.6) * h - 1.7, 8.7]], [0.62, 0.06], bone, { n: 4, ink: 0.02 });
      tube([[x + 0.6, -1 - (o + 0.6) * h, 8.4], [x + 0.6, -1 - (o + 0.6) * h + 1.5, 8.7]], [0.56, 0.06], bone, { n: 4, ink: 0.02 });
    }
    if (e.phase > 2) e._fire.push(mark([0, -1, 9]));
    /* seven who sing */
    for (let i = 0; i < 7; i++) {
      const q = (i / 7) * Math.PI * 2 + t * 0.25,
        x = Math.cos(q) * 20.5,
        y = Math.sin(q) * 18,
        m = 0.24 + sing * 0.5 * Math.abs(Math.sin(t * 7 + i)) + (1 - sing) * 0.1;
      at([x, y, 6.5], { ry: -Math.PI / 2 + 0.42 + Math.cos(q) * 0.3, rz: Math.sin(t * 1.3 + i) * 0.1, s: 4.6 }, () => {
        ball([-0.2, 0.1, 0], [1.05, 1.3, 1.08], veil, { n: 10, m: 5 });
        ball([0.24, 0, 0], [0.9, 1.12, 0.84], face, { n: 10, m: 6, ink: 0.05 });
        for (const z of [0.34, -0.34]) {
          ball([0.98, 0.26, z], [0.2, 0.13, 0.22], VOID, { n: 6, m: 3, ink: -1 });
          line([1.04, 0.14, z], [0.98, -0.5, z * 1.2], mat('#7d1a18'), 3, { bias: 0.35 });
        }
        ball([0.98, -0.52, 0], [0.24, m, 0.3], VOID, { n: 8, m: 4, ink: -1 });
        if (m > 0.4) for (const z of [-0.16, 0.02, 0.2]) dot([1.24, -0.52 + m * 0.7, z], bone, 5, { bias: 0.3 });
        if (sing > 0.5) e._fire.push(mark([1.3, -0.52, 0]));
      });
    }
    /* what hangs from it */
    for (const x of [-11, 0, 11])
      for (let j = 0; j < 9; j++) {
        const w = Math.sin(t * 2 + j * 0.6 + x) * j * 0.4;
        ball([x * 0.8 + w, -24 - Math.abs(x) * -0.3 - j * 3.1, 2], [1.7 - j * 0.1, 1.1, 1.4], bone, { n: 6, m: 3 });
        if (j < 7 && j % 2) for (const s of [-1, 1]) line([x * 0.8 + w, -24 + Math.abs(x) * 0.3 - j * 3.1, 2], [x * 0.8 + w + s * 3.4, -25.4 + Math.abs(x) * 0.3 - j * 3.1, 2.6], bone, 4, { bias: 0.4 });
      }
  });
  Fig.end(c);
};
BDRAW.tithe = function (c, e) {
  const { mat, tube, ball, box, sheet, line, at, dot, VOID, mark, poly } = Fig,
    t = e.anim || 0,
    p = e.pat && e.pat.name,
    a = figMem(e),
    hide = mat('#8f7c5e', 'skin'),
    coat = mat('#4e4336'),
    lea = mat('#3a2a1e'),
    gold = mat('#c79f48', 'metal'),
    iron = mat('#4b5056', 'metal'),
    bone = mat('#ddd0a6', 'bone'),
    w = Math.sin(t * 3) * Math.min(1, Math.abs(e.vx || 0) / 14),
    maw = figEase(a, 'mw', p === 'pull' ? 1 : p === 'volley' || p === 'rain' ? 0.6 : 0.12, 8),
    raise = figEase(a, 'rs', p && p.startsWith('slam') ? 1 : 0, 9),
    kn = figEase(a, 'kn', e.state === 'stagger' ? 1 : 0, 6);
  e._eyes = [];
  e._fire = [];
  Fig.begin(c);
  at([0, 0, 0], { ry: -0.5 }, () => {
    const dy = -kn * 16 + Math.abs(w) * 1.2;
    /* legs like gateposts */
    for (const s of [-1, 1]) {
      const q = w * s * 5,
        m = s < 0 ? Body.dim(hide) : hide;
      tube([[0, 36 + dy, s * 9], [q * 0.6 + 4 + kn * 8, 19 + dy * 0.6, s * 10.5], [q - 1 - kn * 4, 5, s * 10]], [8.4, 7, 5.6], m, { n: 9 });
      tube([[q - 1 - kn * 4, 12, s * 10], [q - 1 - kn * 4, 4, s * 10]], [6.8, 6.6], s < 0 ? Body.dim(lea) : lea, { n: 9 });
      tube([[q - 5 - kn * 4, 2.4, s * 10], [q + 3 - kn * 4, 2.8, s * 10.6], [q + 10 - kn * 4, 1.8, s * 11.4]], [[4.8, 2.6], [5, 3], [3.4, 1.8]], s < 0 ? Body.dim(lea) : lea, { n: 9 });
    }
    /* a belly, a coat that no longer meets across it */
    const B0 = 50 + dy;
    ball([3, B0, 0], [22, 22, 20], hide, { n: 16, m: 9 });
    ball([-3, B0 + 21, 0], [18, 15, 20], hide, { n: 14, m: 7, ink: 0.3 });
    line([24.4, B0 - 3, 4], [24.6, B0 - 5.4, 5], VOID, 0, { bias: 1, w: 2 });
    const rows = [];
    for (let i = 0; i <= 7; i++) {
      const k = i / 7,
        r = [],
        y = B0 + 33 - k * 58,
        R_ = i < 2 ? 15 + i * 4.5 : 22.4 + Math.sin(k * 3) * 1.2;
      for (let j = 0; j <= 18; j++) {
        const q = 0.62 + (j / 18) * (Math.PI * 2 - 1.24);
        r.push([Math.cos(q) * R_ * (i < 2 ? 0.8 : 1) - 1 + (i < 3 ? -2 : 0), y, Math.sin(q) * R_ * (i < 2 ? 1.05 : 0.96)]);
      }
      rows.push(r);
    }
    sheet(rows, coat, { rag: 7, seed: 5, back: Body.dim(coat, 0.5), flip: true, ink: 0.3 });
    for (const j of [0, 18]) for (let i = 0; i < 7; i++) line(rows[i][j], rows[i + 1][j], gold, 3, { bias: 0.6, w: 2 });
    /* belts of coin and paper */
    tube([[2, B0 - 15, 0], [2, B0 - 11.4, 0]], [[21, 22], [21.6, 22.8]], lea, { n: 18, ink: 0.05, cap: 0 });
    box([24.4, B0 - 16, 0], [1.4, 6, 7], gold, { ink: 0.05 });
    for (let i = 0; i < 9; i++) {
      const q = -1.2 + i * 0.3;
      ball([2 + Math.cos(q) * 23, B0 - 13, Math.sin(q) * 21.6], [0.9, 1.6, 1.6], gold, { n: 7, m: 3, ink: 0.05 });
    }
    for (const [q, l] of [[0.75, 13], [1.05, 17], [1.4, 11]]) {
      const x = 2 + Math.cos(q) * 23,
        z = Math.sin(q) * 21.8;
      sheet([0, 1, 2, 3].map(i => [[x - 1.6, B0 - 16 - (i / 3) * l, z + 0.6 + Math.sin(t * 2 + i) * 0.4], [x + 2.2, B0 - 16 - (i / 3) * l, z - 0.4 + Math.sin(t * 2 + i) * 0.4]]), mat('#d6c9a4', 'bone'), { rag: 1.4, ink: 0.05 });
      for (let i = 1; i < 4; i++) line([x - 1, B0 - 17 - i * 3, z + 1], [x + 1.6, B0 - 17 - i * 3, z + 0.4], VOID, 0, { bias: 0.8 });
      ball([x + 0.4, B0 - 16 - l + 1, z + 0.8], [1.3, 1.3, 0.6], mat('#a3211f'), { n: 7, m: 3, ink: 0.02 });
    }
    /* the cage he carries them in */
    at([-23, B0 + 14, -3], { rz: 0.1 + w * 0.04 }, () => {
      box([0, 0, 0], [24, 3, 24], iron);
      box([0, 38, 0], [25, 3, 25], iron);
      tube([[-6, 41, 0], [0, 47, 0], [6, 41, 0]], [1.1, 1.1, 1.1], iron, { n: 5 });
      for (const [x, y, q] of [[-4, 6, 0.4], [4, 5, -0.5], [1, 16, 0.1], [-5, 17, -0.3]]) {
        at([x, y, 4], { ry: -0.9 + q, rz: q * 0.5, s: 3.4 }, () => Body.H.skull(bone));
        tube([[x, y - 3, 4], [x + q * 4, y - 8, 4]], [1.1, 0.9], bone, { n: 5 });
      }
      for (const z of [-1, 1]) tube([[2, 22, z * 6 + 4], [8, 26, 12.6], [10, 24 - z * 3, 15]], [0.9, 0.7, 0.5], mat('#a9a392', 'skin'), { n: 5 });
      for (let i = 0; i <= 6; i++) for (const [ax, z] of [[1, 12], [1, -12], [0, 12]]) {
        const q = -11 + i * 3.7,
          x = ax ? q : 12,
          zz = ax ? z : q;
        tube([[x, 2.6, zz], [x, 38.4, zz]], [0.55, 0.55], iron, { n: 5, ink: 0.2 });
      }
      box([0, 20, 0], [25, 1.4, 25], iron, { ink: 0.05 });
      line([12.8, 41, 6], [12.8, 30, 6], iron, 4);
      ball([12.8, 28.6, 6], [1.6, 2.2, 1.6], mat('#ffb347', 'glow'), { n: 7, m: 4 });
      e._fire.push(mark([12.8, 28.6, 6]));
    });
    /* straps over the shoulder */
    for (const s of [-1, 1]) tube([[-16, B0 + 34, s * 10], [-2, B0 + 37, s * 12], [10, B0 + 28, s * 13], [16, B0 + 14, s * 13]], [[2.4, 1], [2.4, 1], [2.4, 1], [2.2, 0.9]], lea, { n: 6, ink: 0.1 });
    /* the far arm drags the chain, the near one collects */
    const h1 = [28 + raise * -8, B0 - 4 + raise * 38, -13],
      h0 = [27 + maw * 8, B0 + 4 + maw * 6, 15];
    longArm([0, B0 + 28, -18], [13 - raise * 12, B0 + 10 + raise * 34, -23], h1, Body.dim(hide), { r: 5, curl: [1, -4, 0] });
    e._hand = Fig.world(h1);
    longArm([0, B0 + 28, 18], [14, B0 + 8 - maw * 2, 25], h0, hide, { r: 5, curl: [2, 3, 0], open: 1.2 });
    tube([[-1, B0 + 32, 18], [9, B0 + 16, 23]], [8, 6.4], coat, { n: 9, cap: 0, inside: VOID });
    /* a small head sunk in its own neck, and a very large mouth */
    at([12, B0 + 38, 0], { rz: -0.12 + maw * 0.22 - kn * 0.4, ry: -0.1, s: 9.4 }, () => {
      ball([0, 0.1, 0], [1.02, 0.98, 1.0], hide, { n: 12, m: 7 });
      ball([-0.4, -0.7, 0], [1.1, 0.7, 1.2], hide, { n: 11, m: 5, ink: 0.1 });
      /* jaw */
      at([0.1, -0.34, 0], { rz: -maw * 0.75 }, () => {
        tube([[-0.1, -0.12, 0], [0.7, -0.2, 0], [1.24, -0.1, 0]], [[1.0, 0.42], [0.94, 0.4], [0.6, 0.24]], hide, { n: 10, ink: 0.05 });
        for (let i = 0; i < 6; i++) tube([[1.02 - Math.abs(i - 2.5) * 0.12, 0.08, -0.62 + i * 0.25], [1.06 - Math.abs(i - 2.5) * 0.12, 0.3, -0.62 + i * 0.25]], [0.12, 0.05], i % 3 === 1 ? gold : bone, { n: 4, ink: 0.02 });
      });
      ball([0.6, -0.34 - maw * 0.2, 0], [0.62, 0.14 + maw * 0.46, 0.74], VOID, { n: 9, m: 5, ink: -1 });
      for (let i = 0; i < 6; i++) tube([[1.06 - Math.abs(i - 2.5) * 0.12, -0.2, -0.62 + i * 0.25], [1.08 - Math.abs(i - 2.5) * 0.12, -0.44, -0.62 + i * 0.25]], [0.12, 0.05], i % 4 === 2 ? gold : bone, { n: 4, ink: 0.02 });
      line([1.0, 0.44, -0.5], [0.76, 0.36, 0.86], hide, 0, { bias: 0.25, w: 2 });
      const eye = mat('#ffd070', 'glow');
      for (const z of [0.46, -0.36]) {
        ball([0.86, 0.24, z], [0.18, 0.14, 0.2], VOID, { n: 6, m: 3, ink: -1 });
        dot([1.04, 0.26, z], eye, 4, { bias: 0.6, w: 2 });
        e._eyes.push(mark([1.04, 0.26, z]));
      }
      tube([[0.98, 0.18, 0.05], [1.3, -0.06, 0.05]], [0.18, 0.2], hide, { n: 6, ink: 0.05 });
      ball([0, 0.36, 0], [1.1, 0.86, 1.08], lea, { n: 11, m: 4, lat0: 0.02 });
      tube([[0, 0.34, 0], [0, 0.54, 0]], [[1.1, 1.14], [1.04, 1.08]], gold, { n: 12, ink: 0.02, cap: 0 });
      for (const z of [1.0, -0.96]) tube([[0, 0.3, z], [-0.1, -0.5, z * 1.1]], [0.4, 0.2], z < 0 ? Body.dim(lea) : lea, { n: 6 });
    });
  });
  Fig.end(c);
};
BDRAW.saint = function (c, e) {
  const F = Fig,
    { mat, tube, line, dot, ball, at, poly, sheet, mark, VOID } = F,
    B = Body,
    t = e.anim || 0,
    a = figMem(e),
    st = bossBeat(e),
    raw = mat('#a04a42', 'skin'),
    fat = mat('#cfa98a', 'skin'),
    robe = mat('#c4bfae'),
    gold = mat('#c99f48', 'metal'),
    steel = mat('#8b9698', 'metal');
  c.save();
  c.globalAlpha *= e.alpha == null ? 1 : e.alpha;
  e._eyes = [];
  e._fire = [];
  const up = figEase(a, 'up', st === 'cast' || st === 'wind' ? 1 : 0, 6),
    kn = figEase(a, 'kn', st === 'kneel' ? 1 : 0, 6),
    h = 82,
    u = h / 30,
    bob = Math.sin(t * 1.4) * 1.6;
  const D = { h, b: 0.94, arm: 0.2, hd: 0.94 },
    J = {
      yaw: 0.78,
      lean: 0.02 + kn * 0.4,
      nod: 0.1 + kn * 0.5,
      x: 0,
      y: h * 0.487 + 6 + bob - kn * 12,
      feet: [[-2, 5 + bob, -1.1], [3, 8 + bob, -1.1]],
      hands: [[-22 + up * 6, h * (0.68 + up * 0.28) + bob - kn * 22, 15], [23 - up * 6, h * (0.68 + up * 0.28) + bob - kn * 22, -15]],
      elbow: [[-0.2, -1, 0.3], [0.2, -1, -0.3]],
    },
    S = B.skel(D, J);
  F.begin(c);
  /* a halo of knives */
  const H0 = [S.hd[0] - 3, S.hd[1], S.hd[2] - 6];
  const ring = [];
  for (let i = 0; i <= 26; i++) {
    const q = (i / 26) * Math.PI * 2;
    ring.push([H0[0] + Math.cos(q) * 15, H0[1] + Math.sin(q) * 15, H0[2]]);
  }
  tube(ring, ring.map(() => 0.7), gold, { n: 5, cap: 0 });
  for (let i = 0; i < 14; i++) {
    const q = (i / 14) * Math.PI * 2 + t * 0.3,
      x = Math.cos(q),
      y = Math.sin(q),
      o = up * 3 * Math.abs(Math.sin(t * 4 + i));
    at([H0[0] + x * (17 + o), H0[1] + y * (17 + o), H0[2]], { rz: q }, () => {
      tube([[0, 0, 0], [2.6, 0, 0]], [0.5, 0.5], gold, { n: 5 });
      Arms.blade(2.6, 11, 1.0, steel);
    });
  }
  e._halo = F.mark(H0);
  /* the robe pinned to it */
  for (const i of [1, 0]) B.boot(S, i, raw, { hi: 0.3, k: 0.8 });
  B.torso(S, raw, { w: [2.0, 1.7, 2.6, 2.7], dp: [1.5, 1.2, 1.9, 1.3] });
  B.skirt(S, robe, 14.6, { flare: 1.95, rag: 3.4, seed: 3, wave: 1.5, rows: 5, n: 16, w: 2.4, dp: 1.9, top: 1.6, sway: Math.sin(t * 1.1) * 1.4 * u - clamp((e.vx || 0) * 0.02, -3, 3) });
  B.belt(S, gold, gold, { h: 0.4 });
  /* muscle, rib and breastbone */
  for (let i = 0; i < 6; i++) {
    line(B.onChest(S, 0.92 - i * 0.1, 0.05, 0.12), B.onChest(S, 0.96 - i * 0.1, 0.86, 0.12), fat, 4, { bias: 1.4, w: 2 });
    line(B.onChest(S, 0.92 - i * 0.1, -0.05, 0.12), B.onChest(S, 0.96 - i * 0.1, -0.86, 0.12), fat, 3, { bias: 1.4, w: 2 });
    line(B.onChest(S, 0.88 - i * 0.1, -0.7, 0.1), B.onChest(S, 0.88 - i * 0.1, 0.7, 0.1), raw, 0, { bias: 1.2 });
  }
  line(B.onChest(S, 0.96, 0, 0.16), B.onChest(S, 0.4, 0, 0.16), fat, 5, { bias: 1.8, w: 2 });
  /* its own skin, worn as a stole and hung from the arms */
  for (const i of [1, 0]) {
    const s = i ? -1 : 1,
      m = i ? B.dim(fat) : fat;
    B.arm(S, i, raw, [1.15, 0.92, 0.66]);
    line(B.add(S.sh[i], [0, 0, s * 2]), B.add(S.el[i], [0, 0, 2]), fat, 3, { bias: 1.6 });
    line(B.add(S.el[i], [0, 0, 2]), B.add(S.ha[i], [0, 0, 1.4]), fat, 3, { bias: 1.4 });
    const rows = [];
    for (let k = 0; k < 4; k++) {
      const r = [];
      for (let j = 0; j <= 6; j++) {
        const q = j / 6,
          p = q < 0.5 ? B.mix(S.sh[i], S.el[i], q * 2) : B.mix(S.el[i], S.ha[i], q * 2 - 1);
        r.push([p[0] + Math.sin(t * 2 + j + k) * 0.5 * k, p[1] - 1.6 - k * (3 + ((j * 5) % 3)), p[2]]);
      }
      rows.push(r);
    }
    sheet(rows, m, { rag: 6, seed: i * 4 + 2, ink: 0.3 });
    const d = B.unit(B.sub(S.ha[i], S.el[i]));
    ball(B.add(S.ha[i], d, 1.4), [2, 1.8, 1.8], i ? B.dim(raw) : raw, { n: 7, m: 4 });
    for (let j = 0; j < 5; j++) tube([B.add(S.ha[i], d, 2), [S.ha[i][0] + d[0] * 5 + (j - 2) * 0.7, S.ha[i][1] + d[1] * 5 + 1 + (j % 2), S.ha[i][2] + d[2] * 5 + (j - 2) * 0.5], [S.ha[i][0] + d[0] * 7.4 + (j - 2) * 1.5, S.ha[i][1] + d[1] * 7 + 3.4, S.ha[i][2] + d[2] * 6]], [0.6, 0.5, 0.06], i ? B.dim(raw) : raw, { n: 5 });
  }
  B.neck(S, raw);
  B.mantle(S, robe, { l: 3, w: 3.6, dp: 2.5, rag: 1.4 });
  B.mantle(S, gold, { l: 0.7, w: 1.9, dp: 1.6 });
  B.inHead(S, () => {
    ball([-0.1, 0.12, 0], [1, 1.1, 0.9], raw, { n: 10, m: 6 });
    ball([0.2, 0.04, 0], [0.9, 1.08, 0.82], gold, { n: 11, m: 7, ink: 0.02 });
    tube([[1.02, 0.16, 0], [1.22, -0.2, 0]], [0.12, 0.17], gold, { n: 5, ink: 0.02 });
    const eye = mat('#fff2cc', 'glow');
    for (const z of [0.34, -0.3]) {
      line([1.1, 0.18, z - 0.14], [1.04, 0.18, z + 0.14], e.phase > 1 ? eye : VOID, e.phase > 1 ? 5 : 0, { bias: 0.4, w: 2 });
      e._eyes.push(mark([1.1, 0.18, z]));
      line([1.08, 0.06, z], [0.98, -0.5, z * 1.1], gold, 1, { bias: 0.35 });
    }
    line([1.06, -0.5, -0.16], [0.94, -0.5, 0.3], VOID, 0, { bias: 0.35 });
    if (e.phase > 2) for (const [q, r] of [[[0.7, 1.0, 0.3], [1.02, 0.4, 0.2]], [[1.02, 0.4, 0.2], [0.9, -0.3, 0.52]], [[1.02, 0.4, 0.2], [1.02, 0.0, -0.4]]]) line(q, r, mat('#ff4a30', 'glow'), 3, { bias: 0.5 });
    H_rays(gold);
  });
  F.end(c);
  c.restore();
};
/* the rays on the saint's mask */
function H_rays(m) {
  for (let i = 0; i < 7; i++) {
    const q = 0.2 + (i / 6) * 2.7;
    Fig.tube([[Math.cos(q) * 0.7 - 0.05, Math.sin(q) * 0.9 + 0.2, 0], [Math.cos(q) * (1.6 + (i % 2) * 0.4) - 0.1, Math.sin(q) * (1.8 + (i % 2) * 0.4) + 0.2, 0]], [0.2, 0.03], m, { n: 4, ink: 0.05 });
  }
}
BDRAW.count = function (c, e) {
  if (e.phase < 2) return drawGentry(c, e, BOSS_D.count);
  /* the Crowned Wound: what the crown was sitting on */
  const { mat, tube, ball, line, at, VOID, mark } = Fig,
    t = e.anim || 0,
    a = figMem(e),
    flesh = mat('#7a2c2a', 'skin'),
    deep = mat('#4a1416', 'skin'),
    bone = mat('#d3c6a0', 'bone'),
    white = mat('#d9cfb8', 'skin'),
    kn = e.state === 'stagger',
    open = figEase(a, 'op', kn ? 0.34 : 0.74 + 0.22 * Math.sin(t * 0.8), 8),
    look = clamp(((P.x - e.x) * (e.face || 1)) / 200, -1, 1);
  e._eyes = [];
  e._fire = [];
  Fig.begin(c);
  /* roots that feel about for the floor */
  for (let i = 0; i < 9; i++) {
    const x = -30 + i * 7.5,
      s = i % 2 ? 1 : -1,
      z = s * 6,
      m = s < 0 ? Body.dim(deep, 0.2) : deep,
      p = [];
    for (let j = 0; j <= 6; j++) {
      const k = j / 6;
      p.push([x + Math.sin(t * 1.8 + i + j * 0.7) * 7 * k + (i - 4) * 2 * k, 24 - k * (44 + ((i * 7) % 11)), z * (1 - k * 0.5)]);
    }
    tube(p, [3.6, 3, 2.5, 2, 1.5, 0.9, 0.06], m, { n: 7 });
  }
  /* lids */
  ball([0, 38, 0], [40, 28, 17], flesh, { n: 20, m: 10 });
  for (let i = 0; i < 15; i++) {
    const q = (i / 15) * Math.PI * 2 + 0.1;
    line([Math.cos(q) * 31, 38 + Math.sin(q) * 21, 11], [Math.cos(q + 0.12) * 39, 38 + Math.sin(q + 0.12) * 27, 3], flesh, 1, { bias: 1.6, w: 1 });
  }
  ball([0, 38, 9.6], [32.6, 19.6 * open + 1.6, 9.4], deep, { n: 20, m: 8, ink: 0.02 });
  ball([0, 38, 10.6], [30, 18 * open, 10], white, { n: 20, m: 9, ink: 0.02 });
  /* veins across the white of it */
  const red = mat('#a02a24');
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * Math.PI * 2 + 0.2,
      c1 = Math.cos(q),
      s1 = Math.sin(q) * open;
    line([c1 * 28, 38 + s1 * 16.6, 13], [c1 * 20 + Math.sin(i * 5) * 2, 38 + s1 * 12, 18], red, 2, { bias: 1.4 });
    line([c1 * 20 + Math.sin(i * 5) * 2, 38 + s1 * 12, 18], [c1 * 14 + look * 8, 38 + s1 * 8, 20], red, 3, { bias: 1.4 });
  }
  /* the iris is painted by light (drawBoss); this is the pit behind it */
  ball([look * 10, 38, 17.6], [12, Math.min(12, 18 * open), 5], mat('#2a0608'), { n: 14, m: 6, ink: 0.02 });
  /* lashes of bone, a crown grown into the brow */
  for (let i = 0; i < 11; i++) {
    const q = 0.36 + (i / 10) * 2.42,
      x = Math.cos(q),
      y = Math.sin(q);
    tube([[x * 31, 38 + y * 20 * open + 2, 13], [x * 36, 38 + y * 24 * open + 1, 18]], [0.9, 0.05], bone, { n: 5 });
  }
  const gold = mat('#c79f48', 'metal');
  for (let i = 0; i < 9; i++) {
    const x = -29 + i * 7.2,
      y = 38 + 26 * Math.sqrt(1 - Math.pow(x / 40, 2)),
      l = 12 + ((i * 13) % 12);
    tube([[x, y - 3, 1], [x + (x > 0 ? 1.6 : -1.6), y + l * 0.55, 1], [x * 1.12, y + l, 0]], [3, 2, 0.06], bone, { n: 6 });
    tube([[x, y - 0.8, 1], [x + (x > 0 ? 0.3 : -0.3), y + 1.4, 1]], [3.3, 3.1], gold, { n: 7, ink: 0.05 });
  }
  /* small hands that hold the lids open */
  const skin = mat('#b9a58c', 'skin');
  for (const [x, s] of [[-17, 1], [6, 1], [19, 1], [-8, -1], [14, -1], [-22, -1]]) {
    const y = 38 + s * 18 * open * Math.sqrt(1 - Math.pow(x / 32, 2)),
      w = Math.sin(t * 2 + x) * 0.8;
    tube([[x + w, y + s * 7, 16], [x, y + s * 1.4, 19.6]], [1.8, 1.3], skin, { n: 6 });
    for (let j = 0; j < 4; j++) tube([[x - 1.5 + j, y + s * 1.6, 20], [x - 1.9 + j * 1.25, y - s * 2.4, 21]], [0.55, 0.3], skin, { n: 4, ink: 0.05 });
  }
  Fig.end(c);
};

/* ---------- what reaches across the arena: the Mother's falling hand, the Collector's ball and chain ---------- */
function bossReach(e, F) {
  if (e.dead || (e.kind !== 'mother' && e.kind !== 'tithe')) return;
  const p = e.pat,
    f = e.face || 1,
    put = fn => {
      ctx.save();
      ctx.translate(Math.round((e.x - camR.x) * RES) / RES, Math.round((e.y - camR.y) * RES) / RES);
      ctx.scale(f, 1);
      Fig.begin(ctx);
      fn();
      Fig.end(ctx, { edge: 2 });
      ctx.restore();
    };
  if (e.kind === 'mother') {
    if (!p || !p.name.startsWith('slam')) return;
    const since = p.slamT != null ? p.t - p.slamT : 9,
      down = since < 0.4,
      tx = ((down && p.hitX != null ? p.hitX : p.tx) - e.x) * f,
      a = figMem(e),
      y = figEase(a, 'sy', down ? 5 : 84 + Math.sin(p.t * 9) * 3, down ? 40 : 7),
      x = figEase(a, 'sx', tx, 12);
    put(() => {
      const s = [4, 74, 6],
        el = [lerp(s[0], x, 0.42), Math.max(96, y + 34) + Math.abs(x) * 0.06, 9];
      longArm(s, el, [x, y + 6, 6], Fig.mat('#a9a392', 'skin'), { r: 2.7, open: down ? 1.5 : 0.9, curl: down ? [0.6, -0.6, 0] : [0.4, -3, 0] });
    });
    return;
  }
  let bx = e.x + f * 36,
    by = F - 7;
  if (p && p.name.startsWith('slam')) {
    const since = p.slamT != null ? p.t - p.slamT : 9;
    if (since < 0.4) bx = p.hitX;
    else {
      bx = lerp(e.x + f * 20, p.tx, 0.3);
      by = e.y - 120;
    }
  } else if (p && p.name === 'sweep' && p.go) {
    const w = fx.find(q => q.x != null && q.haz && q.upd);
    if (w) {
      bx = w.x;
      by = F - 10;
    }
  }
  const a = figMem(e),
    x = figEase(a, 'cx', (bx - e.x) * f, 26),
    y = figEase(a, 'cy', e.y - by, 26),
    h = e._hand || [28, 46, -13],
    iron = Fig.mat('#4b5056', 'metal');
  put(() => {
    const n = Math.max(6, Math.round(Math.hypot(x - h[0], y - h[1]) / 5));
    let q = null;
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        c = [lerp(h[0], x, k), lerp(h[1], y, k) - Math.sin(k * Math.PI) * 11, -6];
      if (q) Fig.tube([q, c], i % 2 ? [[0.55, 1.15], [0.55, 1.15]] : [[1.15, 0.55], [1.15, 0.55]], iron, { n: 6, ink: 0.05 });
      q = c;
    }
    Fig.ball([x, y, -4], 7, iron, { n: 12, m: 7 });
    for (let i = 0; i < 14; i++) {
      const t = i * 2.4,
        v = 1 - (i / 13) * 2,
        r = Math.sqrt(1 - v * v),
        d = [Math.cos(t) * r, v, Math.sin(t) * r];
      Fig.tube([[x + d[0] * 6, y + d[1] * 6, -4 + d[2] * 6], [x + d[0] * 10.4, y + d[1] * 10.4, -4 + d[2] * 10.4]], [1.5, 0.05], iron, { n: 5 });
    }
  });
}
