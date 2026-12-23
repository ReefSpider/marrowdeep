'use strict';
/* ===== the walls of Kesh =====
   The prologue is the one night you are everything the game can make you. You are the King's heir at the head of his army,
   in gear nobody finds for forty levels, and each stretch of the wall hands you one more thing and a crowd to use it on:

     the charge      strike                       your own men run with you; Odo rides through the rest
     the war chest   a reel, and it lands         the Unpaid Debt: abyssal, 1 in 690,729
     the file        血 Hemorrhage                 a wall-walk full of spearmen in a line
     the breach      墓 Grave Slam, the finish     Brann's stone opens the wall; leap down on the men below
     the yard        鐘 the Funeral Bell           a shield-wall closing from both sides
     the hoard       four pieces at once           the last of them is the Hound's Jaw
     the street      獣 the Hound                  everyone Kesh has left
     the gate        all of it                    the Gatewarden (world/gatewarden.js)
     the red hour    the King's order             then the story takes it all away (story/unmaking.js)

   None of it is yours: lendPower() dresses you for the night and keeps what you came with, takeBack() returns it. You
   can't die here, nothing is saved, and there is no experience to earn. The men beside you are the ones you will have to
   kill later. Solo only (a co-op party starts on the road). The stages are KACTS below, the numbers KW and KP. */
const inKesh = () => !!(L && L.def && L.def.id === 'wall');
const KW = { w: 226, h: 24, up: 13, low: 20, chest: 31, breach: 62, yard: 88, hoard: 112, gate: 184 };
const KP = { lvl: 60, il: 60, power: [60, 330, 900, 1500], gritBack: 34, cd: 0.5 };
const KESH = { on: false, act: 0, t: 0, skills: [], power: 0, foes: 0 };
const KESH_NAME = { ghoul: 'Kesh Spearman', archer: 'Kesh Archer', hound: 'Kesh War-Dog', husk: 'Kesh Shieldman', knight: 'Kesh Champion' };

/* ---------- the ground: the wall-walk, the drop where the stone hits, the yard, the street, the gate ---------- */
function keshGround(def) {
  const { w, h, up, low, breach } = KW,
    g = newGrid(w, h, 0);
  for (let x = 0; x < w; x++) for (let y = x < breach ? up : low; y < h; y++) g[y][x] = 1;
  for (let y = 0; y < h; y++) g[y][0] = g[y][w - 1] = 1;
  /* the walk stands on arches; the last of them opens on the yard */
  for (let x = breach - 46; x < breach; x++) {
    const k = (breach - 1 - x) % 8;
    if (k > 5) continue;
    for (let y = k === 0 || k === 5 ? up + 4 : up + 3; y < low; y++) g[y][x] = 0;
  }
  for (const [x, y, n] of [[70, 16, 6], [96, 16, 7], [122, 16, 6], [140, 15, 7], [158, 16, 6]]) for (let i = 0; i < n; i++) g[y][x + i] = 2;
  const torches = [];
  for (let x = 9; x < breach - 4; x += 13) torches.push({ x, y: up - 3 });
  for (let x = breach + 9; x < KW.gate - 6; x += 14) torches.push({ x, y: low - 3 });
  return {
    w, h, g, spawns: [], chests: [], torches, fg: [], plats: [], pends: [], def, surface: true, noGate: 1, authored: 1,
    spawn: { x: 5 * T, y: up * T }, exit: { x: w - 12, y: low }, rooms: [], env: 'war', jets: [], winds: [], nests: [], arenas: [], stones: [], decor: [],
  };
}
around('genRooms', 'world/kesh', o => (def, safe) => (def.id === 'wall' ? keshGround(def) : o(def, safe)));

