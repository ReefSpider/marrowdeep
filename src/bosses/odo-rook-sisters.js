'use strict';
/* ===== v29 bosses: Odo in horror, Rook made epic, the Sisters harder and on the move =====
   - Ser Odo Gallowmark rides a dead horse: a bare skull with coals for eyes, ribs through the hide, and nooses and a
     cage of bones swinging from the saddle. Odo is a tall, rusted hangman-knight. His helm is crowned with iron
     antlers, there's nothing behind the visor but two points of light, a noose hangs round his neck and his cape
     is in rags. His lance is a gallows hook.
   - Marshal Oswin Rook is bigger, and dressed for a coronation:
       * an armoured destrier in a crimson caparison with gold
       * gilt plate, a winged helm and a house banner flying from his back
       * a pennoned lance on horseback, a greatsword on foot
     New patterns:
       Royal Cavalry  spectral riders charge down marked lanes
       War Cry        he plants the banner: guards come and he is briefly unstoppable
   - The Three Sisters glide after you between attacks instead of standing in their pools. They gain Ambush: the
     sister goes under and comes up beneath you, so the red mark under your feet means move. Their life is up from
     ×1.45 to ×1.7. */

/* ---------- Odo ---------- */

before('drawBoss', 'bosses/odo-rook-sisters', function (e) {
  if (e.kind === 'odo' && !e.dead) {
    addLight(e.x + (e.face || 1) * 14, e.y - 30, 40, 0.6, 1, 0.4, 0.15);
  }
});

/* ---------- Rook ---------- */

Object.assign(BOSSES.rook, {
  kit: [
    ['charge', 'cavalry', 'lance', 'charge', 'trample'],
    ['duel', 'leap', 'warcry', 'wave', 'cavalry', 'duel'],
    ['duel', 'cavalry', 'leap', 'duel', 'warcry', 'wave', 'charge'],
  ],
});

