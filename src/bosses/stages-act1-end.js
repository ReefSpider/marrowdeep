'use strict';
/* ===== v53: the end of Act I. Merrow and Piet on their own ground (BT, 18 Nov: "continue with this, what's next";
   they were the last two bosses still fought in the old 36-tile room) =====
   Captain Merrow, the Black Camp · the Hollowed host's camp in the Weeping Pass, at night, under a mountain heavy
     with snow. Thousands of his men stand on the slopes above and don't sleep.
       Countermand  he calls his orders the way you taught him to. Get within shouting distance before he finishes
                    and press E: his men stand down (they stop protecting him for 6 s) and he is open. You trained
                    them; they still know your voice.
       Avalanche    in his last quarter he calls for the drums and the mountain answers. Get up on the rocks. What
                    is on the floor when it passes is buried, him included.
   Piet, the Gate of the Last Light · the wall walk of the last fortress that never swore to the King, at night,
     with the Hollowed host assaulting it. Piet holds it against them and against you.
       Ladders      the host raises ladders against the back of the wall. Strike the top of one and it goes over,
                    with everyone on it.
       The chain    his three-cut chain is the one you taught him. Answer a cut by parrying it (a shield) or by
                    striking into its glint (blades meet). Answer all three and his shield breaks; answer two and it
                    cracks, and two cracks break it.
       The ram      in his last quarter the ram is at the gate. Every stroke throws the wall: be in the air when it
                    lands. Catch him mid-swing on a stroke and he goes down.
   Numbers are in M53. Hazards hurt the hero on this machine only. */
const M53 = {
  reach: 160,
  hold: 1.0,
  loose: 6,
  mOpen: 1.8,
  avaEvery: 19,
  avaTell: 3.4,
  avaSp: 330,
  avaH: 44,
  avaHit: 0.08,
  ladEvery: [12, 9, 10],
  ladRise: 1,
  ladClimb: 2.4,
  ladMax: 2,
  ladN: 3,
  chain: [0.7, 1.15, 1.6],
  ansWin: 0.3,
  brkHit: 0.08,
  crack: 2,
  shieldOff: 14,
  ramEvery: 3,
  ramFast: 2.6,
  ramTell: 0.75,
  ramHit: 0.03,
};
EDEF.siegeladder = { w: 18, h: 46, hp: 99999, dmg: 0, spd: 0, xp: 0, name: 'Siege Ladder' };
NO_RANK.add('siegeladder');
SP_PROPS.add('siegeladder');
EDRAW.siegeladder = () => {};
Object.assign(PHASE3_SUB, { merrow: 'He calls for the drums. The mountain answers.', piet: 'The ram is at the gate.' });

/* ---------- ground ---------- */
Object.assign(SP_ARENA, {
  merrow(def) {
    const Lv = spArena(def, 60, [
      [6, 12, 5],
      [19, 11, 5],
      [33, 12, 5],
      [47, 11, 5],
    ]);
    Lv.fg = [];
    Lv.torches = [];
    return Lv;
  },
  piet(def) {
    const Lv = spArena(def, 56, [
      [2, 11, 6],
      [48, 11, 6],
    ]);
    Lv.fg = [];
    Lv.torches = [
      { x: 4, y: 9 },
      { x: 51, y: 9 },
    ];
    return Lv;
  },
});
Object.assign(SP_INIT, {
  merrow() {
    return { kind: 'merrow', ava: { st: 0, t: 0, x: 0, hit: 0 }, turn: 0, drum: -9, drumT: 0, snow: 0, told: 0 };
  },
  piet() {
    return { kind: 'piet', lad: [], ladT: 5, fall: [], ram: { on: 0, t: 3, sw: 0, last: -9 }, cracks: 0, glint: -9 };
  },
});

