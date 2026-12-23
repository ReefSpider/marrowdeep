'use strict';
/* ===== The dead and the damned: every foe that walks on two legs =====
   FOE says who they are (build, clothes, head, weapon). foePose() turns the state the fight put them in into a stance.
   They ease from pose to pose, so a wind-up is a real heave and a strike is a snap. */
const FOE_WIND = new Set(['wind', 'cast', 'aim', 'draw', 'tele', 'raise', 'swell', 'brace', 'spit', 'coil']),
  FOE_HIT = new Set(['thrust', 'combo', 'cut', 'bash', 'lunge', 'slash', 'strike', 'charge', 'slam', 'swing', 'chop', 'claw', 'swipe', 'lash', 'hit', 'flurry', 'sweep', 'pounce', 'leap', 'burst', 'rush', 'drag', 'grab', 'chain', 'lurch', 'dash', 'dive', 'swoop']);

/* what each entity remembers between frames */
function figMem(e) {
  let a = e._fig;
  if (!a) a = e._fig = { t: time, st: e.state, t0: time - 9, k: {}, dt: 0 };
  if (a.st !== e.state) {
    a.st = e.state;
    a.t0 = time;
  }
  a.dt = clamp(time - a.t, 0, 0.1);
  a.t = time;
  a.age = time - a.t0;
  return a;
}
function figEase(a, key, v, rate) {
  const c = a.k[key];
  return (a.k[key] = c == null ? v : c + (v - c) * Math.min(1, a.dt * rate));
}

/* ---------- who they are ---------- */
/* build: h height, b breadth, hunch, arm; body: bare rags robe gambeson mail plate bones; move: cut slam thrust claw cast throw bow */
const FOE = {
  ghoul: { h: 25, b: 0.92, hunch: 0.85, arm: 0.2, skin: '#8b9270', body: 'bare', cloth: '#4a4034', head: 'ghoul', move: 'claw', weapon: 'claws', eye: '#ff5030', crouch: 0.86 },
  husk: { h: 27, b: 1.05, skin: '#4a3f3a', body: 'mail', cloth: '#5b4a3e', metal: '#5d5a58', head: 'barbute', move: 'thrust', weapon: 'spear', shield: 'round', steel: 'rust', eye: '#ff8a3a', tab: '#3c2a26', legs: 'cloth' },
  brute: { h: 36, b: 1.55, hd: 0.82, hunch: 0.25, skin: '#8d7359', body: 'bare', cloth: '#4e3a2a', head: 'horned', move: 'slam', weapon: 'cleaver', big: 1.5, apron: '#8a7a5a', eye: '#ff5030', belly: 1 },
  archer: { h: 25, b: 0.86, body: 'bones', cloth: '#4d5546', head: 'skullhood', move: 'bow', weapon: 'bow', eye: '#ff5030' },
  hanged: { h: 29, b: 0.9, skin: '#9a9077', body: 'rags', cloth: '#5f5347', head: 'sack', move: 'claw', eye: '#ffd0a0', hang: 1, neck: 0.085 },
  witch: { h: 26, b: 0.88, hunch: 0.35, skin: '#a39d80', body: 'robe', cloth: '#43354c', head: 'witch', move: 'cast', weapon: 'staff', top: 'lamp', glow: '#a4ffb4', eye: '#d2ffe0', float: 1 },
  penitent: { h: 27, b: 0.98, skin: '#b28b6d', body: 'bare', cloth: '#5e3a34', head: 'cone', coneCol: '#8b3a30', move: 'cut', weapon: 'flail', eye: '#ffd0a0', scars: 1 },
  knight: { h: 31, b: 1.16, skin: '#8c3a34', body: 'plate', metal: '#6f7378', cloth: '#5d2226', head: 'great', move: 'cut', weapon: 'great', eye: '#ff3a2a', cape: '#6a1f22', gore: 1 },
  nun: { h: 27, b: 0.86, skin: '#d2c6aa', body: 'robe', cloth: '#24222b', head: 'nun', move: 'cast', weapon: 'sickle', eye: null, rosary: 1 },
  debtor: { h: 23, b: 0.95, hunch: 0.8, skin: '#c49a4a', body: 'rags', cloth: '#7a6238', head: 'gilded', move: 'claw', weapon: null, sack: 1, eye: '#fff0b0' },
  lurker: { h: 26, b: 0.82, hunch: 0.62, arm: 0.21, skin: '#847684', body: 'rags', cloth: '#352c3a', head: 'hood', move: 'claw', weapon: 'claws', eye: '#ff4a40', crouch: 0.86 },
  bonecaller: { h: 28, b: 0.92, hunch: 0.2, skin: '#c4b896', body: 'robe', cloth: '#46543f', head: 'skullhood', move: 'cast', weapon: 'staff', top: 'skull', eye: '#9cff9a', bones: 1 },
  warden: { h: 33, b: 1.3, body: 'plate', metal: '#5f6066', cloth: '#5a4c3a', head: 'great', move: 'slam', weapon: 'mace', shield: 'tower', eye: '#ffb050', keys: 1 },
  scarecrow: { h: 33, b: 0.95, body: 'rags', cloth: '#5d6245', skin: '#a8905a', head: 'sack', move: 'post', straw: 1, eye: null },
  fenhag: { h: 27, b: 0.86, hunch: 0.72, arm: 0.2, skin: '#8b9b70', body: 'robe', cloth: '#3b3242', head: 'hag', move: 'claw', weapon: 'claws', eye: '#b8ff70' },
  drowner: { h: 26, b: 1.0, hunch: 0.5, arm: 0.19, skin: '#7f9a86', body: 'rags', cloth: '#33473f', head: 'weed', move: 'claw', weapon: 'claws', eye: '#dfffe8', weeds: 1 },
  buried: { h: 27, b: 1.0, body: 'mail', metal: '#6b5748', cloth: '#5e4d3a', skin: '#bcae8a', head: 'sallet', move: 'thrust', weapon: 'spear', steel: 'rust', eye: '#ffb060', tab: '#4a3b2c', dirt: 1 },
  hermit: { h: 27, b: 0.92, hunch: 0.42, skin: '#a89c84', body: 'robe', cloth: '#4c565e', head: 'goat', move: 'cast', weapon: 'staff', top: 'goat', eye: '#9fd8ff', fur: '#6e6a60' },
  footman: { h: 29, b: 1.08, body: 'mail', metal: '#747a7e', cloth: '#4f5653', head: 'barbute', move: 'cut', weapon: 'sword', shield: 'heater', eye: '#ff4a30', tab: '#4d2a2a' },
  pikeman: { h: 29, b: 1.04, body: 'gambeson', metal: '#7a8084', cloth: '#5c6153', head: 'kettle', move: 'thrust', weapon: 'pike', eye: '#ff4a30', aventail: 1 },
  zealot: { h: 27, b: 0.95, body: 'robe', cloth: '#6b4f2f', skin: '#b39a78', head: 'hood', move: 'throw', weapon: 'lantern', eye: '#ffb050', cord: 1 },
  villager: { h: 25, b: 0.98, hunch: 0.15, body: 'gambeson', cloth: '#6d5a40', skin: '#b3937a', head: 'cowl', move: 'cut', weapon: 'club', eye: '#ffe0c0', tunic: 1 },
  cutpurse: { h: 24, b: 0.86, hunch: 0.35, body: 'rags', cloth: '#3e4a3c', skin: '#a68d74', head: 'thief', move: 'cut', weapon: 'dagger', eye: '#ffe0a0', cape: '#2c342c', crouch: 0.92 },
  plague: { h: 30, b: 0.96, body: 'robe', cloth: '#2c3530', head: 'plague', move: 'throw', weapon: 'bottle', eye: '#c8ff7a', satchel: 1, capelet: '#212824' },
  guard: { h: 30, b: 1.12, body: 'plate', metal: '#69747e', cloth: '#3f4a5c', head: 'crested', move: 'thrust', weapon: 'glaive', eye: '#ff4a30', tab: '#3d4a62' },
  taker: { h: 30, b: 1.2, body: 'gambeson', cloth: '#5e4634', skin: '#a88a6c', head: 'headsman', move: 'slam', weapon: 'cleaver', big: 1.1, apron: '#a6936a', eye: '#ff6a40', chain: 1 },
  bellman: { h: 28, b: 0.94, hunch: 0.35, body: 'robe', cloth: '#37465a', skin: '#b59f82', head: 'bald', move: 'cast', weapon: 'bell', eye: '#ffe8b0', capelet: '#2a3646' },
  engineer: { h: 27, b: 1.06, body: 'gambeson', cloth: '#695638', metal: '#7a7468', skin: '#a98c70', head: 'kettle', move: 'throw', weapon: 'hammer', pack: 1, eye: '#ffb050', apron: '#4f3a28', goggles: 1 },
  noble: { h: 30, b: 0.92, body: 'gambeson', cloth: '#6a2c40', skin: '#d8bd86', head: 'mask', move: 'thrust1', weapon: 'rapier', cape: '#4a1a2c', eye: '#ffe0a0', gilt: 1, ruff: 1 },
  puppet: { h: 28, b: 0.8, body: 'rags', cloth: '#3a2d3b', skin: '#ded1b4', head: 'doll', move: 'claw', weapon: 'claws', strings: 1, eye: '#ff4a40', float: 1 },
  servant: { h: 28, b: 0.94, body: 'gambeson', cloth: '#30383a', skin: '#c0aa8c', head: 'servant', move: 'throw', weapon: 'tray', apron: '#cfc6ae', eye: null },
  handknight: { h: 34, b: 1.28, body: 'plate', metal: '#5b5358', cloth: '#7c2426', head: 'crowned', move: 'cut', weapon: 'great', cape: '#7c1c1f', gilt: 1, eye: '#ff4030', tab: '#7c2426' },
  fiend: { h: 37, b: 1.5, hd: 0.86, hunch: 0.3, skin: '#8a3c2c', body: 'bare', cloth: '#3a1c18', head: 'demon', move: 'claw', weapon: 'claws', eye: '#ffd060', belly: 0.4, hooves: 1, cracks: 1 },
};
Object.assign(FOE, {
  gargoyle: { h: 23, b: 1.14, hunch: 0.7, arm: 0.185, skin: '#737d76', body: 'bare', cloth: '#454d49', head: 'gargoyle', move: 'claw', weapon: 'claws', eye: '#ffb040', wings: { span: 17, chord: 9, skin: 1, hang: 1.05 }, wingCol: '#59635d', tail: 1, stone: 1, crouch: 0.84 },
  imp: { h: 17, b: 1.0, hunch: 0.5, arm: 0.19, hd: 1.25, skin: '#b0482c', body: 'bare', cloth: '#4a1a14', head: 'demon', move: 'claw', weapon: 'claws', eye: '#ffe070', wings: { span: 17, chord: 10, skin: 1, hang: 1.05 }, wingCol: '#7c2e22', tail: 1, float: 1 },
  harpy: { h: 25, b: 0.86, hunch: 0.3, skin: '#c2ab92', body: 'rags', cloth: '#5a4152', head: 'harpy', move: 'claw', noarms: 1, eye: '#ffd070', wings: { span: 18, chord: 8.5, rag: 3, hang: 0.95 }, wingCol: '#6d5266', legs: 'talon', float: 1 },
});
/* wings beat in the air, clap shut on a ledge */
function foeWings(S, D, e, a) {
  const st = e.state,
    shut = st === 'perch' || st === 'land' || e.type === 'tengu',
    dive = st === 'drop' || st === 'dive' || st === 'swoop',
    beat = time * (st === 'wind' || st === 'climb' ? 15 : 9.5) + (e.seed || 0);
  const sh = figEase(a, 'ws', shut ? 1 : dive ? 0.62 : 0, 9);
  Body.wings(S, Fig.mat(D.wingCol, 'skin'), {
    ...D.wings,
    span: D.wings.span * (1 - sh * 0.25),
    flap: lerp(0.35 + Math.sin(beat) * 0.75, 0.55, sh),
    curl: lerp(-0.35 - Math.cos(beat) * 0.4, -1.1, sh),
    sweep: lerp(0.15, 1.05, sh),
    arm: Fig.mat(D.skin, 'skin'),
  });
}
function foeTalons(S, K) {
  const F = Fig,
    u = S.u;
  for (const i of [1, 0]) {
    const f = i ? Body.dim(K.cloth) : K.cloth,
      b = i ? Body.dim(K.trim) : K.trim,
      a = S.an[i];
    F.tube([S.hp[i], Body.mix(S.hp[i], S.kn[i], 0.6), S.kn[i], Body.mix(S.kn[i], a, 0.35)], [1.9 * u, 1.9 * u, 1.3 * u, 0.7 * u], f, { n: 7 });
    F.tube([Body.mix(S.kn[i], a, 0.3), a], [0.5 * u, 0.45 * u], b, { n: 5 });
    for (const [x, y] of [[2.4, -1.1], [1.7, -1.9], [-1.5, -0.8]]) F.tube([a, Body.add(a, [x * 0.6 * u, y * 0.3 * u, 0]), Body.add(a, [x * u, y * u, 0.2 * u])], [0.42 * u, 0.4 * u, 0.06], b, { n: 5 });
  }
}
/* the men in the burning streets of Kesh, still alive */
const KESH_MEN = {
  ghoul: { h: 26, b: 1, body: 'gambeson', cloth: '#8a754c', metal: '#7f8486', skin: '#b58f70', head: 'kettle', move: 'thrust', weapon: 'spear', tunic: 1 },
  archer: { h: 26, b: 0.95, body: 'gambeson', cloth: '#8a754c', metal: '#7f8486', skin: '#b58f70', head: 'kettle', move: 'bow', weapon: 'bow', tunic: 1 },
  husk: { h: 27, b: 1.08, body: 'mail', cloth: '#8a754c', metal: '#7f8486', skin: '#b58f70', head: 'kettle', move: 'thrust', weapon: 'spear', shield: 'round', tab: '#8a754c' },
};

