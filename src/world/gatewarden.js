'use strict';
/* ===== the Gatewarden of Kesh =====
   Three and a half times your height, in iron taken off the gate he guards, with half of its door on his arm. He is here
   to be beaten: his blows are slow and enormous, each one is drawn on the ground before it lands, and he comes apart as
   you work on him. At two thirds the door on his arm breaks; at one third his helm goes and what is under it burns.
     hammer   he looks at where you are, lifts, and brings it down: it splits the street forward along the ground
     sweep    low and wide, both sides; roll through it or be above it
     stamp    stones come off the walls onto where you stood
   He is not a boss to the rest of the game (no guard, no stake, no Codex): only his bar is. WG_ holds the numbers. */
const WGN = { h: 96, w: 40, blows: 74, dmg: 30, spd: 34, cd: [1.5, 1.15, 0.85], reach: 118 };
Object.assign(EDEF, { gatewarden: { w: WGN.w, h: WGN.h, hp: 100, dmg: WGN.dmg, spd: WGN.spd, xp: 0, name: 'The Gatewarden of Kesh' } });
const WARDEN_D = { h: WGN.h, b: 1.62, hd: 0.82, body: 'plate', metal: '#6b5a4c', cloth: '#5a1c18', head: 'gatewarden', move: 'slam', weapon: 'ram', cape: '#5a1a16', fur: '#3a2a22', tab: '#6a1f1a', gilt: 1, eye: '#ffb040' };
FOE_HEADS.gatewarden = function (S, K, e) {
  const { tube, ball, line, dot, VOID, mat } = Fig;
  if (e.bare) {
    /* what the helm was for */
    ball([0, 0.1, 0], [1, 1.08, 0.86], mat('#2a1410'), { n: 10, m: 6 });
    for (const z of [0.36, -0.28]) dot([0.94, 0.16, z], mat('#ffe08a', 'glow'), 4, { bias: 0.5, w: 2 });
    line([0.9, -0.42, -0.24], [0.72, -0.5, 0.44], mat('#ff7a30', 'glow'), 4, { bias: 0.5 });
    for (let i = 0; i < 7; i++) {
      const a = time * 9 + i * 1.7;
      tube([[-0.2 + i * 0.12, 0.9, (i - 3) * 0.24], [-0.5 + Math.sin(a) * 0.3, 2.1 + Math.sin(a * 1.3) * 0.4, (i - 3) * 0.3], [-0.9 + Math.sin(a) * 0.5, 3.1 + Math.cos(a) * 0.6, (i - 3) * 0.2]], [0.42, 0.3, 0.02], mat(i % 2 ? '#ff8a30' : '#ffc050', 'glow'), { n: 5, ink: -1 });
    }
    figMark(e, 'eyes', [0.94, 0.16, 0.36]);
    return;
  }
  Body.H.great(K.metal, { trim: K.trim, eye: K.eye });
  figMark(e, 'eyes', [1.14, 0.14, 0.44]);
  /* the top of a gate on his head: five iron spikes on a bar */
  tube([[0.1, 1.24, -1.5], [0.1, 1.24, 1.5]], [0.24, 0.24], K.trim, { n: 6 });
  for (let i = -2; i <= 2; i++) tube([[0.1, 1.2, i * 0.66], [0.1, 2.5 - Math.abs(i) * 0.3, i * 0.7]], [0.24, 0.02], K.metal, { n: 5 });
};
/* a battering ram's head on a beam */
Arms.A.ram = () => {
  const { tube, box } = Fig,
    M = Arms.M;
  tube([[-8, 0, 0], [22, 0, 0]], [0.85, 0.95], M.woodD, { n: 7, ink: 0.12 });
  box([22, -3.4, 0], [7, 6.8, 6.6], M.dark, { ink: 0.2 });
  for (const x of [19.4, 24.6]) box([x, -3.8, 0], [1.1, 7.6, 7.4], M.rust, { ink: 0.05 });
  for (const y of [-2, 0.2, 2.4]) for (const z of [-1.8, 1.8]) tube([[25.4, y, z], [27.4, y, z]], [0.75, 0.05], M.steel, { n: 5, ink: 0.05 });
  return [25, 0, 0];
};
/* half a gate, by the ring it used to be opened with */
function wardenDoor(S) {
  const { mat, box, tube, at } = Fig,
    u = S.u,
    wood = mat('#5a3f2a'),
    iron = mat('#4a4448', 'metal');
  at(Body.add(S.ha[1], [2.2 * u, 0, 1.2 * u]), { ry: 0.5, s: u }, () => {
    for (let i = 0; i < 4; i++) box([-3.6 + i * 2.4, -7.6, 0], [2.3, 16 - (i % 2) * 0.8, 1.3], wood, { ink: 0.15 });
    for (const y of [-5.4, 0, 5.4]) box([0, y - 0.6, 0.5], [10.2, 1.2, 1.1], iron, { ink: 0.05 });
    const r = [...Array(11)].map((_, i) => [Math.cos((i / 10) * 6.283) * 1.7, -2.6 + Math.sin((i / 10) * 6.283) * 1.7, 1.6]);
    tube(r, r.map(() => 0.34), iron, { n: 5, cap: 0 });
    for (const x of [-4, 4]) for (const y of [-5, 0.5, 6]) Fig.ball([x, y, 1.2], 0.5, iron, { n: 5, m: 3, ink: 0.1 });
  });
}
EDRAW.gatewarden = function (g, e) {
  drawFoe(g, e, e.shieldUp ? { ...WARDEN_D, extra: wardenDoor } : WARDEN_D);
};

