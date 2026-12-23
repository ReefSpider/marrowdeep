'use strict';
/* ===== hero: drawn at 2x detail so armour, helms and weapons read clearly ===== */
const ARM_COL = [
  ['#3e3024', '#6b5640', '#8a7458'],
  ['#34373d', '#5d626b', '#8a909a'],
  ['#2a201c', '#45372d', '#6a564a'],
  ['#454b55', '#7a828e', '#b8bec8'],
  ['#141217', '#28242c', '#5a4e58'],
];
function tierIn(list, b) {
  if (b && b.look != null) return b.look;
  let i = list.indexOf(b);
  if (i < 0) i = list.findIndex(x => x.name === b.name);
  if (i < 0) i = clamp(Math.floor((b.lvl || 0) / 5), 0, list.length - 1);
  return clamp(i, 0, 4);
}
function tint(cols, r) {
  if (r === 5) return ['#0e0606', '#221010', '#ff4a3d'];
  if (r === 4) return [cols[0], cols[1], '#e2c88a'];
  if (r === 3) return [cols[0], mixc(cols[1], '#3a6a44', 0.35), '#9ad0a2'];
  return cols;
}

/* the weapon in your hand and the shield are drawn by art/gear.js */
let drawWeapon = () => {},
  drawShield = () => {};

/* ---------- what you wear ---------- */
/* colours for everything on the hero, from the gear itself */
function heroKit() {
  const E = P.equip,
    hound = P.houndT > 0,
    { mat } = Fig;
  const ar = E.armor,
    hm = E.helm;
  let at = ar ? tierIn(BASES.armor, ar.base) : -1,
    AC = ar ? tint(ARM_COL[at], ar.rarity) : null,
    ht = hm ? tierIn(BASES.helm, hm.base) : -2,
    HM = hm ? (hm.base.fam === 'L' ? ['#241a14', '#594632', '#9a8460'] : metalOf(hm.rarity)) : null;
  const fc = it => (it ? (it.base.fam === 'L' ? ['#2e2218', '#5a4632', '#8a7458', 1] : metalOf(it.rarity)) : null);
  let GC = fc(E.gloves),
    BC = fc(E.boots);
  if (hound) {
    at = 4;
    AC = ['#050405', '#1c181f', '#8a2020'];
    ht = 4;
    HM = ['#050405', '#1c181f', '#8a2020'];
    GC = BC = null;
  }
  const abyss = hound || (ar && ar.rarity === 5);
  const m = c => mat(c, 'metal'),
    c = x => mat(x);
  const plate = at >= 3;
  return {
    E,
    at,
    ht,
    hound,
    cap: hm && !hound && hm.base.name === 'Leather Cap',
    cloak: c(hound ? '#1d171f' : abyss ? '#4a3a40' : '#a39379'),
    lining: c(hound ? '#7a1414' : '#6d1a1c'),
    scarf: c(hound ? '#7a1414' : '#a3211f'),
    skin: mat('#b98f70', 'skin'),
    shirt: c(at < 0 ? '#4f443a' : '#342d2a'),
    trousers: c(plate ? '#231f27' : '#352e33'),
    wrap: mat('#c0ae8c', 'bone'),
    leather: c('#5b4230'),
    belt: c('#3d2a1c'),
    brass: m(ar && ar.rarity >= 4 ? '#d8b870' : '#a88848'),
    armor: AC ? mat(AC[1], at === 0 ? 'quilt' : at === 1 ? 'mail' : at === 2 ? 'cloth' : 'metal') : null,
    edge: AC ? mat(AC[2], at === 2 || at >= 3 ? 'metal' : 'cloth') : null,
    trim: ar && !hound && ar.rarity > 0 ? m(RCOL[ar.rarity]) : AC ? mat(AC[2], abyss ? 'glow' : 'metal') : null,
    helm: HM ? mat(HM[1], hm && hm.base.fam === 'L' && !hound ? 'cloth' : 'metal') : null,
    helmTrim: HM ? m(hound ? HM[2] : hm.rarity > 1 ? RCOL[hm.rarity] : HM[2]) : null,
    glove: GC ? mat(GC[1], GC[3] ? 'cloth' : 'metal') : plate ? m(AC[1]) : null,
    boot: BC ? mat(BC[1], BC[3] ? 'cloth' : 'metal') : plate ? m(AC[1]) : c('#33261f'),
    cuff: BC ? mat(BC[2], BC[3] ? 'cloth' : 'metal') : null,
    eye: mat(hound || (P.power || 0) >= 16 || (hm && hm.rarity >= 4) ? (abyss || hound ? '#ff4a30' : '#ffb870') : '#e9ddbd', 'glow'),
  };
}

