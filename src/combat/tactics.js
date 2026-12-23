'use strict';
/* ===== the flow of a fight =====
   Strike to fill up, spend it on something big, finish what is left standing.

   Grit      Every blow that lands fills the blue orb (up to three foes a swing), and so do kills, breaking a foe's
             wind-up and rolling through a blow. Arts empty it (combat/arts.js). Left alone it creeps back to 40 and
             stops, so waiting is never the way to get an art ready.
   Rolls     Two of them, on their own clock: they never compete with your arts. Roll through a blow and that roll
             comes straight back.
   Rhythm    A press in the last part of a swing carries on with a beat: +20% damage and a little more grit. A press
             that comes early still counts as the next swing.
   Glint     A blade glints before it falls. White: any blow does 40% more and breaks the attack. Red: he has set himself,
             and only something heavy stops him (a finisher, an art, a body thrown at him). Otherwise get out of the way
             or roll through it. Small foes never set; soldiers do halfway through the wind-up; big men from the start.
   Flinch    An ordinary foe is stopped by a light blow twice a second at most, though every blow rocks it. Heavy blows,
             criticals and launches always stop it.
   Bodies    A heavy blow sends an ordinary foe flying. Whoever he flies into goes down with him, and a wall stops him
             hard. The dead fly too.
   Finish    A broken foe (nearly dead, in the air, or stunned hard) carries a red mark. Strike with one in reach and you
             are on him before he falls: it kills, heals a little, and gives back grit and a roll, so a stunned crowd
             can be cut down one after another.
   In co-op the shoves and stuns a guest deals are sent to the host, who owns the foes. */
const FLOW = {
  light: 6,
  heavy: 11,
  crowd: 3 /* foes a single swing can draw grit from */,
  beat: 3,
  kill: 4,
  glint: 15,
  through: 20,
  idle: 10 /* a second */,
  floor: 40,
  rolls: 2,
  rollT: 1.05,
  rhythm: 1.2,
  rhythmWide: 1.3 /* Flowing Steel */,
  beatFrom: 0.55 /* how far into a swing the press that carries on harder begins to count */,
  beatWide: 0.4,
  interrupt: 1.4,
  set: { light: 9, fodder: 9, soldier: 0.5, heavy: 0.12, elite: 0 } /* how far into a wind-up he can no longer be stopped */,
  flinch: 0.5,
  tossT: 0.55,
  tossMin: 95,
  tossHit: 0.4 /* of the blow that threw him */,
  tossWall: 0.6,
  reach: 96,
  tall: 48,
  execGrit: 12,
  execLife: 0.06,
  execElite: 0.35 /* named foes only kneel below this much life */,
};
const WINDUP = new Set(['wind', 'draw', 'cast', 'spit', 'raise', 'aim']);
/* which of the five weights a type belongs to (balance/campaign.js) */
const kindOf = {};
for (const k in AIM.is) for (const t of AIM.is[k].split(' ')) kindOf[t] = k;
function windTrack(e) {
  if (e.boss || !WINDUP.has(e.state)) e._wAt = 0;
  else if (!e._wAt) {
    e._wAt = time;
    e._w0 = clamp(e.st || 0.4, 0.2, 1.2);
  }
}
after('updEnemy', 'combat/tactics:set', (_, e) => windTrack(e));
/* is his blow already on its way? */
function isSet(e) {
  if (!e._wAt || e.boss || e.levy || !WINDUP.has(e.state) || (e.band && !e.chief && !ngp && !(META && META.fields))) return false;
  const k = kindOf[e.type] || 'soldier',
    at = FLOW.set[k] > 1 && tierNow() > 1 && k === 'light' ? 0.5 : FLOW.set[k];
  return (time - e._wAt) / e._w0 >= at;
}
const soloSlow = t => {
  if (!RM && !(typeof COOP !== 'undefined' && COOP)) hitSlowT = Math.max(hitSlowT, t);
};
let tacTold = {};
function tacTip(k, msg) {
  if (tacTold[k] || lent()) return;
  tacTold[k] = 1;
  const t = store.get('marrowdeep.tactips') || {};
  if (t[k]) return;
  t[k] = 1;
  store.set('marrowdeep.tactips', t);
  toast(msg);
}

