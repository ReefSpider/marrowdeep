'use strict';
/* ===== bosses: pattern framework, horror sprites ===== */
const FLOOR = () => 16 * T;
function spawnBoss(key) {
  const B = BOSSES[key];
  const e = {
    boss: 1,
    kind: key,
    type: 'boss',
    x: L.w * T - 130,
    y: FLOOR(),
    w: B.w,
    h: B.h,
    vx: 0,
    vy: 0,
    face: -1,
    hp: Math.round(B.hp * 0.8 * (1 + ngp * 0.9)),
    dmg: 12 + dep() * 2.2 + ngp * 9,
    phase: 1,
    state: 'idle',
    st: 0,
    cd: 1.6,
    pat: null,
    anim: 0,
    flash: 0,
    intro: true,
    fly: !!B.fly,
    hitId: -1,
    dead: false,
    deadT: 0,
    name: B.name,
    jp: B.jp,
    last: '',
    alpha: 1,
    onGround: false,
    minions: [],
  };
  e.maxhp = e.hp;
  if (e.fly) e.y = FLOOR() - 70;
  return e;
}
/* where the next blow lands, and when: hatched red that fills from the ground up. When it is full, it falls */
function drawDanger(x, y, w, h, k) {
  const g = ectx,
    sx = Math.round((x - camR.x) * RES) / RES,
    sy = Math.round((y - camR.y) * RES) / RES;
  if (sx > W || sx + w < 0) return;
  k = clamp(k, 0, 1);
  const q0 = w > 200 ? 0.4 : 1; /* a whole road of it need not shout */
  g.fillStyle = '#ff3420';
  g.globalAlpha = (0.07 + 0.05 * k) * q0;
  g.fillRect(sx, sy, w, h);
  g.globalAlpha = (0.13 + 0.12 * k) * q0;
  g.fillRect(sx, sy + h * (1 - k), w, h * k);
  if (h > 8) {
    g.save();
    g.beginPath();
    g.rect(sx, sy, w, h);
    g.clip();
    g.globalAlpha = (0.22 + 0.4 * k) * q0;
    g.strokeStyle = '#ff5a3c';
    g.lineWidth = 0.5;
    g.beginPath();
    for (let q = Math.max(-h, -sx - h) - ((time * 9) % 6); q < Math.min(w, W - sx); q += 6) {
      g.moveTo(sx + q, sy + h);
      g.lineTo(sx + q + h * 0.8, sy);
    }
    g.stroke();
    g.restore();
  }
  g.globalAlpha = 0.6 + 0.35 * Math.abs(Math.sin(time * (6 + k * 10)));
  g.fillStyle = '#ffb08a';
  g.fillRect(sx, sy + h - 1, w, 1);
  for (const q of [sx, sx + w - 0.5]) g.fillRect(q, sy + Math.max(0, h - 7), 0.5, Math.min(7, h));
  g.globalAlpha = 1;
}
function teleRect(x, y, w, h, dur) {
  fx.push({
    t: 0,
    dur,
    haz: 1,
    draw(f) {
      drawDanger(x, y, w, h, f.t / dur);
    },
  });
}
function hazard(x, y, w, h, dur, dmg, src, draw) {
  fx.push({
    t: 0,
    dur,
    haz: 1,
    hit: false,
    upd(f) {
      if (!f.hit && overlap({ x: f.x ?? x, y, w, h }, pBox())) {
        f.hit = true;
        hurtPlayer(dmg, src);
      }
    },
    draw,
  });
}
const BOSS_PROJ = { mother: 'tear', choir: 'note', tithe: 'tooth', saint: 'knife', count: 'orb' };
const RAIN_PROJ = { mother: 'tear', choir: 'tooth', tithe: 'tooth', saint: 'knife', count: 'orb' };