/* ---------- Merrow: the countermand ---------- */
const M_ORD = {
  orders: ['"Loose!"', '放て', '"Hold!"'],
  squad: ['"To me! Close up!"', '集まれ', '"Stand fast!"'],
  advance: ['"Forward. In step."', '前へ', '"Halt!"'],
};
around(
  'startPat2',
  'bosses/stages-act1-end',
  o =>
    function (e, n, p) {
      const S = L && L.sp;
      if (S && S.kind === 'merrow' && M_ORD[n]) {
        o(e, n, p);
        if (p.skip) return;
        p.hold = M53.hold;
        p.ord = n;
        S.drum = time;
        AU.tone('sine', 62, 48, 0.5, 0.4, 0.4);
        caption(M_ORD[n][0], M_ORD[n][1]);
        setTimeout(() => caption(''), 1300);
        spTell(
          'order',
          'Merrow calls his orders the way you taught him. Get close and press E before he finishes: his men stand down and he is open.'
        );
        return;
      }
      if (S && S.kind === 'piet' && e.kind === 'piet') {
        if (n === 'combo') {
          n = 'shieldchain';
          p.name = n;
          p.ans = [0, 0, 0];
          p.cut = 0;
          p.tl = -1;
          spTell(
            'chain',
            'His three-cut chain is the one you taught him. Meet each cut: parry it, or strike into the glint. All three and his shield breaks.'
          );
          return;
        }
        if (n === 'guard' && (e.shieldOff || 0) > time) {
          n = 'roll';
          p.name = n;
        }
      }
      return o(e, n, p);
    }
);
around(
  'runPat2',
  'bosses/stages-act1-end',
  o =>
    function (e, dt, p, n, t, F) {
      if (p.hold > 0 && p.ord) {
        p.hold -= dt;
        p.t -= dt;
        e.vx = 0;
        if (p.hold <= 0) p.ord = null;
        return true;
      }
      if (n === 'shieldchain') return pChain(e, dt, p, t, F);
      return o(e, dt, p, n, t, F);
    }
);
function mCountermand(e) {
  const p = e.pat;
  if (!p || !p.ord) return;
  const ord = M_ORD[p.ord];
  e.pat = null;
  e.cd = 1.4;
  e.vx = 0;
  bossSetOpen(e, M53.mOpen);
  AU.clang();
  AU.roar();
  shake(5);
  impactT = 0.08;
  if (typeof hitSlowT !== 'undefined' && !RM && !(typeof COOP !== 'undefined' && COOP)) hitSlowT = Math.max(hitSlowT, 0.25);
  let n = 0;
  for (const m of enemies) {
    if (m.dead || m.squadOf !== e) continue;
    m._sq = e;
    m.squadOf = null;
    m._sqT = time + M53.loose;
    m.stun = Math.max(m.stun || 0, 1.8);
    m.vx = 0;
    n++;
  }
  caption(ord[2], '止まれ');
  setTimeout(() => caption(''), 1400);
  showBossName(
    'Countermanded',
    '止まれ',
    n ? `His men stand down for ${M53.loose} seconds. He is open.` : 'He hears you. For a moment he is your soldier again.'
  );
  fx.push({
    t: 0,
    dur: 0.7,
    draw(f) {
      const k = f.t / f.dur;
      ectx.strokeStyle = `rgba(255,236,200,${((1 - k) * 0.6).toFixed(2)})`;
      ectx.lineWidth = 1;
      ectx.beginPath();
      ectx.arc(P.x - camR.x, P.y - 20 - camR.y, 8 + k * M53.reach, 0, 7);
      ectx.stroke();
    },
  });
}
around(
  'findInteract',
  'bosses/stages-act1-end',
  o =>
    function () {
      const S = L && L.sp;
      if (S && S.kind === 'merrow' && !P.dead) {
        const e = spBoss();
        if (e && e.pat && e.pat.ord && e.pat.hold > 0) {
          if (Math.abs(P.x - e.x) < M53.reach && Math.abs(P.y - e.y) < 80)
            return { o: e, txt: `<kbd>E</kbd> Countermand: ${M_ORD[e.pat.ord][2]}`, act: () => mCountermand(e) };
          if (!S.farTold) {
            S.farTold = 1;
            toast('Too far for them to hear you. Get closer next time he calls.', 1);
          }
        }
      }
      return o();
    }
);

