'use strict';
/* What happens in the trailer, in order (trailer.js films it). Everything is cut to one tempo: 90 beats a minute, so a beat
   is 20 frames and a bar is 80. Most of the fighting is done by the test bot, a good player, with the camera running only
   for the best seconds of it; the rest is a hand on the keys at given moments. */
const BEAT = 2 / 3,
  b = n => n * BEAT;
const CROWD = l => l.map(([t, dx, o]) => `foe('${t}', ${dx}, ${JSON.stringify(o || {})});`).join('');
/* the same night at two moments: what the hand does, shifted to when the camera starts */
const NIGHT = from => [[1.2, `P.grit=100; key('1')`], [2.6, `P.grit=100; key('2')`], [4.6, `P.grit=100; key('3')`], [6.2, `P.rage=100; key('4')`], [9, `P.grit=100; key('1')`]].map(([t, c]) => [t - from, c]);
const LV14 = `arts(['slam','hem','iai','hound'])`;
/* one chest, three moments of it */
const CHEST = { lv: 5, lvl: 14, gear: 3, screen: `P.equip.weapon=mkBase('Hatchet'); calcStats(); { const it=mkFixed({ ...UNIQUES.find(u => u.name === 'Hunger Moon') }, 4); it.ilvl=14; it.aff.forEach((a,i)=>{ a.v=i?a.hi:Math.round(a.hi*0.94); a.g=i?3:2; }); fin(it); showCase(2, 14, it); }` };
const SCENES = {
  /* one night of everything */
  kesh: { kesh: 6, seed: 3, from: 1.2, len: b(8), ev: NIGHT(1.2), fade: [0.25, 0], say: [[0.5, 3.6, 'For one night,<br>nothing can stand in front of you.']] },
  giant: { kesh: 6, seed: 3, from: 11.9, len: b(4), ev: NIGHT(11.9) },
  /* and then it is gone */
  wake: { shot: 'pr-13-wake', at: 1.1, len: b(4), say: [[0.25, 2.55, 'By morning the King is dead, and it was your sword.']] },
  hood: { shot: 'pr-22-hood', at: 0.6, len: b(3), say: [[0.15, 1.9, 'They take everything.']] },
  eye: { shot: 'pr-25-eye', at: 1.5, len: b(5), say: [[0.3, 3.1, 'Your brother takes the crown.']] },
  /* the way back */
  fields: { lv: 1, at: [48.6, 28], folk: 1, lvl: 3, gear: 1, bot: 2, botAt: 1.6, len: b(8), set: `P.equip.armor=null; P.equip.weapon=mkBase('Rusted Falchion'); foe('ghoul',90,{hp:60}); foe('ghoul',112,{hp:60}); foe('ghoul',134,{hp:60});`, ev: [[0.25, `key('j')`], [0.8, `key('j')`]], say: [[0.6, 3, 'Climb back.']] },
  villages: { lv: 11, flat: 14, folk: 1, lvl: 13, gear: 3, bot: 2, from: 3, len: b(5), set: `chests=[]; `+LV14, say: [[0.25, 3, 'Throw men into each other.']] },
  oldcity: { lv: 15, flat: 16, lvl: 17, gear: 3, len: b(6), set: `chests=[]; arts(['hem','iai','bell','slam']); ` + CROWD([['husk', 54, { hp: 260 }], ['guard', 76, { hp: 420 }], ['husk', 96, { hp: 260 }], ['taker', 118, { hp: 420 }], ['husk', 138, { hp: 260 }], ['guard', 160, { hp: 420 }], ['husk', 184, { hp: 260 }], ['husk', -70, { hp: 260 }], ['husk', -96, { hp: 260 }]]), every: `P.grit=100; for(const k in P.cds||{}) P.cds[k]=0`, ev: [[0.12, `key('1')`], [1.2, `key('3')`], [2.1, `P.face=1; key('4')`], [3.15, `P.face=1; key('2')`]], say: [[0.25, 3.4, 'Wake what is in your blood.']] },
  mix: { lv: 9, flat: 14, lvl: 12, gear: 3, len: b(5), set: CROWD([['ghoul', 44, { hp: 9000 }], ['pikeman', 60, { hp: 9000 }], ['ghoul', 78, { hp: 9000 }], ['ghoul', 98, { hp: 9000 }], ['pikeman', 120, { hp: 9000 }]]) + `arts(['iai','hem'])`, every: `for(const e of enemies) if(!e.dead){ e.vx*=.6; e.cd=9; e.atk=9; if(e.state==='wind'||e.state==='windup') e.state='chase'; }`, ev: [[0.02, `P.infuse={el:'shock',until:time+40}; calcStats(); for(const e of enemies) applyElem(e,'water',1,1)`], [0.15, `key('j')`], [1.05, `P.infuse={el:'wind',until:time+40}; calcStats(); for(const e of enemies){ e.sts={}; e.ccd={}; applyElem(e,'fire',40,1); }`], [1.15, `P.face=1; key('j')`], [2.1, `P.infuse={el:'bone',until:time+40}; calcStats(); for(const e of enemies){ e.sts={}; e.ccd={}; e.maxhp=900; e.hp=260; freezeFoe(e,2); }`], [2.25, `P.face=1; key('j')`]], say: [[0.2, 3.1, 'Ten kinds of damage.', 'Thirty-one ways to mix them.']] },
  /* thirteen of these */
  odo: { lv: 2, boss: 1, at: [16, 16], lvl: 6, gear: 2, from: 0.6, len: b(3), set: `arts(['hem','slam'])`, ev: [[-0.5, `B.x=P.x+220; B.face=-1; attack('pass')`], [0.62, `hold('d',.4); key('Shift')`], [1.15, `P.grit=100; hold('a',.08)`], [1.26, `key('1')`]], say: [[0.15, 1.9, 'Thirteen bosses.']] },
  choir: { lv: 16, boss: 1, at: [17, 16], lvl: 17, gear: 3, bot: 2, from: 1.5, len: b(3), set: `arts(['hem','slam','iai','hound'])`, ev: [[-1, `attack('ring')`]] },
  rook: { lv: 19, boss: 1, at: [24, 16], lvl: 20, gear: 4, bot: 2, botAt: 0.1, from: 1.5, len: b(3), set: `arts(['hem','slam','iai','hound'])`, ev: [[-1.3, `B.x=P.x+96; B.face=-1; attack('cavalry')`]] },
  saint: { lv: 24, boss: 1, at: [22, 16], lvl: 22, gear: 4, bot: 2, from: 1.2, len: b(2), set: LV14, ev: [[-0.7, `B.x=P.x+110; attack('beam2')`]] },
  count: { lv: 26, boss: 1, at: [20, 16], lvl: 24, gear: 4, bot: 2, from: 0.2, len: b(3), set: LV14 },
  mother: { lv: 22, boss: 1, at: [20, 16], lvl: 22, gear: 4, bot: 2, from: 0.4, len: b(2), set: LV14 },
  /* what they leave you */
  chest1: { ...CHEST, from: 2.5, len: b(3), say: [[0.2, 1.9, 'Open one more.']] },
  chest2: { ...CHEST, from: 6.55, len: b(2) },
  chest3: { ...CHEST, from: 12.3, len: b(3) },
  marrow: { lv: 1, lvl: 90, screen: `openTree(); TREEUI.cam={x:0,y:0}; TREEUI.scale=2.6; TREEUI.dirty=true; $('#mtInfo').style.display='none'`, len: b(3), ev: [[0, `window.__mt=time`]], every: `if(window.__mt!=null){ const k=time-__mt; TREEUI.scale=2.6-1.75*(1-Math.pow(1-Math.min(1,k/2),2)); TREEUI.dirty=true; if(time>(window.__mn||0)){ window.__mn=time+0.034; const id=['grave-slam','bloodletter-s-due','the-hound','undertow-of-iron','headsman','wildfire','colossus','funeral-bell','stillness','last-breath'].map(x=>[x,treePath(x)]).filter(x=>x[1]&&x[1].length).sort((a,b)=>a[1].length-b[1].length)[0]; if(id) treeTake(id[1][0]); tInfo(); } }`, say: [[0.2, 1.9, '291 nodes. Grow your own way.']] },
  coop: { coop: 3, lv: 11, len: b(5), say: [[0.25, 3, 'Up to four of you.']] },
  deep: { lv: 25, flat: 14, folk: 1, lvl: 60, gear: 4, bot: 2, from: 4, len: b(4), set: `chests=[]; `+LV14, say: [[0.2, 2.5, 'Then go deeper.']] },
  candle: { shot: 'pr-20-candle', at: 1.1, len: b(4), say: [[0.4, 2.6, 'Somebody kept a candle lit.']] },
  title: { title: 1, from: 3, len: b(6), fade: [0.5, 0.9] },
};
const ORDER = ['kesh', 'giant', 'wake', 'hood', 'eye', 'fields', 'villages', 'oldcity', 'mix', 'odo', 'rook', 'choir', 'mother', 'saint', 'count', 'chest1', 'chest2', 'chest3', 'marrow', 'coop', 'deep', 'candle', 'title'];
/* the score: the game's own loops on the same grid. [file, first beat, beats, volume, more] · more: bpm of the loop (retimed to 90),
   off into the file (s), in/out fades (s), wet, low/high pass */
