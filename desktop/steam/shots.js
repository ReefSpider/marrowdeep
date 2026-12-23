/* Screenshots for the store, 1920×1080, taken in the real game on a stepped clock: the same foes, effects and screens a
   player sees, with somebody standing in the right place at the right moment.
     node steam/shots.js [name …]          → steam/out/shots/<name>.png
   Each scene: lv level · at [x, y] tiles · gear · set (once) · ev [[second, code]] · take: the second it is taken · hud */
const fs = require('fs'),
  path = require('path'),
  { open } = require('../../tools/balance/open.js');
const OUT = path.join(__dirname, 'out/shots');
const CROWD = l => l.map(([t, dx, o]) => `foe('${t}', ${dx}, ${JSON.stringify(o || {})});`).join('');
const S = {
  '1-the-quiet-fields': { lv: 1, at: [49.3, 28], folk: 1, lvl: 4, ev: [[0.3, `key('j')`], [1.6, `P.x+=70; P.face=1`], [1.9, `foe('ghoul',30,{hp:40}); foe('ghoul',48,{hp:40});`], [2.25, `key('j')`], [2.5, `key('j')`]], take: 2.62 },
  '2-the-walls-of-kesh': { kesh: 1 },
  '3-hemorrhage': { lv: 15, flat: 16, lvl: 17, gear: 3, set: CROWD([['husk', 58, { hp: 90 }], ['guard', 84, { hp: 90 }], ['husk', 108, { hp: 90 }], ['taker', 136, { hp: 90 }], ['husk', 160, { hp: 90 }]]) + `arts(['hem','slam','iai','bell'])`, ev: [[0.35, `key('1')`]], take: 0.62 },
  '4-the-choir-of-teeth': { lv: 16, boss: 1, at: [17, 16], lvl: 17, gear: 3, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `B.cd=0`]], take: 3.4 },
  '5-marshal-rook': { lv: 19, boss: 1, at: [24, 16], lvl: 20, gear: 4, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.2, `B.x=P.x+92`], [1.4, `key('j')`]], take: 2.2 },
  '6-the-marrow': { lv: 1, lvl: 26, screen: `for (const id of ['grave-slam','hemorrhage','the-hound','headsman','iaid','funeral-bell','stillness','shade-step']) for (let i=0;i<9 && !tHas(id);i++) { const p=treePath(id); if(!p||!p.length||!treeTake(p[0])) break; } openTree()`, take: 1 },
  '7-the-chest': { lv: 5, lvl: 12, gear: 3, screen: `showCase(2, 14, mkFixed({ ...UNIQUES.find(u => u.name === 'Hunger Moon') }, 4))`, take: 6.4 },
  '8-the-rope-house': { cabin: 1, at: [18.6, 15], lvl: 24, gear: 4, take: 1 },
  '9-the-rushmere-fen': { lv: 3, at: 'shrine', lvl: 7, gear: 2, set: CROWD([['drowner', 66, {}], ['fenhag', 120, {}], ['drowner', 90, {}]]) + `arts(['iai','hem'])`, ev: [[0.3, `key('1')`]], take: 0.72 },
  '10-funeral-bell': { lv: 13, flat: 14, lvl: 15, gear: 3, set: CROWD([['ghoul', 40, { hp: 300 }], ['taker', 70, { hp: 300 }], ['ghoul', -46, { hp: 300 }], ['plague', 100, { hp: 300 }], ['ghoul', -80, { hp: 300 }], ['guard', 132, { hp: 300 }]]) + `arts(['bell','slam','hem','teth'])`, ev: [[0.3, `key('1')`]], take: 0.98 },
  '11-the-saint': { lv: 24, boss: 1, at: [22, 16], lvl: 22, gear: 4, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `B.cd=0`]], take: 3.2 },
};
const HELP = `
  window.__rel = [];
  window.press = (k, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true }));
  window.hold = (k, s) => { press(k, true); __rel.push([time + s, k]); };
  window.key = k => hold(k, 0.06);
  window.relK = () => { __rel = __rel.filter(([t, k]) => (time >= t ? (press(k, false), false) : true)); };
  window.foe = (t, dx, o) => { const e = mkEnemy({ x: (P.x + dx) / T, y: P.y / T, t, guard: 0 }); e.x = P.x + dx; e.y = findFloor(e.x, P.y - 20); e.champ = 0; e.rare = 0; e.mods = null; Object.assign(e, o || {}); if (o && o.hp) e.maxhp = Math.max(o.hp, e.maxhp); enemies.push(e); return e; };
  window.arts = l => { P.skills = new Set([...P.skills, ...l]); syncArts(); P.arts = l.concat([null, null, null, null]).slice(0, 4); P.grit = 100; };
`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(S)) {
    if (want.length && !want.some(w => name.startsWith(w + '-') || name === w)) continue;
    const { browser, page, errs } = await open('', { vp: { width: 1920, height: 1080 } });
    await page.addScriptTag({ path: path.join(__dirname, '../../tools/balance/clock.js') });
    const why = await page.evaluate(
      ([HELP, s]) => {
        (0, eval)(HELP);
        const draw = render,
          frame3 = Render.frame;
        window.__draw = on => { render = on ? draw : () => {}; Render.frame = on ? frame3 : () => {}; };
        __draw(false);
        saveGame = () => {};
        newGame();
        if (s.kesh) return;
        P.lent = null;
        KESH.on = false;
        SC.queue = [];
        for (let i = 0; i < 5 && SC.on; i++) { SC.onEnd = null; sceneClose(); }
        cut = null;
        $('#title').hidden = true;
        for (const id of Object.keys(STORY)) seenIntro['mg:' + id] = 1;
        for (const id of Object.keys(GT)) Coach.learn('g:' + id);
        Object.assign(META, { clears: 1, cleared: [0], tour: 1, cabSeen: ['altar', 'slots', 'tengu'], mem: ['fields', 'merrow', 'brann', 'gideon'], fields: 0 });
        const lv = s.cabin ? CABIN_IDX : s.lv;
        const find = () => {
          if (s.at === 'shrine') return L.shrines[0] && [L.shrines[0].x / T - 2.6, L.shrines[0].y / T];
          if (s.flat) {
            for (let y = 6; y < L.h - 2; y++) for (let x = 10; x < L.w - s.flat - 8; x++) if ([...Array(s.flat)].every((_, i) => tileAt(x + i, y) === 1 && [1, 2, 3, 4, 5].every(k => tileAt(x + i, y - k) === 0))) return [x + 4, y];
            return null;
          }
          return s.at || [34, 30];
        };
        let at = null;
        for (let v = 0; v < 12 && !at; v++) {
          lvlIdx = lv;
          LVVAR = { idx: lv, v, ngp: 0 };
          mode = 'play';
          loadLevel(lv, { noSave: true });
          at = find();
        }
        if (!at) return 'no place for it';
        cut = null;
        bars(false);
        mode = 'play';
        if (!s.folk && !s.boss) enemies = [];
        if (s.boss) enemies = enemies.filter(e => e.boss);
        window.B = enemies.find(e => e.boss);
        if (window.B) { B.intro = false; B.cd = 1.2; B.state = 'idle'; $('#bbName').textContent = B.name; }
        P = Object.assign(newPlayer(), { x: at[0] * T, lvl: s.lvl || 10, gold: 1840, potions: 4 });
        TREE.owner = P;
        P.y = findFloor(P.x, at[1] * T - 40);
        P.skills = new Set(['off', 'exe']);
        const r = s.gear || 2,
          G = slot => { for (let i = 0; i < 80; i++) { const w = [0, 0, 0, 0, 0, 0]; w[Math.min(3, r)] = 1; const it = genItem(s.lvl || 10, w, 0, slot); if (it.slot === slot && (slot !== 'weapon' || (it.base.h > 0 && it.base.max > 0 && it.base.cls !== 'xbow'))) return it; } };
        P.equip.weapon = s.lvl > 8 ? mkFixed({ ...UNIQUES.find(u => u.name === (s.lvl > 18 ? "Widow's Promise" : 'Oath of Ash')) }, 4) : mkBase('Arming Sword');
        P.equip.armor = s.lvl > 8 ? mkFixed({ ...UNIQUES.find(u => u.name === 'Hollowmere Colours') }, 4) : G('armor');
        for (const k of ['helm', 'gloves', 'boots', 'ring', 'amulet']) if (r > 2) P.equip[k] = G(k);
        if (r <= 2) P.equip.boots = G('boots');
        calcStats();
        (0, eval)(s.set || '');
        calcStats();
        P.life = P.stats.life * 0.82;
        P.grit = 92;
        P.face = 1;
        hurtPlayer = () => {};
        aimMouse = false;
        hud.hidden = false;
        cam.x = camClampX(P.x - W * 0.4);
        const st = document.createElement('style');
        st.textContent = '#coach,#lesson,#toast,#epi,.deed,#prompt,#bossname,#dpsm{display:none!important}';
        document.head.append(st);
        if (s.screen) (0, eval)(s.screen);
      },
      [HELP, s]
    );
    if (why) {
      console.log(name, why);
      await browser.close();
      continue;
    }
    if (s.kesh) {
      await page.evaluate(() => { for (let i = 0; i < 5 && SC.on; i++) { SC.onEnd = null; sceneClose(); } cut = null; $('#title').hidden = true; });
    }
    await page.evaluate(() => { for (let i = 0; i < 24; i++) { stepG(33, 1); if (mode === 'play') P.vx = 0; } });
    let t = 0,
      ei = 0;
    const ev = s.ev || [];
    while (t < s.take - 1e-6) {
      const run = [];
      while (ei < ev.length && ev[ei][0] <= t + 1e-6) run.push(ev[ei++][1]);
      const lastOne = t + 1 / 60 >= s.take - 1e-6;
      await page.evaluate(([run, on]) => { for (const j of run) (0, eval)(j); if (on) __draw(true); stepG(1000 / 60, 1); relK(); }, [run, lastOne || t + 5 / 60 >= s.take]);
      t += 1 / 60;
    }
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log(name, errs.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 2).join(' | ').slice(0, 300));
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
