'use strict';
/* ===== things that answer when you hit them =====
   L.toys = [{ k, x, y, … }]. Your blade, bolts and lances all count.
     lamp   an oil lantern on a post. Strike it and it falls the way you hit it; if it falls in wheat, the field goes up,
            and whoever is standing in it runs about on fire
     cart   a hay cart at the top of something. Strike it and it rolls: down the hill, over whoever is on the hill, until
            it meets a wall. Through fire it takes the fire with it
     keg    black powder. Give it a second
   Wheat burns by itself wherever flames touch it, so anything of yours that burns lights it too. None of this hurts you.
   In co-op whoever strikes a thing deals what it does; everyone else is told and sees the same (message 'toy'). */
const TOY = { lampR: 16, wheat: 64 /* px a second, both ways */, gone: 1.5, cartHit: 26, cartMax: 330, kegR: 74 };
const toyDmg = k => Math.round((9 + dep() * 9 + ngp * 14) * k);

/* ---------- wheat on fire ---------- */
function lightWheat(x, y, pow) {
  if (!L || !L.grass) return false;
  for (const g of L.grass) {
    if (g.fen || g.fire || x < g.x0 - 6 || x > g.x1 + 6 || Math.abs(g.y - y) > 14) continue;
    const at = clamp(x, g.x0, g.x1);
    g.fire = { l: at, r: at, a: at, b: at, k: 1, t: 0, pow: pow || toyDmg(1.1), tk: 0 };
    AU.noise(0.9, 300, 1600, 1, 0.3, 'bandpass', 0.4);
    AU.boom(0.3);
    return true;
  }
  return false;
}
function wheatTick(dt) {
  for (const g of L.grass || []) {
    const f = g.fire;
    if (!f || f.out) continue;
    f.t += dt;
    const l0 = f.l,
      r0 = f.r;
    f.l = Math.max(g.x0, f.l - TOY.wheat * dt);
    f.r = Math.min(g.x1, f.r + TOY.wheat * dt);
    /* what is behind the front has burned down */
    const lag = TOY.wheat * TOY.gone;
    f.a = f.l <= g.x0 && f.t * TOY.wheat > lag ? Math.max(g.x0 - 20, f.a - TOY.wheat * dt) : Math.min(f.a, f.l + lag);
    f.b = f.r >= g.x1 ? Math.min(g.x1 + 20, f.b + TOY.wheat * dt) : Math.max(f.b, f.r - lag);
    f.done = f.l <= g.x0 && f.r >= g.x1 ? (f.done || 0) + dt : 0;
    if (f.done > TOY.gone + 0.8) {
      f.out = 1;
      f.a = g.x0 - 20;
      f.b = g.x1 + 20;
      continue;
    }
    for (const [x, was] of [[f.l, l0], [f.r, r0]]) {
      if (x === was) continue;
      if (R() < dt * 9) addFlame(x, g.y, f.pow, 1.4);
      for (let i = 0; i < 2; i++) part({ x: x + rnd(-10, 10), y: g.y - rnd(4, 34), vx: rnd(-20, 40), vy: rnd(-90, -30), g: -30, life: rnd(0.5, 1.2), em: true, col: pick(['#ffd27a', '#ff8a3a', '#ff5a2a']) });
    }
    /* anyone in it */
    f.tk -= dt;
    if (f.tk <= 0) {
      f.tk = 0.2;
      for (const e of enemies) {
        if (e.dead || e.intro || e.fly || e.boss || e.friendly || Math.abs(e.y - g.y) > 12) continue;
        const near = (e.x > f.l - 6 && e.x < f.l + 60) || (e.x < f.r + 6 && e.x > f.r - 60);
        if (!near) continue;
        if (toyMine(f)) setBurn(e, f.pow);
        if (!(e.panicT > 0) && ordinary(e)) {
          e.panicT = rnd(1.6, 2.6);
          e.panicD = R() < 0.5 ? 1 : -1;
          AU.scream && R() < 0.3 ? AU.scream() : 0;
        }
      }
    }
    for (const x of [f.l, f.r, (f.l + f.r) / 2]) addLight(x, g.y - 18, 130, 0.9 + 0.1 * Math.sin(time * 13 + x), 1, 0.5, 0.18);
  }
}
const toyMine = f => !COOP || f.by == null || f.by === NET.me;
function drawWheatFire() {
  for (const g of (L && L.grass) || []) {
    const f = g.fire;
    if (!f || f.out) continue;
    const wall = (x0, x1, amp) => {
      for (let x = x0; x < x1; x += 5) {
        const sx = x - camR.x;
        if (sx < -12 || sx > W + 12) continue;
        const h = (15 + 17 * Brush.H(Math.round(x / 5), 3) + 7 * Math.sin(time * 10 + x * 0.7)) * amp(x),
          sy = g.y - camR.y,
          w = Math.sin(time * 8 + x) * 3;
        if (h < 2) continue;
        pxPoly(ectx, '#8a1e0c', [[sx - 5, sy], [sx - 4 + w * 0.5, sy - h * 0.6], [sx + w, sy - h * 1.15], [sx + 4, sy - h * 0.5], [sx + 5, sy]]);
        pxPoly(ectx, '#e8601c', [[sx - 4, sy], [sx - 2 + w * 0.5, sy - h * 0.55], [sx + w * 0.8, sy - h * 0.86], [sx + 3, sy - h * 0.4], [sx + 4, sy]]);
        pxPoly(ectx, '#ffd070', [[sx - 2, sy], [sx + w * 0.5, sy - h * 0.46], [sx + 2, sy]]);
      }
    };
    const span = TOY.wheat * TOY.gone;
    wall(f.l, Math.min(f.l + span, f.r), x => clamp(1.1 - (x - f.l) / span, 0, 1) * (f.l <= g.x0 ? clamp(1 - (f.done || 0) / 1.6, 0, 1) : 1));
    wall(Math.max(f.r - span, f.l), f.r, x => clamp(1.1 - (f.r - x) / span, 0, 1) * (f.r >= g.x1 ? clamp(1 - (f.done || 0) / 1.6, 0, 1) : 1));
  }
}
/* flames of any kind light it */
after('updGround', 'world/toys', function () {
  if (L && L.grass) for (const f of flames) if (!f._w && f.t > 0.15) ((f._w = 1), lightWheat(f.x, f.y, f.pow));
});
/* on fire and out of his mind */
around('updEnemy', 'world/toys', o => function (e, dt) {
  if (!(e.panicT > 0) || e.dead || e.stun > 0) return o(e, dt);
  e.panicT -= dt;
  if (e.hitWall) e.panicD *= -1;
  e.face = e.panicD;
  e.state = 'chase';
  e.vx = approach(e.vx, e.panicD * 118, 700 * dt);
  e.vy += 900 * dt;
  if (e.onGround && R() < dt * 1.5) e.vy = -150;
  e.walk = (e.walk || 0) + dt * 15;
  e.anim += dt;
  if (e.flash > 0) e.flash -= dt;
  moveBody(e, dt);
});

