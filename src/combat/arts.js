'use strict';
/* ===== the arts =====
   What grit is for (combat/tactics.js fills it). Each does something a blow can't, and sets up something else:

     鎖 Red Tether    drags up to three foes to your feet, or drags you to stone, iron rings and whatever is too big to drag
     墓 Grave Slam    a leap and a crash: a crater, and everyone on it in the air, where one blow finishes them
     血 Hemorrhage    a lance through everyone in line. Whoever dies of it bursts, and that can kill his neighbours too
     居 Iaidō         one cut through a whole file of men; the wounds open a moment later
     鐘 Funeral Bell  for two and a half seconds nothing near you moves, and what can't move can be finished
     獣 The Hound     costs no grit. Rage fills as you bleed and make others bleed; then he wears you

   Cooldowns are short: what holds you back is grit. A character knows up to six and carries four, on keys 1 to 4
   (P.arts; ui/art-bar.js). The forks in the Marrow change them (marrow/brands.js). */
const ART = {
  hem: { k: '血', el: 'bleed', n: 'Hemorrhage', grit: 25, cd: 0.7 },
  slam: { k: '墓', el: 'bone', n: 'Grave Slam', grit: 30, cd: 1.2 },
  iai: { k: '居', el: 'steel', n: 'Iaidō', grit: 25, cd: 1 },
  bell: { k: '鐘', el: 'bell', n: 'Funeral Bell', grit: 45, cd: 8 },
  teth: { k: '鎖', el: 'tether', n: 'Red Tether', grit: 10, cd: 1 },
  hound: { k: '獣', el: 'hound', n: 'The Hound', rage: 100, grit: 0, cd: 0 },
};
const IAI_T = 0.24 /* from sheathing to ready */,
  SLAM_UP = 0.26,
  HOUND = { t: 10, more: 0.7, most: 15, dmg: 1.4, reach: 1.4, roar: 120, size: 1.22 };
const artCost = id => {
  const a = ART[id];
  if (id === 'slam' && has('gale-crash')) return Math.max(15, a.grit - bAttr('fin') * BK.galeFin);
  return a.grit;
};
/* '' when it can be cast now, otherwise what is missing */
function artReady(id) {
  const a = ART[id];
  if (!a || !has(id)) return 'none';
  if (a.rage) return P.houndT > 0 ? 'on' : P.rage >= a.rage ? '' : 'rage';
  if ((P.cd[id] || 0) > 0 || (id === 'teth' && P.teth)) return 'cd';
  return P.grit < artCost(id) ? 'grit' : '';
}
function castArt(id, key) {
  const why = artReady(id);
  if (why) {
    if (why === 'grit' || why === 'rage') artShort(id);
    return false;
  }
  if (CAST[id](key) === false) return false;
  P.grit -= artCost(id);
  P.cd[id] = ART[id].cd;
  P.artT = time;
  return true;
}
/* called by the hero's update: a press just before an art is ready still counts */
function castArts() {
  if (!P.arts || P.iai || P.slam || P.lunge) return;
  for (let i = 0; i < 4; i++) {
    const id = P.arts[i],
      a = 's' + (i + 1);
    if (!id || buf[a] == null) continue;
    if (artReady(id) === 'cd' && (P.cd[id] || 0) < 0.25 && time - buf[a] < 0.3) continue;
    if (took(a, 0.3)) castArt(id, String(i + 1));
  }
}
let shortT = -9;
function artShort(id) {
  if (time - shortT < 0.35) return;
  shortT = time;
  AU.tone('square', 150, 110, 0.07, 0.05, 0.05);
  if (typeof artBarShort === 'function') artBarShort(id);
}
const CAST = { hem: castHem, teth: castTether, bell: castBell, hound: startHound, slam: castSlam, iai: castIai };
const wMid = () => ((P.stats.min + P.stats.max) / 2) * (1 + (P.stats.dmgP || 0) / 100);
/* point where the mouse is, if there is one */
function artAim(lim) {
  const ai = aimInfo();
  if (!ai) return 0;
  P.face = ai.face;
  return clamp(ai.ang, -lim, lim);
}