/* ---------- what you wear for one night ---------- */
function keshItem(name, rar) {
  const def = UNIQUES.concat(ABYSSAL).find(u => u.name === name),
    it = def ? mkFixed({ ...def }, rar == null ? (ABYSSAL.includes(def) ? 5 : 4) : rar) : mkBase(name);
  it.ilvl = KP.il;
  if (rar != null) it.rarity = rar;
  return fin(it);
}
function lendPower() {
  const own = {};
  for (const k of ['lvl', 'xp', 'sp', 'equip', 'bag', 'gold', 'potions', 'skills', 'arts', 'way']) own[k] = P[k];
  P.lent = own;
  P.lvl = KP.lvl;
  P.equip = Object.assign(newPlayer().equip, {
    weapon: keshItem('Zweihander', 3),
    armor: keshItem('Hollowmere Colours'),
    gloves: keshItem('Plate Gauntlets', 2),
    boots: keshItem('Plate Sabatons', 2),
  });
  P.bag = [];
  P.potions = 4;
  P.gold = 0;
  P.way = null;
  KESH.skills = ['off', 'exe', 'feast', 'wing'];
  KESH.power = KP.power[0];
  P.arts = [null, null, null, null];
  syncTree();
  calcStats();
  P.life = P.stats.life;
  P.grit = 100;
  P.rage = 0;
  updBelt();
}
function takeBack() {
  if (!P || !P.lent) return;
  const own = P.lent;
  P.lent = null;
  Object.assign(P, own);
  P.houndT = P.clarT = 0;
  P.shade = P.teth = P.iai = P.slam = P.attack = null;
  syncTree();
  calcStats();
  P.life = P.stats.life;
  P.grit = 100;
  P.rage = 0;
  updBelt();
}
const lent = () => !!(P && P.lent);
after('syncTree', 'world/kesh', function () {
  if (!lent()) return;
  P.skills = new Set(KESH.skills);
  P.sp = 0;
  syncArts();
});
after('calcStats', 'world/kesh', function () {
  if (lent()) P.stats.dmgP = (P.stats.dmgP || 0) + KESH.power;
});
after('castArt', 'world/kesh', function (ok, id) {
  if (ok && KESH.on) KESH.did[id] = 1;
});
around('toast', 'world/kesh', o => (...a) => (lent() ? undefined : o(...a))); /* the coach has the floor */
around('gainXP', 'world/kesh', o => n => (lent() ? undefined : o(n)));
around('saveGame', 'world/kesh', o => (...a) => (lent() ? undefined : o(...a)));
/* nobody dies on this wall who isn't from it */
around('hurtPlayer', 'world/kesh', o => function (d, src) {
  if (!lent()) return o(d, src);
  o(Math.min(d, P.stats.life * 0.09), src);
  P.life = Math.max(P.life, P.stats.life * 0.3);
});
around('die', 'world/kesh', o => function () {
  if (lent()) P.life = P.stats.life * 0.4;
  else o();
});
/* the man who mutters to himself comes later */
around('bark', 'world/kesh', o => (...a) => (lent() ? undefined : o(...a)));
around('unlockCodex', 'world/kesh', o => id => (inKesh() ? false : o(id)));
if (typeof STONES !== 'undefined') STONES.wall = [];
/* an art comes with the crowd it is for */
function learn(id) {
  if (!KESH.skills.includes(id)) KESH.skills.push(id);
  syncTree();
}

/* ---------- the men of Kesh ---------- */
after('mkEnemy', 'world/kesh', function (e) {
  if (!inKesh() || !KESH_NAME[e.type]) return;
  e.name = KESH_NAME[e.type];
  e.kesh = 1;
});
/* what one ordinary blow of yours does tonight */
const keshBlow = () => ((P.stats.min + P.stats.max) / 2) * (1 + P.stats.dmgP / 100) * (1 + (P.lvl - 1) * 0.05);
/* n of a kind from tile x on, `gap` tiles apart. hp in blows: under 1 a man dies to anything */
function levy(t, n, x, gap, hp = 0.5, o = {}) {
  const l = [];
  for (let i = 0; i < n; i++) {
    const tx = x + i * gap,
      e = mkEnemy({ x: tx, y: tx < KW.breach ? KW.up : KW.low, t, pack: 1 });
    e.hp = e.maxhp = Math.max(1, Math.round(keshBlow() * hp));
    e.dmg = 10;
    e.xp = 0;
    e.champ = e.rare = 0;
    e.mods = null;
    e.face = o.face || -1;
    e.state = 'chase';
    e.atkCd = 0.5 + (i % 5) * 0.25;
    e.spd *= o.spd || 1.5;
    e.levy = 1;
    e.eager = o.eager == null ? 1 : o.eager;
    Object.assign(e, o.set || {});
    enemies.push(e);
    l.push(e);
  }
  return l;
}
const levyLeft = () => enemies.reduce((n, e) => n + (e.levy && !e.dead ? 1 : 0), 0);
/* they come at you from the far end of the wall, not from where a foe usually wakes */
function levyTick() {
  for (const e of enemies) {
    if (!e.levy || e.dead || !e.eager || e.stun > 0 || e.toss) continue;
    const dx = P.x - e.x;
    if (Math.abs(dx) > 150 && e.state === 'chase') {
      e.face = Math.sign(dx) || -1;
      e.vx = approach(e.vx, e.face * e.spd * 1.25, 14);
    }
  }
}

