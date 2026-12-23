'use strict';
/* ===== small things: what flies at you and what the dead leave behind =====
   Modelled like the characters (art/figures/engine.js), drawn once for each of 32 directions and kept, so a volley costs
   nothing. The parts that give light are strokes on the glow layer (art/strokes.js). */
const Bits = (() => {
  const { mat, tube, ball, box, at, line, dot, poly } = Fig,
    N = 32,
    S = 2;
  const M = {
    wood: mat('#7a5638'),
    iron: mat('#8d9298', 'metal'),
    dark: mat('#4c4a52', 'metal'),
    brass: mat('#b08a42', 'metal'),
    gold: mat('#d8aa48', 'metal'),
    old: mat('#a07a34', 'metal'),
    bone: mat('#d8caa8', 'bone'),
    gut: mat('#a8948a', 'bone'),
    feather: mat('#b9a98c'),
    hide: mat('#6b4a32'),
    red: mat('#9c1a1c'),
    eye: mat('#d9c8b4', 'skin'),
    iris: mat('#d8301e', 'glow'),
    slit: mat('#0a0305', 'void'),
    ghost: mat('#c9d8c4', 'bone'),
    green: mat('#8bc23c'),
    glass: mat('#9c2f28'),
    cork: mat('#8a6a44'),
    ember: mat('#ff5a36', 'glow'),
    rag: mat('#7c1a1c'),
  };
  function pic(w, h, ox, oy, fn, o) {
    const c = document.createElement('canvas');
    c.width = w * S;
    c.height = h * S;
    const g = c.getContext('2d');
    g.setTransform(S, 0, 0, S, ox * S, oy * S);
    Fig.begin(g);
    fn();
    Fig.end(g, o || { edge: 1, rim: 40 });
    return { c, w, h, ox, oy };
  }

  /* ---------- modelled pointing along +x, the point at 0 ---------- */
  const FLY = {
    arrow() {
      tube([[-13, 0, 0], [-1, 0, 0]], [0.5, 0.5], M.wood, { n: 5 });
      tube([[-2.6, 0, 0], [-1.4, 0, 0], [2.4, 0, 0]], [[0.4, 0.4], [1.5, 0.5], [0.05, 0.05]], M.iron, { n: 6, side: [0, 1, 0] });
      for (const q of [-1, 1]) poly([[-13.6, q * 2, 0.2], [-10.6, q * 1.7, 0.2], [-8.6, q * 0.4, 0.2], [-12.4, q * 0.4, 0.2]], M.feather, { ink: 0.1 });
    },
    bolt() {
      tube([[-9, 0, 0], [-1, 0, 0]], [0.75, 0.75], M.wood, { n: 6 });
      tube([[-3, 0, 0], [-1, 0, 0], [2.6, 0, 0]], [[0.7, 0.7], [1.6, 0.8], [0.05, 0.05]], M.iron, { n: 6, side: [0, 1, 0] });
      for (const q of [-1, 1]) poly([[-9.4, q * 1.8, 0.4], [-6.4, q * 1.6, 0.4], [-5.4, q * 0.6, 0.4], [-9, q * 0.6, 0.4]], M.red, { ink: 0.1 });
    },
    knife() {
      tube([[-7.4, 0, 0], [-3.4, 0, 0]], [0.85, 0.7], M.hide, { n: 6 });
      box([-3, -1.6, 0], [0.9, 3.2, 1.2], M.dark, { ink: 0.05 });
      tube([[-2.8, 0.1, 0], [1.4, 0.2, 0], [4.4, -0.7, 0]], [[1.25, 0.35], [1.35, 0.35], [0.05, 0.1]], M.iron, { n: 6, side: [0, 1, 0] });
    },
    tooth() {
      tube([[-4, 0.6, 0], [-1.6, 1, 0], [1, 0.6, 0], [3.4, -0.9, 0]], [1.5, 1.4, 0.9, 0.05], M.bone, { n: 7 });
      line([-3.4, 1.2, 1.2], [0.4, 1.2, 0.9], M.bone, 1, { bias: 0.5 });
    },
    shard() {
      tube([[-5, 0.4, 0], [-2, -0.4, 0], [3, 0, 0]], [0.3, 1.1, 0.05], M.bone, { n: 5, flat: 1 });
    },
  };
  /* a picture of it for this heading */
  const TURNED = new Map();
  function turned(k, a) {
    const i = ((Math.round((a / (Math.PI * 2)) * N) % N) + N) % N,
      key = k + i;
    let p = TURNED.get(key);
    if (!p) TURNED.set(key, (p = pic(36, 36, 18, 18, () => at([0, 0, 0], { rz: (-i / N) * Math.PI * 2 }, FLY[k]))));
    return p;
  }
  const STILL = new Map();
  function still(k, mk) {
    let p = STILL.get(k);
    if (!p) STILL.set(k, (p = mk()));
    return p;
  }
  const put = (g, p, x, y) => g.drawImage(p.c, Math.round((x - p.ox) * 2) / 2, Math.round((y - p.oy) * 2) / 2, p.w, p.h);

  /* ---------- things with a face ---------- */
  const skull = (f, open) =>
    still('skull' + f + open, () =>
      pic(18, 18, 9, 9, () => at([0, -0.6, 0], { ry: f > 0 ? -0.45 : Math.PI + 0.45, s: 3.4 }, () => Body.H.skull(M.ghost, { eye: mat('#7dff9a', 'glow') })))
    );
  /* an eye with veins, looking the way it flies */
  function eyeball(r, a) {
    const i = ((Math.round((a / (Math.PI * 2)) * 16) % 16) + 16) % 16,
      R = Math.round(r * 2) / 2,
      n = Math.ceil(R * 2 + 6);
    return still('eye' + R + '|' + i, () =>
      pic(n * 2, n * 2, n, n, () => {
        ball([0, 0, 0], [R, R, R], M.eye, { n: 14, m: 8 });
        const an = (-i / 16) * Math.PI * 2,
          dx = Math.cos(an) * 0.52,
          dy = Math.sin(an) * 0.52,
          dz = Math.sqrt(1 - 0.27);
        at([dx * R, dy * R, dz * R], { f: [dx, dy, dz], u: [-Math.sin(an), Math.cos(an), 0], r: [dz * Math.cos(an), dz * Math.sin(an), -0.52] }, () => {
          ball([-R * 0.16, 0, 0], [R * 0.24, R * 0.52, R * 0.52], M.iris, { n: 10, m: 4, ink: 0.05 });
          ball([R * 0.02, 0, 0], [R * 0.14, R * 0.42, R * 0.13], M.slit, { n: 8, m: 4, ink: -1 });
        });
        for (let j = 0; j < 7; j++) {
          const b = j * 0.9 + 0.4;
          line([Math.cos(b) * R * 0.92, Math.sin(b) * R * 0.92, R * 0.36], [Math.cos(b + 0.24) * R * 0.62, Math.sin(b + 0.24) * R * 0.62, R * 0.8], M.red, 3, { bias: 0.8 });
        }
      })
    );
  }

  /* ---------- what lies on the ground (feet at 0,0) ---------- */
  const coin = (x, y, z, a, m) => tube([[x, y, z], [x + Math.sin(a) * 0.7, y + Math.cos(a) * 0.7, z]], [2, 2], m || M.gold, { n: 10, side: [1, 0, 0], ink: 0.1 });
  const gold = n =>
    still('gold' + n, () =>
      pic(20, 14, 10, 12, () => {
        /* x, height, how far it leans: some lie, some stand against the others */
        const P_ = [[-1.4, 0.2, 0.3], [2.2, 0.6, 1.15], [1, 0.2, 0.2], [-0.6, 1.2, 0.5], [-4, 0.4, 0.9], [0.4, 2.2, 0.7], [5, 0.2, 0.3], [2.8, 1.6, 0.4], [-2.6, 1.6, 1.2]];
        for (let i = 0; i < n; i++) at([P_[i][0], P_[i][1], (i % 3) - 1 + i * 0.1], { rx: 0.62 }, () => coin(0, 0, 0, P_[i][2], i % 3 ? M.gold : M.old));
      })
    );
  /* a purse that burst */
  const purse = () =>
    still('purse', () =>
      pic(26, 22, 13, 20, () => {
        ball([-0.6, 4, 0], [5, 4.4, 4], M.hide, { n: 10, m: 6 });
        tube([[-0.6, 7.6, 0], [-0.8, 9, 0], [-1.2, 11.2, 0]], [1.8, 1.3, 2.4], M.hide, { n: 8 });
        tube([[-0.8, 8.8, 0], [-0.8, 9.6, 0]], [1.7, 1.7], M.rag, { n: 8 });
        line([-3.6, 6, 3.4], [-2.6, 1.6, 3.6], M.hide, 1, { bias: 0.6 });
        for (const [x, y, z, a] of [[5, 0.3, 1, 0.1], [7.6, 0.3, 0, 0.12], [3.4, 0.3, 4, 0.2], [6.2, 1.1, 1, 0.9], [-7, 0.3, 1, 0.1]]) coin(x, y, z, a);
        dot([2, 5, 3.8], M.gold, 5, { w: 2, bias: 1 });
      })
    );
  const bottle = () =>
    still('bottle', () =>
      pic(16, 18, 8, 16, () => {
        ball([0, 3.8, 0], [3.7, 3.7, 3.3], M.glass, { n: 10, m: 6 });
        tube([[0, 6.8, 0], [0, 9.2, 0]], [1.6, 1.3], M.glass, { n: 7 });
        tube([[0, 9, 0], [0, 9.8, 0]], [1.8, 1.8], M.dark, { n: 7 });
        tube([[0, 9.8, 0], [0, 11.6, 0]], [1.3, 1.4], M.cork, { n: 6 });
        ball([0.5, 3, 1.4], [2.4, 2.1, 1.8], M.ember, { n: 7, m: 4, ink: -1 });
        line([-2, 5.4, 3], [-2.6, 3.4, 3], M.bone, 5, { bias: 1 });
      })
    );
  /* the bell that isn't there: hung from 0,0 */
  function bell(a) {
    const i = clamp(Math.round(a * 16), -5, 5);
    return still('bell' + i, () => {
      const m = mat('#7f88ac', 'metal'),
        d = mat('#4c5274', 'metal');
      return pic(44, 44, 22, 4, () =>
        at([0, 0, 0], { rz: -i / 16 }, () => {
          tube([[0, -2, 0], [0, -4, 0]], [1.4, 1.4], d, { n: 7 });
          tube([[0, -4, 0], [0, -6, 0], [0, -12, 0], [0, -20, 0], [0, -25, 0], [0, -27, 0]], [3, 6, 8, 9.4, 12.4, 13.4], m, { n: 16 });
          tube([[0, -22, 0], [0, -23.4, 0]], [10.9, 11.8], d, { n: 16, cap: 0, ink: 0.1 });
          tube([[0, -8.4, 0], [0, -9.6, 0]], [7.1, 7.5], d, { n: 16, cap: 0, ink: 0.1 });
          ball([-i * 0.7, -29, 0], [2.4, 2.4, 2.4], d, { n: 8, m: 5 });
        })
      );
    });
  }
  /* a votive candle, three heights of it; its flame is a stroke of light and is drawn by whoever lights it */
  const candle = i =>
    still('candle' + i, () =>
      pic(9, 16, 4.5, 15.5, () => {
        const h = 6 + i * 1.8;
        tube([[0, 0, 0], [0, 0.8, 0]], [2.9, 2.4], M.brass, { n: 9 });
        tube([[0, 0.6, 0], [0, h, 0]], [1.7, 1.5], M.bone, { n: 8 });
        tube([[-1.5, h, 0.6], [-1.7, h - 2.6 - i * 0.5, 0.9]], [0.6, 0.25], M.bone, { n: 5, ink: 0.1 });
        line([0, h, 0.4], [0, h + 1, 0.4], M.slit, 0);
      })
    );
  return { M, pic, put, turned, still, skull, eyeball, gold, purse, bottle, bell, candle };
})();
