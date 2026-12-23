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
  '2-the-walls-of-kesh': { kesh: 6, take: 12.6 },
  '3-hemorrhage': { lv: 15, flat: 16, lvl: 17, gear: 3, set: CROWD([['husk', 58, { hp: 90 }], ['guard', 84, { hp: 90 }], ['husk', 108, { hp: 90 }], ['taker', 136, { hp: 90 }], ['husk', 160, { hp: 90 }]]) + `arts(['hem','slam','iai','bell'])`, ev: [[0.35, `key('1')`]], take: 0.54 },
  '12-grave-slam': { lv: 11, flat: 14, lvl: 13, gear: 3, set: CROWD([['ghoul', 66, { hp: 200 }], ['pikeman', 84, { hp: 200 }], ['ghoul', 104, { hp: 200 }], ['ghoul', 46, { hp: 200 }], ['pikeman', 126, { hp: 200 }]]) + `arts(['slam','hem','iai','hound'])`, ev: [[0.3, `key('1')`]], take: 1.02 },
  '13-lord-brann': { lv: 12, boss: 1, at: [24, 16], lvl: 14, gear: 3, set: `arts(['slam','hem','iai','hound'])`, ev: [[0.2, `B.x=P.x+72; B.face=-1; attack('slam')`]], take: 0.62 },
  '4-the-choir-of-teeth': { lv: 16, boss: 1, at: [17, 16], lvl: 17, gear: 3, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `attack('ring')`]], take: 1.75 },
  '5-marshal-rook': { lv: 19, boss: 1, at: [24, 16], lvl: 20, gear: 4, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.2, `B.x=P.x+96; B.face=-1; attack('cavalry')`]], take: 2.0 },
  '6-the-marrow': { lv: 1, lvl: 60, screen: `for (const id of ['colossus','undertow-of-iron','bloodletter-s-due','grave-slam','the-hound','wildfire','headsman']) for (let i=0;i<20 && !tHas(id);i++) { const p=treePath(id); if(!p||!p.length||!treeTake(p[0])) break; } openTree(); TREEUI.scale=1.75; TREEUI.cam={x:-70,y:-70}; tSelect('colossus'); TREEUI.dirty=true`, take: 1 },
  '7-the-chest': { lv: 5, lvl: 14, gear: 3, screen: `P.equip.weapon=mkBase('Hatchet'); calcStats(); { const it=mkFixed({ ...UNIQUES.find(u => u.name === 'Hunger Moon') }, 4); it.ilvl=14; it.aff.forEach((a,i)=>{ a.v=i?a.hi:Math.round(a.hi*0.94); a.g=i?3:2; }); fin(it); showCase(2, 14, it); }`, ev: [[13, `if (reveal) reveal.finish()`]], take: 21 },
  '8-the-rope-house': { cabin: 1, at: [18.6, 15], lvl: 24, gear: 4, take: 1 },
  '9-the-rushmere-fen': { lv: 3, at: 'shrine', lvl: 7, gear: 2, set: CROWD([['drowner', 66, {}], ['fenhag', 120, {}], ['drowner', 90, {}]]) + `arts(['iai','hem'])`, ev: [[0.3, `key('1')`]], take: 0.72 },
  '10-funeral-bell': { lv: 13, flat: 14, lvl: 15, gear: 3, set: CROWD([['ghoul', 40, { hp: 300 }], ['taker', 70, { hp: 300 }], ['ghoul', -46, { hp: 300 }], ['plague', 100, { hp: 300 }], ['ghoul', -80, { hp: 300 }], ['guard', 132, { hp: 300 }]]) + `arts(['bell','slam','hem','teth'])`, ev: [[0.3, `key('1')`]], take: 0.98 },
  '14-together': { coop: 1 },
  '17-what-your-hands-remember': { lv: 1, lvl: 4, screen: `P.skills=new Set(['off','exe']); META.mem=[]; treeOf().a=[]; showMemory('fields')`, take: 1.6 },
  /* two without a drop of blood, for the ones that have to suit everybody */
  '18-the-weeping-pass': { lv: 7, flat: 16, lvl: 11, gear: 3, take: 0.4 },
  '19-the-pale-merchant': { lv: 3, at: 'stall', lvl: 6, gear: 2, take: 0.4 },
  '15-the-kneeling-host': { shot: 'a6-2-count', at: 3.5 },
  '16-the-eye': { shot: 'pr-25-eye', at: 5 },
  '11-the-saint': { lv: 24, boss: 1, at: [22, 16], lvl: 22, gear: 4, set: `arts(['hem','slam','iai','hound'])`, ev: [[0.5, `B.x=P.x+110; attack('beam2')`]], take: 1.52 },
};
const HELP = `
  window.__rel = [];
  window.press = (k, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true }));
  window.hold = (k, s) => { press(k, true); __rel.push([time + s, k]); };
  window.key = k => hold(k, 0.06);
  window.relK = () => { __rel = __rel.filter(([t, k]) => (time >= t ? (press(k, false), false) : true)); };
  window.foe = (t, dx, o) => { const e = mkEnemy({ x: (P.x + dx) / T, y: P.y / T, t, guard: 0 }); e.x = P.x + dx; e.y = findFloor(e.x, P.y - 20); e.champ = 0; e.rare = 0; e.mods = null; Object.assign(e, o || {}); if (o && o.hp) e.maxhp = Math.max(o.hp, e.maxhp); enemies.push(e); return e; };
  /* the boss does this one, now */
  window.attack = n => { const K0 = BOSSES[B.kind].kit; B.phase = Math.max(1, K0.findIndex(k => k.includes(n)) + 1); B.state = 'idle'; B.pat = null; B.openT = 0; fx = fx.filter(f => !f.haz); BOSSES[B.kind].kit = [[n], [n], [n]]; B.last = ''; startPat(B); BOSSES[B.kind].kit = K0; B.cd = 9; };
  /* a simple hand on the keys, for the prologue: walk right, strike what is near, use an art now and then */
  window.hand = () => {
    if (mode !== 'play') { if (mode === 'scene' && SC.on && String(SC.id).startsWith('hoard')) sceneEnd(); return ['a', 'd', 'j'].forEach(k => press(k, false)); }
    const f = enemies.filter(e => !e.dead && !e.intro).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0], dx = f ? f.x - P.x : 999, near = Math.abs(dx) < 46 + (f && f.big ? 20 : 0);
    aimMouse = false; press('d', !near && dx > 0); press('a', !near && dx < 0); if (near) P.face = Math.sign(dx) || 1; press('j', near);
  };
  window.arts = l => { P.skills = new Set([...P.skills, ...l]); syncArts(); P.arts = l.concat([null, null, null, null]).slice(0, 4); P.grit = 100; };
`;
/* two tabs of the same browser in one descent */
async function together(file) {
  const { browser, page: a, errs, more } = await open('?net=local', { vp: { width: 1920, height: 1080 } }),
    b = await more('?net=local'),
    wait = ms => a.waitForTimeout(ms),
    both = async (f, x) => { await a.evaluate(f, x); await b.evaluate(f, x); };
  await both(() => {
    SETTINGS.gfx = 1;
    window.__draw = 0;
    const r0 = render, f0 = Render.frame, c0 = Cine.frame;
    render = (...x) => { if (window.__draw) r0(...x); };
    Render.frame = (...x) => { if (window.__draw) f0.apply(Render, x); };
    Cine.frame = (...x) => { if (window.__draw) c0.apply(Cine, x); };
    window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 16);
    setTimeout(() => frame(performance.now()), 16);
    window.key = (k, ms = 60) => { dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })), ms); };
    for (const id of Object.keys(STORY)) seenIntro['mg:' + id] = 1;
    for (const id of Object.keys(GT)) Coach.learn('g:' + id);
  });
  await a.click('#coopBtn');
  await wait(300);
  await a.click('#cpHost');
  await a.waitForFunction(() => document.querySelector('.cpcode') && document.querySelector('.cpcode').textContent.length > 2);
  const code = await a.evaluate(() => NET.code);
  await b.click('#coopBtn');
  await wait(300);
  await b.fill('#cpName', 'Sam');
  await b.fill('#cpCode', code);
  await b.click('#cpJoin');
  await b.waitForFunction(() => NET.seats && NET.seats.length > 1);
  await both(() => { for (const id of Object.keys(STORY)) seenIntro['mg:' + id] = 1; });
  await a.evaluate(() => { PARTY.knows[1] = new Set(Object.keys(seenIntro)); });
  await a.click('#cpStart');
  for (let i = 0; i < 40; i++) {
    await both(() => { const x = [...document.querySelectorAll('#cardBtns button')].find(z => !z.disabled); if (mode === 'card' && x && !$('#card').hidden) x.click(); });
    if ((await a.evaluate(() => mode === 'play' && !SC.on)) && (await b.evaluate(() => mode === 'play' && !SC.on))) break;
    await wait(400);
  }
  /* on to the harvest villages */
  await both(() => { META.mem = ['fields', 'merrow', 'brann', 'gideon']; });
  await a.evaluate(() => goLevel(11));
  for (let i = 0; i < 30; i++) {
    await wait(400);
    await both(() => { const x = [...document.querySelectorAll('#cardBtns button')].find(z => !z.disabled); if (mode === 'card' && x && !$('#card').hidden) x.click(); });
    if ((await a.evaluate(() => L.def.id === 'villages' && mode === 'play')) && (await b.evaluate(() => L.def.id === 'villages' && mode === 'play'))) break;
  }
  await wait(1500);
  await both(() => { cut = null; bars(false); mode = 'play'; hud.hidden = false; });
  const dress = (names, set, x) => [names, set, x];
  for (const [p, d] of [[a, dress(['Oath of Ash', 'Hollowmere Colours'], ['slam', 'hem', 'iai', 'hound'], 0)], [b, dress(["Widow's Promise", null], ['bell', 'hem', 'teth', 'iai'], -34)]])
    await p.evaluate(([n, l]) => {
      P.lvl = 13;
      META.mem = ['fields', 'merrow', 'brann', 'gideon'];
      P.equip.weapon = mkFixed({ ...UNIQUES.find(u => u.name === n[0]) }, 4);
      P.equip.armor = n[1] ? mkFixed({ ...UNIQUES.find(u => u.name === n[1]) }, 4) : mkBase('Brigandine');
      P.equip.helm = mkBase(n[1] ? 'Sallet' : 'Barbute');
      P.skills = new Set(['off', 'exe', ...l]);
      syncArts();
      P.arts = l;
      calcStats();
      P.life = P.stats.life * 0.8;
      P.gold = 1840;
      P.grit = 100;
      hurtPlayer = () => {};
      const st = document.createElement('style');
      st.textContent = '#coach,#lesson,#toast,#epi,.deed,#prompt,#bossname,#dpsm,#spN,#caption{display:none!important}';
      document.head.append(st);
    }, d);
  const spot = await a.evaluate(() => {
    enemies = [];
    for (const n of [15, 13, 11, 9, 7]) for (let y = 6; y < L.h - 2; y++) for (let x = 10; x < L.w - 22; x++) if ([...Array(n)].every((_, i) => tileAt(x + i, y) === 1 && [1, 2, 3, 4, 5].every(k => tileAt(x + i, y - k) === 0))) return [x + 5, y];
  });
  if (!spot) console.log('no flat ground', await a.evaluate(() => [L.def.id, L.w, L.h, mode].join()));
  await a.evaluate(([x, y]) => { P.x = x * T; P.y = y * T; P.face = 1; }, spot);
  await b.evaluate(([x, y]) => { P.x = x * T - 30; P.y = y * T; P.face = 1; }, spot);
  await wait(900);
  await a.evaluate(() => { for (const [t, dx] of [['ghoul', 44], ['pikeman', 66], ['ghoul', 88], ['ghoul', 112], ['pikeman', 134], ['ghoul', -74]]) { const e = mkEnemy({ x: (P.x + dx) / T, y: P.y / T, t, guard: 0 }); e.x = P.x + dx; e.y = findFloor(e.x, P.y - 20); e.champ = e.rare = 0; e.mods = null; e.hp = e.maxhp = 400; e.stun = 1.5; enemies.push(e); } });
  await wait(700);
  await both(() => { aimMouse = false; P.face = 1; P.grit = 100; });
  await b.evaluate(() => key('2'));
  await wait(140);
  await a.evaluate(() => { window.__draw = 1; key('j', 900); });
  await wait(1100);
  await a.screenshot({ path: file });
  console.log(path.basename(file), errs.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 2).join(' | ').slice(0, 300));
  await browser.close();
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const want = process.argv.slice(2);
  for (const [name, s] of Object.entries(S)) {
    if (want.length && !want.some(w => name.startsWith(w + '-') || name === w)) continue;
    if (s.coop) { await together(path.join(OUT, name + '.png')); continue; }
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
        if (s.kesh) {
          /* the night the walls fell, from its sixth act: everything you have been lent, and the gate ahead */
          $('#title').hidden = true;
          TitleStage.stop();
          KESH.skills = ['off', 'exe', 'feast', 'wing', 'hem', 'slam', 'bell', 'hound'];
          syncTree();
          enemies = [];
          P.x = 118 * T;
          P.y = findFloor(P.x, 100);
          P.equip.weapon = keshItem('The Unpaid Debt');
          P.equip.weapon.gift = 1;
          P.equip.helm = keshItem("The Hound's Jaw");
          KESH.power = KP.power[2];
          calcStats();
          keshAct(s.kesh);
          const st = document.createElement('style');
          st.textContent = '#coach,#lesson,#toast,#epi,.deed,#prompt,#dpsm{display:none!important}';
          document.head.append(st);
          return;
        }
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
          if (s.at === 'stall') return L.stalls[0] && [L.stalls[0].x / T - 2.4, L.stalls[0].y / T];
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
        st.textContent = '#coach,#lesson,#toast,#epi,.deed,#prompt,#bossname,#dpsm,#spN{display:none!important}';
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
})().catch(e => {
  console.error(e);
  process.exit(1);
});