const SCORE = [
  ['mx_pro_war_drums', 0, 12, 0.95, { bpm: 85 }],
  ['mx_a1_cello_rough_D', 0, 12, 0.9],
  ['mx_pro_horn_Dm', 0, 12, 0.55, { out: 2 }],
  /* the fall */
  ['mx_bridge_braaam', 12, 13, 0.8, { out: 3, wet: 0.4 }],
  ['mx_pro_iron_string_D', 12, 14, 0.5, { in: 2, out: 2, off: 1 }],
  ['mx_a1_cello_micro_Dm', 14, 10.5, 0.7, { in: 1, out: 1.2, off: 1.4 }],
  ['bell_drone', 16, 12, 0.5, { wet: 0.5 }],
  ['bell_drone', 19, 12, 0.4, { wet: 0.5 }],
  /* climbing */
  ['mx_pass_shaman_drum', 24, 24, 1.3],
  ['mx_ashes_duduk_Dm', 24, 8, 0.75, { wet: 0.4 }],
  ['mx_ashes_wind', 22, 12, 0.35, { in: 1.5, out: 2 }],
  ['mx_a1_cello_prog_D', 32, 16, 0.95, { off: 1.9 }],
  ['mx_a2boss_predator', 37, 11, 0.55, { in: 5 }],
  /* thirteen of them */
  ['mx_fort_war_horn_E', 46, 6, 0.35, { off: 1.2, out: 1 }],
  ['mx_a1boss_war_155', 48, 16, 1.05, { bpm: 77.5 }],
  ['mx_a1boss_strings_Dm', 48, 16, 1.1],
  ['mx_a2boss_drums', 54, 10, 0.62, { bpm: 88, in: 1.2 }],
  ['mx_bridge_braaam', 48, 8, 0.5, { out: 2 }],
  /* the chest holds its breath */
  ['mx_pro_iron_string_D', 63, 10, 0.55, { in: 0.6, out: 1, off: 6 }],
  ['mx_bridge_braaam', 69, 6, 0.4, { out: 1.5, wet: 0.4 }],
  ['mx_a2boss_predator', 72, 12, 1],
  ['mx_a2boss_drums', 72, 12, 0.8, { bpm: 88 }],
  ['mx_a1_cello_rough_D', 72, 12, 0.9],
  ['mx_a1boss_strings_Dm', 75, 9, 0.7, { off: 2 }],
  ['mx_pro_horn_Dm', 80, 6, 0.7, { out: 1.6 }],
  /* the candle */
  ['mx_bridge_braaam', 84, 9, 0.45, { out: 3, wet: 0.5 }],
  ['mx_a1_cello_low_D', 84, 10, 0.85, { wet: 0.35, out: 1.8 }],
  ['bell_drone', 88, 6, 0.5, { wet: 0.5, out: 1.5 }],
];
module.exports = { SCENES, ORDER, SCORE, BEAT };
