'use strict';
/* ===== Visions: what comes when the dice are kind =====
   Two figures too big for the game's own stage, for loot/jackpot.js: a winged saint who comes down in a shaft of light, and
   the thing from under the floor. Modelled like everyone else and facing the viewer; x runs across, y up, z toward you. */
const Visions = (() => {
  const { mat, tube, ball, box, line, dot, at, sheet, VOID } = Fig;
  const M = {
    robe: mat('#6d6272'),
    robeIn: mat('#2b2230'),
    veil: mat('#cfc4ac'),
    gold: mat('#d6a948', 'metal'),
    goldD: mat('#8e6c2c', 'metal'),
    light: mat('#fff0c0', 'glow'),
    tear: mat('#c8161c', 'glow'),
    bone: mat('#d8ccb0', 'bone'),
    boneD: mat('#a39476', 'bone'),
    old: mat('#8d7d62', 'bone'),
    feather: mat('#e6dcc4', 'bone'),
    featherD: mat('#b5a88e', 'bone'),
    quill: mat('#7f7260', 'bone'),
    skin: mat('#cbb392', 'skin'),
    hide: mat('#3a2a30', 'fur'),
    hideD: mat('#241a20', 'fur'),
    gum: mat('#6d1a1e', 'skin'),
    maw: mat('#1a0406', 'void'),
    hot: mat('#ff5a2c', 'glow'),
    hotter: mat('#ffd27a', 'glow'),
    violet: mat('#c06aff', 'glow'),
    iron: mat('#6a6872', 'metal'),
  };
  const mir = (p, s) => [p[0] * s, p[1], p[2]];
  /* one feather from a to b, w across at its widest, lying in the picture's plane */
  function feather(a, b, w, m, z = 0) {
    const c = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * 0.55),
      d = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * 0.86);
    c[2] += z;
    d[2] += z;
    tube([a, c, d, b], [[w * 0.35, 0.22], [w * 0.5, 0.3], [w * 0.42, 0.22], [0.05, 0.05]], m, { n: 5, side: [-(b[1] - a[1]), b[0] - a[0], 0], ink: 0.12 });
    line([a[0], a[1], a[2] + 0.4], [d[0], d[1], d[2] + 0.4], m, 2, { bias: 0.3 });
  }
  /* a wing on side s, unfolding: u 0 folded down the back, 1 wide open */
  function wing(s, u, beat) {
    const R = [2.4 * s, 21.5, -3.2],
      lift = u * 0.9 + beat * 0.07,
      el = [R[0] + s * (5 + 6 * u), R[1] + 3 + 7.5 * lift, -4],
      wr = [el[0] + s * (3 + 9 * u), el[1] + 2 + 5.5 * lift, -4.4],
      tip = [wr[0] + s * (1 + 6 * u), wr[1] - 1 + 2 * lift, -4.4];
    const P = [R, el, wr, tip],
      along = k => {
        const q = k * 3,
          i = Math.min(2, Math.floor(q)),
          f = q - i;
        return [0, 1, 2].map(v => P[i][v] + (P[i + 1][v] - P[i][v]) * f);
      };
    /* three rows, longest behind */
    const rows = [
      [14, 0.12, 1, 31, 3.6, M.featherD, -1.2],
      [13, 0.06, 0.98, 18, 3.4, M.feather, -0.4],
      [11, 0.03, 0.95, 9.5, 3.0, M.featherD, 0.4],
    ];
    for (const [n, k0, k1, l, w, m, z] of rows)
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1),
          a = along(k0 + (k1 - k0) * k),
          /* the first hang down, the last point out and up */
          an = -Math.PI / 2 + s * (0.1 + (0.32 + 1.42 * k * k) * u) + Math.sin(beat * 2 + i * 0.5) * 0.02,
          L_ = l * (0.62 + 0.42 * Math.sin((0.25 + k * 0.62) * Math.PI)) * (0.7 + 0.3 * u);
        feather([a[0], a[1], a[2] + z], [a[0] + Math.cos(an) * L_, a[1] + Math.sin(an) * L_, a[2] + z - 0.6], w, i % 2 ? m : m === M.feather ? M.featherD : M.feather, 0.4);
      }
    tube(P, [1.7, 1.5, 1.2, 0.5], M.feather, { n: 7, ink: 0.2 });
    for (let i = 0; i < 9; i++) {
      const a = along(0.06 + i * 0.1);
      ball([a[0], a[1] - 0.6, a[2] + 1.2], [1.5, 1.2, 0.8], i % 2 ? M.feather : M.featherD, { n: 6, m: 3, ink: 0.1 });
    }
  }
  /* the saint. t: seconds; u: wings 0..1; arms 0..1; weep 0..1. Feet at 0,0, about 46 tall with the halo */
  function saint(g, t, u, arms, weep) {
    Fig.begin(g);
    const beat = Math.sin(t * 1.9);
    /* the halo stands behind the head: a hoop of thorns, and rays of gold between them */
    at([0, 32.4, -4.6], { rz: t * 0.16 }, () => {
      const n = 20,
        hoop = [...Array(33)].map((_, i) => [Math.cos((i / 32) * Math.PI * 2) * 8.4, Math.sin((i / 32) * Math.PI * 2) * 8.4, 0]);
      tube(hoop, hoop.map(() => 0.55), M.gold, { n: 6, cap: 0, ink: 0.15 });
      const inner = hoop.map(p => [p[0] * 0.8, p[1] * 0.8, 0.2]);
      tube(inner, inner.map(() => 0.24), M.goldD, { n: 5, cap: 0, ink: 0.1 });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a),
          l = i % 2 ? 4.4 : 8;
        tube([[c * 8.4, s * 8.4, 0], [c * (8.4 + l), s * (8.4 + l), 0]], [[i % 2 ? 0.5 : 0.75, 0.4], [0.03, 0.03]], i % 2 ? M.goldD : M.gold, { n: 5, ink: 0.1 });
      }
    });
    for (const s of [-1, 1]) wing(s, u, beat);
    const S = Body.skel(
      { h: 34, b: 0.86 },
      { y: 15.4, yaw: Math.PI / 2, look: Math.PI * 0.075, feet: [[0, 0.4, 1], [0, 0.4, 1]], nod: 0.16, hands: [[lerp(-3, -13.5, arms), lerp(15, 20.5, arms) + beat * 0.3, 4.4], [lerp(3, 13.5, arms), lerp(15, 20.5, arms) + beat * 0.3, 4.4]], elbow: [[-0.5, -1, 0], [0.5, -1, 0]] }
    );
    Body.torso(S, M.robe, { w: [1.9, 1.55, 2.3, 2.1], dp: [1.5, 1.3, 1.6, 1.1] });
    /* the robe: a column of folds, opening toward the hem and torn there */
    const folds = [],
      C = 40;
    for (let i = 0; i <= 7; i++) {
      const k = i / 7,
        r = [];
      for (let j = 0; j <= C; j++) {
        const a = (j / C) * Math.PI * 2 + Math.PI / 2,
          w = 1 + 0.16 * k * Math.sin(a * 9 + 0.6) + 0.06 * k * Math.sin(a * 4 + t * 1.5);
        r.push([Math.cos(a) * (2.5 + 4.6 * k * k + 1.4 * k) * w + Math.sin(t * 1.3 - k * 1.6) * k * 0.9, 17.6 - k * 21, Math.sin(a) * (2.0 + 3.1 * k * k + 1.0 * k) * w]);
      }
      folds.push(r);
    }
    sheet(folds, M.robe, { back: M.robeIn, rag: 2.6, seed: 9 });
    /* the front panel, embroidered, and the cord */
    const panel = [];
    for (let i = 0; i <= 5; i++) {
      const k = i / 5;
      panel.push([1.5 + k * 0.7, 0, -1.5 - k * 0.7].map((x, j) => [x + Math.sin(t * 1.3 - k * 1.6) * k * 0.9, 20.6 - k * 21, 2.8 + k * k * 3.9 + k * 0.6 + (j === 1 ? 0.35 : 0)]));
    }
    sheet(panel, M.veil, { back: M.robeIn, rag: 0.9, seed: 4 });
    for (let i = 0; i < 5; i++) {
      const k = (i + 0.6) / 5.4,
        y = 20.6 - k * 21,
        z = 3.4 + k * k * 3.9 + k * 0.6;
      line([0, y + 1.1, z], [0, y - 1.1, z], M.gold, 4, { bias: 0.8 });
      line([-0.8, y + 0.3, z], [0.8, y + 0.3, z], M.gold, 4, { bias: 0.8 });
    }
    Body.belt(S, M.goldD, M.gold, { h: 0.5 });
    /* sleeves that hang from open arms */
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      Body.arm(S, i, M.robe, [1.5, 1.35, 1.2], { fore: M.robe });
      const a = S.el[i],
        b = S.ha[i],
        rows = [[a, Body.mix(a, b, 0.5), b], [0, 0.5, 1].map(k => Body.add(Body.mix(a, b, k), [s * 0.3, -3.2 - 2.6 * k, -0.4])), [0, 0.5, 1].map(k => Body.add(Body.mix(a, b, k), [s * 0.2, -5 - 5.4 * k + Math.sin(t * 1.7 + k) * 0.4, -0.7]))];
      sheet(rows, M.robe, { back: M.robe, rag: 1.4, seed: 3 + i });
      /* long hands, palms up, a light in each */
      ball(b, [1.0, 0.8, 0.9], M.skin, { n: 7, m: 4, ink: 0.2 });
      for (let f = 0; f < 4; f++) tube([Body.add(b, [s * 0.5, 0.1, -0.7 + f * 0.5]), Body.add(b, [s * 1.7, 0.7, -0.8 + f * 0.6]), Body.add(b, [s * 2.4, 1.9 + (f % 2) * 0.3, -0.8 + f * 0.62])], [0.34, 0.3, 0.1], M.skin, { n: 5, ink: 0.1 });
      if (arms > 0.6) ball(Body.add(b, [s * 1.4, 3 + Math.sin(t * 3 + i) * 0.3, 0.4]), 0.7 * arms, M.light, { n: 7, m: 4, ink: -1 });
    }
    Body.mantle(S, M.veil, { l: 3.4, w: 3.1, dp: 2.5, rag: 1.2, seed: 6 });
    /* a veil, and the mask under it */
    Body.neck(S, M.skin);
    Body.inHead(S, () => {
      ball([0.1, 0.02, 0], [0.92, 1.18, 0.84], M.gold, { n: 14, m: 9 });
      tube([[0.7, 0.42, 0], [1.06, -0.1, 0], [0.98, -0.3, 0]], [[0.16, 0.14], [0.17, 0.16], [0.1, 0.05]], M.gold, { n: 6, ink: -1 });
      for (const z of [-0.36, 0.36]) {
        line([0.98, 0.16, z - 0.2 * Math.sign(z) - 0.05], [0.9, 0.12, z + 0.24 * Math.sign(z)], VOID, 0, { bias: 0.4, w: 2 });
        line([0.96, 0.42, z * 0.6], [0.86, 0.5, z * 1.6], M.goldD, 1, { bias: 0.4 });
        if (weep > 0) line([1.0, 0.06, z], [0.92 - weep * 0.12, 0.06 - weep * 0.95, z * 1.02], M.tear, 4, { bias: 0.6, w: 1 });
      }
      line([0.94, -0.52, -0.2], [0.94, -0.52, 0.2], VOID, 0, { bias: 0.4 });
      Body.H.hood(M.veil, { face: 0, point: 0.1, deep: 0.92 });
      /* seven stars on the brow */
      for (let i = -3; i <= 3; i++) dot([1.0 - Math.abs(i) * 0.05, 1.02 - Math.abs(i) * 0.09, i * 0.3], M.light, 4, { bias: 1.2, w: 2 });
    });
    Fig.end(g, { edge: 2, rim: 46 });
  }

  /* what is under the floor. t: seconds; open: eyes 0..1; roar: jaw 0..1; col: 0 red, 1 violet. The skull is about 34 tall round 0,0 */
  function demon(g, t, open, roar, col) {
    Fig.begin(g);
    const br = Math.sin(t * 2.1) * 0.25,
      hot = col ? M.violet : M.hot;
    /* shoulders and mane, a hill of black hair */
    for (const s of [-1, 1]) {
      tube([[s * 3, -16, -10], [s * 20, -18 + br, -11], [s * 42, -30, -10], [s * 62, -58, -8], [s * 66, -80, -8]], [[13, 9], [14, 10], [14, 10], [13, 10], [12, 9]], M.hideD, { n: 14, side: [0, 1, 0] });
      /* rows of it, from the ridge down */
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 17; i++) {
          const k = (i + (r % 2) * 0.5) / 16,
            x = s * (3 + k * 54),
            y = -4.5 - Math.pow(k, 2.1) * 34 - r * 7.5 + ((i * 5 + r) % 3) * 0.9,
            h = Brush.H(i + 7, r + (s > 0 ? 3 : 9)),
            l = (r ? -1 : 1) * (5 + 3 * h);
          tube(
            [[x, y - (r ? 0 : 3), -1 + r * 0.8], [x + s * (1 + k * 2.4), y + l * 0.45 + br, 0.4 + r * 0.8], [x + s * (2.6 + k * 4.4), y + l + br, -0.6 + r * 0.8]],
            [2.3, 1.7, 0.05],
            (i + r) % 3 ? M.hide : M.hideD,
            { n: 5, ink: 0.15 }
          );
        }
    }
    /* horns: up, out, and in again at the tips, ringed */
    for (const s of [-1, 1]) {
      const p = [[5.5, 10.5, 0], [11, 16, -1], [18.5, 20.5, -1], [25, 27.5, 0], [27, 36.5, 1.5], [24, 44.5, 3], [19.5, 49, 4]].map(v => mir(v, s));
      tube(p, [4.0, 3.7, 3.3, 2.8, 2.1, 1.2, 0.06], M.old, { n: 11, ink: 0.3 });
      for (let i = 0; i < 17; i++) {
        const q = i * 0.31 + 0.2,
          j = Math.min(5, Math.floor(q)),
          f = q - j,
          c = [0, 1, 2].map(v => p[j][v] + (p[j + 1][v] - p[j][v]) * f),
          d = Body.unit(Body.sub(p[j + 1], p[j])),
          r = [4.0, 3.7, 3.3, 2.8, 2.1, 1.2, 0.06][j] * (1 - f) + [3.7, 3.3, 2.8, 2.1, 1.2, 0.06, 0][j] * f;
        line([c[0] + d[1] * r * 0.8, c[1] - d[0] * r * 0.8, c[2] + r * 0.62], [c[0] - d[1] * r * 0.8, c[1] + d[0] * r * 0.8, c[2] + r * 0.62], M.old, i % 2 ? 1 : 5, { bias: 0.8 });
      }
      /* ears, torn */
      tube([mir([7.4, 7.4, -1], s), mir([13.5, 7.2, 1], s), mir([18.5, 3.6, 2], s)], [[2.1, 1], [2.3, 0.9], [0.1, 0.1]], M.hide, { n: 7, side: [0, 1, 0] });
    }
    /* the skull: a goat's, broad across the brow */
    ball([0, 7.4, -1], [8.8, 7.4, 7.2], M.bone, { n: 16, m: 9 });
    tube([[0, 6.6, 3.4], [0, 1.6, 6.6], [0, -5, 8.6], [0, -11, 9.4], [0, -13.4, 9]], [[7.0, 4.2], [5.6, 4.6], [4.1, 3.7], [3.5, 3.0], [2.6, 2.2]], M.bone, { n: 13, side: [1, 0, 0], ink: -1 });
    /* brow and cheekbones */
    for (const s of [-1, 1]) {
      tube([mir([1.2, 9.6, 6.4], s), mir([5.0, 9.9, 5.6], s), mir([9.4, 7.4, 2.4], s)], [1.3, 1.6, 1.0], M.bone, { n: 7, ink: 0.15 });
      tube([mir([8.8, 5.6, 2.2], s), mir([7.6, 1.6, 4.8], s), mir([4.4, -1.6, 8], s)], [1.2, 1.3, 0.8], M.bone, { n: 7, ink: 0.1 });
      /* the socket, and what opens in it */
      ball(mir([5.0, 5.6, 6.0], s), [2.9, 2.5, 1.7], M.maw, { n: 11, m: 6, ink: -1 });
      if (open > 0) {
        ball(mir([5.0, 5.5, 7.0], s), [2.3, 2.0 * open, 1.0], hot, { n: 11, m: 6, ink: -1 });
        ball(mir([5.0, 5.5, 7.7], s), [1.3, 1.4 * open, 0.6], M.hotter, { n: 9, m: 5, ink: -1 });
        ball(mir([5.0, 5.5, 8.3], s), [1.1, 0.4 * open, 0.3], VOID, { n: 8, m: 3, ink: -1 });
      }
      /* nose, cracks */
      tube([mir([0.9, -6.4, 12.1], s), mir([1.7, -9.6, 12.5], s)], [[0.75, 0.5], [0.95, 0.5]], M.maw, { n: 6, ink: -1 });
      line(mir([2.2, 13.4, 3.4], s), mir([3.0, 10.4, 6.6], s), M.bone, 0, { bias: 1.4 });
      line(mir([3.0, 10.4, 6.6], s), mir([1.6, 8.0, 7.6], s), M.bone, 0, { bias: 1.4 });
      line(mir([6.9, 0.6, 5.9], s), mir([4.8, -4.4, 9], s), M.bone, 1, { bias: 1.2 });
    }
    line([0, 13, 4], [0, 3, 10.6], M.bone, 1, { bias: 1 });
    /* it is split down the brow, and something burns in the split */
    if (open > 0.5) for (const [a, b] of [[[0.3, 13.2], [-0.4, 10.6]], [[-0.4, 10.6], [0.5, 8.2]], [[0.5, 8.2], [0, 5]]]) line([a[0], a[1], 9.4], [b[0], b[1], 9.8], hot, 4, { bias: 2, w: 2 });
    /* upper teeth */
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.95,
        fang = Math.abs(i) === 3 ? 2.6 : 1.5;
      tube([[x, -12.2 + Math.abs(i) * 0.5, 11.4 - Math.abs(i) * 0.55], [x * 1.03, -12.4 - fang + Math.abs(i) * 0.5, 11.9 - Math.abs(i) * 0.55]], [0.52, Math.abs(i) === 3 ? 0.08 : 0.34], M.feather, { n: 5, ink: 0.1 });
    }
    /* the throat, lit from inside when it roars */
    if (roar > 0.05) {
      ball([0, -13.5 - roar * 2.6, 3], [4.8, 1.5 + roar * 5.4, 3.2], M.maw, { n: 12, m: 7, ink: -1 });
      ball([0, -14 - roar * 4, 4.4], [2.8 * roar, 3 * roar, 1.6], M.gum, { n: 9, m: 5, ink: -1 });
      ball([0, -14.6 - roar * 4.2, 5.8], [1.5 * roar, 1.7 * roar, 0.8], hot, { n: 8, m: 5, ink: -1 });
    }
    /* the jaw swings from behind the cheeks */
    at([0, -1 - roar * 7.4, 1 + roar * 1.2], { rx: roar * 0.12 }, () => {
      const y = -13.6;
      for (const s of [-1, 1]) tube([mir([7.4, 1, 0], s), mir([6.6, -6, 3], s), mir([4.4, -11.4, 6.4], s), mir([1.4, y, 9], s)], [1.5, 1.7, 1.6, 1.4], M.boneD, { n: 8 });
      tube([[-3.2, y - 0.2, 7.8], [0, y - 0.6, 9.4], [3.2, y - 0.2, 7.8]], [1.4, 1.7, 1.4], M.boneD, { n: 8, ink: -1 });
      for (let i = -3; i <= 3; i++) {
        const x = i * 1.0;
        tube([[x, y + 1.0, 10 - Math.abs(i) * 0.6], [x, y + (Math.abs(i) === 3 ? 3.2 : 2.1), 10.2 - Math.abs(i) * 0.6]], [0.5, 0.1], M.feather, { n: 5, ink: 0.1 });
      }
      /* a beard of wet hair */
      for (let i = -3; i <= 3; i++) tube([[i * 1.1, y - 1.2, 8], [i * 1.3, y - 5, 8.6], [i * 1.2 + Math.sin(t * 2 + i) * 0.6, y - 9 - (3 - Math.abs(i)) * 1.6, 8.4]], [0.9, 0.7, 0.05], i % 2 ? M.hideD : M.hide, { n: 5, ink: 0.15 });
    });
    Fig.end(g, { edge: 2, rim: 40 });
  }
  /* its hands, over the edge of whatever is in front of it. reach 0..1 */
  function claws(g, t, reach) {
    Fig.begin(g);
    for (const s of [-1, 1])
      at([s * 33, -6 + (1 - reach) * -16, 6], { ry: 0 }, () => {
        ball([0, -4, -2], [5.6, 4.2, 3.4], M.hide, { n: 10, m: 5 });
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 3,
            dig = Math.sin(t * 3 + i * 1.3 + s) * 0.3;
          tube([[x * 0.8, -3, 0], [x, 1.6 + dig, 2.4], [x * 1.08, -0.4, 5.4], [x * 1.1, -4.4, 6.2]], [1.8, 1.5, 1.25, 0.9], M.hide, { n: 7, ink: 0.2 });
          tube([[x * 1.1, -4.0, 6.2], [x * 1.12, -7.0, 6.4], [x * 1.08, -9.6, 5]], [0.95, 0.7, 0.05], M.old, { n: 6, ink: 0.2 });
        }
      });
    Fig.end(g, { edge: 2, rim: 40 });
  }
  return { saint, demon, claws };
})();
