'use strict';
/* ===== shots: what the camera sees =====
   One entry per story panel (story/pages-*.js holds the words).
     set, setO   the place (sets.js) and its options
     cast        people and things cut from the panels (stage.js: actor)
     cam         [x, y, z, look x, look y, look z, lens, roll] points the camera runs through over `dur` seconds, or a function
     key         the one light that throws shadows: p (a place) or d (a direction), i strength, r reach, t where it points, f how wide
     lamps       [x, y, z, reach, strength, flicker] · amb [from above, from below, from the camera]
     sky         stars, moon [bearing, height, size, crescent], cloud [amount, red, drift, scale], top/low: 1 is a pale sky
     fog         [start, end, 0 to ink | 1 to bone, amount] · parts: weather
     tr          how it comes on: ink · wipe · iris · black · cut */
const SHOTS = {};
const PALE_SKY = { top: 1, low: 1, stars: 0 },
  RED_SKY = { stars: 0.3, hor: -0.1, cloud: [0.56, 1, 0.012, 1] },
  easeK = (t, a, b) => {
    const k = clamp((t - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
  };
/* a crow going over */
const CROW = (x, y, z, h, v) => ({ c: 'crow-fly', z, h, br: 0, sh: 0, face: 1, act: (a, t) => { a.x = x + t * v; a.y = y + Math.sin(t * 1.2 + x) * 3; a.sy = 0.72 + 0.38 * Math.sin(t * 8.5 + x); a.rz = Math.sin(t * 1.2 + x) * 0.05; } });
/* pieces of one panel at different depths */
const PAN = (pan, ...list) => list.map(([c, z, o]) => Object.assign({ c, z, pan }, o));

/* ---------- the prologue: Kesh, the court, the crime ---------- */
Object.assign(SHOTS, {
  'pr-01-kesh': {
    set: 'kesh', dur: 8.5, tr: 'black',
    cam: [[-150, 14, 84, 60, 40, -190, 44, 0.04], [-74, 14, 108, 12, 38, -60, 36], [4, 20, 112, 5, 36, 0, 30]],
    cast: [{ c: 'halden', x: -9, y: 7.6, h: 38, br: 0.006 }, { c: 'cassian', x: 19, y: 6.8, z: -6, h: 36.4, br: 0.006 }],
    key: { p: [-170, 96, 60], t: [0, 20, -10], i: 1.25, r: 760, f: 74, fl: 0.18 }, amb: [0.05, 0.02, 0.05], fog: [300, 3200, 0, 1], wind: 1.2, line: [1, 1, 1600, 1],
    lamps: [[186, 60, -60, 260, 0.9, 0.2], [-176, 60, -70, 240, 0.8, 0.2], [0, 0, -700, 700, 0.8, 0.1], [-600, 60, -900, 700, 0.9, 0.1], [600, 60, -900, 700, 0.9, 0.1]],
    sky: { stars: 0.4, hor: -0.1, cloud: [0.5, 1, 0.012, 1.1] },
    parts: [{ k: 'embers', b0: [-220, -10, -160], b1: [220, 150, 90] }, { k: 'ash', b0: [-160, 0, -60], b1: [160, 120, 90], n: 90 }],
  },
  'pr-02-backs': {
    set: 'kesh', dur: 5.5, tr: 'wipe', jolt: 0.6,
    cam: [[-52, 14, 96, 2, 26, 0, 32, -0.05], [0, 20, 100, 2, 27, 0, 30], [46, 26, 90, 0, 26, 0, 30, 0.05]],
    cast: [
      { c: 'cassian-fight', x: 17, y: 7, z: -4, h: 36, act: (a, t) => { a.x = 17 + Math.sin(t * 2.6 + 1) * 0.6; a.rz = Math.sin(t * 2.6) * 0.02; } },
      { c: 'halden-fight', x: -13, y: 6.6, z: 4, h: 39, act: (a, t) => { a.x = -13 + Math.sin(t * 2.3) * 0.7; a.rz = Math.sin(t * 2.3 + 1) * 0.025; } },
      { c: 'shields-l', x: -52, y: -2, z: 40, h: 40, act: (a, t) => { a.x = -58 + 9 * easeK(t, 0, 2.4) + Math.sin(t * 3) * 1.4; } },
      { c: 'shields-r', x: 54, y: -2, z: 38, h: 40, act: (a, t) => { a.x = 60 - 9 * easeK(t, 0.4, 2.8) + Math.sin(t * 2.7 + 2) * 1.4; } },
    ],
    key: { p: [-150, 110, 70], t: [0, 20, 0], i: 1.2, r: 760, f: 74, fl: 0.2 }, amb: [0.05, 0.02, 0.05], fog: [300, 3200, 0, 1], wind: 1.4, line: [1, 1, 1600, 1],
    lamps: [[186, 60, -60, 260, 0.9, 0.2], [-176, 60, -70, 240, 0.8, 0.2], [0, 0, -700, 700, 0.8, 0.1]], sky: { stars: 0.4, hor: -0.1, cloud: [0.5, 1, 0.012, 1.1] },
    parts: [{ k: 'embers', b0: [-160, -10, -60], b1: [160, 120, 80], n: 160 }],
  },
  'op-4-eyes': {
    dur: 6, cam: [[-5, 4, 128, 0, 3, 0, 30, -0.03], [2, 2, 74, 0, 2, 0, 28, 0.01]], cast: PAN([55.4, 0, 3], ['hood', 0, { sw: 0.006 }]),
    parts: [{ k: 'embers', b0: [-70, -50, -30], b1: [70, 60, 50], n: 70 }, { k: 'ash', b0: [-70, -50, 0], b1: [70, 60, 50], n: 50 }],
  },
  'pr-03-order': {
    set: 'ruins', dur: 7, tr: 'black', cam: [[-30, 42, 150, 0, 36, 0, 30], [12, 36, 134, 4, 35, 0, 28.5]],
    cast: PAN([61, 6, 35], ['halden-back', -22, { x: 4 }], ['cassian-letter', 0, { br: 0.005 }], ['rider-order', 14, { act: (a, t) => (a.rz = Math.sin(t * 1.3) * 0.008) }]),
    key: { d: [-0.7, 0.8, 0.5], t: [0, 20, -30], s: 230, i: 1.05 }, amb: [0.12, 0.05, 0.03], fog: [180, 900, 0, 1], sky: { stars: 0.5 }, parts: [{ k: 'ash', b0: [-140, 0, -90], b1: [140, 110, 90] }],
  },
  'pr-04-granary': {
    set: 'granary', dur: 7.5, cam: [[50, 110, 320, 0, 84, -120, 40, 0.03], [-20, 40, 240, 0, 74, -80, 38], [-14, 9, 150, 0, 44, 0, 36]],
    cast: [{ c: 'cassian-granary', x: -4, y: 0, z: 30, h: 42, br: 0.005 }], key: { p: [10, 110, -90], t: [0, 0, 40], i: 1.35, r: 620, f: 96, fl: 0.22 }, amb: [0.05, 0.02, 0.02], fog: [300, 1400, 0, 1], wind: 1.4,
    lamps: [[-150, 40, -60, 220, 1, 0.25], [150, 40, -50, 240, 1, 0.25]], sky: { stars: 0.3, cloud: [0.5, 1, 0.03, 0.9] }, parts: [{ k: 'embers', b0: [-260, 0, -160], b1: [260, 220, 90], n: 260 }, { k: 'sparks', b0: [-220, 10, -150], b1: [240, 200, 0] }],
  },
  'pr-05-triumph': {
    set: 'triumph', dur: 6.5, tr: 'wipe', cam: [[-44, 18, 166, 0, 38, 0, 34], [14, 24, 148, 4, 38, 0, 33]],
    cast: [
      { c: 'cassian-horse', x: -50, y: 0, z: -46, h: 52, lit: 0.5, bob: [4.2, 0.8] }, { c: 'halden-horse', x: 6, y: -6, z: 26, h: 62, bob: [4.6, 1.2], act: (a, t) => (a.rz = Math.sin(t * 4.6) * 0.012) },
      { c: 'mourn-l', x: -92, y: 0, z: 6, h: 32 }, { c: 'mourn-r', x: 94, y: 0, z: -4, h: 32 },
      { c: 'crowd-l', x: -62, y: -4, z: 78, h: 42, act: (a, t) => (a.y = -4 + Math.abs(Math.sin(t * 5)) * 1.6) }, { c: 'crowd-r', x: 66, y: -4, z: 74, h: 36, act: (a, t) => (a.y = -4 + Math.abs(Math.sin(t * 5.6 + 1)) * 1.6) },
    ],
    key: { d: [0.5, 0.85, 0.55], t: [0, 20, 0], s: 240, i: 1.1 }, amb: [0.16, 0.08, 0.05], fog: [260, 900, 1, 1], sky: PALE_SKY, wind: 0.9, parts: [{ k: 'petals', b0: [-150, 0, -90], b1: [150, 150, 110] }], glow: 0.4,
  },
  'pr-06-heir': {
    set: 'throne', dur: 9, cam: [[-70, 9, 172, 6, 40, -60, 40], [-30, 28, 118, 8, 46, -70, 36], [44, 38, 70, 74, 40, -60, 34]],
    cast: [
      { c: 'king-throne', x: -14, y: 30, z: -92, h: 66, br: 0.002, face: 0.4 }, { c: 'halden-heir', x: 36, y: 24, z: -70, h: 47, br: 0.006 }, { c: 'cassian-far', x: 104, y: 0, z: -48, h: 41, act: (a, t) => (a.lit = 0.35 + 0.65 * easeK(t, 4, 7)) },
      { c: 'kneel-l', x: -52, y: -4, z: 74, h: 32 }, { c: 'kneel-r', x: 66, y: -4, z: 82, h: 26 },
    ],
    key: { p: [-120, 220, 130], t: [0, 20, -60], i: 1.15, r: 700, f: 70 }, amb: [0.1, 0.04, 0.05], fog: [200, 640, 0, 1],
    lamps: [[-82, 40, 26, 130, 0.9, 0.2], [82, 40, 26, 130, 0.9, 0.2]], parts: [{ k: 'dust', b0: [-120, 0, -120], b1: [120, 160, 120] }],
  },
  'pr-07-insult': {
    set: 'feast', dur: 5.5, tr: 'wipe', cam: [[36, 56, 112, 4, 51, -20, 30, 0.03], [10, 52, 88, -2, 52, -20, 28, -0.02]], cast: [{ c: 'halden-cup', x: 0, y: 24, z: -22, h: 49, act: (a, t) => { a.rz = Math.sin(t * 4.4) * 0.018; a.sy = 1 + Math.sin(t * 8.8) * 0.006; } }],
    key: { p: [70, 130, 90], t: [0, 40, -40], i: 1.1, r: 480, f: 80, fl: 0.1 }, amb: [0.1, 0.04, 0.05], fog: [130, 420, 0, 1], lamps: [[-80, 44, 10, 90, 0.8, 0.3], [70, 44, 10, 90, 0.8, 0.3]],
  },
  'pr-08-crypt': {
    set: 'spiral', dur: 7, cam: (t, k) => { const a = 0.5 + t * 0.2, y = -a * 28.5; return [Math.cos(a + 3.5) * 60, y + 64 - k * 10, Math.sin(a + 3.5) * 60, Math.cos(a) * 46, y + 22, Math.sin(a) * 46, 40, 0.06 - k * 0.1]; },
    cast: [{ c: 'cassian-torch', h: 46, face: 1, act: (a, t) => { const q = 0.5 + t * 0.2; a.x = Math.cos(q) * 62; a.z = Math.sin(q) * 62; a.y = -q * 28.5 - 2 + Math.abs(Math.sin(t * 2.4)) * 1; a.rz = Math.sin(t * 2.4) * 0.02; } }],
    key: { p: [40, 30, 20], t: [0, -60, 0], i: 1.4, r: 240, f: 120, fl: 0.25 }, amb: [0.02, 0.01, 0.02], fog: [90, 330, 0, 1], sky: { stars: 0 },
    live: (S, t) => { const q = 0.62 + t * 0.2, x = Math.cos(q) * 48, z = Math.sin(q) * 48, y = -q * 28.5 + 46; Cine.moveKey(x, y, z); S.shot.key.t = [Math.cos(q + 0.6) * 60, y - 60, Math.sin(q + 0.6) * 60]; },
    parts: [{ k: 'dust', b0: [-60, -160, -60], b1: [60, 60, 60] }],
  },
  'pr-09-altar': {
    set: 'altar', dur: 8, tr: 'iris', cam: [[0, 12, 100, 0, 44, -150, 38], [0, 26, 74, 0, 92, -170, 38], [0, 48, 30, 0, 116, -170, 40]],
    cast: [{ c: 'altar', x: 2, y: 22, z: -176, h: 178, br: 0, face: 0.2 }, { c: 'cassian-kneel-back', x: 0, y: 0, z: -14, h: 30 }],
    key: { p: [0, 26, -96], t: [0, 60, -200], i: 0.95, r: 420, f: 130, fl: 0.24 }, amb: [0.07, 0.03, 0.02], fog: [200, 560, 0, 1], sky: { stars: 0 }, lamps: [[-76, 28, -112, 110, 1, 0.3], [76, 28, -112, 110, 1, 0.3]],
    parts: [{ k: 'dust', b0: [-120, 0, -140], b1: [120, 160, 60] }], beats: [[2.6, S => ((S.jolt = 1), (S.flash = -0.5))]],
  },
  'pr-10-price': {
    dur: 6.5, cam: [[-34, 12, 132, -8, 8, 0, 30], [4, 0, 120, 0, -6, 0, 30, -0.04]], cast: [
      { c: 'altar', x: 12, y: -92, z: -90, h: 330, br: 0, lit: 0.7 }, { c: 'hand-bleed', x: -26, y: -6, z: 10, h: 44, act: (a, t) => { a.rz = -0.02 + Math.sin(t * 1.1) * 0.012; a.x = -46 + 18 * easeK(t, 0, 1.6); } },
      { c: 'eye', x: 16, y: -34, z: -40, h: 11, act: (a, t) => { a.sy = Math.max(0.001, easeK(t, 3.6, 4.2)); } }, { c: 'eye', x: -8, y: -44, z: -44, h: 8, act: (a, t) => { a.sy = Math.max(0.001, easeK(t, 4.3, 4.9)); } }, { c: 'eye', x: 30, y: -52, z: -44, h: 9, act: (a, t) => { a.sy = Math.max(0.001, easeK(t, 4.7, 5.3)); } },
    ], parts: [{ k: 'blood', b0: [3, -70, 10], b1: [6, 6, 14], n: 6 }], sky: { stars: 0 },
  },
  'pr-11-letters': {
    set: 'desk', dur: 7, cam: [[-34, 118, 112, 2, 0, 6, 30, -0.1], [22, 88, 84, 14, 0, 8, 28, 0.05]],
    cast: [
      { c: 'page-l', x: -30, y: 0.5, z: 44, h: 58, rx: -1.5708, sh: 0 }, { c: 'page-r', x: 24, y: 0.7, z: 46, h: 60, rx: -1.5708, sh: 0 }, { c: 'envelopes', x: 58, y: 0.5, z: -20, h: 40, rx: -1.5708, sh: 0 }, { c: 'seal-stamp', x: -22, y: 0.6, z: -24, h: 26, rx: -1.5708, sh: 0 }, { c: 'inkwell', x: 14, y: 0, z: -30, h: 20 },
      { c: 'quill-hand', x: 52, y: 5, z: 40, h: 56, rx: -1.15, act: (a, t) => { const w = Math.min(1, t / 4.5); a.x = 44 + w * 12 + Math.sin(t * 11) * 0.8; a.z = 40 + Math.sin(t * 17) * 0.9; a.rz = Math.sin(t * 5) * 0.014; } },
    ], key: { p: [-62, 62, -24], t: [10, 0, 20], i: 1.25, r: 330, f: 120, fl: 0.22 }, amb: [0.16, 0.04, 0.02], fog: [400, 800, 0, 1], sky: { stars: 0 },
  },
  'pr-12-wine': {
    set: 'feast', dur: 6, cam: [[-26, 54, 116, -2, 52, -18, 30], [4, 53, 92, 2, 52, -18, 28]], cast: [{ c: 'wine', x: 0, y: 26, z: -18, h: 49, act: (a, t) => (a.rz = Math.sin(t * 1.4) * 0.006) }],
    key: { p: [-60, 90, 70], t: [0, 40, -30], i: 1.05, r: 420, f: 90, fl: 0.16 }, amb: [0.08, 0.03, 0.05], fog: [120, 380, 0, 1], lamps: [[-80, 44, 10, 90, 0.8, 0.3], [70, 44, 10, 90, 0.8, 0.3]], parts: [{ k: 'blood', b0: [-5.6, 38, -16], b1: [-4, 49, -15], n: 16, v: [2, -22, 0], wob: [0, 0, 0.4, 1.2] }],
  },
  'pr-13-wake': {
    set: 'bedroom', dur: 7, tr: 'black', trT: 1.2, cam: [[-90, 78, 160, 0, 16, 0, 32, 0.05], [-52, 26, 112, -8, 18, 10, 31, 0]],
    cast: [{ c: 'king-bed', x: 74, y: 0, z: -34, h: 92, br: 0, face: 0.5 }, { c: 'halden-wake', x: -34, y: -0.5, z: 34, h: 38, act: (a, t) => (a.rz = -0.05 + 0.05 * easeK(t, 0.6, 2.4)) }],
    key: { d: [-0.95, 0.62, 0.16], t: [-30, 0, 0], s: 220, i: 1.2 }, amb: [0.08, 0.03, 0.03], fog: [240, 520, 0, 1], sky: { stars: 1 }, parts: [{ k: 'dust', b0: [-150, 0, -90], b1: [40, 130, 80] }], beats: [[3.2, S => (S.flash = -0.4)]],
  },
  'pr-14-doorway': {
    set: 'bedroom', setO: { door: 1 }, dur: 6, cam: [[-24, 7, 132, 0, 30, -92, 34, -0.03], [0, 14, 70, 0, 34, -92, 32]],
    cast: [{ c: 'guard-torch-l', x: -20, y: 0, z: -120, h: 50 }, { c: 'guard-torch-r', x: 20, y: 0, z: -120, h: 50 }, { c: 'cassian-door', x: 0, y: 0, z: -90, h: 48, act: (a, t) => (a.sy = 1 - 0.012 * Math.abs(Math.sin(t * 2.1))) }],
    key: { p: [0, 122, -198], t: [0, 0, 60], i: 2.2, soft: 0.25, r: 560, f: 92, fl: 0.06 }, amb: [0.04, 0.02, 0.01], fog: [260, 600, 0, 1], sky: { stars: 0 },
  },
  'pr-15-trial': {
    set: 'court', dur: 8, cam: [[-126, 74, 176, 0, 34, 0, 36, 0.04], [-10, 40, 164, 2, 34, 0, 33], [84, 16, 128, 6, 32, 0, 32, -0.03]],
    cast: [
      { c: 'halden-chains', x: 0, y: 8, z: 0, h: 42, br: 0.007 }, { c: 'cassian-trial', x: -92, y: 0, z: -28, h: 40 }, { c: 'rook-trial', x: -70, y: 0, z: -46, h: 39 }, { c: 'piet-trial', x: -50, y: 0, z: -62, h: 37 },
      { c: 'accuser', x: 62, y: 0, z: -14, h: 40, act: (a, t) => (a.rz = Math.sin(t * 5) * 0.012) }, { c: 'brann-trial', x: 98, y: 0, z: -40, h: 38 },
      { c: 'mourn-l', x: -176, y: 91, z: -40, h: 30 }, { c: 'mourn-r', x: -172, y: 91, z: -110, h: 30 }, { c: 'mourn-r', x: 176, y: 91, z: -30, h: 30 }, { c: 'mourn-l', x: 172, y: 91, z: -110, h: 30 }, { c: 'kneel-l', x: -70, y: -4, z: 112, h: 26 }, { c: 'kneel-r', x: 76, y: -4, z: 116, h: 24 },
    ], key: { p: [30, 330, 70], t: [0, 0, -10], i: 1.2, r: 640, f: 56 }, amb: [0.09, 0.04, 0.05], fog: [240, 560, 0, 1], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-60, 0, -60], b1: [60, 200, 60] }],
  },
  'pr-16-rook': { set: 'court', dur: 5, cam: [[40, 40, 118, 6, 40, 20, 27], [18, 38, 92, 4, 38, 20, 25]], cast: [{ c: 'rook-face', x: 4, y: 0, z: 20, h: 66, br: 0.005, act: (a, t) => (a.lit = 1 - 0.3 * easeK(t, 1, 4)) }], key: { p: [-90, 160, 60], t: [0, 20, 0], i: 1, r: 520, f: 80 }, amb: [0.06, 0.03, 0.03], fog: [150, 440, 0, 1], sky: { stars: 0 } },
  'pr-17-mercy': {
    set: 'court', setO: { checker: 1 }, dur: 6.5, cam: [[-8, 7, 150, 0, 40, 0, 34], [0, 34, 108, 0, 38, 0, 31]],
    cast: [
      { c: 'cassian-mercy', x: 0, y: -0.5, z: 14, h: 50, act: (a, t) => (a.sy = 1 + 0.02 * easeK(t, 0.4, 2)) }, { c: 'mourn-l', x: -78, y: 0, z: -58, h: 38 }, { c: 'mourn-r', x: 80, y: 0, z: -62, h: 38 }, { c: 'balcony-l', x: -166, y: 91, z: -80, h: 40, face: 0.6 }, { c: 'balcony-r', x: 166, y: 91, z: -80, h: 40, face: 0.6 },
    ], key: { p: [0, 330, 90], t: [0, 0, 0], i: 1.15, r: 640, f: 52 }, amb: [0.07, 0.03, 0.04], fog: [220, 520, 0, 1], lamps: [[-84, 70, -40, 130, 0.9, 0.25], [84, 70, -40, 130, 0.9, 0.25]], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-60, 0, -40], b1: [60, 200, 60] }],
  },
  'pr-18-hostage': {
    set: 'court', dur: 5.5, tr: 'wipe', cam: [[0, 38, 150, 0, 38, 0, 30], [0, 40, 98, 0, 40, 0, 29]],
    cast: PAN([84, 0, 36], ['guard-l2', -26, { x: -4 }], ['guard-r2', -26, { x: 4 }], ['family', -8, { br: 0.006 }], ['guard-big-l', 26, { act: (a, t) => (a.x = a.o.x - 6 + 10 * easeK(t, 0, 5)) }], ['guard-big-r', 26, { act: (a, t) => (a.x = a.o.x + 6 - 10 * easeK(t, 0, 5)) }]),
    key: { p: [0, 220, 120], t: [0, 20, -20], i: 1, r: 560, f: 70 }, amb: [0.07, 0.03, 0.03], fog: [160, 460, 0, 1], sky: { stars: 0 },
  },
  'pr-19-window': {
    set: 'window', dur: 6.5, cam: [[34, 22, 96, 8, 26, -20, 32], [-10, 28, 118, -2, 27, -10, 31]], cast: [{ c: 'ilse-window', x: -24, y: -26, z: 28, h: 62, br: 0.005 }, { c: 'candle-sill', x: 16, y: 1, z: 10, h: 21, br: 0 }],
    key: { p: [16, 24, 18], t: [-10, 10, 0], i: 1, r: 150, f: 140, fl: 0.25, sh: 0 }, amb: [0.12, 0.05, 0.02], fog: [240, 900, 0, 1], sky: { stars: 1, moon: [0.12, 0.17, 0.045, 0.5] },
  },
  'pr-20-candle': {
    dur: 6.5, cam: [[-14, 4, 104, -4, 0, 0, 30], [6, 2, 80, 0, -2, 0, 28]], cast: PAN([47.5, 0, 0], ['gauntlet', 0, { act: (a, t) => (a.y = a.o.y + Math.sin(t * 1.3) * 0.5) }], ['arm-ilse', 7, { act: (a, t) => { a.x = a.o.x + 34 * (1 - easeK(t, 0.2, 2.4)); a.y = a.o.y + Math.sin(t * 1.1 + 1) * 0.4; } }]),
    sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-50, -40, 10], b1: [50, 40, 40] }],
  },
  'pr-21-horse': { dur: 5.5, cam: [[14, -2, 104, 2, -2, 0, 30, 0.03], [-6, 2, 84, 0, 0, 0, 28, -0.02]], cast: PAN([51.5, 0, 0], ['toy-hands', 0, { act: (a, t) => (a.rz = Math.sin(t * 1.2) * 0.025) }]), sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-50, -40, 10], b1: [50, 40, 40] }] },
  'pr-22-hood': {
    set: 'court', dur: 5.5, tr: 'wipe', jolt: 0.8, cam: [[-40, 14, 128, 0, 30, 0, 32, -0.05], [20, 24, 110, 4, 30, 0, 31, 0.03]],
    cast: PAN([62, 0, 34], ['halden-stripped', 0, { act: (a, t) => (a.rz = -0.03 * Math.exp(-t * 1.4) * Math.cos(t * 9)) }], ['strip-l', 6, { act: (a, t) => (a.x = a.o.x - 5 * easeK(t, 0.1, 0.9)) }], ['strip-r', 8, { act: (a, t) => { a.x = a.o.x + 12 * easeK(t, 0.1, 1.2); a.rz = 0.05 * easeK(t, 0.1, 1); }, sw: 0.02 }]),
    key: { p: [90, 210, 120], t: [0, 0, 0], i: 1.15, r: 560, f: 64 }, amb: [0.07, 0.03, 0.03], fog: [180, 460, 0, 1], sky: { stars: 0 }, beats: [[0.35, S => (S.jolt = 1.2)]],
  },
  'pr-23-ride': {
    set: 'gateroad', dur: 7, tr: 'black', cam: [[-60, 12, 170, -30, 38, 0, 34], [30, 10, 156, 16, 38, 0, 34]], cast: [{ c: 'rider-exile', x: 0, y: -1, z: 12, h: 58, sw: 0.02, act: (a, t) => { a.x = -52 + t * 9; a.y = -2 + Math.abs(Math.sin(t * 3.1)) * 1.5; a.rz = Math.sin(t * 3.1) * 0.014; } }, CROW(-10, 66, 10, 11, 9)],
    key: { d: [0.55, 0.7, 0.5], t: [0, 10, 0], s: 260, i: 0.9 }, amb: [0.14, 0.07, 0.03], fog: [260, 900, 1, 1], sky: PALE_SKY, wind: 1.3, glow: 0.3, parts: [{ k: 'dust', b0: [-150, 0, -30], b1: [150, 60, 60] }],
  },
  'pr-24-crowned': {
    set: 'nave', dur: 7.5, tr: 'wipe', cam: [[0, 250, 130, 0, 110, -260, 44], [0, 110, 40, 0, 62, -230, 38], [0, 52, -70, 0, 58, -240, 34]],
    cast: [{ c: 'choir-l', x: -74, y: 10, z: -170, h: 40, face: 0.9 }, { c: 'choir-r', x: 74, y: 10, z: -170, h: 40, face: 0.9 }, { c: 'choir-l', x: -66, y: 0, z: -110, h: 40 }, { c: 'choir-r', x: 66, y: 0, z: -110, h: 40 }, { c: 'crowning', x: 0, y: 23, z: -240, h: 66 }],
    key: { p: [0, 260, -20], t: [0, 20, -240], i: 1.15, r: 640, f: 70 }, amb: [0.1, 0.05, 0.03], fog: [220, 620, 0, 1], sky: { stars: 0 }, lamps: [[-70, 80, -200, 130, 0.9, 0.2], [70, 80, -200, 130, 0.9, 0.2]], parts: [{ k: 'dust', b0: [-80, 0, -240], b1: [80, 220, 0] }],
  },
  'pr-25-eye': {
    set: 'wall', dur: 8.5, cam: [[-30, 18, 130, -2, 26, 0, 30], [0, 6, 170, 0, 70, -60, 40], [0, 2, 190, 0, 96, -60, 46]],
    cast: [{ c: 'eye', x: 0, y: 190, z: -900, h: 330, face: 0, br: 0, sh: 0, act: (a, t) => { a.sy = Math.max(0.004, easeK(t, 2.2, 4.2)); a.y = 355 - 165 * a.sy; } }, { c: 'cassian-crown', x: -4, y: 0, z: 0, h: 40, br: 0.004 }],
    key: { p: [0, 330, -260], t: [0, 0, 0], i: 0.9, r: 900, f: 70 }, amb: [0.1, 0.03, 0.05], fog: [360, 1500, 0, 1], sky: { stars: 0.6, hor: 0, cloud: [0.58, 1, 0.014, 0.9] }, wind: 1, beats: [[2.4, S => ((S.jolt = 1.3), (S.flash = -0.6))]], parts: [{ k: 'embers', b0: [-160, 0, -60], b1: [160, 160, 80], n: 70 }],
  },
});