/* the men who are after the price on your head, and the reeve's men who hired them */
const ROAD_MEN = {
  ghoul: [
    { h: 26, b: 1, body: 'gambeson', cloth: '#6a5236', skin: '#b58f70', head: 'cowl', move: 'cut', weapon: 'club', tunic: 1 },
    { h: 26, b: 0.94, body: 'rags', cloth: '#4e4a38', skin: '#a8876a', head: 'thief', move: 'cut', weapon: 'dagger', cape: '#3a3226' },
    { h: 27, b: 1.08, body: 'gambeson', cloth: '#7a4a34', metal: '#7a7a78', skin: '#b58f70', head: 'kettle', move: 'cut', weapon: 'sword', tunic: 1 },
  ],
  archer: [{ h: 26, b: 0.92, body: 'gambeson', cloth: '#5c5a3c', skin: '#b08a6c', head: 'cowl', move: 'bow', weapon: 'bow', tunic: 1, cape: '#3c3a28' }],
  pikeman: [{ h: 28, b: 1.04, body: 'gambeson', metal: '#85888a', cloth: '#7c3a30', skin: '#b58f70', head: 'kettle', move: 'thrust', weapon: 'pike', aventail: 1, tab: '#7c3a30' }],
  footman: [{ h: 28, b: 1.08, body: 'mail', metal: '#85888a', cloth: '#7c3a30', skin: '#b58f70', head: 'kettle', move: 'cut', weapon: 'sword', shield: 'heater', tab: '#7c3a30' }],
  brute: [{ h: 37, b: 1.5, hd: 0.84, skin: '#a87e60', body: 'gambeson', cloth: '#6e2f28', head: 'headsman', move: 'slam', weapon: 'cleaver', big: 1.45, apron: '#8a7a5a', belly: 0.8, chain: 1 }],
};
const garbOf = (e, k) =>
  e.garb === 'road' && ROAD_MEN[k] ? ROAD_MEN[k][Math.floor((e.seed || 0) * 7) % ROAD_MEN[k].length] : e.kesh && KESH_MEN[k] ? KESH_MEN[k] : FOE[k];

/* ---------- how they move ---------- */
function walkFoot(ph, u, stride, lift) {
  let k = ph / (Math.PI * 2);
  k -= Math.floor(k);
  if (k < 0.58) {
    const q = k / 0.58,
      p = q < 0.2 ? 0.25 * (1 - q / 0.2) : q > 0.72 ? (-(q - 0.72) / 0.28) * 0.6 : 0;
    return [lerp(stride, -stride, q) * u, p < 0 ? -Math.sin(p) * 1.6 * u : 0, p];
  }
  const q = (k - 0.58) / 0.42;
  return [lerp(-stride, stride, 0.5 - 0.5 * Math.cos(Math.PI * q)) * u, 0.3 * u + Math.sin(Math.PI * q) * lift * u, lerp(-0.7, 0.3, q)];
}
/* hand positions as shares of height from the ground, and the angle of the weapon (0 forward, negative up) */
const GUARD = {
  cut: { rest: [0.17, 0.42, 0.55], wind: [-0.1, 0.84, -2.25], hit: [0.31, 0.46, 0.42], off: [[0.12, 0.44], [0.2, 0.6], [-0.08, 0.5]] },
  slam: { rest: [0.16, 0.38, 0.75], wind: [-0.02, 0.98, -2.05], hit: [0.31, 0.33, 0.8], off: [[0.12, 0.42], [0.08, 0.94], [0.26, 0.36]] },
  thrust: { rest: [0.02, 0.5, -0.3], wind: [-0.17, 0.56, -0.04], hit: [0.23, 0.55, 0], two: 0.26 },
  thrust1: { rest: [0.2, 0.55, -0.32], wind: [-0.04, 0.63, -0.02], hit: [0.36, 0.63, 0], off: [[-0.14, 0.62], [-0.16, 0.76], [-0.2, 0.56]] },
  claw: { rest: [0.17, 0.4, 0.75], wind: [0.0, 0.86, -1.2], hit: [0.36, 0.42, 0.35], off: [[0.22, 0.42], [0.12, 0.82], [0.32, 0.5]] },
  cast: { rest: [0.23, 0.5, -1.5], wind: [0.2, 0.74, -1.42], hit: [0.3, 0.56, -1.1], off: [[0.1, 0.42], [0.3, 0.82], [0.3, 0.6]] },
  throw: { rest: [0.24, 0.5, 0], wind: [-0.08, 0.86, 0], hit: [0.36, 0.58, 0], off: [[0.08, 0.42], [0.24, 0.66], [-0.06, 0.48]] },
  bow: { rest: [0.2, 0.42, 0.7], wind: [0.36, 0.72, 0], hit: [0.36, 0.72, 0], off: [[0.04, 0.4], [0.02, 0.73], [0.2, 0.74]] },
  post: { rest: [0.3, 0.75, 0], wind: [0.3, 0.75, 0], hit: [0.3, 0.75, 0], off: [[-0.3, 0.75], [-0.3, 0.75], [-0.3, 0.75]] },
};
function foePose(e, D, a) {
  const h = D.h,
    u = h / 30,
    st = e.state,
    ph = e.walk || 0,
    speed = Math.abs(e.vx || 0),
    wind = FOE_WIND.has(st),
    hit = FOE_HIT.has(st),
    g = GUARD[D.move] || GUARD.cut,
    mv = figEase(a, 'mv', D.float || e.ceil ? 0 : clamp(speed / 14, 0, 1), 10),
    br = Math.sin(time * 2 + (e.seed || 0)) * 0.35 * u;
  const run = clamp((speed - 55) / 60, 0, 1);
  const J = { yaw: 0.58, twist: 0, lean: 0.05 + run * 0.22, nod: 0, look: -0.08, x: 0, y: h * 0.487 * (D.crouch || 1), feet: null, hands: [null, null], hunch: 0 };
  /* feet */
  const stance = wind ? [-3.6, 2.6] : hit ? [-5.0, 5.0] : [-2.5, 2.7],
    sn = figEase(a, 'sn', stance[0], hit ? 30 : 9) * u,
    sf = figEase(a, 'sf', stance[1], hit ? 30 : 9) * u,
    w0 = walkFoot(ph, u, 3.6 + run * 1.6, 2.2 + run * 2.4),
    w1 = walkFoot(ph + Math.PI, u, 3.6 + run * 1.6, 2.2 + run * 2.4),
    limp = D.body === 'bare' || D.body === 'rags' ? 0.75 : 1;
  const m = hit ? 0 : mv;
  J.feet = [
    [lerp(sn, w0[0], m), w0[1] * m, w0[2] * m],
    [lerp(sf, w1[0] * limp, m), w1[1] * m * limp, w1[2] * m],
  ];
  J.y -= (figEase(a, 'cr', hit ? 1.5 : wind ? (D.move === 'slam' ? -0.4 : 0.8) : 0, hit ? 26 : 9) + Math.abs(Math.cos(ph)) * 0.9 * m) * u;
  J.x = figEase(a, 'hx', hit ? 1.4 : wind ? -0.9 : 0.2, hit ? 26 : 9) * u;
  J.hipYaw = Math.sin(ph) * 0.16 * m;
  /* hands */
  const T = wind ? g.wind : hit ? g.hit : g.rest,
    rate = hit ? 30 : wind ? 9 : 7,
    sh = 0.72 * h * (D.crouch || 1),
    drop = (h * 0.72 - sh) * 0.9 + (D.hunch || 0) * 1.6 * u,
    bob = Math.sin(ph * 2) * 0.4 * u * m,
    fw = (D.hunch || 0) * 3.4 * u + J.lean * 6 * u;
  const hx = figEase(a, 'ax', T[0] * h + fw, rate),
    hy = figEase(a, 'ay', T[1] * h - drop, rate) + bob + br * 0.4,
    wa = figEase(a, 'wa', T[2], hit ? 34 : rate);
  J.hands[0] = [hx, hy, 3.2 * u * (D.b || 1)];
  J.wa = wa;
  if (g.two) {
    J.hands[1] = [hx + Math.cos(wa) * g.two * h, hy - Math.sin(wa) * g.two * h, 0.6 * u];
  } else {
    const o = g.off[wind ? 1 : hit ? 2 : 0],
      sw = m * Math.sin(ph) * 2.4 * u;
    if (D.shield) J.hands[1] = [figEase(a, 'ox', (st === 'bash' ? 0.42 : wind ? 0.24 : 0.22) * h, rate), figEase(a, 'oy', (wind || hit ? 0.56 : 0.47) * h, rate) + br * 0.4, -1.6 * u];
    else J.hands[1] = [figEase(a, 'ox', o[0] * h + fw, rate) + sw, figEase(a, 'oy', o[1] * h - drop, rate) + br * 0.4, -3 * u * (D.b || 1)];
  }
  J.twist = figEase(a, 'tw', wind ? 0.45 : hit ? -0.5 : 0, hit ? 30 : 9) - J.hipYaw * 0.8;
  J.lean += figEase(a, 'ln', hit ? 0.28 : wind ? (D.move === 'slam' ? -0.24 : -0.1) : 0, hit ? 26 : 9) + br * 0.01;
  J.nod = figEase(a, 'nd', wind ? -0.12 : 0, 9);
  const up = J.hands[0][1] > sh - 1;
  J.elbow = [up && hx < 3 * u ? [0.4, 0.2, 1] : [-0.55, -0.7, 0.55], [-0.4, -0.75, -0.5]];
  if (D.move === 'claw') J.elbow = [[-0.6, up ? 0.5 : -0.4, 0.8], [-0.6, up ? 0.5 : -0.4, -0.8]];
  if (st === 'spin') {
    J.yaw += time * 16;
    J.hands[0] = [Math.cos(time * 16) * h * 0.3, h * 0.58, Math.sin(time * 16) * h * 0.3];
    J.wa = 0;
    J.spin = 1;
  }
  if (D.float) {
    const y = 2.2 * u + Math.sin(time * 2.2 + (e.seed || 0)) * 0.8 * u,
      sway = Math.sin(time * 1.7 + (e.seed || 0)) * 0.14 - clamp((e.vx || 0) * (e.face || 1) * 0.004, -0.4, 0.4);
    J.y = h * 0.487 + y * 0.4;
    J.feet = [[(-1.4 + sway * 8) * u, y, -0.9], [(0.8 + sway * 10) * u, y + 1.3 * u, -1.0]];
  }
  if (D.wings && (st === 'perch' || st === 'land')) {
    J.feet = [[-1.6 * u, 0, 0], [1.8 * u, 0, 0]];
    J.y = h * 0.27;
    J.x = -1.6 * u;
    J.lean = 0.5;
    J.nod = -0.5;
    J.hands = [[4.2 * u, 1.4 * u, 2.6 * u], [5 * u, 1.4 * u, -2.4 * u]];
    J.knee = [[1, 0.6, 0.9], [1, 0.6, -0.9]];
  } else if (D.wings && !D.float && e.fly !== undefined && e.fly) {
    J.y += 3 * u;
    J.feet = [[-4.4 * u, 2.4 * u, -1], [-2.4 * u, 4 * u, -0.9]];
    J.lean += 0.25;
  }
  if (e.dead) {
    J.hands[0] = [0.22 * h, 0.72 * h, 4 * u];
    J.hands[1] = [-0.2 * h, 0.78 * h, -4 * u];
    J.nod = 0.4;
    J.wa = 0.9;
    J.lean = -0.08;
  }
  if (D.hang && st === 'hang') {
    const s = Math.sin(time * 1.3 + (e.seed || 0));
    J.feet = [[-1 * u + s, 1.4 * u, -1.2], [1 * u + s, 2.2 * u, -1.2]];
    J.y = h * 0.5 + 1 * u;
    J.hands = [[-0.4 * u + s, h * 0.33, 2.8 * u], [1.2 * u + s, h * 0.33, -2.8 * u]];
    J.nod = 0.75;
    J.tilt = 0.3;
    J.lean = 0;
  }
  return J;
}

