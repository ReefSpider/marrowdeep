'use strict';
/* ===== hero: drawn at 2x detail so armour, helms and weapons read clearly ===== */
/* the weapon in your hand and the shield are drawn by art/gear.js */
let drawWeapon = () => {},
  drawShield = () => {};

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
    K = Wardrobe.kit(p),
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
  const lit = F.mark([0, 0, 0]) ? Wardrobe.lights.open() : null; /* only the hero in play gives light: gearFX lays it on */
  /* cloak */
  const rel = heroCloak(p),
    root = B.add(B.mix(S.mid, S.nk, 0.9), S.axC.f, -1.1);
  Wardrobe.cloak(S, rel, root, K);
  /* the ends of the red scarf */
  const nape = B.add(B.add(S.nk, S.axC.f, -1.3), [0, 0.7, 1.7]);
  for (const q of [0, 1])
    B.ribbon(nape, rel, q ? B.dim(K.scarf) : K.scarf, { l: q ? 0.62 : 0.86, w: 0.95, t: time * 1.7 + q, seed: q * 2, lift: 0.72 });
  /* legs, trunk, far arm */
  for (const i of [1, 0]) {
    B.leg(S, i, K.legs, [1.62, 1.16, 0.82]);
    Wardrobe.boot(S, i, K);
  }
  Wardrobe.trunk(S, K);
  B.belt(S, F.mat('#3d2a1c'), K.brass);
  if (K.r < 3 && !['plate', 'black', 'half'].includes(K.A.k)) F.box(B.add(S.P, [-1.6, -1.5, 2.2]), [1.7, 2, 1.1], F.mat('#5b4230'), { ink: 0.05 });
  const armR = [1.2, 0.98, 0.74];
  B.arm(S, 1, K.s, armR, { fore: K.glove.k === 'wrap' && K.A.k === 'rags' ? Wardrobe.SKIN : K.s });
  Wardrobe.shoulder(S, 1, K);
  if (!two) Wardrobe.glove(S, 1, K);
  if (shield) heroShield(S, off, p.block);
  /* head */
  B.neck(S, K.helm.A.bare ? Wardrobe.SKIN : F.mat('#5b4230'));
  Wardrobe.neck(S, K);
  Wardrobe.head(S, K, clamp((p.cloak || 0) * 0.1, -0.6, 0));
  if (E.amulet && !K.hound) {
    const a = B.onChest(S, 0.8, 0.05, 0.75);
    F.line(B.onChest(S, 0.98, -0.4, 0.4), a, K.brass, 3, { bias: 1.4 });
    F.line(B.onChest(S, 0.98, 0.5, 0.4), a, K.brass, 3, { bias: 1.4 });
    F.dot(a, F.mat(RCOL[E.amulet.rarity], 'glow'), 4, { w: 2, bias: 1.8 });
    Wardrobe.glow(a, null, RCOL[E.amulet.rarity], E.amulet.rarity > 2 ? 1.5 : 1, 0.3 + 0.15 * E.amulet.rarity);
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
  B.arm(S, 0, K.s, armR, { fore: K.glove.k === 'wrap' && K.A.k === 'rags' ? F.mat('#c0ae8c', 'bone') : K.s });
  if (two) Wardrobe.glove(S, 1, K, true);
  Wardrobe.glove(S, 0, K);
  const ring = [E.ring, E.ring2].filter(Boolean).sort((a, b) => b.rarity - a.rarity)[0];
  if (ring && ring.rarity && !K.hound) {
    const q = B.add(S.ha[0], [0.6, 0.2, 1.1]);
    F.dot(q, F.mat(RCOL[ring.rarity], 'glow'), 4, { bias: 1.4 });
    if (ring.rarity > 2) Wardrobe.glow(q, null, RCOL[ring.rarity], 1, 0.7);
  }
  Wardrobe.shoulder(S, 0, K);
  if (lit) P._lit = Wardrobe.lights.close();
  F.end(c, { edge: 1 });
}
/* what he holds, as a solid thing */
function modelWeapon(it) {
  const b = it.base,
    m = Fig.mat(bladeOf(it)[1], 'metal'),
    two = b.h === 2,
    A = Arms.A,
    k = b.cls;
  if (k === 'sword') {
    if (/Falchion/.test(b.name)) return A.falchion(m);
    const e = { trim: Fig.mat(artTrim(it), 'metal') };
    if (b.name === 'Iron Slab') return A.great(m, { l: 31, w: 3.4, ...e });
    if (b.name === "Headsman's Blade") return A.great(m, { l: 24, w: 2.6, ...e });
    return two ? A.great(m, { l: b.name === 'Zweihander' ? 29 : 25, w: b.name === 'Zweihander' ? 1.7 : 1.4, ...e }) : A.sword(m, { l: 19, ...e });
  }
  if (k === 'katana') return A.sword(m, { l: two ? 27 : 21, w: 0.6, g: 2 });
  if (k === 'axe') return A.axe(m, { l: two ? 21 : 14 });
  if (k === 'hammer') return A.hammer(m, { l: two ? 20 : 13 });
  if (k === 'spear') return /Halberd/.test(b.name) ? A.halberd(m) : /Glaive/.test(b.name) ? A.glaive(m) : A.spear(m, { l: 20 });
  return (A[k] || A.sword)(m, {});
}
/* a buckler or a tall pavise, on the far arm and turned toward the enemy */
function heroShield(S, it, raised) {
  const F = Fig,
    M = bladeOf(it),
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
  const X = Math.round((P.x - camR.x) * RES) / RES,
    Y = Math.round((P.y - camR.y) * RES) / RES;
  for (const [a, b, col, w, al] of P._lit || []) {
    if (!a || !b) continue;
    ectx.globalAlpha = clamp(al, 0, 1);
    Brush.seg(ectx, col, X + a[0], Y + a[1], X + b[0], Y + b[1], w);
  }
  ectx.globalAlpha = 1;
  if (pw >= 14 || hound) addLight(P.x, P.y - 14, 36 + pw, hound ? 0.5 : clamp(pw / 70, 0.08, 0.28), 1, abyss ? 0.18 : 0.55, abyss ? 0.1 : 0.3);
}