/* ---------- grit and rolls ---------- */
function feedGrit(n) {
  if (!P || P._remote) return;
  P.grit = Math.min(100, P.grit + n * (1 + ((P.stats && P.stats.gritP) || 0) / 100));
}
const rollMax = () => FLOW.rolls + ((P.stats && P.stats.rollMore) || 0);
/* called by the hero's update */
function restUp(dt) {
  const s = P.stats;
  if (P.grit < FLOW.floor) P.grit = Math.min(FLOW.floor, P.grit + FLOW.idle * (1 + (s.gritP || 0) / 100) * dt);
  P.rolls = Math.min(rollMax(), (P.rolls == null ? FLOW.rolls : P.rolls) + dt / (FLOW.rollT * (s.rollCost || 1)));
}
/* a blow landed on you while you were rolling */
function rolledThrough(src) {
  if (P._remote || P.dashThru === P.dashN) return;
  P.dashThru = P.dashN;
  feedGrit(FLOW.through);
  P.rolls = Math.min(rollMax(), P.rolls + 1);
  soloSlow(0.12);
  AU.ting();
  Brush.wave(P.x, P.y - 13, 30, 30, 'bare', 0.3, 2);
  num(P.x, P.y - 34, 'THROUGH', '#cfe0ff');
}
before('updPlayer', 'combat/tactics', function () {
  if (!P || P._remote) return;
  if (P.dash > 0 && !P._dashing) P.dashN = (P.dashN || 0) + 1;
  P._dashing = P.dash > 0;
  /* a press near the end of a swing is on the beat */
  const a = P.attack;
  if (buf.atk != null && buf.atk !== P._seenAtk && a && a.hand === 'main' && a.mv.t !== 'plunge') {
    P._seenAtk = buf.atk;
    if (a.t / a.dur >= (tHas('flowing-steel') ? FLOW.beatWide : FLOW.beatFrom)) P._rhythm = true;
  }
});
after('startMove', 'combat/tactics', function (r, name, ci, hand) {
  const a = P.attack;
  if (!a || P._remote) return;
  if ((hand || 'main') === 'main' && ci > 0 && P._rhythm) {
    a.rhythm = 1;
    sparks(P.x + P.face * 10, P.y - 20, 4, '#ffffff');
    AU.tone('sine', 1320, 1320, 0.05, 0.05, 0.2);
  }
  P._rhythm = false;
});

/* ---------- a swing closes the gap: as far as the foe in front, and no further ---------- */
function lungeFor(mv, hand, kd) {
  const base = mv.lunge * (kd === -P.face ? 0.15 : kd === P.face ? 1.1 : 0.8);
  if (kd === -P.face) return base;
  let gap = 1e9;
  for (const e of enemies) {
    if (e.dead || e.intro || e.hidden || e.friendly) continue;
    const d = (e.x - P.x) * P.face;
    if (d < -4 || Math.abs(e.y - e.h / 2 - (P.y - 16)) > 34) continue;
    gap = Math.min(gap, d - e.w / 2);
  }
  const over = gap - reachOf(mv, hand) * 0.72;
  if (gap > 1e8 || over > 52) return base;
  return over > 0 ? clamp(Math.sqrt(1800 * over), Math.min(base, 60), 330) : Math.min(base, 26);
}

