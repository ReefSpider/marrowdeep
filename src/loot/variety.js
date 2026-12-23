'use strict';
/* ===== v37: loot that doesn't repeat, falls that hurt =====
   1. Loot memory. Each item you're shown as a find (chests, the merchant's box) is remembered. The next item is less
      likely to share its slot, its weapon class and hand, or (for a unique or abyssal) its name, so the same things
      don't keep coming back. Memory fades by a fifth with each new find (a tenth for unique names), so after a few
      other finds a kind is back to full odds. Kept per browser. Reel filler cards aren't biased, so co-op reels
      still match on every screen.
   1b. Need (v56): a slot whose item has fallen behind comes up more often, and a hero whose arms are well behind (or well
      ahead) of the road finds weapons more (or less) often. Whoever is behind gets the best of three. Solo only: a co-op
      chest is for everyone.
   2. Spikes, lava and the bottomless fall take 30% of your life on Pilgrim, 2% more each tier (50% on Marrow's End),
      and ignore defense. Since v34 defense cut them to about 5%. */

/* ---------- 1. loot memory ---------- */
const LM_KEY = 'marrowdeep.lootmem';
const LM = Object.assign({ slot: {}, cls: {}, uniq: {} }, store.get(LM_KEY) || {});
LM.off = false;
LM.on = false;
const LM_K = { slot: 0.7, cls: 1, uniq: 2.5, decay: 0.8, udecay: 0.9 };
const lmW = (map, k, s) => 1 / (1 + s * (map[k] || 0));
function lmRecord(it) {
  if (!it || !it.base) return;
  for (const k in LM.slot) LM.slot[k] *= LM_K.decay;
  for (const k in LM.cls) LM.cls[k] *= LM_K.decay;
  for (const k in LM.uniq) LM.uniq[k] *= LM_K.udecay;
  LM.slot[it.slot] = (LM.slot[it.slot] || 0) + 1;
  if (it.slot === 'weapon') {
    LM.cls[it.base.cls] = (LM.cls[it.base.cls] || 0) + 1;
    const kh = it.base.cls + ':' + it.base.h;
    LM.cls[kh] = (LM.cls[kh] || 0) + 1;
  }
  if (it.rarity >= 4 && it.name) LM.uniq[it.name] = (LM.uniq[it.name] || 0) + 1;
  try {
    store.set(LM_KEY, { slot: LM.slot, cls: LM.cls, uniq: LM.uniq });
  } catch (e) {}
}

around(
  'mkFixed',
  'loot/variety',
  o =>
    function (def, rar) {
      if (LM.on && !LM.off && rar >= 4 && def) {
        const list = rar === 5 ? ABYSSAL : UNIQUES;
        if (list.includes(def)) {
          const w = {};
          list.forEach((d, i) => (w[i] = lmW(LM.uniq, d.name, LM_K.uniq)));
          def = list[+wpick(w)];
        }
      }
      return o(def, rar);
    }
);
/* and what you have worn too long comes up more often: up to four times as often for a slot ten item levels behind.
   Before v56 a hero could carry the sword of the second level to the end, because eight slots share few chests.
   Not in co-op, where a chest is for everyone */
function needW(slot, ilvl) {
  if (COOP || !P || !P.equip || P.lent) return 1;
  const worn = slot === 'ring' ? [P.equip.ring, P.equip.ring2] : [P.equip[slot]],
    old = Math.max(...worn.map(it => (it ? ilvl - (it.ilvl || 1) - (it.rarity >= 3 ? 3 : 0) : 8)));
  return (1 + 0.3 * clamp(old - 2, 0, 10)) * (slot === 'weapon' ? needArms() : 1);
}
/* the hero's damage against what the road expects of him here (balance/campaign.js): 1 is just right */
const armed = () => (COOP || !P || !P.equip || P.lent || typeof mlvl !== 'function' ? 1 : sheetDps().total / aimHero('dps', mlvl()));
function needArms() {
  const a = armed();
  return a < 0.9 ? 1 + 14 * (0.9 - Math.max(a, 0.3)) : a > 1.4 ? Math.max(0.15, 1.4 / a / a) : 1;
}
around(
  'genItem',
  'loot/variety',
  o =>
    function (ilvl, w, mf, forceSlot) {
      if (LM.off || LM.on) return o(ilvl, w, mf, forceSlot);
      const sv = Object.assign({}, SLOTW);
      for (const s in SLOTW) SLOTW[s] = sv[s] * lmW(LM.slot, s, LM_K.slot) * needW(s, ilvl);
      LM.on = true;
      try {
        const it = o(ilvl, w, mf, forceSlot);
        if (it.slot !== 'weapon' || !(it.base.max > 0) || armed() > 0.8) return it;
        const got = [it];
        for (let i = 0; i < 2; i++) got.push(o(ilvl, w, mf, 'weapon'));
        return got
          .filter(x => x.slot === 'weapon' && x.base.max > 0 && canWear(x))
          .reduce((b, x) => (sheetWith('weapon', x).total > sheetWith('weapon', b).total ? x : b), it);
      } finally {
        LM.on = false;
        Object.assign(SLOTW, sv);
      }
    }
);
around(
  'showCase',
  'loot/variety',
  o =>
    function (tier, ilvl, win, ...r) {
      lmRecord(win);
      LM.off = true;
      try {
        return o(tier, ilvl, win, ...r);
      } finally {
        LM.off = false;
      }
    }
);

/* ---------- 2. falls that hurt ---------- */
/* actors.js asks fallHurt(s) for the life a fall takes; it's raised past defense so the blow lands at full size */
function fallHurt(s) {
  const t = typeof tierNow === 'function' ? tierNow() : ngp;
  const f = 0.3 + 0.02 * Math.max(0, t);
  return Math.round((s.life * f) / defMul(s.def));
}
