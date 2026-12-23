'use strict';
/* ===== What foes and bosses hold =====
   Each is modelled round the fist: the grip at 0,0,0, the business end along +x, the cutting side down (-y).
   Every drawing returns its tip, so a wind-up can glint there. */
const Arms = (() => {
  const { mat, tube, ball, box, poly, line, dot, at, VOID } = Fig;
  const M = {
    steel: mat('#7b888c', 'metal'),
    dark: mat('#4a4f58', 'metal'),
    rust: mat('#7c5a43', 'metal'),
    brass: mat('#a9853c', 'metal'),
    gold: mat('#c9a04a', 'metal'),
    wood: mat('#6f4f33'),
    woodD: mat('#46301f'),
    leather: mat('#4a3427'),
    bone: mat('#cdbf9a', 'bone'),
    rope: mat('#a08a5e'),
    red: mat('#8c2320'),
    flame: mat('#ffa63c', 'glow'),
    ember: mat('#e85a22', 'glow'),
    core: mat('#fff0b8', 'glow'),
    glass: mat('#a7c25a', 'glow'),
  };
  const haft = (a, b, r = 0.42, m = M.wood) => tube([[a, 0, 0], [b, 0, 0]], [r, r], m, { n: 6, ink: 0.15 });
  const grip = (a = -1.6, b = 1.2) => tube([[a, 0, 0], [b, 0, 0]], [0.42, 0.42], M.leather, { n: 6, ink: 0.15 });
  /* a straight blade with a ridge down it */
  const blade = (a, b, w, m, o = {}) =>
    tube(
      [
        [a, 0, 0],
        [a + (b - a) * 0.55, 0, 0],
        [b - w * (o.point || 2.2), 0, 0],
        [b, 0, 0],
      ],
      [
        [0.24, w],
        [0.22, w * 0.94],
        [0.18, w * 0.78],
        [0.02, 0.04],
      ],
      m,
      { n: 4, flat: 1, ink: 0.15 }
    );
  /* a flat shaped blade: outline, then the bright cutting edge along points i0..i1 */
  const slab = (pts, m, i0, i1, o = {}) => {
    poly(pts.map(p => [p[0], p[1], 0.18]), m, { ink: 0.12, v: o.v == null ? 0.5 : o.v });
    poly(pts.map(p => [p[0], p[1], -0.18]), m, { ink: 0.12, v: 0.3 });
    for (let i = i0; i < i1; i++) line([pts[i][0], pts[i][1], 0.2], [pts[i + 1][0], pts[i + 1][1], 0.2], m, 5, { bias: 0.12 });
  };
  const guard = (x, h, m = M.brass, w = 0.6) => box([x, -h / 2, 0], [w, h, 0.9], m, { ink: 0.05 });
  const pommel = (x, m = M.brass) => ball([x, 0, 0], 0.62, m, { n: 6, m: 3 });
  /* a flame, tongue by tongue */
  const fire = (x, y, k, t) => {
    for (let i = 0; i < 3; i++) {
      const w = Math.sin(t * 9 + i * 2.1) * 0.5 * k;
      tube([[x + (i - 1) * 0.5 * k, y, 0], [x + (i - 1) * 0.6 * k + w * 0.4, y + 1.1 * k, 0], [x + w, y + (2.1 + (i === 1 ? 1.1 : 0)) * k, 0]], [0.55 * k, 0.62 * k, 0.04], i === 1 ? M.flame : M.ember, { n: 5, ink: -1 });
    }
    tube([[x, y + 0.1 * k, 0.4 * k], [x + Math.sin(t * 9 + 2.1) * 0.2 * k, y + 1.4 * k, 0.4 * k]], [0.4 * k, 0.05], M.core, { n: 5, ink: -1 });
  };
  const A = {
    sword(m, o = {}) {
      const L = o.l || 17;
      grip();
      pommel(-2);
      guard(1.3, o.g || 4.2, o.trim || M.brass);
      blade(1.6, L, o.w || 0.95, m);
      line([2, 0, 0.26], [L * 0.62, 0, 0.26], m, 2, { bias: 0.2 });
      return [L, 0, 0];
    },
    great(m, o = {}) {
      const L = o.l || 24;
      grip(-4.4, 2);
      pommel(-4.8, o.trim || M.brass);
      guard(2.2, 6.2, o.trim || M.brass, 0.8);
      tube([[3, 0, 0], [6, 0, 0]], [[0.3, 0.8], [0.3, 0.8]], M.leather, { n: 6 });
      blade(3, L, o.w || 1.5, m);
      line([6, 0, 0.26], [L * 0.7, 0, 0.26], m, 1, { bias: 0.2 });
      return [L, 0, 0];
    },
    falchion(m) {
      grip();
      guard(1.3, 3.4);
      slab([[1.6, 0.6], [9, 0.9], [13, 1.6], [15.4, 0.4], [13.4, -1.5], [8.4, -1.4], [1.6, -0.7]], m, 3, 6);
      return [15.4, 0.3, 0];
    },
    rapier(m) {
      grip(-1.4, 0.8);
      pommel(-1.8);
      tube([[0.7, 0, 0], [1.5, 0, 0]], [[1.5, 1.5], [0.5, 0.5]], M.brass, { n: 8 });
      line([1.2, 1.3, 0.2], [-1.4, 0.5, 0.6], M.brass, 4);
      blade(1.4, 19, 0.42, m, { point: 6 });
      return [19, 0, 0];
    },
    dagger(m) {
      grip(-1.2, 0.8);
      guard(0.9, 2.4);
      blade(1.2, 8, 0.62, m);
      return [8, 0, 0];
    },
    cleaver(m, o = {}) {
      const k = o.k || 1;
      grip(-2, 2);
      slab([[2, 0.9 * k], [12 * k, 1.2 * k], [12.6 * k, -2.6 * k], [3.2, -3.2 * k], [2.4, -0.9 * k]], m, 2, 3, { v: 0.5 });
      /* the ground edge, the dark spine and the nicks in it */
      poly([[2.9, -2.0 * k, 0.2], [12.5 * k, -1.5 * k, 0.2], [12.6 * k, -2.6 * k, 0.2], [3.2, -3.2 * k, 0.2]], m, { v: 0.76, ink: -1 });
      line([2.6, 0.7 * k, 0.2], [12 * k, 0.95 * k, 0.2], m, 1, { bias: 0.15 });
      for (const q of [0.35, 0.55, 0.82]) line([12 * k * q, -2.9 * k, 0.2], [12 * k * q + 0.4, -2.2 * k, 0.2], m, 1, { bias: 0.35 });
      line([5 * k, -0.6 * k, 0.2], [8.6 * k, -0.2 * k, 0.2], m, 2, { bias: 0.2 });
      ball([10.6 * k, 0.1 * k, 0.2], [0.5, 0.5, 0.2], VOID, { n: 6, m: 3, ink: -1 });
      line([4, -2.0 * k, 0.2], [6.4, -2.4 * k, 0.2], M.red, 3, { bias: 0.3, w: 1 });
      return [12.4 * k, -0.8 * k, 0];
    },
    axe(m, o = {}) {
      const L = o.l || 14;
      haft(-2.4, L);
      slab([[L - 3, 0.6], [L + 0.4, 0.6], [L + 1.6, -3.6], [L - 0.6, -5.4], [L - 4.4, -4.6], [L - 3.6, -2]], m, 2, 4);
      box([L - 1.4, -0.7, 0], [2, 1.6, 1.1], M.dark, { ink: 0.05 });
      return [L, -4.6, 0];
    },
    hammer(m, o = {}) {
      const L = o.l || 13,
        k = o.k || 1;
      haft(-3, L);
      box([L, -2.6 * k, 0], [2.8 * k, 5.2 * k, 2.8 * k], m, { ink: 0.05 });
      box([L, -3.2 * k, 0], [3.3 * k, 0.9 * k, 3.3 * k], m, { ink: 0.02 });
      box([L, 2.2 * k, 0], [3.3 * k, 0.9 * k, 3.3 * k], m, { ink: 0.02 });
      return [L + 1, -3 * k, 0];
    },
    mace(m, o = {}) {
      const L = o.l || 11;
      haft(-2.6, L);
      ball([L + 0.6, 0, 0], [1.8, 1.7, 1.7], m, { n: 6, m: 3, flat: 1 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4,
          c = Math.cos(a),
          s = Math.sin(a);
        poly([[L - 1.2, c * 1.2, s * 1.2], [L + 0.2, c * 2.9, s * 2.9], [L + 1.8, c * 2.7, s * 2.7], [L + 2.4, c * 1.1, s * 1.1]], m, { ink: 0.05 });
      }
      return [L + 2, 0, 0];
    },
    flail(m, o = {}) {
      const sw = o.sway || 0;
      haft(-2.6, 7);
      const n = 6,
        c = [];
      for (let i = 0; i <= n; i++) {
        const k = i / n,
          a = sw * k;
        c.push([7 + Math.cos(a - (o.hang || 0) * k) * k * 5.6, Math.sin(a - (o.hang || 0) * k) * k * 5.6, 0]);
      }
      for (let i = 0; i < n; i++) line(c[i], c[i + 1], M.dark, i % 2 ? 4 : 2, { bias: 0.2, w: 1 });
      const b = c[n];
      ball(b, 1.7, m, { n: 7, m: 4 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        tube([[b[0] + Math.cos(a) * 1.4, b[1] + Math.sin(a) * 1.4, 0], [b[0] + Math.cos(a) * 2.7, b[1] + Math.sin(a) * 2.7, 0]], [0.42, 0.03], m, { n: 4 });
      }
      return b;
    },
    sickle(m) {
      grip(-1.8, 3);
      const p = [];
      for (let i = 0; i <= 9; i++) {
        const a = -2.0 + (i / 9) * 3.5;
        p.push([6.4 + Math.cos(a) * 4.0, -0.2 - Math.sin(a) * 4.2 - 1.6, 0]);
      }
      tube([[3, 0, 0], ...p.reverse()], [[0.25, 0.3], ...p.map((_, i) => [0.18, 0.95 - (i / 9) * 0.85])], m, { n: 4, flat: 1, ink: 0.12 });
      return p[9];
    },
    scythe(m) {
      haft(-14, 14, 0.42);
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        p.push([14 + Math.sin(k * 2.4) * 2.2 - k * k * 5, -k * 13, 0]);
      }
      tube(p, p.map((_, i) => [0.18, 1.1 * (1 - i / 8.2)]), m, { n: 4, flat: 1, ink: 0.12 });
      return p[8];
    },
    spear(m, o = {}) {
      const L = o.l || 16;
      haft(-(o.b || 11), L);
      tube([[L - 1, 0, 0], [L + 0.4, 0, 0]], [0.62, 0.62], M.leather, { n: 6 });
      tube([[L, 0, 0], [L + 1.6, 0, 0], [L + 5, 0, 0]], [[0.25, 0.35], [0.26, 1.15], [0.02, 0.04]], m, { n: 4, flat: 1, ink: 0.12 });
      return [L + 5, 0, 0];
    },
    pike: (m, o = {}) => A.spear(m, { l: 26, b: 12, ...o }),
    glaive(m, o = {}) {
      const L = o.l || 14;
      haft(-12, L);
      if (o.tassel !== 0) for (let i = 0; i < 3; i++) line([L - 0.6, -0.2, 0.3], [L - 1.6 - i * 0.6, -2.6 - (i % 2), 0.4], M.red, 3, { bias: 0.4 });
      slab([[L, 0.7], [L + 5, 1.1], [L + 9.6, 1.9], [L + 8, -0.8], [L + 4.4, -2.1], [L, -1]], m, 2, 5);
      return [L + 9.6, 1.8, 0];
    },
    halberd(m, o = {}) {
      const L = o.l || 15;
      haft(-13, L + 1);
      blade(L, L + 7, 0.6, m);
      slab([[L - 2, 0.5], [L + 1.2, 0.5], [L + 2.4, -4.2], [L - 0.4, -5.2], [L - 3.4, -4]], m, 2, 4);
      slab([[L - 1.4, 0.4], [L + 0.8, 0.4], [L - 1.8, 3.8]], m, 1, 2, { v: 0.6 });
      return [L + 7, 0, 0];
    },
    club(m) {
      tube([[-1.6, 0, 0], [3, 0, 0], [8.6, 0.2, 0], [10, 0.2, 0]], [0.42, 0.55, 1.15, 0.7], M.wood, { n: 7 });
      for (let i = 0; i < 4; i++) line([6.6 + i * 0.8, 1.0, 0.3], [6.8 + i * 0.8, 1.9, 0.5], M.steel, 5, { bias: 0.5 });
      return [10, 0, 0];
    },
    fork(m) {
      haft(-9, 13);
      line([13, -1.6, 0], [13, 1.6, 0], m, 3, { w: 2 });
      for (const y of [-1.6, 0, 1.6]) tube([[13, y, 0], [17.4, y * 0.85, 0]], [0.26, 0.04], m, { n: 5 });
      return [17, 0, 0];
    },
    torch(m, o = {}) {
      haft(-3, 7, 0.5, M.woodD);
      tube([[6.4, 0, 0], [8.2, 0, 0]], [0.8, 1.0], M.rope, { n: 7 });
      return [9, 0, 0];
    },
    staff(m, o = {}) {
      const L = o.l || 11;
      haft(-14, L, 0.46);
      if (o.top === 'skull') {
        at([L + 1.4, 0, 0], { rz: -Math.PI / 2, s: 1.7 }, () => Body.H.skull(M.bone, { eye: o.glow }));
        for (const s of [-1, 1]) tube([[L + 1.6, 0.2, s * 1.2], [L + 3.6, 0.6, s * 2.6], [L + 5.2, 0.2, s * 2]], [0.36, 0.26, 0.03], M.bone, { n: 5 });
      } else if (o.top === 'lamp') {
        A.lantern(M.brass, { at: [L + 0.5, -1.2, 0], glow: o.glow });
      } else if (o.top === 'goat') {
        ball([L + 0.8, 0, 0], [1.3, 1, 0.9], M.bone, { n: 7, m: 4 });
        for (const s of [-1, 1]) tube([[L + 0.8, 0.4, s * 0.7], [L + 3, 1.6, s * 2.2], [L + 2.4, 3.4, s * 2.8]], [0.4, 0.3, 0.03], M.bone, { n: 5 });
      } else {
        ball([L + 0.8, 0, 0], 1.25, m, { n: 7, m: 4 });
      }
      return [L + 2.6, 0, 0];
    },
    crozier(m) {
      haft(-15, 11, 0.44, M.brass);
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI - (i / 10) * 4.6,
          r = 2.8 - i * 0.18;
        p.push([13.6 + Math.sin(a) * r * 1, 2.6 + Math.cos(a) * r, 0]);
      }
      tube([[11, 0, 0], ...p], [0.42, ...p.map((_, i) => 0.44 - i * 0.03)], M.gold, { n: 5 });
      return [16, 2, 0];
    },
    /* hung from the hand, whatever the arm does: drawn upright by its caller */
    lantern(m, o = {}) {
      const p = o.at || [0, 0, 0],
        k = o.k || 1,
        g = o.glow == null ? M.flame : o.glow;
      at(p, { s: k }, () => {
        line([0, 0, 0], [0, -1.2, 0], M.dark, 3);
        tube([[0, -1.1, 0], [0, -1.9, 0]], [[0.3, 0.3], [1.7, 1.7]], m, { n: 8 });
        ball([0, -3.4, 0], [1.2, 1.5, 1.2], g, { n: 7, m: 4, ink: -1 });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + 0.2;
          tube([[Math.cos(a) * 1.55, -1.9, Math.sin(a) * 1.55], [Math.cos(a) * 1.55, -5, Math.sin(a) * 1.55]], [0.2, 0.2], m, { n: 4, ink: -1 });
        }
        tube([[0, -4.9, 0], [0, -5.6, 0]], [[1.8, 1.8], [1.6, 1.6]], m, { n: 8 });
      });
      return [p[0], p[1] - 3.4 * k, p[2]];
    },
    bell(m, o = {}) {
      const k = o.k || 1,
        r = o.swing || 0;
      at([0, 0, 0], { rz: r, s: k }, () => {
        haft(-0.3, 0.3, 0.7, M.woodD);
        tube([[0, 0.8, 0], [0, -0.6, 0]], [0.36, 0.42], M.woodD, { n: 6 });
        tube([[0, -0.6, 0], [0, -1.2, 0], [0, -2.6, 0], [0, -3.8, 0], [0, -4.4, 0]], [0.5, 1.3, 1.6, 2.1, 2.7], m, { n: 10, cap: 0, inside: VOID });
        ball([0, -4.5, 0], 0.6, M.dark, { n: 6, m: 3 });
      });
      return [0, -4 * k, 0];
    },
    bottle(m, o = {}) {
      ball([0.2, 1.3, 0], [1.25, 1.4, 1.25], o.glow == null ? M.glass : o.glow, { n: 7, m: 4, ink: 0.1 });
      tube([[0.2, 2.4, 0], [0.2, 3.7, 0]], [0.5, 0.46], M.bone, { n: 6 });
      return [0.2, 1.5, 0];
    },
    tray(m) {
      tube([[1.8, 0.4, 0], [1.8, 0.8, 0]], [[3.0, 3.2], [3.2, 3.4]], M.steel, { n: 12 });
      ball([1.6, 0.9, 0], [1.7, 1.9, 1.7], M.steel, { n: 9, m: 4, lat0: 0 });
      ball([1.6, 2.8, 0], 0.4, M.brass, { n: 5, m: 3 });
      return [4, 1, 0];
    },
    bow(m, o = {}) {
      /* held upright in front; o.pull draws the string back */
      const pl = (o.pull || 0) * 5.4;
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const k = i / 5 - 1;
        p.push([-(k * k) * (2.6 + pl * 0.28), k * (8.2 - pl * 0.16), 0]);
      }
      tube(p, p.map((_, i) => 0.24 + 0.22 * (1 - Math.abs(i / 5 - 1))), M.wood, { n: 5, side: [0, 0, 1] });
      line(p[0], [-2.6 - pl, 0, 0], M.bone, 3, { bias: 0.1 });
      line(p[10], [-2.6 - pl, 0, 0], M.bone, 3, { bias: 0.1 });
      if (o.pull > 0) {
        line([-2.6 - pl, 0, 0.1], [6, 0, 0.1], M.wood, 4, { bias: 0.4 });
        line([5.2, 0, 0.1], [7.2, 0, 0.1], M.steel, 5, { bias: 0.4, w: 2 });
      }
      return [7, 0, 0];
    },
    claws(m, o = {}) {
      const k = o.k || 1;
      for (let i = 0; i < 4; i++) {
        const y = (i - 1.5) * 0.62 * k,
          c = o.curl == null ? 0.9 : o.curl;
        tube([[0.4, y * 0.8, (i % 2) * 0.3], [2.2 * k, y * 1.3, 0.2], [3.9 * k, y * 1.35 - c * k, 0.1]], [0.36 * k, 0.28 * k, 0.03], m, { n: 5, ink: 0.1 });
      }
      return [3.6 * k, -0.6, 0];
    },
    hook(m) {
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const a = -1.4 + (i / 8) * 3.9;
        p.push([2.4 + Math.cos(a) * 1.9, Math.sin(a) * -1.9 - 0.2, 0]);
      }
      haft(-1, 1.4, 0.4, M.dark);
      tube(p, p.map((_, i) => 0.42 - i * 0.045), m, { n: 5 });
      return p[8];
    },
    book(m) {
      box([0.4, -1.8, 0.6], [3.4, 4.2, 1.2], M.red, { ink: 0.05 });
      box([0.6, -1.5, 0.6], [3.0, 3.6, 1.3], M.bone, { ink: -1 });
      return [1, 0, 0];
    },
  };
  /* these hang or stand by their own weight and ignore the angle of the wrist */
  const UPRIGHT = new Set(['lantern', 'bell', 'bottle', 'tray', 'book']);
  return { M, A, UPRIGHT, fire, slab, blade };
})();