/* ---------- Merrow: the mountain ---------- */
SP_X.p3.merrow = function (S, e) {
  S.ava = { st: 1, t: M53.avaTell, x: 0, hit: 0 };
  S.drumT = 1;
  mAvaTell(S);
};
function mAvaTell(S) {
  const F = FLOOR();
  teleRect(T, F - M53.avaH, (L.w - 2) * T, M53.avaH, M53.avaTell);
  AU.tone('sine', 40, 28, M53.avaTell, 0.45, 0.6);
  AU.noise(M53.avaTell, 120, 400, 1, 0.25, 'lowpass', 0.6);
  caption('The mountain is coming down.', '雪崩');
  setTimeout(() => caption(''), 2200);
  spTell('ava', 'An avalanche. Get up on the rocks. What is on the floor when it passes is buried, him included.');
}
SP_X.tick.merrow = function (S, e, dt, F, live) {
  for (const m of enemies)
    if (m._sq && m._sqT < time) {
      if (!m.dead) m.squadOf = m._sq;
      m._sq = null;
    }
  S.turn += dt;
  S.snow = Math.max(0, S.snow - dt * 0.05);
  if (S.drumT > 0 && live) {
    S.drumT -= dt;
    if (S.drumT <= 0) {
      S.drumT = 0.8;
      S.drum = time;
      AU.tone('sine', 58, 40, 0.35, 0.35, 0.4);
    }
  }
  if (!live && S.ava.st !== 2) return;
  const a = S.ava;
  if (a.st === 1) {
    a.t -= dt;
    shake(Math.min(3, (1 - a.t / M53.avaTell) * 3));
    if (a.t <= 0) {
      a.st = 2;
      a.x = -60;
      a.hit = 0;
      a.got = new Set();
      AU.boom(1.2);
      AU.noise(3.4, 200, 900, 1, 0.5, 'lowpass', 0.8);
      shake(10);
    }
  } else if (a.st === 2) {
    a.x += M53.avaSp * dt;
    shake(4);
    const h = M53.avaH;
    if (!a.hit && !P.dead && P.y > F - h && Math.abs(P.x - a.x) < 20) {
      a.hit = 1;
      hurtPlayer(e.dmg * 1.6, { x: a.x - 40, hp: 0, dead: true });
      P.vx = 300;
      P.vy = -160;
    }
    for (const m of enemies) {
      if (m.dead || a.got.has(m) || spProp(m) || Math.abs(m.x - a.x) > 20 || m.y < F - h) continue;
      a.got.add(m);
      if (m.boss) {
        if (!m.intro) {
          a2Hit(m, M53.avaHit);
          bossBreak(m, 3.6);
          m.buried = time + 3.6;
          showBossName('Buried', '埋もれる', 'The mountain took his feet. Strike.');
          if (typeof hitSlowT !== 'undefined' && !RM && !(typeof COOP !== 'undefined' && COOP)) hitSlowT = Math.max(hitSlowT, 0.35);
        }
      } else if (spHost()) dmgEnemy(m, 9999, true, 1, 300, true);
    }
    if (a.x > L.w * T + 80) {
      a.st = 0;
      a.t = M53.avaEvery;
      S.snow = 1;
    }
  } else if (a.st === 0 && e.phase > 2 && !e.dead) {
    a.t -= dt;
    if (a.t <= 0) {
      a.st = 1;
      a.t = M53.avaTell;
      mAvaTell(S);
    }
  }
};

