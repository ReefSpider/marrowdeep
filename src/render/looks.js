'use strict';
/* ===== looks: what every region is made of and how it is lit =====
   One entry per region. Colours are picked against the mood boards (art/moodboard); the numbers are for tuning by eye.
     light  amb sky/bounce light on the scenery · spr the same on heroes and foes · key a sun, moon or fire: direction, colour
     sky    c top→horizon · cloud [amount, speed, cut, slope] lo/hi · moon [x, y, size, glow] col · wound [x, y, half width, half height] · stars
     fog    col, hot (near the horizon), start, dens, mist (0–1) + mistCol, glow
     grade  exp, con, sat, vig, lift (shadows' tint), gain (lights' tint), bloom
     ground, wall, plank, spike, water, props, gate: see level3d.js
     back   which backdrop (scenes.js) · rise how much the backdrop keeps up when you climb · wind */
const EARTH = { cap: 'earth', mat: MAT.soil, depth: 52, under: 'roots' };
const LOOK3 = {
  kesh: {
    back: 'kesh', wind: 0.9,
    light: { amb: [0.3, 0.2, 0.22], spr: [0.62, 0.5, 0.5], key: [-0.55, -0.35, -0.1], keyCol: [1.0, 0.42, 0.16] },
    sky: { c: ['#0b0812', '#2a1218', '#7a2a16', '#e0662a'], cloud: [0.95, 0.004, 0.42, 0.1], lo: '#1a0e14', hi: '#a03c1c', moon: [0.78, 0.13, 0.05, 0.6], moonCol: '#e8c8a0', stars: 0.5 },
    fog: { col: '#4a1e18', hot: '#c24e1e', start: 120, dens: 0.0011, mist: 0.22, mistCol: '#6a2a1a', glow: 0.9 },
    grade: { exp: 1.18, con: 1.16, sat: 1.0, vig: 1, lift: [0.02, 0.006, 0.02], gain: [1.08, 1, 0.92], bloom: 1.05 },
    ground: { mat: MAT.ashlar, col: ['#5a5054', '#544a50', '#60565a'], cap: 'slab', capCol: ['#6e6264', '#7a6c6a', '#665a5e'], capMat: MAT.flat, depth: 46, under: 'corbel', quoin: ['#6a5e60', '#5e5256'], relief: 0.1, rubble: 0.5 },
    props: { barrel: 3, crate: 3, rackspears: 3, sacks: 1, brazier: 2, wreck: 1 }, propRate: 0.76,
  },
  meadow: {
    back: 'meadow', wind: 1,
    light: { amb: [0.3, 0.27, 0.42], spr: [0.68, 0.6, 0.68], key: [0.62, -0.2, -0.35], keyCol: [1.12, 0.56, 0.28] },
    sky: { c: ['#11122a', '#3a274e', '#a5463c', '#f8ab58'], cloud: [0.95, 0.0025, 0.4, 0.16], lo: '#221630', hi: '#d8623a', moon: [0.24, 0.2, 0.045, 1], moonCol: '#ffe8c4', wound: [0.76, 0.27, 0.05, 0.006], stars: 0.35 },
    fog: { col: '#51374c', hot: '#e98f4e', start: 170, dens: 0.0006, mist: 0.3, mistCol: '#8a5450', glow: 0.8 },
    grade: { exp: 1.2, con: 1.12, sat: 1.04, vig: 0.9, lift: [0.02, 0.014, 0.038], gain: [1.04, 1, 0.95], bloom: 0.95 },
    ground: Object.assign({}, EARTH, { depth: 60, col: ['#5a4630', '#50402c', '#644e36'], capCol: ['#6e5a34', '#7c683c', '#665430'], root: '#33251a', relief: 0.12, reliefCol: ['#6a6052', '#5a5246'], tuft: { gap: [3, 7], n: [3, 6], h: [9, 24], cols: ['#a8863c', '#8a6a2e', '#c8a452', '#6a5a2c'], ear: '#d4b060', sway: 0.9, front: 0.1 } }),
    props: { hay: 2, sheaf: 4, fence: 4, grave: 2, wreck: 1, deadtree: 1, gallows: 0.5 }, propRate: 0.66,
  },
  fen: {
    back: 'fen', wind: 0.4,
    light: { amb: [0.17, 0.2, 0.24], spr: [0.52, 0.56, 0.58], key: [-0.3, -0.75, 0.3], keyCol: [0.44, 0.58, 0.6] },
    sky: { c: ['#0e0c18', '#241c34', '#3c3450', '#5a6a58'], cloud: [0.9, 0.003, 0.36, 0.1], lo: '#16142a', hi: '#5c5474', moon: [0.66, 0.15, 0.062, 1.2], moonCol: '#d8e4c8', wound: [0.2, 0.25, 0.07, 0.009], stars: 0.4 },
    fog: { col: '#2c3a3c', hot: '#5a7058', start: 60, dens: 0.0019, mist: 0.62, mistCol: '#5a7466', glow: 0.7 },
    grade: { exp: 1.2, con: 1.12, sat: 0.98, vig: 1.1, lift: [0.012, 0.014, 0.03], gain: [0.96, 1.04, 0.98], bloom: 1.05 },
    ground: Object.assign({}, EARTH, { col: ['#2c3024', '#262a20', '#333828'], capCol: ['#3a4a2a', '#46582e', '#324024'], root: '#1c1e18', relief: 0.1, reliefCol: ['#40443a', '#363a34'], tuft: { gap: [4, 10], n: [3, 6], h: [8, 22], cols: ['#4a6a34', '#6a8640', '#3a5030', '#58406a'], sway: 0.6, front: 0.12 } }),
    props: { reeds: 4, stump: 2, mushrooms: 3, boat: 1.4, grave: 1.4, skulls: 1, deadtree: 1.6 }, propRate: 0.6,
    plank: { col: ['#4a4034', '#3e362c', '#564a3a'] }, water: { top: '#2e4442', col: [0.2, 0.34, 0.3], foam: [0.55, 0.72, 0.58] },
  },
  ashes: {
    back: 'ashes', wind: 1.4,
    light: { amb: [0.5, 0.42, 0.34], spr: [0.8, 0.74, 0.66], key: [-0.5, -0.72, 0.36], keyCol: [0.82, 0.66, 0.42] },
    sky: { c: ['#8c6a4c', '#c09468', '#e2be8a', '#f2dcaa'], cloud: [0.7, 0.012, 0.46, 0.2], lo: '#a8815a', hi: '#f0d4a0', moon: [0.3, 0.16, 0.055, 1.4], moonCol: '#fff2cc', wound: [0.72, 0.18, 0.09, 0.014], stars: 0 },
    fog: { col: '#c89c6a', hot: '#eed09a', start: 90, dens: 0.0011, mist: 0.34, mistCol: '#e2c08c', glow: 0.7 },
    grade: { exp: 0.98, con: 1.18, sat: 0.92, vig: 0.95, lift: [0.03, 0.012, 0.016], gain: [1.04, 1, 0.93], bloom: 0.7 },
    ground: { cap: 'sand', mat: MAT.rock, k: 0.9, depth: 56, under: 'stal', col: ['#97794f', '#8a6e48', '#a48558'], capCol: ['#c4a472', '#d0b07c', '#b89868'], relief: 0.14, reliefCol: ['#a88c66', '#8c7452'], rubble: 0.7 },
    props: { ribs: 2, bones: 3, brokencol: 3, skulls: 2, pots: 2, wreck: 1.4 }, propRate: 0.64,
  },
  pass: {
    back: 'pass', wind: 1.5,
    light: { amb: [0.34, 0.39, 0.47], spr: [0.66, 0.72, 0.8], key: [0.72, -0.62, 0.34], keyCol: [0.62, 0.68, 0.76] },
    sky: { c: ['#2c3846', '#4c5e70', '#7a8e9e', '#a9bac4'], cloud: [0.95, 0.006, 0.36, 0.1], lo: '#3c4a58', hi: '#8ea0ac', wound: [0.68, 0.17, 0.12, 0.018], stars: 0 },
    fog: { col: '#6c7e8c', hot: '#98aab6', start: 120, dens: 0.00058, mist: 0.42, mistCol: '#8ea2b0', glow: 0.6 },
    grade: { exp: 1.08, con: 1.18, sat: 0.9, vig: 1, lift: [0.01, 0.016, 0.034], gain: [0.97, 1, 1.05], bloom: 0.8 },
    ground: { cap: 'snow', mat: MAT.rock, depth: 52, under: 'ice', col: ['#474f5a', '#3f4650', '#505964'], capCol: ['#bccad4', '#a9bac6', '#cbd7df'], relief: 0.13, reliefCol: ['#5a636e', '#4a525c'] },
    props: { boulders: 3, cairn: 3, shrineflag: 3, grave: 1, bones: 1 }, propRate: 0.66,
    plank: { col: ['#5a4a3e', '#4c3e34', '#665446'] },
  },
  fort: {
    back: 'fort', wind: 1.1,
    light: { amb: [0.24, 0.28, 0.38], spr: [0.56, 0.6, 0.72], key: [-0.72, -0.6, 0.36], keyCol: [0.5, 0.58, 0.78] },
    sky: { c: ['#070912', '#121828', '#26304a', '#46546e'], cloud: [0.8, 0.005, 0.46, 0.1], lo: '#0e1322', hi: '#465470', moon: [0.2, 0.14, 0.055, 1.2], moonCol: '#e4ecff', wound: [0.62, 0.16, 0.17, 0.026], stars: 1 },
    fog: { col: '#28324a', hot: '#5c5a70', start: 150, dens: 0.0007, mist: 0.34, mistCol: '#5c6c8a', glow: 0.6 },
    grade: { exp: 1.12, con: 1.16, sat: 0.96, vig: 1, lift: [0.008, 0.01, 0.034], gain: [1, 1, 1.05], bloom: 0.9 },
    ground: { cap: 'snow', mat: MAT.ashlar, depth: 50, under: 'corbel', col: ['#54525c', '#4c4a54', '#5e5c66'], capCol: ['#a4b2c6', '#94a3b8', '#b4c0d2'], quoin: ['#66646e', '#5a5862'], relief: 0.1 },
    props: { brazier: 4, barrel: 2, crate: 2, rackspears: 2, sacks: 2 }, propRate: 0.66,
    wall: { mat: MAT.ashlar, col: ['#454450', '#3e3d48'], trim: '#5c5a66', pillar: 'pier', beam: '#2e2620', bays: { solid: 3, window: 2, open: 2, banner: 1.4, shields: 1.2 }, banner: ['#54586a', '#6a2a2c'] },
  },
  villages: {
    back: 'villages', wind: 0.8,
    light: { amb: [0.3, 0.22, 0.28], spr: [0.66, 0.54, 0.58], key: [-0.6, -0.3, 0.3], keyCol: [0.9, 0.46, 0.24] },
    sky: { c: ['#1c1226', '#4a2440', '#b4523c', '#f8b05c'], cloud: [0.9, 0.003, 0.42, 0.14], lo: '#34182c', hi: '#e0744a', moon: [0.8, 0.22, 0.05, 1], moonCol: '#fff0c8', wound: [0.3, 0.17, 0.15, 0.022], stars: 0.5 },
    fog: { col: '#6e3640', hot: '#ee9452', start: 130, dens: 0.0008, mist: 0.28, mistCol: '#b0604a', glow: 0.8 },
    grade: { exp: 1.14, con: 1.14, sat: 1.04, vig: 1, lift: [0.026, 0.008, 0.03], gain: [1.06, 1, 0.93], bloom: 1.05 },
    ground: Object.assign({}, EARTH, { col: ['#5a4030', '#52392c', '#644836'], capCol: ['#7a6236', '#8a703e', '#6c5630'], relief: 0.1, reliefCol: ['#6e6254', '#5e5448'], tuft: { gap: [4, 9], n: [2, 5], h: [7, 16], cols: ['#b48c40', '#94702e', '#d0a854', '#6e6a34'], sway: 0.7, front: 0.1 } }),
    props: { hay: 2, sheaf: 3, barrel: 2, crate: 2, stall: 2, fence: 2, sign: 1.4, pots: 1 }, propRate: 0.64,
  },
  slums: {
    back: 'slums', wind: 0.4,
    light: { amb: [0.24, 0.22, 0.18], spr: [0.6, 0.56, 0.48], key: [0.2, -0.8, 0.4], keyCol: [0.36, 0.34, 0.24] },
    sky: { c: ['#12110e', '#26241c', '#4a4630', '#7a7046'], cloud: [0.95, 0.004, 0.34, 0], lo: '#1c1a14', hi: '#5e583e', wound: [0.5, 0.11, 0.05, 0.007], stars: 0 },
    fog: { col: '#3c3826', hot: '#7a6c3e', start: 40, dens: 0.0021, mist: 0.46, mistCol: '#5e5a38', glow: 0.7 },
    grade: { exp: 1.24, con: 1.14, sat: 0.96, vig: 1.15, lift: [0.018, 0.014, 0.012], gain: [1.04, 1.02, 0.9], bloom: 1.15 },
    ground: { cap: 'cobble', mat: MAT.brick, depth: 48, under: 'beams', beam: '#33281e', col: ['#4c4030', '#44392c', '#544736'], capCol: ['#5e5646', '#544c3e', '#68604c'], quoin: ['#5c5240', '#4e4636'], relief: 0.12, rubble: 0.8 },
    wall: { mat: MAT.plaster, col: ['#4a4030', '#40382c', '#52483a'], trim: '#332a20', beam: '#30261c', pillar: 'post', bays: { open: 1.6, shutter: 3.4, halfbeam: 2, rags: 1.4, door: 1, solid: 0.6 }, lit: 0.5, shut: ['#4c5038', '#5a4030', '#3c4644'], banner: ['#5a5236', '#4a3a30'] },
    props: { barrel: 3, crate: 3, washing: 3, sacks: 2, pots: 2, ladder: 1, skulls: 0.5 }, propRate: 0.6,
    plank: { col: ['#5a4632', '#4a3a2a', '#66503a'] }, water: { top: '#3c4028', col: [0.26, 0.3, 0.14], foam: [0.6, 0.62, 0.36] },
  },
  oldcity: {
    back: 'oldcity', wind: 0.3,
    light: { amb: [0.22, 0.24, 0.34], spr: [0.56, 0.58, 0.7], key: [0.66, -0.62, 0.42], keyCol: [0.5, 0.56, 0.78] },
    sky: { c: ['#080a16', '#141a30', '#2a3452', '#56608a'], cloud: [0.75, 0.003, 0.48, 0.1], lo: '#101428', hi: '#4c5880', moon: [0.76, 0.15, 0.06, 1.2], moonCol: '#f0ecd8', wound: [0.24, 0.14, 0.09, 0.014], stars: 1 },
    fog: { col: '#2c3550', hot: '#6c6484', start: 90, dens: 0.0009, mist: 0.34, mistCol: '#55608a', glow: 0.6 },
    grade: { exp: 1.2, con: 1.13, sat: 1.02, vig: 1, lift: [0.01, 0.01, 0.036], gain: [1.03, 1, 1.02], bloom: 1.15 },
    ground: { cap: 'cobble', mat: MAT.ashlar, depth: 52, under: 'corbel', col: ['#5c5a62', '#54525a', '#66646c'], capCol: ['#7a7680', '#6c6872', '#86828a'], quoin: ['#76727a', '#686470'], relief: 0.1 },
    wall: { mat: MAT.plaster, col: ['#8c826e', '#7e7666', '#968a74'], trim: '#5a5650', beam: '#33261e', pillar: 'post', bays: { shutter: 4, halfbeam: 1.6, open: 1.6, arch: 1.4, door: 1, portrait: 0.6 }, lit: 0.66, shut: ['#3c5560', '#6a3a30', '#4c5a44'] },
    props: { lamppost: 4, stall: 3, crate: 1.4, barrel: 1.4, sign: 2, pots: 1.4 }, propRate: 0.62,
  },
  royal: {
    back: 'royal', wind: 0.1, indoor: 0.5,
    light: { amb: [0.27, 0.17, 0.18], spr: [0.62, 0.5, 0.5], key: [0.1, -0.7, 0.7], keyCol: [0.34, 0.2, 0.16] },
    sky: { c: ['#12060c', '#34101a', '#7a1e22', '#d0482e'], cloud: [0.8, 0.003, 0.44, 0.1], lo: '#22090f', hi: '#98302a', moon: [0.5, 0.16, 0.05, 1], moonCol: '#ffd8b0', stars: 0.4 },
    fog: { col: '#4a1820', hot: '#b84430', start: 60, dens: 0.0012, mist: 0.12, mistCol: '#7a2c2c', glow: 0.7 },
    grade: { exp: 1.24, con: 1.15, sat: 1.04, vig: 1.1, lift: [0.024, 0.004, 0.014], gain: [1.07, 0.99, 0.9], bloom: 1.2 },
    ground: { cap: 'marble', mat: MAT.ashlar, depth: 54, under: 'corbel', col: ['#4c2c30', '#44262c', '#543238'], capCol: ['#7a5a58', '#6c4c4e', '#866460'], trim: '#b08a3c', quoin: ['#6a4444', '#5c3a3c'], relief: 0.06 },
    wall: { mat: MAT.damask, k: 0.5, col: ['#6a1c26', '#5e1822'], trim: '#a07c38', pillar: 'column', pillarCol: '#7c5c50', bays: { solid: 1, tall: 2.4, portrait: 2.4, banner: 1.2, niche: 0.6 }, banner: ['#7a1a22', '#a07c38'], bar: '#6a4c24', pointed: 0 },
    props: { candelabra: 4, table: 2.4, statue: 2, armour: 2.4 }, propRate: 0.6,
    plank: { col: ['#6a4230', '#5a3628', '#784c38'], iron: '#8a6c34' },
  },
  bridge: {
    back: 'bridge', wind: 1.2,
    light: { amb: [0.25, 0.21, 0.31], spr: [0.62, 0.55, 0.64], key: [-0.5, -0.55, 0.42], keyCol: [0.62, 0.3, 0.3] },
    sky: { c: ['#0b0812', '#241326', '#6c1e2c', '#d8452e'], cloud: [0.95, 0.005, 0.4, 0.14], lo: '#170d1a', hi: '#8c2c30', wound: [0.62, 0.17, 0.25, 0.042], stars: 0.3 },
    fog: { col: '#3c2234', hot: '#b0483c', start: 160, dens: 0.0007, mist: 0.24, mistCol: '#6a3444', glow: 0.8 },
    grade: { exp: 1.22, con: 1.16, sat: 1.0, vig: 1.05, lift: [0.014, 0.006, 0.026], gain: [1.05, 0.99, 0.97], bloom: 1.1 },
    ground: { cap: 'slab', mat: MAT.ashlar, depth: 50, under: 'corbel', col: ['#4a444c', '#423c44', '#544e56'], capCol: ['#686068', '#5a525c', '#746c72'], quoin: ['#5e5660', '#524a54'], relief: 0.1, rubble: 0.4 },
    props: { brazier: 3, wreck: 1.4, rackspears: 2, bones: 1.4, statue: 1 }, propRate: 0.72,
  },
  hell: {
    back: 'hell', wind: 0.3, indoor: 0.7, rise: 0.5,
    light: { amb: [0.27, 0.21, 0.27], spr: [0.66, 0.55, 0.56], key: [0.1, 0.8, 0.4], keyCol: [0.8, 0.28, 0.1] },
    sky: { c: ['#0c0406', '#2a0a0a', '#6a1c10', '#e0521c'], cloud: [0.8, 0.008, 0.4, 0.1], lo: '#1a0808', hi: '#8c2a14', stars: 0 },
    fog: { col: '#4c1812', hot: '#d24e1c', start: 50, dens: 0.0011, mist: 0.24, mistCol: '#8c2e18', glow: 0.8 },
    grade: { exp: 1.24, con: 1.17, sat: 1.0, vig: 1.15, lift: [0.024, 0.004, 0.012], gain: [1.08, 0.97, 0.88], bloom: 1.2 },
    ground: { cap: 'slab', mat: MAT.brick, depth: 50, under: 'stal', col: ['#50444a', '#463c42', '#5a4c52'], capCol: ['#75666a', '#68595e', '#827278'], quoin: ['#65565c', '#574a50'], relief: 0.14, rubble: 0.8 },
    wall: { mat: MAT.brick, col: ['#463a42', '#3e343b'], trim: '#64545c', pillar: 'pier', bays: { solid: 1.4, open: 2.4, chains: 1.6, niche: 1.2, ossuary: 1.6, arch: 1.4 }, pointed: 1 },
    props: { cage: 2, bones: 3, skulls: 3, hook: 2.4, coffin: 2, brazier: 1.6 }, propRate: 0.6,
    spike: { col: '#9a8c7a' }, plank: { col: ['#4a342a', '#3e2a22', '#563e32'] },
  },
  kiln: {
    back: 'kiln', wind: 0.2, indoor: 0.7, rise: 0.5,
    light: { amb: [0.28, 0.21, 0.22], spr: [0.68, 0.55, 0.5], key: [0, 0.8, 0.5], keyCol: [0.85, 0.34, 0.12] },
    sky: { c: ['#10060a', '#2c0c0c', '#74260f', '#f0701e'], cloud: [0.7, 0.01, 0.42, 0.1], lo: '#1c0a0a', hi: '#9a3a16', stars: 0 },
    fog: { col: '#54200f', hot: '#e4641e', start: 50, dens: 0.0011, mist: 0.2, mistCol: '#9a4218', glow: 0.9 },
    grade: { exp: 1.22, con: 1.17, sat: 1.0, vig: 1.1, lift: [0.024, 0.006, 0.01], gain: [1.08, 0.98, 0.87], bloom: 1.25 },
    ground: { cap: 'slab', mat: MAT.brick, depth: 50, under: 'corbel', col: ['#5a4844', '#50403d', '#64504b'], capCol: ['#7e6a62', '#705c55', '#8a756c'], quoin: ['#6e5a53', '#604e48'], relief: 0.12, rubble: 0.6 },
    wall: { mat: MAT.brick, col: ['#4c3d3b', '#433634'], trim: '#6a5650', pillar: 'pier', bays: { solid: 1, furnace: 2, open: 1.4, pipes: 1.4, niche: 1.6, arch: 1 } },
    props: { crucible: 3, statue: 2, crate: 1, hook: 2, bones: 2, barrel: 1 }, propRate: 0.62,
    plank: { col: ['#4c3a34', '#40302c', '#58443c'], iron: '#4a3c38' },
  },
  breach: {
    back: 'breach', wind: 1.2, indoor: 0.4, rise: 0.4,
    light: { amb: [0.26, 0.2, 0.2], spr: [0.62, 0.54, 0.52], key: [0.2, -0.85, 0.3], keyCol: [0.7, 0.36, 0.2] },
    sky: { c: ['#1a0c10', '#4a1a18', '#a84022', '#f29044'], cloud: [0.95, 0.01, 0.38, 0.1], lo: '#2a1012', hi: '#c8582c', wound: [0.5, 0.13, 0.14, 0.024], stars: 0 },
    fog: { col: '#5e2e24', hot: '#d8733a', start: 80, dens: 0.0009, mist: 0.32, mistCol: '#8c4a32', glow: 0.7 },
    grade: { exp: 1.16, con: 1.16, sat: 0.96, vig: 1.05, lift: [0.02, 0.01, 0.018], gain: [1.05, 0.99, 0.92], bloom: 1 },
    ground: { cap: 'slab', mat: MAT.bone, depth: 50, under: 'stal', col: ['#6a5c4e', '#5e5246', '#746656'], capCol: ['#7c6c5c', '#6e5e50', '#8a7a68'], quoin: ['#74665a', '#665a4e'], relief: 0.1, rubble: 1 },
    wall: { mat: MAT.ashlar, col: ['#443838', '#3c3132'], trim: '#5e4e4a', pillar: 'column', bays: { open: 3.4, arch: 1.6, ossuary: 1.4, solid: 0.6, niche: 1 }, pointed: 1 },
    props: { brokencol: 3, bones: 3, skulls: 3, grave: 1.6, coffin: 1.6, boulders: 1 }, propRate: 0.6,
  },
  cathedral: {
    back: 'cathedral', wind: 0.1, indoor: 0.6,
    light: { amb: [0.2, 0.2, 0.28], spr: [0.56, 0.54, 0.62], key: [0.2, -0.8, 0.5], keyCol: [0.32, 0.3, 0.42] },
    sky: { c: ['#07060e', '#14121f', '#262238', '#3c3654'], stars: 0 },
    fog: { col: '#22203a', hot: '#54406a', start: 80, dens: 0.0012, mist: 0.2, mistCol: '#4c4470', glow: 0.5 },
    grade: { exp: 1.26, con: 1.15, sat: 1.04, vig: 1.1, lift: [0.012, 0.008, 0.03], gain: [1.04, 1, 1], bloom: 1.3 },
    ground: { cap: 'marble', mat: MAT.ashlar, depth: 54, under: 'corbel', col: ['#46444e', '#3e3c46', '#504e58'], capCol: ['#6c6a74', '#5e5c66', '#7a7882'], trim: '#8a7448', quoin: ['#5c5a64', '#504e58'], relief: 0.06 },
    props: { pew: 5, candelabra: 3, statue: 2, candles: 2 }, propRate: 0.6,
  },
  garden: {
    back: 'garden', wind: 0.5,
    light: { amb: [0.34, 0.4, 0.48], spr: [0.72, 0.78, 0.86], key: [-0.3, -0.8, 0.4], keyCol: [0.44, 0.5, 0.6] },
    sky: { c: ['#101a30', '#28405c', '#5c7c94', '#c0cede'], cloud: [0.7, 0.002, 0.5, 0.1], lo: '#22344c', hi: '#8ca6bc', moon: [0.62, 0.17, 0.1, 1.4], moonCol: '#fffaf0', stars: 1 },
    fog: { col: '#4c6878', hot: '#b8c4d0', start: 90, dens: 0.0011, mist: 0.6, mistCol: '#9cb4c4', glow: 0.5 },
    grade: { exp: 1.08, con: 1.08, sat: 0.94, vig: 0.9, lift: [0.01, 0.016, 0.034], gain: [1, 1, 1.04], bloom: 1.2 },
    ground: Object.assign({}, EARTH, { col: ['#3c4644', '#34403e', '#46504c'], capCol: ['#54706a', '#628078', '#48625c'], tuft: { gap: [3, 8], n: [3, 6], h: [6, 14], cols: ['#7ca094', '#a0c0b0', '#5c8076', '#d8b0c4'], sway: 0.5, front: 0.12 } }),
    props: { grave: 2, statue: 1, mushrooms: 2, cairn: 2 }, propRate: 0.7,
  },
  spire: {
    back: 'spire', wind: 1.2,
    light: { amb: [0.24, 0.22, 0.28], spr: [0.6, 0.56, 0.62], key: [0.4, -0.6, 0.4], keyCol: [0.5, 0.42, 0.46] },
    sky: { c: ['#100e1c', '#2a2438', '#5c4a5c', '#b08a78'], cloud: [0.95, 0.008, 0.38, 0.1], lo: '#1e1a2c', hi: '#8c7280', moon: [0.3, 0.16, 0.06, 1.1], moonCol: '#f4e6d0', stars: 0.8 },
    fog: { col: '#4a4256', hot: '#9c7c78', start: 90, dens: 0.0009, mist: 0.5, mistCol: '#7c6e84', glow: 0.6 },
    grade: { exp: 1.18, con: 1.14, sat: 0.96, vig: 1, lift: [0.016, 0.01, 0.028], gain: [1.03, 1, 0.98], bloom: 1 },
    ground: { cap: 'wood', mat: MAT.plank, depth: 50, under: 'beams', beam: '#33271e', col: ['#4c3c30', '#44362b', '#564436'], capCol: ['#6a523c', '#5c4634', '#765c44'], relief: 0 },
    props: { crate: 2, barrel: 2, bones: 3, skulls: 2, cage: 2, sacks: 2 }, propRate: 0.6,
  },
};
/* the bosses' own places: their region's look, with what is different about them (scenes-bosses.js builds them) */
const like = (name, o) => {
  const out = Object.assign({}, LOOK3[name]);
  for (const k in o) out[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && k !== 'props' ? Object.assign({}, out[k], o[k]) : o[k];
  return out;
};
Object.assign(LOOK3, {
  odo: like('meadow', { back: 'gallowsroad' }),
  sisters: like('fen', { back: 'sisterspool' }),
  preacher: like('ashes', { back: 'church', fog: { mist: 0.22 } }),
  merrow: like('pass', { back: 'blackcamp', wind: 1.8, fog: { mist: 0.2, dens: 0.0009 }, light: { amb: [0.28, 0.33, 0.42], spr: [0.7, 0.76, 0.84] }, grade: { exp: 1.02, con: 1.22 } }),
  piet: like('fort', { back: 'lastgate' }),
  brann: like('villages', { back: 'siege', fog: { col: '#4c3450', hot: '#d8784a' }, light: { amb: [0.28, 0.23, 0.33] } }),
  tithe: like('slums', {
    back: 'vault', wind: 0, indoor: 0.7, wall: null, props: { crate: 3, barrel: 2, sacks: 2, candelabra: 1 },
    light: { amb: [0.34, 0.26, 0.18], spr: [0.66, 0.56, 0.44], key: [0.2, -0.6, 0.7], keyCol: [0.4, 0.28, 0.14] },
    fog: { col: '#241a12', hot: '#5a3c1c', start: 260, dens: 0.0011, mist: 0.06, mistCol: '#6a4c26', glow: 0.5 },
    grade: { exp: 1.2, con: 1.16, sat: 1.04, vig: 1.15, lift: [0.014, 0.008, 0.012], gain: [1.08, 1, 0.86], bloom: 1.2 },
  }),
  choir: like('cathedral', { back: 'rosechoir', light: { amb: [0.27, 0.25, 0.34], spr: [0.62, 0.58, 0.68] } }),
  rook: like('bridge', { back: 'span' }),
  gideon: like('bridge', { back: 'pikes' }),
  mother: like('hell', { back: 'cradle', wall: null, rise: 0.86, light: { amb: [0.3, 0.2, 0.2], spr: [0.68, 0.54, 0.5] }, fog: { col: '#341a20', hot: '#8c4030' } }),
  saint: like('kiln', { back: 'furnace', wall: null, rise: 0.86, light: { amb: [0.34, 0.2, 0.16], spr: [0.7, 0.54, 0.46] } }),
  count: like('bridge', {
    back: 'throne', wind: 1.4,
    sky: { c: ['#0c050c', '#2c0c1a', '#7c1422', '#e03a2c'], cloud: [0.95, 0.012, 0.4, 0.14], lo: '#1c0812', hi: '#a82428', wound: [0.5, 0.2, 0.36, 0.075], stars: 0 },
    light: { amb: [0.3, 0.25, 0.35], spr: [0.68, 0.6, 0.68], key: [0.4, -0.62, 0.42], keyCol: [0.8, 0.32, 0.28] },
    fog: { col: '#3e2030', hot: '#c8402e', start: 240, dens: 0.0006, mist: 0.18, mistCol: '#6a2a36', glow: 0.9 },
  }),
});
const LOOK_BY_ID = { wall: 'kesh', ossuary: 'hell', kiln: 'kiln', breach: 'breach', crowspire: 'spire', cabin: 'cabin', garden: 'garden', hollow: 'garden' };
const look3Name = def => (def.look3 && LOOK3[def.look3] ? def.look3 : LOOK_BY_ID[def.id] || (def.boss && LOOK3[def.boss] ? def.boss : '') || (LOOK3[def.look] ? def.look : { bone: 'breach', water: 'cathedral', debt: 'slums', fire: 'kiln', ash: 'breach', war: 'kesh' }[def.env] || 'breach'));

const Looks = {
  cur: null,
  name: '',
  /* light, sky and colour for a look; `Lv` only for things that depend on the level's size */
  apply(look) {
    const u = Render.u,
      f = Render.uf,
      V = (t, a) => t.value.set(...rgb01(a)),
      l = look.light,
      s = look.sky,
      g = look.fog,
      q = look.grade;
    u.uAmb.value.set(...l.amb);
    u.uAmbS.value.set(...l.spr);
    u.uKeyDir.value.set(...l.key).normalize();
    u.uKeyCol.value.set(...l.keyCol);
    s.c.forEach((c, i) => u.uSky.value[i].set(...rgb01(c)));
    u.uCloud.value.set(...(s.cloud || [0, 0, 0.5, 0]));
    V(u.uCloudLo, s.lo || '#000000');
    V(u.uCloudHi, s.hi || '#444444');
    u.uMoon.value.set(...(s.moon || [0, 0, 0, 0]));
    V(u.uMoonCol, s.moonCol || '#ffffff');
    u.uWound.value.set(...(s.wound || [0, 0, 0, 0]));
    u.uStars.value = s.stars || 0;
    u.uHorizon.value = (H / 2 - Render.lift) / H + 0.03;
    V(u.uFogCol, g.col);
    V(u.uFogHot, g.hot);
    V(u.uMist, g.mistCol || g.col);
    u.uFog.value.set(g.start, g.dens, g.mist, g.glow);
    u.uDepth.value = look.ground.depth || 48;
    u.uIndoor.value = look.indoor || 0;
    const w = look.water || {};
    u.uWater.value.set(...(w.col || [0.2, 0.34, 0.38]));
    u.uFoam.value.set(...(w.foam || [0.62, 0.78, 0.8]));
    f.uLift.value.set(...q.lift);
    f.uGain.value.set(...q.gain);
    f.uGrade.value.set(q.exp, q.con, q.sat, q.vig);
    f.uBloom.value = q.bloom == null ? 0.9 : q.bloom;
    Render.mu.uWind.value = look.wind || 0;
    this.cur = look;
  },
  /* build everything 3D for a level that has just been made */
  level(Lv) {
    const name = look3Name(Lv.def),
      look = LOOK3[name];
    this.name = name;
    disposeGroup(Render.world);
    Render.distanceField(Lv);
    if (!look.back) disposeGroup(Render.backdrop);
    this.apply(look);
    Weather.set(name);
    for (const g of Level3D.build(Lv, look)) if (g.i.length) Render.world.add(g.mesh());
    if (look.back) Backdrops.build(look.back, Render.backdrop, Lv, look);
    looksLevel(Lv);
  },
};
/* a level's 3D has just been built: others hook this to add to Render.world */
function looksLevel(Lv) {}