/* ---------- your own men, and the ones you will meet again ---------- */
const BLUE = '#2f58a8';
const KMEN = {
  man: { h: 28, b: 1.04, body: 'mail', metal: '#8b94a0', cloth: BLUE, head: 'kettleman', move: 'cut', weapon: 'sword', tab: BLUE, skin: '#cfa888' },
  spear: { h: 28, b: 1, body: 'mail', metal: '#7f8894', cloth: BLUE, head: 'kettleman', move: 'thrust', weapon: 'spear', tab: BLUE, skin: '#c39a78' },
  merrow: { ...BOSS_D.merrow, metal: '#8f98a2', cloth: BLUE, tab: BLUE, cape: '#27488c', eye: '#e8dcc8', fur: null },
  piet: { ...BOSS_D.piet, tab: BLUE, cape: '#27488c', cloth: BLUE },
  rook: { ...BOSS_D.rook, cloth: BLUE, cape: '#27488c', tab: BLUE, banner: 0 },
  gideon: { ...BOSS_D.gideon, metal: '#8f8f9a', cloth: BLUE, cape: '#27488c', tab: BLUE, torch: 0 },
};
FOE_HEADS.kettleman = function (S, K, e) {
  Body.H.face(K.skin, { brow: Fig.mat('#4a3424') });
  Body.H.kettle(K.metal, { strap: K.leather });
};
let MEN = [],
  CAS = null;
function join(kind, x, o = {}) {
  const m = Object.assign({ type: 'ally', kind, D: KMEN[kind], x: x * T, y: (x < KW.breach ? KW.up : KW.low) * T, w: 10, h: 28, vx: 0, vy: 0, face: 1, atk: 0, atkT: rnd(0, 0.6), walk: 0, seed: MEN.length * 1.7 + 1, state: 'chase', slot: -30 - MEN.length * 15, spd: 165 }, o);
  MEN.push(m);
  return m;
}
/* runs with you, hits whoever is nearest, and never takes the fight away from you */
function manTick(m, dt) {
  m.atkT -= dt;
  m.atk -= dt;
  const foe = enemies.filter(e => !e.dead && !e.intro && e.kesh && Math.abs(e.x - m.x) < 130 && Math.abs(e.y - m.y) < 40).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0],
    want = m.goal != null ? m.goal : foe && Math.abs(foe.x - P.x) < 210 ? foe.x - Math.sign(foe.x - m.x || 1) * (foe.w / 2 + 11) : P.x + m.slot * P.face,
    to = KESH.hold != null && m.goal == null ? Math.min(want, KESH.hold - 20) : want,
    dx = to - m.x;
  if (Math.abs(dx) > 7) m.face = Math.sign(dx);
  else if (foe) m.face = Math.sign(foe.x - m.x) || m.face;
  m.vx = approach(m.vx, Math.abs(dx) > 7 ? Math.sign(dx) * Math.min(m.spd, Math.abs(dx) * 4) : 0, 900 * dt);
  if (m.onGround && m.hitWall) m.vy = -380;
  m.vy += 900 * dt;
  moveBody(m, dt);
  m.walk += dt * Math.abs(m.vx) * 0.15;
  if (Math.abs(P.x - m.x) > 420 && m.goal == null) {
    m.x = P.x - P.face * 230;
    m.y = findFloor(m.x, P.y - 60);
  }
  if (foe && Math.abs(foe.x - m.x) < foe.w / 2 + 24 && Math.abs(foe.y - m.y) < 30 && m.atkT <= 0) {
    m.atkT = rnd(0.7, 1.2);
    m.atk = 0.28;
    AU.swing(false);
    numOff = true;
    dmgEnemy(foe, Math.max(1, Math.round(foe.maxhp * (foe.big ? 0.0015 : 0.3))), false, m.face, 90, false);
    numOff = false;
  }
  m.state = m.atk > 0.14 ? 'wind' : m.atk > 0 ? 'strike' : 'chase';
}
after('drawEnemies', 'world/kesh', function () {
  if (!inKesh()) return;
  for (const m of MEN) if (Math.abs(m.x - camR.x - W / 2) < W / 2 + 60) blit(g => (m.ride ? keshRider(g, m) : drawFoe(g, m, m.D)), m.x, m.y, m.face);
});
function keshRider(g, m) {
  bossRider(g, m, {
    k: 0.9,
    D: { ...BOSS_D.odo, metal: '#8d929c', cloth: BLUE, tab: BLUE, cape: '#27488c', head: 'kettleman', skin: '#c79a78', eye: null },
    weapon: 'spear',
    arm: { l: 26, b: 7 },
    horse: { coat: Fig.mat('#6a4a34', 'fur'), mane: Fig.mat('#2a1c14'), bard: Fig.mat(BLUE), trim: Fig.mat('#d8ccb0') },
  });
}
let sayT = 0;
function speak(who, t, dur = 2.6) {
  caption(t, who);
  sayT = dur;
}