/* ---------- the blow ---------- */
around(
  'strike',
  'combat/tactics',
  o =>
    function (e, mv, id, hand, dir, mult) {
      let m = mult == null ? 1 : mult;
      const a = P && P.attack,
        mine = a && a.id === id && !P._remote;
      if (mine && a.rhythm) m *= tHas('flowing-steel') ? FLOW.rhythmWide : FLOW.rhythm;
      const up = !e.boss && !e.dead && e.hitId !== id && WINDUP.has(e.state),
        set = up && mv.dm < 1.5 && isSet(e),
        intr = up && !set;
      if (intr) m *= FLOW.interrupt;
      byBlade = !!mine;
      const r = o(e, mv, id, hand, dir, m);
      byBlade = true;
      if (!r) return r;
      if (mine) {
        if (a._fed !== id) {
          a._fed = id;
          a._fedN = 0;
        }
        if (a._fedN++ < FLOW.crowd) feedGrit((mv.dm >= 1.5 ? FLOW.heavy : FLOW.light) + (a.rhythm ? FLOW.beat : 0));
        if (e.dead) feedGrit(FLOW.kill);
      }
      if (set && !e.dead && !(e._clang > time)) {
        e._clang = time + 0.5;
        AU.noise(0.06, 3200, 1800, 3, 0.12, 'bandpass');
        sparks(e.x - dir * 4, e.y - e.h * 0.7, 5, '#ff6a3a');
        if (mine) tacTip('set', 'A red glint: a light blow will not stop him now. Roll through it, or hit him with something heavy.');
      }
      if (intr && !e.dead) {
        e.state = e.fly ? 'rec' : 'chase';
        e.stun = Math.max(e.stun || 0, 0.55);
        if (mine) feedGrit(FLOW.glint);
        num(e.x, e.y - e.h - 12, 'BROKEN', '#ffd27a', true);
        AU.ting();
        soloSlow(0.1);
        shoveSend(e);
        tacTip('interrupt', 'Broken: hitting a foe while his blade glints white does 40% more, stops the attack and fills you with grit.');
      }
      return r;
    }
);

/* ---------- flinching, and bodies thrown about ---------- */
const ordinary = e => !e.boss && !e.big && !e.unique && !['brute', 'knight', 'anchor', 'relicx', 'debtor'].includes(e.type);
around(
  'dmgEnemy',
  'combat/tactics',
  o =>
    function (e, d, crit, dir, kb, heavy, launch, stun) {
      if (!e || e.boss || e.dead) return o(e, d, crit, dir, kb, heavy, launch, stun);
      const plain = !heavy && !launch && !stun,
        set = plain && isSet(e),
        guarded = set || (plain && !crit && e.poiseT > time && !(P && P.stats && P.stats.heavyHand)),
        sv = guarded ? { stun: e.stun, vx: e.vx, vy: e.vy, state: e.state } : null,
        r = o(e, d, crit, dir, kb, heavy, launch, stun);
      e.jolt = 0.1;
      if (guarded && !e.dead) {
        e.stun = sv.stun;
        e.vx = sv.vx * 0.4 + dir * 34;
        e.vy = sv.vy;
        if (e.state !== 'drop') e.state = sv.state;
      } else if (!e.dead && e.stun > 0) e.poiseT = time + FLOW.flinch;
      if ((heavy || launch || (e.dead && crit)) && kb >= 60 && ordinary(e) && !e.ceil) {
        if (e.dead) {
          e.vx = dir * clamp(kb * 1.25, 170, 330);
          e.vy = Math.min(e.vy, -130);
        } else if (!launch) {
          e.vx = dir * clamp(kb * 1.15, 150, 330);
          e.vy = Math.min(e.vy, -110);
        }
        e.toss = { t: FLOW.tossT, d, by: ++tossN, gen: (e._gen || 0) + 1 };
        e._gen = 0;
      }
      shoveSend(e);
      return r;
    }
);
let tossN = 0;
after('updEnemy', 'combat/tactics', function (r, e, dt) {
  if (e.jolt > 0) e.jolt -= dt;
  if (e.bellT > 0) {
    e.bellT -= dt;
    if (e.dead || !(e.stun > 0)) e.bellT = 0;
  }
  const o = e.toss;
  if (!o) return;
  o.t -= dt;
  if (o.t <= 0 || (e.onGround && Math.abs(e.vx) < FLOW.tossMin * 0.5)) {
    e.toss = null;
    return;
  }
  const v = Math.abs(e.vx);
  if (e.hitWall && !o.wall) {
    o.wall = 1;
    e.toss = null;
    AU.slam();
    shake(3);
    dust(e.x, e.y - e.h / 2, 8);
    Brush.burst(e.x + Math.sign(e.vx || 1) * (e.w / 2), e.y - e.h / 2, 17, null, { n: 9, dur: 0.22 });
    if (!e.dead) {
      const d = Math.max(1, Math.round(o.d * FLOW.tossWall));
      e.stun = Math.max(e.stun || 0, 0.9);
      dmgEnemy(e, d, false, 0, 0, false);
    }
    return;
  }
  if (v < FLOW.tossMin || o.gen > 3) return;
  const bx = eBox(e);
  for (const q of enemies) {
    if (q === e || q.dead || q.intro || q.boss || q.tossBy === o.by || q.friendly || !ordinary(q) || !overlap(bx, eBox(q))) continue;
    q.tossBy = o.by;
    q._gen = o.gen;
    const dir = Math.sign(e.vx) || 1;
    AU.hit(false);
    dmgEnemy(q, Math.max(1, Math.round(o.d * FLOW.tossHit)), false, dir, v * 0.62, true);
    q.stun = Math.max(q.stun || 0, 0.45);
    q.softT = time + 0.6;
    if (q.toss) q.toss.by = o.by;
    e.vx *= 0.72;
    shoveSend(q);
  }
});