/* ---------- 血 Hemorrhage ---------- */
function castHem() {
  const s = P.stats,
    ab = artAim(1.25),
    hm = hemMod(),
    dmg = (wMid() * 2.1 + P.lvl * 2.5) * (P.houndT > 0 ? 1.3 : 1) * hm.dm;
  AU.cast();
  AU.gore && AU.gore();
  bleed(P.x + P.face * 6, P.y - 18, 10, P.face, 0.9);
  for (const a0 of has('pact') ? [-0.2, 0, 0.2] : [0]) {
    const a = a0 + ab;
    projs.push({
      type: 'blood',
      from: 'p',
      x: P.x + P.face * 10,
      y: P.y - 17,
      vx: Math.cos(a) * 620 * P.face,
      vy: Math.sin(a) * 620,
      g: 0,
      dmg,
      r: hm.spike ? 9 : 7,
      life: 0.6,
      pierce: 1,
      hits: new Set(),
      heal: s.life * 0.012,
      kb: hm.spike ? 260 : 150,
      spike: !!hm.spike,
      burst: Math.round(dmg * 0.7),
    });
  }
  const x = P.x + P.face * 12,
    y = P.y - 17;
  Brush.burst(x, y, 16, 'blood', { n: 9, dur: 0.2 });
  Brush.lunge(x, y, P.face > 0 ? ab : Math.PI - ab, 46, 'blood', { wide: 9 });
  addLight(x, y, 60, 1, 1, 0.2, 0.12);
  P.swordA = clamp(ab, -1.2, 1.2);
  if (P.onGround) P.vx -= P.face * 70;
  else P.vy = Math.min(P.vy, -30);
  shake(2);
  if (hm.cast) hm.cast();
}
/* a body killed by a lance bursts; what it kills bursts too, three deep */
function bloodBurst(x, y, d, n) {
  fx.push({
    t: 0,
    dur: 0.12,
    upd(f) {
      if (f.done || f.t < 0.09) return;
      f.done = 1;
      const R0 = 52;
      Brush.burst(x, y, R0 * 0.8, 'blood', { n: 16, dur: 0.32 });
      Brush.wave(x, y, R0, R0 * 0.8, 'blood', 0.3, 2);
      bleed(x, y, 22, 1, 1.5);
      bleed(x, y, 22, -1, 1.5);
      AU.gore && AU.gore();
      AU.boom && AU.boom(0.25);
      shake(3);
      for (const e of enemies) {
        if (e.dead || e.intro || e.friendly || Math.hypot(e.x - x, e.y - e.h / 2 - y) > R0 + e.w / 2) continue;
        const dir = Math.sign(e.x - x) || 1;
        e.lastHit = { cls: 'lance', el: 'blood', t: time };
        dmgEnemy(e, d, false, dir, 190, !e.boss);
        if (e.dead && n < 3) bloodBurst(e.x, e.y - e.h / 2, Math.round(d * 0.85), n + 1);
      }
    },
  });
}

