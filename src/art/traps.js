'use strict';
/* ===== traps: what each region leaves on the floor for you =====
   Modelled like everything else (art/figures/engine.js), drawn once and kept. They have to be seen in time: iron that
   catches the light, a rag on a stake, sand that turns. world/traps.js says where they are and what they do. */
const TrapArt = (() => {
  const { mat, tube, ball, box, at, poly } = Fig,
    { pic, still, put } = Bits,
    TILT = 0.42; /* seen a little from above, so that a ring on the floor is a ring */
  const M = {
    iron: mat('#868c98', 'metal'),
    rust: mat('#7c5648', 'metal'),
    dark: mat('#55525c', 'metal'),
    brass: mat('#b98f42', 'metal'),
    wood: mat('#6b4a2c'),
    plank: mat('#3b2b19'),
    rot: mat('#2a1f12'),
    rope: mat('#b2935c'),
    rag: mat('#a81f1c'),
    blood: mat('#8c1614'),
    wax: mat('#e6d7b0', 'bone'),
    bone: mat('#d9cba6', 'bone'),
    ice: mat('#c9e2f0', 'metal'),
    ice2: mat('#8fb4cb', 'metal'),
  };
  const raw = (w, h, ox, oy, fn) => {
    const c = document.createElement('canvas');
    c.width = w * 2;
    c.height = h * 2;
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, ox * 2, oy * 2);
    fn(g);
    return { c, w, h, ox, oy };
  };

  /* ---------- the bear trap: lying open, or shut on somebody ---------- */
  function jaws(shut) {
    const n = 10;
    for (const side of [-1, 1]) {
      const rim = [...Array(n + 1)].map((_, i) => {
        const a = (i / n) * Math.PI;
        return shut ? [Math.cos(a) * 9, 1.2 + Math.sin(a) * 9.5, side * 0.9] : [Math.cos(a) * 10, 1.4, side * Math.sin(a) * 8];
      });
      tube(rim, rim.map(() => 0.85), M.iron, { n: 5 });
      for (let i = 1; i < n; i++) {
        const [x, y, z] = rim[i],
          k = i / n - 0.5;
        tube([[x, y, z], shut ? [x + k * -4.4, y + 3.2 * Math.cos(k * 2.6), -side * 1.4] : [x * 0.94, y + 4.4, z * 0.84]], [0.75, 0.05], shut && i % 3 === 1 ? M.blood : M.iron, { n: 4 });
      }
    }
  }
  const bear = shut =>
    still('bear' + shut, () =>
      pic(42, 26, 18, 20, () =>
        at([0, 0, 0], { rx: TILT }, () => {
          ball([0, 0.9, 0], [3.8, 0.7, 3], M.rust, { n: 10, m: 4 });
          tube([[-13.4, 1.3, 0], [13.4, 1.3, 0]], [[0.9, 0.5], [0.9, 0.5]], M.dark, { n: 6 });
          for (const q of [-1, 1]) tube([[q * 9.6, 1.4, 0], [q * 14, 1.7, 0]], [[1.9, 0.9], [1.1, 0.7]], M.rust, { n: 6 });
          jaws(shut);
          for (let i = 0; i < 4; i++) ball([15.2 + i * 1.9, 0.8 + (i % 2) * 0.5, 1.2], [1.1, 0.75, 0.6], M.dark, { n: 6, m: 3 });
        })
      )
    );

  /* ---------- the snare: a loop in the dirt, and the stake that gives it away ---------- */
  const snare = () =>
    still('snare', () =>
      pic(44, 30, 14, 24, () => {
        tube([[17.4, -1, -2], [16.6, 8, -2], [16.9, 17, -2]], [1.25, 1.05, 0.7], M.wood, { n: 6 });
        poly([[16.8, 16.4, -1.4], [24.4, 13.6, -1], [21.6, 12.4, -1], [23.4, 10.6, -1], [16.8, 11.6, -1.4]], M.rag, { ink: 0.2 });
        at([0, 0, 0], { rx: TILT }, () => {
          const loop = [...Array(19)].map((_, i) => [Math.cos((i / 18) * 6.283) * 10, 1.1 + Math.sin(i * 2.4) * 0.25, Math.sin((i / 18) * 6.283) * 8]);
          tube(loop, loop.map(() => 1), M.rope, { n: 5, cap: 0 });
          ball([10.2, 1.4, 0], [1.9, 1.3, 1.5], M.rope, { n: 7, m: 4 });
          tube([[11, 1.4, 0], [14, 1, -1.4], [17, 2.4, -3]], [0.8, 0.75, 0.75], M.rope, { n: 5 });
        });
      })
    );

  /* ---------- caltrops: four points, one always up ---------- */
  const caltrop = i =>
    still('caltrop' + i, () =>
      pic(14, 14, 7, 10, () =>
        at([0, 1.7, 0], { rx: TILT, ry: i * 1.31, rz: (i % 3) * 0.16 - 0.16 }, () => {
          for (const [x, y, z] of [[0, 1, 0], [0.94, -0.33, 0], [-0.47, -0.33, 0.82], [-0.47, -0.33, -0.82]]) tube([[0, 0, 0], [x * 5, y * 5, z * 5]], [0.85, 0.05], M.iron, { n: 4 });
        })
      )
    );

  /* ---------- quicksand: a wet bowl in the ground, always turning, with whoever was here before ---------- */
  function sand(g, sx, sy, w, seed) {
    const p = still('sand' + w + '|' + (seed % 3), () =>
      raw(w + 12, 22, 6, 13, q => {
        const edge = (y, k, j) => {
          q.beginPath();
          q.moveTo(-4 + k, y);
          for (let x = -4 + k; x <= w + 4 - k; x += 3) q.lineTo(x, y - Math.sin(((x + 4) / (w + 8)) * Math.PI) * 1.1 + (hsh(x + seed, j) - 0.5) * 1.2);
          for (let x = w + 4 - k; x >= -4 + k; x -= 3) q.lineTo(x, y + 1.2 + Math.sin(((x + 4) / (w + 8)) * Math.PI) * (5.4 - k * 0.5) + (hsh(x + seed, j + 9) - 0.5) * 0.9);
          q.closePath();
          q.fill();
        };
        q.fillStyle = '#4b3519';
        edge(-0.6, 0, 1);
        q.fillStyle = '#80602f';
        edge(0, 1.5, 2);
        q.fillStyle = '#6c4f27';
        edge(0.9, w * 0.16, 3);
      })
    );
    put(g, p, sx, sy);
    /* rings that close on the middle */
    const cx = sx + w / 2,
      cy = sy + 2.6;
    g.lineWidth = 0.75;
    for (let i = 0; i < 4; i++) {
      const k = (((i - time * 0.35) % 4) + 4) % 4,
        r = k / 4;
      if (r < 0.08) continue;
      g.globalAlpha = Math.min(1, (1 - r) * 2.4) * 0.8;
      g.strokeStyle = i % 2 ? '#c39f62' : '#3f2c14';
      g.beginPath();
      g.ellipse(cx, cy, (w / 2) * r, 2.7 * r, 0, 0, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
    const who = still('sunk' + (seed % 3), () =>
      pic(22, 16, 11, 15, () => {
        if (seed % 3 === 0) {
          /* a hand, still asking */
          tube([[0, -2, 0], [0.4, 3, 0], [0.2, 6, 0]], [1.5, 1.2, 1], M.bone, { n: 6 });
          for (let i = 0; i < 4; i++) tube([[-1.3 + i * 0.9, 6, 0], [-2.4 + i * 1.5, 8.6 - Math.abs(i - 1.4) * 0.5, 0.3], [-2.2 + i * 1.7, 10.6 - Math.abs(i - 1.4), 0.9]], [0.55, 0.5, 0.35], M.bone, { n: 5 });
          tube([[1, 4.8, 0], [3.2, 6.4, 0.4], [3.6, 8, 0.8]], [0.6, 0.5, 0.35], M.bone, { n: 5 });
        } else if (seed % 3 === 1) {
          /* a helm */
          at([0, 1.2, 0], { rz: 0.5, ry: 0.5 }, () => {
            ball([0, 1.4, 0], [4.6, 5, 4.4], M.iron, { n: 12, m: 7 });
            box([0.6, 0.6, 3.9], [6.6, 1, 1], M.dark);
            tube([[-3.6, 3.6, 0], [0, 6.4, 0], [3.6, 3.6, 0]], [0.5, 0.6, 0.5], M.brass, { n: 5 });
          });
        } else for (let i = 0; i < 4; i++) tube([[-5 + i * 3, -2, 0], [-6 + i * 3.1, 3.4 + (i % 2), 0.6], [-3.6 + i * 2.8, 7 - Math.abs(i - 1.5), 1.6]], [0.75, 0.65, 0.3], M.bone, { n: 5 });
      })
    );
    put(g, who, cx + (hsh(seed, 4) - 0.5) * w * 0.4, sy + 3 + Math.sin(time * 0.9 + seed) * 0.6);
  }
  /* up to your knees in it: h high, in front of your legs */
  function sunk(g, sx, sy, h) {
    const top = x => -h * Math.cos((x / 15) * (Math.PI / 2)) + Math.sin(x * 0.9 + time * 3) * 0.5;
    g.beginPath();
    g.moveTo(-15 + sx, sy + 3);
    for (let x = -15; x <= 15; x += 1.5) g.lineTo(sx + x, sy + top(x));
    g.lineTo(sx + 15, sy + 3);
    g.closePath();
    g.fillStyle = '#80602f';
    g.fill();
    for (const [k, c] of [[0, '#d0ac6c'], [0.32, '#4b3519'], [0.62, '#a5824a']]) {
      g.strokeStyle = c;
      g.lineWidth = 0.75;
      g.beginPath();
      for (let x = -15; x <= 15; x += 1.5) {
        const y = sy + top(x) * (1 - k) + k * 2;
        x === -15 ? g.moveTo(sx + x, y) : g.lineTo(sx + x, y);
      }
      g.stroke();
    }
  }

  /* ---------- rotten boards over a hole ---------- */
  const board = () =>
    still('board', () =>
      pic(42, 20, 5, 8, () => {
        box([16, -4.4, -2], [33, 5, 5], mat('#120c08'), { ink: 0 });
        const P_ = [[4, 0.1, 9, 0.02], [12.6, -0.4, 8, -0.05], [20.4, 0.2, 7.4, 0.04], [28.4, -0.2, 8.4, -0.03]];
        for (const [x, y, w, rz] of P_) at([x, y - 1.2, 0], { rz, rx: 0.3 }, () => box([0, 0, 0], [w, 2.4, 9], x > 12 && x < 21 ? M.rot : M.plank, { ink: 0.3 }));
        at([15.4, -2.4, 3.4], { rz: -0.5 }, () => box([0, 0, 0], [6, 1.6, 2.4], M.rot));
        at([19.6, -2.2, 3.6], { rz: 0.62 }, () => box([0, 0, 0], [5, 1.5, 2.2], M.rot));
        for (const x of [1.8, 30.4]) tube([[x, 0.4, 3], [x + 0.4, 3, 3.2]], [0.45, 0.6], M.rust, { n: 5 });
      }, { edge: 1, rim: 6 })
    );

  /* ---------- what hangs ---------- */
  const icicle = () =>
    still('icicle', () =>
      pic(24, 28, 12, 3, () => {
        for (const [x, r, l, m] of [[-6, 2, 8, M.ice2], [6.4, 2.2, 10, M.ice2], [-2.6, 2.2, 13, M.ice2], [1.2, 3.4, 20, M.ice]]) tube([[x, 1.6, 0], [x + 0.3, -l * 0.32, 0.4], [x - 0.2, -l * 0.7, 0.3], [x + 0.2, -l, 0]], [r, r * 0.78, r * 0.42, 0.05], m, { n: 7 });
      }, { edge: 1, rim: 70 })
    );
  const CANDLES = [0.3, 1.2, 2.2, 3.3, 4.3, 5.4].map(a => [Math.cos(a) * 17, Math.sin(a) * 9]);
  /* hanging, or on the floor with half its candles rolled away */
  const chandelier = down =>
    still('chand' + (down ? 1 : 0), () =>
      pic(56, 44, 28, 30, () =>
        at([0, down ? 1 : 0, 0], { rx: 0.34, rz: down ? 0.13 : 0 }, () => {
          for (const [R, r, y] of [[17, 1.4, 0], [6, 0.9, 5]]) {
            const ring = [...Array(21)].map((_, i) => [Math.cos((i / 20) * 6.283) * R, y, Math.sin((i / 20) * 6.283) * R * 0.53]);
            tube(ring, ring.map(() => r), M.brass, { n: 6, cap: 0 });
          }
          for (let i = 0; i < 4; i++) {
            const a = 0.8 + i * 1.571;
            tube([[Math.cos(a) * 17, 0, Math.sin(a) * 9], [Math.cos(a) * 6, 5, Math.sin(a) * 3.2], down ? [7, 9 + i, 3] : [0, 17, 0]], [0.6, 0.5, 0.4], M.dark, { n: 5 });
          }
          ball(down ? [8, 11, 3] : [0, 17, 0], 1.7, M.brass, { n: 8, m: 5 });
          CANDLES.forEach(([x, z], i) => {
            ball([x, 1.6, z], [2.3, 0.8, 1.8], M.brass, { n: 8, m: 4 });
            if (!down) tube([[x, 1.8, z], [x, 7.4, z]], [1.15, 1.05], M.wax, { n: 7 });
            else if (i % 2) tube([[x, 1.8, z], [x + 2, 4.6 - (i % 3), z]], [1.15, 1.2], M.wax, { n: 7 });
            else tube([[x * 1.12 - 3, -0.6, z + 3], [x * 1.12 + 3, -0.4, z + 4]], [1.15, 1.05], M.wax, { n: 7 });
          });
        })
      )
    );
  /* where its flames stand, seen from where we stand */
  const WICKS = CANDLES.map(([x, z]) => [x, -(8 * Math.cos(0.34) - z * Math.sin(0.34))]);
  function flame(g, x, y, i) {
    const k = Math.sin(time * 13 + i * 2.1) * 0.5 + 0.5,
      d = Math.sin(time * 5 + i) * 0.5;
    pxPoly(g, 'rgba(255,150,50,.9)', [[x - 1.5, y], [x + d, y - 4.4 - k * 1.6], [x + 1.5, y]]);
    pxPoly(g, 'rgba(255,236,170,.95)', [[x - 0.7, y], [x + d * 0.5, y - 2.4 - k], [x + 0.7, y]]);
  }
  /* light on an edge: four thin points */
  function gleam(g, x, y, r) {
    const q = r * 0.16;
    pxPoly(g, '#fff4dc', [[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]]);
  }
  return { put, gleam, bear, snare, caltrop, sand, sunk, board, icicle, chandelier, WICKS, flame };
})();