/* ---------- the finish ---------- */
let byBlade = true; /* craters, shades and phantom blades only finish what is nearly dead */
around('canExecute', 'combat/tactics', o => function (e) {
  if (!o(e)) return false;
  if (e.hidden || e.friendly || e.type === 'anchor' || e.type === 'relicx') return false;
  if ((e.champ || e.rare || e.unique || e.officer) && e.hp > e.maxhp * FLOW.execElite) return false;
  if (e.hp < e.maxhp * ((P.stats && P.stats.exeAt) || 0.2)) return true;
  /* knocked off balance is not broken */
  return byBlade && (e.launchT > 0 || !(e.softT > time));
});
after('execute', 'combat/tactics', function () {
  if (P._remote) return;
  feedGrit(FLOW.execGrit);
  P.rolls = Math.min(rollMax(), P.rolls + 1);
  P.execN = time - (P.execT || -9) < 1.6 ? (P.execN || 1) + 1 : 1;
  P.execT = time;
  if (P.execN > 1) num(P.x, P.y - 40, `×${P.execN}`, '#ff6a4a', true);
  soloSlow(0.07);
});
const inSight = (x0, y0, x1, y1) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6);
  for (let i = 1; i < n; i++) if (solidPx(lerp(x0, x1, i / n), lerp(y0, y1, i / n))) return false;
  return true;
};
/* who a strike would finish from here: someone broken, the way you are facing, in reach of a leap but not of the blade */
function finishTarget() {
  let best = null,
    bd = 1e9;
  for (const e of enemies) {
    if (e.dead || e.intro || e.ceil || !canExecute(e)) continue;
    const dx = e.x - P.x,
      dy = e.y - e.h / 2 - (P.y - 14);
    if (Math.abs(dx) > FLOW.reach || Math.abs(dy) > FLOW.tall || (Math.sign(dx) !== P.face && Math.abs(dx) > 12)) continue;
    const d = Math.hypot(dx, dy * 1.4);
    if (d < bd && inSight(P.x, P.y - 14, e.x, e.y - e.h / 2)) {
      bd = d;
      best = e;
    }
  }
  return best;
}
around('startMove', 'combat/tactics', o => function (name, ci, hand) {
  const mv = MV[name];
  if (!P._remote && mv && mv.t !== 'shoot' && mv.t !== 'plunge' && !P.lunge) {
    const ai = aimInfo();
    if (ai && Math.abs(ai.dx) > 3) P.face = ai.face;
    const e = finishTarget();
    if (e && Math.abs(e.x - P.x) > reachOf(mv, hand) * 0.6) {
      P.lunge = { e, t: 0, x: P.x, y: P.y, name, ci, hand };
      P.inv = Math.max(P.inv, 0.3);
      AU.dash();
      return;
    }
  }
  return o(name, ci, hand);
});
const LUNGE_T = 0.075;
around('updPlayer', 'combat/tactics', o => function (dt) {
  const g = P && !P._remote ? P.lunge : null;
  if (!g) return o(dt);
  const e = g.e;
  if (P.dead || e.dead || P.hurtT > 0) {
    P.lunge = null;
    return o(dt);
  }
  g.t += dt;
  const k = Math.min(1, g.t / LUNGE_T),
    side = Math.sign(e.x - g.x) || P.face,
    tx = e.x - side * (e.w / 2 + 11),
    ty = Math.min(g.y, e.y + 2) < g.y - 6 ? e.y + 4 : g.y;
  P.face = side;
  ghosts.push({ x: P.x, y: P.y, face: P.face, a: P.swordA, oa: P.offA, life: 0.2 });
  const nx = lerp(g.x, tx, k),
    ny = lerp(g.y, ty, k);
  if (!solidPx(nx, ny - 6) && !solidPx(nx, ny - 20)) {
    P.x = nx;
    P.y = ny;
  }
  if (k < 1) return;
  P.lunge = null;
  P.vx = side * 60;
  P.vy = P.onGround ? 0 : -90;
  const list = comboFor(P.equip.weapon),
    i = g.ci >= 0 ? g.ci : 0;
  if (canExecute(e)) execute(e, side);
  P.lunge = { skip: 1 };
  startMove(list[Math.min(i, list.length - 1)], i, g.hand);
  P.lunge = null;
  if (P.attack) P.attack.t = P.attack.dur * P.attack.mv.act[0];
});
/* a blade hanging over his head; two hooks close on it when he is in reach */
function execMark(e) {
  const near = P && !P.dead && Math.abs(e.x - P.x) < FLOW.reach && Math.abs(e.y - P.y) < FLOW.tall,
    s = 0.5 + 0.5 * Math.sin(time * 11);
  emisAt(e.x, e.y - e.h - 9 + s, 1, g => {
    g.fillStyle = near ? '#ff4a34' : '#a8261c';
    for (const [y, w] of [[-5, 1], [-4, 3], [-3, 2], [-2, 2], [-1, 1.5], [0, 1.5], [1, 1], [2, 0.5]]) g.fillRect(-w / 2, y, w, 1);
    if (!near) return;
    g.fillStyle = '#ffd0b0';
    g.fillRect(-0.25, -3, 0.5, 4);
    const d = 5 - s * 1.5;
    for (const q of [-1, 1]) {
      g.fillRect(q * d - 0.5, -4, 1, 6);
      g.fillRect(q > 0 ? d - 2 : -d, -4.5, 2, 1);
      g.fillRect(q > 0 ? d - 2 : -d, 1.5, 2, 1);
    }
  });
}