/* ---------- 鎖 Red Tether ---------- */
const dragged = e => !e.boss && !e.big && !e.unique && !['brute', 'knight', 'anchor', 'relicx'].includes(e.type);
function castTether() {
  AU.chain();
  const up = down('w', 'ArrowUp'),
    dn = down('s', 'ArrowDown');
  let dx = P.face * 0.72,
    dy = -0.7;
  if (up) {
    dx = P.face * 0.15;
    dy = -1;
  } else if (dn) {
    dx = P.face;
    dy = 0;
  } else {
    /* nothing pointed at: the nearest foe ahead */
    let bd = 200;
    for (const e of enemies) {
      const ex = e.x - P.x,
        ey = e.y - e.h / 2 - (P.y - 18),
        d = Math.hypot(ex, ey);
      if (e.dead || e.intro || e.friendly || Math.sign(ex) !== P.face || d > bd || Math.abs(ey) > 70) continue;
      bd = d;
      dx = ex / d;
      dy = ey / d;
    }
  }
  const l = Math.hypot(dx, dy) || 1;
  P.teth = { state: 'out', dx: dx / l, dy: dy / l, len: 0, t: 0, px: 0, py: 0, tgt: null, got: [] };
}
function updTether(dt) {
  const t = P.teth;
  if (!t) return;
  t.t += dt;
  t.got = t.got || [];
  const ox = P.x + P.face * 4,
    oy = P.y - 18,
    deep = has('chain-warden');
  if (t.state === 'out') {
    t.len += 900 * dt;
    const tx = ox + t.dx * t.len,
      ty = oy + t.dy * t.len;
    for (const e of enemies) {
      if (e.dead || e.intro || e.friendly || t.got.includes(e)) continue;
      if (Math.abs(e.x - tx) >= e.w / 2 + 8 || ty <= e.y - e.h - 6 || ty >= e.y + 6) continue;
      AU.hit(false);
      bleed(e.x, e.y - e.h / 2, 6, P.face, 1);
      if (dragged(e)) {
        t.got.push(e);
        e.stun = Math.max(e.stun || 0, 0.6);
        e.lastHit = { cls: 'lance', el: 'blood', t: time };
        dmgEnemy(e, Math.max(1, Math.round(wMid() * 0.5)), false, -P.face, 0, false);
        if (t.got.length >= (deep ? 8 : 3)) return tetherHaul(t, deep);
        continue;
      }
      if (t.got.length) return tetherHaul(t, deep);
      t.state = 'pull';
      t.tgt = e;
      t.t = 0;
      return;
    }
    if (solidPx(tx, ty)) {
      if (t.got.length) return tetherHaul(t, deep);
      t.state = 'pull';
      t.px = tx;
      t.py = ty;
      t.t = 0;
      sparks(tx, ty, 6, '#ff6a50');
      AU.clang();
      return;
    }
    if (t.len > (deep ? 230 : 200)) {
      if (t.got.length) tetherHaul(t, deep);
      else t.state = 'back';
    }
  } else if (t.state === 'back') {
    /* the hook comes home with the last of them */
    let far = 0;
    for (const e of t.got) if (!e.dead && e.reelT > 0) far = Math.max(far, Math.abs(e.x - ox));
    t.len = far ? Math.min(t.len, far) : t.len - 1200 * dt;
    if (t.len <= 6 || t.t > 0.8) P.teth = null;
  } else if (t.state === 'pull') {
    const px = t.tgt ? t.tgt.x : t.px,
      py = t.tgt ? t.tgt.y - t.tgt.h / 2 : t.py + (t.dy < -0.5 ? 28 : 10);
    const dx = px - P.x,
      dy = py - (P.y - 12),
      d = Math.hypot(dx, dy) || 1;
    t.len = Math.hypot(px - ox, (t.tgt ? t.tgt.y - t.tgt.h / 2 : t.py) - oy);
    P.vx = (dx / d) * 500;
    P.vy = (dy / d) * 500;
    if (d < 18 + (t.tgt ? t.tgt.w / 2 : 0) || t.t > 0.75 || P.hitWall) {
      P.vy = Math.min(P.vy, -170);
      P.vx *= 0.4;
      P.airJ = has('wing') ? 1 : 0;
      if (t.tgt && !t.tgt.dead) {
        /* both feet */
        strike(t.tgt, MV.cleave, ++swingId, 'main', P.face, 0.9);
        P.vx = -P.face * 90;
        shake(4);
      }
      P.teth = null;
    }
  }
}
function tetherHaul(t, deep) {
  t.state = 'back';
  t.t = 0;
  AU.chain();
  shake(3);
  t.got.forEach((e, i) => {
    e.reelT = 0.5;
    e.reelTo = { x: P.x + P.face * (17 + i * 7), y: P.y - 10 };
    e.stun = Math.max(e.stun || 0, deep ? 1.7 : 0.95);
    if (!deep) e.softT = time + 1.1; /* off his feet, not broken; the Chain Warden breaks them */
    if (WINDUP.has(e.state)) e.state = e.fly ? 'rec' : 'chase';
    shoveSend(e);
  });
}