/* ---------- how you stand ---------- */
function runFoot(ph) {
  let u = ph / (Math.PI * 2);
  u -= Math.floor(u);
  if (u < 0.4) {
    const k = u / 0.4,
      p = k < 0.25 ? 0.4 * (1 - k / 0.25) : k > 0.66 ? (-(k - 0.66) / 0.34) * 0.8 : 0;
    return [lerp(5.8, -5.6, k), p < 0 ? -Math.sin(p) * 1.7 : 0, p];
  }
  const k = (u - 0.4) / 0.6,
    e = 0.5 - 0.5 * Math.cos(Math.PI * k);
  return [lerp(-5.6, 5.8, e), 0.5 + Math.pow(Math.sin(Math.PI * k), 0.9) * 6.4 * (1 - 0.3 * k), lerp(-1.2, 0.45, Math.pow(k, 1.3))];
}
function heroStance(p, st, br) {
  const J = { x: 0.1, y: 14.5 - br * 0.8, yaw: 0.62, lean: 0.05, twist: 0, nod: 0.04, look: -0.12, feet: [[-2.7, 0, 0], [2.9, 0, 0]], hands: [null, null], far: [3.1, 13.6 - br, -2.6] };
  const ph = p.runPh;
  if (st === 'run') {
    J.feet = [runFoot(ph), runFoot(ph + Math.PI)];
    J.x = 0.7;
    J.y = 13.6 - br;
    J.lean = 0.2;
    J.nod = -0.1;
    J.hipYaw = Math.sin(ph) * 0.22;
    J.twist = -Math.sin(ph) * 0.2 - 0.12;
    J.far = [1.4 + Math.cos(ph) * 5.6, 16.2 + Math.abs(Math.cos(ph)) * 1.6 - br, -3.4];
  } else if (st === 'jump') {
    J.feet = [[-3.4, 3.2, -1.05], [2.9, 5.6, -0.35]];
    J.y = 15;
    J.lean = 0.12;
    J.far = [5.4, 19.5, -3.6];
  } else if (st === 'fall') {
    J.feet = [[-3.5, 3.4, -0.7], [2.5, 1.2, 0.1]];
    J.y = 14.8;
    J.lean = 0.1;
    J.nod = 0.22;
    J.far = [4.2, 23.4, -5];
  } else if (st === 'dash') {
    J.feet = [[-8.2, 1.9, -1.15], [5.2, 0.3, 0.1]];
    J.x = 0.8;
    J.y = 10.6;
    J.lean = 0.62;
    J.nod = -0.5;
    J.far = [-3.6, 13.5, -4];
  } else if (st === 'wall') {
    J.feet = [[3.0, 0.6, 0.75], [4.1, 7.4, 0.95]];
    J.x = -0.4;
    J.y = 14.6;
    J.lean = -0.1;
    J.far = [5.6, 23, -2.4];
  } else if (st === 'iai') {
    J.feet = [[-6.2, 0, -0.1], [5.6, 0, 0]];
    J.y = 11.2;
    J.lean = 0.5;
    J.nod = -0.42;
    J.yaw = 0.42;
    J.far = [-1.6, 13.2, 1.4];
  } else if (st === 'hurt') {
    J.feet = [[-3.6, 0, 0], [3.4, 0.6, 0.4]];
    J.x = -0.8;
    J.y = 13.4;
    J.lean = -0.24;
    J.nod = 0.5;
    J.far = [4.4, 20.5, -4];
  } else if (st === 'dead') {
    const k = clamp(p.deadT * 3, 0, 1);
    J.feet = [[lerp(-2.7, 0.8, k), 0, 0], [lerp(2.9, 3.6, k), k * 0.8, k * 0.4]];
    J.y = lerp(14.5, 13.4, k);
    J.lean = -0.1 * k;
    J.nod = -0.45 * k;
    J.far = [lerp(3, -4.5, k), lerp(14, 22, k), -4];
  } else if (st === 'atk') {
    const a = p.attack,
      mv = a.mv,
      pr = a.t / a.dur,
      w = clamp(pr / (mv.act[0] || 0.01), 0, 1),
      s = clamp((pr - mv.act[0]) / Math.max(0.01, (mv.act[1] - mv.act[0]) * 0.7), 0, 1),
      e = s * (2 - s),
      r = clamp((pr - mv.act[1]) / Math.max(0.01, 1 - mv.act[1]), 0, 1),
      L = (x, y, z) => lerp(lerp(x[0], x[1], w), y, e) * (1 - r * 0.5) + z * r * 0.5;
    const set = (near, far, hy, hx, lean) => {
      J.feet = [
        [L([-2.7, near[0]], near[1], -2.7), 0, e * (near[2] || 0) * (1 - r)],
        [L([2.9, far[0]], far[1], 2.9), e > 0 && e < 1 ? Math.sin(e * Math.PI) * 1.4 : 0, 0],
      ];
      if (J.feet[0][2] < 0) J.feet[0][1] = -Math.sin(J.feet[0][2]) * 1.7;
      J.y = L([14.5, hy[0]], hy[1], 14.5) - br;
      J.x = L([0.1, hx[0]], hx[1], 0.1);
      J.lean = L([0.05, lean[0]], lean[1], 0.05);
    };
    if (mv.t === 'thrust') set([-3.6, -7.8, -0.6], [1.6, 7.4], [13.6, 10.7], [-1.4, 1.5], [-0.05, 0.34]);
    else if (mv.t === 'slam') set([-4.2, -5.6, -0.4], [2.6, 6.2], [15, 10.4], [-0.8, 1.6], [-0.22, 0.6]);
    else if (mv.t === 'spin') {
      const k = clamp((pr - mv.act[0]) / (mv.act[1] - mv.act[0]), 0, 1),
        q = k * Math.PI * 2 * (mv.turns || 1);
      J.yaw = 0.62 + q;
      J.feet = [
        [Math.cos(q + 2.2) * 3.6, 0.5 + 2.4 * Math.sin(k * Math.PI), -0.4],
        [Math.cos(q - 0.7) * 3.6, 0.2 + 1.2 * Math.sin(k * Math.PI), -0.1],
      ];
      J.y = 13.2 + Math.sin(k * Math.PI) * 1.2;
      J.lean = 0.14;
    } else if (mv.t === 'plunge') {
      J.feet = [[-2.6, 6.4, -1.1], [2.0, 8.2, -0.5]];
      J.y = 15.4;
      J.lean = 0.2;
      J.nod = 0.3;
    } else if (mv.t === 'shoot') set([-3.6, -4.2, 0], [3.4, 3.8], [13.6, 13.6], [0, -0.6], [0, -0.08]);
    else set([-4.0, -5.8, -0.45], [2.2, 6.0], [13.9, 11.9], [-0.8, 1.4], [-0.08, 0.26]);
    if (!p.onGround && mv.t !== 'spin' && mv.t !== 'plunge') {
      J.feet = [[-4.4, 3.0, -0.9], [3.4, 4.4, -0.3]];
      J.y = Math.max(J.y, 13.6);
    }
    J.far = [-2.6 + e * 0.5, 16.5, -4.4];
  }
  return J;
}