/* ---------- what they wear ---------- */
const FOE_M = new Map();
/* a foe's materials, made once */
function foeCloth(D) {
  let K = FOE_M.get(D);
  if (K) return K;
  const { mat } = Fig;
  K = {
    cloth: mat(D.cloth || '#5a5048'),
    under: mat(mixc(D.cloth || '#5a5048', '#1a1418', 0.45)),
    skin: mat(D.skin || '#b09a7c', 'skin'),
    metal: mat(D.metal || '#6f767a', 'metal'),
    mail: mat(mixc(D.metal || '#6f767a', '#3a3a40', 0.35), 'mail'),
    tab: mat(D.tab || D.cloth || '#5a3030'),
    trim: mat(D.gilt ? '#c79f48' : '#9a7a40', 'metal'),
    leather: mat('#4a3527'),
    dark: mat('#2a2226'),
    boot: mat('#2c211c'),
    bone: mat('#cbbd98', 'bone'),
    blood: mat('#7d1a18'),
    rope: mat('#a18a5c'),
    cape: D.cape ? mat(D.cape) : null,
    apron: D.apron ? mat(D.apron) : null,
    steel: Arms.M[D.steel || 'steel'],
    eye: D.eye ? mat(D.eye, 'glow') : null,
    glow: D.glow ? mat(D.glow, 'glow') : null,
    red: mat('#9a211e'),
  };
  FOE_M.set(D, K);
  return K;
}
/* eyes, flames and blade tips are remembered on the entity, for the light layer to paint over them */
function figMark(e, key, p) {
  (e['_' + key] = e['_' + key] || []).push(Fig.mark(p));
}
/* the colour a creature burns with: its flames and lamps, and how much they light around it */
const FIRE_OF = {
  witch: ['#a4ffb4', 60, 0.8],
  nun: ['#ffb450', 60, 0.9],
  zealot: ['#ffa850', 44, 0.6],
  lantern: ['#c8ff80', 60, 0.7],
  relicx: ['#ffdc8c', 50, 0.7],
  hellhound: ['#ff8a3a', 26, 0.3],
  plague: ['#b8f070', 30, 0.4],
  powdercart: ['#ffcf7a', 30, 0.7],
  spitter: ['#9ae648', 24, 0.5],
  leech: ['#9ae648', 14, 0.3],
  mother: ['#ff3a24', 40, 0.4],
  choir: ['#ffb060', 26, 0.22],
  tithe: ['#ffb347', 60, 0.6],
  preacher: ['#ffa850', 70, 0.6],
  gideon: ['#ffa850', 90, 0.8],
  brann: ['#ff9a3a', 60, 0.6],
};
/* some give off light just by standing there */
const GLEAM = { imp: [45, 1, 0.45, 0.2], hellhound: [45, 1, 0.45, 0.2], fiend: [70, 1, 0.45, 0.2], debtor: [50, 1, 0.8, 0.3], anchor: [40, 1, 0.2, 0.1] };
/* painted on the light layer after the body: eyes, flames, the glint before a blow */
function figGlow(e, wx, wy) {
  const bx = Math.round((wx - camR.x) * RES) / RES,
    by = Math.round((wy - camR.y) * RES) / RES,
    g = ectx,
    f = FIRE_OF[e.kind || e.type] || ['#ffb060', 40, 0.5],
    big = e.sc || (e.boss ? 1.4 : 1);
  if (bx < -80 || bx > W + 80) return;
  for (const p of e._eyes || []) {
    if (!p) continue;
    const col = e.champ ? '#9fc0ff' : e._eyeCol || '#ff4a30',
      s = 0.5 * Math.ceil(big);
    g.fillStyle = col;
    g.globalAlpha = 0.9;
    g.fillRect(bx + p[0] - s / 2, by + p[1] - s / 2, s, s);
    g.globalAlpha = 0.22;
    g.fillRect(bx + p[0] - s * 1.6, by + p[1] - s, s * 3.2, s * 2);
  }
  const c = hex(f[0]);
  for (const p of e._fire || []) {
    if (!p) continue;
    const k = 0.8 + 0.2 * Math.sin(time * 13 + p[0]),
      r = 3.4 * big;
    g.globalAlpha = 0.34 * k;
    g.fillStyle = f[0];
    g.beginPath();
    g.arc(bx + p[0], by + p[1], r, 0, 7);
    g.fill();
    g.globalAlpha = 0.8 * k;
    g.fillRect(bx + p[0] - 0.5 * big, by + p[1] - 0.75 * big, big, 1.5 * big);
    addLight(wx + p[0], wy + p[1], f[1], f[2] * k, c[0] / 255, c[1] / 255, c[2] / 255);
  }
  const st = e.state,
    m = GLEAM[e.type];
  if (m && !e.dead) addLight(wx, wy - e.h / 2, m[0], 0.65, m[1], m[2], m[3]);
  if (COOP && !NET.host) windTrack(e); /* a guest's foes are moved by the host */
  if (e._tip && !e.dead && (FOE_WIND.has(st) || e._tele)) {
    /* the glint on the blade just before it falls */
    const a = e._fig || (e._as && e._as._fig),
      k = a ? clamp(a.age * 3, 0, 1) : 1,
      x = bx + e._tip[0],
      y = by + e._tip[1],
      red = isSet(e), /* white: any blow stops him. Red: he has set himself (combat/tactics.js) */
      s = (1.2 + 2.6 * Math.abs(Math.sin(time * 16))) * k * Math.min(1.4, big) * (red ? 1.7 : 1);
    if (red) addLight(wx + e._tip[0], wy + e._tip[1], 26, 0.9, 1, 0.22, 0.1);
    g.globalAlpha = red ? 1 : 0.9;
    g.fillStyle = red ? '#ff4a26' : '#fff2d0';
    const w = red ? 0.9 : 0.5;
    g.fillRect(x - s, y - w / 2, s * 2, w);
    g.fillRect(x - w / 2, y - s, w, s * 2);
  }
  g.globalAlpha = 1;
}
const FOE_HEADS = {
  ghoul(S, K, e) {
    const { ball, tube, line, dot, VOID } = Fig;
    ball([-0.02, 0.2, 0], [1.02, 1.0, 0.86], K.skin, { n: 10, m: 6 });
    tube([[0.3, -0.05, 0], [0.75, -0.3, 0], [0.92, -0.5, 0]], [[0.7, 0.55], [0.56, 0.4], [0.3, 0.2]], K.skin, { n: 8, ink: -1 });
    tube([[0.2, -0.72, 0], [0.62, -1.02, 0], [0.8, -1.1, 0]], [[0.56, 0.3], [0.46, 0.24], [0.2, 0.12]], K.skin, { n: 7, ink: 0.05 });
    line([1.06, -0.62, -0.1], [0.5, -0.74, 0.5], VOID, 0, { bias: 0.3 });
    for (let i = 0; i < 3; i++) dot([1.0 - i * 0.18, -0.62, 0.1 + i * 0.18], K.bone, 4, { bias: 0.5 });
    ball([0.82, 0.2, 0.42], [0.22, 0.24, 0.2], VOID, { n: 6, m: 3, ink: -1 });
    dot([1.0, 0.22, 0.46], K.eye, 4, { bias: 0.5 });
    figMark(e, 'eyes', [1.0, 0.22, 0.46]);
    tube([[-0.2, 0.1, 0.8], [-0.7, 0.55, 1.1]], [0.26, 0.03], K.skin, { n: 5 });
    for (let i = 0; i < 4; i++) line([-0.5 - i * 0.12, 1.0 - i * 0.16, 0.2 * i], [-1.1 - i * 0.1, 0.3 - i * 0.3, 0.3 * i], K.dark, 1, { bias: 0.3 });
  },
  barbute(S, K, e, D) {
    Body.H.barbute(K.metal, { eye: K.eye });
    figMark(e, 'eyes', [1.12, 0.06, 0.42]);
  },
  kettle(S, K, e, D) {
    if (D.eye) Fig.ball([0, 0.1, 0], [0.95, 1.05, 0.84], K.dark, { n: 9, m: 5 });
    else Body.H.face(K.skin, { brow: K.dark });
    if (D.aventail || D.eye) Fig.tube([[0, -1.7, 0], [0, -0.9, 0], [-0.05, 0.2, 0]], [[1.75, 1.5], [1.1, 1.12], [1.02, 1.02]], K.mail, { n: 11, cap: 0, a0: 0, a1: Math.PI * 2 });
    if (D.eye) {
      Fig.ball([0.55, 0.05, 0], [0.62, 0.6, 0.6], Fig.VOID, { n: 8, m: 4, ink: -1 });
      Fig.dot([1.1, 0.1, 0.34], K.eye, 4, { bias: 0.4 });
      figMark(e, 'eyes', [1.1, 0.1, 0.34]);
    }
    Body.H.kettle(K.metal, { strap: K.leather });
    if (D.goggles) for (const z of [0.36, -0.28]) Fig.ball([0.98, 0.5, z], [0.24, 0.3, 0.26], K.trim, { n: 6, m: 3, ink: 0.02 });
  },
  horned(S, K, e) {
    /* a cow's skull worn over the face */
    const { tube, ball, dot, VOID, line } = Fig;
    ball([-0.1, 0.1, 0], [1.05, 1.1, 0.95], K.dark, { n: 9, m: 5 });
    tube([[0.1, 0.62, 0], [0.62, 0.42, 0], [1.2, -0.2, 0], [1.56, -0.82, 0], [1.6, -1.08, 0]], [[0.94, 0.6], [0.88, 0.62], [0.6, 0.5], [0.44, 0.34], [0.2, 0.16]], K.bone, { n: 9, ink: 0.1 });
    ball([0.86, 0.26, 0.62], [0.24, 0.28, 0.2], VOID, { n: 6, m: 3, ink: -1 });
    dot([1.0, 0.28, 0.68], K.eye, 4, { bias: 0.5 });
    figMark(e, 'eyes', [1.0, 0.28, 0.68]);
    line([1.66, -0.9, 0.16], [1.5, -1.05, 0.2], VOID, 0, { bias: 0.3 });
    Body.H.horns(K.bone, { l: 1.35 });
  },
  skullhood(S, K, e, D) {
    Body.H.skull(K.bone, { eye: K.eye });
    figMark(e, 'eyes', [1.0, 0.04, 0.4]);
    Fig.tube([[0.5, 0.36, 0], [0.1, 0.4, 0], [-0.6, 0.28, 0], [-1.15, 0, 0], [-1.6, -0.5, 0]], [[1.0, 1.02], [1.12, 1.2], [1.06, 1.2], [0.74, 0.9], [0.1, 0.16]], K.cloth, { n: 10, cap: 0, inside: Fig.VOID, ink: 0.2 });
  },
  sack(S, K, e, D) {
    Body.H.sack(Fig.mat('#a38f62'), { rope: K.rope, eye: K.eye });
    if (K.eye) figMark(e, 'eyes', [1.16, 0.12, 0.38]);
    if (D.hang) {
      /* the end of the rope that did it */
      Fig.tube([[-0.5, -0.8, 0.3], [-1.1, -0.4, 0.4], [-1.25, 0.9, 0.35], [-1.0, 1.9, 0.2]], [0.22, 0.22, 0.2, 0.2], K.rope, { n: 5 });
    }
    if (D.straw) for (let i = 0; i < 6; i++) Fig.line([Math.cos(i * 1.05) * 0.6, -1.0, Math.sin(i * 1.05) * 0.6], [Math.cos(i * 1.05) * 1.3, -1.75 - (i % 2) * 0.4, Math.sin(i * 1.05) * 1.3], Fig.mat('#b99a4e'), 4, { bias: 0.3 });
  },
  witch(S, K, e) {
    const { ball, tube, line, dot, VOID } = Fig;
    Body.H.face(K.skin, { eyes: 0 });
    tube([[0.9, 0, 0], [1.5, -0.24, 0], [1.72, -0.46, 0]], [0.24, 0.17, 0.05], K.skin, { n: 6, ink: 0.05 });
    dot([1.0, 0.12, 0.42], K.eye, 4, { bias: 0.4 });
    figMark(e, 'eyes', [1.0, 0.12, 0.42]);
    Body.H.wreath(Fig.mat('#8b877c'), { n: 7, l: 2.6, blow: -0.4 });
    /* the crooked hat */
    tube([[-0.05, 0.55, 0], [-0.05, 0.72, 0]], [[1.95, 2.1], [1.0, 1.1]], K.cloth, { n: 13, ink: 0.05 });
    tube([[-0.05, 0.66, 0], [-0.1, 1.5, 0], [-0.45, 2.35, 0], [-1.25, 2.8, 0], [-1.7, 2.6, 0]], [[0.98, 1.06], [0.74, 0.8], [0.46, 0.5], [0.24, 0.24], [0.03, 0.04]], K.cloth, { n: 9, ink: 0.02 });
    tube([[-0.05, 0.72, 0], [-0.06, 0.96, 0]], [[1.02, 1.1], [0.96, 1.04]], K.red, { n: 10, cap: 0, ink: -1 });
  },
  cone(S, K, e, D) {
    Body.H.cone(Fig.mat(D.coneCol || '#7d3a30'), { eye: K.eye });
    figMark(e, 'eyes', [1.16, 0.22, 0.38]);
  },
  great(S, K, e) {
    Body.H.great(K.metal, { trim: K.trim, eye: K.eye });
    figMark(e, 'eyes', [1.14, 0.14, 0.44]);
  },
  crested(S, K, e) {
    Body.H.great(K.metal, { trim: K.trim, eye: K.eye });
    Body.H.crest(K.red);
    figMark(e, 'eyes', [1.14, 0.14, 0.44]);
  },
  crowned(S, K, e) {
    Body.H.great(K.metal, { trim: K.trim, eye: K.eye });
    Body.H.crown(K.trim, { y: 0.98, r: 1.16, h: 1.0 });
    figMark(e, 'eyes', [1.14, 0.14, 0.44]);
  },
  sallet(S, K, e) {
    Fig.ball([0, 0, 0], [0.95, 1.05, 0.84], K.bone, { n: 9, m: 5 });
    Fig.line([0.9, -0.6, -0.1], [0.7, -0.6, 0.44], Fig.VOID, 0, { bias: 0.3 });
    Body.H.sallet(K.metal, { eye: K.eye });
    figMark(e, 'eyes', [1.1, 0.06, 0.42]);
  },
  nun(S, K, e) {
    Body.H.veil(Fig.mat('#1e1c24'), Fig.mat('#cfc6b2'), { skin: K.skin, tears: K.dark, blow: -0.2 });
    /* the candle she carries on her head, and its wax */
    const wax = Fig.mat('#d9cba6', 'bone');
    Fig.tube([[-0.1, 1.2, 0], [-0.1, 1.42, 0]], [[1.0, 1.05], [0.6, 0.62]], wax, { n: 9 });
    Fig.tube([[-0.1, 1.36, 0], [-0.1, 2.5, 0]], [0.36, 0.33], wax, { n: 7 });
    for (const [x, z, l] of [[0.6, 0.5, 0.7], [0.2, 0.85, 1.0], [-0.5, 0.8, 0.6]]) Fig.line([x, 1.3, z], [x * 1.1, 1.3 - l, z * 1.12], wax, 4, { bias: 0.35 });
    figMark(e, 'fire', [-0.1, 2.75, 0]);
  },
  gilded(S, K, e) {
    const { ball, line, dot } = Fig;
    const gold = Fig.mat('#c99a3e', 'metal');
    ball([0, 0.14, 0], [1, 1.06, 0.86], gold, { n: 9, m: 6 });
    Fig.tube([[0.2, -0.3, 0], [0.42, -1.0, 0]], [[0.6, 0.56], [0.3, 0.3]], gold, { n: 7, ink: -1 });
    line([0.98, 0.3, -0.3], [0.8, 0.3, 0.6], gold, 0, { bias: 0.25 });
    dot([0.98, 0.1, 0.4], K.eye, 5, { bias: 0.4 });
    figMark(e, 'eyes', [0.98, 0.1, 0.4]);
    line([0.86, -0.5, -0.1], [0.68, -0.62, 0.4], Fig.VOID, 0, { bias: 0.35 });
    for (let i = 0; i < 4; i++) line([0.2 - i * 0.3, 0.9, 0.5], [0.3 - i * 0.34, -0.7, 0.85], gold, i % 2 ? 1 : 5, { bias: 0.3 });
  },
  hood(S, K, e) {
    Body.H.hood(K.cloth, { eye: K.eye, point: 0.6 });
    figMark(e, 'eyes', [0.9, 0.08, 0.36]);
    figMark(e, 'eyes', [0.9, 0.08, -0.26]);
  },
  thief(S, K, e) {
    Body.H.face(K.skin, { brow: K.dark, eyes: 0 });
    Fig.tube([[0.2, -1.1, 0], [0.2, -0.6, 0], [0.12, -0.08, 0]], [[0.8, 0.86], [0.9, 0.96], [0.9, 0.98]], K.red, { n: 9, ink: 0.02 });
    Fig.dot([1.0, 0.14, 0.38], K.eye, 4, { bias: 0.4 });
    figMark(e, 'eyes', [1.0, 0.14, 0.38]);
    Fig.tube([[0.62, 0.42, 0], [0.1, 0.46, 0], [-0.6, 0.3, 0], [-1.1, 0, 0], [-1.7, -0.5, 0]], [[1.0, 0.96], [1.12, 1.16], [1.04, 1.16], [0.74, 0.9], [0.08, 0.14]], K.cape, { n: 10, cap: 0, inside: Fig.VOID, ink: 0.2 });
  },
  cowl(S, K, e) {
    Body.H.face(K.skin, { brow: K.dark, eye: K.eye });
    figMark(e, 'eyes', [0.95, 0.06, 0.4]);
    Fig.tube([[0.52, 0.34, 0], [0.1, 0.4, 0], [-0.6, 0.28, 0], [-1.1, 0, 0], [-1.7, -0.7, 0], [-2.2, -1.7, 0]], [[1.02, 1.08], [1.1, 1.2], [1.04, 1.2], [0.7, 0.86], [0.34, 0.4], [0.05, 0.08]], K.under, { n: 10, cap: 0, inside: Fig.VOID, ink: 0.2 });
  },
  hag(S, K, e) {
    const { tube, dot, line } = Fig;
    Body.H.face(K.skin, { eyes: 0 });
    tube([[0.9, 0, 0], [1.55, -0.3, 0], [1.7, -0.62, 0]], [0.26, 0.2, 0.06], K.skin, { n: 6, ink: 0.05 });
    tube([[0.4, -0.95, 0], [0.86, -1.24, 0]], [0.3, 0.08], K.skin, { n: 6 });
    dot([1.0, 0.12, 0.42], K.eye, 4, { bias: 0.4 });
    figMark(e, 'eyes', [1.0, 0.12, 0.42]);
    Body.H.wreath(Fig.mat('#34323a'), { n: 10, l: 3.6 });
    line([0.4, 1.0, 0.7], [0.8, 0.2, 0.86], Fig.mat('#6d6a70'), 3, { bias: 0.4 });
  },
  weed(S, K, e) {
    Body.H.face(K.skin, { eyes: 0 });
    for (const z of [0.4, -0.28]) Fig.dot([0.98, 0.08, z], K.eye, 5, { bias: 0.4 });
    figMark(e, 'eyes', [0.98, 0.08, 0.4]);
    Fig.ball([0.7, -0.62, 0.05], [0.34, 0.34, 0.36], Fig.VOID, { n: 6, m: 4, ink: -1 });
    Body.H.wreath(Fig.mat('#3f5a3c'), { n: 9, l: 3.2 });
  },
  goat(S, K, e) {
    const { tube, ball, dot, VOID, line } = Fig;
    ball([-0.2, 0.1, 0], [1.05, 1.15, 0.95], K.cloth, { n: 9, m: 5 });
    tube([[0.05, 0.6, 0], [0.6, 0.4, 0], [1.25, -0.24, 0], [1.72, -0.92, 0], [1.76, -1.2, 0]], [[0.86, 0.56], [0.8, 0.58], [0.5, 0.44], [0.36, 0.3], [0.16, 0.14]], K.bone, { n: 9, ink: 0.1 });
    ball([0.84, 0.24, 0.56], [0.22, 0.26, 0.2], VOID, { n: 6, m: 3, ink: -1 });
    dot([1.0, 0.26, 0.62], K.eye, 4, { bias: 0.5 });
    figMark(e, 'eyes', [1.0, 0.26, 0.62]);
    line([1.8, -1.0, 0.1], [1.4, -1.0, 0.34], VOID, 0, { bias: 0.3 });
    for (const s of [-1, 1]) tube([[-0.05, 0.75, s * 0.5], [-0.6, 1.8, s * 0.95], [-1.7, 2.2, s * 1.35], [-2.3, 1.4, s * 1.6], [-1.9, 0.7, s * 1.75]], [0.34, 0.32, 0.26, 0.18, 0.02], s < 0 ? Body.dim(K.bone) : K.bone, { n: 6 });
    tube([[1.5, -1.1, 0], [1.35, -2.2, 0]], [0.22, 0.03], Fig.mat('#9c968a'), { n: 5 });
  },
  plague(S, K, e) {
    Body.H.beak(Fig.mat('#c8b98f', 'bone'), { glass: K.eye });
    figMark(e, 'eyes', [0.98, 0.32, 0.56]);
    Body.H.hat(Fig.mat('#1f2522'), { r: 2.15, band: K.red });
  },
  headsman(S, K, e) {
    /* the executioner's hood: cloth to the shoulders, two holes */
    const { tube, dot, line, VOID } = Fig;
    const c = Fig.mat('#2d2527');
    tube([[0.05, -1.8, 0], [0.05, -0.9, 0], [0, 0, 0], [-0.05, 0.75, 0], [-0.1, 1.15, 0], [-0.2, 1.36, 0]], [[1.85, 1.6], [1.08, 1.14], [1.08, 1.16], [0.92, 1.0], [0.5, 0.56], [0.06, 0.08]], c, { n: 11 });
    for (const z of [0.36, -0.28]) {
      dot([1.12, 0.16, z], VOID, 0, { bias: 0.4, w: 2 });
      dot([1.14, 0.18, z + 0.05], K.eye, 4, { bias: 0.7 });
      figMark(e, 'eyes', [1.14, 0.18, z + 0.05]);
    }
    line([0.8, -0.6, 0.6], [0.6, -1.5, 0.95], c, 1, { bias: 0.4 });
    line([0.2, -0.7, 0.95], [0.1, -1.6, 1.4], c, 1, { bias: 0.4 });
  },
  bald(S, K, e) {
    Body.H.face(K.skin, { brow: K.dark, eye: K.eye });
    figMark(e, 'eyes', [0.95, 0.06, 0.4]);
    const hair = Fig.mat('#8a857a');
    Fig.ball([-0.3, 0, 0], [0.9, 0.7, 0.98], hair, { n: 9, m: 3, lat1: 0.45 });
    Body.H.beard(hair, 1.5);
  },
  mask(S, K, e) {
    /* a gilt mask that never changes, under a plumed hat */
    const g = Fig.mat('#d3b05c', 'metal');
    Fig.ball([-0.05, 0.12, 0], [1, 1.08, 0.9], K.dark, { n: 9, m: 5 });
    Fig.ball([0.24, 0.06, 0], [0.86, 0.96, 0.78], g, { n: 9, m: 6, ink: 0.02 });
    Fig.tube([[0.98, 0.1, 0], [1.34, -0.2, 0]], [0.2, 0.08], g, { n: 5, ink: 0.02 });
    for (const z of [0.36, -0.26]) Fig.line([1.06, 0.2, z - 0.1], [1.0, 0.2, z + 0.14], Fig.VOID, 0, { bias: 0.4 });
    Fig.line([1.02, -0.5, -0.14], [0.86, -0.42, 0.36], Fig.VOID, 0, { bias: 0.35 });
    Fig.dot([1.1, -0.18, 0.44], K.red, 3, { bias: 0.5 });
    figMark(e, 'eyes', [1.04, 0.2, 0.38]);
    Body.H.hat(K.dark, { r: 1.75, band: K.trim });
    Body.H.plume(Fig.mat('#d9d2be'), { l: 2.9 });
  },
  doll(S, K, e) {
    const { ball, dot, line } = Fig;
    ball([0, 0.1, 0], [1, 1.1, 0.9], K.skin, { n: 10, m: 6 });
    for (const z of [0.38, -0.3]) {
      dot([0.98, 0.14, z], Fig.VOID, 0, { bias: 0.4, w: 2 });
      line([0.96, 0.0, z], [0.8, -0.8, z * 1.1], K.dark, 0, { bias: 0.35 });
    }
    dot([1.0, 0.16, 0.4], K.eye, 4, { bias: 0.6 });
    figMark(e, 'eyes', [1.0, 0.16, 0.4]);
    line([0.92, -0.46, -0.16], [0.8, -0.46, 0.4], K.red, 3, { bias: 0.4 });
    Body.H.hair(Fig.mat('#2a2027'), { spikes: 3, low: 0.2 });
  },
  servant(S, K, e) {
    Body.H.face(K.skin, { brow: K.dark, eyes: 0 });
    /* eyes that are only black */
    for (const z of [0.4, -0.28]) {
      Fig.dot([0.98, 0.06, z], Fig.VOID, 0, { bias: 0.4, w: 2 });
      Fig.line([0.96, -0.04, z], [0.84, -0.7, z * 1.05], Fig.VOID, 0, { bias: 0.35 });
    }
    const cap = Fig.mat('#d8d2c0');
    Fig.ball([-0.12, 0.42, 0], [1.14, 0.92, 1.02], cap, { n: 9, m: 4, lat0: 0 });
    Fig.tube([[-0.08, 0.36, 0], [-0.08, 0.56, 0]], [[1.12, 1.26], [1.06, 1.18]], cap, { n: 11, ink: 0.02 });
  },
  gargoyle(S, K, e) {
    const { ball, tube, dot, line, VOID } = Fig;
    ball([0, 0.12, 0], [1.05, 1.0, 0.92], K.skin, { n: 8, m: 5 });
    tube([[0.4, 0.05, 0], [1.2, -0.12, 0], [1.7, -0.5, 0]], [[0.74, 0.6], [0.5, 0.42], [0.1, 0.1]], K.skin, { n: 7, ink: -1 });
    tube([[0.3, -0.66, 0], [1.0, -0.86, 0]], [[0.56, 0.3], [0.26, 0.14]], K.skin, { n: 7, ink: 0.05 });
    line([1.4, -0.52, 0], [0.6, -0.58, 0.56], VOID, 0, { bias: 0.35 });
    line([1.0, 0.46, -0.3], [0.7, 0.34, 0.74], K.skin, 0, { bias: 0.25, w: 2 });
    for (const z of [0.46, -0.32]) dot([0.98, 0.18, z], K.eye, 4, { bias: 0.5 });
    figMark(e, 'eyes', [0.98, 0.18, 0.46]);
    figMark(e, 'eyes', [0.98, 0.18, -0.32]);
    for (const s of [-1, 1]) {
      const M = s < 0 ? Body.dim(K.skin) : K.skin;
      tube([[-0.1, 0.8, s * 0.55], [-0.9, 1.5, s * 0.9], [-1.9, 1.5, s * 1.0]], [0.36, 0.26, 0.03], M, { n: 6 });
      tube([[-0.2, 0.2, s * 0.8], [-1.0, 0.7, s * 1.5]], [0.34, 0.03], M, { n: 5 });
    }
  },
  harpy(S, K, e) {
    Body.H.face(K.skin, { eyes: 0 });
    for (const z of [0.4, -0.28]) Fig.dot([0.98, 0.08, z], K.eye, 4, { bias: 0.4 });
    figMark(e, 'eyes', [0.98, 0.08, 0.4]);
    /* a scream with nothing behind it */
    Fig.ball([0.72, -0.56, 0.05], [0.34, 0.42, 0.34], Fig.VOID, { n: 6, m: 4, ink: -1 });
    Body.H.wreath(Fig.mat('#241d26'), { n: 9, l: 3.4, blow: -1.2 });
  },
  demon(S, K, e) {
    const { ball, tube, dot, line, VOID } = Fig;
    ball([0, 0.12, 0], [1.05, 1.05, 0.92], K.skin, { n: 10, m: 6 });
    tube([[0.4, -0.1, 0], [1.1, -0.36, 0], [1.4, -0.52, 0]], [[0.74, 0.6], [0.56, 0.44], [0.3, 0.24]], K.skin, { n: 8, ink: -1 });
    line([0.98, 0.42, -0.3], [0.7, 0.3, 0.7], K.skin, 0, { bias: 0.25, w: 2 });
    for (const z of [0.44, -0.32]) dot([1.0, 0.18, z], K.eye, 5, { bias: 0.5, w: 1 });
    figMark(e, 'eyes', [1.0, 0.18, 0.44]);
    figMark(e, 'eyes', [1.0, 0.18, -0.32]);
    line([1.4, -0.66, 0], [0.6, -0.72, 0.62], VOID, 0, { bias: 0.35 });
    for (let i = 0; i < 4; i++) line([1.3 - i * 0.2, -0.62, 0.12 + i * 0.13], [1.3 - i * 0.2, -0.9, 0.14 + i * 0.13], K.bone, 4, { bias: 0.55 });
    Body.H.horns(K.bone, { l: 2.0 });
    for (const s of [1, -1]) tube([[-0.1, 0.1, s * 0.8], [-0.7, 0.5, s * 1.6]], [0.28, 0.03], s < 0 ? Body.dim(K.skin) : K.skin, { n: 5 });
  },
};

