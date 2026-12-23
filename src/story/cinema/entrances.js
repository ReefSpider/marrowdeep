'use strict';
/* ===== entrances: the first time you meet a boss =====
   The game's own picture turns to ink where it stands, the camera leaves the side view and walks into the arena, the boss
   does what it does, its name lands, and the colour comes back with the fight. The place is the level itself, the boss and
   you are the game's own figures drawn again for this camera (stage.js, figActor), and the close-ups are the story panels'.
     entrance(e)   the shots for this boss, for playScene(…, { shots, from: 'game' })
     onSet(x, y)   the makings of a shot in the level itself, about a thing standing at x, y (story/cinema/hoard.js uses it too)
   A shot here is the same thing as in shots.js. Times are short on purpose: about five seconds from first to last. */
const ENTER = {};
const { entrance, onSet } = (() => {
  /* he and you, as you both are now */
  function boss(e, pose, o) {
    const E = Object.create(e);
    Object.assign(E, { _as: null, _fig: null, _wait: null, flash: 0, dead: false });
    return Object.assign(
      {
        fig(g, t, a) {
          Object.assign(E, { state: 'idle', pat: null, vx: 0, rear: 0, alpha: 1, phase: 1, x: a.x, y: -a.y, anim: 1.3 + t }, pose ? pose(t, a) : null);
          BDRAW[E.kind](g, E);
        },
        x: e.x, y: -e.y, z: 10, flip: 1, r: 46 + e.h * 0.5, y1: 34 + e.h * 1.25, S: 4,
      },
      o
    );
  }
  function hero(o) {
    return Object.assign({ fig: g => drawHero(g), x: P.x, y: -P.y, z: 10, flip: P.face < 0 ? 1 : 0, r: 46, y1: 62, S: 5 }, o);
  }
  /* somebody of a kind, for company */
  function foe(t, o) {
    const e = mkEnemy({ t, x: 0, y: 0 });
    Object.assign(e, { x: o.x, y: -o.y, face: 1, seed: o.seed || 0, champ: false });
    return Object.assign(
      {
        fig(g, q) {
          Object.assign(e, { state: 'idle', anim: q + e.seed, walk: 0, vx: 0 }, o.pose ? o.pose(q) : null);
          EDRAW[t](g, e);
        },
        r: 40, y1: 60, S: 4,
      },
      o
    );
  }
  /* a pose that holds, then goes: at(t) of a pattern called name */
  const does = (name, f, o) => t => Object.assign({ pat: { name, t: f(t), i: 0, xs: [], cols: [], dir: -1, tx: P.x, hit: 0 } }, o);
  const ramp = (t, a, b, v0, v1) => v0 + (v1 - v0) * easeK(t, a, b);

  /* a camera: where it stands, what it looks at, lens, roll */
  const from = (x, y, z, lx, ly, lz, lens = 32, roll = 0) => [x, y, z, lx, ly, lz, lens, roll, 0];

  function onSet(x, y) {
    const K = LOOK3[Looks.name] || LOOK3.kesh,
      F = -y,
      g = K.ground || {},
      c = (g.capCol || g.col || ['#6a625c'])[0],
      soft = { earth: 'soil', sand: 'rock', snow: 'snow', cobble: 'cobble', marble: 'flat' };
    const lamps = (L.torches || [])
      .map(t => [t.x * T + 8, -(t.y * T + 8), 26, 130, 0.9, 0.3])
      .filter(q => Math.abs(q[0] - x) < 330)
      .slice(0, 5);
    const st = {
      x, F, hx: P.x, hero, foe, does, ramp, from, game: () => Render.gameCam(),
      /* everything a shot in the arena has unless it says otherwise. at: who it is about, for light and distance */
      arena: ({ at = x, ...o }) =>
        Object.assign(
          {
            set: 'level', setO: { x, floor: F, c, m: soft[g.cap] || 'ashlar' }, dur: 2, hand: 0.4, ease: 'io', tr: 'cut',
            key: { p: [at - 110, F + 150, 130], t: [at, F + 20, 0], i: 1.45, r: 330, f: 100 }, amb: [0.16, 0.06, 0.07], gain: 1.7,
            fogAt: [at, F + 30, 0, 30, 620, 0, 1], line: [1, 1, 900, 1], sky: RED_SKY, lamps,
          },
          o
        ),
      /* the last shot: from low on one side of him, his name on the other */
      low: ({ at = x, side = 1, d = 100, y0 = 7, up = 38, lens = 36, off = 18, round = 0.62, dur = 2.8, ...o }) =>
        st.arena({
          at, dur, tr: 'cut', jolt: 0.8, ease: 'out',
          cam: [from(at - side * d * round, F + y0, d, at - side * (off + 3), F + up, 0, lens + 2, side * 0.05), from(at - side * d * round * 0.8, F + y0 + 2, d * 0.88, at - side * off, F + up + 2, 0, lens, side * 0.015)],
          ...o,
        }),
    };
    return st;
  }
  function entrance(e) {
    const d = ENTER[e.kind];
    if (!d) return null;
    let list = d(Object.assign(onSet(e.x, e.y), { e, h: e.h, boss: (p, o) => boss(e, p, o) }));
    if (RM) list = list.slice(-1).map(s => ({ ...s, cam: s.cam.slice(-1), hand: 0 })); /* less motion: just who he is */
    return list.map(s => ({ id: 'in', shot: s, nm: s.name ? { name: e.name, jp: e.jp, sub: BOSSES[e.kind].sub, side: s.name.side, at: s.name.at, big: s.name.big } : null, kanji: s.kanji, lead: 0 }));
  }
  return { entrance, onSet };
})();