/* ---------- the stages ---------- */
/* a wall of fire you can't walk through until this part is done */
function hold(x) {
  KESH.hold = x == null ? null : x * T;
}
const gone = x => P.x > x * T;
const KACTS = [
  /* 0 the charge */
  {
    go() {
      levy('ghoul', 9, 17, 1.3, 0.6);
      levy('ghoul', 9, 34, 1.2, 0.6);
      hold(29);
      join('man', 2.5);
      join('spear', 1.8);
      CAS = join('man', 3.4, { D: PEOPLE.cassian, slot: -18, cas: 1 });
      Coach.say({ id: 'move', k: ['A', 'D'], m: 'Stick', t: 'Run at them', done: () => Math.abs(P.x - L.spawn.x) > 24, min: 0.4 });
      Coach.say({ id: 'strike', k: ['Left-click'], m: '斬 Strike', t: 'Strike. Hold it to keep swinging', done: () => P.kills - KESH.k0 >= 3 });
      Coach.say({ id: 'jump', k: ['Space'], m: '跳 Jump', t: 'Jump. Press it again in the air', done: () => P.vy < -200 && !P.onGround, max: 9 });
    },
    at: [
      [0.9, () => speak('Cassian', 'With you, brother.')],
    ],
    tick(t) {
      const n = levyLeft();
      if (!KESH.odo && (n < 9 || t > 9)) {
        KESH.odo = join('man', P.x / T - 18, { ride: 1, mounted: 1, spd: 330, goal: (KW.chest + 26) * T, w: 26, h: 40, pat: { name: 'charge', t: 1 }, run: 1, slot: -200 });
        speak('Ser Odo', 'Try to keep up, my lord!');
        AU.roar && AU.gallop ? AU.gallop() : 0;
      }
      return n === 0 && t > 3;
    },
    end() {
      showBossName('The Walls of Kesh', '序', 'Prologue · the last night of the war');
    },
  },
  /* 1 the war chest */
  {
    go() {
      const it = keshItem('The Unpaid Debt');
      it.gift = 1;
      KESH.chest = { x: KW.chest * T, y: KW.up * T, tier: 1, open: false, t: 0, gift: it, name: "The King's War Chest" };
      chests.push(KESH.chest);
      hold(KW.chest + 8);
      speak('Cassian', "Father's war chest. Open it. Tonight it's yours.", 3.4);
      Coach.say({ id: 'chest', k: ['E'], m: 'Tap', t: 'Open the chest', done: () => KESH.chest.open });
    },
    tick() {
      return KESH.chest.open && mode === 'play' && P.equip.weapon && P.equip.weapon.gift;
    },
    end() {
      KESH.power = KP.power[1];
      calcStats();
    },
  },
  /* 2 the file */
  {
    go() {
      hold(KW.breach - 2);
      levy('ghoul', 13, KW.chest + 12, 1.15, 0.8, { spd: 1.25 });
      learn('hem');
      P.grit = 100;
      Coach.say({ now: 1, id: 'hem', art: 'hem', t: '<b>Hemorrhage</b> · a lance of your blood, through all of them', done: () => P.cd.hem > 0 });
      Coach.say({ id: 'grit', k: [], t: 'Arts cost <b>grit</b>, the blue orb. Every blow you land fills it', max: 5 });
    },
    at: [[0.5, () => speak('Cassian', 'All in a line. How polite of them.')]],
    tick(t) {
      if (levyLeft() > 0 || t < 2) return false;
      if (KESH.did.hem) return true;
      levy('ghoul', 9, Math.min(KW.breach - 12, P.x / T + 14), 1.15, 0.8);
      return false;
    },
  },
  /* 3 the breach */
  {
    go() {
      hold(null);
      KESH.stone = { t: -0.5, x: (KW.breach - 1) * T, y: KW.up * T };
      speak('General Brann', 'Heads down! Stone away!');
    },
    tick(t) {
      const s = KESH.stone;
      if (s && s.hit && !KESH.pit) {
        KESH.pit = 1;
        levy('ghoul', 9, KW.breach + 3, 1.3, 9, { spd: 0.6, eager: 0 });
        levy('husk', 4, KW.breach + 15, 1.6, 9, { spd: 0.6, eager: 0 });
        learn('slam');
        P.grit = 100;
        Coach.say({ now: 1, id: 'slam', art: 'slam', t: '<b>Grave Slam</b> · leap down on them', done: () => P.cd.slam > 0 });
        Coach.say({ id: 'finish', k: ['Left-click'], m: '斬 Strike', t: 'Red marks: they are <b>broken</b>. One strike finishes each', done: () => (P.execN || 0) >= 3 || levyLeft() === 0, max: 14 });
      }
      if (!KESH.pit || levyLeft() > 2 || !gone(KW.breach + 1)) return false;
      if (KESH.did.slam) return true;
      levy('ghoul', 7, P.x / T + 7, 1.2, 9);
      return false;
    },
  },
  /* 4 the yard */
  {
    go() {
      hold(KW.hoard - 4);
      levy('husk', 7, KW.yard + 6, 1.4, 7, { spd: 1.6 });
      levy('ghoul', 5, KW.yard + 18, 1.5, 7);
      levy('ghoul', 5, KW.breach + 1, 1.1, 7, { face: 1, spd: 1.8 });
      join('merrow', P.x / T - 9, { slot: -46 });
      join('piet', P.x / T - 11, { slot: 24 });
      speak('Captain Merrow', 'They are behind you as well! Ring it!');
      learn('bell');
      P.grit = 100;
      Coach.say({ now: 1, id: 'bell', art: 'bell', t: '<b>Funeral Bell</b> · let them close in, then stun every one', done: () => P.cd.bell > 0 });
      Coach.say({ id: 'chain', k: ['Left-click'], m: '斬 Strike', t: 'Now cut them down, one after another', done: () => (P.execN || 0) >= 4 || levyLeft() === 0, max: 8 });
    },
    tick(t) {
      if (levyLeft() > 1 || t < 3) return false;
      if (KESH.did.bell) return true;
      levy('husk', 5, P.x / T + 9, 1.3, 7);
      levy('ghoul', 4, P.x / T - 13, 1.2, 7, { face: 1, spd: 1.8 });
      return false;
    },
  },
  /* 5 the hoard: four pieces, and they come to you */
  {
    go() {
      hold(KW.hoard + 10);
      KESH.box = { x: KW.hoard * T, y: KW.low * T, tier: 2, open: false, t: 0, hoard: 1, name: "The King's Hoard" };
      chests.push(KESH.box);
      Coach.say({ id: 'hoard', k: ['E'], m: 'Tap', t: 'The rest of it', done: () => KESH.box.open });
    },
    tick() {
      return KESH.flown >= 4;
    },
    end() {
      KESH.power = KP.power[2];
      calcStats();
      P.life = P.stats.life;
    },
  },
  /* 6 the street */
  {
    go() {
      hold(KW.gate - 26);
      learn('hound');
      P.rage = 100;
      levy('ghoul', 8, KW.hoard + 16, 1.3, 1.4);
      levy('hound', 4, KW.hoard + 28, 2, 0.8);
      Coach.say({ now: 1, id: 'hound', art: 'hound', t: '<b>The Hound</b> · let him out', done: () => P.houndT > 0 });
      KESH.wave = 0;
    },
    tick(t) {
      const n = levyLeft(),
        W_ = [[['husk', 6, 1.3, 1.6], ['ghoul', 6, 1.2, 1.4]], [['knight', 3, 3, 3], ['hound', 5, 1.6, 0.8]], [['ghoul', 12, 1.1, 1.4], ['husk', 4, 1.4, 1.6]]];
      if (KESH.wave < W_.length && n < 5) {
        for (const [k, c, gap, hp] of W_[KESH.wave]) levy(k, c, Math.min(KW.gate - 5 - c * gap, P.x / T + 17 + (k === 'hound' ? 4 : 0)), gap, hp, { spd: 1.7 });
        KESH.wave++;
      }
      return KESH.wave >= W_.length && n === 0;
    },
  },
  /* 7 the gate */
  {
    go() {
      hold(KW.gate - 1);
      KESH.power = KP.power[3];
      for (const k of ['iai', 'teth']) learn(k);
      calcStats();
      P.life = P.stats.life;
      P.grit = 100;
      join('rook', P.x / T - 14, { slot: -40, spd: 180 });
      join('gideon', P.x / T - 16, { slot: -62, spd: 180 });
      speak('Marshal Rook', 'That gate has never opened. Not once.', 3);
    },
    at: [[2.9, () => speak('Ser Gideon', 'Then knock.', 1.6)]],
    tick(t) {
      if (!KESH.warden && gone(KW.gate - 24) && t > 3.4) wardenIn();
      return !!(KESH.warden && KESH.warden.fallen);
    },
  },
  /* 8 through it */
  {
    go() {
      hold(null);
      KESH.open = 1;
      for (let y = 0; y < KW.low; y++) L.g[y][KW.gate] = L.g[y][KW.gate + 1] = 0;
      speak('Cassian', 'Kesh is yours. … Brother? Look at the granaries.', 4);
      Coach.say({ id: 'through', k: ['D'], m: 'Stick', t: 'Go through', done: () => gone(KW.gate + 3) });
    },
    tick: () => false,
  },
];
function keshAct(i) {
  KESH.act = i;
  KESH.t = 0;
  KESH.said = 0;
  const a = KACTS[i];
  if (a && a.go) a.go();
}
function keshTick(dt) {
  const K = KESH,
    a = KACTS[K.act];
  K.t += dt;
  if (sayT > 0 && (sayT -= dt) <= 0) caption('');
  P.grit = Math.min(100, P.grit + KP.gritBack * dt);
  for (const k in P.cd) if (P.cd[k] > 0) P.cd[k] -= dt * (1 / KP.cd - 1);
  levyTick();
  for (const m of MEN) manTick(m, dt);
  MEN = MEN.filter(m => !(m.ride && Math.abs(m.x - m.goal) < 12));
  if (K.odo && MEN.includes(K.odo)) odoTick(K.odo);
  if (K.stone) stoneTick(K.stone, dt);
  if (K.hold != null && P.x > K.hold - 8) {
    P.x = K.hold - 8;
    P.vx = Math.min(P.vx, 0);
  }
  /* the war goes on behind it */
  K.bg = (K.bg || 0) - dt;
  if (K.bg <= 0) {
    K.bg = rnd(1.2, 2.6);
    spawnBG(pick(['fireball', 'fireball', 'clash']));
  }
  if (!a) return;
  if (a.at) for (; K.said < a.at.length && K.t >= a.at[K.said][0]; K.said++) a.at[K.said][1]();
  if (a.tick(K.t)) {
    if (a.end) a.end();
    keshAct(K.act + 1);
  }
}
/* Odo goes through them like a cart through a hedge */
function odoTick(m) {
  m.anim = (m.anim || 0) + 0.016;
  for (const e of enemies)
    if (e.levy && !e.dead && Math.abs(e.x - m.x - 14) < 22 && Math.abs(e.y - m.y) < 30) {
      dmgEnemy(e, e.maxhp, true, 1, 300, true);
      e.vy = -260;
      shake(3);
    }
}
/* Brann's stone: out of the sky and into the wall in front of you */
function stoneTick(s, dt) {
  s.t += dt;
  if (s.t < 1.1 || s.hit) return;
  s.hit = 1;
  AU.boom(1);
  AU.slam();
  shake(14);
  soloSlow(0.35);
  for (let i = 0; i < 5; i++) Brush.quake(s.x - i * 16, s.y, 46, [-1, 1]);
  Brush.burst(s.x, s.y - 6, 60, 'fire', { n: 18, dur: 0.5 });
  dust(s.x, s.y, 30);
  for (let i = 0; i < 40; i++) part({ x: s.x + rnd(-20, 20), y: s.y - rnd(0, 20), vx: rnd(-160, 160), vy: rnd(-320, -60), g: 620, life: rnd(0.7, 1.6), col: pick(['#4a4248', '#5a5054', '#2c2226']), size: 2 });
  speak('Cassian', 'Well. There is your way in.', 2.4);
}
/* the hoard: each piece flies across and is on you when it lands */
function hoardOut() {
  KESH.flown = 0;
  ["Hangman's Grip", 'Sabatons of the Last Wall', "Ilse's Candle", "The Hound's Jaw"].forEach((n, i) => {
    const it = keshItem(n);
    flyItem(it, KESH.box.x, KESH.box.y - 14, 0.35 + i * 0.62, () => {
      KESH.flown++;
      P.equip[it.slot] = it;
      calcStats();
    });
  });
}
after('drawFX', 'world/kesh', function () {
  if (!inKesh() || !KESH.on) return;
  const s = KESH.stone;
  if (s && !s.hit && s.t > 0) {
    const k = s.t / 1.1,
      wx = s.x - (1 - k) * 420,
      wy = s.y - 210 * (1 - k * k) - Math.sin(k * Math.PI) * 60;
    for (let i = 1; i < 7; i++) Brush.puff(ctx, '#3a2a24', wx - i * 11 - camR.x, wy - i * 5 * (1 - k) - camR.y, 13 - i, 0.2 + i * 0.1);
    blit(rockFig, wx, wy + 14, 1, { rot: s.t * 7 });
    for (let i = 0; i < 3; i++) part({ x: wx + rnd(-10, 10), y: wy + rnd(-10, 10), vx: rnd(-90, -20), vy: rnd(-40, 10), g: 40, life: rnd(0.3, 0.7), em: true, col: pick(['#ffd27a', '#ff8a3a', '#ff4a2a']) });
    addLight(wx, wy, 130, 1, 1, 0.5, 0.2);
  }
  /* the fire across the wall */
  if (KESH.hold != null) {
    const x = KESH.hold;
    if (Math.abs(x - P.x) < 330) keshFire(x, x < KW.breach * T ? KW.up * T : KW.low * T);
  }
});
function rockFig(g) {
  const { mat, ball, line, begin, end } = Fig,
    m = mat('#5a4a44'),
    h = mat('#ff7a30', 'glow');
  begin(g);
  for (const [x, y, z, r] of [[0, 14, 0, 11], [-5, 18, 3, 7], [6, 11, 4, 7], [3, 20, -3, 7], [-6, 9, -2, 6]]) ball([x, y, z], r, m, { n: 7, m: 5 });
  for (const [a, b] of [[[-8, 16, 9], [0, 12, 12]], [[0, 12, 12], [7, 17, 9]], [[0, 12, 12], [2, 5, 9]]]) line(a, b, h, 4, { bias: 3, w: 2 });
  end(g);
}
/* a barricade, burning: it is what you are held by, so you can see why */
function keshFire(x, y) {
  const sx = x - camR.x,
    sy = y - camR.y,
    t = time;
  for (let i = 0; i < 7; i++) {
    const h = 20 + 13 * Math.sin(t * 7 + i * 2.1) + 7 * Brush.H(i, Math.floor(t * 12)),
      bx = sx + (i - 3) * 5.4;
    pxPoly(ctx, '#1a0e0c', [[bx - 5, sy], [bx - 3, sy - 7], [bx + 4, sy - 6], [bx + 6, sy]]);
    pxPoly(ectx, ['#c2401a', '#e8702a', '#ffb04a'][i % 3], [[bx - 4, sy - 3], [bx - 2 + Math.sin(t * 9 + i) * 2, sy - h], [bx + 4, sy - 3]]);
    pxPoly(ectx, '#ffd27a', [[bx - 2, sy - 3], [bx + Math.sin(t * 11 + i) * 1.4, sy - h * 0.55], [bx + 2, sy - 3]]);
  }
  addLight(x, y - 16, 110, 0.9, 1, 0.5, 0.2);
}

