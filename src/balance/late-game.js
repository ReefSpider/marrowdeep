'use strict';
/* ===== levels past 40 (BT, 9 Nov: "much much harder to level … after 50") =====
   Past 40 each level costs 6% more than the last on top of the old curve, and past 50 another 10% a level (capped at ×20):
   ×1.8 at 50, ×2.9 at 55, ×4.6 at 60, ×12 at 70, ×20 from 72. How foes and bosses grow is in balance/campaign.js.
   ?hard=0 in the address turns this off, for comparing. */
const HARD = {
  on: !/[?&]hard=0\b/.test(location.search),
  xp: { from: 40, a: 1.06, knee: 50, b: 1.1, cap: 20 },
};
function hardXp(l) {
  if (!HARD.on) return 1;
  const x = HARD.xp;
  if (l <= x.from) return 1;
  return Math.min(x.cap, Math.pow(x.a, Math.min(l, x.knee) - x.from) * Math.pow(x.b, Math.max(0, l - x.knee)));
}

around(
  'xpNext',
  'balance/late-game',
  o =>
    function (l) {
      return Math.round(o(l) * hardXp(l));
    }
);

/* the playtest report notes the step-up each visit ran at */
(function () {
  if (typeof ptClose !== 'function') return;
  before('ptClose', 'balance/late-game', function (how) {
    const v = typeof PT !== 'undefined' && PT.v;
    if (v && typeof mlvl === 'function') {
      const m = mlvl();
      v.hard = { xp: P ? +hardXp(P.lvl).toFixed(2) : 1 };
    }
  });
})();