/* ---------- Piet: the ladders ---------- */
const P_LADX = [13, 22, 33, 42];
function pLadder(S) {
  const used = new Set(S.lad.map(l => l.i));
  const free = P_LADX.map((x, i) => i).filter(i => !used.has(i) && Math.abs(P_LADX[i] * T - P.x) > 40);
  if (!free.length) return;
  const i = pick(free),
    x = P_LADX[i] * T + 8,
    F = FLOOR();
  const p = mkEnemyAt('siegeladder', x, F);
  p.intro = false;
  p.state = 'prop';
  p.hp = p.maxhp = 99999;
  p.champ = false;
  p.name = 'Siege Ladder';
  enemies.push(p);
  const l = { i, x, st: 0, t: 0, n: 0, next: M53.ladRise + 0.4, ent: p };
  p._lad = l;
  S.lad.push(l);
  teleRect(x - 10, F - 40, 20, 40, M53.ladRise);
  AU.noise(0.6, 300, 900, 2, 0.2, 'bandpass', 0.3);
  AU.clang();
  spTell('lad', 'Ladders against the wall. Strike the top of one and it goes over, with everyone on it.');
}
function pTopple(l) {
  const S = L.sp;
  if (!S || l.st === 2) return;
  l.st = 2;
  l.t = 0;
  if (l.ent) {
    l.ent.dead = true;
    l.ent.deadT = 9;
  }
  AU.swing(true);
  AU.noise(0.6, 800, 200, 1, 0.3, 'lowpass', 0.4);
  setTimeout(() => {
    try {
      AU.scream();
    } catch (e) {}
  }, 250);
  shake(5);
  sparks(l.x, FLOOR() - 40, 8, '#c8b890');
  let n = 0;
  for (const m of enemies) {
    if (m.dead || m._lad !== l || time - m._lsp > 1.4) continue;
    n++;
    S.fall.push({ x: m.x, t: 0, col: '#0b0709' });
    m.dead = true;
    m.deadT = 9;
    m.hp = 0;
  }
  S.fall.push({ x: l.x, t: 0, lad: 1, n: l.n < M53.ladN ? M53.ladN - l.n : 0 });
  if (typeof hitSlowT !== 'undefined' && !RM && !(typeof COOP !== 'undefined' && COOP)) hitSlowT = Math.max(hitSlowT, 0.15);
  if (!S.ladTold) {
    S.ladTold = 1;
    toast(n ? 'Over it goes, with them on it.' : 'Over it goes. The next ones will have to climb from the bottom.', 1);
  }
}
around(
  'dmgEnemy',
  'bosses/stages-act1-end',
  o =>
    function (e, d, crit, dir, kb, heavy, launch, stun) {
      if (e && e.type === 'siegeladder') {
        if (e.dead) return;
        e.flash = 0.1;
        if (e._lad && e._lad.st === 1) pTopple(e._lad);
        else sparks(e.x, e.y - 30, 3, '#c8b890');
        return;
      }
      const S = L && L.sp;
      if (S && S.kind === 'piet' && e && e.boss && !e.dead && e.pat && e.pat.name === 'shieldchain' && d > 0) {
        const p = e.pat,
          i = p.cut;
        if (i < 3 && !p.ans[i] && p.t >= M53.chain[i] - M53.ansWin && p.t <= M53.chain[i] + 0.03 && Math.sign(P.x - e.x) === e.face) {
          pAnswer(e, p, i, 'clash');
        }
      }
      return o(e, d, crit, dir, kb, heavy, launch, stun);
    }
);
before('parry', 'bosses/stages-act1-end', function (src) {
  const S = L && L.sp;
  if (S && S.kind === 'piet' && src && src.boss && src.pat && src.pat.name === 'shieldchain') {
    const p = src.pat,
      i = Math.max(0, p.cut - 1);
    if (!p.ans[i] && p.t - M53.chain[i] < 0.2) pAnswer(src, p, i, 'parry');
  }
});
around(
  'hurtPlayer',
  'bosses/stages-act1-end',
  o =>
    function (d, src) {
      if (src && src.boss && src.kind === 'piet' && (src._clash || 0) > time) return;
      return o(d, src);
    }
);
function pAnswer(e, p, i, how) {
  p.ans[i] = 1;
  e._clash = time + 0.25;
  AU.clang();
  AU.tone('triangle', [523, 659, 784][i], [523, 659, 784][i], 0.25, 0.18, 0.5);
  sparks((P.x + e.x) / 2, e.y - e.h * 0.6, 14, '#fff6d8');
  impactT = 0.06;
  freeze = Math.max(freeze || 0, 0.06);
  bossSetOpen(e, 0.5, 1);
}
function pChain(e, dt, p, t, F) {
  const dx = P.x - e.x,
    k = e.sc || 1;
  if (!p.ans) {
    p.ans = [0, 0, 0];
    p.cut = 0;
    p.tl = -1;
  }
  if (t < 0.5 && Math.abs(dx) > 40 * k) {
    e.face = Math.sign(dx) || 1;
    e.x = clamp(e.x + e.face * 300 * dt, 2 * T, (L.w - 2) * T);
  }
  if (p.cut < 3 && t >= M53.chain[p.cut] - M53.ansWin && p.tl !== p.cut) {
    p.tl = p.cut;
    e.face = Math.sign(dx) || e.face;
    L.sp.glint = time;
    AU.ting();
    sparks(e.x + e.face * 12 * k, e.y - 26 * k, 5, '#fff2d0');
  }
  if (p.cut < 3 && t >= M53.chain[p.cut]) {
    const i = p.cut;
    p.cut++;
    AU.swing(true);
    e.x = clamp(e.x + e.face * 14, 2 * T, (L.w - 2) * T);
    const w = Math.round(48 * k),
      h = Math.round(34 * k);
    hazard(e.face > 0 ? e.x : e.x - w, e.y - h, w, h, 0.1, e.dmg, e);
    if (!p.ans[i]) p.miss = time;
  }
  if (t >= M53.chain[2] + 0.55 && !p.done) {
    p.done = 1;
    const n = p.ans.reduce((a, b) => a + b, 0),
      S = L.sp;
    if (n === 3) pBreak(e, 'Three for three. You taught him that chain.');
    else if (n === 2) {
      S.cracks++;
      if (S.cracks >= M53.crack) {
        S.cracks = 0;
        pBreak(e, 'The crack runs through. His shield goes.');
      } else {
        AU.clang();
        sparks(e.x + e.face * 10 * k, e.y - 18 * k, 10, '#c8b890');
        showBossName('Cracked', '罅', 'Two of three. Once more and it goes.');
      }
    }
    endPat(e, 0.9);
  }
  return true;
}
function pBreak(e, why) {
  e.shieldOff = time + M53.shieldOff;
  e.guard = 0;
  a2Hit(e, M53.brkHit);
  bossBreak(e, 3.2);
  AU.clang();
  AU.boom(0.6);
  shake(9);
  impactT = 0.14;
  if (typeof hitSlowT !== 'undefined' && !RM && !(typeof COOP !== 'undefined' && COOP)) hitSlowT = Math.max(hitSlowT, 0.4);
  const k = e.sc || 1;
  for (let i = 0; i < 22; i++)
    part({
      x: e.x + e.face * 10 * k,
      y: e.y - 18 * k,
      vx: rnd(-160, 160),
      vy: rnd(-220, -40),
      g: 600,
      life: rnd(0.4, 0.9),
      col: pick(['#8a8478', '#5a5054', '#c8b890', '#3a2a1c']),
    });
  showBossName('The shield breaks', '盾割り', why);
}

