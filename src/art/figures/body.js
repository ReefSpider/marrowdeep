'use strict';
/* ===== People: one skeleton, many wardrobes =====
   Body.skel(d, j) turns proportions and a pose into joints; everything else dresses them.
   "near" is the side toward the viewer (their right hand), "far" the other. */
const Body = (() => {
  const { mat, tube, ball, box, poly, sheet, line, dot, at, VOID } = Fig;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    len = a => Math.hypot(a[0], a[1], a[2]),
    unit = a => {
      const l = len(a) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    dirUp = a => [Math.sin(a), Math.cos(a), 0];

  /* forward, up, right: turned toward the viewer by yaw, tipped forward by pitch, leaning toward the viewer by roll */
  function axes(yaw, pitch, roll = 0) {
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cr = Math.cos(roll),
      sr = Math.sin(roll);
    const f = [cy, 0, sy],
      r = [-sy * cr, -sr, cy * cr],
      u = [-sy * sr, cr, cy * sr];
    const c = Math.cos(pitch),
      s = Math.sin(pitch),
      t = v => [v[0] * c + v[1] * s, -v[0] * s + v[1] * c, v[2]];
    return { f: t(f), u: t(u), r: t(r) };
  }
  /* two bones from a to b; the joint bends toward hint */
  function bend(a, b, l1, l2, hint) {
    let v = sub(b, a),
      d = len(v) || 0.001;
    const m = (l1 + l2) * 0.998;
    const n = [v[0] / d, v[1] / d, v[2] / d];
    if (d > m) {
      d = m;
      b = add(a, n, d);
    }
    const lo = Math.abs(l1 - l2) + 0.05;
    if (d < lo) d = lo;
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - k * k)),
      q = dotp(hint, n),
      p = unit([hint[0] - n[0] * q, hint[1] - n[1] * q, hint[2] - n[2] * q]);
    return [add(add(a, n, k), p, h), b];
  }

  /* d: h height, b breadth, leg/arm lengths as shares, hd head size, neck
     j: x, y hips; yaw; twist; lean; hunch; roll; nod; look; feet [[x, y, pitch], …] near, far; hands [[x, y, z], …] near, far; elbow, knee hints */
  function skel(d, j) {
    const h = d.h,
      b = d.b || 1,
      u = h / 30,
      legL = (d.leg || 0.256) * h,
      armL = (d.arm || 0.157) * h,
      spine = (d.spine || 0.285) * h,
      hipW = 0.058 * h * (0.55 + 0.45 * b),
      shW = (d.sh || 0.112) * h * b,
      yaw = j.yaw == null ? 0.55 : j.yaw,
      lean = j.lean || 0,
      hunch = (d.hunch || 0) + (j.hunch || 0);
    const S = { u, b, d, j };
    S.P = [j.x || 0, j.y == null ? h * 0.487 : j.y, 0];
    S.axP = axes(yaw + (j.hipYaw || 0), lean * 0.4);
    S.axC = axes(yaw + (j.twist || 0), lean + hunch * 0.7, j.roll || 0);
    S.mid = add(S.P, dirUp(lean * 0.6), spine * 0.42);
    S.nk = add(S.mid, dirUp(lean + hunch * 0.6), spine * 0.58);
    S.ch = mix(S.mid, S.nk, 0.52);
    const st = mix(S.mid, S.nk, 0.84);
    S.sh = [add(st, S.axC.r, shW), add(st, S.axC.r, -shW)];
    S.hp = [add(S.P, S.axP.r, hipW), add(S.P, S.axP.r, -hipW)];
    S.kn = [];
    S.an = [];
    S.ft = j.feet;
    for (let i = 0; i < 2; i++) {
      const f = j.feet[i],
        z = (i ? -1 : 1) * hipW * 1.15 + (f[3] || 0),
        a = [f[0], f[1] + 1.25 * u, z],
        r = bend(S.hp[i], a, legL, legL, j.knee ? j.knee[i] : [1, 0.12, (i ? -1 : 1) * 0.28]);
      S.kn.push(r[0]);
      S.an.push(r[1]);
    }
    S.el = [];
    S.ha = [];
    for (let i = 0; i < 2; i++) {
      const t = j.hands[i];
      if (!t) {
        S.el.push(null);
        S.ha.push(null);
        continue;
      }
      const r = bend(S.sh[i], t, armL, armL * 0.96, (j.elbow && j.elbow[i]) || [-0.7, -0.75, i ? -0.5 : 0.5]);
      S.el.push(r[0]);
      S.ha.push(r[1]);
    }
    S.hr = 0.083 * h * (d.hd || 1);
    const nod = (j.nod || 0) + lean * 0.35 + hunch * 0.5;
    S.axH = axes(yaw * 0.85 + (j.look || 0), nod, j.tilt || 0);
    S.hd = add(add(S.nk, dirUp(lean + hunch + (j.nod || 0) * 0.4), (d.neck == null ? 0.045 : d.neck) * h), S.axH.u, S.hr * 1.02);
    S.hd = add(S.hd, S.axH.f, S.hr * 0.12);
    return S;
  }

  /* ---------- wardrobe ---------- */
  const dimmed = new Map();
  /* the far side of a body sits in its own shadow */
  function dim(m, k = 0.34) {
    const key = m + '|' + k;
    let i = dimmed.get(key);
    if (i != null) return i;
    const src = Fig.MATS[m];
    i = Fig.MATS.length;
    Fig.MATS.push({
      k: src.k,
      h: src.h,
      dim: 1,
      i: null,
      c: src.c.map(v => {
        const f = 1 - k,
          r = (v & 255) * f + 10 * k,
          g = ((v >> 8) & 255) * f + 7 * k,
          b = ((v >> 16) & 255) * f + 14 * k;
        return (255 << 24) | (b << 16) | (g << 8) | r;
      }),
    });
    dimmed.set(key, i);
    return i;
  }
  const sideM = (m, i) => (i ? dim(m) : m);

  /* r: [thigh, knee, ankle] */
  function leg(S, i, m, r = [1.5, 1.12, 0.8], o) {
    const u = S.u * (0.6 + 0.4 * S.b);
    tube([S.hp[i], mix(S.hp[i], S.kn[i], 0.5), S.kn[i], mix(S.kn[i], S.an[i], 0.4), S.an[i]], [r[0] * u, r[0] * 0.96 * u, r[1] * u, r[1] * 0.98 * u, r[2] * u], sideM(m, i), {
      n: 7,
      cap: 0,
      ...o,
    });
  }
  /* the boot: a cuff up the shin, and the foot turned a little out */
  function boot(S, i, m, o = {}) {
    const u = S.u * (o.k || 1),
      a = S.an[i],
      k = S.kn[i],
      p = S.ft[i][2] || 0,
      out = (i ? 0.1 : 0.42) + (o.out || 0),
      f = [Math.cos(p) * Math.cos(out), Math.sin(p), Math.cos(p) * Math.sin(out)],
      up = [-Math.sin(p) * Math.cos(out), Math.cos(p), 0],
      M = sideM(m, i),
      hi = o.hi == null ? 0.42 : o.hi;
    if (hi) tube([mix(a, k, hi), mix(a, k, hi * 0.5), add(a, up, -0.2 * u)], [1.16 * u, 1.08 * u, 0.98 * u], M, { n: 7, cap: 0 });
    if (o.cuff != null) tube([mix(a, k, hi + 0.05), mix(a, k, hi - 0.09)], [1.42 * u, 1.3 * u], sideM(o.cuff, i), { n: 7 });
    const b = add(a, up, -0.55 * u);
    tube(
      [add(b, f, -1.15 * u), add(b, f, -0.5 * u), add(b, f, 0.7 * u), add(add(b, f, 2 * u), up, -0.22 * u), add(add(b, f, (o.toe || 2.9) * u), up, -0.4 * u)],
      [
        [0.5 * u, 0.55 * u],
        [0.95 * u, 0.95 * u],
        [1 * u, 0.9 * u],
        [0.85 * u, 0.55 * u],
        [0.35 * u, 0.3 * u],
      ],
      M,
      { n: 7, side: [-Math.sin(out), 0, Math.cos(out)], ink: 0.3 }
    );
  }
  /* w: half-widths [hips, waist, ribs, shoulders], dp: half-depths */
  function torso(S, m, o = {}) {
    const u = S.u,
      b = S.b,
      w = o.w || [2.25, 2.0, 2.75, 2.9],
      dp = o.dp || [1.65, 1.45, 1.95, 1.35],
      k = u * b,
      f = S.axC.f;
    return tube(
      [
        add(S.P, dirUp(0), -1.1 * u),
        S.P,
        S.mid,
        add(S.ch, f, 0.15 * u),
        mix(S.mid, S.nk, 0.86),
        add(S.nk, dirUp(0), 0.25 * u),
      ],
      [
        [w[0] * 0.86 * k, dp[0] * 0.86 * k],
        [w[0] * k, dp[0] * k],
        [w[1] * k, dp[1] * k],
        [w[2] * k, dp[2] * k],
        [w[3] * k, dp[3] * k],
        [1.15 * k, 1.05 * k],
      ],
      m,
      { n: 10, side: S.axC.r, sq: o.sq == null ? 0.22 : o.sq, ink: o.ink }
    );
  }
  /* a point on the front of the trunk: t up from hips (0) to neck (1), a across (-1 far .. 1 near) */
  function onChest(S, t, a = 0, out = 0) {
    const c = t < 0.42 ? mix(S.P, S.mid, t / 0.42) : mix(S.mid, S.nk, (t - 0.42) / 0.58),
      ax = t < 0.3 ? S.axP : S.axC,
      k = S.u * S.b,
      w = t < 0.42 ? 2.1 : t < 0.9 ? 2.75 : 1.8,
      dp = t < 0.42 ? 1.55 : t < 0.9 ? 1.9 : 1.2;
    return add(add(c, ax.r, a * w * k), ax.f, dp * Math.sqrt(Math.max(0.04, 1 - a * a)) * k + out * S.u);
  }
  /* a skirt, coat tails or fauld hanging from the waist. l: length; flare; rag; kick makes it follow the knees */
  function skirt(S, m, l, o = {}) {
    const u = S.u,
      k = u * S.b,
      w = (o.w || 2.25) * k,
      dp = (o.dp || 1.75) * k,
      fl = o.flare || 1.3,
      top = add(S.P, dirUp(0), (o.top == null ? 0.9 : o.top) * u),
      kick = o.kick == null ? 0.5 : o.kick,
      kx = ((S.kn[0][0] + S.kn[1][0]) / 2 - S.P[0]) * kick,
      spread = Math.abs(S.kn[0][0] - S.kn[1][0]) * 0.5 * kick,
      n = o.n || 12,
      rows = [],
      R = o.rows || 3,
      sway = o.sway || 0;
    for (let i = 0; i <= R; i++) {
      const t = i / R,
        row = [];
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a),
          g = 1 + (fl - 1) * t + (o.wave ? Math.sin(a * 5 + (o.seed || 0)) * 0.09 * t * o.wave : 0),
          p = add(add(top, S.axP.r, c * w * g), S.axP.f, s * dp * g + s * spread * t);
        row.push([p[0] + kx * t + sway * t * t, p[1] - l * t * u, p[2]]);
      }
      rows.push(row);
    }
    return sheet(rows, m, { back: o.back == null ? dim(m, 0.5) : o.back, rag: (o.rag || 0) * u, seed: o.seed, ink: o.ink, flip: true });
  }
  function belt(S, m, buckle, o = {}) {
    const k = S.u * S.b,
      c = add(S.P, dirUp(S.j.lean * 0.5 || 0), (o.y == null ? 1.1 : o.y) * S.u),
      h = (o.h || 0.55) * S.u;
    tube([add(c, [0, -h, 0]), add(c, [0, h, 0])], [[2.42 * k, 1.85 * k], [2.4 * k, 1.8 * k]], m, { n: 10, side: S.axP.r, ink: 0, cap: 0 });
    if (buckle != null) box(add(add(c, S.axP.f, 1.9 * k), [0, -h * 1.1, 0]), [0.5 * S.u, h * 2.2, 1.1 * S.u], buckle, { ink: 0 });
  }
  /* r: [shoulder, elbow, wrist] */
  function arm(S, i, m, r = [1.12, 0.92, 0.7], o = {}) {
    if (!S.el[i]) return;
    const u = S.u * (0.55 + 0.45 * S.b),
      M = sideM(m, i);
    tube([S.sh[i], mix(S.sh[i], S.el[i], 0.5), S.el[i]], [r[0] * u, r[0] * u, r[1] * u], M, { n: 7, ink: o.ink });
    tube([S.el[i], mix(S.el[i], S.ha[i], 0.4), S.ha[i]], [r[1] * u, r[1] * u, r[2] * u], sideM(o.fore == null ? m : o.fore, i), { n: 7, ink: o.ink });
  }
  /* a closed fist; dir is where the forearm points */
  function hand(S, i, m, o = {}) {
    if (!S.ha[i]) return;
    const u = S.u * (o.k || 1),
      d = unit(sub(S.ha[i], S.el[i])),
      c = add(S.ha[i], d, 0.55 * u),
      M = sideM(m, i);
    ball(c, [0.98 * u, 0.92 * u, 0.95 * u], M, { n: 7, m: 3, ink: 0.25 });
    if (o.cuff != null) tube([add(S.ha[i], d, -1.5 * u), add(S.ha[i], d, 0.1 * u)], [1.32 * u, 0.98 * u], sideM(o.cuff, i), { n: 7, ink: 0.2 });
  }
  /* shoulder armour: k size; lames underneath */
  function pauldron(S, i, m, o = {}) {
    const u = S.u * S.b * (o.k || 1),
      s = add(S.sh[i], S.axC.r, (i ? -1 : 1) * 0.25 * u),
      M = sideM(m, i),
      d = S.el[i] ? unit(sub(S.el[i], S.sh[i])) : [0, -1, 0],
      q = o.lames || 0;
    for (let k = q; k > 0; k--) {
      const c = add(s, d, (0.55 + k * 0.72) * u);
      tube([add(c, d, 0.55 * u), add(c, d, -0.5 * u)], [(1.62 - k * 0.1) * u, (1.4 - k * 0.1) * u], M, { n: 8, ink: 0.05 });
    }
    ball(add(s, [0, 0.1 * u, 0]), [1.85 * u, 1.55 * u, 1.75 * u], M, { n: 9, m: 4, lat0: -0.35, ink: 0.1 });
    if (o.trim != null)
      tube([add(s, [0, -0.62 * u, 0]), add(s, [0, -0.3 * u, 0])], [[1.78 * u, 1.86 * u], [1.82 * u, 1.9 * u]], sideM(o.trim, i), { n: 9, ink: -1, cap: 0 });
    if (o.spike != null)
      for (const [a, l] of [
        [-0.5, 2.3],
        [0.35, 2.7],
        [1.0, 2.0],
      ])
        tube([add(s, [Math.sin(a) * 1.1 * u, 0.9 * u, 0]), add(s, [Math.sin(a) * 2.4 * u, l * 1.12 * u, 0])], [0.42 * u, 0.04], sideM(o.spike, i), { n: 5 });
  }
  /* plate over the trunk, with a keel down the middle */
  function cuirass(S, m, o = {}) {
    const k = S.u * S.b,
      f = S.axC.f;
    tube(
      [add(S.mid, dirUp(0), -0.5 * S.u), add(S.mid, f, 0.05 * k), add(S.ch, f, 0.3 * k), mix(S.mid, S.nk, 0.84), mix(S.mid, S.nk, 0.98)],
      [
        [2.3 * k, 1.75 * k],
        [2.25 * k, 1.75 * k],
        [3.0 * k, 2.35 * k],
        [2.85 * k, 1.65 * k],
        [1.7 * k, 1.35 * k],
      ],
      m,
      { n: 12, side: S.axC.r, sq: 0.18, ink: 0.2 }
    );
    line(onChest(S, 0.93, 0, 0.45), onChest(S, 0.5, 0, 0.6), m, 5, { bias: 0.9 });
    line(onChest(S, 0.88, -0.62, 0.3), onChest(S, 0.86, 0.6, 0.35), m, o.edge == null ? 1 : 1, { bias: 0.8 });
    if (o.trim != null) line(onChest(S, 0.95, -0.7, 0.4), onChest(S, 0.95, 0.7, 0.4), o.trim, 4, { bias: 0.9 });
  }
  /* hoops of plate over the hips */
  function fauld(S, m, n = 3, o = {}) {
    const k = S.u * S.b;
    for (let i = n - 1; i >= 0; i--) {
      const y = 0.7 - i * 1.05,
        c = add(S.P, [((S.kn[0][0] + S.kn[1][0]) / 2 - S.P[0]) * 0.08 * i, y * S.u, 0]);
      tube(
        [add(c, [0, -0.72 * S.u, 0]), add(c, [0, 0.6 * S.u, 0])],
        [
          [(2.62 + i * 0.16) * k, (2.05 + i * 0.2) * k],
          [(2.36 + i * 0.12) * k, (1.82 + i * 0.16) * k],
        ],
        m,
        { n: 11, side: S.axP.r, ink: 0.02, cap: 0 }
      );
    }
    if (o.tasset)
      for (const i of [1, 0]) {
        const t = mix(S.hp[i], S.kn[i], 0.12),
          q = mix(S.hp[i], S.kn[i], 0.62);
        tube([t, q], [[1.75 * k, 1.75 * k], [1.62 * k, 1.5 * k]], sideM(m, i), { n: 8, ink: 0.1 });
      }
  }
  /* plate on the legs: thigh, knee, shin */
  function greaves(S, i, m, o = {}) {
    const u = S.u * (0.6 + 0.4 * S.b),
      M = sideM(m, i),
      h = S.hp[i],
      k = S.kn[i],
      a = S.an[i];
    if (o.thigh !== 0) tube([mix(h, k, 0.3), mix(h, k, 0.88)], [1.72 * u, 1.34 * u], M, { n: 8, ink: 0.1 });
    tube([mix(k, a, 0.12), mix(k, a, 0.45), mix(k, a, 0.95)], [1.26 * u, 1.32 * u, 1.0 * u], M, { n: 8, ink: 0.1 });
    ball(add(k, [0.35 * u, 0, 0]), [1.25 * u, 1.3 * u, 1.25 * u], M, { n: 8, m: 4, ink: 0.05 });
    if (o.trim != null) dot(add(k, [1.2 * u, 0, 0.4 * u]), o.trim, 5);
  }
  function neck(S, m, r = 1.0) {
    const u = S.u * (0.6 + 0.4 * S.b);
    tube([add(S.nk, dirUp(0), -0.9 * u), add(S.hd, S.axH.u, -S.hr * 0.5)], [1.25 * r * u, 1.0 * r * u], m, { n: 7 });
  }
  /* anything worn round the neck and shoulders: scarf, cowl, mantle, gorget. l: how far down it comes */
  function mantle(S, m, o = {}) {
    const u = S.u * (0.5 + 0.5 * S.b),
      l = o.l || 3,
      w = o.w || 3.5,
      dp = o.dp || 2.3,
      n = 13,
      rows = [];
    for (let i = 0; i < 4; i++) {
      const t = i / 3,
        g = Math.pow(t, 0.72),
        row = [];
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a),
          k = 1 + Math.sin(a * 4 + (o.seed || 1)) * 0.06 * t;
        const p = add(add(add(S.nk, dirUp(0), (0.75 - l * t) * u), S.axC.r, c * (1.35 + (w - 1.35) * g) * u * k), S.axC.f, s * (1.25 + (dp - 1.25) * g) * u * k + 0.15 * u);
        row.push(p);
      }
      rows.push(row);
    }
    return sheet(rows, m, { rag: (o.rag || 0) * u, seed: o.seed || 3, back: dim(m, 0.5), ink: 0.3, flip: true });
  }

  /* ---------- heads: modelled around a skull of radius 1, looking along +x ---------- */
  const H = {};
  let face = null; /* where the last head was drawn on its canvas, and how big: close-ups aim at it (ui/cine.js) */
  const inHead = (S, fn) =>
    at(S.hd, { ...S.axH, s: S.hr }, () => {
      const p = Fig.where([0.2, 0, 0]),
        q = Fig.where([0.2, 1, 0]);
      face = { x: p[0], y: p[1], r: Math.hypot(q[0] - p[0], q[1] - p[1]) };
      fn();
    });
  H.face = (skin, o = {}) => {
    ball([0, 0.16, 0], [1, 1.06, 0.86], skin, { n: 10, m: 6 });
    tube([[0.16, -0.1, 0], [0.32, -0.62, 0], [0.42, -1.02, 0]], [[0.74, 0.8], [0.6, 0.6], [0.3, 0.3]], skin, { n: 8, ink: -1 });
    ball([1.0, -0.12, 0], [0.24, 0.26, 0.17], skin, { n: 5, m: 3, ink: -1 });
    line([0.98, 0.32, -0.3], [0.84, 0.3, 0.62], o.brow == null ? skin : o.brow, 0, { bias: 0.2 });
    if (o.eyes !== 0) {
      dot([0.95, 0.06, 0.4], o.eye == null ? mat('#e8dcc8', 'glow') : o.eye, 3, { bias: 0.25 });
      dot([0.98, 0.06, -0.24], o.eye == null ? mat('#e8dcc8', 'glow') : o.eye, 3, { bias: 0.25 });
    }
    line([0.8, -0.56, -0.12], [0.68, -0.56, 0.4], skin, 0, { bias: 0.25 });
    ball([-0.12, -0.02, 0.84], [0.2, 0.3, 0.12], skin, { n: 5, m: 3 });
  };
  H.hair = (m, o = {}) => {
    ball([-0.14, 0.26, 0], [1.08, 1.1, 0.96], m, { n: 9, m: 4, lat0: o.low == null ? 0.05 : o.low });
    ball([-0.42, 0.02, 0], [0.86, 0.96, 0.9], m, { n: 8, m: 4, ink: -1 });
    const q = o.spikes == null ? 5 : o.spikes;
    for (let i = 0; i < q; i++) {
      const a = 0.2 + i * 0.62,
        z = ((i * 7) % 5) / 5 - 0.4,
        l = 1 + (0.5 + ((i * 3) % 4) * 0.14) * (o.sp || 1);
      tube([[Math.cos(a) * 0.8 - 0.14, Math.sin(a) * 0.86 + 0.25, z * 0.8], [Math.cos(a + 0.18) * l - 0.24, Math.sin(a + 0.1) * l * 0.94 + 0.2, z]], [0.36, 0.03], m, { n: 5, ink: 0.1 });
    }
    if (o.long) {
      const rows = [];
      for (let i = 0; i < 4; i++) {
        const t = i / 3,
          r = [];
        for (let j = 0; j <= 6; j++) {
          const a = Math.PI * (0.5 + j / 6);
          r.push([Math.cos(a + (o.open || 0)) * (0.98 + t * 0.12) - 0.2 + (o.blow || 0) * t * t, 0.5 - t * o.long, Math.sin(a + Math.PI / 2 - Math.PI / 2) * (0.95 + t * 0.1)]);
        }
        rows.push(r);
      }
      sheet(rows, m, { rag: 0.8, seed: 5, back: dim(m, 0.4) });
    }
  };
  H.beard = (m, l = 0.9) => {
    tube([[0.45, -0.4, 0], [0.6, -0.8, 0], [0.5, -0.8 - l, 0]], [[0.62, 0.55], [0.52, 0.42], [0.06, 0.06]], m, { n: 7, ink: 0.05 });
  };
  /* the hood of the exile: a deep mouth of shadow with two points of light in it */
  H.hood = (m, o = {}) => {
    const dp = o.deep == null ? 1 : o.deep,
      pt = o.point == null ? 0.5 : o.point;
    if (o.face == null) {
      ball([0.05, 0.02, 0], [0.86, 1.1, 0.86], VOID, { n: 8, m: 5, ink: -1 });
      if (o.eye != null) {
        dot([0.9, 0.08, 0.36], o.eye, 4, { bias: 0.4 });
        dot([0.9, 0.08, -0.26], o.eye, 4, { bias: 0.4 });
      }
    }
    tube(
      [
        [0.92 * dp, 0.12, 0],
        [0.72 * dp, 0.2, 0],
        [0.1, 0.3, 0],
        [-0.6, 0.26, 0],
        [-1.12, 0.02, 0],
        [-1.35 - pt * 0.5, -0.32 - pt * 0.4, 0],
      ],
      [
        [0.94, 1.22],
        [1.06, 1.36],
        [1.14, 1.42],
        [1.08, 1.32],
        [0.78, 0.98],
        [0.14, 0.2],
      ],
      m,
      { n: 10, cap: 0, inside: VOID, ink: 0.25, side: [0, 0, 1] }
    );
    line([0.2, 1.62, 0.25], [-0.95, 1.05, 0.35], m, 1, { bias: 0.3 });
    line([-0.1, 0.9, 1.02], [-0.8, -0.35, 0.92], m, 1, { bias: 0.3 });
  };
  H.skull = (m, o = {}) => {
    ball([-0.05, 0.22, 0], [1.02, 1.0, 0.86], m, { n: 10, m: 6 });
    tube([[0.2, -0.2, 0], [0.42, -0.62, 0], [0.5, -0.98, 0]], [[0.6, 0.6], [0.52, 0.5], [0.34, 0.34]], m, { n: 8, ink: -1 });
    const V = o.void == null ? VOID : o.void;
    ball([0.72, 0.02, 0.38], [0.32, 0.32, 0.26], V, { n: 6, m: 3, ink: -1 });
    ball([0.78, 0.02, -0.3], [0.28, 0.32, 0.22], V, { n: 6, m: 3, ink: -1 });
    if (o.eye != null) {
      dot([1.0, 0.04, 0.4], o.eye, 4, { bias: 0.5 });
      dot([1.02, 0.04, -0.3], o.eye, 4, { bias: 0.5 });
    }
    line([1.02, -0.3, 0.02], [1.02, -0.38, 0.1], V, 0, { bias: 0.3 });
    line([0.92, -0.62, -0.2], [0.72, -0.62, 0.44], m, 0, { bias: 0.4 });
    line([0.86, -0.56, 0.1], [0.86, -0.76, 0.1], m, 0, { bias: 0.4 });
    line([0.78, -0.56, 0.32], [0.78, -0.76, 0.32], m, 0, { bias: 0.4 });
  };
  /* dome helms share a bowl */
  const bowl = (m, o = {}) =>
    ball([o.x || -0.06, o.y == null ? 0.2 : o.y, 0], [1.2 * (o.k || 1), (o.h || 1.22) * (o.k || 1), 1.06 * (o.k || 1)], m, { n: 11, m: 5, lat0: o.lat0 == null ? 0 : o.lat0, ink: 0.15 });
  H.kettle = (m, o = {}) => {
    bowl(m, { y: 0.38, h: 1.15, lat0: 0 });
    tube([[-0.05, 0.28, 0], [-0.05, 0.42, 0], [-0.05, 0.56, 0]], [[1.72, 1.92], [1.6, 1.8], [1.08, 1.22]], m, { n: 14, ink: 0.05 });
    line([-1.7, 0.42, 0.5], [0.2, 0.42, 1.62], m, 5, { bias: 0.3 });
    line([-0.05, 1.5, 0.1], [0.5, 0.7, 0.95], m, 5, { bias: 0.4 });
    if (o.strap != null) line([-0.1, 0.2, 0.92], [0.4, -0.95, 0.5], o.strap, 1, { bias: 0.4 });
  };
  H.barbute = (m, o = {}) => {
    tube([[0.06, -1.12, 0], [0.04, -0.7, 0], [0, 0.1, 0], [-0.04, 0.75, 0], [-0.08, 1.2, 0], [-0.1, 1.42, 0]], [[0.86, 0.94], [0.98, 1.08], [1.08, 1.2], [0.96, 1.06], [0.55, 0.62], [0.05, 0.08]], m, { n: 12, ink: 0.15 });
    /* the T of its face */
    for (const y of [0.02, 0.14]) line([1.16, y, -0.5], [0.94, y, 0.76], VOID, 0, { bias: 0.35 });
    line([1.2, 0.02, 0.06], [1.06, -1.02, 0.06], VOID, 0, { bias: 0.35 });
    if (px2()) line([1.2, 0.02, 0.18], [1.06, -1.02, 0.18], VOID, 0, { bias: 0.35 });
    line([-0.1, 1.44, 0.1], [0.98, 0.46, 0.1], m, 5, { bias: 0.4 });
    if (o.eye != null) dot([1.12, 0.06, 0.42], o.eye, 4, { bias: 0.7 });
  };
  const px2 = () => Fig.size() * 1 >= 2.4;
  H.bascinet = (m, o = {}) => {
    /* mail under it, then a tall pointed bowl and the dog-faced visor */
    if (o.mail != null) tube([[-0.05, -1.75, 0], [-0.02, -1.0, 0], [0, 0, 0]], [[1.75, 1.55], [1.12, 1.16], [1.0, 1.05]], o.mail, { n: 11, cap: 0 });
    tube([[-0.08, -0.55, 0], [-0.08, 0.1, 0], [-0.14, 0.75, 0], [-0.24, 1.25, 0], [-0.36, 1.66, 0]], [[1.06, 1.12], [1.12, 1.18], [0.92, 0.98], [0.52, 0.58], [0.04, 0.06]], m, { n: 11, ink: 0.15 });
    tube([[0.3, 0.02, 0], [0.86, -0.04, 0], [1.42, -0.18, 0], [1.95, -0.34, 0]], [[1.0, 0.84], [0.86, 0.72], [0.44, 0.4], [0.05, 0.08]], m, { n: 9, ink: 0.05 });
    line([1.24, 0.2, -0.3], [0.62, 0.24, 0.92], VOID, 0, { bias: 0.5 });
    for (const [x, y, z] of [
      [1.2, -0.34, 0.5],
      [0.94, -0.36, 0.66],
      [1.4, -0.4, 0.36],
    ])
      dot([x, y, z], VOID, 0, { bias: 0.5 });
    line([-0.3, 1.55, 0.1], [0.3, 0.72, 0.62], m, 5, { bias: 0.4 });
    if (o.eye != null) dot([1.1, 0.22, 0.4], o.eye, 4, { bias: 0.8 });
  };
  H.great = (m, o = {}) => {
    tube([[0.1, -1.32, 0], [0.06, -0.8, 0], [0, 0.1, 0], [-0.02, 0.86, 0], [-0.04, 1.2, 0]], [[0.96, 1.08], [1.14, 1.26], [1.18, 1.3], [1.08, 1.18], [0.82, 0.9]], m, { n: 10, ink: 0.15, sq: 0.18 });
    const t = o.trim == null ? m : o.trim;
    line([1.34, 0.94, 0.06], [1.24, -1.2, 0.06], t, 5, { bias: 0.35 });
    line([1.3, 0.34, -0.3], [0.92, 0.34, 0.92], t, 4, { bias: 0.3 });
    line([1.3, 0.14, -0.4], [0.9, 0.14, 0.92], VOID, 0, { bias: 0.35 });
    for (let i = 0; i < 4; i++) dot([1.18 - (i % 2) * 0.18, -0.4 - (i >> 1) * 0.4, 0.4 + (i % 2) * 0.32], VOID, 0, { bias: 0.35 });
    line([-0.7, 1.22, 0.5], [0.7, 1.22, 0.62], m, 5, { bias: 0.3 });
    if (o.eye != null) dot([1.14, 0.14, 0.44], o.eye, 4, { bias: 0.7 });
  };
  /* the Hound Visor: a black snout full of teeth, and a mane */
  H.hound = (m, o = {}) => {
    tube([[-0.05, -1.1, 0], [-0.05, 0.1, 0], [-0.1, 0.8, 0], [-0.16, 1.24, 0]], [[1.04, 1.1], [1.14, 1.2], [0.92, 1.0], [0.2, 0.3]], m, { n: 11, ink: 0.15 });
    tube([[0.3, 0.12, 0], [1.0, 0.02, 0], [1.9, -0.12, 0], [2.5, -0.2, 0]], [[0.96, 0.62], [0.78, 0.5], [0.46, 0.32], [0.24, 0.2]], m, { n: 9, ink: 0.05 });
    tube([[0.2, -0.72, 0], [1.0, -0.78, 0], [2.0, -0.66, 0]], [[0.82, 0.34], [0.6, 0.24], [0.2, 0.12]], m, { n: 8, ink: 0.05 });
    const t = o.teeth == null ? mat('#d8caa4', 'bone') : o.teeth;
    for (let i = 0; i < 5; i++) {
      const x = 0.95 + i * 0.34,
        z = 0.66 - i * 0.1;
      line([x, -0.32, z], [x + 0.05, -0.56, z], t, 4, { bias: 0.5 });
    }
    line([1.2, 0.36, -0.2], [0.55, 0.34, 0.95], VOID, 0, { bias: 0.4 });
    if (o.eye != null) {
      dot([1.0, 0.36, 0.55], o.eye, 4, { bias: 0.8 });
      dot([1.12, 0.36, 0.38], o.eye, 4, { bias: 0.8 });
    }
    for (const s of [1, -1]) tube([[-0.2, 0.75, s * 0.62], [-0.55, 1.5, s * 0.82], [-1.15, 2.15, s * 0.8]], [0.3, 0.2, 0.02], s < 0 ? dim(m) : m, { n: 5 });
  };
  H.sallet = (m, o = {}) => {
    bowl(m, { y: 0.24, h: 1.16, lat0: -0.12 });
    poly([[-0.9, 0.2, 0.75], [-2.1, -0.62, 0.3], [-2.1, -0.62, -0.3], [-0.9, 0.2, -0.75]], m, { ink: 0.05 });
    tube([[0.12, -0.34, 0], [0.12, 0.3, 0]], [[1.04, 1.2], [1.08, 1.16]], m, { n: 11, ink: 0.05 });
    line([1.28, 0.06, -0.4], [0.86, 0.06, 0.86], VOID, 0, { bias: 0.35 });
    line([-1.1, 0.8, 0.5], [0.6, 1.0, 0.6], m, 5, { bias: 0.3 });
    if (o.eye != null) dot([1.1, 0.06, 0.42], o.eye, 4, { bias: 0.7 });
  };
  H.crown = (m, o = {}) => {
    const y = o.y == null ? 0.72 : o.y,
      r = o.r || 1.12;
    tube([[-0.05, y - 0.22, 0], [-0.05, y + 0.2, 0]], [[r * 0.92, r], [r * 0.98, r * 1.06]], m, { n: 12, cap: 0, ink: 0.02, inside: dim(m, 0.6) });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.2,
        c = Math.cos(a),
        s = Math.sin(a);
      tube([[-0.05 + s * r, y + 0.1, c * r * 0.92], [-0.05 + s * r * 1.12, y + (o.h || 0.95), c * r * 1.02]], [0.22, 0.03], c < -0.2 ? dim(m) : m, { n: 4, ink: 0.02 });
    }
  };
  H.plume = (m, o = {}) => {
    const l = o.l || 2.6,
      w = o.sway || 0;
    for (let i = 0; i < 4; i++)
      tube(
        [
          [-0.2, 1.1, 0],
          [-0.75 - i * 0.12, 1.75 - i * 0.2, (i - 1.5) * 0.22],
          [-1.5 - i * 0.1 + w * 0.5, 1.7 - i * 0.42, (i - 1.5) * 0.3],
          [-l + w, 0.9 - i * 0.55, (i - 1.5) * 0.36],
        ],
        [0.24, 0.42, 0.36, 0.04],
        i % 2 ? dim(m, 0.2) : m,
        { n: 5, ink: 0.1 }
      );
  };
  H.crest = (m, o = {}) => {
    /* a stiff comb of horsehair, front to back */
    const p = [];
    for (let i = 0; i <= 7; i++) {
      const a = 0.35 + (i / 7) * 2.5;
      p.push([Math.cos(a) * (2.0 + (i % 2) * 0.14) - 0.1, Math.sin(a) * (2.05 + (i % 2) * 0.12) + 0.1, 0]);
    }
    p.push([-1.2, 0.2, 0], [-0.7, 1.05, 0], [0, 1.38, 0], [0.7, 1.05, 0]);
    for (const z of [-0.16, 0.16]) poly(p.map(q => [q[0], q[1], z]), m, { v: z > 0 ? 0.62 : 0.4, ink: 0.1 });
  };
  H.horns = (m, o = {}) => {
    const l = o.l || 1.6;
    for (const s of [-1, 1])
      tube(
        [
          [0, 0.75, s * 0.7],
          [-0.1, 1.15 + 0.2 * l, s * (1.1 + 0.25 * l)],
          [0.15, 1.1 + 0.95 * l, s * (1.15 + 0.35 * l)],
          [0.6, 1.1 + 1.45 * l, s * (0.95 + 0.2 * l)],
        ],
        [0.36, 0.3, 0.2, 0.02],
        s < 0 ? dim(m) : m,
        { n: 6 }
      );
  };
  H.antlers = (m, o = {}) => {
    for (const s of [-1, 1]) {
      const M = s < 0 ? dim(m) : m,
        a = [0, 0.85, s * 0.55],
        b = [-0.5, 1.9, s * 1.15],
        c = [-0.2, 3.0, s * 1.7],
        e = [0.2, 3.9, s * 1.6];
      tube([a, b, c, e], [0.22, 0.2, 0.16, 0.03], M, { n: 5 });
      tube([b, [0.35, 2.5, s * 1.3]], [0.15, 0.02], M, { n: 4 });
      tube([c, [-0.95, 3.55, s * 2.1]], [0.14, 0.02], M, { n: 4 });
    }
  };
  H.sack = (m, o = {}) => {
    tube([[0.05, -1.05, 0], [0.05, -0.72, 0], [0.08, -0.1, 0], [-0.02, 0.62, 0], [-0.08, 1.08, 0], [-0.1, 1.25, 0]], [[0.72, 0.74], [0.8, 0.86], [1.02, 1.12], [0.98, 1.06], [0.52, 0.6], [0.08, 0.1]], m, { n: 10 });
    if (o.rope != null) tube([[0.05, -1.02, 0], [0.05, -0.78, 0]], [[0.95, 0.96], [0.92, 0.94]], o.rope, { n: 9, ink: 0.02 });
    dot([1.12, 0.1, 0.36], VOID, 0, { bias: 0.4, w: 2 });
    dot([1.16, 0.1, -0.24], VOID, 0, { bias: 0.4 });
    line([1.06, -0.42, -0.2], [0.82, -0.42, 0.6], VOID, 0, { bias: 0.35 });
    for (let i = 0; i < 3; i++) line([1.0 - i * 0.08, -0.26, -0.1 + i * 0.28], [0.98 - i * 0.08, -0.62, -0.1 + i * 0.28], VOID, 0, { bias: 0.35 });
    line([-0.2, 1.1, 0.35], [-0.5, 0.1, 0.9], m, 1, { bias: 0.3 });
    if (o.eye != null) dot([1.16, 0.12, 0.38], o.eye, 4, { bias: 0.6 });
  };
  H.cone = (m, o = {}) => {
    /* the penitent's capirote: tall point, two holes */
    const l = o.l || 3.1;
    tube([[0.05, -1.75, 0], [0.05, -0.9, 0], [0, 0, 0], [-0.05, 0.75, 0], [-0.25, 0.75 + l * 0.6, 0], [-0.5, 0.75 + l, 0]], [[1.7, 1.45], [1.1, 1.14], [1.06, 1.14], [0.92, 1.0], [0.42, 0.44], [0.04, 0.05]], m, { n: 10 });
    dot([1.12, 0.18, 0.34], VOID, 0, { bias: 0.4, w: 2 });
    dot([1.14, 0.18, -0.3], VOID, 0, { bias: 0.4, w: 2 });
    line([0.4, 0.9, 0.5], [-0.35, 3.0, 0.1], m, 1, { bias: 0.4 });
    line([0.9, -0.5, 0.5], [0.75, -1.5, 0.75], m, 1, { bias: 0.4 });
    if (o.eye != null) {
      dot([1.16, 0.22, 0.38], o.eye, 4, { bias: 0.7 });
      dot([1.16, 0.22, -0.26], o.eye, 4, { bias: 0.7 });
    }
  };
  H.veil = (m, w, o = {}) => {
    /* wimple and veil round a pale face */
    ball([0.02, -0.02, 0], [1.04, 1.2, 0.94], w, { n: 9, m: 5 });
    if (o.skin != null) {
      ball([0.34, -0.02, 0.06], [0.84, 0.9, 0.74], o.skin, { n: 8, m: 5, ink: 0.02 });
      dot([1.08, 0.12, 0.26], VOID, 0, { bias: 0.4 });
      dot([1.1, 0.12, -0.24], VOID, 0, { bias: 0.4 });
      line([1.02, -0.4, -0.1], [0.94, -0.4, 0.22], VOID, 0, { bias: 0.4 });
      if (o.tears != null) for (const z of [0.26, -0.24]) line([1.08, 0.02, z], [1.0, -0.6, z], o.tears, 3, { bias: 0.5 });
    }
    const rows = [];
    for (let i = 0; i < 5; i++) {
      const t = i / 4,
        r = [];
      for (let j = 0; j <= 9; j++) {
        const a = 0.92 + ((Math.PI * 2 - 1.84) * j) / 9,
          k = i === 0 ? 0.3 : 1.1 + t * 0.42;
        r.push([Math.cos(a) * k * 1.06 - 0.12 - t * 0.12 + (o.blow || 0) * t * t, i === 0 ? 1.36 : 1.0 - t * (o.l || 3.0), Math.sin(a) * k]);
      }
      rows.push(r);
    }
    sheet(rows, m, { back: dim(m, 0.5), rag: 0.3, seed: 2, flip: true });
  };
  H.hat = (m, o = {}) => {
    tube([[-0.05, 0.5, 0], [-0.05, 0.66, 0]], [[(o.r || 2.0) * 0.94, o.r || 2.0], [1.0, 1.1]], m, { n: 14, ink: 0.05 });
    tube([[-0.05, 0.6, 0], [-0.1, 1.5, 0], [-0.16, 1.62, 0]], [[0.92, 1.0], [0.76, 0.82], [0.4, 0.45]], m, { n: 10, ink: 0.02 });
    if (o.band != null) tube([[-0.05, 0.66, 0], [-0.05, 0.86, 0]], [[0.98, 1.06], [0.94, 1.02]], o.band, { n: 10, ink: -1, cap: 0 });
  };
  H.beak = (m, o = {}) => {
    ball([0, 0.08, 0], [1.02, 1.12, 0.92], m, { n: 9, m: 5 });
    tube([[0.5, 0.0, 0], [1.2, -0.12, 0], [1.95, -0.5, 0], [2.4, -0.95, 0]], [[0.6, 0.55], [0.42, 0.4], [0.22, 0.24], [0.03, 0.04]], m, { n: 7, ink: 0.05 });
    const g = o.glass == null ? mat('#9fc07a', 'glow') : o.glass;
    ball([0.74, 0.28, 0.5], [0.24, 0.27, 0.2], VOID, { n: 6, m: 3, ink: 0.02 });
    dot([0.98, 0.32, 0.56], g, 4, { bias: 0.5 });
    line([1.1, -0.1, 0.45], [2.1, -0.66, 0.2], m, 0, { bias: 0.3 });
  };
  H.wreath = (m, o = {}) => {
    /* weed or hair hanging in strings round the head; l length, n strings */
    const n = o.n || 8,
      l = o.l || 2.4;
    ball([-0.14, 0.3, 0], [1.1, 1.06, 0.98], m, { n: 9, m: 4, lat0: 0 });
    for (let i = 0; i < n; i++) {
      const o0 = o.open == null ? 1.25 : o.open,
        a = o0 + ((Math.PI * 2 - o0 * 2) * i) / (n - 1),
        x = Math.cos(a) * 1.0 - 0.12,
        z = Math.sin(a) * 0.98,
        q = l * (0.7 + 0.5 * Math.abs(Math.sin(i * 2.7)));
      tube([[x * 0.8, 0.9, z * 0.8], [x * 1.12, 0.1, z * 1.1], [x * 1.2 + (o.blow || 0) * 0.5, 0.1 - q * 0.6, z * 1.12], [x * 1.1 + (o.blow || 0), 0.1 - q, z * 1.05]], [0.34, 0.3, 0.24, 0.03], z < 0 ? dim(m) : m, { n: 5, ink: 0.1 });
    }
  };

  /* ---------- a cloak hung from the shoulders along a chain of points (figure space, top to bottom) ----------
     w0, w1: half-widths across the back, top and hem; fan: how far the hem spreads across the way it blows */
  function cloak(S, chain, m, o = {}) {
    const u = S.u * (0.55 + 0.45 * S.b),
      n = o.n || 7,
      R = chain.length,
      rows = [],
      w0 = o.w0 || 2.9,
      w1 = o.w1 || 4.2,
      fan = o.fan || 0,
      r = S.axC.r,
      t = o.t || 0;
    for (let i = 0; i < R; i++) {
      const k = i / (R - 1),
        c = chain[i],
        q0 = chain[i > 0 ? i - 1 : 0],
        q1 = chain[i < R - 1 ? i + 1 : i],
        dx = q1[0] - q0[0],
        dy = q1[1] - q0[1],
        dl = Math.hypot(dx, dy) || 1,
        /* across the fall of the cloth, in the plane of the picture; points up and back when it streams */
        ax = dy / dl,
        ay = -dx / dl,
        w = (w0 + (w1 - w0) * k) * u,
        row = [];
      for (let j = 0; j <= n; j++) {
        const q = (j / n) * 2 - 1,
          fold = Math.sin(j * 2.4 + t * 2.2 - i * 0.7) * (0.12 + 0.88 * k) * 0.62 * u,
          wrap = (1 - k) * (1 - Math.abs(q)) * -0.6 * u,
          f = q * fan * Math.pow(k, 0.8) * u;
        row.push([
          c[0] + r[0] * q * w + ax * f + fold * 0.55 + wrap,
          c[1] + r[1] * q * w + ay * f + fold * 0.25 - Math.abs(q) * (1 - k) * 0.35 * u,
          (c[2] || 0) - 1.35 * u * (1 - k * 0.5) + r[2] * q * w + fold * 1.3,
        ]);
      }
      rows.push(row);
    }
    const back = o.lining == null ? dim(m, 0.45) : o.lining,
      rag = (o.rag == null ? 3 : o.rag) * u;
    if (o.hem == null) sheet(rows, m, { back, rag, seed: o.seed || 1, ink: 0.35, flip: o.flip });
    else {
      /* a border of another colour along the bottom */
      const a = rows[R - 2],
        z = rows[R - 1],
        cut = a.map((p, j) => mix(p, z[j], 0.42));
      sheet([...rows.slice(0, R - 1), cut], m, { back, ink: 0.35, flip: o.flip });
      sheet([cut, z], o.hem, { back: o.hem, rag, seed: o.seed || 1, ink: 0.35, flip: o.flip });
    }
    if (o.folds !== 0)
      for (let j = 1; j < n; j += 2)
        for (let i = 1; i < R - 1; i++) line(rows[i][j], rows[i + 1][j], m, i < 2 ? 2 : 1, { bias: 0.25 });
    return rows;
  }
  /* a strip of cloth following the same chain: scarf ends, sashes */
  function ribbon(root, chain, m, o = {}) {
    const w = o.w || 1,
      R = chain.length,
      rows = [],
      t = o.t || 0,
      l = o.l || 1;
    for (let i = 0; i < R; i++) {
      const k = i / (R - 1),
        s = Math.sin(t * 5 - i * 1.15 + (o.seed || 0)) * k * (o.wave == null ? 1.1 : o.wave),
        x = root[0] + chain[i][0] * l,
        y = root[1] + chain[i][1] * l * (o.lift == null ? 1 : o.lift) + s,
        h = w * (0.75 + 0.45 * k);
      rows.push([
        [x, y + h, root[2] + 0.35],
        [x - 0.12, y - h, root[2] - 0.35],
      ]);
    }
    sheet(rows, m, { rag: 1.6, seed: o.seed || 1, ink: 0.3 });
  }

  /* ---------- a pair of wings on the shoulders. flap: angle up (+) or down; sweep folds them back along the body;
     feathers end in points, skin is drawn tight between long fingers ---------- */
  function wings(S, m, o = {}) {
    const u = S.u,
      span = (o.span || 12) * u,
      ch = (o.chord || 6) * u,
      n = o.n || 6,
      R = 3,
      root = o.root || add(add(S.nk, S.axC.f, -1.1 * u), [0, -1.3 * u, 0]),
      fr = S.axC;
    for (const s of [-1, 1]) {
      const M = s < 0 ? dim(m, 0.42) : m,
        bones = [];
      let p = add(root, fr.r, s * 1.5 * u);
      const sw = o.sweep || 0;
      for (let i = 0; i <= n; i++) {
        bones.push(p);
        const k = i / n,
          a = (o.flap || 0) + (o.curl || 0) * k,
          q = sw + (o.bend || 0.5) * k,
          c = Math.cos(a) * Math.cos(q),
          d = [-Math.sin(q), Math.sin(a) * Math.cos(q), 0];
        const st = span / n;
        p = [p[0] + (fr.f[0] * d[0] + fr.r[0] * c * s) * st, p[1] + (d[1] + fr.r[1] * c * s) * st, p[2] + (fr.f[2] * d[0] + fr.r[2] * c * s) * st];
      }
      const rows = [];
      for (let j = 0; j <= R; j++) {
        const t = j / R,
          row = [];
        for (let i = 0; i <= n; i++) {
          const k = i / n,
            w = ch * (o.skin ? 0.55 + 0.75 * Math.sin(Math.min(1, k * 1.15) * Math.PI) * (1 - k * 0.2) : 0.62 + 0.9 * k * (1.5 - k)),
            b = bones[i];
          row.push([b[0] - fr.f[0] * w * t - 0.1 * w * t, b[1] - w * t * (o.hang == null ? 0.55 : o.hang) + (o.skin && i % 2 && j === R ? w * 0.22 : 0), b[2] - fr.f[2] * w * t]);
        }
        rows.push(row);
      }
      sheet(rows, M, { back: dim(M, 0.4), rag: o.skin ? 0 : (o.rag == null ? 2.2 : o.rag) * u, seed: s + 3, ink: 0.3, flip: s > 0 });
      if (o.skin) for (let i = 1; i <= n; i += 1) line(bones[Math.min(i, n)], rows[R][i], M, i % 2 ? 0 : 1, { bias: 0.3 });
      else for (let i = 1; i < n; i++) line(rows[1][i], rows[R][i], M, 1, { bias: 0.3 });
      tube(bones, bones.map((_, i) => (0.62 - (0.42 * i) / n) * u), o.arm == null ? M : s < 0 ? dim(o.arm, 0.42) : o.arm, { n: 5, ink: 0.1 });
    }
  }

  return { wings, add, sub, mix, unit, cross, len, axes, bend, dirUp, skel, dim, leg, boot, torso, onChest, skirt, belt, arm, hand, pauldron, cuirass, fauld, greaves, neck, mantle, H, inHead, get face() { return face; }, cloak, ribbon };
})();