/* ---------- Act I ---------- */
/* Odo comes out of the dusk on a dead horse, behind his hounds */
ENTER.odo = ({ x, F, arena, low, boss, foe, hero, game, from, ramp }) => {
  const at = 452,
    dogs = [0, 1, 2].map(i => foe('hound', { x: x + 150 + i * 44, y: F, z: 34 - i * 14, flip: 1, seed: i * 1.7, pose: t => ({ state: 'chase', vx: -90, walk: t * 14 + i }), act: (a, t) => (a.x = x + 130 + i * 40 - t * 165) }));
  return [
    arena({
      dur: 2.1, cam: [game(), from(x - 176, F + 26, 250, x - 30, F + 30, 0, 34), from(x - 104, F + 9, 168, x - 40, F + 22, 0, 36, -0.03)],
      cast: [hero(), ...dogs, boss(t => ({ vx: -100, anim: t * 1.2 }), { act: (a, t) => (a.x = x + 300 - ramp(t, 0.5, 2.1, 0, 250)) })], parts: [{ k: 'embers', b0: [x - 240, F, -60], b1: [x + 160, F + 150, 120] }],
      hits: [[0.05, () => spHorn(1.1)], [1.1, 'bossScream', 'minor']],
    }),
    low({
      at, d: 122, up: 44, off: 30, cast: [boss(t => ({ vx: t < 0.7 ? -100 : 0, anim: 1.3 + t * 1.2, rear: t > 0.6 && t < 2.3 ? 1 : 0 }), { act: (a, t) => (a.x = ramp(t, 0, 0.75, at + 170, at)) })],
      parts: [{ k: 'embers', b0: [at - 160, F, -60], b1: [at + 160, F + 130, 90] }, { k: 'dust', b0: [at - 80, F, 0], b1: [at + 120, F + 30, 60], n: 120 }],
      kanji: ['猟', 0.23, 0.33, 108, 0.7], name: { side: 'l', at: 0.75 }, hits: [[0.68, 'slam'], [0.75, 'bossScream', 'odo']], beats: [[0.68, S => (S.jolt = 1.3)]],
    }),
  ];
};
/* three shapes stand up out of the water */
ENTER.sisters = ({ x, F, arena, low, boss, hero, game, from, ramp }) => {
  const at = 500,
    one = (i, cx, z, d) => ({ ...boss(t => ({ cur: i, anim: t * 1.4 + i }), { x: cx, z, r: 48, y0: 0, y1: 70 }), act: (a, t) => (a.y = ramp(t, d, d + 0.9, F - 62, F)) }),
    sky = { stars: 0.6, moon: [0.24, 0.3, 0.07, 0], cloud: [0.44, 0, 0.01, 1] };
  return [
    arena({
      dur: 2.5, cam: [game(), from(x - 130, F + 24, 250, x - 16, F + 24, 0, 34), from(x - 40, F + 8, 164, x - 8, F + 26, 0, 34, 0.02)], sky,
      cast: [hero(), one(1, x - 36, -8, 1.0), one(2, x + 30, 0, 1.35), one(0, x, 22, 0.7)], parts: [{ k: 'dust', b0: [x - 180, F, -40], b1: [x + 120, F + 60, 110], n: 130 }], hits: [[0.7, 'bossScream', 'sisters']], snd0: 'rain',
    }),
    low({
      at, side: -1, d: 128, up: 33, off: 25, lens: 39, round: 0.4, sky, key: { p: [at - 30, F + 8, 100], t: [at, F + 40, 0], i: 1.5, r: 300, f: 100 },
      cast: [boss(t => ({ cur: 1, anim: t * 1.4 }), { x: at - 45, z: -14, r: 48, y1: 70 }), boss(t => ({ cur: 2, anim: t * 1.4 + 2 }), { x: at + 29, z: -10, r: 48, y1: 70 }), boss(t => ({ cur: 0, anim: t, pat: { name: 'gift', t: Math.min(0.5, t), i: 0, xs: [] } }), { x: at + 3, z: 16, r: 48, y1: 70 })],
      kanji: ['沼', 0.77, 0.33, 108, 0.5], name: { side: 'r', at: 0.5 }, hits: [[0.5, 'slam'], [0.55, 'bossScream', 'sisters']], beats: [[0.5, S => (S.jolt = 1)]],
    }),
  ];
};
/* one lantern in the dark, and everything it throws a shadow of */
ENTER.preacher = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 452,
    dark = { amb: [0.05, 0.02, 0.03], lamps: [], sky: { top: 0, low: 0.5, stars: 0.4 } },
    lit = (S, t) => (Cine.u().uKey.value.x = ramp(t, 0.5, 1.6, 0.05, 1.6) * (t < 0.7 && Math.sin(t * 60) < 0 ? 0.2 : 1));
  return [
    arena({
      ...dark, dur: 2.4, cam: [game(), from(x - 140, F + 40, 240, x - 16, F + 36, 0, 34), from(x - 92, F + 20, 148, x - 16, F + 34, 0, 34, 0.02)], fogAt: [x, F + 30, 0, 20, 320, 0, 1], key: { p: [x - 24, F + 58, 38], t: [x - 160, F + 20, -60], i: 0.1, r: 230, f: 130, fl: 0.2 }, live: lit,
      cast: [hero(), boss(does('sermon', t => Math.min(1.2, t * 0.7)))], parts: [{ k: 'ash', b0: [x - 200, F, -60], b1: [x + 100, F + 130, 120], n: 90 }], hits: [[0.5, 'bell'], [1.5, 'bossScream', 'preacher']],
    }),
    low({
      ...dark, at, d: 96, up: 40, off: 20, fogAt: [at, F + 30, 0, 14, 260, 0, 1], key: { p: [at - 24, F + 62, 50], t: [at + 30, F + 30, -70], i: 1.5, r: 190, f: 130, fl: 0.2 }, cast: [boss(does('sermon', t => 1 + t * 0.2), { x: at })], parts: [{ k: 'embers', b0: [at - 120, F, -20], b1: [at + 90, F + 120, 70], n: 90 }],
      kanji: ['灯', 0.23, 0.33, 108, 0.45], name: { side: 'l', at: 0.45 }, hits: [[0.45, 'slam'], [0.5, 'bell']], beats: [[0.45, S => (S.jolt = 1)]],
    }),
  ];
};
/* your own captain, and what is left behind the helm */
ENTER.merrow = ({ x, F, arena, low, boss, foe, hero, game, from, ramp, does }) => {
  const at = 560,
    sky = { top: 0, low: 0.6, stars: 0 },
    snow = c => [{ k: 'snow', b0: [c - 240, F, -80], b1: [c + 200, F + 180, 150], n: 420 }],
    men = c => [0, 1, 2, 3].map(i => foe('pikeman', { x: c + 44 + (i >> 1) * 34, y: F, z: (i % 2 ? 1 : -1) * 30 - 10, flip: 1, seed: i * 1.3, r: 44, y1: 70 }));
  return [
    arena({ dur: 1.9, cam: [game(), from(x - 176, F + 34, 250, x - 16, F + 34, 0, 34), from(x - 110, F + 20, 160, x - 12, F + 30, 0, 33)], sky, cast: [hero(), boss(null), ...men(x)], parts: snow(x), snd0: 'storm', hits: [[0.1, 'wind'], [0.9, 'toll']] }),
    { dur: 1.05, tr: 'cut', jolt: 0.6, hand: 0.6, cam: [from(0, 2, 84, 0, 5, 0, 30, 0.03), from(0, 4, 66, 0, 7, 0, 28, 0.01)], ease: 'out', cast: PAN([60, 0, 0], ['merrow-eyes', 0, { br: 0 }]), sky: { stars: 0 }, parts: [{ k: 'snow', b0: [-70, -50, 4], b1: [70, 60, 50], n: 160 }], hits: [[0, 'slam']], snd0: 'storm' },
    low({ at, d: 100, y0: 20, up: 34, off: 20, sky, snd0: 'storm', cast: [boss(does('duel', t => (t < 0.5 ? 0.3 : t < 0.66 ? 0.58 : 0.7)), { x: at }), ...men(at)], parts: snow(at), kanji: ['虚', 0.23, 0.33, 108, 0.5], name: { side: 'l', at: 0.5 }, hits: [[0.5, 'slam'], [0.55, 'bossScream', 'merrow']], beats: [[0.5, S => ((S.jolt = 1.1), (S.flash = 0.5))]] }),
  ];
};
/* the shield first. It is as tall as he is */
ENTER.piet = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 610,
    sky = { stars: 0.6, moon: [-0.35, 0.36, 0.06, 0.4], cloud: [0.46, 0, 0.01, 1] },
    snow = c => [{ k: 'snow', b0: [c - 240, F, -80], b1: [c + 180, F + 180, 150], n: 340 }];
  return [
    arena({ dur: 2.1, cam: [game(), from(x - 156, F + 30, 230, x - 14, F + 26, 0, 34), from(x - 92, F + 9, 126, x - 20, F + 22, 0, 35, 0.02)], sky, cast: [hero(), boss(does('guard', () => 0.5), { act: (a, t) => (a.y = F + Math.max(0, 26 * (1 - Math.pow(t / 1.25, 2)))) })], parts: snow(x), beats: [[1.25, S => (S.jolt = 1.6)]], hits: [[0.1, 'wind'], [1.25, 'slam'], [1.3, 'clang']] }),
    low({
      at, d: 98, y0: 5, up: 32, off: 20, sky, parts: snow(at), kanji: ['盾', 0.23, 0.33, 108, 0.6], name: { side: 'l', at: 0.6 }, hits: [[0.6, 'slam'], [0.65, 'bossScream', 'piet']], beats: [[0.6, S => (S.jolt = 1.1)]],
      cast: [boss(t => ({ pat: { name: t < 0.4 ? 'guard' : 'duel', t: t < 0.4 ? 0.5 : 0.36, i: 0, xs: [] } }), { x: at })],
    }),
  ];
};
/* he has your range already */
ENTER.brann = ({ x, F, hx, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 640,
    /* it starts as a spark over the lines and ends on top of you */
    shell = { fig: (g, t) => { Fig.begin(g); Fig.ball([0, 0, 0], 5, Fig.mat('#4a4540', 'metal'), { n: 9, m: 5 }); Arms.fire(0, 2, 3.4, t * 1.3); Fig.end(g); }, x: hx + 460, y: F + 40, z: -160, r: 22, y0: -12, y1: 26, S: 6, sh: 0, act: (a, t) => { const q = clamp((t - 0.3) / 1.3, 0, 1); a.x = lerp(hx + 440, hx + 6, q); a.y = F + 40 + Math.sin(q * Math.PI * 0.96) * 120 - q * 14; a.z = lerp(-200, 118, q * q); } };
  return [
    arena({ at: hx + 40, dur: 1.6, ease: 'out', cam: [game(), from(hx - 34, F + 15, 158, hx + 44, F + 58, 0, 42, 0.05)], cast: [hero(), shell], parts: [{ k: 'embers', b0: [hx - 160, F, -60], b1: [hx + 260, F + 200, 110], n: 150 }], hits: [[0.1, 'boom', 0.5], [0.35, 'wind']], snd0: 'fire' }),
    low({
      at, d: 112, up: 40, off: 24, dur: 3, jolt: 2.4, flash: 1, key: { p: [at - 130, F + 40, 120], t: [at, F + 30, 0], i: 1.6, r: 340, f: 100, fl: 0.35 },
      cast: [boss(does('slam', t => (t < 0.55 ? 0.6 : 0.84)), { x: at })], parts: [{ k: 'sparks', b0: [at - 170, F, -20], b1: [at + 100, F + 150, 80], n: 160 }, { k: 'embers', b0: [at - 170, F, -40], b1: [at + 120, F + 160, 90], n: 180 }], kanji: ['砲', 0.23, 0.33, 108, 0.58], name: { side: 'l', at: 0.58 }, snd0: 'fire', hits: [[0, 'boom', 1.2], [0.55, 'slam'], [0.6, 'bossScream', 'brann']], beats: [[0.55, S => (S.jolt = 1.6)]],
    }),
  ];
};

/* ---------- Act II ---------- */
/* what was a wall gets up */
ENTER.tithe = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 452,
    dark = { sky: { stars: 0 }, amb: [0.1, 0.04, 0.04] };
  return [
    arena({ ...dark, dur: 2.3, cam: [game(), from(x - 210, F + 30, 290, x - 30, F + 48, 0, 36), from(x - 116, F + 12, 196, x - 20, F + 52, 0, 38, 0.03)], cast: [hero(), boss(does('pull', t => Math.min(1.5, t * 0.8)), { act: (a, t) => (a.y = F - ramp(t, 0.3, 1.5, 46, 0)) })], parts: [{ k: 'dust', b0: [x - 200, F, -40], b1: [x + 100, F + 160, 140], n: 160 }], hits: [[0.4, 'boom', 0.6], [1.0, 'boom', 0.8], [1.5, 'boom', 1]], beats: [[0.4, S => (S.jolt = 0.6)], [1.0, S => (S.jolt = 0.8)], [1.5, S => (S.jolt = 1)]] }),
    { dur: 1, tr: 'cut', jolt: 0.6, cam: [from(-3, 2, 92, 0, 2, 0, 30, -0.05), from(2, 2, 72, 0, 2, 0, 28, 0.02)], ease: 'out', cast: [{ c: 'gold-mask', x: 0, y: -26, z: 0, h: 56, br: 0, act: (a, t) => (a.rz = -0.12 + t * 0.1) }], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-60, -40, 10], b1: [60, 50, 40] }], hits: [[0, 'clang']] },
    low({ ...dark, at, d: 158, up: 60, off: 36, lens: 40, cast: [boss(does('slam', t => (t < 0.55 ? 0.55 : 0.86)), { x: at })], parts: [{ k: 'dust', b0: [at - 160, F, -30], b1: [at + 100, F + 150, 100], n: 200 }], kanji: ['税', 0.22, 0.33, 108, 0.58], name: { side: 'l', at: 0.58 }, hits: [[0.55, 'slam'], [0.6, 'bossScream', 'tithe']], beats: [[0.55, S => (S.jolt = 1.8)]] }),
  ];
};
/* the wheel comes down out of the vault, singing */
ENTER.choir = ({ e, x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const y = -e.y,
    at = 474,
    dark = { sky: { stars: 0 }, amb: [0.1, 0.04, 0.05] };
  return [
    arena({ ...dark, dur: 2.3, cam: [game(), from(x - 130, F + 26, 250, x - 16, y + 70, 0, 38), from(x - 76, F + 10, 190, x - 14, y + 34, 0, 40, 0.05)], cast: [hero(), boss(null, { y0: -50, y1: 90, act: (a, t) => { a.y = y + ramp(t, 0.2, 1.8, 150, 0) + Math.sin(t * 2) * 2; a.rz = Math.sin(t * 1.7) * 0.05 * (2.4 - t); } })], parts: [{ k: 'dust', b0: [x - 200, F, -40], b1: [x + 120, F + 200, 120], n: 120 }], hits: [[0.2, 'bell'], [1.7, 'clang']], beats: [[1.75, S => (S.jolt = 0.8)]] }),
    { dur: 1, tr: 'cut', jolt: 0.8, hand: 0.9, cam: [from(-4, 4, 88, 0, 6, 0, 32, 0.06), from(3, 5, 66, 0, 8, 0, 30, -0.03)], ease: 'out', cast: PAN([56, 0, 0], ['choir-mouths', 0, { br: 0, act: (a, t) => { a.sx = 1 + Math.sin(t * 31) * 0.012; a.sy = 1 + Math.sin(t * 37) * 0.018; } }]), sky: { stars: 0 }, parts: [{ k: 'embers', b0: [-70, -40, 6], b1: [70, 50, 40], n: 50 }], hits: [[0, 'bossScream', 'choir']] },
    low({ ...dark, at, side: -1, d: 148, up: y - F + 22, off: 32, lens: 40, cast: [boss(does('ring', t => 0.4 + t * 0.4), { x: at, y0: -50, y1: 90, act: (a, t) => (a.y = y + Math.sin(t * 2) * 2) })], parts: [{ k: 'embers', b0: [at - 100, F, -20], b1: [at + 120, F + 150, 80], n: 70 }], kanji: ['歯', 0.77, 0.33, 108, 0.45], name: { side: 'r', at: 0.45 }, hits: [[0.45, 'slam'], [0.5, 'toll']], beats: [[0.45, S => (S.jolt = 1.1)]] }),
  ];
};
/* your oldest friend lowers his lance */
ENTER.rook = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 590;
  return [
    arena({ dur: 2, cam: [game(), from(x - 176, F + 34, 250, x - 6, F + 38, 0, 34), from(x - 104, F + 20, 172, x - 10, F + 36, 0, 34, 0.02)], cast: [hero(), boss(t => ({ vx: t < 1.5 ? -34 : 0, anim: 1.3 + t }), { act: (a, t) => (a.x = x + ramp(t, 0, 1.6, 74, 0)) })], parts: [{ k: 'petals', b0: [x - 280, F, -60], b1: [x + 160, F + 170, 130], n: 90 }, { k: 'embers', b0: [x - 200, F, -60], b1: [x + 200, F + 150, 120], n: 80 }], hits: [[0.1, () => spHorn(0.8)], [1.6, 'clang']] }),
    { dur: 1.15, tr: 'cut', jolt: 0.4, cam: [from(4, 0, 92, 0, 4, 0, 30, 0.02), from(0, 2, 70, -1, 7, 0, 28)], ease: 'out', cast: PAN([60, 0, 0], ['rook-face', 0, { br: 0.004 }]), sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-70, -50, 6], b1: [70, 60, 40], n: 70 }], hits: [[0, 'toll']] },
    low({ at, d: 124, up: 42, off: 30, lens: 38, jolt: 1, cast: [boss(t => ({ rear: t < 0.55 ? 1 : 0, pat: { name: 'charge', t: t < 0.55 ? 0.3 : 0.65, i: 0, xs: [], dir: -1 }, anim: 1.3 + t }), { x: at })], parts: [{ k: 'embers', b0: [at - 170, F, -40], b1: [at + 120, F + 150, 90], n: 120 }], kanji: ['鉄', 0.22, 0.33, 108, 0.6], name: { side: 'l', at: 0.6 }, hits: [[0.58, 'slam'], [0.62, 'bossScream', 'rook']], beats: [[0.58, S => (S.jolt = 1.3)]] }),
  ];
};
/* the torch, and then the man */
ENTER.gideon = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 660,
    walk = t => x + ramp(t, 0, 1.7, 60, 0);
  return [
    arena({ dur: 2, cam: [game(), from(x - 156, F + 36, 240, x - 16, F + 36, 0, 34), from(x - 96, F + 14, 146, x - 14, F + 32, 0, 34, -0.02)], amb: [0.07, 0.03, 0.04], key: { p: [x + 20, F + 64, 46], t: [x - 90, F + 10, -40], i: 1.5, r: 340, f: 120, fl: 0.24 }, cast: [hero(), boss(t => ({ vx: t < 1.6 ? -40 : 0, anim: 1.3 + t }), { act: (a, t) => (a.x = walk(t)) })], live: (S, t) => Cine.moveKey(walk(t) + 20, F + 62, 46), parts: [{ k: 'embers', b0: [x - 220, F, -60], b1: [x + 140, F + 150, 120], n: 130 }], hits: [[0.1, 'toll']], snd0: 'fire' }),
    low({ at, d: 92, up: 37, off: 19, dur: 2.9, key: { p: [at - 60, F + 34, 90], t: [at, F + 30, 0], i: 1.6, r: 300, f: 110, fl: 0.24 }, cast: [boss(does('flame', t => (t < 0.55 ? 0.35 : 0.56)), { x: at })], parts: [{ k: 'sparks', b0: [at - 120, F, -10], b1: [at + 70, F + 120, 60], n: 90 }, { k: 'embers', b0: [at - 140, F, -40], b1: [at + 100, F + 140, 80], n: 110 }], kanji: ['緋', 0.22, 0.33, 108, 0.58], name: { side: 'l', at: 0.58 }, hits: [[0.55, 'slam'], [0.6, 'bossScream', 'gideon']], beats: [[0.55, S => ((S.jolt = 1.2), (S.flash = -0.4))]], snd0: 'fire' }),
  ];
};