/* ---------- 墓 Grave Slam: up, and down where you point ---------- */
function castSlam() {
  const ai = aimInfo(),
    k = (down('d', 'ArrowRight') ? 1 : 0) - (down('a', 'ArrowLeft') ? 1 : 0),
    dx = ai ? clamp(ai.dx, -130, 130) : (k || P.face) * (k ? 80 : 46);
  if (Math.abs(dx) > 4) P.face = Math.sign(dx);
  P.attack = null;
  P.teth = null;
  const hop = P.onGround || P.coyote > 0;
  P.slam = { t: 0, up: hop ? SLAM_UP : SLAM_UP * 0.55, vx: dx / (hop ? 0.44 : 0.3) };
  P.vy = hop ? -330 : -190;
  P.onGround = false;
  P.coyote = 0;
  P.sy = 1.25;
  P.inv = Math.max(P.inv, 0.4);
  AU.jump();
  AU.spin();
  dust(P.x, P.y, 8);
  Brush.burst(P.x, P.y - 2, 15, null, { n: 7, dur: 0.2 });
}
/* the leap, called by the hero's update; then the plunge takes over */
function slamLeap(dt) {
  const g = P.slam;
  g.t += dt;
  P.vx = g.vx;
  P.vy += 900 * dt;
  P.swordA = lerp(P.swordA, -1.9, Math.min(1, dt * 18));
  if (g.t < g.up) return;
  P.vx *= 0.35;
  startMove('plunge', -1, 'main');
  if (P.attack) P.attack.paid = 1;
  P.slam = null;
}

/* ---------- 居 Iaidō ---------- */
function castIai(key) {
  if (!P.equip.weapon) return false;
  P.attack = null;
  P.iai = { t: 0, ready: false, key };
  artAim(0);
  AU.noise(0.2, 800, 300, 2, 0.12, 'bandpass', 0.2);
}
function performIai() {
  const s = P.stats,
    sx = P.x,
    im = iaiMod(P.iai ? P.iai.t : 0);
  let ex = P.x;
  for (let i = 0; i < im.len; i += 4) {
    const nx = P.x + P.face * i;
    if (solidPx(nx + P.face * 6, P.y - 6) || solidPx(nx + P.face * 6, P.y - 20)) break;
    ex = nx;
  }
  const box = { x: Math.min(sx, ex) - 8, y: P.y - 34, w: Math.abs(ex - sx) + 16, h: 40 };
  const tg = enemies.filter(e => !e.dead && !e.intro && !e.friendly && overlap(box, eBox(e)));
  for (let k = 0; k < 6; k++) ghosts.push({ x: lerp(sx, ex, k / 6), y: P.y, face: P.face, a: -0.3, oa: P.offA, life: 0.3 });
  P.x = ex;
  P.inv = Math.max(P.inv, 0.45);
  P.swordA = 0.4;
  if (!P.onGround) P.vy = Math.min(P.vy, -60);
  AU.dash();
  AU.ting();
  P.iai = null;
  const y = P.y - 14;
  Brush.cut((sx + ex) / 2, y, P.face > 0 ? 0 : Math.PI, { L: Math.abs(ex - sx) / 2 + 14, w: 3.2, dur: 0.5, spikes: 0, slide: 10 });
  const dmg = wMid() * 3.6 * (1 + (P.lvl - 1) * 0.04) * im.dm * (P.houndT > 0 ? 1.3 : 1);
  for (const e of tg) if (!e.boss) e.stun = Math.max(e.stun || 0, 0.38); /* they don't know yet */
  if (im.cast) im.cast(sx, ex);
  fx.push({
    t: 0,
    dur: 0.36,
    upd(f) {
      if (f.t < 0.3 || f.done) return;
      f.done = true;
      if (tg.length) {
        impactT = 0.04;
        shake(6);
        AU.kill();
        soloSlow(0.12);
      }
      for (const e of tg) {
        if (e.dead) continue;
        if (canExecute(e) && e.hp <= dmg) {
          execute(e, P.face);
          continue;
        }
        const crit = P.clarT > 0 || R() < 0.35;
        e.lastHit = { cls: wcls('main'), el: handEl('main'), t: time, heavy: true };
        dmgEnemy(e, Math.round(dmg * (crit ? 2 : 1)), crit, P.face, 180, true, false, false);
        if (im.hit) im.hit(e, dmg);
        bleed(e.x, e.y - e.h / 2, 24, P.face, 1.6);
        Brush.cut(e.x, e.y - e.h / 2, -0.6, { L: 26 + e.w * 0.4, w: 3.4, dur: 0.4, spikes: 8 });
      }
    },
  });
}