/* ---------- Piet: the ram ---------- */
SP_X.p3.piet = function (S) {
  S.ram.on = 1;
  S.ram.t = 2.6;
  spTell('ram', 'The ram. Every stroke throws the wall: be in the air when it lands. Catch Piet mid-swing on a stroke and he goes down.');
};
SP_X.tick.piet = function (S, e, dt, F, live) {
  for (const f of S.fall) f.t += dt;
  S.fall = S.fall.filter(f => f.t < 1.6);
  for (const l of S.lad) {
    l.t += dt;
    if (l.st === 0 && l.t >= M53.ladRise) {
      l.st = 1;
      l.t = 0;
    } else if (l.st === 1 && live) {
      l.next -= dt;
      if (l.next <= 0 && l.n < M53.ladN) {
        l.next = M53.ladClimb;
        l.n++;
        const m = stSpawn(pick(['footman', 'footman', 'pikeman']), l.x + rnd(-4, 4), F, m => {
          m.vy = -200;
          m.face = Math.sign(P.x - l.x) || 1;
          m._lad = l;
          m._lsp = time;
        });
        AU.noise(0.2, 600, 1600, 2, 0.15, 'bandpass', 0.2);
      }
      if (l.n >= M53.ladN && l.next <= -4) {
        l.st = 2;
        l.t = 0;
        if (l.ent) {
          l.ent.dead = true;
          l.ent.deadT = 9;
        }
      }
    }
  }
  S.lad = S.lad.filter(l => !(l.st === 2 && l.t > 1.2));
  if (!live) return;
  S.ladT -= dt;
  if (S.ladT <= 0) {
    S.ladT = M53.ladEvery[e.phase - 1] || 10;
    if (S.lad.filter(l => l.st < 2).length < M53.ladMax && spHost()) pLadder(S);
  }
  const r = S.ram;
  if (!r.on) return;
  r.t -= dt;
  r.sw = clamp(1 - r.t / M53.ramTell, 0, 1);
  if (r.t <= M53.ramTell && !r.tell) {
    r.tell = 1;
    teleRect(T, F - 8, (L.w - 2) * T, 8, M53.ramTell);
    AU.tone('sine', 50, 90, M53.ramTell, 0.3, 0.4);
  }
  if (r.t <= 0) {
    r.tell = 0;
    r.last = time;
    r.t = e.hp / e.maxhp < 0.1 ? M53.ramFast : M53.ramEvery;
    AU.boom(1);
    AU.slam();
    shake(10);
    impactT = 0.06;
    for (let x = camR.x; x < camR.x + W; x += 24) dust(x + rnd(0, 20), F, 1);
    if (!P.dead && P.onGround) {
      hurtPlayer(e.dmg * 0.55, { x: P.x, hp: 0, dead: true });
      P.vy = -150;
    }
    for (const m of enemies) if (!m.dead && !m.boss && !spProp(m) && m.onGround !== false && m.y >= F - 2) m.stun = Math.max(m.stun || 0, 1.2);
    const mid = e.pat && e.pat.name !== 'guard' && e.pat.name !== 'leap';
    if (e.y >= F - 1 && mid && e.state !== 'stagger') {
      a2Hit(e, M53.ramHit);
      bossBreak(e, 1.8);
      showBossName('Thrown', '揺れ', 'The stroke took his feet.');
    } else e.brace = time + 0.45;
  }
};

