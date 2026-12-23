'use strict';
/* What happens in the trailer, in order (trailer.js films it). Most of the fighting is done by the test bot, a good player,
   with the camera running only for the best seconds of it; the rest is a hand on the keys at given moments. */
const CROWD = l => l.map(([t, dx, o]) => `foe('${t}', ${dx}, ${JSON.stringify(o || {})});`).join('');
/* the same night at two moments: what the hand does, shifted to when the camera starts */
const NIGHT = from => [[1.2, `P.grit=100; key('1')`], [2.6, `P.grit=100; key('2')`], [4.6, `P.grit=100; key('3')`], [6.2, `P.rage=100; key('4')`], [9, `P.grit=100; key('1')`]].map(([t, c]) => [t - from, c]);
const LV14 = `arts(['slam','hem','iai','hound'])`;
const SCENES = {
  kesh: { kesh: 6, seed: 3, from: 0.9, len: 6, ev: NIGHT(0.9), fade: [0.3, 0], say: [[0.5, 3.7, 'For one night,<br>nothing can stand in front of you.']] },
  giant: { kesh: 6, seed: 3, from: 11.2, len: 2.8, ev: NIGHT(11.2) },
  wake: { shot: 'pr-13-wake', at: 1.2, len: 2.4, say: [[0.25, 2.3, 'By morning the King is dead.<br>It was your sword.']] },
  hood: { shot: 'pr-22-hood', at: 0.6, len: 2, say: [[0.15, 1.9, 'They take everything.']] },
  eye: { shot: 'pr-25-eye', at: 1.9, len: 2.6, say: [[0.2, 2.4, 'Your brother takes the crown.']] },
  fields: { lv: 1, at: [48.6, 28], folk: 1, lvl: 3, gear: 1, bot: 2, botAt: 1.6, len: 6, set: `P.equip.armor=null; P.equip.weapon=mkBase('Rusted Falchion'); foe('ghoul',90,{hp:60}); foe('ghoul',112,{hp:60}); foe('ghoul',134,{hp:60});`, ev: [[0.25, `key('j')`], [0.8, `key('j')`]], say: [[0.6, 3, 'Climb back.']] },
  villages: { lv: 11, flat: 14, folk: 1, lvl: 13, gear: 3, bot: 2, from: 3, len: 4.4, set: LV14, say: [[0.3, 3.4, 'Throw men into each other.']] },
  oldcity: { lv: 15, flat: 16, folk: 1, lvl: 17, gear: 3, bot: 2, from: 9.6, len: 4.2, set: `arts(['hem','iai','bell','teth'])`, say: [[0.3, 3.4, 'Wake what is in your blood.']] },
  water: { lv: 3, at: 'shrine', lvl: 9, gear: 2, len: 5, set: CROWD([['drowner', 66, { hp: 400 }], ['drowner', 92, { hp: 400 }], ['fenhag', 126, { hp: 400 }], ['drowner', 150, { hp: 400 }], ['drowner', 178, { hp: 400 }]]) + `arts(['iai','hem'])`, ev: [[0.1, `P.infuse={el:'shock',until:time+40}; for(const e of enemies) applyStatus&&0;`], [0.5, `key('j')`], [0.9, `key('j')`], [1.4, `P.grit=100; key('1')`], [2.6, `P.grit=100; key('2')`]], say: [[0.3, 3.6, 'Ten kinds of damage.', 'Thirty-one ways to mix them.']] },
  odo: { lv: 2, boss: 1, at: [22, 16], lvl: 6, gear: 2, bot: 2, from: 10.4, len: 2.8, set: `arts(['hem','slam'])`, say: [[0.2, 2.7, 'Thirteen bosses.']] },
  brann: { lv: 12, boss: 1, at: [45.4, 16], lvl: 14, gear: 3, len: 3.4, set: LV14, ev: [[0.3, `key('j')`], [0.75, `key('j')`]] },
  choir: { lv: 16, boss: 1, at: [17, 16], lvl: 17, gear: 3, bot: 2, len: 6, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `attack('ring')`]] },
  rook: { lv: 19, boss: 1, at: [24, 16], lvl: 20, gear: 4, bot: 2, botAt: 1.4, len: 5, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.2, `B.x=P.x+96; B.face=-1; attack('cavalry')`]] },
  gideon: { lv: 20, boss: 1, at: [30, 16], lvl: 21, gear: 4, bot: 2, len: 7, set: LV14, ev: [[0.2, `B.x=P.x+90; B.face=-1; attack('fuse')`]] },
  sisters: { lv: 4, boss: 1, at: [22, 16], lvl: 8, gear: 2, bot: 2, len: 9, set: `arts(['hem','slam'])` },
  saint: { lv: 24, boss: 1, at: [22, 16], lvl: 22, gear: 4, bot: 2, len: 6, set: LV14, ev: [[0.5, `B.x=P.x+110; attack('beam2')`]] },
  chest: { lv: 5, lvl: 14, gear: 3, screen: `P.equip.weapon=mkBase('Hatchet'); calcStats(); { const it=mkFixed({ ...UNIQUES.find(u => u.name === 'Hunger Moon') }, 4); it.ilvl=14; it.aff.forEach((a,i)=>{ a.v=i?a.hi:Math.round(a.hi*0.94); a.g=i?3:2; }); fin(it); showCase(2, 14, it); }`, len: 14, look: 12 },
  deep: { lv: 25, flat: 14, folk: 1, lvl: 60, gear: 4, bot: 2, len: 10, look: 10, set: LV14 },
  candle: { shot: 'pr-20-candle', at: 1.2, len: 2.6, say: [[0.3, 2.5, 'Somebody kept a candle lit.']] },
};
const ORDER = Object.keys(SCENES);
const SCORE = [];
module.exports = { SCENES, ORDER, SCORE };