/* ---------- 鐘 the Funeral Bell: it falls, and nobody else hears it ---------- */
const bellCv = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = document.createElement('canvas');
    c.width = 96;
    c.height = 116;
    const g = c.getContext('2d'),
      { mat, tube, ball } = Fig,
      M = mat('#5d668f', 'metal'),
      D = mat('#2b2f4e', 'metal'),
      G = mat('#a9b6ff', 'glow');
    g.setTransform(1, 0, 0, 1, 48, 108);
    Fig.begin(g);
    tube([[0, 0, 0], [0, 7, 0], [0, 24, 0], [0, 52, 0], [0, 70, 0], [0, 78, 0], [0, 82, 0]], [39, 37, 30, 25, 21, 13, 3], M, { n: 18 });
    tube([[0, 0, 0], [0, 5, 0]], [41, 40], D, { n: 18 });
    tube([[0, 58, 0], [0, 62, 0]], [25.5, 24.6], D, { n: 18 });
    const ring = [...Array(13)].map((_, i) => [Math.cos((i / 12) * Math.PI * 2) * 8, 90 + Math.sin((i / 12) * Math.PI * 2) * 8, 0]);
    tube(ring, ring.map(() => 2.6), D, { n: 7, cap: 0 });
    for (const [x, y] of [[-10, 34], [10, 34]]) ball([x, y, 25], [5, 3.2, 2], G, { n: 8, m: 4, ink: 0 });
    for (let i = 0; i < 7; i++) ball([-12 + i * 4, 22 - Math.abs(i - 3) * -1.2, 28], [1.3, 2.6, 1.4], G, { n: 5, m: 3, ink: 0 });
    Fig.end(g, { edge: 2, rim: 40 });
    return c;
  };
})();
function castBell() {
  const bx = P.x,
    by = P.y - 20,
    R0 = bellR(),
    sd = Brush.seed(),
    TOLL = ['#a2aace', '#6e76a0', '#474c72', '#23263e'],
    FALL = 0.16;
  P.inv = Math.max(P.inv, 0.35);
  AU.wind && AU.wind();
  fx.push({
    t: 0,
    dur: 1.25,
    upd(f) {
      if (f.done || f.t < FALL) return;
      f.done = 1;
      AU.bell();
      AU.boom && AU.boom(0.5);
      shake(8);
      soloSlow(0.1);
      dust(bx - 24, by + 20, 8);
      dust(bx + 24, by + 20, 8);
      if (typeof bellCast === 'function') bellCast(bx, by);
      let n = 0;
      for (const e of enemies) {
        if (e.dead || e.intro || e.friendly || e.type === 'anchor' || e.type === 'relicx') continue;
        if (Math.hypot(e.x - bx, e.y - e.h / 2 - by) >= R0) continue;
        bellHit(e);
        if (e.boss) {
          bossStagAdd(e, (e.stagMax || e.maxhp * 0.07) * 0.22, false, false);
          continue;
        }
        e.stun = Math.max(e.stun || 0, 2.6);
        e.state = e.fly ? 'rec' : 'chase';
        e.vx = Math.sign(e.x - bx) * 60;
        if (e.fly) e.vy = 0;
        e.bellT = 2.6;
        e.softT = 0;
        shoveSend(e);
        n++;
      }
      if (n) tacTip('bell', 'While the Bell rings they are all broken: strike one after another and each blow finishes one.');
    },
    draw(f) {
      const k = clamp((f.t - FALL) / (f.dur - FALL), 0, 1),
        sx = bx - camR.x,
        sy = by - camR.y,
        fall = f.t < FALL ? 1 - Math.pow(f.t / FALL, 2) : 0,
        sw = f.t < FALL ? 0 : Math.sin(f.t * 22) * 0.13 * (1 - k);
      if (k > 0)
        for (const [d, h] of [[0, 4], [0.14, 3], [0.3, 2]]) {
          const u = clamp((k - d) / (1 - d), 0, 1);
          if (u > 0) {
            const v = 1 - Math.pow(1 - u, 2);
            Brush.ring(ectx, TOLL, sx, sy, v * R0, v * R0 * 0.55, u, sd + h, h);
          }
        }
      const c = bellCv();
      ectx.save();
      ectx.globalAlpha = f.t < FALL ? 0.5 : 0.6 * Math.min(1, (1 - k) * 1.8);
      ectx.translate(Math.round(sx), Math.round(sy + 20 - 104 * 0.62 - fall * 130));
      ectx.rotate(sw);
      ectx.scale(0.62, 0.62);
      ectx.drawImage(c, -48, -4);
      ectx.restore();
      if (f.t < 0.5) addLight(bx, by, 120, 0.8 * (1 - f.t * 2), 0.7, 0.76, 1);
    },
  });
}
/* rung: three slow pale rings over the head */
after('drawEnemies', 'combat/arts', function () {
  for (const e of enemies) {
    if (!(e.bellT > 0) || e.dead) continue;
    const sx = e.x - camR.x,
      sy = e.y - e.h - 5 - camR.y;
    for (let i = 0; i < 3; i++) {
      const a = time * 3 + i * 2.1;
      ectx.fillStyle = 'rgba(220,225,255,.8)';
      ectx.fillRect(Math.round(sx + Math.cos(a) * 7), Math.round(sy + Math.sin(a) * 2), 1, 1);
    }
  }
});

