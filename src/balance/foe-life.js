'use strict';
/* ===== how bosses pace themselves, and how many come at once =====
   Life and blows are in balance/campaign.js. Bosses wait less between attacks and are worth double experience; the first
   descent fights fewer at a time, and the hordes start on Ashen. */
for (const k in BOSSES) BOSSES[k].xp *= 2;
after('spawnBoss', 'balance/foe-life', function (e) {
  e.stagMax = e.maxhp * 0.1; /* a tenth of his life in a short while breaks his stance */
});
after('endPat', 'balance/foe-life', function (_, e, cd) {
  e.cd *= 0.85;
});
/* the first descent fights fewer at a time (arena waves; the last chamber's are in waves.js) */
const thinWaves = () => ngp === 0;