function startPat(e) {
  const kit = BOSSES[e.kind].kit[e.phase - 1];
  let n = pick(kit);
  if (n === e.last) n = pick(kit);
  e.last = n;
  e.pat = { name: n, t: 0, hit: false, i: 0 };
  const p = e.pat;
  e.face = Math.sign(P.x - e.x) || e.face;
  if (n === 'slam' || n === 'slam3') {
    p.tx = P.x;
    teleRect(p.tx - 24, FLOOR() - 72, 48, 72, 0.8);
    AU.growl();
  } else if (n === 'sweep') {
    p.dir = Math.sign(P.x - e.x) || 1;
    teleRect(T, FLOOR() - 18, (L.w - 2) * T, 18, 0.9);
    AU.growl();
  } else if (n === 'pull') {
    AU.roar();
  } else if (n === 'beam' || n === 'beam2') {
    p.cols = [];
    const k = n === 'beam2' ? 5 : 3;
    for (let i = 0; i < k; i++) p.cols.push(i === 0 ? P.x : clamp(P.x + rnd(-200, 200), 30, L.w * T - 30));
    p.cols.forEach(x => teleRect(x - 11, 0, 22, FLOOR(), 0.85));
    AU.ting();
  } else if (n === 'charge') {
    teleRect(Math.min(e.x, e.x + e.face * 500), FLOOR() - 30, 500, 30, 0.7);
    AU.growl();
  } else if (n === 'duel') {
    AU.noise(0.3, 600, 2000, 2, 0.2, 'bandpass', 0.3);
  } else if (n === 'tendril') {
    p.next = 0;
  } else if (n === 'teleport') {
    AU.noise(0.4, 3000, 300, 1, 0.25, 'bandpass', 0.5);
  } else startPat2(e, n, p);
}
function bossProj(e, a, sp, type, r) {
  eProj({
    type: type || BOSS_PROJ[e.kind],
    x: e.x,
    y: e.y - e.h * 0.6,
    vx: Math.cos(a) * sp,
    vy: Math.sin(a) * sp,
    dmg: e.dmg * 0.75,
    r: r || 4,
    life: 4,
    ghost: true,
  });
}
function runPat(e, dt) {
  const p = e.pat,
    n = p.name,
    F = FLOOR();
  p.t += dt;
  const t = p.t;
  if (n === 'slam' || n === 'slam3') {
    const times = n === 'slam3' ? [0.8, 1.5, 2.2] : [0.8];
    const ti = times[p.i];
    if (ti != null && t >= ti) {
      p.i++;
      p.hitX = p.tx;
      hazard(p.tx - 24, F - 72, 48, 72, 0.15, e.dmg * 1.2, e);
      shockwave(p.tx, F, 40, [-1, 1]);
      shake(8);
      p.slamT = t;
      if (p.i < times.length) {
        p.tx = P.x;
        teleRect(p.tx - 24, F - 72, 48, 72, 0.65);
      }
    }
    if (t >= (n === 'slam3' ? 2.9 : 1.4)) endPat(e, 1.3);
  } else if (n === 'sweep') {
    if (t >= 0.9 && !p.go) {
      p.go = 1;
      p.sx = p.dir > 0 ? T : (L.w - 1) * T;
      AU.swing(true);
      AU.chain();
      fx.push({
        t: 0,
        dur: 0.65,
        haz: 1,
        hit: false,
        x: p.sx,
        upd(f) {
          f.x = p.dir > 0 ? lerp(T, (L.w - 1) * T, f.t / 0.65) : lerp((L.w - 1) * T, T, f.t / 0.65);
          if (!f.hit && overlap({ x: f.x - 16, y: F - 18, w: 32, h: 18 }, pBox())) {
            f.hit = true;
            hurtPlayer(e.dmg * 1.1, { x: f.x - p.dir * 20 });
          }
        },
        draw(f) {
          ectx.fillStyle = 'rgba(255,220,200,.85)';
          ectx.fillRect(f.x - 14 - camR.x, F - 12 - camR.y, 28, 3);
          ectx.fillStyle = 'rgba(200,30,20,.5)';
          ectx.fillRect(f.x - 40 * p.dir - camR.x, F - 11 - camR.y, 40, 2);
          for (let i = 0; i < 2; i++) sparks(f.x, F - 6, 1);
        },
      });
    }
    if (t >= 1.8) endPat(e, 1.1);
  } else if (n === 'ring' || n === 'ring2') {
    const waves = n === 'ring2' ? [0.6, 1.05] : [0.6];
    if (p.i < waves.length && t >= waves[p.i]) {
      const N = e.phase > 1 ? 18 : 14,
        off = (p.i * Math.PI) / N;
      for (let i = 0; i < N; i++) bossProj(e, (i / N) * Math.PI * 2 + off, e.phase > 1 ? 150 : 125);
      p.i++;
      AU.scream();
      shake(3);
    }
    if (t >= 1.6) endPat(e, 1.2);
  } else if (n === 'volley') {
    const k = e.phase > 1 ? 7 : 5;
    if (p.i < k && t >= 0.4 + p.i * 0.17) {
      const a = Math.atan2(P.y - 14 - (e.y - e.h * 0.6), P.x - e.x) + rnd(-0.12, 0.12);
      bossProj(e, a, 210);
      p.i++;
      AU.noise(0.08, 2400, 1200, 3, 0.15, 'bandpass', 0.2);
    }
    if (t >= 1.8) endPat(e, 1);
  } else if (n === 'rain') {
    const k = e.phase > 1 ? 14 : 10;
    if (!p.xs) {
      p.xs = [];
      for (let i = 0; i < k; i++) {
        p.xs.push(i % 3 === 0 ? P.x + rnd(-20, 20) : rnd(2 * T, (L.w - 2) * T));
      }
      p.xs.forEach((x, i) =>
        setTimeout(() => {
          if (e.dead || mode !== 'play') return;
          teleRect(x - 5, 0, 10, F, 0.55);
        }, i * 110)
      );
    }
    while (p.i < k && t >= 0.6 + p.i * 0.11) {
      const x = p.xs[p.i];
      eProj({ type: RAIN_PROJ[e.kind], x, y: camR.y - 10, vx: 0, vy: 320, dmg: e.dmg * 0.7, r: 4, life: 3, ghost: true });
      p.i++;
    }
    if (t >= k * 0.11 + 1.4) endPat(e, 1);
  } else if (n === 'summon') {
    if (!p.done && t >= 0.5) {
      p.done = 1;
      const alive = enemies.filter(o => !o.dead && !o.boss).length;
      const k = Math.max(0, Math.min(3, 5 - alive));
      const mt = BOSSES[e.kind].minion;
      for (let i = 0; i < k; i++) {
        const m = mkEnemy({ x: (e.x + rnd(-60, 60)) / T, y: mt === 'wraith' || mt === 'witch' ? (F - 60) / T : F / T, t: mt });
        m.x = clamp(m.x, 2 * T, (L.w - 2) * T);
        enemies.push(m);
        ash(m.x, m.y - 8, 14);
      }
      AU.scream();
    }
    if (t >= 1.3) endPat(e, 1.4);
  } else if (n === 'dive') {
    if (t < 0.8) {
      e.x = lerp(e.x, P.x, dt * 3);
      e.y = lerp(e.y, F - 140, dt * 4);
    } else if (t < 1.15) {
      e.x += Math.sin(t * 60) * 0.6;
      if (!p.tele) {
        p.tele = 1;
        teleRect(e.x - 30, F - 60, 60, 60, 0.35);
      }
    } else if (!p.landed) {
      e.y += 520 * dt;
      if (e.y >= F - 4) {
        e.y = F - 4;
        p.landed = 1;
        shockwave(e.x, F, 50, [-1, 1]);
        hazard(e.x - 50, F - 30, 100, 30, 0.15, e.dmg * 1.2, e);
        shake(9);
      }
    } else {
      e.y = lerp(e.y, F - 70, dt * 3);
      if (t > 2.4) endPat(e, 1);
    }
  } else if (n === 'charge') {
    if (t >= 0.7) {
      if (!p.go) {
        p.go = 1;
        AU.roar();
      }
      e.vx = e.face * 370;
      e.x += e.vx * dt;
      if (R() < 0.5) dust(e.x, F, 2);
      if (e.x < 2 * T + e.w / 2 || e.x > (L.w - 2) * T - e.w / 2 || t > 1.9) {
        e.x = clamp(e.x, 2 * T + e.w / 2, (L.w - 2) * T - e.w / 2);
        e.vx = 0;
        shake(8);
        AU.slam();
        dust(e.x, F, 14);
        endPat(e, 1.6);
      }
    }
  } else if (n === 'pull') {
    if (t > 0.4 && t < 2) {
      if (P.dash <= 0 && !P.dead) {
        P.vx += Math.sign(e.x - P.x) * 520 * dt;
      }
      if (R() < 0.6)
        part({
          type: 'dust',
          x: e.x + Math.sign(P.x - e.x) * rnd(30, 160),
          y: F - rnd(4, 40),
          vx: Math.sign(e.x - P.x) * 200,
          vy: 0,
          g: 0,
          life: 0.5,
          col: 'rgba(200,190,170,.35)',
          size: 1,
        });
    }
    if (t >= 2 && !p.hit) {
      p.hit = 1;
      hazard(e.x - 50, F - 60, 100, 60, 0.15, e.dmg * 1.4, e);
      AU.slam();
      shake(7);
    }
    if (t >= 2.5) endPat(e, 1.2);
  } else if (n === 'beam' || n === 'beam2') {
    if (t >= 0.85 && !p.go) {
      p.go = 1;
      AU.boom(0.6);
      shake(5);
      p.cols.forEach(x => {
        hazard(x - 11, 0, 22, F, 0.45, e.dmg * 1.1, { x }, f => {
          const k = 1 - f.t / f.dur;
          ectx.fillStyle = `rgba(255,240,200,${(k * 0.9).toFixed(2)})`;
          ectx.fillRect(x - 8 - camR.x, 0, 16, F - camR.y);
          ectx.fillStyle = `rgba(255,200,120,${(k * 0.5).toFixed(2)})`;
          ectx.fillRect(x - 12 - camR.x, 0, 24, F - camR.y);
          lights.length < LMAX && addLight(x, F - 40, 80, 1.2 * k, 1, 0.85, 0.6);
        });
      });
    }
    if (n === 'beam2' && t >= 1.2 && !p.second) {
      p.second = 1;
      p.cols = p.cols.map(x => clamp(x + rnd(-90, 90), 30, L.w * T - 30));
      p.cols.forEach(x => teleRect(x - 11, 0, 22, F, 0.7));
      p.go = 0;
      p.t = 0.15;
    }
    if (t >= 1.8 && (n === 'beam' || p.second)) endPat(e, 1.2);
  } else if (n === 'teleport') {
    if (t < 0.4) e.alpha = 1 - t / 0.4;
    else if (!p.moved) {
      p.moved = 1;
      let nx = e.x;
      for (let i = 0; i < 10; i++) {
        nx = rnd(3 * T, (L.w - 3) * T);
        if (Math.abs(nx - P.x) > 120) break;
      }
      e.x = nx;
      ash(e.x, e.y - 40, 20);
    } else {
      e.alpha = Math.min(1, (t - 0.4) / 0.4);
      if (t >= 0.9) {
        e.alpha = 1;
        endPat(e, 0.6);
      }
    }
  } else if (n === 'duel') {
    const dx = P.x - e.x;
    if (t < 0.5 && Math.abs(dx) > 34) {
      e.face = Math.sign(dx) || 1;
      e.x += e.face * 320 * dt;
    }
    const sl = [0.55, 0.85, 1.15];
    if (p.i < 3 && t >= sl[p.i] - 0.14 && !p.tele) {
      p.tele = 1;
      sparks(e.x + e.face * 12, e.y - 26, 4, '#fff2d0');
      AU.ting();
    }
    if (p.i < 3 && t >= sl[p.i]) {
      p.tele = 0;
      p.i++;
      p.swing = t;
      AU.swing(true);
      e.face = Math.sign(P.x - e.x) || e.face;
      e.x += e.face * 14;
      hazard(e.face > 0 ? e.x : e.x - 48, e.y - 34, 48, 34, 0.1, e.dmg, e);
    }
    if (t >= 1.6) endPat(e, 0.9);
  } else if (n === 'leap') {
    if (!p.go) {
      p.go = 1;
      e.vy = -430;
      e.vx = (P.x - e.x) / 0.95;
      AU.growl();
    }
    e.vy += 900 * dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (e.y >= F && e.vy > 0) {
      e.y = F;
      e.vy = 0;
      e.vx = 0;
      if (!p.hit) {
        p.hit = 1;
        shockwave(e.x, F, 50, [-1, 1]);
        hazard(e.x - 44, F - 24, 88, 24, 0.15, e.dmg * 1.2, e);
      }
    }
    if (p.hit && t > 1.6) endPat(e, 1);
    e.x = clamp(e.x, 2 * T, (L.w - 2) * T);
  } else if (n === 'wave') {
    if (p.i < 2 && t >= 0.5 + p.i * 0.5) {
      p.i++;
      const d = Math.sign(P.x - e.x) || 1;
      eProj({ type: 'wave', x: e.x + d * 10, y: F - 1, vx: d * 250, vy: 0, dmg: e.dmg * 0.9, r: 7, life: 2.5, ghost: true });
      AU.swing(true);
    }
    if (t >= 1.6) endPat(e, 1);
  } else if (n === 'tendril') {
    while (p.i < 7 && t >= p.i * 0.33) {
      const x = clamp(P.x + rnd(-8, 8), 2 * T, (L.w - 2) * T);
      p.i++;
      teleRect(x - 9, F - 10, 18, 10, 0.45);
      setTimeout(() => {
        if (e.dead || mode !== 'play') return;
        AU.noise(0.25, 200, 900, 2, 0.3, 'bandpass', 0.3);
        hazard(x - 9, F - 64, 18, 64, 0.35, e.dmg, { x }, f => {
          const k = Math.min(1, f.t / 0.1) * (1 - Math.max(0, (f.t - 0.25) / 0.1));
          const hgt = 64 * k;
          ctx.fillStyle = '#3a0a0a';
          ctx.fillRect(x - 5 - camR.x, F - hgt - camR.y, 10, hgt);
          ctx.fillStyle = '#5a1414';
          ctx.fillRect(x - 3 - camR.x, F - hgt - camR.y, 3, hgt);
          for (let i = 0; i < hgt; i += 8) {
            ctx.fillStyle = '#cdbf9e';
            ctx.fillRect(x + 4 - camR.x, F - hgt + i - camR.y, 3, 1);
          }
          ectx.fillStyle = 'rgba(255,40,30,.4)';
          ectx.fillRect(x - 1 - camR.x, F - hgt - camR.y, 2, hgt);
        });
      }, 450);
    }
    if (t >= 7 * 0.33 + 0.9) endPat(e, 1);
  } else if (!runPat2(e, dt, p, n, t, F)) endPat(e, 1);
}
function bossIdle(e, dt) {
  const F = FLOOR(),
    dx = P.x - e.x;
  e.face = Math.sign(dx) || e.face;
  if (e.kind === 'choir' || e.kind === 'saint' || (e.kind === 'count' && e.phase > 1)) {
    const ty = F - (e.kind === 'count' ? 110 : e.kind === 'saint' ? 62 : 76) + Math.sin(e.anim * 1.3) * 8;
    const tx = e.kind === 'count' ? (L.w * T) / 2 + Math.sin(e.anim * 0.4) * 120 : P.x + Math.sin(e.anim * 0.6) * 90 - dx * 0.2;
    e.x = lerp(e.x, clamp(tx, 3 * T, (L.w - 3) * T), dt * (e.kind === 'saint' ? 0.8 : 1.2));
    e.y = lerp(e.y, ty, dt * 2);
    return;
  }
  const sp = e.kind === 'count' ? 95 : e.kind === 'tithe' ? 26 : 20;
  e.vx = approach(e.vx, Math.abs(dx) > (e.kind === 'count' ? 50 : 90) ? e.face * sp : 0, 300 * dt);
  e.vy += 900 * dt;
  moveBody(e, dt);
}
function updBoss(e, dt) {
  e.flash -= dt;
  if (e.dead) {
    e.deadT += dt;
    if (R() < 0.7) ash(e.x + rnd(-e.w / 2, e.w / 2), e.y - rnd(0, e.h), 2);
    if (R() < 0.3) bleed(e.x + rnd(-e.w / 2, e.w / 2), e.y - rnd(0, e.h), 2, R() < 0.5 ? 1 : -1, 1);
    return;
  }
  if (e.intro) {
    return;
  }
  if (e.phase === 1 && e.hp < e.maxhp * 0.5) {
    e.phase = 2;
    e.pat = null;
    e.state = 'roar';
    e.st = 1.8;
    e.alpha = 1;
    AU.roar();
    shake(9);
    impactT = 0.12;
    fx = fx.filter(f => !f.haz);
    bossPhase(e);
  } else if (e.phase === 2 && e.hp < e.maxhp * 0.22 && BOSSES[e.kind].kit[2]) {
    e.phase = 3;
    e.pat = null;
    e.state = 'roar';
    e.st = 2.2;
    e.alpha = 1;
    e.shield = 0;
    AU.roar();
    AU.scream();
    shake(12);
    impactT = 0.16;
    fx = fx.filter(f => !f.haz);
    bossPhase3(e);
  }
  bossStagTick(e, dt);
  if (e.state === 'stagger') {
    e.st -= dt;
    e.alpha = 1;
    e.vx = approach(e.vx || 0, 0, 400 * dt);
    if (!e.fly) {
      e.vy += 900 * dt;
      moveBody(e, dt);
    } else e.y = lerp(e.y, FLOOR() - 24, dt * 3);
    if (R() < 0.3) sparks(e.x + rnd(-e.w / 2, e.w / 2), e.y - e.h * rnd(0.3, 0.9), 1, '#fff1c8');
    if (e.st <= 0) {
      e.state = 'idle';
      e.cd = 0.6;
      e.stag = 0;
    }
    return;
  }
  if (e.state === 'roar') {
    e.st -= dt;
    e.flash = Math.sin(e.st * 30) > 0 ? 0.1 : 0;
    if (e.st <= 0) e.state = 'idle';
    return;
  }
  if (e.anchorsUp) {
    const n = enemies.filter(o => !o.dead && o.type === 'anchor').length;
    if (n === 0) {
      e.anchorsUp = 0;
      toast('The anchors break. The Collector staggers.');
      bossBreak(e, 1.6);
    } else e.hp = Math.min(e.maxhp * (e.phase === 3 ? 0.22 : 0.5), e.hp + e.maxhp * 0.006 * n * dt);
  }
  if (e.shield) {
    e.shieldT -= dt;
    const n = enemies.filter(o => !o.dead && o.type === 'relicx').length;
    if (n === 0) {
      e.shield = 0;
      toast('Her reliquaries are broken.');
      bossBreak(e, 2);
    } else if (e.shieldT <= 0) {
      e.shield = 0;
      for (let i = 0; i < 24; i++) bossProj(e, (i / 24) * Math.PI * 2, 170);
      AU.scream();
      shake(8);
      for (const o of enemies)
        if (o.type === 'relicx' && !o.dead) {
          o.dead = true;
          o.deadT = 9;
          ash(o.x, o.y - 8, 10);
        }
    }
  }
  if (!P.dead && P.ghostT <= 0 && e.alpha > 0.5 && overlap(eBox(e), pBox())) hurtPlayer(e.dmg * 0.6, e);
  if (e.pat) {
    runPat(e, dt);
    if (
      e.kind !== 'choir' &&
      e.kind !== 'saint' &&
      !(e.kind === 'count' && e.phase > 1) &&
      e.pat &&
      e.pat.name !== 'leap' &&
      e.pat.name !== 'charge'
    ) {
      e.vy += 900 * dt;
      e.vx = approach(e.vx, 0, 400 * dt);
      moveBody(e, dt);
    }
    return;
  }
  bossIdle(e, dt);
  e.cd -= dt;
  if (e.cd <= 0) startPat(e);
}
function bossPhase(e) {
  if (e.kind === 'count') {
    const p2 = BOSSES.count.p2;
    e.w = p2.w;
    e.h = p2.h;
    e.fly = true;
    e.y = FLOOR() - 110;
    e.x = (L.w * T) / 2;
    e.hp = e.maxhp;
    e.name = p2.name;
    e.jp = p2.jp;
    L.wound = 0.6;
    for (let i = 0; i < 60; i++) bleed(e.x, e.y - 40, 2, R() < 0.5 ? 1 : -1, 2);
    showBossName(p2.name, p2.jp, p2.sub);
  } else showBossName(e.name, e.jp, 'It is angry now.');
}