/* ---------- co-op: the host owns the foes, so a guest's shoves and stuns are sent to him ---------- */
const SHOVE = new Set();
function shoveSend(e) {
  if (typeof COOP !== 'undefined' && COOP && !NET.host && !NET.applying && e.nid && !e.boss && !e.dead) SHOVE.add(e);
}
function shovesOut() {
  if (!SHOVE.size) return;
  const l = [];
  for (const e of SHOVE)
    if (!e.dead) l.push([e.nid, Math.round(e.vx), Math.round(e.vy), +Math.max(0, e.stun || 0).toFixed(2), e.launchT > 0 ? 1 : 0, e.bellT > 0 ? 1 : 0, e.reelT > 0 && e.reelTo ? [Math.round(e.reelTo.x), Math.round(e.reelTo.y)] : 0]);
  SHOVE.clear();
  if (l.length) toHost({ t: 'shv', ep: NET.epoch, l: l.slice(0, 40) });
}
function shovesIn(m) {
  if (!NET.host || m.ep !== NET.epoch || !Array.isArray(m.l)) return;
  const map = byNid();
  for (const [n, vx, vy, st, la, be, re] of m.l.slice(0, 40)) {
    const e = map.get(n);
    if (!e || e.dead || e.boss || e.intro || !Number.isFinite(vx) || !Number.isFinite(vy) || !Number.isFinite(st)) continue;
    e.vx = clamp(vx, -400, 400);
    if (!e.fly) e.vy = clamp(vy, -420, 420);
    e.stun = Math.max(e.stun || 0, clamp(st, 0, 3));
    if (la) e.launchT = Math.max(e.launchT || 0, 0.7);
    if (be) e.bellT = e.stun;
    if (st > 0 && WINDUP.has(e.state)) e.state = e.fly ? 'rec' : 'chase';
    if (Array.isArray(re) && Number.isFinite(re[0]) && Number.isFinite(re[1])) {
      e.reelT = 0.5;
      e.reelTo = { x: re[0], y: re[1] };
    }
  }
}
around('onMsg', 'combat/tactics', o => function (s, m) {
  if (m && m.t === 'shv') return shovesIn(m);
  return o(s, m);
});
after('netTick', 'combat/tactics', function () {
  if (COOP && !NET.host) shovesOut();
});