/* ---------- the Sisters ---------- */
Object.assign(BOSSES.sisters, {
  kit: [
    ['swap', 'gift', 'ambush', 'gift', 'gift'],
    ['ambush', 'gift', 'swap', 'gift', 'ambush', 'gift'],
    ['gift', 'ambush', 'gift', 'swap', 'ambush', 'gift', 'gift'],
  ],
});
if (typeof BOSS_HP_MUL !== 'undefined') BOSS_HP_MUL.sisters = 1.7;
around(
  'bossIdle',
  'bosses/odo-rook-sisters',
  o =>
    function (e, dt) {
      if (e.kind !== 'sisters') return o(e, dt);
      const sp = (e.phase > 1 ? 78 : 56) * (e.sis && e.sis.filter(s => !s.alive).length ? 1.2 : 1),
        want = P.x + (e.x < P.x ? -1 : 1) * rnd(60, 90);
      e.vx = approach(e.vx || 0, clamp((want - e.x) * 1.5, -sp, sp), 220 * dt);
      e.vy += 900 * dt;
      moveBody(e, dt);
      e.face = Math.sign(P.x - e.x) || e.face;
      if (R() < 0.15) part({ x: e.x + rnd(-6, 6), y: e.y - 1, vx: rnd(-20, 20), vy: rnd(-40, -10), g: 200, life: 0.4, col: '#2a3a2a' });
    }
);
around(
  'startPat2',
  'bosses/odo-rook-sisters',
  o =>
    function (e, n, p) {
      const F = FLOOR();
      if (n === 'ambush') {
        p.tx = clamp(P.x, 2 * T, (L.w - 2) * T);
        AU.noise(0.5, 300, 120, 2, 0.3, 'bandpass', 0.4);
        return;
      }
      if (n === 'cavalry') {
        const lanes = e.phase > 2 ? 3 : 2,
          used = [];
        p.lanes = [];
        for (let i = 0; i < lanes; i++) {
          let y;
          do {
            y = F - 14 - ri(0, 2) * 26;
          } while (used.includes(y) && used.length < 3);
          used.push(y);
          const dir = R() < 0.5 ? 1 : -1;
          p.lanes.push({ y, dir, x: dir > 0 ? -40 : L.w * T + 40, hit: 0 });
          teleRect(0, y - 14, L.w * T, 24, 0.9);
        }
        AU.roar();
        showBossName('The Royal Cavalry', '近衛騎兵', 'They rode with him once. They ride for him still.');
        return;
      }
      if (n === 'warcry') {
        AU.roar();
        shake(8);
        e.unstop = 2.4;
        return;
      }
      return o(e, n, p);
    }
);
around(
  'runPat2',
  'bosses/odo-rook-sisters',
  o =>
    function (e, dt, p, n, t, F) {
      if (n === 'ambush') {
        if (t < 0.35) {
          e.alpha = 1 - t / 0.35;
        } else if (!p.marked) {
          p.marked = 1;
          p.tx = clamp(P.x, 2 * T, (L.w - 2) * T);
          teleRect(p.tx - 16, F - 40, 32, 40, 0.55);
        } else if (t >= 0.9 && !p.up) {
          p.up = 1;
          e.x = p.tx;
          e.alpha = 1;
          AU.scream && AU.scream();
          shake(6);
          hazard(p.tx - 16, F - 40, 32, 40, 0.25, e.dmg * 1.15, e);
          for (let i = 0; i < 20; i++)
            part({
              x: p.tx + rnd(-10, 10),
              y: F,
              vx: rnd(-80, 80),
              vy: rnd(-260, -80),
              g: 600,
              life: 0.7,
              col: pick(['#2a3a2a', '#a9b46c', '#141012']),
            });
        }
        if (t >= 1.5) {
          e.alpha = 1;
          endPat(e, 0.8);
        }
        return true;
      }
      if (n === 'cavalry') {
        if (t >= 0.9) {
          for (const l of p.lanes) {
            l.x += l.dir * 520 * dt;
            if (!l.hit && Math.abs(P.x - l.x) < 18 && Math.abs(P.y - 12 - l.y) < 16) {
              l.hit = 1;
              hurtPlayer(e.dmg * 1.1, e);
            }
            if (R() < 0.6) part({ x: l.x, y: l.y + 8, vx: -l.dir * rnd(20, 80), vy: rnd(-40, 0), g: 100, life: 0.5, em: true, col: '#9ab0ff' });
          }
        }
        if (t >= 0.9 + (L.w * T + 80) / 520) {
          endPat(e, 1.2);
        }
        return true;
      }
      if (n === 'warcry') {
        if (!p.done && t >= 0.5) {
          p.done = 1;
          summonFoes('guard', Math.max(0, Math.min(2, 4 - enemies.filter(o => !o.dead && !o.boss).length)));
        }
        if (t >= 1.2) endPat(e, 1);
        return true;
      }
      return o(e, dt, p, n, t, F);
    }
);
/* the spectral riders */
after('drawBossOverlays', 'bosses/odo-rook-sisters', function (_) {
  for (const e of enemies) {
    const p = e.boss && e.pat;
    if (!p || p.name !== 'cavalry' || !p.lanes || p.t < 0.9) continue;
    for (const l of p.lanes) {
      const sx = Math.round(l.x - camR.x),
        sy = Math.round(l.y - camR.y);
      if (sx < -40 || sx > W + 40) continue;
      ectx.save();
      ectx.translate(sx, sy + 10);
      ectx.scale(l.dir, 1);
      ectx.globalAlpha = 0.75;
      ectx.fillStyle = 'rgba(150,180,255,.55)';
      ectx.fillRect(-14, -14, 26, 9);
      ectx.fillRect(9, -21, 5, 9);
      ectx.fillRect(11, -25, 8, 6);
      for (const x of [-12, -7, 5, 9]) ectx.fillRect(x, -5, 2, 6);
      ectx.fillStyle = 'rgba(200,215,255,.7)';
      ectx.fillRect(-4, -26, 7, 12);
      ectx.fillRect(-3, -31, 5, 5);
      ectx.fillRect(3, -20, 22, 1);
      for (let i = 1; i < 5; i++) {
        ectx.globalAlpha = 0.15;
        ectx.fillRect(-14 - i * 10, -14, 26, 9);
      }
      ectx.restore();
    }
  }
});
/* War Cry: briefly unstoppable */
around(
  'dmgEnemy',
  'bosses/odo-rook-sisters',
  o =>
    function (e, d, crit, dir, kb, heavy, launch, stun) {
      if (e && e.boss && e.unstop > 0) {
        kb = 0;
        stun = 0;
        launch = 0;
      }
      return o(e, d, crit, dir, kb, heavy, launch, stun);
    }
);
after('update', 'bosses/odo-rook-sisters', function (_, dt) {
  for (const e of enemies)
    if (e.boss && e.unstop > 0) {
      e.unstop -= dt;
      if (R() < 0.3) part({ x: e.x + rnd(-10, 10), y: e.y - rnd(0, 40), vx: 0, vy: -40, g: -10, life: 0.5, em: true, col: '#ffd66a' });
    }
});