/* ---------- lamps, carts and kegs ---------- */
function toyHit(t, dir, by) {
  if (t.st) return;
  t.st = 1;
  t.t = 0;
  t.dir = dir || 1;
  t.by = by == null ? (COOP ? NET.me : null) : by;
  if (by == null && COOP) everyone({ t: 'toy', i: L.toys.indexOf(t), d: t.dir, s: NET.me, ep: NET.epoch });
  AU.clang();
  shake(2);
  if (t.k === 'cart') {
    t.vx = t.dir * 90;
    AU.noise(0.5, 260, 90, 1, 0.4, 'lowpass', 0.3);
  }
}
function toysIn(box, dir) {
  for (const t of (L && L.toys) || []) {
    if (t.st) continue;
    const w = t.k === 'cart' ? 44 : 16,
      h = t.k === 'cart' ? 30 : t.k === 'lamp' ? 42 : 18;
    if (overlap(box, { x: t.x - w / 2, y: t.y - h, w, h })) toyHit(t, dir);
  }
}
after('hitBoxAll', 'world/toys', (r, hb, mv, id, hand, dirO) => toysIn(hb, dirO || P.face));
before('updProjs', 'world/toys', function () {
  if (L && L.toys && L.toys.length) for (const p of projs) if (p.from === 'p') toysIn({ x: p.x - 4, y: p.y - 4, w: 8, h: 8 }, Math.sign(p.vx) || 1);
});
function toyTick(t, dt) {
  if (!t.st || t.gone) return;
  t.t += dt;
  if (t.k === 'lamp') {
    if (t.t < 0.32 || t.lit) return;
    t.lit = 1;
    const x = t.x + t.dir * 30,
      y = findFloor(x, t.y - 20);
    AU.noise(0.25, 5200, 2400, 3, 0.3, 'highpass', 0.2);
    AU.boom(0.4);
    shake(4);
    Brush.burst(x, y - 4, 34, 'fire', { n: 12, dur: 0.35 });
    if (toyMine(t)) for (let i = -2; i <= 2; i++) addFlame(x + i * 11, y, toyDmg(0.9), 2.6);
    lightWheat(x, y) || lightWheat(x + t.dir * 14, y);
    const g = (L.grass || []).find(q => q.fire && q.fire.t === 0);
    if (g) g.fire.by = t.by;
    return;
  }
  if (t.k === 'keg') {
    if (R() < 0.6) part({ x: t.x + 3, y: t.y - 17, vx: rnd(-30, 30), vy: rnd(-70, -20), g: 160, life: 0.3, em: true, col: '#ffd27a' });
    if (t.t > 0.85) toyBoom(t);
    return;
  }
  /* the cart */
  t.w = 38;
  t.h = 22;
  const slope = tileAt(Math.floor((t.x + t.dir * 14) / T), Math.floor((t.y + 6) / T)) !== 1;
  t.vx = clamp(t.vx + t.dir * (slope || !t.onGround ? 420 : t.t < 0.6 ? 150 : -46) * dt, -TOY.cartMax, TOY.cartMax);
  t.vy = (t.vy || 0) + 900 * dt;
  const v = t.vx;
  moveBody(t, dt);
  t.roll = (t.roll || 0) + (v * dt) / 9;
  if (R() < 0.4) dust(t.x - t.dir * 16, t.y, 1);
  if (!t.fire && flames.some(f => Math.abs(f.x - t.x) < 18 && Math.abs(f.y - t.y) < 14)) t.fire = 1;
  for (const g of L.grass || []) if (!t.fire && g.fire && !g.fire.out && t.x > g.fire.l && t.x < g.fire.r && Math.abs(g.y - t.y) < 14) t.fire = 1;
  if (t.fire) {
    lightWheat(t.x, t.y);
    addLight(t.x, t.y - 20, 130, 1, 1, 0.5, 0.2);
    for (let i = 0; i < 2; i++) part({ x: t.x + rnd(-16, 16), y: t.y - rnd(12, 34), vx: -t.vx * 0.2, vy: rnd(-90, -30), g: -30, life: rnd(0.4, 0.9), em: true, col: pick(['#ffd27a', '#ff8a3a', '#ff5a2a']) });
  }
  if (Math.abs(v) > 60 && toyMine(t)) {
    t.hits = t.hits || new Set();
    for (const e of enemies) {
      if (e.dead || e.intro || e.fly || e.friendly || t.hits.has(e) || Math.abs(e.x - t.x) > 20 + e.w / 2 || Math.abs(e.y - t.y) > 26) continue;
      t.hits.add(e);
      e.lastHit = { cls: 'mace', el: null, t: time, heavy: true };
      dmgEnemy(e, toyDmg(2.6 * (Math.abs(v) / 200)), false, t.dir, 300, true);
      if (t.fire) setBurn(e, toyDmg(1));
      AU.gore && AU.gore();
      shake(4);
    }
  }
  if (t.hitWall || (Math.abs(t.vx) < 14 && t.t > 0.8) || t.t > 9 || t.y > L.h * T) {
    if (Math.abs(v) < 90 && !t.fire) {
      t.gone = 2; /* it just stops */
      t.vx = 0;
      return;
    }
    t.gone = 1;
    AU.slam();
    AU.boom(0.6);
    shake(7);
    dust(t.x, t.y, 20);
    for (let i = 0; i < 34; i++) part({ x: t.x + rnd(-16, 16), y: t.y - rnd(4, 26), vx: rnd(-150, 150), vy: rnd(-230, -40), g: 420, life: rnd(0.6, 1.4), col: pick(['#c8a452', '#a8863c', '#5a3f2a', '#3a2818']), size: 2 });
    if (t.fire && toyMine(t)) for (let i = -3; i <= 3; i++) addFlame(t.x + i * 11, t.y, toyDmg(0.9), 2.4);
    if (t.gold) for (let i = 0; i < t.gold; i++) dropGold(t.x + rnd(-10, 10), t.y - 14, ri(3, 8));
  }
}
function toyBoom(t) {
  t.gone = 1;
  AU.boom(1);
  shake(10);
  soloSlow(0.1);
  Brush.burst(t.x, t.y - 8, TOY.kegR * 0.9, 'fire', { n: 18, dur: 0.4 });
  Brush.wave(t.x, t.y - 8, TOY.kegR, TOY.kegR * 0.7, 'fire', 0.35, 3);
  dust(t.x, t.y, 16);
  for (let i = 0; i < 30; i++) part({ x: t.x + rnd(-8, 8), y: t.y - rnd(2, 16), vx: rnd(-210, 210), vy: rnd(-300, -40), g: 380, life: rnd(0.5, 1.2), em: i % 3 > 0, col: pick(['#ffe08a', '#ff8a3a', '#ff5a2a', '#4a3220', '#2a1c14']), size: i % 3 ? 1 : 2 });
  for (let i = -2; i <= 2; i++) if (toyMine(t)) addFlame(t.x + i * 13, t.y, toyDmg(0.6), 1.6);
  if (toyMine(t))
    for (const e of enemies) {
      if (e.dead || e.intro || e.friendly || Math.hypot(e.x - t.x, e.y - e.h / 2 - t.y + 8) > TOY.kegR) continue;
      dmgEnemy(e, toyDmg(3.4), false, Math.sign(e.x - t.x) || 1, 300, true);
      if (!e.dead) setBurn(e, toyDmg(0.8));
    }
  for (const q of L.toys) if (q !== t && !q.st && Math.hypot(q.x - t.x, q.y - t.y) < TOY.kegR + 14) toyHit(q, Math.sign(q.x - t.x) || 1);
  lightWheat(t.x, t.y);
}
after('update', 'world/toys', function (_, dt) {
  if (!L) return;
  if (L.grass && L.grass.length) wheatTick(dt);
  if (L.toys) for (const t of L.toys) toyTick(t, dt);
});
around('onMsg', 'world/toys', o => function (s, m) {
  if (!m || m.t !== 'toy') return o(s, m);
  if (!NET.running || !Number.isInteger(m.i) || !Number.isInteger(m.s)) return;
  if (NET.host) {
    if (s === 0 || s !== m.s) return; /* the host did his own when he struck it */
    bcast(m);
  }
  if (m.s === NET.me || m.ep !== NET.epoch || !L.toys || !L.toys[m.i]) return;
  toyHit(L.toys[m.i], m.d < 0 ? -1 : 1, m.s);
});