/* ---------- drawing one of them ---------- */
function drawFoe(c, e, D) {
  const F = Fig,
    B = Body,
    K = foeCloth(D),
    a = figMem(e),
    J = foePose(e, D, a);
  if (e.beat === 'kneel') kneelPose(J, D.h);
  else if (e.beat === 'guard') guardPose(J, D.h, a);
  else if (e.beat === 'cast' && D.torch !== 1 && D.baton) J.hands[1] = [-1 * (D.h / 30), D.h * 0.92, -4];
  if (D.torch) J.hands[1] = [-5.6 * (D.h / 30), D.h * 0.66 + Math.sin(time * 2) * 0.3, -3.4];
  const S = B.skel(D, J),
    u = S.u,
    b = S.b;
  e._eyes = [];
  e._fire = [];
  e._tip = e._fist = null;
  e._eyeCol = D.eye;
  F.begin(c);
  /* strings */
  if (D.strings) for (const p of [S.ha[0], S.ha[1], S.hd]) F.line(p, [p[0] * 0.5 + Math.sin(time * 2) * 1.5, 78, p[2]], K.rope, 2, { bias: 0 });
  /* cape */
  if (K.cape) {
    const th = figEase(a, 'cp', 0.16 + clamp(Math.abs(e.vx || 0) / 90, 0, 0.75) + (FOE_HIT.has(e.state) ? 0.35 : 0), 5),
      seg = D.h * 0.125,
      root = B.add(B.mix(S.mid, S.nk, 0.92), S.axC.f, -1.2 * u),
      ch = [];
    let x = root[0],
      y = root[1];
    for (let i = 0; i < 6; i++) {
      ch.push([x, Math.max(0.6 * u, y), root[2]]);
      const t = th * (0.7 + i * 0.12) + Math.sin(time * 2.4 - i * 0.9 + (e.seed || 0)) * 0.09;
      x -= Math.sin(t) * seg;
      y -= Math.cos(t) * seg;
    }
    B.cloak(S, ch, K.cape, { w0: 3 * b, w1: 4.2 * b, fan: 1.9, rag: 2.2, t: time, seed: (e.seed || 0) * 3 + 2, lining: B.dim(K.cape, 0.5) });
  }
  if (D.wings && !D.noarms) foeWings(S, D, e, a);
  if (D.trader) merchantPack(S, K);
  if (D.tail) {
    const p = B.add(S.P, [-1.4 * u, -0.6 * u, 0]),
      w = Math.sin(time * 3 + (e.seed || 0)) * 1.4 * u;
    F.tube([p, B.add(p, [-3 * u, -2.6 * u, 0]), B.add(p, [-6 * u, -1.6 * u + w * 0.4, 0.6 * u]), B.add(p, [-8 * u, 1.4 * u + w, 0.8 * u])], [0.75 * u, 0.55 * u, 0.4 * u, 0.3 * u], K.skin, { n: 6 });
    F.tube([B.add(p, [-7.8 * u, 1.2 * u + w, 0.8 * u]), B.add(p, [-9.6 * u, 3.2 * u + w, 0.8 * u])], [0.9 * u, 0.05], K.skin, { n: 4 });
  }
  if (D.pack) {
    const p = B.add(B.add(S.ch, S.axC.f, -3.2 * u), [0, -2.6 * u, 0]);
    F.box(p, [3 * u, 5.4 * u, 4.4 * u], K.leather);
    F.tube([B.add(p, [0, 5.6 * u, -2.6 * u]), B.add(p, [0, 5.6 * u, 2.6 * u])], [1.1 * u, 1.1 * u], K.cloth, { n: 7 });
    F.tube([B.add(p, [-1.6 * u, 2 * u, 1.4 * u]), B.add(p, [-2 * u, 10 * u, 1.6 * u])], [0.35 * u, 0.35 * u], Arms.M.wood, { n: 5 });
  }
  if (D.sack) {
    const p = B.add(S.nk, [-4.6 * u, -1.2 * u, 0.4 * u]),
      sk = F.mat('#8a6c3a');
    F.ball(p, [5 * u, 5.4 * u, 4.6 * u], sk, { n: 10, m: 7 });
    F.tube([B.add(p, [2.6 * u, 4 * u, 0.6 * u]), B.add(p, [4.6 * u, 4.6 * u, 1 * u])], [1.5 * u, 0.8 * u], sk, { n: 7 });
    for (let i = 0; i < 4; i++) F.dot(B.add(p, [(3.6 - i) * u, (4.4 - i * 1.6) * u, (2.6 + i * 0.7) * u]), F.mat('#ffd76a', 'glow'), 4, { bias: 2 });
    F.line(B.add(p, [-2 * u, 3.4 * u, 3 * u]), B.add(p, [0.6 * u, -3.4 * u, 3.6 * u]), sk, 1, { bias: 1.4 });
  }
  /* legs */
  const bare = D.body === 'bare' || D.body === 'rags',
    lm = D.body === 'bones' ? K.bone : bare && D.body === 'bare' ? K.skin : D.body === 'rags' ? K.under : D.body === 'mail' || D.body === 'plate' ? K.dark : K.under,
    lr = D.body === 'bones' ? [0.62, 0.62, 0.5] : bare ? [1.4, 1.02, 0.72] : [1.65, 1.2, 0.88];
  if (D.legs === 'talon') foeTalons(S, K);
  else if (D.body !== 'robe')
    for (const i of [1, 0]) {
      B.leg(S, i, lm, lr);
      if (D.body === 'bones') {
        F.ball(S.kn[i], 0.85 * u, i ? B.dim(K.bone) : K.bone, { n: 6, m: 3 });
        B.boot(S, i, K.bone, { hi: 0, k: 0.7 });
      } else if (D.hooves) {
        const p = S.an[i];
        F.tube([B.add(p, [-0.2 * u, 0.6 * u, 0]), B.add(p, [0.5 * u, -1.1 * u, 0])], [1.0 * u, 1.5 * u], i ? B.dim(K.dark) : K.dark, { n: 7 });
      } else if (bare) B.boot(S, i, D.body === 'rags' && !D.float ? K.leather : K.skin, { hi: 0, k: 0.92 });
      else B.boot(S, i, K.boot, { hi: 0.46 });
      if (D.body === 'plate') B.greaves(S, i, K.metal, {});
      else if (D.body === 'mail' && !D.eye) B.greaves(S, i, K.metal, { thigh: 0 });
    }
  else if (D.float) for (const i of [1, 0]) B.boot(S, i, K.skin, { hi: 0, k: 0.9 });
  else for (const i of [1, 0]) B.boot(S, i, K.boot, { hi: 0.3 });
  /* trunk */
  if (D.body === 'bones') {
    F.tube([S.P, S.mid, S.nk], [0.55 * u, 0.5 * u, 0.5 * u], K.bone, { n: 6 });
    F.ball(S.P, [1.5 * u, 1.2 * u, 1.9 * u], K.bone, { n: 8, m: 4 });
    const w = [2.0, 2.4, 2.5, 2.2];
    B.torso(S, F.VOID, { w: [1.2, 1.2, 1.9, 1.7], dp: [0.9, 0.9, 1.3, 0.9] });
    for (let i = 0; i < 4; i++) {
      const p = B.mix(S.mid, S.nk, 0.02 + i * 0.24);
      F.tube([B.add(p, [0, -0.22 * u, 0]), B.add(p, [0, 0.22 * u, 0])], [[w[i] * u * b, 1.7 * u], [w[i] * u * b, 1.7 * u]], K.bone, { n: 10, cap: 0, side: S.axC.r, ink: 0.02 });
    }
    B.skirt(S, K.cloth, 6.5, { flare: 1.2, rag: 2, seed: 5, w: 1.9, dp: 1.5 });
  } else if (D.body === 'bare') {
    B.torso(S, K.skin, D.belly ? { w: [2.5, 2.5 + D.belly * 0.5, 3.0, 2.9], dp: [1.9, 2.0 + D.belly * 0.9, 2.2, 1.5] } : { w: [1.9, 1.6, 2.6, 2.6], dp: [1.4, 1.15, 1.8, 1.2] });
    /* chest and ribs, in ink */
    F.line(B.onChest(S, 0.88, -0.1, 0.1), B.onChest(S, 0.52, 0, 0.1), K.skin, 1, { bias: 0.6 });
    F.line(B.onChest(S, 0.72, -0.05, 0.12), B.onChest(S, 0.7, 0.8, 0.12), K.skin, 1, { bias: 0.6 });
    if (!D.belly) for (let i = 0; i < 3; i++) F.line(B.onChest(S, 0.6 - i * 0.09, 0.2, 0.12), B.onChest(S, 0.63 - i * 0.09, 0.9, 0.12), K.skin, 1, { bias: 0.6 });
    if (D.scars) for (let i = 0; i < 4; i++) F.line(B.onChest(S, 0.84 - i * 0.14, -0.5 + i * 0.1, 0.2), B.onChest(S, 0.7 - i * 0.13, 0.4 + i * 0.12, 0.2), K.blood, 3, { bias: 0.7 });
    if (D.cracks) for (let i = 0; i < 4; i++) F.line(B.onChest(S, 0.86 - i * 0.18, -0.4 + i * 0.2, 0.25), B.onChest(S, 0.72 - i * 0.16, 0.0 + i * 0.22, 0.25), F.mat('#ff7a30', 'glow'), 3, { bias: 0.8 });
    B.skirt(S, K.cloth, D.belly ? 7 : 5.2, { flare: 1.22, rag: 2, seed: e.seed ? 4 : 5, w: D.belly ? 2.7 : 2.1, dp: D.belly ? 2.5 : 1.6 });
    B.belt(S, K.leather, D.belly ? K.trim : null, { h: 0.6 });
  } else if (D.body === 'rags') {
    B.torso(S, K.cloth, { w: [2.0, 1.8, 2.7, 2.7], dp: [1.5, 1.35, 1.8, 1.25] });
    B.skirt(S, K.cloth, D.straw ? 9 : 6.6, { flare: 1.3, rag: 2.8, seed: 3, wave: 1.2, sway: D.float ? -1.5 : 0 });
    F.line(B.onChest(S, 0.92, -0.3, 0.15), B.onChest(S, 0.5, 0.3, 0.15), K.cloth, 1, { bias: 0.6 });
    F.line(B.onChest(S, 0.8, 0.5, 0.15), B.onChest(S, 0.4, 0.2, 0.15), K.cloth, 1, { bias: 0.6 });
    B.belt(S, K.rope, null, { h: 0.35 });
  } else if (D.body === 'robe') {
    B.torso(S, K.cloth);
    const l = (S.P[1] - (D.float ? 3.4 : 1.0) * u) / u,
      sw = D.float ? -clamp((e.vx || 0) * (e.face || 1) * 0.05, -4, 4) - 1.2 : -clamp(Math.abs(e.vx || 0) * 0.03, 0, 1.6);
    B.skirt(S, K.cloth, l, { flare: D.float ? 1.5 : 1.72, rag: D.float ? 4 : 1.6, seed: 7, wave: 1.4, rows: 4, sway: sw * u, kick: 0.75, w: 2.3, dp: 1.8, n: 14 });
    F.line(B.onChest(S, 0.9, -0.05, 0.2), B.onChest(S, 0.1, 0.05, 0.25), K.cloth, 1, { bias: 0.7 });
    if (D.cord || D.rosary) {
      B.belt(S, D.cord ? K.rope : K.bone, null, { h: 0.34 });
      const q = B.onChest(S, 0.1, 0.35, 0.4);
      F.line(q, B.add(q, [0.6 * u, -7 * u, 0.4 * u]), D.cord ? K.rope : K.bone, 4, { bias: 1.4 });
      if (D.rosary) F.line(B.add(q, [-0.4 * u, -6 * u, 0.6 * u]), B.add(q, [1.6 * u, -6 * u, 0.6 * u]), K.bone, 4, { bias: 1.4 });
    } else B.belt(S, K.leather, K.trim, { h: 0.45 });
    if (D.bones) for (let i = 0; i < 5; i++) F.dot(B.onChest(S, 0.86 - Math.abs(i - 2) * 0.06, (i - 2) * 0.36, 0.4), K.bone, 4, { w: 2, bias: 0.8 });
  } else if (D.body === 'gambeson') {
    const q = D.tunic ? K.cloth : F.mat(D.cloth, 'quilt');
    B.torso(S, q);
    B.skirt(S, q, D.gilt ? 6.6 : 5.8, { flare: 1.3, wave: 0.6, rag: D.tunic ? 0.9 : 0 });
    F.line(B.onChest(S, 0.94, 0, 0.2), B.onChest(S, 0.1, 0.02, 0.2), D.gilt ? K.trim : q, D.gilt ? 4 : 0, { bias: 0.6 });
    if (!D.tunic) for (const t of [-0.55, 0.5]) F.line(B.onChest(S, 0.9, t, 0.15), B.onChest(S, 0.14, t * 0.9, 0.15), q, 1, { bias: 0.5 });
    B.belt(S, K.leather, K.trim);
  } else if (D.body === 'mail') {
    B.torso(S, K.mail);
    B.skirt(S, K.mail, 6.4, { flare: 1.24, rag: 0.7 });
  } else if (D.body === 'plate') {
    B.torso(S, K.dark);
    B.fauld(S, K.metal, 3, { tasset: b > 1.2 ? 1 : 0 });
    B.cuirass(S, K.metal, { trim: D.gilt ? K.trim : null });
  }
  if (D.gore) {
    for (const [t, q, l] of [[0.7, 0.4, 0.16], [0.6, -0.3, 0.2], [0.42, 0.2, 0.16]]) F.line(B.onChest(S, t, q, 0.5), B.onChest(S, t - l, q + 0.12, 0.5), K.blood, 3, { bias: 0.9, w: 2 });
  }
  /* a surcoat front, back tails follow the skirt */
  if (D.tab) {
    const rows = [],
      kx = ((S.kn[0][0] + S.kn[1][0]) / 2 - S.P[0]) * 0.5;
    for (let i = 0; i < 5; i++) {
      const t = i / 4,
        r = [];
      for (let j = 0; j < 4; j++) {
        const q = (j / 3) * 1.1 - 0.55,
          p = t < 0.55 ? B.onChest(S, 0.86 - t * 1.4, q * (0.9 + t * 0.5), D.body === 'plate' ? 0.62 : 0.32) : null;
        if (p) r.push(p);
        else {
          const k = (t - 0.55) / 0.45,
            s = B.onChest(S, 0.08, q * 1.2, 0.5);
          r.push([s[0] + kx * k * 1.3 + 0.4 * u * k, s[1] - k * 7.6 * u, s[2] + 0.3 * u]);
        }
      }
      rows.push(r);
    }
    F.sheet(rows, K.tab, { rag: 1.0 * u, seed: 4, ink: 0.1 });
    B.belt(S, K.leather, K.trim);
    F.line(B.onChest(S, 0.72, 0.05, 0.8), B.onChest(S, 0.38, 0.05, 0.8), K.trim, 4, { bias: 0.9 });
    F.line(B.onChest(S, 0.62, -0.28, 0.8), B.onChest(S, 0.62, 0.36, 0.8), K.trim, 4, { bias: 0.9 });
  }
  if (K.apron) {
    const rows = [];
    for (let i = 0; i < 4; i++) {
      const t = i / 3,
        r = [];
      for (let j = 0; j < 4; j++) {
        const q = (j / 3) * 1.3 - 0.65,
          s = B.onChest(S, i < 2 ? 0.7 - t * 1.2 : 0.1, q, D.belly ? 1.3 : 0.6);
        r.push(i < 2 ? s : [s[0] + (i - 1) * 0.6 * u, s[1] - (i - 1) * 4.2 * u, s[2] + 0.2 * u]);
      }
      rows.push(r);
    }
    F.sheet(rows, K.apron, { rag: 0.8 * u, seed: 2, ink: 0.08 });
    if (D.weapon === 'cleaver') for (const [t, q] of [[0.44, 0.2], [0.3, -0.25], [0.2, 0.35]]) F.line(B.onChest(S, t, q, 1.6), B.onChest(S, t - 0.14, q + 0.06, 1.6), K.blood, 3, { w: 2, bias: 1.2 });
    B.belt(S, K.leather, null, { y: 1.6 });
  }
  if (D.weeds) for (let i = 0; i < 4; i++) F.line(B.onChest(S, 0.95 - i * 0.05, -0.6 + i * 0.4, 0.3), B.onChest(S, 0.3 - (i % 2) * 0.12, -0.5 + i * 0.42, 0.3), F.mat('#4c6a3e'), 3, { bias: 0.8 });
  if (D.straw) {
    const s = F.mat('#b99a4e');
    for (let i = 0; i < 7; i++) F.line([(-2.6 + i * 0.9) * u, 5.5 * u, 1.4 * u], [(-3.4 + i * 1.15) * u, (1.6 + (i % 3)) * u, 1.8 * u], s, 4, { bias: 0.6 });
    F.tube([[-0.44 * D.h, 0.75 * D.h, -0.6 * u], [0.44 * D.h, 0.75 * D.h, 0.6 * u]], [0.5 * u, 0.5 * u], Arms.M.wood, { n: 6 });
    F.tube([[-0.4 * u, 0, -2 * u], [-0.4 * u, 0.86 * D.h, -2 * u]], [0.7 * u, 0.6 * u], Arms.M.wood, { n: 6 });
    /* rags and straw hanging off the arms of it */
    for (const q of [-1, 1]) {
      const rows = [];
      for (let i = 0; i < 3; i++) {
        const r = [];
        for (let j = 0; j < 5; j++) r.push([q * (0.1 + j * 0.055) * D.h, 0.75 * D.h + 0.8 * u - i * (2.4 + ((j * 7) % 3) * 0.5) * u, (q * 0.4 + 0.8) * u]);
        rows.push(r);
      }
      F.sheet(rows, q < 0 ? B.dim(K.cloth, 0.2) : K.cloth, { rag: 2.2 * u, seed: q + 5 });
      for (let i = 0; i < 4; i++) F.line([q * 0.33 * D.h, 0.75 * D.h, 0.8 * u], [q * (0.37 + i * 0.014) * D.h, 0.75 * D.h + (1.6 - i * 1.3) * u, 1 * u], s, 4, { bias: 0.5 });
    }
  }
  if (D.keys) {
    const p = B.onChest(S, 0.08, 0.7, 0.6);
    for (let i = 0; i < 3; i++) F.line(p, B.add(p, [(-0.8 + i * 0.8) * u, -3 * u, 0.4 * u]), K.trim, 4, { bias: 1.2 });
  }
  if (D.satchel || D.chain) {
    F.line(B.onChest(S, 0.95, -0.7, 0.3), B.onChest(S, 0.12, 0.85, 0.35), D.chain ? K.metal : K.leather, D.chain ? 4 : 2, { w: D.chain ? 1 : 2, bias: 0.9 });
    if (D.satchel) F.box(B.add(S.hp[0], [-0.6 * u, -3.4 * u, 1 * u]), [2.6 * u, 3 * u, 1.4 * u], K.leather, { ink: 0.05 });
  }
  /* far arm and shield */
  const sl = D.body === 'bones' ? K.bone : D.body === 'bare' ? K.skin : D.body === 'mail' ? K.mail : D.body === 'plate' ? K.dark : K.cloth,
    ar = D.body === 'bones' ? [0.55, 0.5, 0.42] : D.body === 'bare' || D.body === 'rags' ? [1.05 + (D.belly ? 0.5 : 0), 0.86 + (D.belly ? 0.4 : 0), 0.64 + (D.belly ? 0.3 : 0)] : [1.24, 1.0, 0.78],
    fore = D.body === 'rags' ? K.skin : D.body === 'plate' || D.body === 'mail' ? K.metal : D.body === 'robe' ? K.cloth : sl,
    hm = D.body === 'bones' ? K.bone : D.body === 'plate' || D.body === 'mail' ? K.metal : K.skin;
  const sleeve = i => {
    if (D.body !== 'robe' || !S.el[i]) return;
    const d = B.unit(B.sub(S.ha[i], S.el[i])),
      M = i ? B.dim(K.cloth) : K.cloth;
    F.tube([B.mix(S.el[i], S.ha[i], 0.2), B.add(S.ha[i], d, -0.4 * u), B.add(B.add(S.ha[i], d, 0.2 * u), [0, -0.9 * u, 0])], [[1.1 * u, 1.1 * u], [1.7 * u, 1.9 * u], [1.5 * u, 2.1 * u]], M, { n: 8, cap: 0, inside: F.VOID });
  };
  if (!D.noarms) {
    B.arm(S, 1, sl, ar, { fore });
    sleeve(1);
    if (D.body === 'plate') B.pauldron(S, 1, K.metal, { k: 1.05, lames: 1 });
    B.hand(S, 1, hm);
  }
  if (D.shield) foeShield(S, D, K, e);
  if (D.extra) D.extra(S, K, e);
  if (D.move === 'claw' && D.weapon === 'claws') foeWeapon(S, 1, D, K, e, J, { off: 1 });
  /* head */
  if (D.head !== 'cone' && D.head !== 'headsman') B.neck(S, D.body === 'bones' ? K.bone : D.body === 'mail' ? K.mail : K.skin, D.body === 'bones' ? 0.5 : 1);
  if (D.body === 'plate') B.mantle(S, K.metal, { l: 0.8, w: 2.2, dp: 1.8 });
  if (D.capelet) B.mantle(S, F.mat(D.capelet), { l: 4.4, w: 4.1, dp: 2.9, rag: 0.9 });
  if (D.fur) B.mantle(S, F.mat(D.fur, 'fur'), { l: 4.0, w: 4.4, dp: 3.1, rag: 1.8 });
  if (['hood', 'cowl', 'thief', 'skullhood'].includes(D.head)) B.mantle(S, D.head === 'thief' ? K.cape : D.head === 'cowl' ? K.under : K.cloth, { l: 2.8, w: 3.6, dp: 2.5, rag: 1 });
  if (D.ruff) B.mantle(S, F.mat('#d9d2be'), { l: 0.9, w: 2.6, dp: 2.4 });
  B.inHead(S, () => FOE_HEADS[D.head](S, K, e, D));
  /* near arm and what it holds */
  if (D.noarms) {
    if (D.wings) foeWings(S, D, e, a);
    return F.end(c);
  }
  B.arm(S, 0, sl, ar, { fore });
  sleeve(0);
  if (D.body === 'plate') B.pauldron(S, 0, K.metal, { k: 1.14, lames: 2, trim: D.gilt ? K.trim : null });
  else if (D.body === 'mail') B.pauldron(S, 0, K.metal, { k: 0.86 });
  if (D.weapon && !D.hang) foeWeapon(S, 0, D, K, e, J, {});
  B.hand(S, 0, hm);
  if (e.boss) bossExtras(S, K, e, D, J);
  F.end(c);
}
/* put the weapon in the fist */
function foeWeapon(S, i, D, K, e, J, o) {
  const F = Fig,
    k = D.weapon,
    fn = Arms.A[k];
  if (!fn || !S.ha[i]) return;
  const d = Body.unit(Body.sub(S.ha[i], S.el[i])),
    p = Body.add(S.ha[i], d, 0.55 * S.u),
    st = e.state,
    s = S.u * (k === 'claws' ? S.b : 1);
  let rot;
  if (Arms.UPRIGHT.has(k)) rot = { s };
  else if (k === 'claws') rot = { rz: Math.atan2(d[1], d[0]), s };
  else if (k === 'bow') {
    /* the bow lives in the far, leading hand */
    rot = { rz: -J.wa * 0.9, s };
  } else rot = { rz: -J.wa, ry: J.spin ? time * 16 : 0, s };
  F.at(p, rot, () => {
    let tip;
    if (k === 'cleaver') tip = fn(K.steel, { k: D.big || 1 });
    else if (k === 'staff') tip = fn(K.trim, { top: D.top, glow: K.glow == null ? K.eye : K.glow });
    else if (k === 'claws') tip = fn(D.body === 'bones' ? K.bone : F.mat('#d8caa2', 'bone'), { k: 0.86 });
    else if (k === 'bow') tip = fn(K.steel, { pull: st === 'draw' || st === 'aim' ? clamp(figMem(e).age * 2.2, 0, 1) : 0 });
    else if (k === 'flail') tip = fn(K.steel, { hang: J.spin ? 0 : FOE_HIT.has(st) ? 0.2 : 1.25 - J.wa * 0.4, sway: Math.sin(time * 5) * 0.2 });
    else if (k === 'lantern') tip = fn(Arms.M.brass, {});
    else if (k === 'bell') tip = fn(Arms.M.brass, { swing: st === 'cast' ? Math.sin(time * 14) * 0.7 : Math.sin(time * 2) * 0.08 });
    else if (k === 'bottle') tip = fn(K.steel, { glow: K.eye });
    else if (k === 'tray') tip = fn(K.steel);
    else tip = fn(D.gilt && k === 'great' ? Arms.M.dark : K.steel, { trim: K.trim });
    if (!o.off) {
      const w = F.mark(tip);
      if (k === 'lantern' || D.top === 'lamp' || k === 'bottle') e._fire.push(w);
      else {
        e._tip = w;
        /* and the fist it swings round, so a blow can leave its mark (render/effects.js) */
        e._fist = F.mark([0, 0, 0]);
        e._claw = k === 'claws';
      }
    }
  });
}
function foeShield(S, D, K, e) {
  const F = Fig,
    u = S.u,
    t = D.shield,
    p = Body.add(S.ha[1], [1.6 * u, t === 'pavise' ? -1.4 * u : 0, 1.0 * u]);
  F.at(p, { ry: -0.55, rz: -0.06, s: u }, () => {
    const face = F.mat(D.tab || '#5a4a36'),
      wood = F.mat('#5e4630');
    if (t === 'pavise') {
      /* Piet's: taller than he is, in a chequer of blue and bone */
      const rows = [],
        H_ = 25,
        bone = F.mat('#c9bd9c'),
        blue = F.mat('#33507a');
      for (let i = 0; i <= 8; i++) {
        const r = [];
        for (let j = 0; j <= 8; j++) {
          const q = j / 4 - 1;
          r.push([1.6 - q * q * 1.7 + (Math.abs(q) < 0.2 ? 0.5 : 0), H_ * (0.5 - i / 8) + (i === 0 ? -q * q * 1.6 : 0), q * 6.4]);
        }
        rows.push(r);
      }
      F.sheet(rows, blue, { back: wood, ink: 0.2 });
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j += 2) if (((i >> 1) + (j >> 1)) % 2 === 0) F.poly([rows[i][j], rows[i][j + 2], rows[i + 1][j + 2], rows[i + 1][j]].map(p => [p[0] + 0.12, p[1], p[2]]), bone, { ink: -1 });
      for (let i = 0; i < 8; i++) {
        F.line(rows[i][8], rows[i + 1][8], K.metal, 5, { bias: 0.5 });
        F.line(rows[i][0], rows[i + 1][0], K.metal, 2, { bias: 0.5 });
        F.line(rows[0][i], rows[0][i + 1], K.metal, 5, { bias: 0.5 });
        F.line(rows[8][i], rows[8][i + 1], K.metal, 3, { bias: 0.5 });
      }
      F.ball([1.9, 1, 0], [1.2, 2, 1.8], K.metal, { n: 9, m: 4, ink: 0.02 });
      const cr = L && L.sp && L.sp.kind === 'piet' ? L.sp.cracks || 0 : 0;
      if (cr > 0) for (const [p, q] of [[[2.2, 8, -2], [2.2, 3, 1]], [[2.2, 3, 1], [2.2, -1, -1.4]], [[2.2, -1, -1.4], [2.2, -7, 2.4]]]) F.line(p, q, F.VOID, 0, { bias: 1, w: cr });
    } else if (t === 'round') {
      F.ball([0, 0, 0], [1.1, 5, 5], wood, { n: 14, m: 6 });
      F.tube([[0.1, 0, 0], [0.8, 0, 0]], [[5.2, 5.2], [4.7, 4.7]], K.metal, { n: 16, cap: 0, ink: 0.02 });
      for (let i = -1; i < 2; i++) F.line([1.0, i * 2.2, -4], [1.0, i * 2.2, 4], wood, 1, { bias: 0.4 });
      F.ball([1.1, 0, 0], [1.2, 1.6, 1.6], K.metal, { n: 9, m: 4, ink: 0.02 });
    } else {
      const H_ = t === 'tower' ? 18 : 12.5,
        W_ = t === 'tower' ? 4.6 : 4.4,
        rows = [];
      for (let i = 0; i <= 5; i++) {
        const k = i / 5,
          w = t === 'tower' ? W_ : W_ * (k < 0.4 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.4) / 0.62, 2)))),
          r = [];
        for (let j = 0; j <= 6; j++) {
          const q = j / 3 - 1;
          r.push([1.3 - q * q * 1.2, H_ * (0.5 - k), q * Math.max(0.25, w)]);
        }
        rows.push(r);
      }
      F.sheet(rows, t === 'tower' ? K.metal : face, { back: wood, ink: 0.2 });
      const e0 = K.metal;
      for (let i = 0; i < 5; i++) {
        F.line(rows[i][6], rows[i + 1][6], e0, 5, { bias: 0.3 });
        F.line(rows[i][0], rows[i + 1][0], e0, 2, { bias: 0.3 });
      }
      F.line(rows[0][0], rows[0][6], e0, 5, { bias: 0.3 });
      if (t === 'tower') {
        for (const y of [0.3, -0.05, -0.38]) {
          F.line([1.5, y * H_, -W_], [1.5, y * H_, W_], K.trim, 3, { bias: 0.5 });
          for (const z of [-3.4, -1.2, 1.2, 3.4]) F.dot([1.6, y * H_, z], K.trim, 5, { bias: 0.8 });
        }
        F.box([1.4, H_ * 0.12, 0], [0.5, 0.9, 4], F.VOID, { ink: -1 });
      } else {
        F.line([1.5, H_ * 0.42, 0], [1.5, -H_ * 0.34, 0], K.trim, 4, { bias: 0.4 });
        F.line([1.5, H_ * 0.16, -2.6], [1.5, H_ * 0.16, 2.6], K.trim, 4, { bias: 0.4 });
      }
    }
  });
}

