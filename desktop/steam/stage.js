'use strict';
/* Sets a scene for the store's pictures (shots.js) and film (trailer.js): the real game on a stepped clock, with the hero,
   his gear and his foes put where the scene wants them.
     lv level · at [x, y] tiles, 'shrine' or 'stall' · flat n: the first n flat tiles · boss 1 · cabin 1 · kesh act of the prologue
     lvl · gear 1 to 4 · set, screen: code run once · folk 1: keep the level's own people */
const path = require('path');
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
/* runs in the page */
function dress([HELP, s]) {
  (0, eval)(HELP);
  const draw = render,
    frame3 = Render.frame;
  /* undrawn, the camera still moves: what is on screen is what the foes go by */
  const eye = () => { camR.x = Math.round(camClampX(cam.x)); camR.y = Math.round(camClampY(cam.y)); };
  window.__draw = on => { render = on ? draw : eye; Render.frame = on ? frame3 : () => {}; };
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
  if (s.boss) enemies = enemies.filter(e => e.boss || e.state === 'prop');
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
}
async function stage(page, s) {
  await page.addScriptTag({ path: path.join(__dirname, '../../tools/balance/clock.js') });
  return page.evaluate(dress, [HELP, s]);
}
module.exports = { stage, HELP };