/* ---------- what they look like ---------- */
const ToyFig = {
  lamp(g, t) {
    const { mat, tube, box, ball, begin, end, at } = Fig,
      wood = mat('#5a3f2a'),
      iron = mat('#4a4448', 'metal'),
      glow = mat('#ffb84a', 'glow'),
      k = t.st ? clamp(t.t / 0.3, 0, 1) : 0;
    if (t.lit) return;
    begin(g);
    tube([[0, 0, 0], [0.3, 20, 0], [0, 38, 0]], [1.7, 1.4, 1.1], wood, { n: 6, ink: 0.1 });
    tube([[-0.5, 37, 0], [9, 38.5, 0]], [0.9, 0.7], wood, { n: 5 });
    ball([0, 0.6, 0], [4, 1.6, 3], mat('#4a3a2a'), { n: 8, m: 3 });
    const x = 8.4 + k * t.dir * 24 * (t.face || 1),
      y = 30 - k * k * 29,
      s = t.st ? 0 : Math.sin(time * 1.8 + t.x) * 0.12;
    at([x, y, 0], { rz: s + k * 2.4 }, () => {
      if (!k) tube([[0, 5.6, 0], [0, 8, 0]], [0.3, 0.3], iron, { n: 4 });
      tube([[0, 4.4, 0], [0, 6.2, 0]], [2.8, 0.5], iron, { n: 6 });
      box([0, -3.4, 0], [4.2, 1, 4.2], iron);
      ball([0, 0.4, 0], [2.1, 3, 2.1], glow, { n: 7, m: 4, ink: -1 });
      for (const a of [-1.9, 1.9]) tube([[a, -3, 1.6], [a, 4.4, 1.6]], [0.32, 0.32], iron, { n: 4 });
    });
    end(g);
  },
  cart(g, t) {
    const { mat, tube, box, ball, begin, end, line } = Fig,
      wood = mat('#6a4a30'),
      dark = mat('#4a3220'),
      hay = mat(t.fire ? '#7a4a1c' : '#b8923e'),
      hay2 = mat(t.fire ? '#ff8a30' : '#d2b05c', t.fire ? 'glow' : 'cloth'),
      r = t.roll || 0;
    begin(g);
    const wheel = z => {
      const p = [...Array(13)].map((_, i) => [Math.cos((i / 12) * 6.283) * 8.6, 8.8 + Math.sin((i / 12) * 6.283) * 8.6, z]);
      tube(p, p.map(() => 1.3), dark, { n: 5, cap: 0 });
      for (let i = 0; i < 4; i++) {
        const a = -r + (i * Math.PI) / 4;
        tube([[Math.cos(a) * 8, 8.8 + Math.sin(a) * 8, z], [-Math.cos(a) * 8, 8.8 - Math.sin(a) * 8, z]], [0.6, 0.6], wood, { n: 4 });
      }
      ball([0, 8.8, z], 1.8, dark, { n: 6, m: 3 });
    };
    wheel(-8);
    box([0, 10, 0], [36, 2.4, 13], wood, { ink: 0.15 });
    for (const z of [-6.4, 6.4]) box([0, 12.4, z], [36, 5, 1.2], dark, { ink: 0.15 });
    ball([-7, 18, 0], [12, 8, 7.5], hay, { n: 10, m: 6 });
    ball([8, 17.4, 0], [11, 7, 7], hay, { n: 10, m: 6 });
    ball([0, 21, 0], [12, 6.6, 6.6], hay, { n: 10, m: 6 });
    for (let i = 0; i < 11; i++) line([-15 + i * 3, 18 + (i % 3) * 2.4, 7], [-13 + i * 3 + (i % 2) * 2, 13.6 + (i % 2) * 2, 8], hay2, 4, { bias: 0.6 });
    for (const z of [-4.6, 4.6]) tube([[17, 11, z], [30, 6.4, z * 0.7]], [0.9, 0.7], wood, { n: 5 });
    wheel(8);
    end(g);
  },
  keg(g, t) {
    const { mat, tube, ball, begin, end, line } = Fig,
      wood = mat('#6a4428'),
      iron = mat('#3a363c', 'metal');
    begin(g);
    tube([[0, 0, 0], [0, 4, 0], [0, 9, 0], [0, 14, 0]], [5, 6.2, 6.2, 5], wood, { n: 10 });
    for (const y of [2.4, 11]) tube([[0, y, 0], [0, y + 1.3, 0]], [6.1, 6.3], iron, { n: 10 });
    line([0, 14, 1], [3, 17, 1], mat('#c8b890'), 4, { w: 2 });
    if (t.st) ball([3, 17.4, 1], 1.4, mat('#ffe08a', 'glow'), { n: 5, m: 3, ink: -1 });
    line([-3, 8, 6], [3, 5, 6], mat('#a02418'), 3, { w: 2, bias: 1 });
    line([-3, 5, 6], [3, 8, 6], mat('#a02418'), 3, { w: 2, bias: 1 });
    end(g);
  },
};
before('drawEnemies', 'world/toys', function () {
  for (const t of (L && L.toys) || []) {
    if (t.gone === 1 || Math.abs(t.x - camR.x - W / 2) > W / 2 + 50) continue;
    blit(g => ToyFig[t.k](g, t), t.x, t.y, t.k === 'cart' ? t.dir || t.face || 1 : t.face || 1, { rot: t.k === 'cart' && t.st && !t.gone ? Math.sin(t.t * 22) * 0.03 : 0, flash: t.st && t.t < 0.08 ? 0.5 : 0 });
    if (t.k === 'lamp' && !t.lit) addLight(t.x + 8, t.y - 30, 78, 0.8 + 0.06 * Math.sin(time * 9 + t.x), 1, 0.66, 0.3);
    if (t.k === 'cart' && t.fire) for (let i = 0; i < 5; i++) {
      const sx = t.x - camR.x - 14 + i * 7,
        sy = t.y - camR.y - 22,
        h = 16 + 8 * Math.sin(time * 11 + i * 2);
      pxPoly(ectx, '#e8601c', [[sx - 5, sy], [sx - t.dir * 5, sy - h], [sx + 5, sy]]);
      pxPoly(ectx, '#ffd070', [[sx - 2, sy], [sx - t.dir * 3, sy - h * 0.5], [sx + 2, sy]]);
    }
  }
});
after('drawFX', 'world/toys', drawWheatFire);
