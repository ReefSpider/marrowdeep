'use strict';
/* ===== the Quiet Fields: the first level after they take everything =====
   BT: "the first level after the prelude is hard and boring, lets make that more fun".
   Why it was: a footman took 22 blows of the falchion you start with and killed you in three, the map was a corridor made
   by dice, and you had no art to spend grit on. So the first visit is built by hand, start to end:
     the ditch      your sword comes to your hand as you run over it; three bounty men; then one art comes back (memory.js)
     the wheat      nine men searching a dry field, and an oil lamp on a post
     the hill       a hay cart at the top, and everyone who wants the reward coming up the other side
     the mill       the merchant, crows on the ledges, a chest at the top for whoever climbs
     the reeve      his camp, his kegs of powder, and him
     the Hunt       a horn behind you, and a second field to light under them
     the barn       the doors shut. The Master of the Hunt
   Foes die in two or three blows here (BAND), hit for about a tenth of your life, and always come in groups.
   Later visits get this map again one time in three, and a new one from the generator otherwise. In co-op the host's
   choice travels as LVVAR.v, so everyone builds the same ground. */
const QF = { w: 288, h: 36, barn: 260, floor: 30, mill: 156, camp: 185, hunt: 222 };
/* where the ground is, from tile x on */
const QF_LAND = [
  [0, 30], [14, 29], [17, 28], [24, 29], [27, 30], [43, 29], [46, 28], [89, 27], [91, 26], [93, 25], [95, 24], [97, 23], [99, 22], [101, 21],
  [117, 22], [119, 23], [121, 24], [123, 25], [125, 26], [127, 27], [129, 28], [131, 29], [133, 30], [182, 29], [185, 28], [212, 29], [215, 30],
];
const qfGround = x => {
  let y = QF_LAND[0][1];
  for (const [x0, r] of QF_LAND) if (x >= x0) y = r;
  return y;
};
const inFields = () => !!(L && L.fieldsMap);
let FQ = null; /* how far along the road we are; null anywhere else */

/* ---------- which map ---------- */
/* v is 0 until this character has been through the barn once: rooms.js rolls it, and this settles it */
const fieldsNew = () => ngp === 0 && !(typeof META !== 'undefined' && META && META.fields);
around('varFor', 'world/quiet-fields', o => function (idx) {
  const fresh = LVVAR.idx !== idx || LVVAR.ngp !== ngp;
  o(idx);
  if (fresh && LEVELS[idx] && LEVELS[idx].id === 'meadow' && !(COOP && !NET.host) && fieldsNew()) LVVAR.v = 0;
  return LVVAR.v;
});
const fieldsHere = def => def.id === 'meadow' && LVVAR.v % 3 === 0;
around('genRooms', 'world/quiet-fields', o => (def, safe) => (fieldsHere(def) ? fieldsGround(def) : o(def, safe)));
function fieldsGround(def) {
  const { w, h } = QF,
    g = newGrid(w, h, 0);
  for (let x = 0; x < w; x++) for (let y = qfGround(x); y < h; y++) g[y][x] = 1;
  for (let y = 0; y < h; y++) g[y][0] = g[y][w - 1] = 1;
  const plank = (x, y, n) => {
    for (let i = 0; i < n; i++) g[y][x + i] = 2;
  };
  /* up the mill, the reeve's lookout, the barn's loft */
  const m = QF.mill;
  for (const [x, y, n] of [[m - 11, 27, 4], [m - 6, 24, 4], [m - 12, 21, 5], [m - 6, 18, 4], [m - 1, 15, 8], [QF.camp + 5, 23, 6], [QF.barn + 4, 26, 5], [QF.barn + 17, 26, 5], [QF.barn + 9, 22, 8]]) plank(x, y, n);
  const R0 = (x, k) => ({ x, y: qfGround(x) - 3, k });
  return {
    w, h, g, spawns: fieldsFolk(), def, surface: true, authored: 1, fieldsMap: 1,
    chests: [{ x: 87.5, y: 28, tier: 1 }, { x: m + 4.5, y: 15, tier: 1 }],
    torches: [R0(30), R0(48), R0(m - 13), R0(181), R0(201), R0(QF.barn - 4)],
    fields: [[53, 84, 28], [QF.hunt, 252, 30]],
    toys: [
      { k: 'lamp', x: 50.5 * T, y: 28 * T },
      { k: 'cart', x: 113 * T, y: 21 * T, gold: 5 },
      { k: 'keg', x: 193 * T, y: 28 * T },
      { k: 'keg', x: 196 * T, y: 28 * T },
      { k: 'keg', x: 204.5 * T, y: 28 * T },
      { k: 'lamp', x: 237 * T, y: 30 * T },
    ],
    fg: [], plats: [], pends: [], jets: [], winds: [], nests: [], arenas: [], stones: [], decor: [],
    spawn: { x: 5 * T, y: 30 * T }, exit: { x: QF.barn + 20, y: 30 }, stallAt: { x: (m - 14.5) * T, y: 30 * T },
    rooms: [{ x: QF.barn / RW, y: 1, i: 0, kind: 'normal', entry: 'L', exit: 'X' }], env: def.env,
  };
}
/* the merchant keeps his stall at the mill's foot, with money in your pocket and a fight ahead */
around('placeMerchant', 'world/quiet-fields', o => function () {
  o();
  if (L && L.stallAt) L.stalls = L.stalls.filter(m => m.gate).concat([{ ...L.stallAt, gate: 0, a: 1 }]);
});

