'use strict';
/* ===== what everything weighs: how long things take to kill, and how many blows you can take =====
   Until v56 a foe's life was its number in the table times seven layers of multipliers from seven rounds of fixes, and
   nobody could say what came out. What came out, measured in v56 with ordinary gear: a footman of Act I took 26 blows, a
   guard of Act II 50, a knight of the Hand 110. That was the boredom.
   Now it is written down the other way round. AIM says what we want:
     hero    what a hero has at each monster level: damage a second (sheet), life, defense. Forty heroes were dressed by
             the chests they would really open (tools/balance/lootsim.js); measure again if items or chests change
     kinds   seconds of steady swinging to put one down, and blows from it that put you down
     boss    the same for each boss. Most of a fight is spent waiting for him to open, so a fight lasts about as long again
     tiers   how much longer and harder each difficulty above Pilgrim makes that
   and the life and the blow of every foe follow from it. Ranks (champion, rare, guard, pack) multiply on top, in mkEnemy.
   tools/balance/camp.js lets a bot play the campaign and prints what really happens. */
const AIM = {
  hero: {
    m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100],
    dps: [22, 34, 66, 94, 128, 172, 236, 300, 376, 430, 468, 530, 670, 790, 850, 960, 1040, 1160, 1230, 1290, 1360, 1500, 2000, 2760, 3560, 4250, 5280, 6400, 8650, 12100, 14600, 18400, 23000],
    life: [70, 76, 112, 140, 170, 198, 226, 242, 264, 295, 318, 325, 360, 380, 405, 432, 464, 488, 518, 540, 550, 575, 670, 852, 1030, 1130, 1234, 1310, 1690, 1910, 2270, 2750, 3090],
    def: [0, 0, 14, 38, 43, 52, 68, 76, 96, 121, 130, 142, 166, 196, 210, 228, 242, 255, 275, 292, 308, 320, 370, 406, 440, 462, 507, 618, 684, 860, 975, 1091, 1250],
  },
  /* seconds to kill, blows to die */
  kinds: { fodder: [0.14, 14], light: [0.55, 6.8], soldier: [1.05, 5.4], heavy: [2.1, 4.2], elite: [3.4, 3.4] },
  is: {
    fodder: 'crow rat swarm leech crawler',
    light: 'hound archer wraith witch spitter nun vulture harpy saltwraith lantern servant puppet imp zealot hermit bonecaller lurker bellman engineer villager',
    soldier: 'ghoul husk hanged penitent drowner fenhag buried pikeman plague gargoyle noble hellhound',
    heavy: 'footman guard taker rider',
    elite: 'brute knight warden handknight fiend',
  },
  /* the odd ones: bombs die fast and hit hard, thieves barely hurt, a post does nothing */
  one: { beggar: [0.4, 3.6], bloat: [0.7, 3.4], cutpurse: [0.6, 13], ratking: [2.4, 4.6], mimic: [2.8, 3.6], debtor: [1.6, 0], scarecrow: [1.2, 0], anchor: [1.2, 0], relicx: [1.2, 0] },
  /* what the hero puts out is not what lands: a fight runs about 1.7 times these seconds */
  boss: {
    odo: [40, 6], sisters: [42, 6.4], preacher: [46, 5.6], merrow: [48, 5.4], piet: [52, 5],
    brann: [56, 5], tithe: [50, 5.4], choir: [50, 5.3], rook: [58, 4.7], gideon: [58, 4.5],
    mother: [60, 4.4], saint: [54, 4.9], count: [43, 4.7], /* the crowned man is killed twice */
  },
  tier: {
    life: [1, 1.2, 1.4, 1.6, 1.85, 2.2, 2.6, 3.1, 3.6, 4.2, 5],
    hit: [1, 1.06, 1.12, 1.18, 1.25, 1.33, 1.42, 1.52, 1.64, 1.78, 1.95],
    bossLife: [1, 1.08, 1.16, 1.24, 1.32, 1.42, 1.52, 1.62, 1.74, 1.86, 2],
    bossHit: [1, 1.05, 1.1, 1.16, 1.22, 1.3, 1.38, 1.46, 1.55, 1.65, 1.75],
  },
  /* experience, as it was: Pilgrim's foes are worth more because there are fewer of them */
  xp: () => (ngp === 0 ? 2.6 : 1.3),
};
for (const k in AIM.is) for (const t of AIM.is[k].split(' ')) AIM.one[t] = AIM.one[t] || AIM.kinds[k];
const curMlvl = () => (typeof mlvl === 'function' ? mlvl() : 1);
/* the hero's numbers between two measured levels */
function aimHero(what, m) {
  const x = AIM.hero.m,
    y = AIM.hero[what];
  if (m <= x[0]) return y[0];
  for (let i = 1; i < x.length; i++) if (m <= x[i]) return lerp(y[i - 1], y[i], (m - x[i - 1]) / (x[i] - x[i - 1]));
  return y[y.length - 1];
}
const aimTier = (what, t) => AIM.tier[what][clamp(t == null ? tierNow() : t, 0, 10)];
/* the share of a blow that gets through ordinary clothes */
const aimThrough = m => {
  const s = P && P.stats,
    cap = s && s.defCap;
  if (s) s.defCap = 0;
  const v = defMul(aimHero('def', m));
  if (s) s.defCap = cap;
  return v;
};
/* One lucky chest can triple a hero's damage for a whole act, and then no boss gets to do anything; an unlucky one can halve
   it. So a boss answers half of what you have above an ordinary hero, and everyone else a quarter: better arms always make a
   fight shorter, never pointless. */