/* ---------- drawing: Merrow ---------- */

SP_X.world.merrow = function (S, F, sy) {
  /* the bonfire throws light and sparks; the war drum beats for the snow */
  addLight(29 * T, F - 16, 170, 1.2, 1, 0.6, 0.3);
  if (R() < 0.3) part({ x: 29 * T + rnd(-6, 6), y: F - 24, vx: rnd(-10, 10), vy: rnd(-60, -30), g: -10, life: rnd(0.6, 1.2), em: true, col: '#ffcf7a' });
  const dx = Math.round(3.5 * T - camR.x);
  if (dx > -60 && dx < W + 60) {
    const hit = clamp(1 - (time - S.drum) / 0.25, 0, 1);
    rect(ctx, dx - 2, sy - 40, 3, 40, '#1a120c');
    rect(ctx, dx + 30, sy - 40, 3, 40, '#1a120c');
    rect(ctx, dx - 4, sy - 42, 40, 3, '#1a120c');
    ctx.fillStyle = '#3a2416';
    ctx.beginPath();
    ctx.ellipse(dx + 15, sy - 24, 15, 14, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = hit > 0 ? '#c8b8a0' : '#8a7a64';
    ctx.beginPath();
    ctx.ellipse(dx + 15, sy - 24, 4, 13, 0, 0, 7);
    ctx.fill();
    rect(ctx, dx + 5, sy - 38, 1, 28, '#5a1018');
    rect(ctx, dx + 24, sy - 38, 1, 28, '#5a1018');
    const ax = dx + 30,
      arm = hit > 0 ? -0.2 : -1.4;
    rect(ctx, ax, sy - 22, 5, 22, '#08070a');
    rect(ctx, ax + 1, sy - 27, 4, 5, '#0e0c12');
    ectx.fillStyle = 'rgba(200,214,230,.6)';
    ectx.fillRect(ax + 1, sy - 26, 1, 1);
    ctx.save();
    ctx.translate(ax + 1, sy - 20);
    ctx.rotate(Math.PI + arm);
    rect(ctx, 0, 0, 12, 2, '#08070a');
    ctx.restore();
  }
  if (S.snow > 0) {
    ctx.fillStyle = `rgba(210,216,228,${(S.snow * 0.8).toFixed(2)})`;
    ctx.fillRect(0, sy - 3, W, 3);
  }
};
SP_X.front.merrow = function (S) {
  const a = S.ava;
  if (a.st !== 2) return;
  const F = FLOOR() - camR.y,
    fx_ = Math.round(a.x - camR.x),
    h = M53.avaH;
  for (let x = Math.max(-40, fx_ - 260); x < Math.min(W + 40, fx_ + 8); x += 4) {
    const d = fx_ - x,
      q = clamp(1 - d / 260, 0, 1),
      hh = h * (0.55 + 0.45 * Math.abs(Math.sin(x * 0.21 + time * 9))) * (0.35 + 0.65 * q) + Math.max(0, (1 - q) * 30 * Math.sin(x * 0.05));
    ctx.fillStyle = `rgba(${215 + ((x * 7) % 30)},${222 + ((x * 3) % 25)},235,${(0.6 + 0.4 * q).toFixed(2)})`;
    ctx.fillRect(x, Math.round(F - hh), 4, Math.round(hh) + 2);
  }
  for (let i = 0; i < 10; i++) {
    const x = fx_ - 10 - i * 26 + Math.sin(time * 7 + i) * 6,
      y = F - h - 8 - ((i * 19 + time * 60) % 50);
    ctx.fillStyle = 'rgba(225,230,240,.35)';
    ctx.beginPath();
    ctx.arc(x, y, 10 + ((i * 7) % 9), 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    const x = fx_ - 6 - i * 40,
      y = F - 12 - Math.abs(Math.sin(time * 11 + i)) * 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 6 + i);
    rect(ctx, -3, -3, 6, 6, '#3a3640');
    ctx.restore();
  }
};
(function () {
  const o = BDRAW.merrow;
  if (!o) return;
  BDRAW.merrow = function (c, e) {
    o(c, e);
    if ((e.buried || 0) > time) {
      const k = clamp((e.buried - time) / 3.6, 0, 1);
      const w = Math.round(e.w * 0.75) + 4,
        h = Math.round(e.h * 0.45 * k + 3);
      c.fillStyle = '#d6dae6';
      c.fillRect(-w, -h, w * 2, h);
      c.fillStyle = '#b8bccb';
      c.fillRect(-w, -h, w * 2, 2);
    }
  };
})();

/* ---------- drawing: Piet ---------- */

SP_X.world.piet = function (S, F, sy) {
  /* the ladders */ for (const l of S.lad) {
    const x = Math.round(l.x - camR.x);
    if (x < -30 || x > W + 30) continue;
    let k = 1,
      rot = 0;
    if (l.st === 0) k = clamp(l.t / M53.ladRise, 0, 1);
    if (l.st === 2) {
      rot = Math.min(1.3, l.t * l.t * 2.4);
      k = Math.max(0, 1 - l.t * 0.8);
    }
    ctx.save();
    ctx.translate(x, sy + 30);
    ctx.rotate(-rot * 0.3);
    ctx.scale(1, k || 0.01);
    ctx.translate(0, -30);
    const hh = 86;
    rect(ctx, -8, -hh, 2, hh, '#3a2a1c');
    rect(ctx, 6, -hh, 2, hh, '#3a2a1c');
    for (let y = -hh + 6; y < 0; y += 8) rect(ctx, -6, y, 12, 1, '#5a4630');
    rect(ctx, -9, -hh, 4, 3, '#6a6670');
    rect(ctx, 5, -hh, 4, 3, '#6a6670');
    ctx.restore();
  }
  for (const f of S.fall) {
    if (f.lad) continue;
    const x = Math.round(f.x - camR.x),
      y = Math.round(sy - 30 + f.t * f.t * 260);
    ctx.save();
    ctx.globalAlpha = clamp(1 - f.t / 1.4, 0, 1);
    ctx.translate(x, y);
    ctx.rotate(f.t * 4);
    rect(ctx, -3, -8, 6, 12, '#0b0709');
    rect(ctx, -2, -11, 4, 3, '#1a1418');
    rect(ctx, -6, -4, 3, 1, '#0b0709');
    rect(ctx, 3, -6, 3, 1, '#0b0709');
    ctx.restore();
  }
};
SP_X.front.piet = function (S) {
  const e = spBoss();
  if (!e || e.intro) return;
  const p = e.pat,
    k = e.sc || 1,
    sx = Math.round(e.x - camR.x),
    top = Math.round(e.y - e.h - camR.y) - 10;
  if (p && p.name === 'shieldchain') {
    for (let i = 0; i < 3; i++) {
      const x = sx - 12 + i * 12,
        on = p.ans[i],
        due = p.cut === i && p.t >= M53.chain[i] - M53.ansWin;
      ctx.save();
      ctx.translate(x, top);
      ctx.rotate(Math.PI / 4);
      rect(ctx, -3, -3, 6, 6, on ? '#d8b24a' : '#2a2426');
      rect(ctx, -3, -3, 6, 1, on ? '#ffe6a8' : '#4a4448');
      ctx.restore();
      if (due && !on) {
        ectx.fillStyle = `rgba(255,240,200,${(0.5 + 0.5 * Math.sin(time * 40)).toFixed(2)})`;
        ectx.fillRect(x - 1, top - 1, 3, 3);
      }
    }
  }
  if (S.cracks > 0 && !((e.shieldOff || 0) > time)) {
    a2Txt('罅'.repeat(S.cracks), sx, top - 8, '#c8b890', 8);
  }
  if ((e.shieldOff || 0) > time) {
    a2Txt('盾無し', sx, top - 8, '#ff7a4a', 8);
  }
  if ((e.brace || 0) > time) {
    ctx.fillStyle = 'rgba(200,184,144,.35)';
    ctx.fillRect(sx - 14 * k, Math.round(e.y - camR.y) - 2, 28 * k, 2);
  }
};
