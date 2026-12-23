'use strict';
/* ===== your level against theirs =====
   What foes and bosses weigh is in balance/campaign.js. Here: fighting far above your level hurts, and gear you are not
   ready for gives nothing until you are (items.js, reqLvl: item level − 6). */

/* ---------- the level gap ---------- */
/* v18: the penalty starts 4 levels above you (was 2) and bites more gently: −2.5% dealt, +4% taken per level */
function levelGap() {
  if (!P) return 0;
  return Math.max(0, curMlvl() - P.lvl - 4);
}
const gapDealt = () => Math.max(0.25, 1 - 0.025 * levelGap()),
  gapTaken = () => Math.min(3, 1 + 0.04 * levelGap());
around(
  'dmgEnemy',
  'balance/pit',
  o =>
    function (e, d, ...rest) {
      if (P && !P._remote && L && L.def.kind !== 'cabin') d *= gapDealt();
      return o(e, d, ...rest);
    }
);
around(
  'hurtPlayer',
  'balance/pit',
  o =>
    function (d, src) {
      if (P && L && L.def.kind !== 'cabin') d *= gapTaken();
      return o(d, src);
    }
);

/* ---------- level requirements ---------- */
const canWear = it => !it || !P || P.lvl >= reqLvl(it) || it === asIf;
/* a thing looked at as though you could wear it already: tooltips show what it will be, not that it is nothing now */
let asIf = null;
/* items you're too low for stay on you but give nothing */
around(
  'calcStats',
  'balance/pit',
  o =>
    function () {
      if (!P || !P.equip) return o();
      const off = {};
      for (const k in P.equip) {
        const it = P.equip[k];
        if (it && !canWear(it)) {
          off[k] = it;
          P.equip[k] = null;
        }
      }
      try {
        return o();
      } finally {
        for (const k in off) P.equip[k] = off[k];
        P.inactive = Object.keys(off);
      }
    }
);
around(
  'equipFromBag',
  'balance/pit',
  o =>
    function (i, wantOff) {
      const it = P.bag[i];
      if (it && !canWear(it) && !(typeof COOP !== 'undefined' && COOP && NET.giveTo != null)) {
        invMsg(`Requires level ${reqLvl(it)}. You are level ${P.lvl}.`);
        AU.tone('square', 200, 150, 0.12, 0.08, 0.2);
        return;
      }
      return o(i, wantOff);
    }
);
around(
  'equipItem',
  'balance/pit',
  o =>
    function (it) {
      if (!canWear(it)) {
        toast(`Requires level ${reqLvl(it)}. You are level ${P.lvl}.`);
        return false;
      }
      return o(it);
    }
);
/* show it: the HUD names the gap, and worn items you're too low for are marked in the satchel */
filter('renderInv', 'balance/pit', function (_) {
  if (!P || !P.inactive || !P.inactive.length) return;
  const eq = $('#equip');
  if (!eq) return;
  for (const k of P.inactive) {
    const el = eq.querySelector(`[data-slot="${k}"]`) || null;
    if (el) el.style.outline = '2px solid #ff5a4a';
  }
  invMsg(
    `Too low a level to use: ${P.inactive
      .map(k => P.equip[k] && P.equip[k].name)
      .filter(Boolean)
      .join(', ')}. They give nothing until you catch up.`
  );
});
around(
  'gainXP',
  'balance/pit',
  o =>
    function (n) {
      const was = P && P.lvl;
      const r = o(n);
      if (P && P.lvl !== was && P.inactive && P.inactive.length) {
        calcStats();
        if (!P.inactive.length) toast('You can use all your gear again.');
      }
      return r;
    }
);
after('loadLevel', 'balance/pit', function (r, idx, opt) {
  const g = levelGap();
  if (g > 0 && L && L.def.kind !== 'cabin')
    setTimeout(
      () =>
        toast(
          `These foes are ${g + 4} levels above you: you deal ${Math.round(gapDealt() * 100)}% damage and take ${Math.round(gapTaken() * 100)}%.`
        ),
      3200
    );
});