/* ---------- Act III and below ---------- */
/* a cradle, and the one who rocks it */
ENTER.mother = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 226,
    sky = { stars: 0.1, hor: -0.1, cloud: [0.8, 1, 0.012, 1] };
  return [
    arena({ at: x - 20, sky, dur: 2.5, cam: [game(), from(x - 170, F + 26, 270, x - 50, F + 30, 0, 36), from(x - 40, F + 9, 196, x - 46, F + 46, 0, 40, -0.04)], cast: [hero(), { c: 'cradle', x: x - 62, y: F, z: 52, h: 20, br: 0, act: (a, t) => (a.rz = Math.sin(t * 2.6) * 0.12) }, boss(t => ({ anim: t }), { act: (a, t) => (a.y = F - ramp(t, 0.5, 2.1, 74, 0)) })], parts: [{ k: 'souls', b0: [x - 180, F, -60], b1: [x + 80, F + 160, 100], n: 60 }], hits: [[0.3, 'wind'], [1.2, 'toll']] }),
    { dur: 1.1, tr: 'cut', jolt: 0.3, cam: [from(0, -2, 92, 0, 2, 0, 32, 0.03), from(0, 0, 66, 0, 5, 0, 30)], ease: 'out', cast: PAN([58, 0, 0], ['agathe', 0, { br: 0.004 }]), sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-70, -50, 6], b1: [70, 60, 40], n: 60 }], hits: [[0, 'toll']] },
    low({ at, sky, d: 156, up: 66, off: 36, lens: 43, round: 0.34, dur: 2.9, jolt: 1.4, gain: 2.1, fogAt: [at, F + 30, 0, 16, 330, 0, 1], key: { p: [at - 120, F + 120, 130], t: [at, F + 60, 0], i: 1.7, r: 330, f: 100 }, cast: [boss(does('rain', t => 0.3 + t * 0.3), { x: at, r: 96, y1: 160, S: 3.4 })], parts: [{ k: 'souls', b0: [at - 160, F, -40], b1: [at + 100, F + 170, 90], n: 70 }], kanji: ['母', 0.21, 0.33, 116, 0.5], name: { side: 'l', at: 0.5 }, hits: [[0.1, 'bossScream', 'mother'], [0.5, 'slam']], beats: [[0.5, S => (S.jolt = 1.6)]] }),
  ];
};
/* he hangs in the light of his own furnace */
ENTER.saint = ({ e, x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const y = -e.y,
    at = 312,
    fire = { sky: { stars: 0 }, snd0: 'fire' };
  return [
    arena({ ...fire, dur: 2.3, cam: [game(), from(x - 160, F + 30, 260, x - 30, y + 34, 0, 36), from(x - 84, F + 10, 180, x - 24, y + 30, 0, 38, 0.03)], key: { p: [x - 60, F + 30, 130], t: [x, y + 30, 0], i: 1.5, r: 330, f: 100, fl: 0.3 }, cast: [hero(), boss(null, { act: (a, t) => (a.y = y + ramp(t, 0.2, 2, -40, 0) + Math.sin(t * 2) * 1.6) })], parts: [{ k: 'sparks', b0: [x - 200, F, -60], b1: [x + 100, F + 180, 100], n: 120 }], hits: [[0.2, 'boom', 0.6], [1.2, 'toll']] }),
    { dur: 1.1, tr: 'cut', jolt: 0.4, cam: [from(4, -4, 94, 1, 2, 0, 30, -0.03), from(0, 0, 68, 1, 5, 0, 28, 0.01)], ease: 'out', cast: PAN([58, 15, 0], ['saint-face', 0, { br: 0.003, sw: 0.01 }]), sky: { stars: 0 }, parts: [{ k: 'embers', b0: [-70, -50, 0], b1: [70, 60, 40], n: 70 }, { k: 'blood', b0: [-10, -40, 8], b1: [20, 30, 12], n: 6 }], hits: [[0, 'bell']] },
    low({ ...fire, at, d: 172, up: y - F + 48, off: 38, lens: 40, key: { p: [at - 70, F + 40, 120], t: [at, y + 30, 0], i: 1.6, r: 320, f: 100, fl: 0.3 }, cast: [boss(does('beam', t => 0.3 + t * 0.4), { x: at, act: (a, t) => (a.y = y + Math.sin(t * 2) * 1.6) })], parts: [{ k: 'sparks', b0: [at - 150, F, -40], b1: [at + 100, F + 170, 80], n: 120 }], kanji: ['聖', 0.22, 0.33, 108, 0.5], name: { side: 'l', at: 0.5 }, hits: [[0.5, 'slam'], [0.55, 'bossScream', 'saint']], beats: [[0.5, S => ((S.jolt = 1.2), (S.flash = 0.6))]] }),
  ];
};
/* your brother */
ENTER.count = ({ x, F, arena, low, boss, hero, game, from, ramp, does }) => {
  const at = 318,
    sky = { stars: 0.2, hor: -0.1, cloud: [0.66, 1, 0.016, 1] },
    eye = { c: 'eye', x: at + 330, y: F + 520, z: -1500, h: 260, face: 0, br: 0, sh: 0, act: (a, t) => (a.sy = 0.2 + 0.8 * easeK(t, 0.1, 0.5)) };
  return [
    arena({ dur: 2.4, cam: [game(), from(x - 170, F + 40, 260, x - 20, F + 44, 0, 34), from(x - 96, F + 14, 160, x - 14, F + 34, 0, 34, 0.02)], sky, cast: [hero(), boss(t => ({ vx: t < 1.8 ? -30 : 0, anim: 1.3 + t }), { act: (a, t) => (a.x = x + ramp(t, 0, 1.9, 56, 0)) })], parts: [{ k: 'ash', b0: [x - 260, F, -60], b1: [x + 140, F + 160, 120], n: 150 }], hits: [[0.1, 'toll'], [1.2, 'toll']] }),
    { dur: 1.5, tr: 'cut', jolt: 0.4, cam: [from(0, 0, 100, 0, 2, 0, 30, 0.02), from(0, 2, 62, 0, 7, 0, 28)], ease: 'out', cast: PAN([58, 0, 0], ['count-face', 0, { br: 0.003 }]), sky: { stars: 0, cloud: [0.6, 1, 0.03, 0.9] }, parts: [{ k: 'embers', b0: [-70, -50, 0], b1: [70, 60, 40], n: 90 }], hits: [[0, 'toll']] },
    low({ at, d: 104, up: 38, off: 22, dur: 3.2, jolt: 1, sky, cast: [eye, boss(does('duel', t => (t < 0.6 ? 0.34 : 0.58)), { x: at })], parts: [{ k: 'embers', b0: [at - 160, F, -40], b1: [at + 110, F + 150, 90], n: 140 }], kanji: ['王', 0.22, 0.33, 116, 0.62], name: { side: 'l', at: 0.62, big: 1 }, hits: [[0.6, 'slam'], [0.65, 'bossScream', 'count']], beats: [[0.6, S => ((S.jolt = 1.5), (S.flash = -0.5))]] }),
  ];
};
