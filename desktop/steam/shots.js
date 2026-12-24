/* Screenshots for the store, 1920×1080, taken in the real game on a stepped clock: the same foes, effects and screens a
   player sees, with somebody standing in the right place at the right moment.
     node steam/shots.js [name …]          → steam/out/shots/<name>.png
   Each scene: lv level · at [x, y] tiles · gear · set (once) · ev [[second, code]] · take: the second it is taken · hud */
const fs = require('fs'),
  path = require('path'),
  { execFileSync } = require('child_process'),
  { open } = require('../../tools/balance/open.js'),
  { stage } = require('./stage.js');
const OUT = path.join(__dirname, 'out/shots');
const CROWD = l => l.map(([t, dx, o]) => `foe('${t}', ${dx}, ${JSON.stringify(o || {})});`).join('');
/* the best seconds are already in the trailer: one frame of a scene there, without its words */
const FILMED = {
  '1-the-quiet-fields': 'fields@2.60',
  '2-the-walls-of-kesh': 'giant@0.70',
  '3-hemorrhage': 'oldcity@0.50',
  '14-together': 'coop@2.10',
  '20-the-king': 'count@0.93',
  '21-wet-men-and-lightning': 'mix@0.50',
  '22-the-breach': 'deep@1.90',
};
const S = {
  '12-grave-slam': { lv: 11, flat: 14, lvl: 13, gear: 3, set: CROWD([['ghoul', 66, { hp: 200 }], ['pikeman', 84, { hp: 200 }], ['ghoul', 104, { hp: 200 }], ['ghoul', 46, { hp: 200 }], ['pikeman', 126, { hp: 200 }]]) + `arts(['slam','hem','iai','hound'])`, ev: [[0.3, `key('1')`]], take: 1.02 },
  '13-lord-brann': { lv: 12, boss: 1, at: [24, 16], lvl: 14, gear: 3, set: `arts(['slam','hem','iai','hound'])`, ev: [[0.2, `B.x=P.x+72; B.face=-1; attack('slam')`]], take: 0.62 },
  '4-the-choir-of-teeth': { lv: 16, boss: 1, at: [17, 16], lvl: 17, gear: 3, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `attack('ring')`]], take: 1.75 },
  '5-marshal-rook': { lv: 19, boss: 1, at: [24, 16], lvl: 20, gear: 4, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.2, `B.x=P.x+96; B.face=-1; attack('cavalry')`]], take: 2.0 },
  '6-the-marrow': { lv: 1, lvl: 60, screen: `for (const id of ['colossus','undertow-of-iron','bloodletter-s-due','grave-slam','the-hound','wildfire','headsman']) for (let i=0;i<20 && !tHas(id);i++) { const p=treePath(id); if(!p||!p.length||!treeTake(p[0])) break; } openTree(); TREEUI.scale=1.75; TREEUI.cam={x:-70,y:-70}; tSelect('colossus'); TREEUI.dirty=true`, take: 1 },
  '7-the-chest': { lv: 5, lvl: 14, gear: 3, screen: `P.equip.weapon=mkBase('Hatchet'); calcStats(); { const it=mkFixed({ ...UNIQUES.find(u => u.name === 'Hunger Moon') }, 4); it.ilvl=14; it.aff.forEach((a,i)=>{ a.v=i?a.hi:Math.round(a.hi*0.94); a.g=i?3:2; }); fin(it); showCase(2, 14, it); }`, ev: [[13, `if (reveal) reveal.finish()`]], take: 21 },
  '8-the-rope-house': { cabin: 1, at: [18.6, 15], lvl: 24, gear: 4, take: 1 },
  '9-the-rushmere-fen': { lv: 3, at: 'shrine', lvl: 7, gear: 2, set: CROWD([['drowner', 66, {}], ['fenhag', 120, {}], ['drowner', 90, {}]]) + `arts(['iai','hem'])`, ev: [[0.3, `key('1')`]], take: 0.72 },
  '10-funeral-bell': { lv: 13, flat: 14, lvl: 15, gear: 3, set: CROWD([['ghoul', 40, { hp: 300 }], ['taker', 70, { hp: 300 }], ['ghoul', -46, { hp: 300 }], ['plague', 100, { hp: 300 }], ['ghoul', -80, { hp: 300 }], ['guard', 132, { hp: 300 }]]) + `arts(['bell','slam','hem','teth'])`, ev: [[0.3, `key('1')`]], take: 0.98 },
  '17-what-your-hands-remember': { lv: 1, lvl: 4, screen: `P.skills=new Set(['off','exe']); META.mem=[]; treeOf().a=[]; showMemory('fields')`, take: 1.6 },
  /* two without a drop of blood, for the ones that have to suit everybody */
  '18-the-weeping-pass': { lv: 7, flat: 16, lvl: 11, gear: 3, take: 0.4 },
  '19-the-pale-merchant': { lv: 3, at: 'stall', lvl: 6, gear: 2, take: 0.4 },
  '15-the-kneeling-host': { shot: 'a6-2-count', at: 3.5 },
  '16-the-eye': { shot: 'pr-25-eye', at: 5 },
  '11-the-saint': { lv: 24, boss: 1, at: [22, 16], lvl: 22, gear: 4, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `B.x=P.x+110; attack('beam2')`]], take: 1.52 },
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(S)) {
    if (want.length && !want.some(w => name.startsWith(w + '-') || name === w)) continue;
    const { browser, page, errs } = await open('', { vp: { width: 1920, height: 1080 } });
    if (s.shot) {
      /* one frame of a cutscene, as the game draws it while it plays */
      await page.evaluate(async ([id, t]) => {
        window.requestAnimationFrame = () => 1;
        $('#title').hidden = hud.hidden = true;
        for (const x of document.querySelectorAll('.screen')) x.hidden = true;
        const d = SHOTS[id];
        Cine.init();
        await Cine.load([d]);
        Object.assign(Cine.S, { fade: 1, bar: 0.122 });
        Cine.show(Object.assign({}, d, { tr: 'cut' }));
        Object.assign(Cine.S, { clock: t, t, jolt: 0, flash: 0 });
        Cine.draw();
        Cine.draw();
      }, [s.shot, s.at]);
      await page.screenshot({ path: path.join(OUT, name + '.png') });
      console.log(name, errs.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 2).join(' | ').slice(0, 300));
      await browser.close();
      continue;
    }
    const why = await stage(page, s);
    if (why) {
      console.log(name, why);
      await browser.close();
      continue;
    }
    await page.evaluate(() => { for (let i = 0; i < 24; i++) { stepG(33, 1); if (mode === 'play') P.vx = 0; } });
    let t = 0,
      ei = 0;
    const ev = s.ev || [];
    while (t < s.take - 1e-6) {
      const run = [];
      while (ei < ev.length && ev[ei][0] <= t + 1e-6) run.push(ev[ei++][1]);
      const lastOne = t + 1 / 60 >= s.take - 1e-6;
      await page.evaluate(([run, on, hand_]) => { for (const j of run) (0, eval)(j); if (hand_) hand(); if (on) __draw(true); stepG(1000 / 60, 1); relK(); }, [run, lastOne || t + 5 / 60 >= s.take, !!s.kesh]);
      t += 1 / 60;
    }
    await page.waitForTimeout(250); /* the carved signs are pictures: let the last of them load */
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log(name, errs.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 2).join(' | ').slice(0, 300));
    await browser.close();
  }
  for (const [name, moment] of Object.entries(FILMED)) {
    if (want.length && !want.some(w => name.startsWith(w + '-') || name === w)) continue;
    execFileSync('node', [path.join(__dirname, 'trailer.js'), 'still', moment], { env: { ...process.env, PLAIN: '1' }, stdio: 'ignore' });
    fs.copyFileSync(path.join(__dirname, 'out/trailer', `still-${moment.replace('@', '-')}.png`), path.join(OUT, name + '.png'));
    console.log(name, 'from the trailer');
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