/* a hand and a helm coming out of the ground, a face in black water, a shape in the wall */
function foeHidden(c, e, D) {
  const F = Fig,
    B = Body,
    K = foeCloth(D),
    a = figMem(e),
    u = D.h / 30,
    t = time * 1.6 + (e.seed || 0);
  e._eyes = [];
  e._fire = [];
  e._tip = null;
  F.begin(c);
  if (e.state === 'buried' || e.state === 'rise') {
    const k = e.state === 'rise' ? clamp(a.age / 0.6, 0, 1) : 0,
      y = -1.6 * u + k * 9 * u;
    const earth = F.mat('#4a3a2a');
    F.at([1 * u, y, 0], { ry: -0.5, rz: 0.3 - k * 0.3, s: 2.5 * u }, () => FOE_HEADS[D.head](null, K, e, D));
    F.tube([[-4 * u, -1, 1.6 * u], [-4.6 * u, 2.4 * u + k * 5 * u, 1.8 * u], [-3.6 * u, 5 * u + k * 8 * u, 2 * u]], [1.0 * u, 0.9 * u, 0.7 * u], K.bone, { n: 7 });
    for (let i = 0; i < 4; i++) F.tube([[-3.6 * u, 5 * u + k * 8 * u, 2 * u], [(-4.8 + i * 0.9) * u, (7.4 + (i % 2) * 0.5 + Math.sin(t + i) * 0.3) * u + k * 8 * u, 2.2 * u]], [0.36 * u, 0.1 * u], K.bone, { n: 5 });
    for (let i = 0; i < 7; i++) F.ball([(-6 + i * 2) * u, -0.5 * u, (2.6 - (i % 3)) * u], [2.2 * u, (1.2 + (i % 3) * 0.5) * u, 1.6 * u], earth, { n: 6, m: 3, flat: 1 });
  } else if (e.state === 'sunk') {
    F.at([0, -1.2 * u + Math.sin(t) * 0.3, 0], { ry: -0.5, s: 2.4 * u }, () => FOE_HEADS.weed(null, K, e, D));
    for (let i = 0; i < 3; i++) F.line([(-4 + i * 3.6) * u, 0, 1], [(-3.6 + i * 4) * u, (2 + (i % 2)) * u, 1], F.mat('#4c6a3e'), 3);
  } else {
    F.at([0, D.h * 0.62, -2], { ry: -0.35, s: 2.5 * u }, () => FOE_HEADS[D.head](null, K, e, D));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) F.tube([[(s * 3.6 + i * 0.5) * u, D.h * 0.5, 0], [(s * 3.4 + i * 0.7) * u, D.h * 0.5 - (1.6 + (i % 2) * 0.4) * u, 0.4]], [0.34 * u, 0.12 * u], K.skin, { n: 5 });
  }
  F.end(c);
}
/* a foe keeps each picture for two frames: half the work, and nobody can see it. Anything that changes the pose at
   once (a new state, a turn, a lean) draws again straight away */