/* ---------- chests that are gifts ---------- */
around('openChest', 'world/kesh', o => function (c) {
  if (!c || !c.hoard) return o(c);
  if (c.open) return;
  c.open = true;
  c.t = 0;
  AU.chest();
  AU.boom(0.6);
  shake(7);
  Brush.burst(c.x, c.y - 14, 60, 'holy', { n: 20, dur: 0.5 });
  Brush.wave(c.x, c.y - 10, 90, 60, 'holy', 0.5, 3);
  jpArp(0, 9, 0.06, 0.35);
  for (let i = 0; i < 16; i++) dropGold(c.x + rnd(-8, 8), c.y - 14, ri(20, 60));
  hoardOut();
});
around('chestLabel', 'world/kesh', o => c => (c.name ? c.name : o(c)));
after('showCase', 'world/kesh', function () {
  if (caseState && caseState.win.gift) $('#caseName').textContent = KESH.chest.name;
});
after('land', 'world/kesh', function () {
  if (!caseState || !caseState.win.gift) return;
  $('#equipBtn').remove();
  $('#leaveBtn').remove();
  $('#takeBtn').innerHTML = 'Take it up <kbd>E</kbd>';
});
around('closeCase', 'world/kesh', o => take => o(caseState && caseState.win && caseState.win.gift ? 'equip' : take));