/* ---------- Act I: the road ---------- */
Object.assign(SHOTS, {
  'a1-01-exile': {
    set: 'snowcamp', dur: 8, tr: 'black', trT: 1, cam: [[-120, 46, 150, 0, 22, 0, 36], [-30, 20, 132, 8, 22, 0, 32], [16, 16, 104, 12, 22, 0, 30]],
    cast: [{ c: 'exile-horse', x: -54, y: 0, z: -34, h: 42, br: 0.008 }, { c: 'exile-sit', x: 2, y: 0, z: 0, h: 38, br: 0.008, sw: 0.01 }],
    key: { p: [35, 18, 24], t: [0, 14, -10], i: 1.35, r: 280, f: 140, fl: 0.24 }, amb: [0.2, 0.06, 0.02], fog: [220, 1700, 0, 1], sky: { stars: 1.4, moon: [-0.5, 0.34, 0.05, 0.5] }, wind: 0.8,
    parts: [{ k: 'snow', b0: [-160, 0, -140], b1: [160, 130, 110], n: 260 }, { k: 'embers', b0: [28, 6, 8], b1: [42, 60, 22], n: 26 }],
  },
  'op-5-crow': {
    set: 'sill', dur: 5, cam: [[-44, 0, 116, 0, 12, 0, 32], [14, 12, 96, 4, 12, 0, 29]], cast: [{ c: 'crow-stand', x: 0, y: -18, z: 8, h: 46, act: (a, t) => { const c = Math.max(0, Math.sin((t - 1.6) * 6)) * (t > 1.6 && t < 2.7 ? 1 : 0); a.rz = c * 0.07; a.sy = 1 + c * 0.03; } }],
    key: { d: [0.3, 0.6, 0.7], t: [0, 0, 0], s: 120, i: 0.95 }, amb: [0.14, 0.06, 0.03], fog: [200, 600, 0, 1], sky: { stars: 1.2, moon: [0.02, 0.05, 0.22, 0] }, parts: [{ k: 'snow', b0: [-90, -60, -60], b1: [90, 90, 70], n: 240 }],
  },
  'a2-3-letter': { dur: 7, cam: [[-16, 8, 112, -6, -4, 0, 29, -0.03], [8, -4, 84, 4, -8, 0, 27, 0.02]], cast: PAN([52.8, 0, 0], ['crow-foot', -22, {}], ['letter-hands', 0, { act: (a, t) => { a.rz = Math.sin(t * 0.9) * 0.01; a.y = a.o.y + Math.sin(t * 1.3) * 0.5; a.lit = 0.9 + 0.1 * Math.sin(t * 8) * Math.sin(t * 3); } }]), sky: { stars: 0.4 }, parts: [{ k: 'snow', b0: [-80, -50, -40], b1: [80, 60, 50], n: 170 }, { k: 'embers', b0: [-70, -50, 10], b1: [70, 50, 40], n: 24 }] },
  'a1-04-road': {
    set: 'road', dur: 7.5, tr: 'wipe', cam: [[24, 14, 116, 0, 38, -60, 36, 0.02], [-2, 44, 146, 2, 36, -200, 36], [0, 74, 176, 2, 34, -260, 36]],
    cast: [{ c: 'eye', x: 10, y: 8, z: -1450, h: 34, br: 0, sh: 0 }, { c: 'rider-back', x: -6, y: 0, z: 16, h: 58, sw: 0.02, act: (a, t) => { a.y = -1 + Math.abs(Math.sin(t * 3)) * 1.6; a.rz = Math.sin(t * 3) * 0.02; a.z = 16 - t * 3; } }, CROW(-70, 84, -40, 11, 12), CROW(-96, 96, -70, 10, 12)],
    key: { d: [0.4, 0.8, -0.3], t: [0, 0, 0], s: 260, i: 0.9 }, amb: [0.12, 0.06, 0.04], fog: [420, 2600, 1, 0.9], sky: PALE_SKY, wind: 1.3, glow: 0.35, parts: [{ k: 'dust', b0: [-120, 0, -120], b1: [120, 50, 90] }],
  },
  /* Odo */
  'b02-1-fall': {
    set: 'gallows', dur: 6, tr: 'black', cam: [[-60, 14, 160, 6, 32, 0, 34, -0.03], [-16, 26, 128, 6, 32, 0, 31]], cast: [{ c: 'odo', x: 6, y: 0, z: 0, h: 66, br: 0.007, act: (a, t) => (a.rz = Math.sin(t * 1.1) * 0.012) }, { c: 'hound-l', x: -42, y: 0, z: 24, h: 26, bob: [1.8, 0.5] }, { c: 'hound-r', x: 48, y: 0, z: 18, h: 25, bob: [2.1, 0.5] }],
    key: { d: [-0.5, 0.75, 0.6], t: [0, 10, -20], s: 240, i: 0.95 }, amb: [0.1, 0.04, 0.03], fog: [200, 760, 0, 1], sky: { stars: 0 }, parts: [{ k: 'rain', b0: [-190, 0, -170], b1: [190, 180, 120] }], wind: 1,
  },
  'b02-2-warrant': { set: 'gallows', dur: 5.5, tr: 'wipe', cam: [[-50, 34, 134, 12, 42, 0, 32, 0.04], [2, 42, 112, 18, 44, 0, 29]], cast: [{ c: 'warrant', x: 22, y: 20, z: 10, h: 48, br: 0, sw: 0.006, act: (a, t) => (a.rz = Math.sin(t * 1.4) * 0.016) }], key: { d: [-0.5, 0.7, 0.7], t: [0, 10, -20], s: 240, i: 1 }, amb: [0.1, 0.04, 0.03], fog: [180, 700, 0, 1], sky: { stars: 0 }, parts: [{ k: 'rain', b0: [-190, 0, -170], b1: [190, 180, 120] }], wind: 1.2 },
  'b02-3-hounds': { set: 'gallows', dur: 6.5, cam: [[-10, 20, 104, 0, 20, 0, 31], [6, 74, 158, 0, 14, -20, 34, 0.03]], cast: [{ c: 'odo-rest', x: 0, y: -1, z: 10, h: 48, br: 0.003 }], key: { d: [-0.4, 0.8, 0.5], t: [0, 0, 0], s: 220, i: 0.9 }, amb: [0.1, 0.04, 0.03], fog: [180, 760, 0, 1], sky: { stars: 0 }, parts: [{ k: 'rain', b0: [-190, 0, -170], b1: [190, 180, 140], n: 460 }] },
  /* the Sisters */
  'b01-2-sisters': {
    set: 'fen', setO: { huts: 1 }, dur: 6.5, tr: 'black', cam: [[40, 8, 158, 0, 30, 0, 34, 0.03], [-8, 18, 118, 0, 29, 0, 31]], cast: [{ c: 'reeds-l', x: -66, y: -6, z: 70, h: 66, sw: 0.03 }, { c: 'reeds-r', x: 68, y: -6, z: 66, h: 66, sw: 0.03 }, { c: 'sisters-bones', x: 0, y: -3, z: 0, h: 56, br: 0.004, sw: 0.006 }],
    key: { p: [0, 14, 40], t: [0, 30, -30], i: 0.9, r: 260, f: 130, fl: 0.12, sh: 0 }, amb: [0.12, 0.05, 0.03], fog: [170, 560, 0, 1], sky: { stars: 0.4, moon: [0.2, 0.3, 0.07, 0] }, parts: [{ k: 'souls', b0: [-150, -4, -120], b1: [150, 90, 60] }],
  },
  'b01-3-sink': {
    set: 'fen', dur: 5.5, cam: [[-20, 34, 124, 0, 10, 0, 32], [4, 14, 100, 0, 8, 0, 30]], cast: [['hands-b', -40, 30, 26, 0], ['hands-a', 6, -6, 34, 0.5], ['hands-c', 48, 26, 22, 1]].map(([c, x, z, h, d]) => ({ c, x, y: -3, z, h, act: (a, t) => { a.y = -3 - h * 0.92 * easeK(t, 1 + d, 4.6 + d); a.rz = Math.sin(t * 2.6 + d * 4) * 0.03; } })),
    key: { d: [0.2, 0.8, 0.5], t: [0, 0, 0], s: 220, i: 0.9 }, amb: [0.1, 0.04, 0.03], fog: [160, 520, 0, 1], sky: { stars: 0.4, moon: [0.2, 0.3, 0.07, 0] }, parts: [{ k: 'souls', b0: [-150, -4, -120], b1: [150, 90, 60], n: 30 }],
  },
  /* the Preacher */
  'a1-05-tithe': { set: 'street', setO: { lit: 0 }, dur: 6, tr: 'black', cam: [[-30, 14, 120, 0, 26, -20, 34], [16, 40, 140, -2, 20, -40, 34]], cast: [{ c: 'tithe-cart', x: 0, z: 0, h: 50, act: (a, t) => { a.z = 22 - t * 9; a.y = -1 + Math.abs(Math.sin(t * 6)) * 0.8; a.rz = Math.sin(t * 6) * 0.008; } }], key: { d: [0.4, 0.9, 0.35], t: [0, 0, -40], s: 220, i: 0.95 }, amb: [0.09, 0.04, 0.04], fog: [160, 700, 0, 1], sky: { stars: 0.8, moon: [0.3, 0.5, 0.05, 0.5] }, parts: [{ k: 'ash', b0: [-80, 0, -120], b1: [80, 120, 110], n: 80 }] },
  'b04-2-preacher': {
    set: 'church', setO: { fire: 1 }, dur: 6, tr: 'wipe', cam: [[40, 10, 150, 4, 38, 0, 36, 0.03], [-6, 18, 126, 6, 38, 0, 33]],
    cast: [{ c: 'pray-l1', x: -52, y: 0, z: 0, h: 28 }, { c: 'pray-r3', x: 50, y: 0, z: -4, h: 26 }, { c: 'preacher-raise', x: 0, y: 0, z: 6, h: 60, act: (a, t) => (a.rz = Math.sin(t * 1.6) * 0.02) }, { c: 'pray-r1', x: 30, y: -1, z: 30, h: 31 }, { c: 'pray-l2', x: -32, y: -1, z: 34, h: 30 }, { c: 'pray-r2', x: 58, y: -1, z: 44, h: 32 }],
    key: { p: [70, 120, -130], t: [0, 0, 30], i: 1.35, r: 520, f: 100, fl: 0.24 }, amb: [0.06, 0.02, 0.02], fog: [300, 900, 0, 1], sky: { stars: 0, cloud: [0.6, 1, 0.03, 1] }, wind: 1.2, parts: [{ k: 'embers', b0: [-160, 0, -160], b1: [220, 200, 80], n: 220 }],
  },
  'b04-3-lantern': { set: 'church', dur: 5.5, cam: [[-34, 9, 106, 8, 24, 0, 36, -0.03], [-12, 26, 130, 18, 42, -80, 38]], cast: [{ c: 'lantern-fallen', x: -26, y: -1, z: 30, h: 19, br: 0 }], key: { d: [-0.5, 0.7, 0.4], t: [0, 0, -40], s: 260, i: 0.9 }, amb: [0.16, 0.06, 0.02], fog: [260, 1000, 0, 1], sky: { stars: 0.5 }, parts: [{ k: 'ash', b0: [-160, 0, -160], b1: [180, 150, 80], n: 260 }] },
  /* Merrow */
  'b03-2-eyes': { dur: 5.5, tr: 'black', cam: [[0, 4, 108, 0, 4, 0, 30], [0, 6, 62, 0, 8, 0, 28]], cast: PAN([56.8, 0, 0], ['merrow-eyes', 0, {}]), sky: { stars: 0 }, parts: [{ k: 'rain', b0: [-80, -60, 8], b1: [80, 70, 44], n: 170, v: [-16, -230, 0] }] },
  'b03-3-still': {
    set: 'camp', dur: 6.5, cam: [[-90, 24, 140, 0, 24, -20, 34], [40, 12, 132, 0, 22, -20, 33]],
    cast: [{ c: 'merrow-dead', x: 0, y: -1, z: 52, h: 14, br: 0 }].concat([[-2, -96, 0.6], [-1, -50, 1]].flatMap(([row, z, lit]) => Array.from({ length: 11 }, (_, i) => ({ c: 'soldier', x: (i - 5) * 24 + (row + 1) * 12, y: 0, z, h: 44, lit, br: 0, face: 0.6 })))),
    key: { d: [-0.4, 0.8, 0.6], t: [0, 0, -20], s: 220, i: 0.9 }, amb: [0.1, 0.04, 0.03], fog: [180, 560, 0, 1], sky: { stars: 0 }, parts: [{ k: 'rain', b0: [-190, 0, -140], b1: [190, 170, 120], n: 460 }],
  },
  'a1-06-crow': { dur: 5, cam: [[26, 10, 112, 2, 6, 0, 31, 0.03], [-10, 4, 88, 0, 6, 0, 29]], cast: PAN([55.4, 0, 0], ['crow-post', 0, { act: (a, t) => { const c = t > 2 && t < 3.2 ? Math.max(0, Math.sin((t - 2) * 5.2)) : 0; a.rz = c * 0.04; } }]), sky: { stars: 0.5, moon: [-0.25, 0.12, 0.12, 0] }, parts: [{ k: 'snow', b0: [-90, -60, -30], b1: [90, 70, 60], n: 220 }] },
  /* Piet */
  'b05-2-piet': {
    set: 'snowwall', dur: 7, tr: 'black', cam: [[-70, 16, 140, -4, 24, 0, 34], [22, 20, 116, 12, 22, 0, 31]], cast: [{ c: 'exile-snow', x: -42, y: 0, z: 10, h: 46, br: 0.007, sw: 0.008 }, { c: 'piet-sit', x: 22, y: 0, z: -6, h: 30, br: 0.01 }, { c: 'piet-shield', x: 48, y: 0, z: -16, h: 30, br: 0 }],
    key: { d: [-0.6, 0.7, 0.55], t: [0, 0, 0], s: 220, i: 0.95 }, amb: [0.16, 0.07, 0.03], fog: [200, 700, 0, 1], sky: { stars: 1 }, parts: [{ k: 'snow', b0: [-160, 0, -120], b1: [160, 140, 110] }],
  },
  'b05-3-window': { set: 'palace', dur: 6, cam: [[-90, -90, 270, 0, 90, 0, 38, 0.05], [0, 10, 280, 0, 112, 0, 36]], key: { d: [-0.5, 0.6, 0.7], t: [0, 80, 0], s: 260, i: 0.95 }, amb: [0.08, 0.04, 0.03], fog: [400, 1000, 0, 1], sky: { stars: 1 }, lamps: [[0, 90, -26, 150, 1.5, 0.2]], live: (S, t) => { Cine.u().uLc.value[0].x = 1.5 * (1 - easeK(t, 2.6, 3.4)); }, parts: [{ k: 'snow', b0: [-150, -40, 10], b1: [150, 260, 150] }] },
});