/* ---------- he comes out ---------- */
function wardenIn() {
  const e = mkEnemy({ x: KW.gate - 2, y: KW.low, t: 'gatewarden' });
  Object.assign(e, { x: (KW.gate + 3) * T, big: 1, shieldUp: 1, bare: 0, stage: 0, state: 'chase', cd: 1.9, face: -1, name: EDEF.gatewarden.name, kesh: 1, champ: 0, rare: 0, unique: 0, mods: null, dmg: WGN.dmg, xp: 0, coming: 1.5 });
  e.hp = e.maxhp = Math.round(keshBlow() * WGN.blows);
  enemies.push(e);
  KESH.warden = e;
  Coach.clear();
  for (let i = 0; i < 3; i++)
    setTimeout(() => {
      if (KESH.warden !== e) return;
      AU.boom(0.7 + i * 0.15);
      shake(5 + i * 3);
      dust(KW.gate * T - 4, KW.low * T, 10);
    }, i * 430);
  setTimeout(() => {
    if (KESH.warden !== e) return;
    KESH.open = 1;
    for (let y = 0; y < KW.low; y++) L.g[y][KW.gate] = L.g[y][KW.gate + 1] = 0;
    gateBurst();
    showBossName('The Gatewarden of Kesh', '門番', 'He has never let anyone through');
    if (!RM) camZT = 0.86;
  }, 1350);
}
function gateBurst() {
  const x = KW.gate * T,
    y = KW.low * T;
  AU.boom(1);
  AU.slam();
  AU.roar();
  shake(14);
  soloSlow(0.3);
  Brush.burst(x, y - 60, 80, 'fire', { n: 20, dur: 0.5 });
  dust(x, y, 40);
  for (let i = 0; i < 60; i++) part({ x: x + rnd(-10, 20), y: y - rnd(0, 130), vx: rnd(-280, -40), vy: rnd(-220, 40), g: 560, life: rnd(0.7, 1.7), col: pick(['#5a3f2a', '#3a2818', '#4a4448', '#2c2226']), size: 2 });
}

