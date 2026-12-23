'use strict';
/* ===== Chests: every one looks like it is worth opening =====
   0 Coffer     iron-bound oak
   1 Reliquary  gilt, glowing panels, two candles on the lid
   2 Boss chest black iron, twice the size, a crowned skull and runes that pulse; an elite's burns gold
   4 the Hollow Reliquary, white stone mended with gold
   Coffers and reliquaries carry a mark on the front: weapon, armour or jewel (loot/chest-kinds.js).
   A scene can ask for more (story/cinema/hoard.js): lid 0..1, chains: [seconds since each snapped, less than 0 is whole],
   fall: how far the skull has dropped off the front. */
const CHEST_M = (() => {
  const { mat } = Fig;
  return {
    0: { wood: mat('#6b4728'), band: mat('#5d626b', 'metal'), lock: mat('#a7abb2', 'metal'), k: 0.98 },
    1: { wood: mat('#3a302c'), band: mat('#b98f3e', 'metal'), lock: mat('#e0bd62', 'metal'), k: 1.06 },
    2: { wood: mat('#242027', 'metal'), band: mat('#c8a040', 'metal'), lock: mat('#c8a040', 'metal'), k: 1.62 },
    '2e': { wood: mat('#2b2426', 'metal'), band: mat('#ecc868', 'metal'), lock: mat('#ffe39a', 'metal'), k: 1.7 },
    4: { wood: mat('#b3ada0', 'bone'), band: mat('#c89a30', 'metal'), lock: mat('#f0cc68', 'metal'), k: 1.12 },
  };
})();
function chestFigure(c, ch) {
  const F = Fig,
    { mat, line, dot, ball, tube, box, poly, at } = F,
    t = typeof time === 'undefined' ? 0 : time,
    tr = ch.tier,
    M = CHEST_M[tr === 2 && ch.elite ? '2e' : tr] || CHEST_M[0],
    o = ch.lid != null ? ch.lid : ch.open && !ch.shut ? 1 : 0;
  F.begin(c);
  at([0, 0, 0], { ry: -1.12, s: M.k }, () => {
    Beasts.coffer({ wood: M.wood, band: M.band, lock: M.lock, open: o * 0.92 });
    if (o > 0.06) {
      /* what was in it still glows */
      box([0, 8.8, 0], [11.4, 0.7, 15], mat(tr === 2 ? '#ffb050' : '#c98a3a', 'glow'), { ink: -1 });
      for (let i = 0; i < 6; i++) ball([-3 + (i % 3) * 3, 9.6, -5 + i * 2], [1.4, 0.7, 1.4], mat('#e8c25a', 'metal'), { n: 6, m: 3, ink: 0.05 });
    }
    if (tr === 1 || tr === 4) {
      const g = tr === 1 ? mat(Math.sin(t * 3) > 0 ? '#d8602e' : '#b8461f', 'glow') : mat('#5a7fb0', 'glow');
      for (const z of [-3.6, 3.6]) {
        poly([[6.62, 2.4, z - 2], [6.62, 2.4, z + 2], [6.62, 7.2, z + 2], [6.62, 7.2, z - 2]], g, { ink: 0.02 });
        line([6.8, 2.6, z], [6.8, 7, z], M.band, 4, { bias: 0.4 });
        line([6.8, 4.8, z - 2], [6.8, 4.8, z + 2], M.band, 4, { bias: 0.4 });
      }
      if (tr === 1 && !o)
        for (const z of [-6, 6]) {
          tube([[0, 14.4, z], [0, 17.4, z]], [0.65, 0.6], mat('#d9cba6', 'bone'), { n: 6 });
          at([0, 17.2, z], {}, () => Arms.fire(0, 0, 0.62, t + z));
        }
    }
    if (tr === 4) for (const [a, b] of [[[6.7, 1.4, -7], [6.7, 6, -5]], [[6.7, 6, -5], [6.7, 8.4, -7.6]], [[6.7, 2, 7.4], [6.7, 7, 5.6]], [[2, 14.2, -4], [6, 11, -2]], [[2, 14.2, 5], [6, 11, 7]]]) line(a, b, M.lock, 4, { bias: 0.5 });
    if (tr === 2) {
      const rune = mat(ch.elite ? '#ffe8a0' : '#ff3a2a', 'glow'),
        dim = mat(ch.elite ? '#a07a3a' : '#7a1410', 'glow');
      for (let i = 0; i < 7; i++) dot([6.8, 1.9, -6.6 + i * 2.2], Math.sin(t * 3 - i * 0.7) > -0.1 ? rune : dim, 3, { w: 2, bias: 0.5 });
      if (!o || ch.fall) {
        const d = ch.fall || 0;
        at([6.6 + Math.min(4, d * 0.6), Math.max(1.6, 7.6 - d), d * 0.12], { s: 2.5, rz: -0.06 - d * 0.16 }, () => {
          Body.H.skull(mat('#d3c6a0', 'bone'), { eye: rune });
          Body.H.crown(M.band, { y: 0.92, r: 1.05, h: 0.9 });
        });
        for (const z of [-7, 7]) tube([[0, 14.2, z], [0, 17.4, z]], [1.1, 0.05], M.band, { n: 5 });
      }
    }
    if (ch.chains) ch.chains.forEach((s, i) => chestChain(i ? 1 : -1, s, i));
    /* its mark */
    const k = (tr === 0 || tr === 1) && ch.x != null && !o && typeof chestKind === 'function' ? chestKind(ch) : null;
    if (k) {
      const ic = CK_ICON[k];
      box([7.0, 1.6, 0], [0.5, 6.4, 6.6], mat('#2a1c12'), { ink: 0.02 });
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 5; x++) {
          const q = ic.px[y][x];
          if (q === '.') continue;
          const z = 2.6 - x * 1.04,
            yy = 7.2 - y * 1.04;
          poly([[7.4, yy, z], [7.4, yy, z - 1.04], [7.4, yy - 1.04, z - 1.04], [7.4, yy - 1.04, z]], mat(ic.c[q], 'glow'), { v: 0.6, ink: -1 });
        }
    }
  });
  F.end(c);
}
/* a chain from the back of the lid, over the front and under, from one side (q) to the other. s: seconds since it broke */
const CHAIN_LINK = [[-1.2, 0.5], [-0.6, 0.8], [0.6, 0.8], [1.2, 0.5], [1.2, -0.5], [0.6, -0.8], [-0.6, -0.8], [-1.2, -0.5], [-1.2, 0.5]].map(p => [p[0], p[1], 0]);
function chestChain(q, s, sd) {
  const F = Fig,
    m = F.mat('#8b8c96', 'metal'),
    P_ = [[-6, 13.4, -8.6 * q], [3.6, 14, -7.6 * q], [7.7, 9.4, -3.6 * q], [8, 6.2, 0], [7.8, 3.4, 3.6 * q], [7.6, 0.8, 7.2 * q], [6.6, 0.4, 9 * q]],
    len = P_.slice(1).map((p, i) => Math.hypot(p[0] - P_[i][0], p[1] - P_[i][1], p[2] - P_[i][2])),
    all = len.reduce((a, b) => a + b),
    n = Math.round(all / 1.75);
  for (let i = 0; i < n; i++) {
    let d = ((i + 0.5) / n) * all,
      j = 0;
    while (j < len.length - 1 && d > len[j]) d -= len[j++];
    const a = P_[j],
      b = P_[j + 1],
      k = d / len[j],
      p = [0, 1, 2].map(v => a[v] + (b[v] - a[v]) * k),
      f = [0, 1, 2].map(v => (b[v] - a[v]) / len[j]);
    let spin = (i % 2) * 1.4;
    if (s > 0) {
      /* it parts in the middle and the links go everywhere */
      const h = v => { const w = Math.sin((i + 1) * 12.9 + v * 78.2 + sd * 37.7) * 43758.5; return w - Math.floor(w); },
        c = 1 - Math.min(1, Math.abs(i / n - 0.5) * 2.4);
      p[0] += (10 + 46 * h(1) * (0.4 + c)) * s;
      p[1] = Math.max(0.5, p[1] + (8 + 34 * h(2) * (0.3 + c)) * s - 70 * s * s);
      p[2] += (h(3) - 0.5) * 70 * s + (i / n - 0.5) * q * 40 * s;
      spin += (h(4) - 0.5) * 30 * Math.min(s, 0.8);
    }
    const u = [-f[1], f[0], 0],
      ul = Math.hypot(...u) || 1,
      U = [u[0] / ul, u[1] / ul, 0],
      r = [f[1] * U[2] - f[2] * U[1], f[2] * U[0] - f[0] * U[2], f[0] * U[1] - f[1] * U[0]],
      c = Math.cos(spin),
      z = Math.sin(spin),
      V = [0, 1, 2].map(v => U[v] * c + r[v] * z);
    F.at(p, { f, u: V, r: [f[1] * V[2] - f[2] * V[1], f[2] * V[0] - f[0] * V[2], f[0] * V[1] - f[1] * V[0]] }, () => F.tube(CHAIN_LINK, CHAIN_LINK.map(() => 0.34), m, { n: 5, cap: 0, ink: 0.12 }));
  }
}
/* in the world a chest is a picture that changes a few times a second, not every frame */
const STILLS = new Map();
function figStill(key, n, fn) {
  let s = STILLS.get(key);
  if (!s) {
    if (STILLS.size > 60) STILLS.delete(STILLS.keys().next().value);
    const cv = document.createElement('canvas');
    cv.width = cv.height = n * RES;
    const g = cv.getContext('2d');
    g.setTransform(RES, 0, 0, RES, (n / 2) * RES, n * 0.75 * RES);
    fn(g);
    s = cv;
    STILLS.set(key, s);
  }
  return s;
}
function drawChest(c, ch) {
  const big = c.canvas !== SCRS.s;
  if (big) return chestFigure(c, ch);
  const k = ch.x != null && (ch.tier === 0 || ch.tier === 1) && typeof chestKind === 'function' ? chestKind(ch) : '',
    live = ch.tier === 0 ? 0 : Math.floor(time * 8) % 16;
  c.drawImage(
    figStill(`chest|${ch.tier}|${ch.open && !ch.shut ? 1 : 0}|${ch.elite ? 1 : 0}|${k}|${live}`, 96, g => chestFigure(g, ch)),
    -48,
    -72,
    96,
    96
  );
}