/* ---------- the cloak: a hanging chain that remembers where you were ---------- */
function heroCloak(p) {
  const N = 6,
    seg = 3.75,
    ax = p.x - p.face * 1.4,
    ay = p.y - 21.5;
  let k = p._ck;
  const fresh = !k || Math.hypot(k.n[0].x - ax, k.n[0].y - ay) > 60 || time < k.t;
  if (fresh) {
    k = p._ck = { t: time, n: [], rel: [] };
    for (let i = 0; i < N; i++) k.n.push({ x: ax - p.face * i * 0.5, y: ay + i * seg, px: ax - p.face * i * 0.5, py: ay + i * seg });
  }
  let dt = Math.min(0.05, time - k.t);
  if (dt > 0 || fresh) {
    k.t = time;
    const steps = Math.max(1, Math.round(dt * 60)),
      n = k.n,
      ox = n[0].x,
      oy = n[0].y,
      h = dt / steps,
      damp = Math.pow(0.915, h * 60),
      blow = (L && L.def && L.def.wind ? L.def.wind : 0) * 40;
    for (let s = 1; s <= steps; s++) {
      n[0].x = lerp(ox, ax, s / steps);
      n[0].y = lerp(oy, ay, s / steps);
      for (let i = 1; i < N; i++) {
        const q = n[i],
          vx = (q.x - q.px) * damp,
          vy = (q.y - q.py) * damp;
        q.px = q.x;
        q.py = q.y;
        q.x += vx + (Math.sin(time * 2.1 + i * 0.8) * 34 - p.face * 26 + blow) * h * h;
        q.y += vy + 560 * h * h;
      }
      for (let it = 0; it < 4; it++)
        for (let i = 1; i < N; i++) {
          const a = n[i - 1],
            q = n[i],
            dx = q.x - a.x,
            dy = q.y - a.y,
            d = Math.hypot(dx, dy) || 0.01,
            f = (d - seg) / d;
          if (i === 1) {
            q.x -= dx * f;
            q.y -= dy * f;
          } else {
            q.x -= dx * f * 0.5;
            q.y -= dy * f * 0.5;
            a.x += dx * f * 0.5;
            a.y += dy * f * 0.5;
          }
          const lim = ax - p.face * (0.4 + i * 0.95);
          if ((q.x - lim) * p.face > 0) q.x = lerp(q.x, lim, 0.5);
          if (p.onGround && q.y > p.y - 0.8) q.y = p.y - 0.8;
        }
    }
    k.f = p.face;
    k.rel = n.map(q => [(q.x - n[0].x) * p.face, n[0].y - q.y]);
  }
  return k.rel;
}