/* ---------- boss sprites ---------- */
/* how each boss is drawn: filled in by art/figures/bosses */
const BDRAW = {};
function drawBoss(e) {
  const F = FLOOR();
  const alpha = e.dead ? clamp(1 - e.deadT / 2.2, 0, 1) : e.alpha == null ? 1 : e.alpha;
  blit(g => BDRAW[e.kind](g, e), e.x, e.y, e.face, {
    big: 1,
    flash: e.flash > 0 ? 1 : 0,
    alpha,
    rim: e.phase > 1 && !e.dead ? 'rgba(180,20,14,.35)' : null,
  });
  bossReach(e, F);
  if (e.dead) return;
  figGlow(e, e.x, e.y);
  foeStroke(e, e.x, e.y);
  if (e.kind === 'saint' && e._halo) {
    ectx.globalAlpha = e.alpha == null ? 1 : e.alpha;
    Brush.halo('#a8843e', e.x - camR.x + e._halo[0], e.y - camR.y + e._halo[1], 15, 15, 0.5 * ectx.globalAlpha);
  } else if (e.kind === 'count' && e.phase > 1) {
    const lx = clamp((P.x - e.x) / 200, -1, 1) * 10;
    ectx.fillStyle = 'rgba(255,40,22,.9)';
    ectx.beginPath();
    ectx.arc(e.x - camR.x + lx, e.y - camR.y - 38, 10, 0, Math.PI * 2);
    ectx.fill();
  }
  if (e.kind === 'count' && e.phase > 1) {
    const lx = clamp((P.x - e.x) / 200, -1, 1) * 10;
    rect(ctx, Math.round(e.x + lx - 1 - camR.x), Math.round(e.y - 46 - camR.y), 3, 16, '#050102');
    addLight(e.x, e.y - 40, 140, 1.2, 1, 0.2, 0.12);
  } else addLight(e.x, e.y - e.h * 0.6, 90, 0.5, 1, 0.4, 0.3);
}