/* ---------- who is on the road ---------- */
/* hp in blows of the falchion you start with (5 a blow): every one of them is meant to go down quickly and hit softly */
const BAND = {
  ghoul: { hp: 13, dmg: 6, xp: 7, spd: 74, name: 'Bounty Man' },
  pikeman: { hp: 22, dmg: 8, xp: 13, spd: 46, name: "Reeve's Pike" },
  footman: { hp: 30, dmg: 7, xp: 16, spd: 46, name: "Reeve's Man" },
  archer: { hp: 9, dmg: 6, xp: 9, spd: 34, name: 'Poacher' },
  hound: { hp: 8, dmg: 5, xp: 5, spd: 128, name: 'Bounty Hound' },
  crow: { hp: 4, dmg: 4, xp: 3, spd: 92, name: 'Crow' },
  rider: { hp: 44, dmg: 9, xp: 24, spd: 66, name: 'Bounty Rider' },
  brute: { hp: 95, dmg: 11, xp: 60, spd: 40, name: 'Harl the Reeve' },
  master: { hp: 150, dmg: 11, xp: 90, spd: 78, name: 'The Master of the Hunt' },
};
/* later visits: they keep up with you (balance/campaign.js), so the road is never a formality */
const bandM = () => (ngp ? curMlvl() : Math.max(2, (P ? P.lvl : 1) - 1)),
  bandNew = () => !ngp && (!P || P.lvl < 5),
  bandK = () => (bandNew() ? 1 : (aimHero('dps', bandM()) / 34) * aimTier('life')),
  bandD = () => (bandNew() ? 1 : (aimHero('life', bandM()) / aimThrough(bandM()) / 76) * aimTier('hit'));