const HERO_BODY = { h: 30, b: 1 };
/* A spin is a real one. The blade goes round him nearly level, toward you and away again; the fight still counts it as a
   turn in the picture's plane (p.swordA). q: how far round, lift: how high the blade points, null when he isn't spinning */
const SPIN_TILT = 0.3;
function spinOf(p) {
  const a = p.attack;
  if (!a || a.mv.t !== 'spin' || p.dead) return null;
  const mv = a.mv,
    k = (a.t / a.dur - mv.act[0]) / (mv.act[1] - mv.act[0]);
  if (k < 0 || k > 1) return null;
  return { k, q: k * Math.PI * 2 * (mv.turns || 1), lift: 0.4 * (1 - Math.min(1, Math.sin(k * Math.PI) * 2.2)) };
}
function spinDir(s, half) {
  const q = s.q + (half ? Math.PI : 0),
    d = [Math.cos(q), s.lift - SPIN_TILT * Math.sin(q), Math.sin(q)],
    l = Math.hypot(...d);
  return d.map(v => v / l);
}
/* the weapon's frame: along d, its edge leading */
function spinFrame(s, half) {
  const f = spinDir(s, half),
    q = s.q + (half ? Math.PI : 0),
    t = [-Math.sin(q) * 0.74, 0.67, Math.cos(q) * 0.74],
    e = f[0] * t[0] + f[1] * t[1] + f[2] * t[2],
    v = [t[0] - f[0] * e, t[1] - f[1] * e, t[2] - f[2] * e],
    l = Math.hypot(...v) || 1,
    u = v.map(x => x / l);
  return { f, u, r: [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]] };
}
function drawHero(c) {
  const p = P,
    st = heroState(),
    br = heroBr(),
    K = heroKit(),
    E = K.E,
    B = Body,
    F = Fig;
  const J = heroStance(p, st, br),
    off = offActive() ? E.off : null,
    shield = off && isShield(off),
    main = E.weapon,
    two = main && main.base.h === 2,
    hafted = two && !['sword', 'katana'].includes(main.base.cls);
  /* hands follow the blade, which the fight itself steers */
  const grip = (a, r, x, z) => [x + Math.cos(a) * r, 18 - br - Math.sin(a) * r, z],
    mx = 1 + armExt('main'),
    A = p.swordA,
    R0 = main ? (two ? (hafted ? 4.6 : 8.0) : 5.4) : 5.6;
  J.hands[0] = st === 'dead' ? [2, 20, 4] : grip(A, R0, mx, 3.1);
  const spin = spinOf(p),
    round = (half, r) => {
      const d = spinDir(spin, half);
      return [0.4 + d[0] * r, 17.5 - br + d[1] * r, d[2] * r];
    };
  if (spin) J.hands[0] = round(0, R0 + 1.4);
  const hx = J.hands[0][0],
    hy = J.hands[0][1];
  if (st !== 'run' && !(st === 'atk' && p.attack.mv.t === 'spin')) {
    J.twist += clamp(-(hx - 0.8) * 0.075, -0.6, 0.5);
    J.lean += clamp(hx * 0.012, -0.05, 0.08);
  }
  J.elbow = [hy > 19 && hx < 1.5 ? [0.9, -0.75, 0.55] : hx < -1 ? [-0.9, 0.1, 0.6] : [-0.45, -0.85, 0.5], [-0.5, -0.8, -0.5]];
  if (spin) {
    J.elbow = [[-0.2, -0.95, 0.2], [-0.2, -0.95, -0.2]];
    J.hands[1] = two ? round(0, hafted ? 10.4 : 4.6) : round(1, 6.4);
  } else if (two) J.hands[1] = grip(A, hafted ? 9.2 : 4.4, mx, 1.8);
  else if (shield) J.hands[1] = p.block ? [5.4, 19.4 - br, -1.2] : [4.4, 14.6 - br, -1.4];
  else if (off) J.hands[1] = grip(p.offA, 5.2, -1 + armExt('off'), -3.2);
  else J.hands[1] = J.far;
  const S = B.skel(HERO_BODY, J);

  /* the off-hand weapon lies behind everything */
  const model = F.viewing; /* a cutscene looks from anywhere: weapons are modelled and turn with him */
  if (off && !shield && !model && !spin) {
    c.save();
    c.translate(-1 + armExt('off'), -18 + br);
    c.rotate(p.offA);
    drawWeapon(c, off);
    c.restore();
  }

  F.begin(c);
  const plate = K.at >= 3,
    armored = K.at >= 0;
  /* cloak */
  const rel = heroCloak(p),
    root = B.add(B.mix(S.mid, S.nk, 0.9), S.axC.f, -1.1);
  B.cloak(
    S,
    rel.map(r => [root[0] + r[0], root[1] + r[1], root[2]]),
    K.cloak,
    { lining: K.lining, rag: 3.2, w0: 3.0, w1: 4.6, t: time * 1.4, seed: 7, fan: 2.3 }
  );
  /* the ends of the red scarf */
  const nape = B.add(B.add(S.nk, S.axC.f, -1.3), [0, 0.7, 1.7]);
  for (const q of [0, 1])
    B.ribbon(nape, rel, q ? B.dim(K.scarf) : K.scarf, { l: q ? 0.62 : 0.86, w: 0.95, t: time * 1.7 + q, seed: q * 2, lift: 0.72 });
  /* legs */
  for (const i of [1, 0]) {
    B.leg(S, i, K.trousers, [1.62, 1.16, 0.82]);
    B.boot(S, i, K.boot, { hi: K.cuff || plate ? 0.62 : 0.5, cuff: K.cuff == null ? undefined : K.cuff });
    if (plate) B.greaves(S, i, K.armor, { trim: K.trim });
    else if (K.at < 0 || !K.cuff) {
      /* wrappings */
      for (const t of [0.34, 0.5, 0.66]) {
        const a = B.mix(S.kn[i], S.an[i], t);
        F.line(B.add(a, [-0.9, 0.25, 0.8]), B.add(a, [0.95, -0.2, 0.75]), i ? B.dim(K.wrap) : K.wrap, 3, { bias: 0.4 });
      }
    }
  }
  /* trunk */
  B.torso(S, armored && K.at < 3 ? K.armor : K.shirt);
  if (K.at < 0) {
    B.skirt(S, K.shirt, 5.2, { flare: 1.28, rag: 1.4, seed: 3, wave: 1 });
    F.line(B.onChest(S, 0.95, -0.75, 0.25), B.onChest(S, 0.24, 0.85, 0.3), K.belt, 2, { w: 2, bias: 0.8 });
    F.line(B.onChest(S, 0.95, -0.12, 0.2), B.onChest(S, 0.72, -0.05, 0.2), K.shirt, 0);
  } else if (K.at === 0) {
    B.skirt(S, K.armor, 5.6, { flare: 1.24, wave: 0.6 });
    for (const a of [-0.55, -0.1, 0.35, 0.75]) F.line(B.onChest(S, 0.92, a, 0.15), B.onChest(S, 0.16, a * 0.9, 0.15), K.armor, 1, { bias: 0.4 });
  } else if (K.at === 1) {
    B.skirt(S, K.armor, 6.2, { flare: 1.22, rag: 0.6 });
    F.line(B.onChest(S, 0.95, -0.75, 0.25), B.onChest(S, 0.24, 0.85, 0.3), K.belt, 2, { w: 2, bias: 0.8 });
  } else if (K.at === 2) {
    B.skirt(S, K.armor, 5.2, { flare: 1.26, wave: 0.4 });
    for (let y = 0; y < 5; y++) for (let x = -2; x < 3; x++) F.dot(B.onChest(S, 0.14 + y * 0.18, x * 0.36 + (y % 2) * 0.16, 0.2), K.edge, y < 1 ? 3 : 4, { bias: 0.5 });
    F.line(B.onChest(S, 0.96, 0.02, 0.25), B.onChest(S, 0.1, 0.02, 0.25), K.armor, 0, { bias: 0.5 });
  } else {
    B.fauld(S, K.armor, 3, { tasset: 1 });
    B.cuirass(S, K.armor, { trim: K.trim });
    if (K.at === 4) for (const t of [0.55, 0.72]) F.line(B.onChest(S, t + 0.06, -0.7, 0.5), B.onChest(S, t - 0.02, 0.05, 0.6), K.edge, 3, { bias: 0.9 });
  }
  B.belt(S, K.belt, K.brass);
  if (!plate && K.at !== 0) F.box(B.add(S.P, [-1.6, -1.5, 2.2]), [1.7, 2, 1.1], K.leather, { ink: 0.05 });
  /* far arm */
  const sleeve = armored ? K.armor : K.shirt;
  const armR = [1.2, 0.98, 0.74];
  B.arm(S, 1, sleeve, armR, { fore: K.glove == null ? (armored ? K.armor : K.skin) : K.glove });
  if (K.at >= 1) B.pauldron(S, 1, K.at === 1 ? K.armor : K.at === 2 ? K.leather : K.armor, { k: plate ? 1.08 : 0.9, lames: plate ? 2 : 0, spike: K.at === 4 ? K.armor : null });
  if (!two) B.hand(S, 1, K.glove == null ? K.skin : K.glove, { cuff: K.glove });
  if (shield) heroShield(S, off, p.block);
  /* head */
  B.neck(S, K.ht >= 0 && !K.cap ? K.leather : K.skin);
  if (K.ht === -2) {
    B.mantle(S, K.cloak, { l: 4.0, w: 4.0, dp: 2.8, rag: 1.6, seed: 4 });
    B.mantle(S, K.scarf, { l: 1.5, w: 2.35, dp: 1.95, seed: 2 });
    B.inHead(S, () => B.H.hood(K.cloak, { eye: K.eye, point: 0.7 }));
  } else {
    if (!plate) B.mantle(S, K.scarf, { l: 2.1, w: 3.1, dp: 2.4, rag: 0.4 });
    else B.mantle(S, K.armor, { l: 0.9, w: 2.3, dp: 1.9 });
    B.inHead(S, () => {
      if (K.cap || K.ht === 0) {
        B.H.face(K.skin, { brow: F.mat('#241a16') });
        if (K.cap) {
          F.ball([-0.06, 0.24, 0], [1.14, 1.12, 1.0], K.helm, { n: 10, m: 4, lat0: 0.02 });
          F.ball([-0.1, -0.15, 0.82], [0.36, 0.62, 0.18], K.helm, { n: 6, m: 3 });
          F.line([1.05, 0.3, -0.2], [0.5, 0.32, 0.95], K.helmTrim, 4, { bias: 0.3 });
        } else B.H.kettle(K.helm, { strap: K.leather });
      } else if (K.ht === -1) B.H.hood(K.helm, { eye: K.eye, point: 0.5 });
      else if (K.ht === 1) B.H.barbute(K.helm, { eye: K.eye });
      else if (K.ht === 2) B.H.bascinet(K.helm, { eye: K.eye, mail: F.mat('#6a6f78', 'mail') });
      else if (K.ht === 3) B.H.great(K.helm, { trim: K.helmTrim, eye: K.eye });
      else {
        B.H.hound(K.helm, { eye: K.eye });
        B.H.plume(K.scarf, { sway: clamp((p.cloak || 0) * 0.1, -0.6, 0), l: 3.0 });
      }
    });
  }
  if (E.amulet && !K.hound) {
    const a = B.onChest(S, 0.8, 0.05, 0.55);
    F.line(B.onChest(S, 0.98, -0.4, 0.3), a, K.brass, 3, { bias: 0.7 });
    F.dot(a, F.mat(RCOL[E.amulet.rarity], 'glow'), 4, { w: 2, bias: 1 });
  }
  /* where the glow layer finds what shines on him (gearFX) */
  if (F.mark([0, 0, 0])) {
    let eyes;
    F.at(S.hd, { ...S.axH, s: S.hr }, () => (eyes = [0.36, -0.36].map(z => F.mark([1.04, 0.02, z]))));
    P._lit = { eyes, amulet: F.mark(B.onChest(S, 0.8, 0.05, 0.6)), cracks: [[0.74, -0.42], [0.6, 0.1], [0.42, -0.16], [0.24, 0.3]].map(q => F.mark(B.onChest(S, q[0], q[1], 0.6))) };
  }
  /* the weapon, laid between the body and the hand that holds it */
  if (spin) {
    if (main) F.at(S.ha[0], spinFrame(spin, 0), () => modelWeapon(main));
    if (off && !shield) F.at(S.ha[1], spinFrame(spin, 1), () => modelWeapon(off));
  } else if (model) {
    if (main && st !== 'dead') F.at(S.ha[0], { rz: -A }, () => modelWeapon(main));
    if (off && !shield) F.at(S.ha[1], { rz: -p.offA }, () => modelWeapon(off));
  } else {
    F.end(c);
    if (main && st !== 'dead') {
      c.save();
      c.translate(mx, -18 + br);
      c.rotate(A);
      drawWeapon(c, main);
      c.restore();
    }
    F.begin(c);
  }

  /* near arm over it all */
  B.arm(S, 0, sleeve, armR, { fore: K.glove == null ? (armored ? K.armor : K.wrap) : K.glove });
  if (K.at < 0)
    for (const t of [0.3, 0.55, 0.8]) {
      const a = B.mix(S.el[0], S.ha[0], t),
        d = B.unit(B.sub(S.ha[0], S.el[0]));
      F.line(B.add(a, [-d[1] * 0.8, d[0] * 0.8, 0.7]), B.add(a, [d[1] * 0.8, -d[0] * 0.8, 0.7]), K.wrap, 1, { bias: 0.5 });
    }
  if (two) B.hand(S, 1, K.glove == null ? K.skin : K.glove, {});
  B.hand(S, 0, K.glove == null ? K.skin : K.glove, { cuff: K.glove });
  if (!main && E.ring) F.dot(B.add(S.ha[0], [1, 0.3, 1]), F.mat(RCOL[E.ring.rarity], 'glow'), 4);
  if (K.at >= 1) B.pauldron(S, 0, K.at === 2 ? K.leather : K.armor, { k: plate ? 1.16 : 0.96, lames: plate ? 2 : K.at === 2 ? 1 : 0, trim: plate || K.at === 2 ? K.trim : null, spike: K.at === 4 ? K.edge : null });
  F.end(c, { edge: 1 });
}
/* what he holds, as a solid thing */
function modelWeapon(it) {
  const b = it.base,
    m = Fig.mat(metalOf(it.rarity)[1], 'metal'),
    two = b.h === 2,
    A = Arms.A,
    k = b.cls;
  if (k === 'sword') return /Falchion/.test(b.name) ? A.falchion(m) : two ? A.great(m, { l: 27 }) : A.sword(m, { l: 19 });
  if (k === 'katana') return A.sword(m, { l: two ? 27 : 21, w: 0.6, g: 2 });
  if (k === 'axe') return A.axe(m, { l: two ? 21 : 14 });
  if (k === 'hammer') return A.hammer(m, { l: two ? 20 : 13 });
  if (k === 'spear') return /Halberd/.test(b.name) ? A.halberd(m) : /Glaive/.test(b.name) ? A.glaive(m) : A.spear(m, { l: 20 });
  return (A[k] || A.sword)(m, {});
}
/* a buckler or a tall pavise, on the far arm and turned toward the enemy */
function heroShield(S, it, raised) {
  const F = Fig,
    M = metalOf(it.rarity),
    rim = F.mat(M[1], 'metal'),
    trim = F.mat(artTrim(it), 'metal'),
    wood = F.mat('#6b4a32'),
    pav = it.base.name === 'Pavise';
  F.at(B_add(S.ha[1], [1.2, pav ? -1 : 0.2, 0.6]), { ry: raised ? -0.5 : -0.62, rz: raised ? 0.06 : -0.08 }, () => {
    if (pav) {
      const h = 11,
        rows = [];
      for (let i = 0; i <= 4; i++) {
        const r = [];
        for (let j = 0; j <= 6; j++) {
          const q = j / 3 - 1;
          r.push([1.1 - q * q * 1.3 + (Math.abs(q) < 0.2 ? 0.45 : 0), h * 0.62 - (i / 4) * h * 1.15 - q * q * (i === 0 ? 0.8 : 0), q * 3.7]);
        }
        rows.push(r);
      }
      F.sheet(rows, wood, { back: Body.dim(wood) });
      const red = F.mat('#8c2622');
      for (const i of [1, 2, 3]) F.line([1.7, 5.4 - i * 2.4, 0], [1.7, 3.6 - i * 2.4, 0], red, 3, { w: 2, bias: 0.4 });
      F.line([1.2, 2.2, -2.4], [1.2, 2.2, 2.4], red, 3, { w: 2, bias: 0.6 });
      F.line([0.0, 6.4, 3.6], [0.0, -5.6, 3.6], rim, 5, { bias: 0.4 });
      F.line([0.6, 6.8, -3], [0.6, 6.8, 3], rim, 4, { bias: 0.4 });
      F.ball([1.7, 0.6, 0], [0.9, 1.1, 1.1], rim, { n: 8, m: 3 });
    } else {
      F.ball([0, 0, 0], [1.0, 3.7, 3.7], wood, { n: 12, m: 6 });
      F.tube([[0.1, 0, 0], [0.75, 0, 0]], [[3.9, 3.9], [3.5, 3.5]], rim, { n: 14, cap: 0, ink: 0.02 });
      F.ball([1.0, 0, 0], [1.1, 1.5, 1.5], rim, { n: 9, m: 4, ink: 0.02 });
      F.dot([2.1, 0.1, 0.2], trim, 5, { w: 2 });
      for (let i = 0; i < 6; i++) F.dot([0.9, Math.sin(i * 1.05 + 0.4) * 2.9, Math.cos(i * 1.05 + 0.4) * 2.9], trim, 4);
    }
  });
}
const B_add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function heroRim() {
  if (P.houndT > 0) return `rgba(200,20,14,${(0.35 + 0.15 * Math.sin(time * 9)).toFixed(2)})`;
  const pw = P.power || 0;
  if (pw < 10 || P.dead) return null;
  const a = clamp((pw - 9) / 40, 0.03, 0.16) * (0.75 + 0.25 * Math.sin(time * 3));
  const vals = Object.values(P.equip).filter(Boolean);
  const abyss = vals.some(e => e.rarity === 5 || e.aff.some(x => varies(x) && x.g === 4)),
    uniq = vals.some(e => e.rarity === 4);
  return abyss ? `rgba(200,24,16,${a.toFixed(2)})` : uniq ? `rgba(220,150,80,${a.toFixed(2)})` : `rgba(170,70,40,${a.toFixed(2)})`;
}
function gearFX(pose, br) {
  if (P.dead) return;
  const pw = P.power || 0,
    E = P.equip,
    hound = P.houndT > 0;
  const vals = Object.values(E).filter(Boolean);
  const abyss = hound || vals.some(e => e.rarity === 5 || e.aff.some(x => varies(x) && x.g === 4));
  const ec = abyss ? '#ff3a2a' : '#ffb070';
  if ((pw >= 12 && R() < pw * 0.005) || (hound && R() < 0.5))
    part({
      x: P.x + rnd(-6, 6),
      y: P.y - rnd(4, 26),
      vx: rnd(-8, 8),
      vy: rnd(-40, -15),
      g: -8,
      life: rnd(0.5, 1),
      em: true,
      col: abyss ? pick(['#ff3a2a', '#a01010']) : pick(['#ff9a4a', '#ffcf8a']),
    });
  if ((pw >= 18 && R() < 0.3) || (hound && R() < 0.6))
    part({
      type: 'dust',
      x: P.x + rnd(-7, 7),
      y: P.y - rnd(0, 20),
      vx: rnd(-6, 6) - P.vx * 0.2,
      vy: rnd(-30, -12),
      g: -6,
      life: rnd(0.6, 1.1),
      col: 'rgba(8,4,6,.7)',
      size: ri(1, 2),
    });
  const hm = E.helm,
    lit = P._lit,
    X = Math.round((P.x - camR.x) * RES) / RES,
    Y = Math.round((P.y - camR.y) * RES) / RES;
  if (lit && (hound || pw >= 16 || (hm && hm.rarity >= 4)))
    for (const e of lit.eyes) {
      Brush.seg(ectx, ec, X + e[0] - 0.5, Y + e[1], X + e[0] + 0.5, Y + e[1], 0.5);
      if (hound) Brush.seg(ectx, '#a01410', X + e[0] - P.face, Y + e[1], X + e[0] - P.face * 5 - P.vx * 0.012, Y + e[1] - 1.5, 0.5);
    }
  if (lit && E.amulet && !hound && E.amulet.rarity >= 3) {
    ectx.globalAlpha = E.amulet.rarity >= 4 ? 0.8 : 0.45;
    Brush.seg(ectx, RCOL[E.amulet.rarity], X + lit.amulet[0], Y + lit.amulet[1], X + lit.amulet[0], Y + lit.amulet[1], 1.5);
    ectx.globalAlpha = 1;
  }
  if (lit && E.armor && E.armor.rarity === 5 && !hound) {
    /* the armour is cracked, and something in it burns */
    ectx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 5);
    for (let i = 1; i < 4; i++) Brush.seg(ectx, '#ff4a2e', X + lit.cracks[i - 1][0], Y + lit.cracks[i - 1][1], X + lit.cracks[i][0], Y + lit.cracks[i][1], 0.5);
    ectx.globalAlpha = 1;
  }
  if (pw >= 14 || hound) addLight(P.x, P.y - 14, 36 + pw, hound ? 0.5 : clamp(pw / 70, 0.08, 0.28), 1, abyss ? 0.18 : 0.55, abyss ? 0.1 : 0.3);
}
