'use strict';
/* ===== Beasts and things: everything that doesn't walk like a man ===== */
const Beasts = (() => {
  const { mat, tube, ball, box, poly, sheet, line, dot, at, VOID } = Fig,
    { dim, bend, mix, add, unit, sub } = Body,
    TAU = Math.PI * 2;
  const mark = (e, key, p) => figMark(e, key, p);

  /* ---------- four legs ----------
     o: L length, H height at the shoulder, coat, r body depths, leg thickness, stride, lift, hoof */
  function legs4(o, ph, run) {
    const { L, H } = o,
      gait = run ? [0, 0.1, 0.5, 0.6] : [0, 0.5, 0.25, 0.75],
      st = o.stride * (run ? 1.5 : 1),
      up = o.lift * (run ? 1.4 : 1),
      th = o.leg;
    /* far hind, near hind, far fore, near fore */
    [
      [-1, -1, gait[0]],
      [-1, 1, gait[1]],
      [1, -1, gait[2]],
      [1, 1, gait[3]],
    ].forEach(([end, s, off]) => {
      const M = s < 0 ? dim(o.coat, 0.4) : o.coat,
        hf = s < 0 ? dim(o.hoof, 0.3) : o.hoof,
        root = end < 0 ? [-L * 0.42 + (o.dx || 0), H * 0.78, s * o.w * 0.6] : [L * 0.4 + (o.dx || 0), H * 0.74, s * o.w * 0.55];
      let f;
      if (o.pose) f = o.pose(end, s);
      else {
        const [x, y] = walkFoot((ph / TAU + off) * TAU, 1, st * (o.still || 0), up);
        f = [x * 1, y * (o.still || 0)];
      }
      const foot = [root[0] + f[0] + (end < 0 ? -0.4 : 0.2), f[1], root[2]];
      if (end < 0) {
        const hock = [foot[0] - H * 0.1, foot[1] + H * 0.27, foot[2]],
          [kn, hk] = bend(root, hock, H * 0.3, H * 0.33, [1, 0.1, 0.1 * s]);
        tube([add(root, [-0.3, 0.12 * H, 0]), mix(root, kn, 0.5), kn], [th * 2.1, th * 1.9, th * 1.25], M, { n: 7, ink: 0.3 });
        tube([kn, hk], [th * 1.2, th * 0.72], M, { n: 6 });
        tube([hk, [foot[0], foot[1] + H * 0.05, foot[2]]], [th * 0.7, th * 0.62], M, { n: 6 });
      } else {
        const wr = [foot[0] - H * 0.01, foot[1] + H * 0.24, foot[2]],
          [el, w2] = bend(root, wr, H * 0.28, H * 0.3, [-1, 0.1, 0.1 * s]);
        tube([add(root, [0.2, 0.08 * H, 0]), mix(root, el, 0.5), el], [th * 1.8, th * 1.6, th * 1.1], M, { n: 7, ink: 0.3 });
        tube([el, w2], [th * 1.05, th * 0.72], M, { n: 6 });
        tube([w2, [foot[0], foot[1] + H * 0.05, foot[2]]], [th * 0.7, th * 0.62], M, { n: 6 });
      }
      if (o.claw) tube([[foot[0] - 0.3, foot[1] + 0.35, foot[2]], [foot[0] + th * 1.7, foot[1] + 0.3, foot[2]]], [[th * 0.8, 0.45], [th * 0.5, 0.25]], hf, { n: 6, ink: 0.1 });
      else tube([[foot[0], foot[1] + H * 0.075, foot[2]], [foot[0] + th * 0.25, foot[1], foot[2]]], [th * 0.72, th * 1.2], hf, { n: 7, ink: 0.05 });
    });
  }

  function hound(c, e, k) {
    const hell = k === 'hellhound',
      st = e.state,
      coat = mat(hell ? '#3a2522' : '#5a4a3c', 'fur'),
      dark = mat(hell ? '#241614' : '#3a2e28', 'fur'),
      bone = mat('#cdbf9a', 'bone'),
      a = figMem(e),
      speed = Math.abs(e.vx || 0),
      run = speed > 45 || ['pounce', 'lunge', 'leap'].includes(st),
      air = ['pounce', 'lunge', 'leap'].includes(st),
      coil = figEase(a, 'co', st === 'wind' ? 1 : 0, 12),
      mv = figEase(a, 'mv', clamp(speed / 20, 0, 1), 12),
      ph = (e.walk || 0) * (run ? 1.6 : 1),
      bob = run ? Math.sin(ph * 1) * 0.8 : 0;
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 0, 0], { ry: -0.32, rz: air ? 0.12 : -coil * 0.06 }, () => {
      const y = 9.4 + bob - coil * 1.8,
        o = { L: 14, H: 10.6, w: 2.5, leg: 0.72, stride: 4.2, lift: 2.6, coat, hoof: dark, claw: 1, still: mv, dx: 0 };
      if (air) o.pose = (end, s) => (end < 0 ? [-5.6 - s * 0.6, 2.6] : [6 + s * 0.8, 4.2]);
      legs4(o, ph, run);
      /* a starved trunk: deep ribs, no belly */
      tube([[-7.4, y - 0.2, 0], [-5.4, y + 0.5, 0], [-1.6, y - 0.1, 0], [2.6, y - 0.6 - coil, 0], [6, y + 0.1 - coil * 1.4, 0], [8, y + 1.5 - coil * 1.6, 0]], [[1.5, 1.4], [2.2, 2.0], [1.7, 1.5], [2.4, 2.8], [2.2, 2.5], [1.3, 1.4]], coat, { n: 9 });
      for (let i = 0; i < 5; i++) line([-0.6 + i * 1.15, y + 1.2, 2.1], [-1.2 + i * 1.15, y - 2.2, 2.2], coat, 1, { bias: 0.5 });
      /* spine */
      for (let i = 0; i < 8; i++) {
        const x = -5.6 + i * 1.6,
          h = y + 1.9 - Math.abs(i - 3) * 0.06 - (i > 4 ? coil * 0.6 : 0);
        tube([[x, h - 0.5, 0], [x - 0.7, h + (hell ? 1.7 : 1.15), 0]], [0.55, 0.03], hell ? mat('#ff8a3a', 'glow') : dark, { n: 4, ink: hell ? -1 : 0.2 });
      }
      if (hell) for (let i = 0; i < 4; i++) mark(e, 'fire', [-4 + i * 3, y + 3.2, 0]);
      /* tail */
      const w = Math.sin(time * 7) * 0.8;
      tube([[-7.2, y + 0.4, 0], [-10, y + 1.4 - coil * 2, 0.4], [-12.4, y + 0.6 + w - coil * 3, 0.8]], [0.7, 0.45, 0.05], coat, { n: 5 });
      /* neck and head */
      const hx = 10.6 + (air ? 1.2 : 0),
        hy = y + 3.0 - coil * 2.6 - (run ? 1 : 0);
      tube([[6.2, y + 0.4 - coil * 1.4, 0], [8.4, y + 2 - coil * 2, 0], [hx - 0.4, hy, 0]], [[1.7, 1.9], [1.35, 1.6], [1.2, 1.3]], coat, { n: 8 });
      at([hx, hy, 0], { rz: air ? 0.1 : -0.18, ry: -0.18, s: 1.65 }, () => {
        const jaw = air || st === 'wind' ? 0.75 : 0.28 + Math.sin(time * 9) * 0.08;
        ball([0, 0.1, 0], [1.05, 0.95, 0.85], coat, { n: 8, m: 5 });
        tube([[0.5, 0.1, 0], [1.4, -0.1, 0], [2.3, -0.24, 0]], [[0.6, 0.5], [0.44, 0.36], [0.26, 0.22]], coat, { n: 7, ink: -1 });
        at([0.3, -0.35, 0], { rz: -jaw }, () => tube([[0, 0, 0], [1.8, -0.02, 0]], [[0.5, 0.26], [0.18, 0.12]], coat, { n: 6, ink: 0.05 }));
        for (let i = 0; i < 3; i++) dot([1.1 + i * 0.44, -0.42, 0.32 - i * 0.05], bone, 5, { bias: 0.4 });
        dot([2.36, -0.06, 0.1], VOID, 0, { bias: 0.4, w: 1 });
        const eye = mat(hell ? '#ffd060' : '#ff5a2a', 'glow');
        dot([0.82, 0.38, 0.5], eye, 4, { bias: 0.5 });
        mark(e, 'eyes', [0.82, 0.38, 0.5]);
        for (const s of [-1, 1]) tube([[-0.2, 0.7, s * 0.5], [-1.0, 1.5 - coil * 0.7, s * 0.75]], [0.38, 0.03], s < 0 ? dim(coat) : coat, { n: 4 });
      });
      if (e.kesh || e.garb) tube([[-1.8, y - 0.1, 0], [3, y - 0.4, 0]], [[1.95, 1.9], [2.6, 3]], mat('#a08860'), { n: 9, ink: 0.05, cap: 0 });
    });
    Fig.end(c);
  }

  /* ---------- a horse. o: k size, coat, mane, run, ph, rear, bard (cloth), trim, dead, armour, saddle ---------- */
  function horse(o) {
    const k = o.k || 1,
      coat = o.coat,
      mane = o.mane,
      t = time,
      run = o.run,
      bob = run ? Math.sin(o.ph) * 0.9 : 0,
      y = 16.4 + bob;
    const inner = () => {
      legs4({ L: 21, H: 17.6, w: 4.2, leg: 1.05, stride: 5.4, lift: 4.2, coat, hoof: o.hoof || mat('#2a2320'), still: o.still == null ? 1 : o.still, pose: o.pose }, o.ph, run);
      tube(
        [[-12, y + 0.6, 0], [-9.4, y + 1.2, 0], [-4, y, 0], [2, y - 0.5, 0], [7, y + 0.2, 0], [10.4, y + 1.6, 0]],
        [[2.2, 2.4], [3.7, 4.1], [3.7, 3.9], [3.9, 4.3], [3.5, 4.2], [2.2, 3.0]],
        coat,
        { n: 11 }
      );
      if (o.dead) {
        for (let i = 0; i < 6; i++) line([-3.4 + i * 1.7, y + 2.2, 3.4], [-4.2 + i * 1.7, y - 3, 3.6], mat('#cbbd98', 'bone'), 4, { bias: 0.7 });
        for (let i = 0; i < 5; i++) line([-2.6 + i * 1.7, y + 1.8, 3.5], [-3.4 + i * 1.7, y - 2.6, 3.7], VOID, 0, { bias: 0.6 });
      }
      /* neck, head */
      const nod = o.nod || 0,
        nx = 15.4 + nod * 1.5,
        ny = y + 11.4 - nod * 4 + (run ? Math.sin(o.ph + 0.6) * 0.7 : Math.sin(t * 1.4) * 0.3);
      tube([[8, y + 0.6, 0], [11, y + 4.6, 0], [13.4, y + 8.6 - nod * 2, 0], [nx - 0.4, ny, 0]], [[2.7, 4.0], [2.1, 3.1], [1.7, 2.3], [1.45, 1.8]], coat, { n: 9 });
      at([nx, ny, 0], { rz: -0.72 - nod * 0.3, ry: -0.12, s: 1.75 }, () => {
        ball([0.1, 0.1, 0], [1.15, 1.05, 0.88], coat, { n: 9, m: 5 });
        tube([[0.4, 0, 0], [1.9, -0.16, 0], [3.3, -0.22, 0], [3.9, -0.3, 0]], [[0.84, 0.94], [0.6, 0.66], [0.54, 0.56], [0.3, 0.34]], coat, { n: 9, ink: -1 });
        line([3.6, -0.5, 0.1], [2.8, -0.56, 0.42], VOID, 0, { bias: 0.3 });
        dot([3.6, 0.02, 0.36], VOID, 0, { bias: 0.4 });
        dot([0.95, 0.34, 0.7], o.eye == null ? VOID : o.eye, o.eye == null ? 0 : 4, { bias: 0.4, w: o.eye == null ? 2 : 1 });
        if (o.mark && o.eye != null) mark(o.mark, 'eyes', [0.95, 0.34, 0.7]);
        for (const s of [-1, 1]) tube([[-0.4, 0.86, s * 0.42], [-0.55, 1.9, s * 0.56]], [0.3, 0.03], s < 0 ? dim(coat) : coat, { n: 4 });
        if (o.armour != null) {
          tube([[0.2, 0.2, 0], [1.9, 0.02, 0], [3.4, -0.02, 0]], [[0.94, 1.0], [0.7, 0.72], [0.4, 0.42]], o.armour, { n: 8, ink: 0.05, a0: 0.1, a1: Math.PI - 0.1 });
          tube([[0.9, 0.9, 0], [1.5, 2.7, 0]], [0.28, 0.03], o.trim, { n: 5 });
        }
        if (o.skull) {
          ball([0.9, 0.3, 0.55], [0.4, 0.4, 0.4], VOID, { n: 6, m: 4, ink: -1 });
          for (let i = 0; i < 5; i++) line([2.0 + i * 0.32, -0.4, 0.5], [2.0 + i * 0.32, -0.66, 0.46], mat('#cbbd98', 'bone'), 5, { bias: 0.4 });
        }
        /* bridle */
        line([2.4, 0.55, 0.3], [2.3, -0.62, 0.52], o.leather, 1, { bias: 0.4 });
        line([0.2, 1.0, 0.5], [2.3, -0.1, 0.62], o.leather, 1, { bias: 0.4 });
      });
      /* mane and tail */
      for (let i = 0; i < 7; i++) {
        const q = i / 6,
          p = [8.6 + q * 5.2, y + 3.6 + q * 7.8 - nod * q * 3, 0],
          s = Math.sin(t * 5 - i * 0.7) * 0.6;
        tube([p, add(p, [-1.9, 0.5 + s * 0.3, 0.6]), add(p, [-3.6 - (run ? 1.8 : 0), -1.6 + (run ? 1.6 : 0) + s, 1.4])], [0.8, 0.7, 0.04], mane, { n: 5, ink: 0.1 });
      }
      for (let i = 0; i < 4; i++) {
        const s = Math.sin(t * 3.4 + i) * 0.8;
        tube([[-11.8, y + 2, (i - 1.5) * 0.4], [-14 - (run ? 2.4 : 0), y + 1.2 + (run ? 0.8 : 0), (i - 1.5) * 0.7], [-15 - (run ? 4 : 0) + s * 0.5, y - 5 + (run ? 4 : 0), (i - 1.5) * 0.9], [-14.6 - (run ? 6.5 : 0) + s, y - 10 + (run ? 7 : 0) + i * 0.7, (i - 1.5)]], [0.7, 0.85, 0.7, 0.04], i % 2 ? dim(mane, 0.2) : mane, { n: 5, ink: 0.15 });
      }
      if (o.bard != null) {
        /* a caparison down to the knees */
        for (const s of [-1, 1]) {
          const rows = [],
            n = 9;
          for (let i = 0; i < 4; i++) {
            const r = [];
            for (let j = 0; j <= n; j++) {
              const q = j / n,
                x = -12.4 + q * 22.6,
                w = 4.1 + Math.sin(q * Math.PI) * 0.4,
                yy = y + 3.4 - i * 3.3,
                wv = Math.sin(j * 1.3 + t * 3 + o.ph) * 0.35 * i;
              r.push([x + (run ? -i * 0.5 : 0) + wv * 0.4, i === 0 ? y + 4.3 : yy, s * (i === 0 ? 1.4 : w + i * 0.16 + wv)]);
            }
            rows.push(r);
          }
          sheet(rows, s < 0 ? dim(o.bard, 0.4) : o.bard, { rag: 1.6, seed: 4, ink: 0.15 });
          if (s > 0 && o.trim != null) {
            for (let j = 0; j < n; j++) line(rows[3][j], rows[3][j + 1], o.trim, 4, { bias: 0.5 });
            for (const x of [-7.6, 0.6]) {
              line([x, y + 2, 4.7], [x, y - 3.6, 5], o.trim, 4, { bias: 0.8, w: 2 });
              line([x - 1.8, y + 0.2, 4.8], [x + 1.8, y + 0.2, 4.8], o.trim, 4, { bias: 0.8, w: 2 });
            }
          }
        }
      }
      if (o.saddle !== 0) {
        tube([[-4.4, y + 3.6, 0], [0.6, y + 3.3, 0]], [[2.8, 1.5], [2.6, 1.3]], o.leather, { n: 9, ink: 0.1 });
        tube([[-4.6, y + 4, 0], [-5, y + 7, 0]], [[2.4, 0.6], [2.2, 0.4]], o.leather, { n: 8 });
        line([-1.6, y + 3, 3.4], [-1.2, y - 5, 4.3], o.leather, 1, { bias: 1, w: 2 });
      }
    };
    at([o.x || 0, o.y || 0, 0], { rz: o.rear || 0, ry: o.yaw == null ? -0.3 : o.yaw, s: k }, inner);
  }
  /* someone in the saddle: J set so their legs hang either side */
  function seat(D, y, o = {}) {
    const u = D.h / 30;
    return {
      x: (o.x == null ? -2 : o.x) * 1,
      y,
      yaw: 0.5,
      lean: o.lean || 0.04,
      twist: o.twist || 0,
      nod: o.nod || 0,
      feet: [
        [(o.x == null ? -2 : o.x) + 3.6 * u, y - 10.4 * u, 0.1, 2.9 * u],
        [(o.x == null ? -2 : o.x) + 4.2 * u, y - 10.2 * u, 0.1, -2.9 * u],
      ],
      knee: [[1, 0.5, 0.9], [1, 0.5, -0.9]],
      hands: o.hands,
      elbow: o.elbow,
    };
  }

  function rider(c, e) {
    const st = e.state,
      a = figMem(e),
      ch = st === 'charge',
      run = ch || Math.abs(e.vx || 0) > 60,
      k = 0.82,
      rear = figEase(a, 'rr', st === 'wind' ? 0.34 : 0, 9),
      ph = (e.walk || 0) * (run ? 1.5 : 1),
      bob = (run ? Math.sin(ph) * 0.9 : 0) * k;
    e._eyes = [];
    e._fire = [];
    e._tip = null;
    const D = RIDER,
      K = foeCloth(D),
      wa = figEase(a, 'wa', ch ? 0.02 : st === 'wind' ? -0.5 : -1.05, 10);
    Fig.begin(c);
    at([-6 * rear, 0, 0], { rz: rear }, () => {
      horse({ k, coat: mat('#4f3e33', 'fur'), mane: mat('#221a18'), leather: K.leather, ph, run, still: clamp(Math.abs(e.vx || 0) / 20, 0, 1), nod: run ? 0.5 : 0.1, bard: null, pose: rear > 0.1 ? (end, s) => (end < 0 ? [0.5 + s * 0.6, 0] : [3.4 + s, 6 + s]) : null });
      const y = 21.2 * k + bob,
        J = seat(D, y, { x: -1.8 * k, lean: ch ? 0.34 : 0.05, hands: [[4.6 * 0.8 + (ch ? 1 : 0), y + 5.6, 3.6], [6.2, y + 3.2, -1.4]], elbow: [[-1, -0.5, 0.5], [-0.4, -0.8, -0.5]] }),
        S = Body.skel(D, J);
      man(S, D, K, e, { weapon: 'spear', wa });
      line(S.ha[1], [12.6 * k, 25 * k + bob, 0.6], K.leather, 2, { bias: 0.4 });
    });
    Fig.end(c);
  }
  const RIDER = { h: 24, b: 1.04, body: 'gambeson', metal: '#74797c', cloth: '#6b5a3c', skin: '#b3937a', head: 'kettle', aventail: 1, eye: '#ff4a30', cape: '#3e3226' };
  /* a simple mounted man, dressed from the same wardrobe */
  function man(S, D, K, e, o) {
    const B = Body,
      u = S.u,
      q = D.body === 'plate' ? K.dark : D.body === 'mail' ? K.mail : mat(D.cloth, D.tunic ? 'cloth' : 'quilt');
    if (K.cape) {
      const root = B.add(B.mix(S.mid, S.nk, 0.92), S.axC.f, -1.2 * u),
        ch = [];
      const th = 0.35 + clamp(Math.abs(e.vx || 0) / 130, 0, 0.9);
      let x = root[0],
        y = root[1];
      for (let i = 0; i < 6; i++) {
        ch.push([x, y, root[2]]);
        const t = th * (0.7 + i * 0.1) + Math.sin(time * 3 - i * 0.8) * 0.1;
        x -= Math.sin(t) * D.h * 0.115;
        y -= Math.cos(t) * D.h * 0.115;
      }
      B.cloak(S, ch, K.cape, { w0: 3 * S.b, w1: 4.4 * S.b, fan: 2.2, rag: 2, t: time, seed: 5 });
    }
    for (const i of [1, 0]) {
      B.leg(S, i, D.body === 'plate' ? K.dark : K.under, [1.7, 1.25, 0.9]);
      B.boot(S, i, K.boot, { hi: 0.5 });
      if (D.body === 'plate') B.greaves(S, i, K.metal, {});
    }
    B.torso(S, q);
    B.skirt(S, q, 4.6, { flare: 1.35, wave: 0.6 });
    if (D.body === 'plate') {
      B.fauld(S, K.metal, 2);
      B.cuirass(S, K.metal, { trim: K.trim });
    }
    B.belt(S, K.leather, K.trim);
    const fore = D.body === 'plate' || D.body === 'mail' ? K.metal : q;
    B.arm(S, 1, q, [1.24, 1, 0.78], { fore });
    B.hand(S, 1, fore);
    if (D.body === 'plate') B.pauldron(S, 1, K.metal, { k: 1.05, lames: 1 });
    B.neck(S, K.leather);
    if (D.fur) B.mantle(S, mat(D.fur, 'fur'), { l: 4.6, w: 5, dp: 3.5, rag: 2.2 });
    B.inHead(S, () => (typeof D.head === 'function' ? D.head : FOE_HEADS[D.head])(S, K, e, D));
    B.arm(S, 0, q, [1.24, 1, 0.78], { fore });
    if (D.body === 'plate') B.pauldron(S, 0, K.metal, { k: 1.16, lames: 2, trim: K.trim });
    if (o.weapon) {
      const p = B.add(S.ha[0], B.unit(B.sub(S.ha[0], S.el[0])), 0.5 * u);
      at(p, { rz: -o.wa, s: u * (o.ws || 1) }, () => {
        const t = Arms.A[o.weapon](o.steel || K.steel, o.arm || {});
        e._tip = Fig.mark(t);
        if (o.pennon) o.pennon(t);
      });
    }
    B.hand(S, 0, fore);
  }

  /* ---------- birds ---------- */
  function bird(c, e, k) {
    const vul = k === 'vulture',
      u = vul ? 1.45 : 1,
      st = e.state,
      a = figMem(e),
      fly = e.fly || !['perch', 'post', 'sit'].includes(st),
      black = mat(vul ? '#2f2a2c' : '#1b181f'),
      beat = (e.walk || 0) * (vul ? 1.6 : 2.2) + time * (vul ? 5 : 9) + (e.seed || 0),
      dive = st === 'dive' || st === 'swoop',
      eye = mat('#ff3a2a', 'glow');
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    const y = fly ? 4.4 : 3.6;
    const S = { u, nk: [0.6 * u, (y + 1.4) * u, 0], axC: Body.axes(0.62, fly ? (dive ? 0.7 : 0.15) : 0) };
    at([0, y * u, 0], { ry: -0.5, rz: fly ? (dive ? -0.6 : 0.05) : 0.3, s: u }, () => {
      ball([0, 0, 0], [3.5, 1.9, 1.7], black, { n: 9, m: 5 });
      /* tail */
      for (let i = -1; i < 2; i++) poly([[-2.8, 0.2, i * 0.4], [-6.2, -0.4 + Math.abs(i) * -0.3, i * 1.1 - 0.4], [-6.0, -0.7, i * 1.1 + 0.5]], black, { ink: 0.05 });
      at([3.1, 1.5, 0], { rz: fly ? -0.05 : -0.3 }, () => {
        if (vul) {
          const sk = mat('#b56a58', 'skin');
          tube([[-1.2, -0.8, 0], [0.4, 0.2, 0], [1.4, 1.2, 0]], [0.8, 0.6, 0.55], sk, { n: 6 });
          ball([1.7, 1.5, 0], [1.05, 0.95, 0.8], sk, { n: 7, m: 4 });
          tube([[2.4, 1.5, 0], [3.7, 1.2, 0], [4.1, 0.5, 0]], [0.5, 0.36, 0.05], mat('#c8b27a', 'bone'), { n: 5 });
          dot([2.2, 1.8, 0.5], eye, 4, { bias: 0.5 });
          mark(e, 'eyes', [2.2, 1.8, 0.5]);
          tube([[-1.3, -0.7, 0], [-0.4, 0.1, 0]], [[1.7, 1.7], [1.2, 1.2]], mat('#c9bfae', 'fur'), { n: 8 });
        } else {
          ball([0, 0, 0], [1.4, 1.3, 1.1], black, { n: 7, m: 4 });
          tube([[1.0, 0, 0], [2.4, -0.2, 0], [3.1, -0.6, 0]], [0.55, 0.38, 0.04], mat('#5c5358', 'bone'), { n: 5, ink: 0.05 });
          dot([0.9, 0.4, 0.6], eye, 4, { bias: 0.5 });
          mark(e, 'eyes', [0.9, 0.4, 0.6]);
        }
      });
      if (!fly)
        for (const s of [-1, 1]) {
          tube([[0.2, -1.4, s * 0.7], [0.4, -y, s * 0.8]], [0.24, 0.2], mat('#7a6a4a', 'bone'), { n: 4 });
          for (const x of [1.2, 0.8, -0.7]) line([0.4, -y + 0.1, s * 0.8], [0.4 + x, -y + 0.1, s * 0.8 + 0.2], mat('#7a6a4a', 'bone'), 3, { bias: 0.3 });
        }
    });
    if (fly) Body.wings(S, black, { span: 10.5, chord: 5.6, flap: dive ? 0.5 : 0.15 + Math.sin(beat) * 0.85, curl: dive ? -0.2 : -0.2 - Math.cos(beat) * 0.6, sweep: dive ? 0.95 : 0.1, bend: 0.6, rag: 2.4, n: 6, root: [0.6 * u, (y + 0.9) * u, 0], hang: dive ? 0.4 : 0.95 });
    else for (const s of [1]) at([-0.4, (y + 0.5) * u, 1.2 * u], { ry: -0.5, rz: 0.35, s: u }, () => ball([-0.8, 0, 0], [3.4, 1.5, 0.7], black, { n: 8, m: 4, ink: 0.05 }));
    Fig.end(c);
  }

  /* ---------- the bloated ---------- */
  function swollen(c, e, k) {
    const beg = k === 'beggar',
      st = e.state,
      a = figMem(e),
      wob = Math.sin(time * 3 + (e.seed || 0)) * 0.03,
      sw = (st === 'swell' ? 1 + (1 - clamp((e.st || 0) / 0.9, 0, 1)) * 0.32 : 1) + wob * 0.6 + figEase(a, 'lw', st === 'wind' ? 0.12 : 0, 8),
      ph = e.walk || 0,
      hide = mat(beg ? '#8f8a66' : '#8c9360', 'skin'),
      pale = mat(beg ? '#a89f7c' : '#a6a878', 'skin'),
      rag = mat(beg ? '#54473a' : '#4b4a34'),
      pus = mat(st === 'swell' ? '#ffe27a' : '#d2cf7c', st === 'swell' ? 'glow' : 'skin'),
      k0 = beg ? 0.86 : 1,
      lur = figEase(a, 'lu', st === 'lurch' ? 1 : 0, 14);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([lur * 2, 0, 0], { ry: -0.88, rz: Math.sin(ph) * 0.05 - lur * 0.22, s: k0 }, () => {
      for (const s of [-1, 1]) {
        const w = Math.sin(ph + (s > 0 ? 0 : Math.PI)),
          M = s < 0 ? dim(hide) : hide;
        tube([[s * 0.4 - 0.4, 7, s * 3.4], [w * 1.8 + 0.6, 3.4, s * 3.6], [w * 2.4, 0.8, s * 3.4]], [2.6, 2.1, 1.7], M, { n: 8 });
        tube([[w * 2.4 - 1, 0.6, s * 3.4], [w * 2.4 + 2.4, 0.5, s * 3.6]], [[1.4, 0.7], [1.0, 0.5]], M, { n: 7 });
      }
      const R = 8.4 * sw,
        cy = 6.2 + R * 0.62;
      ball([-0.4, cy, 0], [R, R * 0.96, R * 0.92], hide, { n: 13, m: 8 });
      ball([-1.4, cy + R * 0.72, 0], [R * 0.6, R * 0.5, R * 0.72], hide, { n: 10, m: 5, ink: 0.2 });
      /* rags still tied round it */
      const rows = [];
      for (let i = 0; i < 3; i++) {
        const r = [];
        for (let j = 0; j <= 14; j++) {
          const q = (j / 14) * TAU,
            g = R * (0.93 - i * 0.05 + (i === 0 ? 0.05 : 0.08));
          r.push([-0.4 + Math.cos(q) * g, cy - R * (0.34 + i * 0.22), Math.sin(q) * g * 0.92]);
        }
        rows.push(r);
      }
      sheet(rows, rag, { rag: 2.4, seed: 3, ink: 0.1 });
      /* the mouth that opened in its belly */
      if (!beg) {
        const o = 0.5 + (st === 'swell' ? 0.5 : 0) + Math.sin(time * 2.4) * 0.14;
        const my = cy + R * 0.12,
          bn = mat('#ddd0a6', 'bone'),
          gum = mat('#8c3a3a', 'skin'),
          hh = 1.5 * o + 0.7;
        ball([R * 0.84 - 0.4, my, 0], [R * 0.17, hh + 0.7, 5.0], gum, { n: 10, m: 5, ink: 0.05 });
        ball([R * 0.88 - 0.4, my, 0], [R * 0.17, hh, 4.4], VOID, { n: 10, m: 5, ink: -1 });
        for (let i = 0; i < 7; i++) {
          const z = -3.6 + i * 1.2,
            d = R * 1.05 - 0.4 - z * z * 0.045,
            q = Math.sqrt(1 - (z / 4.6) * (z / 4.6));
          tube([[d, my + hh * q, z], [d + 0.2, my + hh * q - 1.5, z]], [0.52, 0.05], bn, { n: 4, ink: 0.02 });
          tube([[d, my - hh * q, z + 0.5], [d + 0.2, my - hh * q + 1.3, z + 0.5]], [0.46, 0.05], bn, { n: 4, ink: 0.02 });
        }
      }
      /* sores and veins */
      for (const [q, h, r] of [[0.5, 0.5, 1.1], [1.25, 0.2, 0.9], [1.7, -0.2, 1.2], [0.9, -0.36, 0.8], [2.3, 0.4, 1.0]]) {
        const g = Math.sqrt(1 - h * h);
        ball([Math.cos(q) * g * R - 0.4, cy + h * R * 0.96, Math.sin(q) * g * R * 0.92], r, pus, { n: 7, m: 4, ink: 0.05 });
      }
      for (const q of [1.0, 1.9]) line([Math.cos(q) * R * 0.8, cy + R * 0.6, Math.sin(q) * R * 0.76], [Math.cos(q + 0.3) * R * 0.98, cy - R * 0.1, Math.sin(q + 0.3) * R * 0.9], mat('#5a4a50'), 2, { bias: 0.5 });
      /* arms, too thin for it now */
      for (const s of [-1, 1]) {
        const M = s < 0 ? dim(pale) : pale,
          up = st === 'wind' ? 3 : 0;
        tube([[0.2, cy + R * 0.72, s * R * 0.7], [2.2, cy + R * 0.3 + up, s * (R * 1.02 + 1.2)], [5.4 + lur * 4, cy + 0.4 + up * 1.8, s * (R * 1.06 + 0.8)]], [1.5, 1.05, 0.8], M, { n: 7 });
        for (let i = 0; i < 3; i++) tube([[5.4 + lur * 4, cy + 0.4 + up * 1.8, s * (R * 1.06 + 0.8)], [7.2 + lur * 4, cy - 0.8 - i * 0.5 + up * 1.9, s * (R * 1.06 + 0.8) + (i - 1) * 0.8]], [0.45, 0.06], M, { n: 4 });
      }
      at([1.6, cy + R * 1.2, 0], { rz: -0.2 + wob * 3, ry: 0.3, s: 2.45 }, () => {
        if (beg) FOE_HEADS.cowl(null, { skin: pale, dark: mat('#2a2226'), eye: mat('#ffe0a0', 'glow'), under: rag }, e);
        else {
          Body.H.face(pale, { eyes: 0 });
          for (const z of [0.4, -0.28]) dot([0.98, 0.08, z], VOID, 0, { bias: 0.4, w: 2 });
          ball([0.76, -0.56, 0.05], [0.3, 0.34, 0.34], VOID, { n: 6, m: 4, ink: -1 });
          for (let i = 0; i < 4; i++) line([-0.2 - i * 0.2, 1.1 - i * 0.14, 0.2 + i * 0.18], [-0.7 - i * 0.16, 0.2 - i * 0.2, 0.5 + i * 0.16], mat('#3a3428'), 1, { bias: 0.3 });
        }
      });
    });
    Fig.end(c);
  }

  /* ---------- cloth with something in it ---------- */
  function wraith(c, e) {
    const st = e.state,
      a = figMem(e),
      t = time + (e.seed || 0),
      cl = mat('#6f7690'),
      face = mat('#d9d6c4', 'bone'),
      wind = figEase(a, 'wd', st === 'tele' || st === 'wind' ? 1 : 0, 10),
      dive = figEase(a, 'dv', st === 'dive' ? 1 : 0, 14),
      dr = -clamp((e.vx || 0) * (e.face || 1) * 0.03, -2.5, 2.5) - dive * 3;
    e._eyes = [];
    e._fire = [];
    c.save();
    c.globalAlpha *= (e.alpha == null ? 1 : e.alpha) * 0.94;
    Fig.begin(c);
    at([0, 0, 0], { ry: -0.42, rz: -dive * 0.6 + Math.sin(t * 1.6) * 0.04 }, () => {
      const rows = [],
        n = 13,
        R = 7;
      for (let i = 0; i <= R; i++) {
        const k = i / R,
          r = [];
        for (let j = 0; j <= n; j++) {
          const q = (j / n) * TAU,
            w = (i === 0 ? 1.4 : 2.6 + k * 2.6 + Math.sin(q * 4 + t * 2 - k * 4) * 0.7 * k) * (1 - k * 0.1);
          r.push([Math.cos(q) * w * 0.86 + dr * k * k * 2 + Math.sin(t * 2.2 - k * 3) * k * 1.2, 21 - k * 17 + Math.sin(q * 3 + t) * 0.6 * k, Math.sin(q) * w]);
        }
        rows.push(r);
      }
      sheet(rows, cl, { back: dim(cl, 0.7), rag: 5.5, seed: 6 });
      for (let j = 1; j < n; j += 2) for (let i = 2; i < R; i++) line(rows[i][j], rows[i + 1][j], cl, 1, { bias: 0.25 });
      /* arms like peeled branches */
      for (const s of [-1, 1]) {
        const M = s < 0 ? dim(face) : face,
          up = wind * 6 + dive * 2,
          h = [7.6 + dive * 3 - wind * 3, 13 + up + Math.sin(t * 2 + s) * 0.8, s * 3.4];
        tube([[0.8, 19, s * 2.6], [3.8 - wind * 3, 15.4 + up * 0.7, s * 4.2], h], [[1.5, 1.6], [1.6, 2.0], [1.2, 1.9]], s < 0 ? dim(cl) : cl, { n: 7, cap: 0, inside: VOID });
        for (let i = 0; i < 4; i++) tube([h, add(h, [1.7, -0.5 + (i - 1.5) * 0.5 + wind, (i - 1.5) * 0.5]), add(h, [2.9, -1.9 + (i - 1.5) * 0.4 + wind * 2, (i - 1.5) * 0.7])], [0.34, 0.3, 0.04], M, { n: 4, ink: 0.1 });
      }
      at([0.9, 23, 0], { rz: -0.16 - dive * 0.3, ry: -0.35, s: 2.7 }, () => {
        Body.H.hood(cl, { face: 1, point: 1.2, deep: 0.62 });
        ball([0.1, 0.02, 0], [0.86, 1.12, 0.84], VOID, { n: 8, m: 5, ink: -1 });
        ball([0.5, -0.02, 0.05], [0.62, 1.0, 0.72], face, { n: 9, m: 6, ink: 0.02 });
        for (const z of [0.42, -0.22]) {
          ball([1.0, 0.16, z], [0.16, 0.28, 0.2], VOID, { n: 6, m: 3, ink: -1 });
          mark(e, 'eyes', [1.12, 0.16, z]);
        }
        ball([0.98, -0.48 - wind * 0.1, 0.1], [0.18, 0.2 + wind * 0.34, 0.2], VOID, { n: 6, m: 4, ink: -1 });
      });
    });
    Fig.end(c);
    c.restore();
  }
  function saltwraith(c, e) {
    const st = e.state,
      a = figMem(e),
      t = time + (e.seed || 0),
      salt = mat('#a9b0a8', 'bone'),
      deep = mat('#6f7d80', 'bone'),
      wind = figEase(a, 'wd', st === 'wind' ? 1 : 0, 10),
      dash = figEase(a, 'ds', st === 'dash' ? 1 : 0, 16);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 0, 0], { ry: -0.45, rz: -dash * 0.55 }, () => {
      const y = 1.2 + Math.sin(t * 2) * 0.5;
      const f = { n: 6, flat: 1, ink: 0.15 };
      /* a man-shaped pillar that ends in shards */
      tube([[-1 - dash * 3, y + 2, 0], [-0.6 - dash, y + 6, 0], [0, y + 10, 0], [0.6, y + 14.4, 0], [0.4, y + 17, 0]], [[0.3, 0.3], [1.9, 1.7], [2.0, 1.7], [3.0, 2.2], [1.4, 1.2]], salt, f);
      for (let i = 0; i < 6; i++) {
        const q = i * 1.05 + 0.3;
        tube([[Math.cos(q) * 1.6 - 0.8, y + 7 - i * 0.3, Math.sin(q) * 1.6], [Math.cos(q) * 2.6 - 1.4 - dash * 4, y + 0.4 - (i % 3) * 1.1, Math.sin(q) * 2.3]], [1.15, 0.03], i % 2 ? deep : salt, { n: 4, flat: 1, ink: 0.1 });
      }
      for (const s of [-1, 1]) {
        const M = s < 0 ? dim(salt) : salt,
          el = [2.6 - wind * 3, y + 11.4 + wind * 5, s * 4],
          h = [7 + dash * 2 - wind * 4, y + 9.4 + wind * 9 + dash * 3, s * 3];
        tube([[0.6, y + 14.6, s * 2.9], el], [1.15, 0.9], M, f);
        tube([el, h, add(h, [4.6, -1 + wind * 2, 0])], [0.95, 0.85, 0.03], M, f);
        for (const q of [0.2, 1.0]) tube([[0.2, y + 15, s * 2.8], [-0.6 - q * 1.6, y + 18.4 - q, s * (3.4 + q)]], [0.7, 0.03], M, { n: 4, flat: 1, ink: 0.1 });
      }
      at([1.4, y + 19.6, 0], { rz: -0.1, s: 2.2 }, () => {
        ball([0, 0, 0], [1, 1.12, 0.88], salt, { n: 7, m: 4, flat: 1 });
        for (const z of [0.36, -0.28]) {
          ball([0.8, 0.1, z], [0.22, 0.24, 0.18], VOID, { n: 5, m: 3, ink: -1 });
          mark(e, 'eyes', [0.98, 0.12, z]);
        }
        line([0.92, -0.5, -0.1], [0.8, -0.56, 0.36], VOID, 0, { bias: 0.3 });
        for (let i = 0; i < 5; i++) tube([[-0.2 - i * 0.12, 0.8 - i * 0.24, (i % 2 ? 0.4 : -0.2)], [-0.9 - i * 0.2, 1.8 - i * 0.44, i % 2 ? 0.7 : -0.4]], [0.36, 0.03], i % 2 ? salt : deep, { n: 4, flat: 1, ink: 0.1 });
      });
    });
    Fig.end(c);
  }

  /* ---------- small and wet ---------- */
  function crawler(c, e) {
    const st = e.state,
      leap = st === 'leap',
      ph = (e.walk || 0) * 1.6,
      sk = mat('#b3a78a', 'skin'),
      t = time + (e.seed || 0);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, leap ? 1 : 0, 0], { ry: -0.4, rz: leap ? 0.3 : 0 }, () => {
      const y = 4.2 + Math.sin(ph * 2) * 0.3;
      /* arms and legs bent the wrong way, elbows high */
      for (let i = 0; i < 2; i++)
        for (const s of [-1, 1]) {
          const x = i ? 1.8 : -3.2,
            q = ph + (i ? 0 : 1.6) + (s > 0 ? 0 : Math.PI),
            w = Math.sin(q),
            lift = Math.max(0, Math.cos(q)) * 1.8,
            f = leap ? [x + (i ? 6 : -4), i ? 3 : 1, s * 2.6] : [x + w * 2.4 + (i ? 2.6 : -1.6), lift, s * 4.2],
            M = s < 0 ? dim(sk) : sk;
          tube([[x, y, s * 1.6], [x + (i ? 1.2 : -1.8) + w * 0.8, y + 4.6, s * 3.6], f], [0.85, 0.66, 0.42], M, { n: 6 });
          for (let j = -1; j < 2; j++) tube([f, add(f, [1.7, -Math.min(f[1], 0.3), j * 0.7])], [0.34, 0.06], M, { n: 4, ink: 0.1 });
        }
      tube([[-5.4, y - 0.2, 0], [-3.4, y + 0.5, 0], [-0.6, y + 0.2, 0], [2.4, y + 0.6, 0]], [[1.0, 1.0], [2.0, 1.9], [1.7, 1.6], [1.5, 1.4]], sk, { n: 9 });
      for (let i = 0; i < 5; i++) line([-3.8 + i * 1.25, y + 2.1, 0.6], [-4 + i * 1.25, y - 0.8, 1.9], sk, 1, { bias: 0.5 });
      at([4.6, y + 1.9, 0], { rz: -0.1 + Math.sin(t * 6) * 0.06, ry: -0.3, s: 2.7 }, () => {
        ball([0, 0.1, 0], [1.05, 1.0, 0.92], sk, { n: 9, m: 6 });
        ball([0.72, -0.36, 0], [0.42, leap ? 0.62 : 0.34, 0.6], VOID, { n: 7, m: 4, ink: -1 });
        for (let i = 0; i < 4; i++) line([1.0, -0.06, -0.3 + i * 0.24], [1.04, -0.32, -0.3 + i * 0.24], mat('#e2d6b0', 'bone'), 5, { bias: 0.5 });
        const eye = mat('#ffe0b0', 'glow');
        for (const z of [0.42, -0.3]) {
          ball([0.82, 0.34, z], [0.2, 0.22, 0.2], VOID, { n: 5, m: 3, ink: -1 });
          dot([1.0, 0.36, z], eye, 4, { bias: 0.4 });
          mark(e, 'eyes', [1.0, 0.36, z]);
        }
      });
    });
    Fig.end(c);
  }
  function leech(c, e, k) {
    const big = k === 'spitter',
      s = big ? 1 : 0.55,
      t = (e.walk || 0) * 1.2 + time * 2,
      sk = mat(big ? '#5f3336' : '#5a3133', 'skin'),
      spit = e.state === 'spit' || e.state === 'wind',
      a = figMem(e),
      up = figEase(a, 'up', spit ? 1 : 0, 9);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 0, 0], { ry: -0.35, s }, () => {
      const p = [],
        r = [];
      for (let i = 0; i <= 11; i++) {
        const q = i / 11,
          pul = Math.sin(t * 2 - i * 0.9) * 0.3;
        p.push([-8.6 + q * 16.4, 2.7 + pul * 0.6 + (q > 0.72 ? (q - 0.72) * (10 + up * 16) : 0), Math.sin(t - i * 0.5) * 0.7]);
        const w = Math.sin(Math.min(1, q * 1.12 + 0.05) * Math.PI) * 2.6 + 0.5 + pul * 0.4 + (i % 2) * 0.3;
        r.push([w * 1.08, w]);
      }
      tube(p, r, sk, { n: 9 });
      for (let i = 1; i < 11; i++) line(add(p[i], [0, r[i][1], 0.4]), add(p[i], [-0.2, -r[i][1] * 0.6, r[i][0] * 0.94]), sk, 1, { bias: 0.4 });
      const h = p[11];
      at(h, { rz: 0.15 + up * 0.5 }, () => {
        tube([[0, 0, 0], [1.5, 0, 0]], [1.3, 2.0], sk, { n: 10, cap: 0, inside: VOID });
        ball([0.8, 0, 0], [0.6, 1.4, 1.4], VOID, { n: 8, m: 4, ink: -1 });
        for (let i = 0; i < 8; i++) {
          const q = (i / 8) * TAU;
          line([1.5, Math.cos(q) * 1.6, Math.sin(q) * 1.6], [1.7, Math.cos(q) * 0.7, Math.sin(q) * 0.7], mat('#e2d6b0', 'bone'), 5, { bias: 0.3 });
        }
        if (spit) mark(e, 'fire', [2.4, 0, 0]);
      });
    });
    Fig.end(c);
  }
  function swarm(c, e) {
    const fly = mat('#17141a'),
      w = mat('#8f9490'),
      t = time;
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    for (let i = 0; i < 13; i++) {
      const x = Math.sin(t * (4 + (i % 3)) + i * 2.4 + (e.seed || 0)) * (4.5 + (i % 4)),
        y = 4.5 + Math.cos(t * (5 + (i % 4)) + i * 1.7) * 4,
        z = Math.sin(i * 3.1 + t * 3) * 4;
      ball([x, y, z], [0.95, 0.7, 0.6], fly, { n: 5, m: 3 });
      const f = Math.floor(t * 30 + i) % 2;
      dot([x - 0.4, y + 0.8 + f * 0.4, z + 0.3], w, 4, { bias: 0.4 });
      if (i % 4 === 0) {
        dot([x + 0.7, y + 0.1, z + 0.5], mat('#ff4a30', 'glow'), 4, { bias: 0.8 });
        mark(e, 'eyes', [x + 0.7, y + 0.1, z]);
      }
    }
    Fig.end(c);
  }
  /* one rat, drawn wherever the frame is */
  function ratBody(t, crown) {
    const fur = mat('#5e4c3f', 'fur'),
      pink = mat('#b07a6a', 'skin'),
      r = Math.sin(t * 3) * 0.6;
    for (const [x, q] of [[-1.6, r], [1.6, -r]]) for (const s of [-1, 1]) tube([[x, 1.2, s * 0.8], [x + q * s, 0.1, s * 0.9]], [0.42, 0.2], s < 0 ? dim(pink) : pink, { n: 4 });
    tube([[-3, 1.6, 0], [-1.4, 2.1, 0], [1, 1.9, 0], [2.6, 1.7, 0], [4.4, 1.2, 0]], [[0.6, 0.6], [1.5, 1.5], [1.35, 1.35], [0.95, 0.95], [0.12, 0.12]], fur, { n: 8 });
    tube([[-2.8, 1.5, 0], [-5, 0.7, 0.5], [-7, 1.1 + r * 0.6, 0.9], [-8.6, 0.6, 0.6]], [0.32, 0.26, 0.2, 0.05], pink, { n: 4 });
    for (const s of [-1, 1]) ball([2.0, 2.9, s * 0.7], [0.3, 0.6, 0.5], pink, { n: 6, m: 3 });
    dot([3.2, 2.1, 0.6], mat('#ff5030', 'glow'), 4, { bias: 0.5 });
    dot([4.4, 1.3, 0.1], pink, 5, { bias: 0.4 });
    if (crown) at([1.8, 2.6, 0], { s: 1.2, rz: -0.15 }, () => Body.H.crown(mat('#c9a04a', 'metal'), { y: 0.3, r: 0.9, h: 0.9 }));
  }
  function rat(c, e) {
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 0, 0], { ry: -0.35 }, () => ratBody((e.walk || 0) + time * 2));
    mark(e, 'eyes', [3, 2.1, 0.6]);
    Fig.end(c);
  }
  function ratking(c, e) {
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    const t = time * 3 + (e.walk || 0),
      pink = mat('#a56e5f', 'skin');
    /* a knot of tails with too many mouths round it */
    for (let i = 0; i < 6; i++) tube([[-4 + i * 1.6, 3, 3], [-2 + Math.sin(i * 2) * 3, 5 + Math.cos(i * 1.4) * 2, 4], [3 - i, 4 + Math.sin(i) * 2, 3.4]], [0.4, 0.4, 0.3], pink, { n: 4 });
    for (const [x, y, z, r, s] of [[-7, 0, 0, 2.6, 1.2], [-3.6, 0, 3, 3.6, 1.15], [4.6, 0, 1, -0.4, 1.3], [0.6, 0, 3.6, -0.9, 1.15], [-4.6, 3.6, 0, 2.9, 1.15], [2.6, 3.4, 1.4, -0.3, 1.2], [-0.8, 6.4, 0.4, -0.4, 1.35]]) at([x, y, z], { ry: r, rz: Math.sin(t + x) * 0.05, s }, () => ratBody(t + x, y > 6));
    for (const p of [[8.4, 2.8], [6, 6.4], [3.4, 9.6]]) mark(e, 'eyes', [p[0], p[1], 0]);
    Fig.end(c);
  }

  /* ---------- things that were made ---------- */
  function lantern(c, e) {
    const g = mat(e.lure ? '#ffd890' : '#d8ff8a', 'glow'),
      t = time + (e.seed || 0);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 14 + Math.sin(t * 2) * 0.6, 0], { ry: 0.3 + t * 0.4, rz: Math.sin(t * 1.7) * 0.16, s: 1.55 }, () => {
      Arms.A.lantern(mat('#5b5646', 'metal'), { glow: g });
      mark(e, 'fire', [0, -3.4, 0]);
      tube([[0, 0.2, 0], [0.7, 0.8, 0], [0, 1.5, 0], [-0.7, 0.8, 0], [0, 0.2, 0]], [0.2, 0.2, 0.2, 0.2, 0.2], mat('#7c7351', 'metal'), { n: 4 });
    });
    /* moths */
    for (let i = 0; i < 3; i++) dot([Math.sin(t * 3 + i * 2) * 6, 8 + Math.cos(t * 4 + i * 2.6) * 4, 3], mat('#d8d2b0'), 4);
    Fig.end(c);
  }
  function anchor(c, e) {
    const iron = mat('#4d545a', 'metal'),
      rust = mat('#6e4a38', 'metal'),
      t = time + (e.seed || 0);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    for (let i = 0; i < 12; i++) {
      const y = 25 + i * 3.4,
        x = Math.sin(t * 1.4 + i * 0.3) * (0.3 + i * 0.1);
      if (i % 2) tube([[x, y - 1.6, 0], [x, y + 1.6, 0]], [0.5, 0.5], iron, { n: 5 });
      else tube([[x - 1.1, y, 0], [x, y + 1.9, 0], [x + 1.1, y, 0], [x, y - 1.9, 0], [x - 1.1, y, 0]], [0.36, 0.36, 0.36, 0.36, 0.36], iron, { n: 5 });
    }
    at([0, 0, 0], { ry: 0.42 + Math.sin(t) * 0.2, rz: Math.sin(t * 1.4) * 0.04 }, () => {
      tube([[0, 3, 0], [0, 22, 0]], [[1.6, 1.4], [1.1, 1.0]], iron, { n: 6, flat: 1 });
      tube([[-6, 19.6, 0], [6, 19.6, 0]], [0.95, 0.95], rust, { n: 6 });
      for (const s of [-1, 1]) {
        ball([s * 6.4, 19.6, 0], 1.3, rust, { n: 7, m: 4 });
        tube([[0, 2.6, 0], [s * 5, 2.4, 0], [s * 9.4, 5.4, 0], [s * 11, 9.6, 0]], [1.7, 1.5, 1.2, 0.8], iron, { n: 6, flat: 1 });
        poly([[s * 11.4, 11.4, 0.2], [s * 7.8, 7.6, 1.6], [s * 12.2, 5.8, 1.6]], iron, { v: 0.62, ink: 0.05 });
        poly([[s * 11.4, 11.4, -0.2], [s * 7.8, 7.6, -1.6], [s * 12.2, 5.8, -1.6]], iron, { v: 0.36, ink: 0.05 });
      }
      tube([[-2, 23.6, 0], [0, 25.6, 0], [2, 23.6, 0], [0, 21.6, 0], [-2, 23.6, 0]], [0.55, 0.55, 0.55, 0.55, 0.55], iron, { n: 5 });
      /* a name plate, and something behind it that is awake */
      box([0, 6.4, 1.2], [5, 4, 0.8], rust, { ink: 0.05 });
      const g = mat('#ff4a30', 'glow');
      line([-1.6, 8.8, 1.8], [1.6, 8.8, 1.8], g, 3, { bias: 0.4 });
      line([-1.2, 7.6, 1.8], [1.2, 7.6, 1.8], g, 3, { bias: 0.4 });
      mark(e, 'eyes', [0, 8.6, 1.8]);
    });
    Fig.end(c);
  }
  function relicx(c, e) {
    const gold = mat('#c39a45', 'metal'),
      deep = mat('#7c5f2c', 'metal'),
      bone = mat('#d9ccaa', 'bone'),
      t = time + (e.seed || 0);
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 2 + Math.sin(t * 1.8) * 0.8, 0], { ry: -0.5 + Math.sin(t * 0.7) * 0.12 }, () => {
      box([0, 0, 0], [13, 1.6, 9], deep);
      box([0, 1.6, 0], [11, 10, 7.6], gold);
      box([4.4, 2.6, 0], [2.6, 8, 5.2], VOID, { ink: -1 });
      box([0, 2.6, 3.0], [7.6, 8, 1.8], VOID, { ink: -1 });
      at([0.2, 6.6, 3.0], { s: 2.5, ry: -1.0 }, () => Body.H.skull(bone, { eye: mat('#ffdc8c', 'glow') }));
      for (const x of [-5.2, 5.2]) for (const z of [-3.6, 3.6]) {
        tube([[x, 1.2, z], [x, 12, z]], [0.8, 0.8], gold, { n: 6 });
        tube([[x, 12, z], [x, 15.4, z]], [0.95, 0.04], gold, { n: 5 });
      }
      /* roof */
      const r = [[-6.2, 11.6, 4.4], [6.2, 11.6, 4.4], [6.2, 17, 0], [-6.2, 17, 0]];
      poly(r, gold, { ink: 0.05 });
      poly(r.map(p => [p[0], p[1], -p[2]]), gold, { ink: 0.05 });
      poly([[6.2, 11.6, 4.4], [6.2, 17, 0], [6.2, 11.6, -4.4]], deep, { ink: 0.05 });
      for (let i = 0; i < 5; i++) line([-5 + i * 2.5, 12, 4.3], [-5 + i * 2.5, 16.6, 0.4], deep, 1, { bias: 0.4 });
      tube([[-6.6, 17, 0], [6.6, 17, 0]], [0.5, 0.5], gold, { n: 5 });
      tube([[0, 17, 0], [0, 20.6, 0]], [0.36, 0.3], gold, { n: 5 });
      line([-1.4, 19.4, 0], [1.4, 19.4, 0], gold, 4, { w: 1, bias: 0.6 });
      for (let i = 0; i < 4; i++) dot([-3 + i * 2, 13.4, 3], mat(i % 2 ? '#a3211f' : '#2f6a5a', 'glow'), 3, { w: 2, bias: 0.8 });
      mark(e, 'fire', [0.4, 6.4, 3.4]);
    });
    Fig.end(c);
  }
  /* a coffer. open 0..1 lifts the lid; teeth for the ones that bite */
  function coffer(o) {
    const wood = o.wood,
      band = o.band,
      dark = dim(wood, 0.4);
    box([0, 0.9, 0], [13, 8.4, 17], wood);
    for (const y of [3.6, 6.4]) {
      line([6.5, y, -8.4], [6.5, y, 8.4], wood, 1, { bias: 0.3 });
      line([-6.4, y, 8.5], [6.4, y, 8.5], wood, 1, { bias: 0.3 });
    }
    for (const z of [-6.6, 6.6]) box([0, 0.7, z], [13.7, 9, 1.8], band, { ink: 0.02 });
    for (const x of [-6.1, 6.1]) for (const z of [-8, 8]) box([x, 0.7, z], [1.5, 9, 1.7], band, { ink: 0.02 });
    box([0, 8.3, 0], [13.6, 1.1, 17.6], band, { ink: 0.02 });
    box([0, 0, 0], [13.9, 1.3, 17.9], band, { ink: 0.02 });
    at([-6.5, 9.3, 0], { rz: (o.open || 0) * 1.25 }, () => {
      const pt = q => [6.5 - Math.cos(q) * 6.6, Math.sin(q) * 5.4];
      const prof = [];
      for (let i = 0; i <= 6; i++) prof.push(pt((i / 6) * Math.PI));
      for (let i = 0; i < 6; i++) {
        const [x0, y0] = prof[i],
          [x1, y1] = prof[i + 1];
        poly([[x0, y0, 8.5], [x1, y1, 8.5], [x1, y1, -8.5], [x0, y0, -8.5]], wood, { ink: 0.05, id: 0 });
        for (const z of [-6.6, 0, 6.6]) poly([[x0 * 1.0 - 0.1, y0 + 0.35, z + 0.95], [x1 + 0.1, y1 + 0.35, z + 0.95], [x1 + 0.1, y1 + 0.35, z - 0.95], [x0 - 0.1, y0 + 0.35, z - 0.95]], band, { ink: 0.02 });
      }
      for (const z of [8.5, -8.5]) poly(prof.map(p => [p[0], p[1], z]), z > 0 ? wood : dark, { ink: 0.05 });
      if (o.teeth) for (let i = 0; i < 7; i++) tube([[13, 0.3, -7.4 + i * 2.45], [13.2, -2.6, -7.4 + i * 2.45]], [0.85, 0.05], o.teeth, { n: 4, ink: 0.05 });
      if (o.teeth) for (let i = 0; i < 5; i++) tube([[1.6 + i * 2.4, 0.2, 8.2], [1.6 + i * 2.4, -2.3, 8.3]], [0.75, 0.05], o.teeth, { n: 4, ink: 0.05 });
    });
    box([6.9, 6.4, 0], [1.2, 3.4, 3], o.lock == null ? band : o.lock, { ink: 0.02 });
    dot([7.6, 8, 0], VOID, 0, { w: 2, bias: 0.4 });
  }
  function mimic(c, e) {
    const st = e.state,
      a = figMem(e),
      want = st === 'leap' ? 1 : st === 'wind' ? 0.8 : st === 'land' ? 0.3 : 0.2 + 0.12 * Math.sin(time * 7),
      open = figEase(a, 'op', want, 16),
      ph = (e.walk || 0) * 2,
      bone = mat('#e2d6b0', 'bone'),
      flesh = mat('#8c2a2c', 'skin');
    e._eyes = [];
    e._fire = [];
    Fig.begin(c);
    at([0, 1.6 + Math.abs(Math.sin(ph)) * 0.6, 0], { ry: -0.62, rz: st === 'leap' ? 0.2 : Math.sin(ph) * 0.05, s: 0.96 }, () => {
      for (const [x, z, q] of [[-4.6, -6, 0], [4.6, -6, 2], [-4.6, 6, 3], [4.6, 6, 1]]) {
        const w = Math.sin(ph + q) * 1.2;
        tube([[x, 1.4, z], [x + w, -1.7, z + Math.sign(z) * 0.6]], [1.1, 0.7], flesh, { n: 6 });
        for (let i = 0; i < 2; i++) tube([[x + w, -1.4, z], [x + w + 1.6, -1.8, z + (i - 0.5) * 1.2]], [0.4, 0.05], bone, { n: 4 });
      }
      coffer({ wood: mat('#6b4728'), band: mat('#4a4c52', 'metal'), lock: mat('#b08d42', 'metal'), open, teeth: bone });
      /* lower teeth, gullet, tongue */
      for (let i = 0; i < 7; i++) tube([[6.2, 9.2, -7.6 + i * 2.5], [6.5, 11.6, -7.6 + i * 2.5]], [0.8, 0.05], bone, { n: 4, ink: 0.05 });
      for (let i = 0; i < 5; i++) tube([[-5 + i * 2.4, 9.2, 8], [-5 + i * 2.4, 11.2, 8.1]], [0.7, 0.05], bone, { n: 4, ink: 0.05 });
      box([0, 8.8, 0], [11.6, 0.9, 15.4], VOID, { ink: -1 });
      if (open > 0.4) {
        const w = Math.sin(time * 14) * 1.4;
        tube([[-2, 9.6, 0], [4, 11.4, 0.6], [9, 10 + w * 0.4, 1.4], [13.6, 7.6 + w, 1.6], [16, 8.8 + w, 1.2]], [[2.4, 0.9], [2.2, 0.8], [1.8, 0.7], [1.2, 0.5], [0.1, 0.1]], flesh, { n: 7 });
      }
      const eye = mat('#ffcf50', 'glow');
      for (const z of [-3, 3]) {
        dot([1.6, 10.6 + open * 3, z], eye, 4, { bias: 6, w: 2 });
        mark(e, 'eyes', [1.6, 10.6 + open * 3, z]);
      }
    });
    Fig.end(c);
  }
  function chapelbell(c, e) {
    const S = L && L.sp,
      sw = S ? Math.sin(time * 7) * (S.swing || 0) * 0.16 : 0,
      br = mat('#8a6a30', 'metal'),
      hi = mat('#b08a42', 'metal'),
      wood = mat('#4a3322');
    Fig.begin(c);
    at([0, 30, 0], { rz: -sw, ry: 0.4 }, () => {
      box([0, -1, 0], [16, 4, 4], wood);
      for (const x of [-4, 4]) tube([[x, 1, 0], [x * 0.5, -3, 0]], [0.7, 0.7], mat('#4a4c52', 'metal'), { n: 5 });
      tube([[0, -2.6, 0], [0, -3.6, 0], [0, -5.6, 0], [0, -11, 0], [0, -18, 0], [0, -23, 0], [0, -26.4, 0], [0, -28.4, 0]], [3, 6.2, 7.6, 8.6, 9.8, 11.4, 13.6, 14.6], br, { n: 16, cap: 0, inside: VOID });
      for (const [y, r] of [[-6.4, 8], [-7.6, 8.2], [-21, 10.9], [-26, 13.6]]) tube([[0, y + 0.45, 0], [0, y - 0.45, 0]], [r + 0.25, r + 0.4], hi, { n: 16, ink: 0.02, cap: 0 });
      /* a saint in relief, and a crack through her */
      line([0, -10.5, 9], [0, -18.6, 10.6], hi, 4, { bias: 0.8, w: 2 });
      line([-2.6, -13, 9.2], [2.6, -13, 9.2], hi, 4, { bias: 0.9, w: 2 });
      line([6, -28, 12], [4.4, -23, 11], br, 0, { bias: 1.4 });
      line([4.4, -23, 11], [6, -18.6, 9], br, 0, { bias: 1.4 });
      tube([[0, -20, 0], [Math.sin(time * 7 + 1) * (S ? S.swing || 0 : 0) * 3, -30.4, 0]], [0.8, 0.9], mat('#3a3c42', 'metal'), { n: 5 });
      ball([Math.sin(time * 7 + 1) * (S ? S.swing || 0 : 0) * 3, -31, 0], 2, mat('#3a3c42', 'metal'), { n: 8, m: 4 });
    });
    Fig.end(c);
  }
  function fenhand(c, e) {
    const k = clamp(e.life > 0.4 ? 1 : (e.life || 0) / 0.4, 0, 1),
      a = figMem(e),
      up = Math.min(k, clamp(a.age * 0.0 + (a.k.born = a.k.born || time, (time - a.k.born) / 0.3), 0, 1)),
      sk = mat('#7f8f58', 'skin'),
      nail = mat('#cfd29a', 'bone'),
      mud = mat('#2d3a28');
    Fig.begin(c);
    at([0, (up - 1) * 22, 0], { ry: -0.3 }, () => {
      tube([[-16, 1, 0], [-8, 5, 0], [2, 7, 0], [12, 4.4, 0], [18, 1, 0]], [[6, 3], [8, 6], [8, 7], [7, 5.4], [4, 2]], sk, { n: 11 });
      for (let i = 0; i < 5; i++) line([-12 + i * 5.6, 9 - Math.abs(i - 2) * 1.4, 4], [-10 + i * 5.6, 2, 7.4], sk, 1, { bias: 0.8 });
      /* more fingers than it should have */
      for (let i = 0; i < 9; i++) {
        const q = i / 8,
          x = -17 + q * 34,
          s = Math.sin(time * 6 + i * 1.3) * 1.1,
          h = 11 + ((i * 5) % 7) + Math.sin(q * Math.PI) * 5,
          z = ((i % 3) - 1) * 3.4,
          b = [x * 0.72, 7.4 - Math.abs(q - 0.5) * 6, z],
          m1 = [x * 0.9, h, z],
          m2 = [x + s + 2, h + 1.4, z + 0.6],
          t = [x + 5.4 + s * 1.6, h - 5.4, z + 1];
        tube([b, m1, m2, t], [1.7, 1.45, 1.3, 0.9], z < 0 ? dim(sk) : sk, { n: 7 });
        tube([t, add(t, [1.2, -2.2, 0.2])], [0.8, 0.05], nail, { n: 5, ink: 0.05 });
        for (const p of [m1, m2]) line(add(p, [-1.2, 0.5, 1.2]), add(p, [1.2, 0.2, 1.3]), sk, 1, { bias: 0.4 });
      }
    });
    for (let i = 0; i < 8; i++) ball([-20 + i * 5.6, -0.6, 5 - (i % 3) * 2], [4, 1.8 + (i % 3) * 0.6, 3], mud, { n: 7, m: 3 });
    Fig.end(c);
  }
  function powdercart(c, e) {
    const w = e.roll ? (e.anim || 0) * 9 : 0,
      wood = mat('#5a412b'),
      brl = mat('#6a4a2e'),
      iron = mat('#5c6066', 'metal');
    e._fire = [];
    Fig.begin(c);
    at([0, 0, 0], { ry: -0.4 }, () => {
      box([0, 4.4, 0], [21, 1.6, 9], wood);
      for (const z of [-4.4, 4.4]) box([0, 6, z], [21, 3, 0.8], wood, { ink: 0.1 });
      for (const [x, z, y] of [[-6, 0, 6], [0.4, 0, 6], [6.8, 0, 6], [-2.8, 0, 12.4], [3.6, 0, 12.4]]) {
        tube([[x, y, z], [x, y + 1.4, z], [x, y + 3.2, z], [x, y + 5, z], [x, y + 6.4, z]], [2.7, 3.1, 3.3, 3.1, 2.7], brl, { n: 10 });
        for (const q of [1.2, 5.2]) tube([[x, y + q - 0.35, z], [x, y + q + 0.35, z]], [3.2, 3.2], iron, { n: 10, ink: 0.02, cap: 0 });
      }
      line([-6, 9.4, 3.3], [-4.6, 9.4, 3.3], mat('#c0302a'), 3, { bias: 0.6, w: 2 });
      for (const x of [-7, 7]) for (const z of [-5.4, 5.4]) {
        at([x, 3.4, z], { rz: -w }, () => {
          tube([[0, 0, -0.5], [0, 0, 0.5]], [3.4, 3.4], z < 0 ? dim(wood) : wood, { n: 12, side: [1, 0, 0], ink: 0.05 });
          for (let i = 0; i < 4; i++) line([Math.cos(i * 0.785) * 2.8, Math.sin(i * 0.785) * 2.8, 0.6], [-Math.cos(i * 0.785) * 2.8, -Math.sin(i * 0.785) * 2.8, 0.6], wood, 0, { bias: 0.4 });
          ball([0, 0, 0.6], [0.9, 0.9, 0.5], iron, { n: 6, m: 3, ink: 0.02 });
        });
      }
      tube([[-10.6, 5.2, 0], [-15, 6.6, 0]], [0.6, 0.5], wood, { n: 5 });
      if (e.roll) {
        tube([[0.4, 12.4, 1], [1.2, 15.4, 1.4]], [0.3, 0.3], mat('#a08a5e'), { n: 4 });
        mark(e, 'fire', [1.3, 16.4, 1.4]);
      }
    });
    Fig.end(c);
  }
  return { legs4, hound, horse, seat, man, rider, bird, swollen, wraith, saltwraith, crawler, leech, swarm, rat, ratking, lantern, anchor, relicx, coffer, mimic, chapelbell, fenhand, powdercart };
})();
const BEAST = {
  hound: (c, e) => Beasts.hound(c, e, 'hound'),
  hellhound: (c, e) => Beasts.hound(c, e, 'hellhound'),
  crow: (c, e) => Beasts.bird(c, e, 'crow'),
  vulture: (c, e) => Beasts.bird(c, e, 'vulture'),
  bloat: (c, e) => Beasts.swollen(c, e, 'bloat'),
  beggar: (c, e) => Beasts.swollen(c, e, 'beggar'),
  spitter: (c, e) => Beasts.leech(c, e, 'spitter'),
  leech: (c, e) => Beasts.leech(c, e, 'leech'),
};
for (const k of ['rider', 'wraith', 'saltwraith', 'crawler', 'swarm', 'rat', 'ratking', 'lantern', 'anchor', 'relicx', 'mimic', 'chapelbell', 'fenhand', 'powdercart']) BEAST[k] = Beasts[k];
for (const k in BEAST) EDRAW[k] = (c, e) => heldFrame(c, e, BEAST[k]);