/* ---------- stagger: hit hard and often and even a horror loses its footing ---------- */
const PHASE3_SUB = {
  mother: 'She stops singing.',
  choir: 'The seventh mouth opens.',
  tithe: 'He reaches for your receipt.',
  saint: 'The mask cracks.',
  count: 'It looks at you. Only at you.',
};
function bossPhase3(e) {
  showBossName(e.name, e.jp, PHASE3_SUB[e.kind] || 'The last of it.');
  cutIn(e.kind === 'count' ? 'wound' : e.kind, e.name, '第三幕', 1.6);
  if (typeof MUS !== 'undefined') MUS.setMood('boss');
  camZT = 1.12;
  setTimeout(() => {
    camZT = 1;
  }, 1600);
}
function bossStagTick(e, dt) {
  e.stagMax = e.stagMax || e.maxhp * 0.16;
  if (!(e.stagHit > time - 2.5)) e.stag = Math.max(0, (e.stag || 0) - e.stagMax * 0.08 * dt);
}
function bossStagAdd(e, d, heavy, crit) {
  if (e.state === 'stagger' || e.state === 'roar' || e.intro) return;
  e.stagMax = e.stagMax || e.maxhp * 0.16;
  e.stag = (e.stag || 0) + d * (heavy ? 1.7 : 1) * (crit ? 1.4 : 1);
  e.stagHit = time;
  if (e.stag >= e.stagMax) bossBreak(e, 2.4);
}
function bossBreak(e, dur) {
  if (e.dead) return;
  e.state = 'stagger';
  e.st = dur;
  e.pat = null;
  e.stag = e.stagMax;
  fx = fx.filter(f => !f.haz);
  AU.clang();
  AU.ting();
  AU.boom(0.6);
  AU.toll && AU.toll();
  impactT = 0.12;
  freeze = 0.14;
  shake(9);
  sparks(e.x, e.y - e.h * 0.6, 30, '#fff6d8');
  showBossName('崩し', 'KUZUSHI', 'Broken stance. Strike now.');
  camZT = 1.08;
  setTimeout(() => {
    camZT = 1;
  }, 900);
}
/* ---------- the new patterns ---------- */
function startPat2(e, n, p) {
  const F = FLOOR();
  if (n === 'lullaby') {
    p.cand = [];
    const xs = [4 * T, (L.w * T) / 2, (L.w - 4) * T];
    for (const x of xs) p.cand.push({ x: x + rnd(-30, 30), y: F });
    AU.bell();
    caption('She hums. The lamps go out.', '子守唄');
    setTimeout(() => caption(''), 2200);
  } else if (n === 'hymn') {
    p.walls = 0;
    AU.scream();
  } else if (n === 'anchors') {
    if (enemies.some(o => !o.dead && o.type === 'anchor')) {
      p.skip = 1;
      return;
    }
    AU.chain();
    AU.roar();
  } else if (n === 'martyr') {
    if (e.shield) {
      p.skip = 1;
      return;
    }
    AU.bell();
  } else if (n === 'challenge') {
    p.delay = rnd(1.1, 2.1);
    AU.noise(0.6, 200, 800, 2, 0.2, 'bandpass', 0.4);
    e.face = Math.sign(P.x - e.x) || 1;
    cutIn('count', 'Kneel, or draw.', '跪け、さもなくば抜け', 1.1);
  } else if (n === 'gaze') {
    p.dir = R() < 0.5 ? 1 : -1;
    AU.roar();
    toast('Get under something.');
  }
}
function inLight(p) {
  if (!p.cand) return true;
  return p.cand.some(c => Math.abs(P.x - c.x) < c.r && Math.abs(P.y - c.y) < 40);
}
function underCover() {
  const tx = Math.floor(P.x / T);
  for (let ty = Math.floor((P.y - P.h) / T) - 1; ty >= 0; ty--) {
    const v = tileAt(tx, ty);
    if (v === 1 || v === 2) return true;
  }
  return false;
}
function runPat2(e, dt, p, n, t, F) {
  if (p.skip) {
    endPat(e, 0.3);
    return true;
  }
  if (n === 'lullaby') {
    L.dark = Math.min(1, (L.dark || 0) + dt * 1.5);
    for (const c of p.cand) c.r = Math.max(18, 46 - t * 4.5);
    if (t > 1.4) {
      p.tk = (p.tk || 0) - dt;
      if (p.tk <= 0) {
        p.tk = 0.45;
        if (!inLight(p) && !P.dead) {
          hurtPlayer(e.dmg * 0.45, { x: P.x + 1, hp: 0, dead: true });
        }
      }
      if (R() < 0.25)
        eProj({ type: 'tear', x: rnd(2 * T, (L.w - 2) * T), y: camR.y - 10, vx: 0, vy: 260, dmg: e.dmg * 0.5, r: 3, life: 3, ghost: true });
    }
    L.cand = p.cand;
    if (t >= 6.5) {
      L.cand = null;
      endPat(e, 1.4);
    }
    return true;
  }
  if (n === 'hymn') {
    const k = e.phase > 2 ? 4 : 3;
    if (p.walls < k && t >= 0.6 + p.walls * 1.15) {
      const dir = p.walls % 2 ? -1 : 1,
        x = dir > 0 ? 1.2 * T : (L.w - 1.2) * T;
      const gap = pick([F - 26, F - 90, F - 150]);
      p.walls++;
      AU.scream();
      for (let y = 24; y < F; y += 14) {
        if (Math.abs(y - gap) < 26) continue;
        eProj({ type: 'note', x, y, vx: dir * (e.phase > 2 ? 150 : 125), vy: 0, dmg: e.dmg * 0.6, r: 5, life: 5.5, ghost: true });
      }
    }
    if (t >= 0.6 + k * 1.15 + 1.2) endPat(e, 1.2);
    return true;
  }
  if (n === 'anchors') {
    if (!p.done && t >= 0.6) {
      p.done = 1;
      e.anchorsUp = 1;
      for (const x of [3 * T, (L.w * T) / 2, (L.w - 3) * T]) {
        const a = mkEnemyAt('anchor', x, F - (x === (L.w * T) / 2 ? 150 : 30));
        a.hy = a.y;
        a.hp = a.maxhp = 50 + dep() * 10 + ngp * 60;
        enemies.push(a);
        ash(a.x, a.y - 8, 16);
      }
      toast('Break the debt anchors. Each one feeds him.');
      shake(5);
    }
    if (t >= 1.4) endPat(e, 1);
    return true;
  }
  if (n === 'martyr') {
    if (!p.done && t >= 0.5) {
      p.done = 1;
      e.shield = 1;
      e.shieldT = e.phase > 2 ? 8 : 10;
      for (const [x, y] of [
        [4 * T, F - 40],
        [(L.w * T) / 2, F - 150],
        [(L.w - 4) * T, F - 40],
      ]) {
        const r = mkEnemyAt('relicx', x, y);
        r.hy = r.y;
        r.hp = r.maxhp = 40 + dep() * 8 + ngp * 50;
        enemies.push(r);
        sparks(x, y - 8, 12, '#ffe0a0');
      }
      toast('She is sealed. Break her reliquaries before the seal bursts.');
    }
    if (t >= 1.2) endPat(e, 0.8);
    return true;
  }
  if (n === 'challenge') {
    const g = p.delay;
    if (t < g) {
      e.vx = 0;
      if (R() < 0.2) ash(e.x, e.y - 20, 1);
    } else if (!p.glint) {
      p.glint = t;
      AU.ting();
      U.uWhite.value = 0.25;
      sparks(e.x + e.face * 8, e.y - 24, 10, '#fff6d8');
    } else if (!p.cut && t >= p.glint + 0.3) {
      p.cut = 1;
      const ok = P.dash > 0 || P.dashAge < 0.25 || (time - P.blockT < 0.3 && P.block);
      AU.swing(true);
      AU.kill();
      impactT = 0.1;
      fx.push({
        t: 0,
        dur: 0.4,
        draw(f) {
          const k = f.t / f.dur;
          ectx.fillStyle = `rgba(255,245,235,${(1 - k).toFixed(2)})`;
          ectx.fillRect(0, e.y - 22 - camR.y, W, 2);
        },
      });
      if (ok) {
        showBossName('見切り', 'MIKIRI', 'You read the blade.');
        P.inv = Math.max(P.inv, 0.4);
        bossBreak(e, 2.6);
        if (has('clar')) triggerClarity();
      } else if (Math.abs(P.y - e.y) < 60) hurtPlayer(e.dmg * 1.6, e);
    }
    if (p.cut && t >= p.glint + 1.1) endPat(e, 1.1);
    return true;
  }
  if (n === 'gaze') {
    const dur = 2.6;
    if (t < 0.9) {
      /* opening */
    } else {
      const k = (t - 0.9) / dur,
        x = p.dir > 0 ? lerp(T, (L.w - 1) * T, k) : lerp((L.w - 1) * T, T, k);
      p.x = x;
      if (!p.hit && Math.abs(P.x - x) < 14 && !underCover() && !P.dead) {
        p.hit = 1;
        hurtPlayer(e.dmg * 1.5, { x, hp: 0, dead: true });
      }
      if (R() < 0.5) sparks(x, F - 2, 2, '#ffb070');
    }
    L.gaze = t < 0.9 ? { x: p.dir > 0 ? T : (L.w - 1) * T, warn: 1 } : t < 0.9 + dur ? { x: p.x } : null;
    if (t >= 0.9 + dur + 0.4) {
      L.gaze = null;
      endPat(e, 1.2);
    }
    return true;
  }
  return false;
}
function drawBossOverlays() {
  if (L.gaze) {
    const x = L.gaze.x - camR.x,
      F = FLOOR() - camR.y;
    if (L.gaze.warn) {
      ectx.fillStyle = `rgba(255,60,40,${(0.2 + 0.2 * Math.sin(time * 20)).toFixed(2)})`;
      ectx.fillRect(x - 14, 0, 28, F);
    } else {
      ectx.fillStyle = 'rgba(255,230,190,.85)';
      ectx.fillRect(x - 8, 0, 16, F);
      ectx.fillStyle = 'rgba(255,120,60,.45)';
      ectx.fillRect(x - 16, 0, 32, F);
      addLight(L.gaze.x, FLOOR() - 40, 120, 1.4, 1, 0.7, 0.4);
      // the beam is stopped by stone and planks: draw shadows under them
      const tx = Math.floor(L.gaze.x / T);
      for (let ty = 0; ty < L.h; ty++) {
        const v = tileAt(tx, ty);
        if (v === 1 || v === 2) {
          ctx.fillStyle = 'rgba(0,0,0,.5)';
          ctx.fillRect(x - 16, ty * T + T - camR.y, 32, F - (ty * T + T - camR.y));
          break;
        }
      }
    }
  }
  if (L.dark > 0) {
    if (!L.cand) L.dark = Math.max(0, L.dark - (1 / 60) * 1.2);
    const dc = DARKC,
      g = dc.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    g.fillStyle = `rgba(0,0,0,${(0.86 * L.dark).toFixed(2)})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => {
      const rg = g.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, 'rgba(0,0,0,1)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    hole(P.x - camR.x, P.y - 14 - camR.y, 34);
    if (L.cand)
      for (const c of L.cand) {
        hole(c.x - camR.x, c.y - 14 - camR.y, c.r * 1.6);
      }
    g.globalCompositeOperation = 'source-over';
    ctx.drawImage(dc, 0, 0, W, H);
    if (L.cand)
      for (const c of L.cand) {
        const sx = c.x - camR.x,
          sy = c.y - camR.y;
        rect(ctx, sx - 1, sy - 8, 3, 8, '#e8dcc0');
        const f = 0.7 + 0.3 * Math.sin(time * 12 + c.x);
        ectx.fillStyle = `rgba(255,200,110,${f.toFixed(2)})`;
        ectx.fillRect(sx - 1, sy - 12, 3, 4);
        Brush.halo('#b08a4a', sx, sy - 1, c.r, 4, 0.5);
        addLight(c.x, c.y - 10, c.r * 2, 0.9, 1, 0.75, 0.4);
      }
  }
  for (const o of enemies) {
    if (o.dead) continue;
    const b = enemies.find(e => e.boss && !e.dead);
    if (!b) break;
    if ((o.type === 'anchor' && b.anchorsUp) || (o.type === 'relicx' && b.shield)) {
      const n = Math.floor(Math.hypot(b.x - o.x, b.y - b.h / 2 - o.y) / 5);
      for (let i = 0; i < n; i++) {
        const k = i / n;
        const x = lerp(o.x, b.x, k) - camR.x,
          y = lerp(o.y - 8, b.y - b.h / 2, k) - camR.y + Math.sin(k * 9 + time * 6) * 2;
        ectx.fillStyle = o.type === 'anchor' ? (i % 2 ? 'rgba(200,30,20,.7)' : 'rgba(90,10,8,.7)') : 'rgba(255,220,150,.45)';
        ectx.fillRect(x | 0, y | 0, 2, 2);
      }
    }
  }
  const b = enemies.find(e => e.boss && !e.dead && e.shield);
  if (b) {
    const sx = b.x - camR.x,
      sy = b.y - b.h / 2 - camR.y;
    Brush.halo('#c09a54', sx, sy, b.w * 0.9, b.h * 0.65, 0.6 + 0.25 * Math.sin(time * 8), 2);
  }
}
const DARKC = document.createElement('canvas');
DARKC.width = W;
DARKC.height = H;
