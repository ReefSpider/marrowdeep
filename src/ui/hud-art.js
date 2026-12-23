'use strict';
/* ===== the HUD's ironwork =====
   Frames, bottles, candles and skulls for the play screen, modelled and inked by the same hand as the characters
   (art/figures/engine.js), drawn once at start and handed to styles/hud.css as --hud-… pictures.
   The light is the figures' own, from the upper left. */
const HudArt = (() => {
  const { mat, tube, ball, box, at, line, dot, VOID } = Fig;
  const iron = mat('#55525a', 'metal'),
    dark = mat('#37353c', 'metal'),
    brass = mat('#9a7a3c', 'metal'),
    bone = mat('#cfc1a0', 'bone'),
    horn = mat('#7c6448', 'bone'),
    cork = mat('#8a6a44'),
    glass = mat('#8f2a26'),
    wax = mat('#e2d6ba', 'bone'),
    ember = mat('#ff5a36', 'glow'),
    flame = mat('#ffb04a', 'glow');
  /* w × h units, origin ox,oy from the top left, y up */
  function draw(w, h, ox, oy, S, fn) {
    const c = document.createElement('canvas');
    c.width = w * S;
    c.height = h * S;
    const g = c.getContext('2d');
    g.setTransform(S, 0, 0, S, ox * S, oy * S);
    Fig.begin(g);
    fn();
    Fig.end(g, { edge: 2, rim: 40 });
    return c;
  }
  const circle = (R, z = 0, n = 32, a0 = 0, a1 = Math.PI * 2) => [...Array(n + 1)].map((_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * R, Math.sin(a) * R, z]; });
  const both = fn => { for (const q of [-1, 1]) fn(q); };

  /* the ring an orb sits in; what holds it from below is up to `fn` */
  const ring = fn =>
    draw(124, 124, 62, 58, 2, () => {
      const p = circle(44);
      tube(p, p.map(() => 4.2), iron, { n: 8, cap: 0 });
      const q = circle(48.4, -1);
      tube(q, q.map(() => 1.6), dark, { n: 6, cap: 0 });
      const r = circle(40.4, 1.5);
      tube(r, r.map(() => 1.2), dark, { n: 6, cap: 0 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        ball([Math.cos(a) * 44, Math.sin(a) * 44, 4], 1.5, brass, { n: 6, m: 3, ink: 0.1 });
      }
      fn();
    });
  const PIC = {
    /* a horned skull has your life in its horns */
    life: () =>
      ring(() => {
        both(s => {
          const p = [[s * 8, -42, 8], [s * 22, -45, 9], [s * 37, -36, 10], [s * 47, -20, 9], [s * 51, -2, 7], [s * 49, 13, 5]];
          tube(p, [5, 5, 4.4, 3.4, 2.2, 0.2], horn, { n: 8, ink: 0.3 });
          for (let i = 0; i < 7; i++) {
            const k = i / 7,
              j = Math.min(4, Math.floor(k * 5)),
              f = k * 5 - j,
              a = p[j],
              b = p[j + 1];
            const c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + 4];
            line([c[0] - 2, c[1] - 3, c[2]], [c[0] + 1, c[1] + 3, c[2]], horn, 1, { bias: 1.2 });
          }
        });
        at([0, -43, 12], { ry: -1.35, s: 10.5 }, () => Body.H.skull(bone, { eye: ember }));
      }),
    /* and a helm your grit */
    grit: () =>
      ring(() => {
        both(s => {
          for (const [a, l] of [[0.62, 17], [0.98, 21], [1.3, 16]]) {
            const x = Math.sin(a) * 43 * s,
              y = -Math.cos(a) * 43;
            tube([[x, y, 6], [x * (1 + l / 90), y * (1 + l / 90) + 2, 9], [x * (1 + l / 48), y * (1 + l / 48) + 7, 8]], [3.4, 2.6, 0.1], dark, { n: 6, ink: 0.3 });
          }
        });
        at([0, -44, 12], { ry: -1.35, s: 10.5 }, () => Body.H.great(iron, { trim: brass, eye: mat('#9fc0ff', 'glow') }));
      }),
    /* nine-slice: an iron frame with a rivet in each corner, 8 units of border */
    slot: () =>
      draw(48, 48, 24, 24, 2, () => {
        for (const [x, y, w, h] of [[0, 18, 46, 4.6], [0, -22.6, 46, 4.6], [-20.3, -23, 4.6, 46], [20.3, -23, 4.6, 46]]) box([x, y, 0], [w, h, 4], dark, { ink: 0.1 });
        both(s => both(q => ball([s * 20.3, q * 20.3, 3], 2.5, brass, { n: 7, m: 3, ink: 0.1 })));
      }),
    /* the same, lit red: an art that is ready */
    hot: () =>
      draw(48, 48, 24, 24, 2, () => {
        const red = mat('#a8261f', 'metal');
        for (const [x, y, w, h] of [[0, 18, 46, 4.6], [0, -22.6, 46, 4.6], [-20.3, -23, 4.6, 46], [20.3, -23, 4.6, 46]]) box([x, y, 0], [w, h, 4], red, { ink: 0.1 });
        both(s => both(q => ball([s * 20.3, q * 20.3, 3], 2.5, brass, { n: 7, m: 3, ink: 0.1 })));
      }),
    /* a bar's frame: thin iron, spiked over the ends (caps are separate) */
    bar: () =>
      draw(48, 24, 24, 12, 2, () => {
        for (const y of [7.4, -11]) box([0, y, 0], [48, 3.6, 4], iron, { ink: 0.05 });
        for (const x of [-21, 21]) box([x, -11, 0], [6, 22, 3], dark, { ink: 0.05 });
      }),
    capL: () => cap(1),
    capR: () => cap(-1),
    bottle: () => bottle(1),
    empty: () => bottle(0),
    candle: () =>
      draw(18, 30, 9, 27, 2, () => {
        tube([[0, 0, 0], [0, 1.6, 0]], [6.6, 5.6], brass, { n: 10 });
        tube([[0, 1.4, 0], [0, 12, 0]], [4, 3.6], wax, { n: 9 });
        both(s => tube([[s * 3.4, 12, 1.6], [s * 3.8, 7 + s, 2]], [1.1, 0.5], wax, { n: 5, ink: 0.1 }));
        line([0, 12, 0.5], [0, 14, 0.5], VOID, 0);
        tube([[0, 13, 0], [0, 16.5, 0], [0.4, 20, 0], [0, 25, 0]], [1.2, 2.8, 2.1, 0.1], flame, { n: 7 });
        tube([[0, 13.6, 1.6], [0, 16.6, 1.8], [0, 19.6, 1]], [0.6, 1.4, 0.1], mat('#fff2c0', 'glow'), { n: 5, ink: -1 });
      }),
    stub: () =>
      draw(18, 30, 9, 27, 2, () => {
        tube([[0, 0, 0], [0, 1.6, 0]], [6.6, 5.6], dark, { n: 10 });
        tube([[0, 1.4, 0], [0, 5, 0]], [4.2, 3.6], mat('#8b8272', 'bone'), { n: 9 });
        line([0, 5, 0.5], [0.8, 7.6, 0.5], VOID, 0);
      }),
    coin: () =>
      draw(20, 20, 10, 10, 2, () => {
        const gold = mat('#c79f48', 'metal');
        tube([[0, 0, -1], [0, 0, 1.2]], [7.6, 7.6], gold, { n: 14, side: [1, 0, 0] });
        tube([[0, 0, 1.1], [0, 0, 1.8]], [5.6, 5.4], brass, { n: 14, side: [1, 0, 0] });
        for (const [a, b] of [[[-3, -2.4, 2], [-3, 2.2, 2]], [[-3, 2.2, 2], [-1.4, 0, 2]], [[-1.4, 0, 2], [0, 2.8, 2]], [[0, 2.8, 2], [1.4, 0, 2]], [[1.4, 0, 2], [3, 2.2, 2]], [[3, 2.2, 2], [3, -2.4, 2]], [[-3, -2.4, 2], [3, -2.4, 2]]]) line(a, b, gold, 5, { bias: 1 });
      }),
  };
  /* what a boss's bar ends in: an antlered skull looking inward */
  function cap(s) {
    return draw(56, 52, s > 0 ? 34 : 22, 30, 2, () => {
      for (const q of [-1, 1]) {
        const M = q < 0 ? Body.dim(horn) : horn,
          p = [[-s * 2, 7, q * 4], [-s * 8, 13, q * 9], [-s * 6, 20, q * 13], [-s * 13, 26, q * 13]];
        tube(p, [2.2, 1.9, 1.4, 0.1], M, { n: 6, ink: 0.2 });
        tube([p[1], [-s * 17, 13, q * 11]], [1.5, 0.1], M, { n: 5 });
        tube([p[2], [s * 2, 23, q * 15]], [1.2, 0.1], M, { n: 5 });
      }
      at([-s * 4, 0, 2], { ry: s > 0 ? -0.5 : Math.PI + 0.5, s: 9 }, () => Body.H.skull(bone, { eye: ember }));
      tube([[-s * 12, -9, 0], [s * 14, -9, 0]], [2, 2], iron, { n: 6 });
    });
  }
  function bottle(full) {
    return draw(24, 32, 12, 29, 2, () => {
      const g = full ? glass : mat('#4a4648');
      ball([0, 8.4, 0], [8, 8, 7], g, { n: 11, m: 6 });
      tube([[0, 14.6, 0], [0, 20, 0]], [3.4, 2.8], g, { n: 8 });
      tube([[0, 19.4, 0], [0, 21, 0]], [3.9, 3.9], iron, { n: 8 });
      if (full) {
        tube([[0, 20.6, 0], [0, 25, 0]], [2.8, 3.1], cork, { n: 7 });
        ball([1, 6.6, 3], [5.4, 4.8, 4], ember, { n: 9, m: 5, ink: -1 });
      }
      line([-4.4, 12, 6], [-5.6, 7.4, 6], bone, 5, { w: 2, bias: 1 });
      dot([-3, 14, 6], bone, 5, { w: 2, bias: 1 });
    });
  }
  /* put them where the styles can reach */
  function hang() {
    const r = document.documentElement.style;
    for (const k of Object.keys(PIC)) r.setProperty('--hud-' + k, `url(${PIC[k]().toDataURL()})`);
    for (const k of ['life', 'grit']) {
      const f = document.createElement('div');
      f.className = 'orbf ' + k;
      $('.orb.' + k).after(f);
    }
  }
  return { PIC, hang };
})();
HudArt.hang();