/* ---------- what he does ---------- */
before('updEnemy', 'world/gatewarden', function (e) {
  if (!e.big || e.type !== 'gatewarden') return;
  e.stun = 0;
  e.launchT = 0;
  e.toss = null;
  e.reelT = 0;
});
EAI.gatewarden = function (e, dt, c) {
  const F = KW.low * T;
  e.vy += 900 * dt;
  /* through the doors, and far enough out that there is room behind him */
  if (e.coming > 0) {
    e.coming -= dt;
    e.vx = 0;
    if (e.coming <= 0) e.out = 1;
    moveBody(e, dt);
    return;
  }
  if (e.out) {
    e.vx = -92;
    e.face = -1;
    if (e.x < (KW.gate - 8) * T) e.out = 0;
    if (Math.floor(e.walk) !== Math.floor((e.walk += dt * 4))) {
      shake(5);
      dust(e.x, e.y, 8);
      AU.boom(0.3);
    }
    moveBody(e, dt);
    return;
  }
  e.cd -= dt;
  const st = e.hp > e.maxhp * 0.66 ? 0 : e.hp > e.maxhp * 0.33 ? 1 : 2;
  if (st !== e.stage) wardenBreak(e, st);
  const P_ = e.pat;
  if (P_) {
    P_.t += dt;
    e.vx = approach(e.vx, 0, 500 * dt);
    WPAT[P_.n](e, P_, dt);
  } else {
    e.state = 'chase';
    e.face = Math.sign(c.dx) || e.face;
    e.vx = approach(e.vx, c.adx > 70 ? e.face * WGN.spd * (1 + e.stage * 0.35) : 0, 260 * dt);
    if (Math.floor(e.walk) !== Math.floor((e.walk += dt * Math.abs(e.vx) * 0.045)) && Math.abs(e.vx) > 8) {
      shake(2.5);
      dust(e.x, e.y, 5);
      AU.tone('sine', 62, 34, 0.2, 0.3, 0.2);
    }
    if (e.cd <= 0 && c.adx < 260) {
      const l = ['hammer', 'sweep', 'stamp'].filter(n => n !== e.lastP);
      e.lastP = c.adx < 60 && e.lastP !== 'sweep' ? 'sweep' : pick(l);
      e.pat = { n: e.lastP, t: 0, x: clamp(P.x, e.x - WGN.reach, e.x + WGN.reach) };
      Coach.say({ id: 'roll', k: ['Shift'], m: '転 Roll', t: 'Roll through his blow. Nothing can touch you mid-roll', done: () => P.dash > 0, max: 9 });
    }
  }
  moveBody(e, dt);
  if (e.bare && R() < 0.5) part({ x: e.x + rnd(-8, 8), y: e.y - e.h * 0.94, vx: rnd(-12, 12), vy: rnd(-70, -30), g: -20, life: rnd(0.4, 0.8), em: true, col: pick(['#ffd27a', '#ff8a3a']) });
  e.y = Math.min(e.y, F + 1);
};
const wEnd = e => {
  e.pat = null;
  e.state = 'chase';
  e.cd = WGN.cd[e.stage];
};
/* where it will land, drawn on the ground */
function wMark(x, w, k) {
  const sx = x - camR.x,
    sy = KW.low * T - camR.y;
  ectx.fillStyle = `rgba(255,70,40,${(0.16 + 0.24 * k).toFixed(2)})`;
  ectx.fillRect(sx - w / 2, sy - 3, w, 3);
  ectx.fillStyle = '#ffb090';
  ectx.fillRect(sx - (w / 2) * k, sy - 1, w * k, 1);
}
const WPAT = {
  hammer(e, p, dt) {
    const at = 0.95 - e.stage * 0.12,
      x = e.x + e.face * 62;
    e.state = p.t < at ? 'wind' : p.t < at + 0.5 ? 'slam' : 'chase';
    if (p.t < at) p.mark = [x + e.face * 34, 120, p.t / at];
    else if (!p.hit) {
      p.hit = 1;
      p.mark = null;
      AU.boom(1);
      shake(11);
      shockwave(x, e.y, 110, [e.face]);
      Brush.quake(x, e.y, 120, [e.face]);
      if (Math.abs(P.x - (x + e.face * 34)) < 66 && P.y > e.y - 26) hurtPlayer(e.dmg, e);
    }
    if (p.t > at + 0.75) wEnd(e);
  },
  sweep(e, p, dt) {
    const at = 0.72 - e.stage * 0.08;
    e.state = p.t < at ? 'wind' : p.t < at + 0.4 ? 'strike' : 'chase';
    if (p.t < at) p.mark = [e.x, WGN.reach * 1.7, p.t / at];
    else if (!p.hit) {
      p.hit = 1;
      p.mark = null;
      AU.swing(true);
      AU.spin();
      shake(6);
      Brush.wave(e.x, e.y - 12, WGN.reach * 0.85, 14, 'bare', 0.35, 4);
      if (Math.abs(P.x - e.x) < WGN.reach * 0.85 && P.y > e.y - 34) hurtPlayer(e.dmg * 0.8, e);
    }
    if (p.t > at + 0.7) wEnd(e);
  },
  stamp(e, p, dt) {
    e.state = p.t < 0.6 ? 'wind' : 'chase';
    if (p.t >= 0.6 && !p.hit) {
      p.hit = 1;
      AU.slam();
      AU.boom(0.8);
      shake(9);
      dust(e.x, e.y, 16);
      p.rocks = [...Array(5 + e.stage * 2)].map((_, i) => ({ x: P.x + (i - 2 - e.stage) * 46 + rnd(-10, 10), t: -i * 0.09 }));
    }
    for (const r of p.rocks || []) {
      r.t += dt;
      if (r.t < 0.75 || r.hit) continue;
      r.hit = 1;
      AU.slam();
      shake(4);
      Brush.quake(r.x, e.y, 24, [-1, 1]);
      dust(r.x, e.y, 8);
      if (Math.abs(P.x - r.x) < 16 && P.y > e.y - 30) hurtPlayer(e.dmg * 0.7, e);
      for (const q of enemies) if (q !== e && !q.dead && Math.abs(q.x - r.x) < 18) dmgEnemy(q, q.maxhp, true, 1, 100, true);
    }
    if (p.t > 2) wEnd(e);
  },
};
/* a piece of him goes */
function wardenBreak(e, st) {
  e.stage = st;
  e.pat = null;
  e.cd = 1.6;
  AU.roar();
  AU.clang();
  AU.boom(0.9);
  shake(12);
  soloSlow(0.35);
  const top = st === 2;
  if (top) e.bare = 1;
  else e.shieldUp = 0;
  const y = e.y - e.h * (top ? 0.95 : 0.6);
  Brush.burst(e.x, y, 54, top ? 'fire' : null, { n: 18, dur: 0.45 });
  for (let i = 0; i < 30; i++) part({ x: e.x + rnd(-14, 14), y: y + rnd(-14, 14), vx: rnd(-220, 220), vy: rnd(-260, -40), g: 620, life: rnd(0.7, 1.5), col: pick(top ? ['#6b5a4c', '#c79f48', '#3a2c26'] : ['#5a3f2a', '#3a2818', '#4a4448']), size: 2 });
  P.grit = 100;
  P.rage = 100;
  if (!top) {
    levy('ghoul', 5, KW.gate - 22, 1.2, 0.8, { face: 1 });
    speak('Cassian', 'He has nothing on that arm. Go!', 2);
  } else speak('Marshal Rook', 'Finish it!', 2);
}

