'use strict';
/* ===== Faces in the dark: six of them, seen for a tenth of a second =====
   For world/scares.js. Modelled like everyone else, facing you, lit from under the chin. About 44 tall round 0,0;
   x across, y up, z toward you. open 0..1: how far the mouth has gone. */
const Faces = (() => {
  const { mat, tube, ball, line, dot, at, sheet, box, VOID } = Fig,
    M = {
      skin: mat('#cdbfa6', 'skin'),
      grey: mat('#9a948c', 'skin'),
      blue: mat('#8f8fa0', 'skin'),
      gum: mat('#6a1518', 'skin'),
      flesh: mat('#8a2a26', 'skin'),
      tongue: mat('#7a2a34', 'skin'),
      tooth: mat('#d9cba4', 'bone'),
      ball: mat('#e6ddc8', 'bone'),
      hair: mat('#17121a', 'fur'),
      wet: mat('#241c26', 'fur'),
      thread: mat('#0e0809'),
      rope: mat('#8f7850'),
      stone: mat('#6a636a'),
      stoneD: mat('#4a444c'),
      red: mat('#ff2a14', 'glow'),
      white: mat('#fff6e8', 'glow'),
      iris: mat('#7a1210', 'glow'),
      hole: mat('#020102', 'void'),
    },
    two = fn => {
      fn(-1);
      fn(1);
    };

  /* a skull with too little on it. o.long stretches the jaw */
  function gaunt(m, o = {}) {
    const j = o.long || 0;
    ball([0, 8, -2], [12.5, 13.5, 11], m, { n: 18, m: 11 });
    tube([[0, 4, 2.5], [0, -4, 4], [0, -11 - j * 0.6, 4.4], [0, -17 - j, 4], [0, -20.4 - j, 2.8]], [[11.4, 8.4], [9.6, 7.6], [7.8, 6.6], [5.6, 5.2], [2.4, 2.6]], m, { n: 16, side: [1, 0, 0], ink: -1 });
    two(s => {
      /* cheekbone, and nothing under it; brow; ear */
      tube([[s * 11.2, 2.4, 2], [s * 8.6, -0.6, 7.4], [s * 4.4, -2.4, 10]], [1.7, 2.1, 1.0], m, { n: 8, ink: 0.1 });
      ball([s * 7.7, -7.4 - j * 0.4, 6.6], [2.3, 4.6, 2.2], M.hole, { n: 8, m: 5, ink: -1 });
      tube([[s * 1.4, 8.6, 9.4], [s * 6, 9.8, 8.6], [s * 10.6, 7.4, 4.6]], [1.0, 1.5, 0.9], m, { n: 7, ink: 0.1 });
      ball([s * 12.6, 1, -1], [1.3, 3.2, 2.0], m, { n: 7, m: 4 });
      line([s * 3.4, 15.4, 7.4], [s * 6.8, 13, 6.4], m, 1, { bias: 0.8 });
    });
    if (o.nose !== 0) {
      tube([[0, 6, 9.4], [0, 0.6, 12.4], [0, -1.4, 12]], [[0.9, 0.8], [1.3, 1.2], [1.2, 0.5]], m, { n: 7, ink: 0 });
      two(s => ball([s * 0.8, -1.8, 12], [0.55, 0.7, 0.5], M.hole, { n: 5, m: 3, ink: -1 }));
    }
  }
  const socket = (s, x, y, rx, ry, z = 8.4) => ball([s * x, y, z], [rx, ry, 2.4], M.hole, { n: 13, m: 7, ink: -1 });
  /* a mouth torn open: h tall, w wide, teeth where there are teeth */
  function mouth(y, w, h, o = {}) {
    ball([0, y, 8.2 + (o.z || 0)], [w + 0.9, h + 0.9, 3], M.gum, { n: 14, m: 8, ink: 0.1 });
    ball([0, y, 9.0 + (o.z || 0)], [w, h, 3], M.hole, { n: 14, m: 8, ink: -1 });
    const n = o.n || 9;
    for (let i = 0; i < n; i++) {
      const k = (i / (n - 1)) * 2 - 1,
        x = k * w * 0.82,
        e = Math.sqrt(1 - k * k * 0.72),
        z = 11.4 + (o.z || 0) - Math.abs(k) * 1.6,
        l = (1.5 + ((i * 5) % 3) * 0.6) * (o.tooth || 1);
      tube([[x, y + h * e * 0.92, z], [x * 0.98 + ((i * 3) % 2) * 0.25, y + h * e * 0.92 - l, z + 0.3]], [0.62, i % 3 === 1 ? 0.12 : 0.4], M.tooth, { n: 5, ink: 0.1 });
      if (i % 4 !== 2) tube([[x * 0.94, y - h * e * 0.92, z - 0.4], [x * 0.94, y - h * e * 0.92 + l * 0.8, z]], [0.58, i % 2 ? 0.14 : 0.38], M.tooth, { n: 5, ink: 0.1 });
    }
  }
  /* wet hair hanging over it from the crown */
  function hair(n, l, seed, part = 0.35) {
    for (let i = 0; i < n; i++) {
      const h = Brush.H(i + seed, 5),
        h2 = Brush.H(i + seed, 9),
        k = (i / (n - 1)) * 2 - 1,
        x = k * 12.6,
        mid = Math.abs(k) < part;
      if (mid && h < 0.7) continue;
      const len = l * (0.6 + 0.6 * h) * (mid ? 0.45 : 1),
        z = 9.6 - Math.abs(k) * 7.4;
      tube([[x * 0.28, 21, -2], [x * 0.8, 15.5, z * 0.72], [x * (1 + 0.1 * h2), 4, z + 1.4], [x * (0.96 + 0.22 * h2), 4 - len * 0.55, z + 1.2 * h], [x * (0.92 + 0.3 * h), 4 - len, z - 1]], [1.2, 1.25, 1.0 + 0.4 * h2, 0.8, 0.05], i % 3 ? M.hair : M.wet, { n: 5, ink: 0.2 });
    }
  }
  const FACE = {
    /* the first one: pits, a scream, hair */
    classic(open) {
      gaunt(M.skin, { long: 5 * open });
      two(s => {
        socket(s, 5.4, 4.2, 3.9, 4.6);
        tube([[s * 5.4, 0.4, 10], [s * 5.8, -5, 9.6], [s * 5.4, -9, 9.2]], [0.9, 0.7, 0.1], M.hole, { n: 5, ink: -1 });
        ball([s * 5.2, 4.2, 11.4], [0.7, 0.7, 0.5], M.red, { n: 6, m: 4, ink: -1 });
      });
      mouth(-11.4 - 2.6 * open, 3.4 + 1.4 * open, 3 + 7.4 * open);
      hair(17, 38, 1);
    },
    /* nothing but eyes, and all of them on you */
    eyes(open) {
      gaunt(M.grey, { nose: 0 });
      for (let i = 0; i < 14; i++) {
        const a = i * 2.39996 + 0.5,
          r = Math.sqrt(i / 13),
          x = Math.cos(a) * r * 9.8,
          y = Math.sin(a) * r * 15.4 - 0.8,
          z = 11.6 - r * r * 4.6,
          R = 4.2 - r * 1.5 + (i % 3) * 0.35,
          lid = 0.35 + 0.65 * open * (0.7 + 0.3 * Brush.H(i, 4));
        ball([x, y, z], [R * 1.22, R * 0.95 * lid + 0.7, 1.8], M.flesh, { n: 10, m: 5, ink: 0.1 });
        ball([x, y, z + 0.9], [R, R * 0.86 * lid, 1.7], M.ball, { n: 10, m: 6, ink: 0 });
        ball([x - x * 0.03, y - y * 0.02, z + 2.4], [R * 0.44, Math.min(R * 0.44, R * 0.8 * lid), 0.6], M.iris, { n: 8, m: 4, ink: -1 });
        ball([x - x * 0.04, y - y * 0.03, z + 2.9], [R * 0.2, Math.min(R * 0.2, R * 0.6 * lid), 0.4], M.hole, { n: 6, m: 3, ink: -1 });
      }
      hair(15, 30, 21, 0.75);
    },
    /* sewn shut, and tearing */
    stitch(open) {
      gaunt(M.skin, { long: 3 * open });
      two(s => {
        ball([s * 5.4, 4, 9.2], [3.6, 1.9, 1.6], M.grey, { n: 10, m: 5, ink: 0.1 });
        line([s * 1.8, 3.8, 11.4], [s * 9, 4.2, 9.6], M.thread, 0, { bias: 1.6, w: 3 });
        for (let i = 0; i < 5; i++) {
          const x = s * (2.4 + i * 1.5);
          tube([[x - 0.5, 6.3, 10.8 - i * 0.3], [x, 4, 11.8 - i * 0.35], [x + 0.6, 1.7, 10.8 - i * 0.3]], [0.32, 0.34, 0.32], M.thread, { n: 5, ink: 0.1 });
        }
        /* it wept before they finished */
        tube([[s * 4.6, 1.8, 10.8], [s * 5.2, -5, 9.8], [s * 5, -12, 8.6]], [0.5, 0.4, 0.08], M.gum, { n: 5, ink: 0.1 });
      });
      const w = 7.4,
        h = 0.8 + 6 * open,
        y = -11 - 2.4 * open;
      ball([0, y, 7.6], [w + 0.8, h + 0.9, 3], M.gum, { n: 14, m: 7, ink: 0.1 });
      ball([0, y, 8.6], [w, h, 2.8], M.hole, { n: 14, m: 7, ink: -1 });
      for (let i = 0; i < 8; i++) {
        const k = (i / 7) * 2 - 1,
          x = k * w * 0.86,
          e = Math.sqrt(1 - k * k * 0.7) * h,
          z = 11.6 - Math.abs(k) * 2,
          torn = open > 0.5 && (i === 3 || i === 4);
        tube([[x - 0.4, y + e + 1.7, z - 0.4], [x, y + (torn ? e * 0.2 : 0), z + 1], [x + 0.5, y - e - 1.7, z - 0.4]].slice(torn ? 0 : 0, torn ? 2 : 3), torn ? [0.36, 0.1] : [0.36, 0.3, 0.36], M.thread, { n: 5, ink: 0.1 });
      }
      for (const [a, b] of [[[-6, 18, 6.4], [2, 9.4, 10.6]], [[7.4, -1, 9.6], [2.6, -5.6, 11]]]) {
        line(a, b, M.gum, 3, { bias: 1.4, w: 3 });
        for (let i = 1; i < 4; i++) {
          const p = [0, 1, 2].map(v => a[v] + ((b[v] - a[v]) * i) / 4);
          line([p[0] - 1, p[1] - 1.2, p[2]], [p[0] + 1, p[1] + 1.2, p[2]], M.thread, 0, { bias: 2, w: 2 });
        }
      }
    },
    /* the hanged, upside down, still looking */
    hang(open) {
      at([0, 0, 0], { rz: Math.PI + 0.09 }, () => {
        gaunt(M.blue, { long: 1 });
        two(s => {
          socket(s, 5.2, 4, 3.6, 3.7);
          ball([s * 5.2, 4, 9.8], [2.7, 2.7, 2.3], M.ball, { n: 11, m: 7, ink: -1 });
          ball([s * 5, 4.8, 12], [0.8, 0.8, 0.5], M.hole, { n: 7, m: 4, ink: -1 });
          for (let i = 0; i < 5; i++) line([s * 5.2 + Math.cos(i * 1.3) * 2.5, 4 + Math.sin(i * 1.3) * 2.4, 10.8], [s * 5.2 + Math.cos(i * 1.3 + 0.3) * 1.3, 4 + Math.sin(i * 1.3 + 0.3) * 1.3, 12], M.gum, 3, { bias: 0.8 });
        });
        mouth(-10.6, 3.6, 2.6 + 3.4 * open, { n: 7 });
        /* the tongue */
        tube([[0, -11, 10.6], [0.5, -9.5 + open * 4, 14.6], [1.4, -3.5 + open * 8, 15.6]], [[1.8, 0.8], [2, 0.8], [1.3, 0.6]], M.tongue, { n: 8, side: [1, 0, 0] });
        tube([[0, -18, 0], [0, -26, -1], [0, -34, -2]], [[5.4, 5], [4.6, 4.4], [5, 4.6]], M.blue, { n: 11, side: [1, 0, 0] });
        for (const q of [0, 1.9]) {
          const ring = [...Array(19)].map((_, i) => [Math.cos((i / 18) * Math.PI * 2) * 6, -23 - q + Math.sin((i / 18) * Math.PI * 2 + 0.4) * 1.1, Math.sin((i / 18) * Math.PI * 2) * 5.6]);
          tube(ring, ring.map(() => 0.95), M.rope, { n: 6, cap: 0, ink: 0.1 });
          for (let i = 0; i < 18; i++) line(ring[i], [ring[i][0], ring[i][1] + 1, ring[i][2] + 0.8], M.rope, 1, { bias: 0.8 });
        }
      });
      /* its hair hangs the right way */
      for (let i = 0; i < 15; i++) {
        const k = (i / 14) * 2 - 1,
          h = Brush.H(i, 31);
        tube([[k * 9, -14, 2], [k * 10.4, -22 - h * 4, 1], [k * 10, -32 - h * 14, 0]], [1.4, 1.1, 0.05], i % 3 ? M.hair : M.wet, { n: 5, ink: 0.2 });
      }
    },
    /* rings of teeth round a throat */
    maw(open) {
      const R = 22;
      tube([[0, 0, -7], [0, 0, 1], [0, 0, 4.6]], [[R + 5, R + 3], [R + 4, R + 2], [R - 2, R - 3]], M.flesh, { n: 16, side: [1, 0, 0], cap: 0 });
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        tube([[Math.cos(a) * (R + 4.4), Math.sin(a) * (R + 2.6), -2], [Math.cos(a) * (R - 1), Math.sin(a) * (R - 2), 5], [Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.48, 2]], [1.6, 2.4, 1.2], i % 2 ? M.flesh : M.gum, { n: 6, ink: 0.1 });
      }
      ball([0, 0, 0.6], [R * (0.42 + 0.2 * open), R * (0.4 + 0.2 * open), 3.4], M.hole, { n: 16, m: 8, ink: -1 });
      for (const [r, n, l, z] of [[R - 1.5, 24, 9, 6.4], [R * 0.72, 18, 7, 5.6], [R * 0.52, 13, 5, 4.4]])
        for (let i = 0; i < n; i++) {
          const a = ((i + (n % 2) * 0.5) / n) * Math.PI * 2,
            c = Math.cos(a),
            s = Math.sin(a) * 0.94,
            t = r - l * (1 - 0.35 * open) * (0.8 + 0.3 * Brush.H(i, n));
          tube([[c * r, s * r, z], [c * (r + t) * 0.5, s * (r + t) * 0.5, z + 2.2 + 2 * open], [c * t, s * t, z + 1.6 + 3 * open]], [1.35, 0.95, 0.05], M.tooth, { n: 6, ink: 0.15 });
        }
      for (let i = 0; i < 7; i++) {
        const a = 0.4 + i * 0.39;
        ball([Math.cos(a) * (R + 5.4), Math.sin(a) * (R + 3.4), 3], [1.5, 1.2 + open, 1], M.white, { n: 7, m: 4, ink: 0.2 });
        ball([Math.cos(a) * (R + 5.2), Math.sin(a) * (R + 3.2), 4], [0.5, 0.7, 0.4], M.hole, { n: 5, m: 3, ink: -1 });
      }
    },
    /* the wall has one */
    wall(open) {
      for (let r = -5; r < 6; r++)
        for (let c = -5; c < 6; c++) {
          const x = c * 13 + (r & 1) * 6.5,
            y = r * 7.4,
            d = Math.hypot(x / 15, y / 22),
            z = -9 + 9 * Math.exp(-d * d * 1.4) + Brush.H(c + 9, r + 9) * 1.6;
          box([x + (d < 1.3 ? x * 0.08 : 0), y, z - 6], [12.4, 6.8, 9], Brush.H(c + 3, r + 20) > 0.5 ? M.stone : M.stoneD, { ink: 0.05, t: 0.98 });
        }
      at([0, 0, -1 + 3 * open], {}, () => {
        gaunt(M.stone, { long: 3 * open });
        two(s => {
          socket(s, 5.3, 4, 3.5, 2.6 + 1.6 * open);
          ball([s * 5.2, 4.1, 11.2], [0.9, 0.9, 0.5], M.white, { n: 6, m: 4, ink: -1 });
          /* and hands */
          for (let i = 0; i < 4; i++) tube([[s * (17 + i * 2.6), -13 + i * 0.8, -2], [s * (16.6 + i * 2.5), -7 + i * 1.4, 4.6], [s * (15.4 + i * 2.2), -3.4 + i * 1.5, 5.4]], [1.7, 1.4, 0.8], M.stone, { n: 6, ink: 0.15 });
        });
        mouth(-11.4 - 1.6 * open, 3 + open, 2.4 + 5.4 * open, { n: 7 });
        for (const [a, b] of [[[-1, 21, 5], [-4, 12, 9.6]], [[-4, 12, 9.6], [-1.6, 6.6, 11]], [[9, 14, 5], [6.6, 8, 9.4]], [[-9.6, -4, 8], [-6, -12, 9]]]) line(a, b, M.hole, 0, { bias: 1.6, w: 2 });
      });
    },
  };
  /* onto g, whose 0,0 is the middle of the face. The rasteriser has more room above its origin than below: lift it a little */
  function draw(g, kind, open) {
    const lift = 70 / g.getTransform().d;
    Fig.light(-0.25, -0.62, 0.74);
    g.save();
    g.translate(0, lift);
    Fig.begin(g);
    try {
      at([0, lift, 0], {}, () => (FACE[kind] || FACE.classic)(open));
    } finally {
      Fig.end(g, { edge: 2, rim: 52 });
      g.restore();
      Fig.light(-0.38, 0.66, 0.65);
    }
  }
  return { draw, kinds: Object.keys(FACE) };
})();