/* a spec for mkEnemy; `man` is what the hook below makes of it */
const man = (t, x, y, band, o = {}) => ({ t, x, y, pack: 1, man: { band, ...o } });
after('mkEnemy', 'world/quiet-fields', function (e, s) {
  const o = s.man;
  if (!o) return;
  const b = BAND[o.as || e.type],
    k = bandK();
  Object.assign(e, { dmg: b.dmg * bandD(), xp: b.xp, spd: b.spd * rnd(0.92, 1.1), name: o.name || b.name, garb: o.as || e.type === 'crow' ? '' : 'road', champ: 0, rare: 0, mods: null, band: o.band, calm: o.awake ? 0 : 1, face: o.face || -1, home: e.x, see: o.see || 118, intro: false }, o.set);
  if (e.type === 'brute') e.garb = 'road';
  e.hp = e.maxhp = e.hp0 = Math.round(b.hp * k);
});
const bandMan = (t, x, y, band, o) => mkEnemy(man(t, x, y, band, o));
function fieldsFolk() {
  const l = [],
    put = (t, xs, band, o = {}) => {
      for (const x of xs) l.push(man(t, x, o.y || qfGround(Math.floor(x)), band, o));
    };
  /* the ditch */
  put('ghoul', [25.5, 27, 29], 1, { see: 150 });
  /* the ones who heard it */
  put('ghoul', [38, 39.2, 40.4, 41.6, 42.8], 2, { see: 104 });
  /* the wheat */
  put('ghoul', [58, 62, 65, 69, 74, 78, 80], 3, { see: 62, face: 1 });
  put('pikeman', [67, 76], 3, { see: 62, face: 1 });
  /* the hill */
  put('archer', [105.5, 108.5], 4, { see: 150 });
  put('ghoul', [118.5, 120.5, 122, 124, 126, 127.5, 129.5, 131.5], 5, { see: 150 });
  put('pikeman', [125, 130], 5, { see: 150 });
  put('hound', [134, 135.5, 137, 138.5], 5, { see: 170 });
  /* the mill */
  const m = QF.mill;
  for (const [x, y] of [[m - 10, 27], [m - 5, 24], [m - 11, 21], [m - 9, 21], [m - 5, 18], [m, 15], [m + 3, 15]]) l.push(man('crow', x, y, 10, { set: { state: 'perch', fly: false } }));
  put('ghoul', [168, 170, 172], 6, { see: 130 });
  put('hound', [174, 176], 6, { see: 150 });
  /* the camp, and the man who printed the notices */
  put('ghoul', [188, 190, 192, 194.5, 197, 199], 7, { see: 96, face: 1 });
  put('pikeman', [191, 203], 7, { see: 96 });
  put('footman', [205.5], 7, { see: 96 });
  put('archer', [QF.camp + 7], 7, { see: 170, y: 23 });
  put('brute', [208], 7, { see: 120, set: { chief: 'reeve' } });
  return l;
}
/* in a crowd each extra man is a copy of the one beside him, not a full-strength stranger */
around('mkEnemyAt', 'world/quiet-fields', o => function (t, x, y, extra) {
  const near = inFields() && !(extra && extra.pack) && enemies.find(q => q.hp0 && q.type === t && !q.chief && Math.abs(q.x - x) < 24);
  if (!near) return o(t, x, y, extra);
  const e = o(t, x, y, { man: { band: near.band, awake: !near.calm, see: near.see, face: near.face } });
  e.x = x;
  e.y = y;
  return e;
});
after('loadLevel', 'world/quiet-fields', function () {
  FQ = null;
  if (!inFields()) return;
  SD = null; /* the ridge sends nothing else while you are on this map: it has its own order of things */
  FQ = { t: 0, done: {}, said: {}, woke: {} };
  /* the first chest on the road always holds a weapon better than the one you pulled from a ditch */
  if (chests[0] && !(COOP && !NET.host)) chests[0].gift = pickGear('weapon', [0, 0, 1, 0, 0, 0], 1);
});
/* ---------- they are looking for you, and have not seen you yet ---------- */
/* everyone within reach of the first one who notices, notices */
function wakeBand(b, by) {
  if (!FQ || FQ.woke[b]) return;
  FQ.woke[b] = 1;
  let n = 0;
  for (const e of enemies) {
    if (e.dead || e.band !== b || !e.calm) continue;
    e.calm = 0;
    if (e.type === 'crow') continue;
    e.state = 'chase';
    e.atkCd = 0.25 + n * 0.22;
    n++;
  }
  if (by && by.type !== 'crow' && by.type !== 'hound') {
    AU.roar();
    bandCry(b, by);
  }
}
const CRIES = { 1: ['Bounty Man', "That's him. That's the face on the paper."], 3: ['Bounty Man', 'In the wheat! He is in the wheat!'], 5: ['Bounty Man', 'Up the hill! Ten thousand crowns!'], 7: ['Harl the Reeve', 'I drew that face myself. Bring me the head it goes on.'] };
function bandCry(b, e) {
  const c = CRIES[b];
  if (!c || !FQ || FQ.said[b]) return;
  FQ.said[b] = 1;
  fieldSay(c[0], c[1]);
}
function fieldSay(who, line) {
  caption(line, who);
  const n = (FQ.cap = (FQ.cap || 0) + 1);
  setTimeout(() => FQ && FQ.cap === n && caption(''), 1900 + line.length * 38);
}
const heroesHere = () => [P, ...(COOP ? Object.values(NET.heroes).filter(heroLive).map(h => h.p) : [])].filter(p => p && !p.dead);
around('updEnemy', 'world/quiet-fields', o => function (e, dt) {
  if (!e.calm || !inFields() || e.dead) return o(e, dt);
  const hurt = e.hp < e.maxhp || e.stun > 0 || (e.sts && (e.sts.burn || e.sts.frozen));
  if (hurt) {
    wakeBand(e.band, e);
    return o(e, dt);
  }
  for (const p of heroesHere()) {
    const dx = Math.abs(p.x - e.x),
      see = e.see * (p === P && inGrass(P.x, P.y) && Math.abs(P.vx) < 20 ? 0.6 : 1);
    if (dx < see && Math.abs(p.y - e.y) < 90) {
      wakeBand(e.band, e);
      return o(e, dt);
    }
  }
  if (e.type === 'crow') return o(e, dt);
  /* a few steps this way, a few steps that way, a look about */
  e.walk = (e.walk || 0) + dt * Math.abs(e.vx) * 0.1;
  e.anim += dt;
  e.lookT = (e.lookT == null ? e.seed % 2 : e.lookT) - dt;
  if (e.lookT <= 0) {
    e.lookT = rnd(1, 2.6);
    e.go = R() < 0.55 ? (e.x > e.home ? -1 : 1) : 0;
    if (e.go) e.face = e.go;
    else if (R() < 0.4) e.face *= -1;
  }
  e.state = 'idle';
  e.vx = approach(e.vx, (e.go || 0) * 16, 160 * dt);
  e.vy = Math.min(560, e.vy + 900 * dt);
  moveBody(e, dt);
});