/* ---------- and goes down ---------- */
around('killEnemy', 'world/gatewarden', o => function (e, dir, crit) {
  if (!e || e.type !== 'gatewarden') return o(e, dir, crit);
  if (e.dying) return;
  e.dying = 1;
  e.hp = 1;
  e.pat = null;
  e.dead = true;
  e.deadT = -2.4; /* he takes his time */
  P.streak = (P.streak || 0) + 1;
  AU.roar();
  AU.boom(1);
  AU.kill();
  AU.gore && AU.gore();
  shake(16);
  bossSlow = 1.5;
  if (!RM) camZT = 1.16;
  Brush.cut(e.x, e.y - e.h * 0.6, -0.5, { L: 120, w: 7, dur: 0.6, spikes: 14 });
  Brush.wave(e.x, e.y - e.h * 0.5, 150, 110, 'fire', 0.7, 5);
  for (const q of enemies) if (q !== e && !q.dead) dmgEnemy(q, q.maxhp * 2, true, Math.sign(q.x - e.x) || 1, 300, true);
  setTimeout(() => {
    camZT = 1;
    e.fallen = 1;
    AU.slam();
    shake(12);
    dust(e.x, KW.low * T, 40);
    Brush.quake(e.x, KW.low * T, 90, [-1, 1]);
    showBossName('The Gate of Kesh is down', '開門', 'It took you one night');
    for (let i = 0; i < 14; i++) dropGold(e.x + rnd(-40, 40), e.y - 40, ri(80, 200));
    jpArp(0, 12, 0.06, 0.35);
  }, 1900);
});
around('canExecute', 'world/gatewarden', o => e => (e.type === 'gatewarden' ? false : o(e)));