/* ---------- Act II: Hollowmere ---------- */
Object.assign(SHOTS, {
  'a2-01-sealed': {
    set: 'citygate', dur: 7, tr: 'black', trT: 1, cam: [[0, 250, 330, 0, 230, -300, 46], [0, 110, 360, 0, 150, -200, 46], [0, 12, 350, 0, 118, -120, 46]], cast: [{ c: 'eye', x: 0, y: 330, z: -800, h: 300, face: 0, br: 0, sh: 0, act: (a, t) => (a.sy = 1 + 0.03 * Math.sin(t * 1.1)) }, { c: 'exile-up', x: 0, y: 0, z: 190, h: 42, sw: 0.02 }],
    key: { d: [0.4, 0.8, 0.6], t: [0, 0, 0], s: 330, i: 1 }, amb: [0.1, 0.04, 0.03], fog: [420, 1500, 0, 1], sky: RED_SKY, wind: 0.8, parts: [{ k: 'ash', b0: [-240, 0, -60], b1: [240, 260, 240], n: 200 }],
  },
  'a2-02-curfew': {
    set: 'street', setO: { lit: 0.16, seed: 119 }, dur: 6.5, cam: [[-34, 30, 132, 2, 26, 0, 34, 0.03], [14, 15, 112, 0, 26, 0, 32]], cast: [{ c: 'bellman-old', x: 0, y: 0, h: 44, z: 0, act: (a, t) => { a.x = 16 - t * 4; a.rz = Math.sin(t * 7) * 0.03; a.y = Math.abs(Math.sin(t * 2)) * 0.6; } }],
    key: { d: [0.4, 0.9, 0.35], t: [0, 0, -40], s: 220, i: 0.95 }, amb: [0.08, 0.04, 0.04], fog: [150, 640, 0, 1], sky: { stars: 0.6 }, lamps: [[-42, 48, 68, 80, 0.7, 0.1], [42, 48, 68, 80, 0.7, 0.1], [-42, 48, -80, 80, 0.7, 0.1], [42, 48, -80, 80, 0.7, 0.1]], parts: [{ k: 'dust', b0: [-60, 0, -80], b1: [60, 70, 90] }],
  },
  'a2-02b-level': {
    set: 'street', setO: { lit: 0.3, seed: 127 }, dur: 6.5, cam: [[-6, 26, 140, 0, 30, -200, 38], [4, 24, 30, 0, 34, -300, 38]], ease: 'lin',
    cast: [
      ...[[-54, 62, 0], [-60, -6, 1], [-52, -96, 0], [-58, -170, 1]].map(([x, z, f], i) => ({ c: f ? 'mourn-l' : 'mourn-r', x, y: 0, z, h: 34, flip: f, lit: 0.9, br: 0.004, sw: 0.004 })),
      ...[[56, 30, 1], [52, -60, 0], [60, -130, 1]].map(([x, z, f], i) => ({ c: f ? 'mourn-r' : 'mourn-l', x, y: 0, z, h: 34, flip: f, lit: 0.9, br: 0.004, sw: 0.004 })),
      { c: 'soldier', x: -12, y: 0, z: -210, h: 40, br: 0 }, { c: 'soldier', x: 14, y: 0, z: -214, h: 40, br: 0 },
    ],
    key: { d: [0.4, 0.9, 0.35], t: [0, 0, -60], s: 260, i: 0.8 }, amb: [0.07, 0.03, 0.03], fog: [170, 620, 0, 1], sky: { stars: 0.4 }, lamps: [[-42, 48, 68, 90, 0.8, 0.1], [42, 48, 68, 90, 0.8, 0.1], [-42, 48, -80, 90, 0.8, 0.1], [42, 48, -80, 90, 0.8, 0.1], [0, 60, -200, 160, 0.8, 0.1]],
    parts: [{ k: 'ash', b0: [-80, 0, -200], b1: [80, 120, 110], n: 120 }],
  },
  /* the Tithe-Collector */
  'a3-2-ledger': { set: 'vault', setO: { book: 1 }, dur: 6, tr: 'black', cam: [[-60, 60, 130, 0, 48, 0, 32, 0.03], [0, 62, 92, 0, 52, 0, 30]], cast: [{ c: 'ledger-book', x: 0, y: 29, z: 2, h: 44, rx: -0.35, br: 0 }], key: { p: [-40, 74, 40], t: [0, 30, -30], i: 1.1, r: 330, f: 120, fl: 0.22 }, amb: [0.07, 0.03, 0.03], fog: [140, 420, 0, 1], sky: { stars: 0 }, lamps: [[46, 46, 8, 100, 0.8, 0.3]], parts: [{ k: 'dust', b0: [-80, 20, -60], b1: [80, 100, 60] }] },
  'b07-3-names': { dur: 6.5, cam: [[-34, 14, 88, -18, 6, 0, 30, -0.06], [30, -2, 84, 10, -4, 0, 28, 0.02]], cast: PAN([63.4, 0, 0], ['page-names', 0, { br: 0 }]), sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-70, -50, 10], b1: [70, 50, 40] }] },
  'b3-2-cage': { set: 'vault', setO: { cage: 1 }, dur: 6, cam: [[60, 12, 140, 0, 26, -20, 34, 0.04], [-10, 20, 118, -4, 26, -20, 32]], cast: [{ c: 'debtors-r', x: 34, y: 0, z: -44, h: 42, act: (a, t) => (a.z = -56 + 16 * easeK(t, 0.5, 4)) }, { c: 'debtor-l', x: -26, y: -1, z: 12, h: 50, act: (a, t) => (a.z = -6 + 22 * easeK(t, 0, 5)) }], key: { p: [-70, 120, 110], t: [0, 10, -40], i: 1.05, r: 420, f: 80 }, amb: [0.07, 0.03, 0.03], fog: [150, 420, 0, 1], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-80, 0, -60], b1: [80, 100, 60] }] },
  /* the Choir */
  'b2-2-mouths': { set: 'nave', setO: { dark: 1 }, dur: 5.5, tr: 'black', cam: [[0, 40, 120, 0, 84, -120, 40, -0.05], [0, 74, 40, 0, 92, -120, 38, 0.06]], cast: [{ c: 'choir-mouths', x: 0, y: 40, z: -130, h: 104, act: (a, t) => { a.rz = Math.sin(t * 0.7) * 0.06; a.y = 40 + Math.sin(t * 1.3) * 2; a.sx = 1 + Math.sin(t * 13) * 0.008; a.sy = 1 + Math.sin(t * 17) * 0.012; } }], key: { p: [0, 200, 0], t: [0, 40, -120], i: 0.9, r: 520, f: 80 }, amb: [0.05, 0.02, 0.03], fog: [170, 520, 0, 1], sky: { stars: 0 }, parts: [{ k: 'souls', b0: [-90, 0, -180], b1: [90, 200, 0], n: 90 }], jolt: 0.5 },
  'b2-4-shut': { set: 'nave', setO: { dark: 1 }, dur: 5.5, tr: 'cut', cam: [[0, 74, 40, 0, 92, -120, 38, 0.06], [0, 60, 130, 0, 90, -120, 38]], hand: 0.1, cast: [{ c: 'choir-shut', x: 0, y: 40, z: -130, h: 104, br: 0, act: (a, t) => { a.lit = 1 - 0.6 * easeK(t, 2, 5); a.y = 40 - 6 * easeK(t, 1, 5); } }], key: { p: [0, 200, 0], t: [0, 40, -120], i: 0.7, r: 520, f: 80 }, amb: [0.04, 0.02, 0.03], fog: [170, 520, 0, 1], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-90, 0, -180], b1: [90, 160, 0] }] },
  /* Brann */
  'b06-1-fall': { set: 'tent', dur: 5.5, tr: 'black', cam: [[50, 18, 130, 0, 26, 0, 32, 0.04], [0, 22, 104, 0, 25, 0, 30]], cast: [{ c: 'brann', x: 0, y: 0, z: 0, h: 42, br: 0.009 }], key: { p: [-50, 60, 60], t: [0, 10, -40], i: 1.15, r: 330, f: 110, fl: 0.2 }, amb: [0.07, 0.03, 0.03], fog: [160, 420, 0, 1], sky: { stars: 0 } },
  'b06-2-brann': { set: 'tent', dur: 6, cam: [[-28, 46, 124, -2, 42, 0, 31], [10, 44, 100, 2, 43, 0, 30]], cast: PAN([54, 0, 38], ['portraits', -10, { br: 0, act: (a, t) => (a.rz = Math.sin(t * 1.7) * 0.015) }], ['candle-stand', 14, { br: 0 }], ['brann-map', 6, { br: 0.004 }]), key: { p: [-44, 50, 40], t: [0, 30, -40], i: 1.1, r: 300, f: 120, fl: 0.24 }, amb: [0.06, 0.03, 0.03], fog: [140, 400, 0, 1], sky: { stars: 0 } },
  /* Rook */
  'b09-2-rook': { set: 'field', dur: 6.5, tr: 'black', cam: [[-70, 40, 150, 0, 24, 0, 34], [16, 20, 118, 4, 26, 0, 31]], cast: [{ c: 'rook-horse', x: -56, y: -1, z: -12, h: 28, br: 0 }, { c: 'rook-kneel', x: 6, y: -1, z: 6, h: 50, br: 0.009 }, { c: 'rook-helm', x: -30, y: -1, z: 38, h: 17, br: 0 }], key: { d: [-0.5, 0.75, 0.5], t: [0, 0, 0], s: 220, i: 0.95 }, amb: [0.1, 0.04, 0.03], fog: [180, 640, 0, 1], sky: { stars: 0.5 }, parts: [{ k: 'ash', b0: [-160, 0, -120], b1: [160, 130, 90] }] },
  'b09-3-hostages': { dur: 5.5, cam: [[0, 4, 176, 0, 2, 0, 30], [0, 2, 146, 0, 1, 0, 29]], cast: PAN([60.7, 0, 0], ['cassian-kids', 0, { act: (a, t) => { a.lit = easeK(t, 0.1, 1.4); } }]), sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-60, -40, 10], b1: [60, 50, 40] }] },
  'b09-4-under': { dur: 5.5, cam: [[10, 4, 98, 0, 2, 0, 29, -0.02], [-4, 2, 74, -2, 2, 0, 28, 0.02]], cast: PAN([56.8, 0, 0], ['rook-weep', 0, { br: 0.006 }]), sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-70, -50, 6], b1: [70, 60, 40], n: 60 }] },
  /* Gideon, and the bridge */
  'a2-03-gate': { set: 'bridge', dur: 6, tr: 'black', cam: [[0, 14, 250, 0, 90, -500, 40], [0, 26, 130, 0, 110, -540, 40]], cast: [{ c: 'eye', x: 0, y: 330, z: -1000, h: 270, face: 0, br: 0, sh: 0, act: (a, t) => (a.sy = 1 + 0.04 * Math.sin(t * 1.2)) }], key: { d: [0.5, 0.75, 0.55], t: [0, 0, -120], s: 420, i: 1 }, amb: [0.09, 0.04, 0.03], fog: [500, 1500, 0, 1], line: [1, 1, 1400, 1], sky: RED_SKY, wind: 1, parts: [{ k: 'ash', b0: [-120, 0, -160], b1: [120, 130, 240], n: 160 }] },
  'a2-04-horse': { set: 'bridge', dur: 5.5, cam: [[-20, 62, 70, 0, 2, 2, 32, 0.12], [6, 40, 44, 0, 2, 2, 32, -0.04]], cast: [{ c: 'toy-broken', x: 0, y: 0.6, z: 16, h: 26, rx: -1.3, br: 0, sh: 0 }, { c: 'toy-leg', x: 20, y: 0.6, z: 24, h: 10, rx: -1.4, br: 0, sh: 0 }], key: { d: [0.6, 0.7, 0.3], t: [0, 0, 0], s: 120, i: 0.8 }, amb: [0.08, 0.04, 0.02], fog: [400, 900, 0, 1], sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-60, 0, -40], b1: [60, 60, 40], n: 40 }], beats: [[1.6, S => (S.flash = -0.35)]] },
  'a2-05-eyes': { dur: 3.6, tr: 'cut', jolt: 0.7, hand: 1, cam: [[0, 2, 110, 0, 2, 0, 30, -0.03], [0, 2, 50, 0, 2, 0, 28, 0.03]], ease: 'in', cast: PAN([56.8, 0, 0], ['hood-tear', 0, { act: (a, t) => (a.rz = Math.sin(t * 40) * 0.003) }]), sky: { stars: 0, cloud: [0.7, 1, 0.1, 0.8] }, parts: [{ k: 'embers', b0: [-70, -50, -20], b1: [70, 60, 50], n: 120 }] },
  'b10-2-torch': {
    set: 'bridge', setO: { kegs: 1, open: 1 }, dur: 5.5, tr: 'wipe', cam: [[-40, 26, 150, 0, 32, 40, 36, 0.04], [-14, 20, 124, -8, 28, 40, 34, -0.03]],
    cast: [{ c: 'gideon-torch', x: 20, y: -2, z: 44, h: 52, br: 0.006 }, { c: 'torch-fly', x: 0, y: 0, z: 56, h: 16, act: (a, t) => { const q = Math.max(0, t - 1.2); a.gone = t < 1.2 ? 1 : 0; a.x = -10 - q * 9; a.y = 30 + q * 14 - q * q * 8; a.rz = q * 3; } }],
    key: { d: [0.5, 0.7, 0.6], t: [0, 0, 0], s: 260, i: 0.95 }, amb: [0.09, 0.04, 0.03], fog: [260, 900, 0, 1], sky: RED_SKY, parts: [{ k: 'embers', b0: [-80, 0, 0], b1: [80, 90, 90], n: 60 }],
  },
  'b10-3-balcony': { set: 'palace', dur: 5, cam: [[0, -40, 200, 0, 90, 0, 36], [-10, 10, 170, 0, 84, 0, 32]], cast: [{ c: 'cassian-balcony', x: 0, y: 40, z: 6, h: 66, br: 0.004 }], key: { d: [-0.5, 0.5, 0.8], t: [0, 80, 0], s: 260, i: 0.95 }, amb: [0.08, 0.04, 0.03], fog: [400, 1000, 0, 1], sky: RED_SKY, parts: [{ k: 'embers', b0: [-120, -40, 10], b1: [120, 200, 120], n: 90 }] },
  'b10-4-blast': {
    set: 'blast', dur: 4.6, tr: 'cut', jolt: 2.4, flash: 1, hand: 1.4, cam: [[-10, 0, 170, 0, 10, 0, 40, -0.08], [20, -30, 190, 0, -10, 0, 44, 0.1]], cast: [{ c: 'eye', x: 120, y: 200, z: -900, h: 200, face: 0, br: 0, sh: 0 }, { c: 'exile-blown', x: 0, y: 0, z: 20, h: 40, act: (a, t) => { a.x = 6 + t * 7; a.y = 10 + t * 9 - t * t * 5; a.rz = -0.2 - t * 0.22; } }],
    key: { p: [-60, 0, -40], t: [0, 0, 0], i: 1.4, r: 520, f: 130, fl: 0.4 }, amb: [0.08, 0.05, 0.03], fog: [400, 1300, 0, 1], sky: RED_SKY, parts: [{ k: 'sparks', b0: [-200, -120, -160], b1: [200, 160, 90], n: 200 }, { k: 'embers', b0: [-200, -120, -100], b1: [200, 160, 90], n: 220 }], beats: [[0.9, S => (S.jolt = 1.6)], [1.9, S => ((S.jolt = 1.2), (S.flash = 0.5))]],
  },
});