/* ---------- what happens on the road ---------- */
/* once(name, test, run): the first time the test holds */
function qOnce(k, test, run) {
  if (FQ.done[k] || !test) return;
  FQ.done[k] = 1;
  run();
}
const bandLeft = b => enemies.reduce((n, e) => n + (e.band === b && !e.dead ? 1 : 0), 0);
after('update', 'world/quiet-fields', function (_, dt) {
  if (!FQ || !inFields() || !P) return;
  FQ.t += dt;
  const x = P.x / T,
    lead = Math.max(...heroesHere().map(p => p.x / T), 0),
    first = fieldsFirst();
  /* the sword comes to your hand */
  if (L.relic && !L.relic.taken && Math.abs(P.x - L.relic.x - 8) < 13 && Math.abs(P.y - L.relic.y) < 20) takeRelic();
  if (bandLeft(1)) FQ.met = 1;
  qOnce('art', FQ.met && (!bandLeft(1) || x > 45) && !enemies.some(e => !e.dead && !e.calm && Math.abs(e.x - P.x) < 150), () => offerMemory('fields', 0.7));
  if (first) {
    qOnce('sword', FQ.t > 1.2, () => Coach.say({ id: 'qf-sword', k: ['D'], m: 'Stick', t: 'A dead man, and his sword. Run over it', done: () => !!P.equip.weapon, need: () => !P.equip.weapon }));
    qOnce('lamp', x > 45.5, () => Coach.say({ id: 'qf-lamp', k: ['Left-click'], m: '斬 Strike', t: 'Dry wheat, and an oil lamp. Knock it over', done: () => L.grass[0] && !!L.grass[0].fire, need: () => P.x / T < 80 && !(L.toys[0].st && !L.grass[0].fire && L.toys[0].t > 1), min: 0.6 }));
    qOnce('chest', x > 83, () => Coach.say({ id: 'qf-chest', k: ['E'], m: 'Open', t: 'Open the chest', done: () => chests[0] && chests[0].open, need: () => P.x / T < 100 }));
    qOnce('cart', x > 106, () => Coach.say({ id: 'qf-cart', k: ['Left-click'], m: '斬 Strike', t: 'Send the cart down to meet them', done: () => !!L.toys[1].st, need: () => P.x / T < 121 }));
    qOnce('mill', x > 141, () => Coach.say({ id: 'qf-mill', k: ['Space'], m: '跳 Jump', t: 'Something is at the top of the mill. The merchant is at the foot of it', max: 6 }));
    qOnce('keg', x > 183, () => Coach.say({ id: 'qf-keg', k: ['Left-click'], m: '斬 Strike', t: 'Powder kegs. Strike one and stand back', done: () => L.toys.some(t => t.k === 'keg' && t.st), need: () => P.x / T < 212, max: 14 }));
  }
  qOnce('hunt', lead > QF.hunt + 6, theHunt);
});
/* the lines above are for someone's first time here */
const fieldsFirst = () => !COOP && LVVAR.v === 0;

