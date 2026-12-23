/* Films the short clips the game shows of its own moves (art/clips/<id>.webp, listed in src/data/clips.js).
     node tools/clips/film.js [id id …]        all of them, or only these
   Every clip is a small scene acted out in the real game on a stepped clock, so it can be filmed again after any change to
   the fighting or the art. Needs playwright (npm i playwright) and ffmpeg. A strip holds its frames side by side, 400×240
   each; ui/memory.js (ArtClip) plays them. */
const fs = require('fs'),
  path = require('path'),
  { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'),
  OUT = path.join(ROOT, 'art/clips'),
  LIST = path.join(ROOT, 'src/data/clips.js');
const chromium = (() => {
  for (const p of ['playwright', '/home/claude/.npm-global/lib/node_modules/playwright']) try { return require(p).chromium; } catch (e) {}
  throw new Error('npm i playwright');
})();
const MIME = { js: 'application/javascript', html: 'text/html', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', json: 'application/json', ogg: 'audio/ogg', svg: 'image/svg+xml', woff2: 'font/woff2' };

/* ---------- the scenes ----------
   at      where the hero stands (tiles), in the Quiet Fields unless `lvl` says otherwise
   set     run once: who is there, what he carries
   ev      [second, what happens]
   cut     [from, to] seconds that are kept      fps
   off     where the picture sits against the hero, in game pixels (it is 240×144 of them)
   zoom    closer: 1.3 shows 185×111 of them */
const FILE = (n, a, b, hp = 60, t = 'ghoul') => `for(let i=0;i<${n};i++) foe('${t}', ${a}+i*${b}, {hp:${hp},maxhp:${hp}});`;
const SCENES = {
  hem: { set: `arts(['hem']); ${FILE(4, 62, 26, 24)}`, ev: [[0.35, `key('1')`]], cut: [0.1, 1.7], off: [62, 0] },
  slam: { set: `arts(['slam']); ${FILE(3, 60, 20)} ${FILE(2, 126, 20)}`, ev: [[0.3, `key('1')`], [1.35, `key('j')`]], cut: [0.1, 2.0], off: [56, -14] },
  iai: { set: `arts(['iai']); ${FILE(4, 50, 24, 40)}`, ev: [[0.35, `key('1')`]], cut: [0.1, 1.9], off: [62, 0] },
  bell: { set: `arts(['bell']); ${FILE(3, 46, 22, 90)} ${FILE(2, -44, -24, 90)}`, ev: [[0.3, `key('1')`], [1.35, `key('j')`], [1.75, `key('j')`], [2.1, `key('j')`]], cut: [0.1, 2.6], off: [14, -16] },
  teth: { set: `arts(['teth']); ${FILE(3, 84, 24, 90)}`, ev: [[0.35, `key('1')`], [1.05, `key('j')`]], cut: [0.1, 1.8], off: [52, 0], zoom: 1.3 },
  hound: { set: `arts(['hound']); P.rage=100; ${FILE(4, 66, 22, 90)}`, ev: [[0.25, `key('1')`], [0.9, `hold('d',0.7)`], [1.1, `hold('j',1.6)`]], cut: [0.1, 2.8], off: [64, -6] },
  finish: { set: `${FILE(1, 62, 30, 100)} ${FILE(1, 104, 30, 100)} ${FILE(1, 146, 30, 100)} enemies.forEach(e=>{ e.hp=9; e.stun=4; });`, ev: [[0.5, `key('j')`], [0.85, `key('j')`], [1.2, `key('j')`]], cut: [0.1, 1.9], off: [70, 0], zoom: 1.2, follow: 1 },
  white: { set: `foe('ghoul', 34, {hp:300,maxhp:300,atkCd:0});`, ev: [[0.1, `const e=enemies[0]; e.x=P.x+30; e.vx=0; e.state='wind'; e.st=0.42; e.face=-1; e._wAt=0;`], [0.36, `key('j')`]], cut: [0, 1.2], off: [14, 0], zoom: 1.3 },
  red: { set: `foe('footman', 40, {hp:300,maxhp:300,atkCd:0});`, ev: [[0.12, `const e=enemies[0]; e.x=P.x+36; e.vx=0; e.state='wind'; e.st=0.6; e.face=-1; e._wAt=0;`], [0.62, `hold('d',0.2);key('Shift')`], [1.15, `P.face=-1;hold('a',0.05);key('j')`], [1.45, `key('j')`]], cut: [0, 1.9], off: [14, 0], zoom: 1.3 },
  toss: { set: `wield('Great Hammer'); foe('ghoul', 34, {hp:10,maxhp:200}); ${FILE(3, 96, 18, 200)}`, ev: [[0.15, `key('j')`]], cut: [0, 1.7], off: [56, -4], zoom: 1.3 },
  plunge: { set: `${FILE(4, 34, 18, 60)}`, ev: [[0.1, `hold('d',0.42);hold(' ',0.3)`], [0.62, `hold('s',0.5);key('j')`]], cut: [0, 1.6], off: [50, 8], follow: 1 },
  pair: { set: `wield('Arming Sword','Arming Sword'); ${FILE(3, 34, 20, 120)}`, ev: [[0.15, `hold('j',1.6)`]], cut: [0, 1.7], off: [36, 0], zoom: 1.3 },
  wheat: { at: [49.3, 28], folk: 1, ev: [[0.3, `key('j')`]], cut: [0.1, 4.1], fps: 7, off: [76, -8] },
  cart: { at: [111, 21], folk: 1, ev: [[0.9, `key('j')`]], cut: [0.8, 3.6], fps: 8, off: [66, 14], follow: 1 },
  shade: { set: `brands(['shade']); ${FILE(3, 24, 22, 120)}`, ev: [[0.25, `hold('d',0.25);key('Shift')`], [0.75, `P.face=-1;hold('a',0.05);key('j')`], [1.1, `key('j')`]], cut: [0.1, 1.9], off: [40, 0], zoom: 1.3 },
  thou: { set: `brands(['thou']); ${FILE(3, 36, 22, 200)}`, ev: [[0.1, `hold('j',1.3)`]], cut: [0, 2.3], off: [42, -6], zoom: 1.3 },
  still: { real: 1, set: `brands(['still']);`, ev: [[0, `STILL.up=false; STILL.t=0;`], [1.35, `eProj({type:'arrow',x:P.x+130,y:P.y-15,vx:-230,vy:0,dmg:5,r:3,life:2});`]], cut: [0.1, 2.7], off: [34, 0], zoom: 1.3 },
  last: { real: 1, set: `brands(['last']); ${FILE(3, 60, 22, 100)}`, ev: [[0.3, `P.inv=0; hurtPlayer(9999, enemies[0])`], [1.3, `hold('d',0.4)`], [1.6, `hold('j',1)`]], cut: [0.1, 3.4], fps: 10, off: [36, -4], zoom: 1.3 },
  parry: { set: `wield('Arming Sword','Buckler'); foe('footman', 40, {hp:300,maxhp:300});`, ev: [[0.1, `const e=enemies[0]; e.x=P.x+34; e.vx=0; e.state='wind'; e.st=0.5; e.face=-1; e._wAt=0;`], [0.5, `hold('k',0.35)`], [0.6, `parry(enemies[0])`], [1.0, `key('j')`]], cut: [0, 1.7], off: [14, 0], zoom: 1.3 },
  wing: { at: [96, 23], set: `P.skills.add('wing'); P.airJ=1;`, ev: [[0.2, `hold('d',1.5);hold(' ',0.3)`], [0.62, `hold(' ',0.3)`]], cut: [0.1, 1.8], off: [40, -24], follow: 1 },
  claw: { in: [15, 5, 9, 13, 17], at: 'wall', set: `P.skills.add('claw');`, ev: [[0.15, `hold('d',2.2);hold(' ',0.3)`], [0.75, `hold(' ',0.2)`], [1.2, `hold(' ',0.2)`], [1.65, `hold(' ',0.2)`]], cut: [0.1, 2.3], off: [10, -30], follow: 1 },
  kneel: { lvl: 2, boss: 1, at: [20, 16], ev: [[0.1, `B.x=P.x+40; B.face=-1; B.hp=B.maxhp*0.05; kneel(B)`], [1.3, `key('f')`]], cut: [0.1, 3.0], off: [22, -14], zoom: 1.2 },
  guard: { lvl: 2, boss: 1, at: [20, 16], ev: [[0.2, `B.x=P.x+46; B.guard=1; hold('j',0.9)`], [1.35, `bossSetOpen(B,1.4)`], [1.45, `hold('j',1.1)`]], cut: [0.1, 2.7], off: [30, -16] },
};

/* ---------- places and screens: one picture each ----------
   ui   the part of a 960×540 screen to keep, [x, y, width]      wide   any part of it, [x, y, width, height], kept in its own shape
   late   run just before the picture is taken */
const KIT = `const G=(s,n)=>{ for(let i=0;i<60;i++){ const it=genItem(14,n||[0,1,2,3,1,0],0,s); if(!s||it.slot===s) return it; } }; P.equip.helm=G('helm'); P.equip.gloves=G('gloves'); P.equip.boots=G('boots'); P.equip.ring=G('ring'); P.equip.amulet=G('amulet'); P.bag=[]; for(let i=0;i<14;i++) P.bag.push(genItem(14,[1,3,3,2,1,0],0)); P.lvl=20; calcStats();`;
const CABIN = (x, dx = 0) => ({ cabin: 1, at: [x, 15], cut: [0.4, 0.42], off: [dx, -26] });
Object.assign(SCENES, {
  'at-altar': CABIN(26.4, 26),
  'at-tengu': CABIN(31.6, 22),
  'at-wheel': CABIN(36.6, -6),
  'at-stash': CABIN(5.6, 22),
  'at-map': CABIN(19.6, 22),
  'at-spire': CABIN(23.6, 22),
  'at-bell': CABIN(37.6, 18),
  'at-shop': { in: [3, 5, 9], at: 'shop', cut: [0.4, 0.42], off: [16, -8] },
  'at-stone': { in: [3, 15, 21, 5], at: 'stone', cut: [0.4, 0.42], off: [14, -8] },
  'at-shrine': { in: [5, 3, 9, 13], at: 'shrine', cut: [0.4, 0.42], off: [14, -8] },
  'at-chest': { lvl: 5, set: `chests=[{x:P.x+34,y:P.y,tier:1,open:false,t:0}];`, cut: [0.4, 0.42], off: [18, 0], zoom: 1.3 },
  officer: { set: `const b=foe('ghoul',74,{officer:'banner'}); foe('ghoul',44); foe('pikeman',100); foe('ghoul',120); enemies.forEach(e=>{ e.stun=0; e.spd=0; });`, cut: [0.3, 0.32], off: [56, 0], zoom: 1.2 },
  'ui-bag': { set: KIT, open: `toggleInv(true)`, ui: [40, 60, 600], cut: [0.4, 0.42] },
  'ui-boon': { set: ``, open: `boonRoll({id:'crows'},'seek')`, ui: [150, 90, 660], cut: [4.4, 4.42] },
  'ui-chest': { set: KIT, open: `showCase(1,14,genItem(14,[0,0,0,1,0,0],0))`, ui: [140, 150, 640], cut: [2.2, 2.22] },
  /* the whole foot of the screen, with numbers on it for the guide to talk about */
  'ui-hud': { set: `P.lvl=9; P.gold=1840; P.potions=3; arts(['hem','iai','bell']); P.life=P.stats.life*0.74; P.grit=62; P.xp=xpNext(9)*0.6; enemies=[];`, open: `P.life=P.stats.life*0.74; hud.hidden=false; document.querySelector('#lesson').style.display='none';`, late: `const st=document.querySelector('#stage'), o=st.getBoundingClientRect(), num=(n,s,x,y)=>{ const r=document.querySelector(s).getBoundingClientRect(), d=document.createElement('div'); d.textContent=n; d.style.cssText='position:absolute;z-index:99;width:19px;height:19px;border-radius:50%;background:#e8dcc0;color:#1a0d0c;font:700 13px/19px Georgia,serif;text-align:center;box-shadow:0 0 0 2px #0d090a;left:'+(r.left-o.left+r.width*x-9.5)+'px;top:'+(r.top-o.top+r.height*y-9.5)+'px'; st.append(d); }; num(1,'.orb.life',0.95,0.02); num(2,'#belt i:nth-child(2)',1.05,-0.12); num(3,'#belt .lives',0.5,-0.14); num(4,'#abar .ab:nth-child(2)',0.5,0); num(5,'.purse',0.14,0.02); num(6,'#rolls',-0.42,0.5); num(7,'.orb.grit',0.95,0.02); num(8,'#xp',0.72,0.3);`, wide: [12, 412, 936, 122], cut: [0.6, 0.62] },
  'ui-hud-touch': { touch: 1, set: `P.lvl=9; P.gold=1840; P.potions=3; arts(['hem','iai','bell']); P.life=P.stats.life*0.74; P.grit=62; P.xp=xpNext(9)*0.6; enemies=[];`, open: `P.life=P.stats.life*0.74; hud.hidden=false; document.querySelector('#lesson').style.display='none';`, late: `{ const st=document.querySelector('#stage'), o=st.getBoundingClientRect(), num=(n,s,x,y)=>{ const e=typeof s==='string'?document.querySelector(s):s; if(!e) throw new Error('no '+s); const r=e.getBoundingClientRect(), d=document.createElement('div'); d.textContent=n; d.style.cssText='position:absolute;z-index:99;width:22px;height:22px;border-radius:50%;background:#e8dcc0;color:#1a0d0c;font:700 15px/22px Georgia,serif;text-align:center;box-shadow:0 0 0 2px #0d090a;left:'+(r.left-o.left+r.width*x-11)+'px;top:'+(r.top-o.top+r.height*y-11)+'px'; st.append(d); }, mt=l=>[...document.querySelectorAll('.mtb')].find(b=>b.querySelector('.l')&&b.querySelector('.l').textContent===l); num(1,'.orb.life',0.05,0.1); num(2,mt('drink'),0.05,0.15); num(3,'#belt .lives',0.5,0.5); num(4,'.mtb[data-id=s1]',0.05,0.1); num(5,'.purse',-0.05,0.5); num(6,'#rolls',-0.95,0.5); num(7,'.orb.grit',0.95,0); num(8,'#xp',1.05,0.5); }`, wide: [0, 0, 844, 390], cut: [0.6, 0.62] },
  'ui-tree': { set: `P.lvl=20; for (const id of ['grave-slam','hemorrhage','the-hound','headsman','iaid']) for (let i=0;i<6 && !tHas(id);i++) { const p=treePath(id); if(!p||!p.length||!treeTake(p[0])) break; }`, open: `openTree()`, ui: [180, 60, 600], cut: [0.6, 0.62] },
});

const HELP = `
  window.__rel = [];
  window.press = (k, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true }));
  window.hold = (k, s) => { press(k, true); __rel.push([time + s, k]); };
  window.key = k => hold(k, 0.06);
  window.relK = () => { __rel = __rel.filter(([t, k]) => (time >= t ? (press(k, false), false) : true)); };
  window.foe = (t, dx, o) => { const e = mkEnemy({ x: (P.x + dx) / T, y: P.y / T, t, guard: 0 }); e.x = P.x + dx; e.y = findFloor(e.x, P.y - 20); e.champ = 0; e.rare = 0; e.mods = null; e.atkCd = 9; Object.assign(e, o || {}); enemies.push(e); return e; };
  window.arts = l => { P.skills = new Set(['off', 'exe', ...l]); syncArts(); P.arts = l.concat([null, null, null, null]).slice(0, 4); P.grit = 100; };
  window.brands = l => { P.skills = new Set(['off', 'exe', ...l]); };
  window.wield = (a, b) => { P.equip.weapon = mkBase(a); P.equip.off = b ? mkBase(b) : null; calcStats(); };
`;

(async () => {
  const want = process.argv.slice(2).filter(a => SCENES[a]);
  fs.mkdirSync(OUT, { recursive: true });
  const list = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8').replace(/^[\s\S]*?window\.CLIPS = /, '').replace(/;\s*$/, '')) : {};
  for (const id of want.length ? want : Object.keys(SCENES)) {
    const S = { ev: [], ...SCENES[id] },
      fps = S.fps || 12,
      browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] }),
      page = await (await browser.newContext(S.touch ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 960, height: 540 }, deviceScaleFactor: S.wide ? 2 : 1 })).newPage(),
      errs = [];
    page.on('pageerror', e => errs.push(String(e)));
    await page.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      const p = path.join(ROOT, decodeURIComponent(u.pathname));
      return fs.existsSync(p) ? r.fulfill({ body: fs.readFileSync(p), contentType: MIME[p.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    });
    await page.goto('http://game.local/index.html' + (S.touch ? '?touch=1' : ''));
    await page.waitForFunction(() => typeof mode !== 'undefined' && mode === 'title', null, { timeout: 60000 });
    await page.addScriptTag({ path: path.join(__dirname, 'clock.js') });
    await page.evaluate(
      ([HELP, S]) => {
        (0, eval)(HELP);
        const still = render;
        render = () => {}; /* nothing is drawn until the scene is set: a picture costs a second here */
        const frame3 = Render.frame;
        Render.frame = () => {};
        window.__draw = on => { render = on ? still : () => {}; Render.frame = on ? frame3 : () => {}; };
        newGame();
        P.lent = null;
        KESH.on = false;
        SC.queue = [];
        for (let i = 0; i < 5 && SC.on; i++) { SC.onEnd = null; sceneClose(); }
        cut = null;
        $('#title').hidden = true;
        for (const id of Object.keys(STORY)) seenIntro['mg:' + id] = 1;
        saveGame = () => {};
        Object.assign(META, { clears: 1, cleared: [0], tour: 1, cabSeen: ['altar', 'slots', 'tengu'] });
        toast = () => {};
        mode = 'play';
        /* a named spot: the first place of that kind in the levels named by `in`, whatever map they happen to get */
        const spot = k => {
          if (k === 'shop') return L.stalls[0] && [L.stalls[0].x / T - 1.6, L.stalls[0].y / T];
          if (k === 'stone') return L.stones[0] && [L.stones[0].x / T - 1.6, L.stones[0].y / T];
          if (k === 'shrine') return L.shrines[0] && [L.shrines[0].x / T - 1.6, L.shrines[0].y / T];
          const solid = (x, y) => tileAt(x, y) === 1,
            air = (x, y) => tileAt(x, y) === 0,
            all = (n, f) => [...Array(n)].every((_, i) => f(i));
          for (let y = 6; y < L.h - 2; y++)
            for (let x = 8; x < L.w - 14; x++) {
              if (k === 'wall' && all(4, i => solid(x + i, y) && air(x + i, y - 1)) && all(6, i => solid(x + 4, y - 1 - i) && air(x + 2, y - 1 - i) && air(x + 3, y - 1 - i))) return [x + 1.6, y];
            }
        };
        let at = null;
        for (const lv of S.cabin ? [CABIN_IDX] : S.in || [S.lvl || 1])
          for (let v = 0; v < 6 && !at; v++) {
            lvlIdx = lv;
            LVVAR = { idx: lv, v, ngp: 0 };
            loadLevel(lv, { noSave: true });
            at = typeof S.at === 'string' ? spot(S.at) : S.at || [34, 30];
          }
        if (!at) throw new Error('no ' + S.at + ' anywhere');
        if (cut) { cut = null; bars(false); }
        mode = 'play';
        const folk = S.folk ? enemies.slice() : [];
        enemies = S.boss ? enemies.filter(e => e.boss) : folk;
        L.locked = false;
        window.B = enemies.find(e => e.boss);
        if (window.B) { B.intro = false; B.hp = B.maxhp = 9e5; B.cd = 9; B.state = 'idle'; }
        P = Object.assign(newPlayer(), { x: at[0] * T, lvl: 12 });
        P.y = findFloor(P.x, at[1] * T - 40);
        P.equip.weapon = mkBase('Arming Sword');
        P.equip.armor = mkFixed({ ...UNIQUES.find(u => u.name === 'Hollowmere Colours') }, 4);
        P.skills = new Set(['off', 'exe']);
        META.mem = ['fields', 'merrow', 'brann', 'gideon'];
        if (typeof FQ !== 'undefined' && FQ) FQ.done = { art: 1, sword: 1 };
        calcStats();
        P.life = P.stats.life;
        P.grit = 100;
        if (!S.real) hurtPlayer = () => {}; /* nobody gets hurt on a film set, and nobody flickers */
        TREE.owner = P;
        P.face = 1;
        aimMouse = false;
        (0, eval)(S.set || '');
        calcStats();
        hud.hidden = true;
        document.querySelector('#coach').style.display = 'none';
        document.querySelector('#bossbar').style.display = 'none';
        cam.x = camClampX(P.x - W * 0.4);
        if (S.open) {
          mode = 'play';
          (0, eval)(S.open);
          return;
        }
        const s = document.createElement('style');
        s.textContent = '#bossname,#cutin,#epi,#toast,#caption,#bars,#prompt,#bark,#combo,#drolls,.deed,#hud{display:none!important}';
        document.head.append(s);
      },
      [HELP, S]
    );
    await page.evaluate(() => { for (let i = 0; i < 30; i++) { stepG(33, 1); P.vx = 0; } });
    const dir = fs.mkdtempSync('/tmp/clip-');
    let t = 0,
      n = 0,
      ei = 0,
      box = null;
    const [a, b] = S.cut,
      dt = 1 / 60;
    while (t < b - 1e-6) {
      const run = [];
      while (ei < S.ev.length && S.ev[ei][0] <= t + 1e-6) run.push(S.ev[ei++][1]);
      const shoot = t >= a - 1e-6 && t >= a + n / fps - 1e-6;
      const at = await page.evaluate(
        ([run, shoot]) => {
          for (const j of run) (0, eval)(j);
          if (shoot) __draw(true);
          stepG(1000 / 60, 1);
          relK();
          if (shoot) __draw(false);
          return [(P.x - camR.x) * 2, (P.y - camR.y) * 2];
        },
        [run, shoot]
      );
      if (shoot) {
        if (S.late) await page.evaluate(late => (0, eval)(late), S.late);
        if (S.wide) box = { x: S.wide[0], y: S.wide[1], width: S.wide[2], height: S.wide[3] };
        else if (S.ui) box = { x: S.ui[0], y: S.ui[1], width: S.ui[2], height: Math.round(S.ui[2] * 0.6) };
        else if (!box || S.follow) {
          const z = S.zoom || 1,
            width = Math.round(480 / z),
            height = Math.round(288 / z),
            x = Math.round(Math.min(960 - width, Math.max(0, at[0] + S.off[0] * 2 - width / 2))),
            y = Math.round(Math.min(540 - height, Math.max(0, at[1] + S.off[1] * 2 - height * 0.74)));
          box = box && S.follow ? { x: Math.round(box.x + (x - box.x) * 0.5), y: Math.round(box.y + (y - box.y) * 0.5), width, height } : { x, y, width, height };
        }
        await page.screenshot({ path: path.join(dir, String(n).padStart(3, '0') + '.png'), clip: box });
        n++;
      }
      t += dt;
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, '%03d.png'), '-vf', S.wide ? 'scale=1200:-2:flags=area' : `scale=400:240:flags=area,tile=${n}x1`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '72', path.join(OUT, id + '.webp')]);
    list[id] = S.wide ? { n, fps, wide: +(S.wide[2] / S.wide[3]).toFixed(3) } : { n, fps };
    fs.writeFileSync(LIST, `/* written by tools/clips/film.js: how many frames each strip in art/clips holds, and how fast it plays */\nwindow.CLIPS = ${JSON.stringify(list, null, 1)};\n`);
    console.log(id, n, 'frames', Math.round(fs.statSync(path.join(OUT, id + '.webp')).size / 1024) + ' KB', errs.slice(0, 2).join(' | ').slice(0, 300));
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
