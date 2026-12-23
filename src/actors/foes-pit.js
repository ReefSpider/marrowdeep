'use strict';
/* ===== more of the Pit: new enemy types, rare & unique monsters, mods ===== */
Object.assign(EDEF, {
  hound: { w: 14, h: 10, hp: 12, dmg: 6, spd: 118, xp: 4, name: 'Gutter Hound' },
  swarm: { w: 8, h: 8, hp: 5, dmg: 3, spd: 75, xp: 2, fly: 1, name: 'Carrion Swarm' },
  penitent: { w: 11, h: 24, hp: 38, dmg: 12, spd: 44, xp: 13, name: 'Penitent' },
  spitter: { w: 14, h: 8, hp: 20, dmg: 8, spd: 40, xp: 9, name: 'Ceiling Leech' },
  knight: { w: 13, h: 28, hp: 110, dmg: 17, spd: 40, xp: 34, name: 'Flayed Knight' },
  nun: { w: 11, h: 24, hp: 30, dmg: 12, spd: 32, xp: 16, name: 'Candle Nun' },
  debtor: { w: 14, h: 16, hp: 70, dmg: 0, spd: 100, xp: 60, name: 'The Gilded Debtor' },
  anchor: { w: 16, h: 20, hp: 60, dmg: 0, spd: 0, xp: 20, fly: 1, name: 'Debt Anchor' },
  relicx: { w: 14, h: 16, hp: 55, dmg: 0, spd: 0, xp: 20, fly: 1, name: "Martyr's Reliquary" },
});
const MODS = {
  fast: 'Extra Fast',
  stone: 'Stone Skin',
  fire: 'Fire Enchanted',
  vamp: 'Bloodthirsty',
  blink: 'Shadow-Stepping',
  cursed: 'Cursed',
  split: 'Legion',
};
const RARE2 = ['Gnaw', 'Shroud', 'Maw', 'Thorn', 'Ruin', 'Wail', 'Rot', 'Ledger', 'Hymn', 'Nail'];
const UNQ_MON = [
  { t: 'brute', name: 'Old Marrow, Who Counts the Dead', mods: ['stone', 'fire'] },
  { t: 'nun', name: 'Sister Wick', mods: ['fast', 'fire'] },
  { t: 'knight', name: 'Ser Hollow, Unhorsed', mods: ['vamp', 'blink'] },
  { t: 'penitent', name: 'The Flagellant Abbot', mods: ['split', 'fast'] },
  { t: 'hound', name: 'Debtcatcher', mods: ['fast', 'vamp'] },
  { t: 'witch', name: 'Mother Lantern', mods: ['blink', 'cursed'] },
  { t: 'husk', name: 'Captain Ash, Still Saluting', mods: ['stone', 'cursed'] },
  { t: 'ghoul', name: 'Gnawing Tom', mods: ['fast', 'split'] },
];
const NO_RANK = new Set(['swarm', 'crawler', 'debtor', 'anchor', 'relicx']);
function rankUp(e, kind, mods, name) {
  e[kind] = 1;
  e.mods = mods;
  if (kind === 'rare') {
    e.hp *= 3;
    e.dmg *= 1.4;
    e.xp *= 5;
  } else {
    e.hp *= 5;
    e.dmg *= 1.6;
    e.xp *= 10;
  }
  e.maxhp = e.hp;
  e.name = name;
  if (mods.includes('fast')) e.spd *= 1.6;
}