/* a horn, and riders from behind you. There is a lamp in the wheat ahead */
function theHunt() {
  spHorn(1);
  shake(3);
  FQ.hunt = 1;
  fieldSay('The Master of the Hunt', 'There. In the wheat. Ride him down.');
  if (fieldsFirst()) Coach.say({ id: 'qf-hunt', k: ['Shift'], m: 'Roll', t: 'Riders behind you. Roll through a charge, or light the field under them', max: 6 });
  teleRect((QF.hunt - 9) * T, 30 * T - 28, W, 28, 1.7);
  if (COOP && !NET.host) return;
  const lv = L;
  setTimeout(() => {
    if (L !== lv || mode === 'title') return;
    const at = (t, x, set) => {
      const e = bandMan(t, x, 30, 8, { awake: 1, face: 1, set });
      e.intro = false;
      enemies.push(e);
      return e;
    };
    for (let i = 0; i < 3; i++) at('rider', QF.hunt - 8 - i * 4.4, { state: 'wind', st: 0.3 + i * 0.2, mounted: 1, atkCd: 0 });
    for (let i = 0; i < 4; i++) at('hound', QF.hunt - 5 - i * 1.5, { state: 'chase', vx: 120 });
    AU.roar();
  }, 1600);
}
/* ---------- the barn ---------- */
const BARN = [
  { t: [['ghoul', 5, 14], ['ghoul', 21, 14], ['ghoul', 6.5, 14], ['ghoul', 19.5, 14], ['pikeman', 23, 14]], say: ['The Master of the Hunt', 'Shut the doors. Burn it if he comes out.'] },
  { t: [['archer', 6, 10], ['archer', 20, 10], ['hound', 3, 14], ['hound', 4.5, 14], ['hound', 22, 14], ['hound', 23.5, 14], ['footman', 21, 14]] },
  { t: [['ghoul', 4, 14], ['ghoul', 22, 14]], chief: 1, say: ['The Master of the Hunt', 'I have hunted kings before. They run the same as deer.'] },
];
around('spawnWave', 'world/quiet-fields', o => function (a) {
  if (!inFields() || !a.final) return o(a);
  const w = BARN[a.wave++];
  a.list = [];
  a.next = 1;
  AU.roar();
  shake(4);
  if (w.say) fieldSay(...w.say);
  const add = e => {
    e.stun = 0.35;
    e.intro = false;
    a.list.push(e);
    enemies.push(e);
    ash(e.x, e.y - 8, 14);
    dust(e.x, e.y, 6);
  };
  for (const [t, x, y] of w.t) add(bandMan(t, QF.barn + x, 16 + y, 9, { awake: 1, face: x < 13 ? 1 : -1, set: { state: 'chase', atkCd: 0.6 + R() } }));
  if (w.chief) {
    add(bandMan('rider', QF.barn + 13, 30, 9, { awake: 1, as: 'master', set: { chief: 'hunt', mounted: 1, state: 'chase', atkCd: 1.2 } }));
    showBossName('The Master of the Hunt', '狩', 'He has your brother\'s money and your face on a paper.');
  }
});
/* what the two of them were carrying: always worth stopping for */
after('killEnemy', 'world/quiet-fields', function (_, e) {
  if (!inFields() || !e.chief || e._paid || (COOP && !NET.host)) return;
  e._paid = 1;
  soloSlow(0.45);
  const hunt = e.chief === 'hunt';
  dropItem(hunt ? pickGear('weapon', [0, 0, 74, 24, 2, 0], 2) : pickGear(pick(['armor', 'helm', 'gloves', 'boots']), [0, 0, 60, 40, 0, 0], 2), e.x, e.y - 14);
  for (let i = 0; i < 7; i++) dropGold(e.x + rnd(-14, 14), e.y - 12, Math.round(rnd(5, 10) * (1 + ngp)));
  if (hunt && typeof META !== 'undefined' && META) META.fields = 1;
});
/* something for this slot, at least this rare. A weapon is the best of three, so nobody's first sword is a bad one */
function pickGear(slot, odds, up) {
  const got = [];
  for (let i = 0; i < 90 && got.length < (slot === 'weapon' ? 3 : 1); i++) {
    const it = genItem(ilvlNow() + up, odds, 0, slot);
    if (it.slot === slot && it.rarity >= 2 && !(slot === 'weapon' && (it.base.h === 0 || !(it.base.max > 0) || !canWear(it)))) got.push(it);
  }
  if (!got.length) return genItem(ilvlNow() + up, odds, 0);
  return slot === 'weapon' ? got.sort((a, b) => sheetWith('weapon', b).total - sheetWith('weapon', a).total)[0] : got[0];
}