/* ---------- 獣 the Hound ---------- */
function startHound() {
  P.houndT = HOUND.t;
  P.houndMore = 0;
  P.attack = null;
  P.life = Math.min(P.stats.life, P.life + P.stats.life * 0.25);
  P.rolls = rollMax();
  P.inv = Math.max(P.inv, 0.8);
  AU.roar();
  AU.boom && AU.boom(0.7);
  shake(9);
  soloSlow(0.35);
  bark('hound', true);
  unlockCodex('hound');
  ash(P.x, P.y - 14, 40);
  const x = P.x,
    y = P.y - 16;
  Brush.burst(x, y, 44, 'blood', { n: 18, dur: 0.4 });
  Brush.wave(x, y, HOUND.roar, HOUND.roar * 0.6, 'blood', 0.5, 4);
  for (const e of enemies) {
    if (e.dead || e.intro || e.friendly || Math.hypot(e.x - x, e.y - e.h / 2 - y) > HOUND.roar) continue;
    const dir = Math.sign(e.x - x) || 1;
    if (e.boss) {
      bossStagAdd(e, (e.stagMax || e.maxhp * 0.07) * 0.15, false, false);
      continue;
    }
    dmgEnemy(e, Math.round(wMid() * 1.2), false, dir, 170, true);
    if (!e.dead) e.stun = Math.max(e.stun || 0, 0.7);
    shoveSend(e);
  }
  calcStats();
}
/* his arms are longer than yours, and every kill keeps him a little longer */
around('reachOf', 'combat/arts', o => function (mv, hand) {
  const r = o(mv, hand);
  return P && P.houndT > 0 && mv.t !== 'shoot' ? r * HOUND.reach : r;
});
/* he is bigger than you, too */
around('heroPose', 'combat/arts', o => function () {
  const p = o();
  if (P.houndT > 0 && !P.dead) {
    const k = HOUND.size;
    p.sx *= k;
    p.sy *= k;
  }
  return p;
});
after('killEnemy', 'combat/arts', function (r, e) {
  if (!P || P._remote || !(P.houndT > 0) || !e || !e.dead || e._hm) return;
  e._hm = 1;
  if ((P.houndMore || 0) >= HOUND.most - HOUND.t) return;
  P.houndMore = (P.houndMore || 0) + HOUND.more;
  P.houndT = Math.min(HOUND.t, P.houndT + HOUND.more);
});
/* and he does not go round people */
after('updPlayer', 'combat/arts', function () {
  if (!P || P._remote || P.dead || !(P.houndT > 0) || !(P.dash > 0)) return;
  if (P._maulN !== P.dashN) {
    P._maulN = P.dashN;
    P._maulId = ++swingId;
    AU.spin();
  }
  hitBoxAll({ x: P.x - 20, y: P.y - 34, w: 40, h: 36 }, MV.cleave, P._maulId, 'main', P.face, 0.6);
});