let ansAt = -9,
  ansV = null;
function aimAnswer(what, k) {
  if (!P || !P.equip || !P.stats || P.lent || typeof effLife !== 'function') return 1;
  if (!ansV || Math.abs(time - ansAt) > 0.5 || ansV.m !== curMlvl()) {
    const m = curMlvl();
    ansAt = time;
    ansV = { m, dps: sheetDps().total / aimHero('dps', m), life: (effLife(P.stats) * aimThrough(m)) / aimHero('life', m) };
  }
  const r = clamp(ansV[what], 0.5, what === 'dps' ? 4 : 2.5);
  return 1 + (COOP ? 0.5 : 1) * (r < 1 ? Math.max(k, 0.8) : k) * (r - 1); /* whoever is behind is let off more than whoever is ahead is held back */
}
/* the world's own blows: a share of an ordinary hero's life once his clothes have done their work, and so many seconds of
   his damage for foes. They used to be flat numbers, and a crusher that took an eighth of you in Act I tickled in Act III */
const aimHurt = share => Math.round(((aimHero('life', curMlvl()) * share) / aimThrough(curMlvl())) * aimTier('hit'));
const aimBlow = secs => Math.max(1, Math.round(aimHero('dps', curMlvl()) * secs * aimTier('life')));
function aimLife(t) {
  const a = AIM.one[t] || AIM.kinds.soldier,
    m = curMlvl();
  return Math.max(2, aimHero('dps', m) * a[0] * aimTier('life') * aimAnswer('dps', 0.25));
}
function aimHit(t) {
  const a = AIM.one[t] || AIM.kinds.soldier,
    m = curMlvl();
  /* by the end the arts kill quickly and every finished foe gives life back, so what does land lands harder */
  return a[1] ? (aimHero('life', m) / (a[1] * aimThrough(m))) * aimTier('hit') * aimAnswer('life', 0.25) * (1 + 0.025 * clamp(m - 9, 0, 12)) : 0;
}
function aimBossLife(k) {
  const a = AIM.boss[k] || [90, 5];
  return Math.round(aimHero('dps', curMlvl()) * a[0] * aimTier('bossLife') * aimAnswer('dps', 0.5));
}
function aimBossHit(k) {
  const a = AIM.boss[k] || [90, 5],
    m = curMlvl();
  return (aimHero('life', m) / (a[1] * aimThrough(m))) * aimTier('bossHit') * aimAnswer('life', 0.5);
}
