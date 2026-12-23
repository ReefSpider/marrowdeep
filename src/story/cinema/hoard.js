'use strict';
/* ===== opening something worth opening =====
   A coffer just flies open where it stands. A reliquary gets a second and a half: the picture turns to ink, the camera drops
   to the lock, the chain goes, light comes out. A boss's hoard gets three shots. What came out stays a secret till the reel. */
const { hoardScene } = (() => {
  /* light standing up out of it, as the ink knows it: shafts of bone (the red channel) with dots at their edges (blue),
     and a red thread or two (green). Uneven, so it reads as light through smoke and not as a pattern */
  function shafts(x, y, t0, o) {
    return Object.assign(
      {
        fig(g, t) {
          const k = clamp((t - t0) / 0.25, 0, 1);
          if (k <= 0) return;
          const e = 1 - Math.pow(1 - k, 3),
            fan = (a, v, l, col, w0) => {
              const c = Math.cos(a),
                s = Math.sin(a);
              g.fillStyle = col;
              g.beginPath();
              g.moveTo(-s * w0, c * w0 * 0.4);
              g.lineTo(Math.cos(a - v) * l, Math.sin(a - v) * l);
              g.lineTo(Math.cos(a + v) * l, Math.sin(a + v) * l);
              g.lineTo(s * w0, -c * w0 * 0.4);
              g.fill();
            };
          const N = 9;
          for (const pass of [0, 1])
            for (let i = 0; i < N; i++) {
              const h = Brush.H(i + 3, 1),
                h2 = Brush.H(i + 20, 2),
                a = -Math.PI / 2 + ((i + 0.2 + 0.6 * h) / N - 0.5) * 1.9 + Math.sin(t * 1.3 + i * 2.1) * 0.03,
                l = 205 * e * (0.45 + 0.6 * h2) * (0.95 + 0.05 * Math.sin(t * 19 + i * 3)),
                v = 0.012 + 0.05 * h * h;
              if (pass) fan(a, v, l * 0.94, '#ff0000', 2 + 3 * h);
              else fan(a, v * 2.1 + 0.02, l, '#0000ff', 3 + 4 * h);
            }
          for (let i = 0; i < 4; i++) fan(-Math.PI / 2 + (Brush.H(i, 7) - 0.5) * 1.7, 0.006, 190 * e * (0.6 + 0.4 * Brush.H(i, 8)), '#00ff00', 0.6);
        },
        x, y, z: -6, r: 190, y0: -4, y1: 200, S: 1.6, fps: 24, lit: 1,
      },
      o
    );
  }
  /* the chest itself, alive: f(t) says what its lid, chains and skull are doing */
  const chest = (c, k, f, o) =>
    Object.assign({ flip: P.x > c.x ? 1 : 0, fig: (g, t) => chestFigure(g, Object.assign({ tier: c.tier === 3 ? 0 : c.tier, elite: c.elite }, f(t))), x: c.x, y: -c.y, z: 10, r: 27 * k, y0: -3, y1: 34 * k, S: 9, fps: 30 }, o);
  const snap = (t, at) => (t < at ? -1 : t - at);
  const chainSnd = [
    () => AU.chain(),
    () => {
      AU.clang();
      AU.chain();
    },
  ];

  /* one shot: down to the lock, the chain goes, the lid goes */
  function reliquary(c, st) {
    const { x, F, arena, hero, game, from, ramp } = st,
      s = P.x <= x ? 1 : -1;
    return [
      arena({
        at: x, dur: 1.75, ease: 'io', cam: [game(), from(x - s * 30, F + 16, 78, x - s * 3, F + 15, 0, 33, s * 0.02), from(x - s * 20, F + 9, 82, x - s * 2, F + 19, 0, 35, -s * 0.03)],
        key: { p: [x - s * 50, F + 80, 80], t: [x, F + 8, 0], i: 1.25, r: 170, f: 80 }, fogAt: [x, F + 14, 0, 20, 210, 0, 1],
        cast: [shafts(x, F + 11, 1.02), hero({ x: x - s * 30, z: -6, flip: s < 0 ? 1 : 0 }), chest(c, 1.1, t => ({ lid: ramp(t, 1.0, 1.22, 0, 1), chains: [snap(t, 0.5), snap(t, 0.72)] }))],
        parts: [{ k: 'sparks', b0: [x - 24, F + 6, -4], b1: [x + 24, F + 60, 30] }, { k: 'dust', b0: [x - 70, F, -20], b1: [x + 70, F + 40, 50] }],
        hits: [[0.5, chainSnd[0]], [0.72, chainSnd[1]], [1.0, 'boom', 0.5], [1.02, 'chest']],
        beats: [[0.5, S => (S.jolt = 0.7)], [0.72, S => (S.jolt = 0.8)], [1.0, S => ((S.jolt = 1.4), (S.flash = 0.5))]],
      }),
    ];
  }
  /* three: you before it, the chains, and what it does to the room */
  function hoard(c, st) {
    const { x, F, arena, hero, game, from, ramp } = st,
      s = P.x <= x ? 1 : -1,
      Y = F + 1;
    return [
      arena({
        at: x, dur: 1.35, cam: [game(), from(x - s * 96, F + 34, 128, x - s * 8, F + 26, 0, 36, s * 0.02), from(x - s * 78, F + 22, 98, x - s * 2, F + 22, 0, 36)],
        key: { p: [x + s * 80, F + 120, -50], t: [x, F + 10, 0], i: 1.5, r: 260, f: 100 }, fogAt: [x, F + 20, 0, 30, 460, 0, 1],
        cast: [hero({ x: x - s * 46, z: 30, flip: s < 0 ? 1 : 0 }), chest(c, 1.7, () => ({ lid: 0, chains: [-1, -1] }), { S: 7 })],
        parts: [{ k: 'embers', b0: [x - 140, F, -60], b1: [x + 140, F + 110, 80] }], hits: [[0.25, 'growl'], [0.85, 'chain']], beats: [[0.85, S => (S.jolt = 0.5)]],
      }),
      arena({
        at: x, dur: 1.05, tr: 'cut', ease: 'lin', cam: [from(x + s * 26, F + 13, 58, x, F + 16, 0, 30, -s * 0.05), from(x + s * 18, F + 14, 48, x, F + 17, 0, 30, -s * 0.02)], hand: 1.1,
        key: { p: [x - s * 40, F + 50, 70], t: [x, F + 14, 0], i: 1.5, r: 200, f: 90 }, fogAt: [x, F + 14, 0, 20, 300, 0, 1],
        cast: [chest(c, 1.7, t => ({ lid: ramp(t, 0.75, 1.05, 0, 0.12) * (0.6 + 0.4 * Math.sin(t * 60)), chains: [snap(t, 0.3), snap(t, 0.68)] }), { S: 11 })],
        parts: [{ k: 'sparks', b0: [x - 30, F + 6, 0], b1: [x + 30, F + 50, 30] }],
        hits: [[0.3, chainSnd[0]], [0.68, chainSnd[1]], [0.78, 'growl']], beats: [[0.3, S => ((S.jolt = 1), (S.flash = 0.35))], [0.68, S => ((S.jolt = 1.2), (S.flash = 0.45))]],
      }),
      arena({
        at: x, dur: 1.3, tr: 'cut', ease: 'out', cam: [from(x - s * 30, F + 5, 84, x + s * 4, F + 26, 0, 40, s * 0.05), from(x - s * 24, F + 4, 104, x + s * 2, F + 38, 0, 40, -s * 0.02)],
        key: { p: [x, F + 26, 20], t: [x - s * 40, F + 40, 60], i: 1.5, r: 120, f: 170 }, amb: [0.1, 0.02, 0.03], fogAt: [x, F + 30, 0, 24, 330, 0, 1],
        cast: [shafts(x, F + 17, 0.1, { S: 2, z: -14 }), chest(c, 1.7, t => ({ lid: ramp(t, 0.06, 0.3, 0.1, 1), fall: ramp(t, 0.1, 0.5, 0.01, 7), chains: null }), { S: 8 }), hero({ x: x - s * 52, z: 26, flip: s < 0 ? 1 : 0, ll: -0.5 })],
        parts: [{ k: 'sparks', b0: [x - 60, F + 4, -20], b1: [x + 60, F + 130, 40], n: 160 }, { k: 'souls', b0: [x - 50, F + 10, -30], b1: [x + 50, F + 150, 30] }],
        hits: [[0.05, 'boom', 0.8], [0.08, 'chest'], [0.12, 'roar']], beats: [[0.06, S => ((S.jolt = 2), (S.flash = 0.8))]], jolt: 0.6,
      }),
    ];
  }
  /* play it, then done(). false if there is nothing to show */
  function hoardScene(tier, done) {
    if (RM || tier === 0) return false;
    const c = (chests || []).filter(q => q.tier === tier).reduce((a, q) => (!a || Math.abs(q.x - P.x) < Math.abs(a.x - P.x) ? q : a), null) || { tier, x: P.x + P.face * 26, y: P.y },
      st = onSet(c.x, c.y),
      shots = (tier === 2 ? hoard : reliquary)(c, st).map(s => ({ id: 'hoard', shot: s, lead: 0 }));
    return playScene('hoard', done, { shots, keepMood: true, from: 'game', to: 'black', at: [clamp((c.x - camR.x) / W, 0.1, 0.9), clamp(1 - (c.y - 12 - camR.y) / H, 0.1, 0.9)] });
  }
  return { hoardScene };
})();
