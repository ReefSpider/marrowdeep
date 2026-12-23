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
   tools/balance/play.js lets a bot play the campaign and prints what really happens. */
const AIM = {
  hero: {
    m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100],
    dps: [22, 34, 66, 98, 136, 182, 236, 290, 348, 408, 468, 530, 610, 710, 815, 920, 1020, 1090, 1150, 1200, 1300, 1560, 2050, 2600, 3200, 4100, 5000, 6200, 9000, 12000, 14200, 17000, 21000],
    life: [70, 78, 107, 133, 162, 200, 228, 250, 275, 302, 322, 338, 356, 378, 392, 410, 445, 470, 505, 545, 560, 580, 655, 820, 1000, 1140, 1280, 1420, 1690, 2050, 2420, 2650, 3080],
    def: [0, 3, 14, 34, 52, 68, 83, 97, 114, 135, 146, 158, 178, 198, 212, 222, 232, 240, 256, 290, 310, 340, 400, 470, 500, 530, 590, 660, 725, 840, 884, 910, 980],
  },
  /* seconds to kill, blows to die */
  kinds: { fodder: [0.14, 16], light: [0.5, 8], soldier: [0.95, 6.4], heavy: [1.9, 4.9], elite: [3.1, 3.9] },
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
    odo: [40, 6], sisters: [46, 5.8], preacher: [46, 5.6], merrow: [48, 5.4], piet: [50, 5.2],
    brann: [56, 5], tithe: [62, 4.9], choir: [58, 4.8], rook: [62, 4.6], gideon: [64, 4.5],
    mother: [62, 4.4], saint: [66, 4.3], count: [50, 4.2], /* the crowned man is killed twice */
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
function aimLife(t) {
  const a = AIM.one[t] || AIM.kinds.soldier,
    m = curMlvl();
  return Math.max(2, aimHero('dps', m) * a[0] * aimTier('life'));
}
function aimHit(t) {
  const a = AIM.one[t] || AIM.kinds.soldier,
    m = curMlvl();
  /* by the end the arts kill quickly and every finished foe gives life back, so what does land lands harder */
  return a[1] ? (aimHero('life', m) / (a[1] * aimThrough(m))) * aimTier('hit') * (1 + 0.025 * clamp(m - 9, 0, 12)) : 0;
}
function aimBossLife(k) {
  const a = AIM.boss[k] || [90, 5];
  return Math.round(aimHero('dps', curMlvl()) * a[0] * aimTier('bossLife'));
}
function aimBossHit(k) {
  const a = AIM.boss[k] || [90, 5],
    m = curMlvl();
  return (aimHero('life', m) / (a[1] * aimThrough(m))) * aimTier('bossHit');
}