function heldFrame(c, e, fn) {
  if (c !== SCRS.sc) return fn(c, e);
  const t = c.getTransform(),
    n = SCRS.n * RES,
    key = `${e.state}|${t.a.toFixed(3)}|${t.b.toFixed(3)}|${t.d.toFixed(3)}|${t.e | 0}|${t.f | 0}|${c.globalAlpha}`;
  let h = e._held;
  if (h && h.key === key && frameNo - h.no === 1 && h.no % 2 === h.at) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.drawImage(h.cv, 0, 0);
    c.restore();
    h.no = frameNo;
    return;
  }
  fn(c, e);
  if (e.dead) return;
  if (!h) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    h = e._held = { cv, g: cv.getContext('2d'), at: 0 };
  }
  h.g.clearRect(0, 0, n, n);
  h.g.drawImage(c.canvas, 0, 0);
  h.key = key;
  h.no = frameNo;
  h.at = frameNo % 2;
}
const FOE_HIDING = { buried: ['buried', 'rise'], drowner: ['sunk'], lurker: ['hide'] };
for (const k of Object.keys(FOE))
  EDRAW[k] = (c, e) =>
    heldFrame(c, e, () => {
      const D = garbOf(e, k);
      if (FOE_HIDING[k] && FOE_HIDING[k].includes(e.state)) return foeHidden(c, e, D);
      c.save();
      if (k === 'witch' && (e.state === 'fade' || e.state === 'appear')) c.globalAlpha *= clamp(e.state === 'fade' ? e.st / 0.35 : 1 - e.st / 0.3, 0, 1);
      drawFoe(c, e, D);
      c.restore();
    });