/* ---------- his bar, his marks, and the gate behind him ---------- */
after('updHud', 'world/gatewarden', function () {
  const e = KESH.on && KESH.warden,
    b = $('#bossbar');
  if (!e || e.fallen || e.coming > 0.4) return;
  b.classList.add('on');
  if (b._w !== e) {
    b._w = e;
    $('#bbName').textContent = e.name;
    $('#bbJp').textContent = '門番';
    $('#bbS').style.width = '0%';
  }
  $('#bbF').style.width = clamp(e.hp / e.maxhp, 0, 1) * 100 + '%';
  $('#target').classList.remove('on');
});
before('drawEnemies', 'world/gatewarden', function () {
  if (!inKesh()) return;
  const x = KW.gate * T + 8;
  if (Math.abs(x - camR.x - W / 2) < W) keshDoors(x, KW.low * T);
  const e = KESH.warden;
  if (!e || e.dead) return;
  const p = e.pat;
  if (p && p.mark) wMark(...p.mark);
  if (p && p.rocks)
    for (const r of p.rocks) {
      if (r.t < 0 || r.hit) continue;
      const k = r.t / 0.75;
      wMark(r.x, 30, k);
      blit(rockFig, r.x, e.y - 260 * (1 - k * k) + 6, 1, { rot: r.t * 5, sx: 0.8, sy: 0.8 });
    }
});
/* two leaves of oak and iron, nine tiles high; shut until he comes, then hanging off what is left of the hinges */
function doorLeaf(g, broken) {
  const { mat, box, tube, begin, end, at } = Fig,
    wood = mat('#4e3625'),
    iron = mat('#4a464c', 'metal');
  begin(g);
  const h = 146;
  at([0, 0, 0], { ry: broken ? -1.0 : 0.2, rz: broken ? 0.16 : 0 }, () => {
    for (let i = 0; i < 4; i++) box([-10 + i * 6.6, broken && i > 1 ? 40 + i * 9 : 0, 0], [6.2, (broken && i > 1 ? h * 0.42 : h) - (i % 2) * 3, 5], wood, { ink: 0.15 });
    for (const y of [14, 56, 98, 134]) if (!broken || y > 50) box([0, y, 2], [27, 6, 4], iron, { ink: 0.05 });
    for (const y of [16, 58, 100]) for (const q of [-9, 0, 9]) if (!broken || y > 50) Fig.ball([q, y + 1.6, 5], 1.7, iron, { n: 6, m: 3 });
    tube([[8, 70, 6], [8, 60, 8], [8, 52, 6]], [1.5, 1.9, 1.5], iron, { n: 6 });
  });
  end(g);
}
function keshDoors(x, y) {
  const o = KESH.open;
  blit(g => doorLeaf(g, o), x + (o ? 14 : 4), y, 1, { big: 1 });
}