function modsTick(e, dt) {
  if (!e.mods || e.dead) return;
  if (e.mods.includes('fire')) {
    e.fireT = (e.fireT || 0) - dt;
    if (e.fireT <= 0 && e.onGround && Math.abs(e.vx) > 10) {
      e.fireT = 0.35;
      const x = e.x,
        y = e.y;
      fx.push({
        t: 0,
        dur: 1.4,
        upd(f) {
          if (!f.h && f.t > 0.1 && Math.abs(P.x - x) < 8 && Math.abs(P.y - y) < 12) {
            f.h = 1;
            hurtPlayer(e.dmg * 0.35, { x, hp: 0, dead: true });
          }
        },
        draw(f) {
          const k = 1 - f.t / f.dur;
          ectx.fillStyle = `rgba(255,${(100 + Math.random() * 80) | 0},40,${(0.8 * k).toFixed(2)})`;
          ectx.fillRect(x - camR.x - 2, y - camR.y - 3 - Math.random() * 3, 4, 3);
        },
      });
    }
  }
  if (e.mods.includes('blink')) {
    e.blinkT = (e.blinkT || 2) - dt;
    if (e.blinkT <= 0 && Math.abs(P.x - e.x) < 200) {
      e.blinkT = 3.5;
      const nx = P.x - P.face * 30;
      if (!solidPx(nx, e.y - 6) && !solidPx(nx, e.y - e.h + 2)) {
        ash(e.x, e.y - e.h / 2, 10);
        e.x = nx;
        e.face = Math.sign(P.x - e.x) || 1;
        ash(e.x, e.y - e.h / 2, 10);
        AU.noise(0.25, 3000, 300, 1, 0.2, 'bandpass', 0.4);
      }
    }
  }
}
function modsOnHitPlayer(src, dmg) {
  if (!src || !src.mods) return;
  if (src.mods.includes('vamp')) {
    src.hp = Math.min(src.maxhp, src.hp + dmg * 1.5);
  }
  if (src.mods.includes('cursed')) {
    P.grit = Math.max(0, P.grit - 30);
    sparks(P.x, P.y - 14, 8, '#a060ff');
  }
}
function modsOnDeath(e) {
  if (!e.mods) return;
  if (e.mods.includes('fire')) {
    AU.boom(0.6);
    for (let i = 0; i < 20; i++) {
      const a = R() * Math.PI * 2;
      part({
        x: e.x,
        y: e.y - 8,
        vx: Math.cos(a) * 150,
        vy: Math.sin(a) * 150 - 40,
        g: 200,
        life: rnd(0.3, 0.7),
        em: true,
        col: pick(['#ff7a2a', '#ffcf7a', '#ff3a1a']),
      });
    }
    if (Math.hypot(P.x - e.x, P.y - e.y) < 46) hurtPlayer(e.dmg * 0.8, { x: e.x, hp: 0, dead: true });
  }
  if (e.mods.includes('split') && !e.isSplit) {
    for (const d of [-1, 1]) {
      const c = mkEnemyAt(e.type, e.x + d * 10, e.y);
      c.isSplit = 1;
      c.hp = c.maxhp = e.maxhp * 0.3;
      c.name = e.name + "'s Remnant";
      c.small = 1;
      c.vx = d * 120;
      c.vy = -160;
      enemies.push(c);
    }
  }
}
function mkEnemyAt(t, x, y, extra) {
  const e = mkEnemy(Object.assign({ x: x / T, y: y / T, t, pack: 1 }, extra || {}));
  e.x = x;
  e.y = y;
  return e;
}
function findFloor(x, y) {
  const tx = Math.floor(x / T);
  let ty = Math.floor(y / T);
  for (let i = 0; i < 14; i++) {
    const v = tileAt(tx, ty + i);
    if (v === 1 || v === 2) return (ty + i) * T;
  }
  return y;
}
function firePillar(x, y, dmg) {
  AU.cast();
  fx.push({
    t: 0,
    dur: 1.35,
    haz: 1,
    upd(f) {
      if (f.t > 0.7 && f.t < 1.3 && !f.h && Math.abs(P.x - x) < 11 && P.y > y - 58 && P.y - P.h < y) {
        f.h = 1;
        hurtPlayer(dmg, { x, hp: 0, dead: true });
      }
      if (f.t > 0.7 && !f.s) {
        f.s = 1;
        AU.noise(0.5, 300, 1500, 1, 0.35, 'bandpass', 0.3);
      }
    },
    draw(f) {
      const sx = x - camR.x,
        sy = y - camR.y;
      if (f.t < 0.7) {
        const a = 0.3 + 0.4 * Math.abs(Math.sin(f.t * 18));
        ectx.fillStyle = `rgba(255,120,40,${a.toFixed(2)})`;
        ectx.fillRect(sx - 9, sy - 2, 18, 2);
      } else {
        const k = 1 - Math.max(0, (f.t - 1.15) / 0.2);
        for (let i = 0; i < 14; i++) {
          ectx.fillStyle = `rgba(255,${120 + i * 8},${40 + i * 4},${(0.8 * k).toFixed(2)})`;
          ectx.fillRect(sx - 7 + Math.sin(time * 30 + i) * 2, sy - 4 - i * 4, 14 - i * 0.6, 4);
        }
        addLight(x, y - 28, 70, 1.2 * k, 1, 0.5, 0.2);
      }
    },
  });
}
function acidPuddle(x, y, dmg) {
  fx.push({
    t: 0,
    dur: 2.6,
    tk: 0,
    upd(f, dt) {
      f.tk -= dt;
      if (f.tk <= 0 && Math.abs(P.x - x) < 12 && Math.abs(P.y - y) < 6) {
        f.tk = 0.5;
        hurtPlayer(dmg * 0.4, { x, hp: 0, dead: true });
      }
    },
    draw(f) {
      const k = 1 - f.t / f.dur;
      ectx.fillStyle = `rgba(150,220,60,${(0.45 * k).toFixed(2)})`;
      ectx.fillRect(x - camR.x - 10, y - camR.y - 1, 20, 1.5);
      if (Math.random() < 0.2) ectx.fillRect(x - camR.x - 8 + Math.random() * 16, y - camR.y - 3, 1, 1);
    },
  });
}
const EAI = {
  hound(e, dt, c) {
    e.walk += dt * Math.abs(e.vx) * 0.25;
    if (e.state === 'pounce') {
      tryHit(e, eBox(e), e.dmg);
      if (e.onGround && e.vy >= 0) {
        e.state = 'chase';
        e.atkCd = 0.8;
      }
    } else if (c.vis && c.adx < 240 && Math.abs(c.dy) < 90) {
      e.face = Math.sign(c.dx) || 1;
      e.vx = approach(e.vx, c.adx > 16 ? e.face * e.spd : 0, 700 * dt);
      if (c.adx < 56 && e.onGround && e.atkCd <= 0) {
        e.state = 'pounce';
        e.vy = -190;
        e.vx = e.face * 210;
        AU.growl();
      }
      if (e.hitWall && e.onGround) e.vy = -280;
    } else c.patrol(e.spd * 0.3);
    e.vy += 900 * dt;
    moveBody(e, dt);
  },
  swarm(e, dt, c) {
    e.walk += dt * 20;
    const ag = c.vis && c.adx < 220 && Math.abs(c.dy) < 160;
    const tx = ag ? P.x + Math.sin(time * 3 + e.seed) * 14 : e.hx0 == null ? (e.hx0 = e.x) : e.hx0,
      ty = ag ? P.y - 14 + Math.cos(time * 4 + e.seed) * 10 : e.hy + Math.sin(time + e.seed) * 6;
    e.vx = approach(e.vx, clamp((tx - e.x) * 2, -e.spd, e.spd) + Math.sin(time * 9 + e.seed) * 30, 300 * dt);
    e.vy = approach(e.vy, clamp((ty - e.y) * 2, -e.spd, e.spd) + Math.cos(time * 8 + e.seed) * 30, 300 * dt);
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.face = Math.sign(e.vx) || 1;
    if (e.atkCd <= 0 && overlap(eBox(e), pBox())) {
      hurtPlayer(e.dmg, e);
      e.atkCd = 0.7;
    }
  },
  penitent(e, dt, c) {
    e.walk += dt * Math.abs(e.vx) * 0.16;
    if (!e.enraged && e.hp < e.maxhp * 0.5 && e.state !== 'spin' && e.state !== 'lash') {
      e.state = 'lash';
      e.st = 1;
      e.vx = 0;
    }
    if (e.state === 'lash') {
      e.st -= dt;
      if (R() < 0.3) bleed(e.x, e.y - 16, 1, -e.face, 0.6);
      if (e.st <= 0) {
        e.enraged = 1;
        e.spd *= 1.4;
        e.dmg *= 1.3;
        e.state = 'chase';
        AU.scream();
      }
    } else if (e.state === 'wind') {
      e.st -= dt;
      e.vx = 0;
      if (e.st <= 0) {
        e.state = 'spin';
        e.st = 1.1;
        e.tk = 0;
        AU.spin();
      }
    } else if (e.state === 'spin') {
      e.st -= dt;
      e.tk -= dt;
      e.vx = approach(e.vx, Math.sign(c.dx) * e.spd * 0.6, 300 * dt);
      if (e.tk <= 0) {
        e.tk = 0.28;
        tryHit(e, { x: e.x - 30, y: e.y - 26, w: 60, h: 28 }, e.dmg);
      }
      if (e.st <= 0) {
        e.state = 'chase';
        e.atkCd = 1.6;
      }
    } else if (c.vis && c.adx < 180 && Math.abs(c.dy) < 60) {
      e.face = Math.sign(c.dx) || 1;
      e.vx = approach(e.vx, c.adx > 26 ? e.face * e.spd : 0, 300 * dt);
      if (c.adx < 44 && e.atkCd <= 0) {
        e.state = 'wind';
        e.st = 0.5;
      }
    } else c.patrol(e.spd * 0.3);
    e.vy += 900 * dt;
    moveBody(e, dt);
  },
  spitter(e, dt, c) {
    if (e.ceil) {
      e.walk += dt * Math.abs(e.vx) * 0.3;
      const cy = e.y - e.h;
      const ag = c.vis && c.adx < 220 && P.y > cy;
      if (e.state === 'spit') {
        e.st -= dt;
        e.vx = 0;
        if (e.st <= 0) {
          const sx = e.x,
            sy = e.y,
            t = 0.7;
          eProj({
            type: 'acid',
            x: sx,
            y: sy,
            vx: (P.x - sx) / t,
            vy: (P.y - 10 - sy) / t - 0.5 * 400 * t,
            g: 400,
            dmg: e.dmg,
            r: 4,
            life: 2,
            acid: 1,
          });
          AU.noise(0.2, 600, 200, 3, 0.2, 'bandpass', 0.3);
          e.state = 'crawl';
          e.atkCd = 2.2;
        }
      } else {
        const want = ag ? Math.sign(c.dx) * (c.adx > 30 ? 1 : 0) : e.face * 0.5;
        e.vx = approach(e.vx, want * e.spd, 200 * dt);
        const nx = e.x + (Math.sign(e.vx) || e.face) * (e.w / 2 + 2);
        if (!solidPx(nx, cy - 2) || solidPx(nx, cy + 4)) {
          e.vx = 0;
          e.face *= -1;
        }
        e.x += e.vx * dt;
        if (e.vx) e.face = Math.sign(e.vx);
        if (ag && e.atkCd <= 0 && c.adx < 150) {
          e.state = 'spit';
          e.st = 0.6;
        }
      }
      return;
    }
    e.walk += dt * Math.abs(e.vx) * 0.3;
    if (c.vis && c.adx < 200) {
      e.face = Math.sign(c.dx) || 1;
      e.vx = approach(e.vx, e.face * e.spd * 1.4, 500 * dt);
      if (c.adx < 14 && e.atkCd <= 0) {
        tryHit(e, eBox(e), e.dmg);
        e.atkCd = 0.8;
      }
    } else c.patrol(e.spd * 0.4);
    e.vy += 900 * dt;
    moveBody(e, dt);
  },
  knight(e, dt, c) {
    e.walk += dt * Math.abs(e.vx) * 0.12;
    if (e.state === 'combo') {
      e.st += dt;
      const hits = [0.45, 0.85, 1.45];
      if (e.ci < 3 && e.st >= hits[e.ci]) {
        const big = e.ci === 2;
        tryHit(e, { x: e.face > 0 ? e.x : e.x - (big ? 50 : 40), y: e.y - 30, w: big ? 50 : 40, h: 30 }, e.dmg * (big ? 1.4 : 1));
        AU.swing(big);
        if (big) {
          shake(6);
          dust(e.x + e.face * 30, e.y, 10);
          AU.slam();
        }
        e.vx = e.face * 90;
        e.ci++;
      }
      e.vx = approach(e.vx, 0, 400 * dt);
      if (e.st >= 1.9) {
        e.state = 'chase';
        e.atkCd = 1.4;
      }
    } else if (c.vis && c.adx < 200 && Math.abs(c.dy) < 70) {
      const want = Math.sign(c.dx) || 1;
      if (want !== e.face) {
        e.turnT = (e.turnT || 0) + dt;
        if (e.turnT > 0.4) {
          e.face = want;
          e.turnT = 0;
        }
      }
      e.vx = approach(e.vx, c.adx > 36 ? e.face * e.spd : 0, 250 * dt);
      if (c.adx < 46 && e.atkCd <= 0 && want === e.face) {
        e.state = 'combo';
        e.st = 0;
        e.ci = 0;
        AU.growl();
      }
    } else c.patrol(e.spd * 0.3);
    e.vy += 900 * dt;
    moveBody(e, dt);
  },
  nun(e, dt, c) {
    e.walk += dt * Math.abs(e.vx) * 0.12;
    if (e.state === 'cast') {
      e.st -= dt;
      e.vx = 0;
      if (e.st <= 0) {
        firePillar(P.x, findFloor(P.x, P.y - 4), e.dmg);
        e.state = 'chase';
        e.atkCd = 2.6;
      }
    } else if (c.vis && c.adx < 230 && Math.abs(c.dy) < 120) {
      e.face = Math.sign(c.dx) || 1;
      if (c.adx < 50 && e.atkCd < 1.8) {
        e.atkCd = 2.2;
        AU.scream();
        const x = e.x,
          y = e.y - 14;
        fx.push({
          t: 0,
          dur: 0.5,
          draw(f) {
            const k = f.t / f.dur;
            ectx.strokeStyle = `rgba(255,200,120,${(1 - k).toFixed(2)})`;
            ectx.beginPath();
            ectx.arc(x - camR.x, y - camR.y, k * 60, 0, Math.PI * 2);
            ectx.stroke();
          },
        });
        P.vx = Math.sign(c.dx) * 260;
        P.vy = -120;
        hurtPlayer(e.dmg * 0.4, e);
      }
      e.vx = approach(e.vx, c.adx < 90 ? -e.face * e.spd : c.adx > 150 ? e.face * e.spd : 0, 200 * dt);
      if (e.atkCd <= 0) {
        e.state = 'cast';
        e.st = 0.6;
      }
    } else c.patrol(e.spd * 0.3);
    e.vy += 900 * dt;
    moveBody(e, dt);
  },
  debtor(e, dt, c) {
    e.walk += dt * Math.abs(e.vx) * 0.2;
    e.coinT = (e.coinT || 0) - dt;
    if (!e.seen && c.vis && c.adx < 260 && Math.abs(c.dy) < 120) {
      e.seen = 1;
      e.escape = 15;
      AU.tone('triangle', 1200, 1800, 0.3, 0.1, 0.5);
      toast('A Gilded Debtor! Catch him before he slips away.');
    }
    if (e.seen) {
      e.escape -= dt;
      if (e.escape <= 0) {
        for (let i = 0; i < 20; i++) sparks(e.x, e.y - 8, 1, '#ffd870');
        ash(e.x, e.y - 8, 20);
        e.dead = true;
        e.deadT = 9;
        e.escaped = 1;
        AU.tone('square', 900, 300, 0.6, 0.08, 0.6);
        toast('The Gilded Debtor escaped through a crack in the world.');
        return;
      }
      const away = -Math.sign(c.dx) || 1;
      e.face = away;
      e.vx = approach(e.vx, away * e.spd, 500 * dt);
      if (e.hitWall && e.onGround) e.vy = -320;
      if (e.coinT <= 0 && c.adx < 200) {
        e.coinT = 0.6;
        dropGold(e.x, e.y - 8, ri(1, 3) * (1 + lvlIdx));
      }
    } else c.patrol(30);
    e.vy += 900 * dt;
    moveBody(e, dt);
  },
  anchor(e, dt) {
    e.y = e.hy + Math.sin(time * 1.5 + e.seed) * 2;
  },
  relicx(e, dt) {
    e.y = e.hy + Math.sin(time * 2 + e.seed) * 4;
  },
};
/* ---------- sprites ---------- */