/* ---------- Act III and below ---------- */
const FALL = (d, o) => Object.assign({ set: 'shaft', dur: 6, cam: [[-40, 706, 84, 0, 700, 0, 46, -0.1], [30, 692, 88, 0, 700, 0, 42, 0.12]], cast: [{ c: 'falling', x: 0, y: 684, z: 0, h: 34, sw: 0.04, act: (a, t) => { a.rz = Math.sin(t * 0.8) * 0.1; a.x = Math.sin(t * 0.6) * 6; } }], key: { p: [30, 860, 60], t: [0, 690, 0], i: 0.9, r: 420, f: 100 }, amb: [0.05, 0.03, 0.04], fog: [100, 380, 0, 1], sky: { stars: 0 }, parts: [{ k: 'rush', b0: [-90, 600, -90], b1: [90, 800, 80] }, { k: 'embers', b0: [-60, 640, -40], b1: [60, 760, 60], v: [0, 190, 0], n: 40 }] }, o);
Object.assign(SHOTS, {
  'a1-1-fall': FALL(),
  'a1-2-eye': {
    set: 'shaft', dur: 6.5, cam: [[0, 90, 0, 0, 400, -26, 54, -0.1], [0, 40, 0, 0, 400, -16, 40, 0.12]],
    cast: [
      { c: 'eye', x: 0, y: 1480, z: -52, h: 104, rx: 1.5708, face: 0, br: 0, sh: 0, act: (a, t) => (a.sx = 1 + 0.03 * Math.sin(t * 1.3)) },
      { c: 'falling', x: 24, y: 0, z: -34, h: 30, rx: 0.9, act: (a, t) => { a.y = 330 - t * 30; a.rz = t * 0.24; } }, { c: 'falling', x: -34, y: 0, z: 10, h: 26, rx: 0.9, flip: 1, act: (a, t) => { a.y = 470 - t * 38; a.rz = 1 - t * 0.2; } }, { c: 'falling', x: 6, y: 0, z: 40, h: 26, rx: 0.9, act: (a, t) => { a.y = 640 - t * 40; a.rz = 2 + t * 0.2; } },
    ],
    key: { p: [0, 700, 0], t: [0, 0, -20], i: 0.9, r: 900, f: 60, sh: 0 }, amb: [0.03, 0.05, 0.03], fog: [260, 1300, 0, 1], sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-80, 40, -90], b1: [80, 420, 80], v: [0, -40, 0], n: 160 }],
  },
  'a1-3-stub': { dur: 5.5, cam: [[14, 6, 104, 2, 0, 0, 30, 0.04], [-4, 4, 82, -2, 2, 0, 28, -0.03]], cast: PAN([55.4, 0, 0], ['stub-fist', 0, { sw: 0.02, act: (a, t) => (a.rz = Math.sin(t * 1.1) * 0.02) }]), sky: { stars: 0 }, parts: [{ k: 'rush', b0: [-80, -70, -60], b1: [80, 70, 30], n: 34, v: [0, 340, 0] }] },
  'a1-4-level': {
    set: 'strata', dur: 10.5, tr: 'black', ease: 'io', cam: (t, k) => { const q = k < 1 ? k * k * (3 - 2 * k) : 1 + 0.02 * (1 - Math.exp(1 - k)), y = 64 - 646 * q; return [Math.sin(t * 0.3) * 14, y, 262 - 40 * easeK(q, 0.8, 1), 0, y - 6 + 18 * easeK(q, 0.85, 1), 0, 40, 0]; },
    key: { p: [-190, 60, 150], t: [0, 0, 0], i: 1.05, r: 520, f: 70, sh: 0 }, amb: [0.1, 0.04, 0.02], fog: [270, 700, 0, 1], line: [1, 1, 760, 1], sky: { stars: 0.7, moon: [-0.32, 0.36, 0.06, 0.5] }, lamps: [[-150, -150, 60, 170, 0.9, 0.2], [150, -150, 60, 170, 0.9, 0.2], [0, -560, -60, 300, 1, 0.2]],
    live: (S, t) => { const y = Cine.cam.position.y; Cine.moveKey(-190, y + 90, 150); S.shot.key.t = [0, y, 0]; },
    parts: [{ k: 'dust', b0: [-150, -640, 60], b1: [150, 60, 180], n: 260 }],
  },
  'a1-5-bones': { set: 'bones', dur: 6.5, tr: 'black', cam: [[-40, 14, 108, 0, 18, 0, 34, -0.04], [10, 22, 90, 2, 20, 0, 31]], cast: [{ c: 'bone-hand', x: 2, y: -20, z: 4, h: 34, act: (a, t) => { a.y = -34 + 36 * easeK(t, 1.4, 2.2); a.rz = Math.sin(t * 9) * 0.03 * (1 - easeK(t, 2.4, 4)); } }, { c: 'bone-pile', x: 0, y: -4, z: 20, h: 32, br: 0 }], key: { p: [20, 120, 70], t: [0, 0, -20], i: 1, r: 420, f: 90 }, amb: [0.06, 0.03, 0.03], fog: [140, 460, 0, 1], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-90, 0, -80], b1: [90, 90, 60] }], beats: [[1.6, S => (S.jolt = 0.8)]] },
  'a1-6-up': { set: 'shaft', setO: { floor: 1 }, dur: 6.5, cam: [[0, 12, 104, 0, 30, 0, 36], [0, 3, 110, 0, 58, -4, 62]], cast: [{ c: 'exile-up', x: 0, y: 0, z: 0, h: 42, sw: 0.02 }], key: { p: [0, 430, 30], t: [0, 0, 0], i: 1.25, r: 760, f: 40 }, amb: [0.03, 0.02, 0.03], fog: [160, 760, 0, 1], sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-60, 0, -50], b1: [60, 260, 60], n: 90 }] },
  /* the Weeping Mother */
  'b1-1-fall': { set: 'crypt', dur: 5.5, tr: 'black', cam: [[-60, 60, 150, 0, 26, -30, 34], [0, 34, 110, 0, 26, -30, 32]], cast: [{ c: 'cradle', x: 0, y: 0, z: -20, h: 26, act: (a, t) => (a.rz = Math.sin(t * 1.9) * 0.05) }], key: { p: [70, 60, 0], t: [0, 0, -20], i: 1.1, r: 330, f: 110, fl: 0.25 }, amb: [0.06, 0.03, 0.03], fog: [140, 420, 0, 1], sky: { stars: 0 }, parts: [{ k: 'souls', b0: [-70, 0, -70], b1: [70, 110, 30] }] },
  'b1-2-agathe': { dur: 6.5, cam: [[-10, 6, 104, 0, 2, 0, 30], [6, 0, 82, 2, 0, 0, 28]], cast: PAN([56.8, 0, 0], ['agathe', 0, { br: 0.006, act: (a, t) => (a.rz = Math.sin(t * 0.9) * 0.012) }]), sky: { stars: 0 }, parts: [{ k: 'souls', b0: [-80, -50, -30], b1: [80, 60, 40], n: 40 }] },
  'b1-3-cradle': { set: 'crypt', dur: 7, cam: [[46, 26, 128, 4, 22, -10, 32], [-10, 20, 102, 2, 22, -10, 31]], cast: [{ c: 'exile-kneel', x: -26, y: 0, z: -4, h: 42, sw: 0.006, br: 0.006 }, { c: 'cradle', x: 24, y: 0, z: -8, h: 24, act: (a, t) => (a.rz = Math.sin(t * 1.9) * 0.05) }], key: { p: [80, 56, -20], t: [0, 0, 0], i: 1.15, r: 330, f: 120, fl: 0.25 }, amb: [0.07, 0.03, 0.03], fog: [140, 420, 0, 1], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-70, 0, -70], b1: [70, 100, 30] }] },
  'b1-4-rise': { set: 'crypt', dur: 6.5, tr: 'cut', cam: [[-10, 20, 102, 2, 22, -10, 31], [0, 70, 150, 0, 60, -20, 36]], cast: [{ c: 'exile-kneel', x: -26, y: 0, z: -4, h: 42, sw: 0.01, br: 0.006 }, { c: 'cradle', x: 24, y: 0, z: -8, h: 24, act: (a, t) => (a.rz = Math.sin(t * 1.9) * 0.05 * (1 - easeK(t, 1, 4))) }], key: { p: [24, 30, 0], t: [0, 10, 0], i: 1.25, r: 330, f: 140, fl: 0.1, sh: 0 }, amb: [0.08, 0.05, 0.03], fog: [140, 420, 0, 1], sky: { stars: 0 }, parts: [{ k: 'souls', b0: [-60, 0, -50], b1: [70, 130, 30], n: 190, v: [0, 26, 0] }] },
  /* the Kiln */
  'a4-1-level': {
    set: 'kiln', dur: 7.5, tr: 'black', cam: [[-150, 20, 120, -40, 46, -120, 38, 0.03], [10, 26, 140, 0, 56, -160, 38], [40, 34, 60, 10, 60, -190, 38, -0.02]],
    key: { p: [0, 70, -160], t: [0, 0, 60], i: 1.35, r: 460, f: 120, fl: 0.2 }, amb: [0.1, 0.03, 0.06], fog: [260, 640, 0, 1], sky: { stars: 0 }, lamps: [[-150, 50, -150, 170, 1.1, 0.25], [150, 50, -150, 170, 1.1, 0.25]],
    parts: [{ k: 'embers', b0: [-200, 0, -190], b1: [200, 190, 90], n: 240 }, { k: 'dust', b0: [-120, 0, -60], b1: [120, 140, 90] }], snd0: 'fire',
  },
  'a4-2-letter': { set: 'table', dur: 7, cam: [[-40, 44, 118, 6, 14, -20, 34], [20, 34, 92, 16, 14, -20, 32]], cast: [{ c: 'letter-table', x: -20, y: 0.5, z: 34, h: 30, rx: -1.2, br: 0 }, { c: 'candle-big', x: 44, y: 0, z: 6, h: 44, br: 0, act: (a, t) => (a.sy = 1 + Math.sin(t * 9) * 0.008) }], key: { p: [44, 46, 12], t: [-10, 0, 10], i: 1.2, r: 260, f: 130, fl: 0.24 }, amb: [0.08, 0.03, 0.02], fog: [300, 700, 0, 1], sky: { stars: 0 } },
  'a4-3-stub': { set: 'shaft', setO: { floor: 1 }, dur: 5.5, cam: [[20, 26, 74, 0, 10, 0, 32, 0.05], [-4, 12, 60, 0, 11, 0, 30]], cast: [{ c: 'stub-ground', x: 0, y: 0, z: 0, h: 24, br: 0 }], key: { p: [40, 90, 50], t: [0, 0, 0], i: 1, r: 330, f: 80 }, amb: [0.06, 0.03, 0.03], fog: [90, 300, 0, 1], sky: { stars: 0 }, parts: [{ k: 'embers', b0: [-60, 0, -40], b1: [60, 80, 40], n: 40 }] },
  /* the Saint */
  'b4-1-fall': {
    dur: 7, tr: 'black', cam: [[-46, 10, 118, 6, 2, 0, 30, -0.05], [0, 4, 128, 0, 2, 0, 30]],
    cast: PAN([58.1, 0, 0], ['saint-face', 0, { sw: 0.008, br: 0.004 }], ['gold-mask', 7, { act: (a, t) => { a.x = a.o.x - 14; a.y = a.o.y + 26; a.rz = 0.5; } }]),
    sky: { stars: 0 }, parts: [{ k: 'embers', b0: [-80, -50, -30], b1: [80, 60, 40], n: 50 }],
  },
  'b4-2-mask': { dur: 6, cam: [[0, 4, 128, 0, 2, 0, 30], [4, 2, 108, 2, 2, 0, 29, 0.03]], cast: PAN([58.1, 0, 0], ['saint-face', 0, { sw: 0.008, br: 0.004 }], ['gold-mask', 14, { act: (a, t) => { const q = Math.max(0, t - 0.9); a.x = a.o.x - 14 + 10 * easeK(t, 0.4, 1.6); a.y = a.o.y + 26 - q * q * 9; a.rz = 0.5 - q * 0.34; } }]), sky: { stars: 0 }, parts: [{ k: 'embers', b0: [-80, -50, -30], b1: [80, 60, 40], n: 60 }] },
  'b4-3-arms': { set: 'glory', dur: 6.5, cam: [[0, 20, 160, 0, 48, 0, 36], [0, 44, 124, 0, 50, 0, 34]], cast: [{ c: 'saint-arms', x: 0, y: 6, z: 0, h: 74, br: 0.006, sw: 0.01, act: (a, t) => (a.y = 2 + 6 * easeK(t, 0, 5)) }], key: { p: [0, 120, 100], t: [0, 0, 0], i: 1, r: 400, f: 80, sh: 0 }, amb: [0.1, 0.05, 0.05], fog: [600, 900, 0, 1], sky: { stars: 0 }, parts: [{ k: 'embers', b0: [-110, 0, -30], b1: [110, 150, 50], n: 90 }] },
  'b4-4-ghost': { set: 'shaft', setO: { floor: 1 }, dur: 7, cam: [[30, 10, 108, 0, 34, 0, 38, 0.04], [-6, 4, 108, 0, 54, -4, 56]], cast: [{ c: 'exile-up', x: 0, y: 0, z: 0, h: 42, sw: 0.02, act: (a, t) => (a.gone = 0.55 * easeK(t, 2, 3.4) * (1 - easeK(t, 4.6, 6))) }], key: { p: [0, 430, 30], t: [0, 0, 0], i: 1.25, r: 760, f: 40 }, amb: [0.03, 0.02, 0.03], fog: [160, 760, 0, 1], sky: { stars: 0 }, parts: [{ k: 'souls', b0: [-60, 0, -50], b1: [60, 240, 60], n: 120 }] },
  /* the Breach */
  'a5-1-level': {
    set: 'ribs', dur: 6.5, tr: 'black', cam: [[-60, 6, 150, 10, 30, -20, 38, -0.05], [20, 10, 130, 0, 70, -60, 42, 0.02]],
    cast: [{ c: 'exile-up', x: 10, y: 0, z: 34, h: 40, sw: 0.02 }], key: { d: [0.2, 0.6, -0.7], t: [0, 0, 0], s: 260, i: 0.9 }, amb: [0.14, 0.06, 0.04], fog: [240, 1000, 0, 1], sky: { stars: 0, hor: -0.1, cloud: [0.5, 1, 0.02, 1] }, wind: 1.4,
    parts: [{ k: 'ash', b0: [-160, 0, -140], b1: [160, 190, 110], n: 420, v: [5, 34, 0] }],
  },
  'a5-2-sky': {
    set: 'ribs', dur: 7.5, tr: 'black', cam: [[-60, 30, 170, 0, 40, -60, 40], [0, 14, 160, 0, 90, -100, 46]], cast: [{ c: 'eye-veins', x: 0, y: 120, z: -900, h: 420, face: 0, br: 0, sh: 0, act: (a, t) => (a.sy = 1 + 0.03 * Math.sin(t * 1.2)) }, { c: 'exile-small', x: -34, y: 0, z: 20, h: 36, sw: 0.03 }],
    key: { p: [0, 90, -260], t: [0, 0, 0], i: 1.1, r: 700, f: 90, fl: 0.15 }, amb: [0.09, 0.04, 0.03], fog: [340, 1200, 0, 1], sky: { stars: 0 }, wind: 1.6, parts: [{ k: 'ash', b0: [-200, 0, -160], b1: [200, 190, 100], v: [-8, 18, 0], n: 300 }, { k: 'embers', b0: [-240, 0, -200], b1: [240, 190, 60], n: 140 }],
  },
  'a5-3-window': { set: 'window', setO: { lit: 0 }, dur: 6.5, cam: [[10, 16, 88, 6, 16, -10, 31], [30, 30, 128, 0, 24, -10, 33]], cast: [{ c: 'ilse-sleep', x: -18, y: -8, z: 22, h: 34, br: 0.01 }, { c: 'stub-ground', x: 22, y: 0.5, z: 10, h: 10, br: 0 }], key: { p: [22, 16, 16], t: [-10, 6, 0], i: 0.95, r: 130, f: 140, fl: 0.35, sh: 0 }, amb: [0.1, 0.05, 0.02], fog: [240, 900, 0, 1], sky: { stars: 0.4, cloud: [0.5, 1, 0.01, 1], moon: [0, 0, 0, 0] } },
  /* the end of the war */
  'a6-1-field': {
    set: 'lastfield', dur: 7, tr: 'black', trT: 1, cam: [[-210, 16, 118, -60, 22, -80, 36, 0.03], [120, 22, 120, 40, 26, -100, 36, -0.02]], ease: 'lin',
    cast: [[-150, 0.5], [-90, 0.75], [-30, 0.95], [40, 1]].flatMap(([z, lit], r) => Array.from({ length: 9 }, (_, i) => ({ c: i & 1 ? 'skeleton-r' : 'skeleton-l', x: (i - 4) * 46 + (r & 1) * 22, y: 0, z: z + (i & 1) * 9, h: 25 + r * 1.5, lit, br: 0.004 }))),
    key: { d: [0.4, 0.8, 0.5], t: [0, 0, -40], s: 280, i: 1 }, amb: [0.09, 0.04, 0.03], fog: [230, 860, 0, 1], sky: RED_SKY, wind: 1, parts: [{ k: 'ash', b0: [-240, 0, -200], b1: [240, 160, 120], n: 240 }],
  },
  'a6-2-count': {
    set: 'lastfield', dur: 7.5, cam: [[-70, 60, 230, 0, 30, -40, 38], [-10, 14, 160, 0, 34, -20, 34]],
    cast: [{ c: 'count-sword', x: 0, y: 0, z: -20, h: 58, br: 0.005 }].concat([[-120, 0.55], [-60, 0.8], [30, 1]].flatMap(([z, lit], r) => [-3, -2, -1, 1, 2, 3].map(i => ({ c: i < 0 ? 'skeleton-l' : 'skeleton-r', x: i * 38 + Math.sign(i) * (14 + r * 8), y: 0, z: z + (Math.abs(i) & 1) * 12, h: 26, lit, br: 0.004 })))),
    key: { d: [0.4, 0.8, 0.5], t: [0, 0, -30], s: 260, i: 1 }, amb: [0.09, 0.04, 0.03], fog: [240, 860, 0, 1], sky: RED_SKY, wind: 1, parts: [{ k: 'ash', b0: [-200, 0, -200], b1: [200, 160, 120], n: 240 }],
  },
  'b5-1-fall': {
    set: 'lastfield', dur: 7, tr: 'black', cam: [[-40, 10, 150, 0, 34, -20, 34, -0.04], [14, 18, 112, 0, 38, -20, 33, 0.03]],
    cast: [{ c: 'count-sword', x: 0, y: 0, z: -20, h: 62, br: 0.003, act: (a, t) => { a.gone = 0.72 * easeK(t, 1.2, 6.5); a.x = t > 1 ? Math.sin(t * 34) * 0.5 : 0; a.rz = 0.03 * easeK(t, 1, 6); } }],
    key: { d: [0.4, 0.8, 0.5], t: [0, 0, -30], s: 260, i: 1 }, amb: [0.09, 0.04, 0.03], fog: [240, 860, 0, 1], sky: { stars: 0.3, hor: -0.1, cloud: [0.62, 1, 0.05, 0.8] }, wind: 1.6, hits: [[0.35, 'roar']], beats: [[1.2, S => ((S.jolt = 1.4), (S.flash = -0.5))], [3.4, S => (S.jolt = 1.2), 'boom']],
    parts: [{ k: 'ash', b0: [-160, 0, -120], b1: [160, 170, 90], n: 260, v: [20, 60, 0] }, { k: 'embers', b0: [-30, 0, -40], b1: [30, 70, 0], n: 120 }],
  },
  'b5-2-face': { dur: 6.5, cam: [[0, 6, 120, 0, 6, 0, 30], [0, 5, 94, 0, 6, 0, 28]], hand: 0.2, cast: PAN([58.1, 0, 0], ['count-face', 0, { br: 0.004 }]), sky: { stars: 0 }, parts: [{ k: 'ash', b0: [-80, -50, 6], b1: [80, 60, 40], n: 70 }] },
  'b5-3-crown': { set: 'lastfield', dur: 6, cam: [[-30, 34, 92, 0, 8, 20, 32, 0.06], [6, 12, 76, 0, 9, 20, 30]], cast: [{ c: 'crown-broken', x: 0, y: -0.5, z: 22, h: 18, br: 0 }], key: { d: [0.5, 0.7, 0.4], t: [0, 0, 0], s: 160, i: 0.95 }, amb: [0.1, 0.04, 0.03], fog: [180, 700, 0, 1], sky: { stars: 0.4 }, parts: [{ k: 'ash', b0: [-80, 0, -60], b1: [80, 70, 60], n: 120 }] },
  /* home */
  'e-1-dawn': {
    set: 'dawn', dur: 10, tr: 'black', trT: 1.6, cam: [[-60, 60, 180, 60, 60, -400, 40], [40, 100, 160, 90, 70, -420, 40]], key: { d: [-0.5, 0.42, -0.5], t: [80, 0, -380], s: 420, i: 1.1 }, amb: [0.16, 0.07, 0.03], fog: [600, 2400, 0, 0.8], line: [1, 1, 1500, 1], sky: { stars: 0.6, moon: [-0.3, 0.1, 0.11, 0], cloud: [0.42, 0.4, 0.006, 1.2] }, wind: 0.6,
    /* the sky goes from ink to paper */
    live: (S, t) => {
      const u = Cine.u(),
        k = easeK(t, 2.2, 7.5);
      u.uMoon.value.y = -0.02 + 0.13 * easeK(t, 0, 9);
      u.uSky.value.set(k * k * 0.98, Math.min(1, k * 1.5), -0.02, 0.6 * (1 - k));
      u.uFog.value.set(600, 2400, k > 0.5 ? 1 : 0, 0.8);
      u.uCloud.value.x = 0.42 * (1 - k * 0.6);
      u.uAmb.value.x = 0.16 + 0.2 * k;
    },
  },
  'e-2-door': { set: 'door', setO: { from: 0.06, to: 1.95, at: 1.4, t: 3 }, dur: 7, cam: [[34, 30, 150, 0, 40, -20, 34], [6, 32, 112, 0, 40, -20, 32]], cast: [{ c: 'ilse-door', x: -2, y: 4, z: -44, h: 50, br: 0.006 }], key: { p: [0, 60, -68], t: [0, 0, 60], i: 1.4, r: 330, f: 110 }, amb: [0.09, 0.05, 0.02], fog: [300, 700, 0, 1], sky: { stars: 0.6 } },
  'e-3-light': {
    dur: 6.5, cam: [[0, 4, 112, 0, 2, 0, 30], [4, 6, 78, 2, 6, 0, 28]], cast: PAN([55.4, 0, 0], ['fist-stub', 0, { act: (a, t) => { a.x = a.o.x - 16 * (1 - easeK(t, 0.2, 2.4)); } }], ['hand-candle', 6, { act: (a, t) => { a.x = a.o.x + 18 * (1 - easeK(t, 0.2, 2.4)); } }]), sky: { stars: 0 }, beats: [[2.5, S => (S.flash = 0.16)]], parts: [{ k: 'dust', b0: [-60, -40, 10], b1: [60, 50, 40], n: 90 }],
  },
  'e-4-embrace': { set: 'door', setO: { from: 1.95, to: 1.95 }, dur: 7, tr: 'black', cam: [[-20, 20, 96, 0, 34, -20, 32], [0, 40, 176, 0, 38, -20, 34]], cast: [{ c: 'embrace', x: 0, y: 3.4, z: -30, h: 48, br: 0.006, sw: 0.006 }], key: { p: [0, 60, -68], t: [0, 0, 60], i: 1.45, r: 360, f: 110 }, amb: [0.09, 0.05, 0.02], fog: [300, 700, 0, 1], sky: { stars: 0.6 }, parts: [{ k: 'dust', b0: [-40, 0, -20], b1: [40, 80, 70] }] },
  'e-5-window': {
    set: 'window', setO: { lit: 0 }, dur: 9, cam: [[14, 14, 74, 12, 14, -10, 30], [-10, 26, 130, 2, 26, -10, 34]], cast: [{ c: 'candle-sill', x: 4, y: 1, z: 8, h: 22, br: 0 }, { c: 'candle-sill', x: 24, y: 1, z: 10, h: 19, br: 0, flip: 1 }, { c: 'raven-sit', x: -26, y: 0, z: 8, h: 18, act: (a, t) => (a.rz = Math.max(0, Math.sin(t * 1.3 - 1)) * 0.08) }],
    key: { d: [-0.3, 0.5, -0.8], t: [0, 0, 0], s: 220, i: 0.7 }, amb: [0.2, 0.1, 0.03], fog: [240, 1400, 1, 0.8], sky: { top: 0.3, low: 1, hor: -0.05, stars: 0, moon: [0.06, 0.06, 0.09, 0], cloud: [0.44, 0.45, 0.006, 1.2] }, glow: 0.7, live: S => { const m = Cine.u().uMoon.value; m.y = -0.02 + 0.09 * easeK(S.t, 0, 8); },
  },
});

/* the picture for a line of the script: its own shot, or the dark behind a title card */
function shotFor(p) {
  if (p.shot) return p.shot;
  return SHOTS[p.id] || { dur: 6, cam: [[0, 0, 120, 0, 0, 0, 30]], cast: [], sky: { stars: 0 }, parts: [{ k: 'dust', b0: [-70, -50, 6], b1: [70, 50, 40] }] };
}
