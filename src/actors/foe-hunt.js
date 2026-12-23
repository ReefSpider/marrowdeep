'use strict';
/* ===== foes: they come after you =====
   A foe's own script (EAI) only knows a hero on its own level. Stand on a ledge and a whole pack forgot you and went back to
   walking up and down; a room that opens when everyone is dead became a search for the last man, asleep on a shelf.
   Now whoever has seen you keeps coming for HUNT.secs after he loses you:
     - he walks to where you are, off ledges and down through plank floors;
     - light ones crouch, then leap to the ledge you stand on. The crouch is the warning;
     - in a sealed room nobody sleeps, and whoever has been out of reach for HUNT.lost seconds climbs out of the floor near you.
   While he is on another level his script runs against a hero who stands level with him and a few steps off, so every type
   keeps its own walk. Nobody strikes from there. Runs on the machine that owns the foes (the host's in co-op). */
const HUNT = { secs: 5, see: [170, 60], up: 126, reach: 92, crouch: 0.36, cd: [2.2, 3.8], lost: 9 };
const HUNT_LEAP = new Set('ghoul husk penitent hound hellhound pikeman zealot villager rat noble servant crawler'.split(' '));
/* these keep their distance, hide, or have somewhere to be */
const HUNT_NOT = new Set('archer witch nun bonecaller spitter hanged lurker mimic scarecrow buried drowner leech debtor anchor relicx cutpurse rider lantern puppet gargoyle swarm gatewarden'.split(' '));
after('spawnWave', 'actors/foe-hunt', function (_, a) {
  for (const e of a.list || []) e.ring = a;
});
/* nothing solid between his head and the ledge, on his side or on yours */
function leapClear(e, dy) {
  const y0 = Math.floor((e.y - e.h) / T),
    y1 = Math.floor((e.y + dy - e.h - 4) / T);
  for (const x of [e.x, P.x]) for (let y = y0; y >= y1; y--) if (tileAt(Math.floor(x / T), y) === 1) return false;
  return true;
}
function riseNear(e) {
  const at = (e.ring.spots ? e.ring.spots() : chamberSpots(e.ring))
    .map(([x, y]) => ({ x: x * T + 8, y: y * T }))
    .filter(s => Math.abs(s.y - P.y) < 24 && Math.abs(s.x - P.x) > 44 && Math.abs(s.x - P.x) < 150);
  if (!at.length) return;
  const s = pick(at);
  ash(e.x, e.y - 6, 10);
  e.x = s.x;
  e.y = e.fly ? s.y - 3 * T : s.y;
  e.hy = e.y;
  e.vx = e.vy = 0;
  e.stun = 0.5;
  ash(e.x, s.y - 4, 14);
  dust(e.x, s.y, 8);
  AU.noise(0.25, 500, 160, 1, 0.12, 'lowpass');
}
around('updEnemy', 'actors/foe-hunt', o => function (e, dt) {
  if (e.boss || e.dead || e.ceil || e.friendly || e.intro || e.stun > 0 || e.reelT > 0 || e.toss || !P || P.dead || P.ghostT > 0) return o(e, dt);
  const dx = P.x - e.x,
    dy = P.y - e.y,
    adx = Math.abs(dx),
    ring = e.ring && e.ring.state === 1;
  if (ring) {
    e.lostT = adx > 200 || Math.abs(dy) > 72 ? (e.lostT || 0) + dt : 0;
    if (e.lostT > HUNT.lost) {
      e.lostT = 0;
      riseNear(e);
      return o(e, dt);
    }
  }
  if (e.fly || e.calm || e.levy || HUNT_NOT.has(e.type) || !(e.state === 'idle' || e.state === 'chase')) return o(e, dt);
  if (ring || (adx < HUNT.see[0] && Math.abs(dy) < HUNT.see[1]) || e.flash > 0) e.hunt = time + HUNT.secs;
  /* the crouch before a leap */
  if (e.crouch > 0) {
    e.crouch -= dt;
    e.vx = 0;
    e.vy += 900 * dt;
    e.anim += dt;
    e.flash -= dt;
    moveBody(e, dt);
    if (e.crouch <= 0) {
      const h = clamp(e.y - P.y + 24, 40, HUNT.up + 30),
        v = Math.sqrt(2 * 900 * h);
      e.vy = -v;
      e.vx = clamp((P.x - e.x) / (v / 900 + 0.12), -190, 190);
      e.up = time + v / 900;
      e.onGround = false;
      dust(e.x, e.y, 6);
      AU.noise(0.12, 900, 300, 1, 0.08, 'bandpass');
    }
    return;
  }
  if (e.up > time) {
    /* on the way up: nothing steers him */
    e.vy += 900 * dt;
    e.anim += dt;
    e.flash -= dt;
    moveBody(e, dt);
    return;
  }
  if (!(e.hunt > time) || (adx < 150 && Math.abs(dy) < 44)) return o(e, dt);
  if (e.onGround && dy < -34 && -dy < HUNT.up && adx < HUNT.reach && HUNT_LEAP.has(e.type) && !(e.leapAt > time) && P.onGround && leapClear(e, dy)) {
    e.leapAt = time + rnd(HUNT.cd[0], HUNT.cd[1]);
    e.crouch = HUNT.crouch;
    e.face = Math.sign(dx) || 1;
    e.state = 'chase';
    sparks(e.x + e.face * 3, e.y - e.h + 4, 3, '#ff7a4a');
    return o(e, dt);
  }
  /* down through the planks he stands on */
  if (e.onGround && dy > 30 && (e.plat || tileAt(Math.floor(e.x / T), Math.floor((e.y + 2) / T)) === 2)) e.drop = 0.22;
  if (e.drop > 0) e.drop -= dt;
  e.atkCd = Math.max(e.atkCd || 0, 0.12);
  const X = P.x,
    Y = P.y;
  P.x = e.x + (Math.sign(dx) || 1) * clamp(adx, 66, 130);
  P.y = e.y;
  try {
    return o(e, dt);
  } finally {
    P.x = X;
    P.y = Y;
  }
});