/* ---------- running it ---------- */
function openingCut() {
  const go = () => {
    lendPower();
    Object.assign(KESH, { on: true, act: 0, t: 0, said: 0, hold: null, odo: null, pit: 0, stone: null, flown: 0, wave: 0, warden: null, open: 0, bg: 0.8, k0: P.kills, did: {}, chest: null, box: null });
    MEN = [];
    CAS = null;
    L.redHour = 0;
    L.relic = null;
    for (let y = 0; y < KW.low; y++) L.g[y][KW.gate] = L.g[y][KW.gate + 1] = 1;
    mode = 'play';
    hud.hidden = false;
    P.x = L.spawn.x;
    P.y = L.spawn.y;
    P.face = 1;
    U.uFade.value = 0;
    fadeTarget = 1;
    if (!RM) {
      camZ = 1.7;
      camZT = 1;
    }
    AU.setTension(0.9);
    MUS.setMood(moodFor(L.def));
    spawnBG('fireball');
    AU.boom(0.4);
    keshAct(0);
  };
  /* you have been here before */
  if (!store.get('marrowdeep.kesh')) return go();
  mode = 'card';
  hud.hidden = true;
  showCard({
    title: 'The Walls of Kesh',
    jp: '序',
    body: 'You have fought this night before.',
    buttons: [
      { label: 'Fight it again', fn: () => { hideCard(); go(); } },
      { label: 'Start on the road home', ghost: 1, fn: () => { hideCard(); if (META) META.prologue = 1; lvlIdx = 0; goLevel(1); } },
    ],
  });
}
after('update', 'world/kesh', function (_, dt) {
  if (KESH.on && inKesh() && mode === 'play') keshTick(dt);
});
before('loadLevel', 'world/kesh', function () {
  KESH.on = false;
  MEN = [];
  CAS = null;
  if (sayT > 0) caption('');
  sayT = 0;
  if (lent()) takeBack();
});

/* ---------- the red hour: a rider, an order, and what your brother does about it ---------- */
function redHourCut() {
  if (!KESH.on && !lent()) return;
  L.redDone = true;
  L.noExit = true;
  if (META) META.prologue = 1;
  store.set('marrowdeep.kesh', 1);
  P.vx = 0;
  P.attack = null;
  for (const e of enemies) if (!e.dead) e.stun = 99;
  const fire = () => {
    for (let i = 0; i < 40; i++)
      part({ x: camR.x + rnd(W * 0.4, W), y: camR.y + rnd(H * 0.3, H * 0.8), vx: rnd(-20, 20), vy: rnd(-80, -20), g: -30, life: rnd(0.8, 1.6), em: true, col: pick(['#ffd27a', '#ff8a3a', '#ff4a2a']) });
  };
  playCut(
    [
      {
        dur: 1.7,
        cam: { x: P.x + 110, y: P.y - 56 },
        zoom: 1.06,
        fn: () => {
          AU.setTension(0.5);
          AU.boom(0.9);
          spawnBG('fireball');
          spawnBG('fireball');
        },
        tick: () => {
          fire();
          shake(1);
        },
      },
    ],
    () => {
      const road = () => {
          lvlIdx = 0;
          goLevel(1);
        },
        go = () => unmake(road);
      storyPlay('prologue', go, { from: 'game', to: 'black' }); /* goes straight on when it has been seen */
    }
  );
}
