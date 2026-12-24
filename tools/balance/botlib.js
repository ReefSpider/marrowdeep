/* A pair of hands that can play any level of Marrowdeep, for tests and for balance. Runs inside the page.
   opts.skill  0 slow and clumsy · 1 an ordinary player · 2 a good one (how fast it reacts, how often it rolls in time, whether it uses arts well) */
(() => {
  const SK = [{ react: .42, roll: .35, art: .25, pot: .3, wait: .3 }, { react: .26, roll: .68, art: .6, pot: .42, wait: .12 }, { react: .14, roll: .93, art: .95, pot: .5, wait: .02 }];
  const down = {}, rnd1 = () => Math.random();
  const K = (k, on) => { if (!!down[k] === !!on) return; down[k] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k, bubbles: true })); };
  const tapQ = []; const tap = (k, t = .07) => { if (down[k]) return; K(k, 1); tapQ.push([k, time + t]); };
  const up = () => { for (const k of Object.keys(down)) K(k, 0); };
  const B = window.BOT = { skill: 1, on: false, st: null, log: [] };
  const danger = {};           /* what we have seen start, and when we will react to it */
  const solidAt = (x, y) => tileAt(Math.floor(x / T), Math.floor(y / T)) === 1;
  const floorBelow = (x, y, n = 9) => { const tx = Math.floor(x / T); let ty = Math.floor(y / T); for (let i = 0; i <= n; i++) { const v = tileAt(tx, ty + i); if (v === 1 || v === 2) return ty + i; if (v === 3 || v === 5) return -1; } return null; };
  let stuck = 0, lastX = 0, lastT = 0, wander = 0, path = null, pathT = -9, goalK = '';
  /* ---- finding the way: a flood over places you can stand, with jumps ---- */
  /* the game's own rules for what can be reached (world.js reachable), kept as a tree so that we can walk it */
  let TR = null, TRk = '';
  function flood(sx, sy) {
    const W_ = L.w, H_ = L.h, g = L.g, tl = (x, y) => (x < 0 || x >= W_ || y < 0 ? 1 : y >= H_ ? 0 : g[y][x]), isPlat = new Set(), wing = has('wing');
    for (const p of L.plats) { const tx0 = Math.floor(p.x / T), n = Math.round(p.w / T); if (p.type === 'crumb') { const ty = Math.floor(p.y / T); for (let i = 0; i < n; i++) isPlat.add(ty * W_ + tx0 + i); } else if (p.type === 'lift') { const a = Math.round(p.y1 / T), b = Math.round(p.y0 / T); for (let ty = a; ty <= b; ty++) for (let i = 0; i < n; i++) isPlat.add(ty * W_ + tx0 + i); } }
    const floorish = (x, y) => { const v = tl(x, y); return v === 1 || v === 2 || isPlat.has(y * W_ + x); }, open = (x, y) => tl(x, y) !== 1, idx = (x, y) => y * W_ + x, st = new Uint8Array(W_ * H_);
    for (let y = 2; y < H_; y++) for (let x = 0; x < W_; x++) if (floorish(x, y) && open(x, y - 1) && open(x, y - 2) && tl(x, y - 1) !== 5 && tl(x, y - 1) !== 3) st[idx(x, y)] = 1;
    const col = (x, a, b) => { for (let y = Math.min(a, b); y <= Math.max(a, b); y++) if (!open(x, y)) return false; return true; };
    const prev = new Int32Array(W_ * H_).fill(-2), q = []; let s0 = null;
    for (let d = 0; d < 5 && !s0; d++) for (const xx of [sx - d, sx + d]) for (let yy = sy - 1; yy <= sy + 2; yy++) if (!s0 && xx >= 0 && xx < W_ && yy < H_ && yy > 0 && st[idx(xx, yy)]) s0 = [xx, yy]; if (!s0) return null;
    prev[idx(...s0)] = -1; q.push(idx(...s0));
    for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W_, y = (i / W_) | 0; const push = (a, b) => { const j = idx(a, b); if (prev[j] === -2 && st[j]) { prev[j] = i; q.push(j); } };
      const up = wing ? 7 : 4; for (let ty = Math.max(2, y - up); ty <= Math.min(H_ - 1, y + 14); ty++) { const dy = y - ty, md = dy >= 4 ? (wing ? 4 : 2) : dy === 3 ? 3 : dy >= 1 ? 4 : dy === 0 ? 5 : Math.min(8, 5 + Math.floor(-dy * .5));
        for (let k = 1; k <= md * 2 + 1; k++) { const tx = x + (k % 2 ? 1 : -1) * (k >> 1); if (tx < 0 || tx >= W_ || (tx === x && ty === y)) continue; const j = idx(tx, ty); if (!st[j] || prev[j] !== -2) continue; const d = Math.sign(tx - x); let ok = true;
          if (dy > 0) { if (!col(x, ty - 2, y - 1)) continue; for (let cx = x; cx !== tx && ok; cx += d) if (!open(cx + d, ty - 1) || !open(cx + d, ty - 2)) ok = false; } else if (dy === 0) { const hop = Math.abs(tx - x) > 1; for (let cx = x; cx !== tx && ok; cx += d) { if (!open(cx + d, y - 1) || !open(cx + d, y - 2)) ok = false; if (hop && (!open(cx, y - 3) || !open(cx + d, y - 3))) ok = false; } } else { for (let cx = x; cx !== tx && ok; cx += d) if (!open(cx + d, y - 1) || !open(cx + d, y - 2)) ok = false; for (let yy = y - 2; yy < ty && ok; yy++) { if (!open(tx, yy)) ok = false; else if (yy >= y && floorish(tx, yy)) ok = false; } }
          if (ok) push(tx, ty); } }
      if (tl(x, y) === 2 || isPlat.has(i)) for (let yy = y + 1; yy < H_; yy++) { if (st[idx(x, yy)]) { push(x, yy); break; } if (!open(x, yy)) break; } }
    return { prev, W_, s0 };
  }
  function findPath(gx, gy) {
    const sx = Math.floor(P.x / T); let sy = floorBelow(P.x, P.y - 2, 14); if (sy == null || sy < 0) sy = Math.round(P.y / T);
    const F = flood(sx, sy); if (!F) return null; let best = -1, bd = 1e9; for (let i = 0; i < F.prev.length; i++) if (F.prev[i] !== -2) { const d = Math.abs(i % F.W_ - gx) + Math.abs(((i / F.W_) | 0) - gy) * 1.5; if (d < bd) { bd = d; best = i; } }
    const out = []; for (let i = best; i >= 0; i = F.prev[i]) out.unshift([i % F.W_, (i / F.W_) | 0]); out.end = bd; return out;
  }
  function goTo(gx, gy, k) {
    if (k !== goalK || time - pathT > 1.6 || !path || !path.length) { path = findPath(gx, gy); pathT = time; goalK = k; }
    let dir = Math.sign(gx * T + 8 - P.x), jump = false, drop = false;
    if (path && path.length > 1) {
      const px = P.x / T - .5, py = P.y / T; let i = 0, bd = 9; path.forEach(([x, y], j) => { const d = Math.abs(x - px) + Math.abs(y - py) * 1.2; if (d <= bd) { bd = d; i = j; } });
      const n = path[Math.min(path.length - 1, i + 1)], n2 = path[Math.min(path.length - 1, i + 2)]; const dx = n[0] - px; dir = Math.abs(dx) > .3 ? Math.sign(dx) : Math.sign(n2[0] - px) || dir;
      if (n[1] < py - 1.1 || (n[1] === Math.round(py) && Math.abs(n[0] - px) > 1.7)) jump = true; if (n[1] > py + .5 && Math.abs(dx) < .8 && tileAt(Math.floor(P.x / T), Math.round(py)) === 2) drop = true;
    }
    return { dir, jump, drop };
  }
  let holdJump = 0, rollAt = 0, nextAct = 0;
  function step() {
    for (let i = tapQ.length - 1; i >= 0; i--) if (time >= tapQ[i][1]) { K(tapQ[i][0], 0); tapQ.splice(i, 1); }
    const S = SK[B.skill];
    /* screens */
    if (mode !== 'play') { for (const k of ['a', 'd', 'j', 's', ' ']) K(k, 0); screens(); return; }
    if (P.dead) return;
    aimMouse = false; B.st.t += 1 / 60;
    const life = P.life / P.stats.life; B.st.low = Math.min(B.st.low, life);
    if (life < S.pot && P.potions > 0 && !(B.potAt > time)) { B.potAt = time + 2.2; tap('q'); B.st.pots++; }
    /* put on what is better, spend points */
    if (!(B.gearAt > time)) { B.gearAt = time + 3; dress(); }
    const foes = enemies.filter(e => !e.dead && !e.intro && !e.friendly && Math.abs(e.y - P.y) < 150 && Math.abs(e.x - P.x) < 420);
    foes.sort((a, b) => Math.hypot(a.x - P.x, (a.y - P.y) * 1.4) - Math.hypot(b.x - P.x, (b.y - P.y) * 1.4)); const f = foes.find(e => e.state !== 'hide' && e.state !== 'buried' && !(e.type === 'crow' && e.state === 'perch') && e.type !== 'debtor'); const boss = enemies.find(e => e.boss && !e.dead);
    /* a blow on its way: roll through it, if we noticed */
    let threat = null; for (const e of foes) { const w = e._tele || FOE_WIND.has(e.state) || e.state === 'charge' || e.state === 'swoop' || e.state === 'dive'; if (!w) { e._bs = null; continue; } if (!e._bs) e._bs = { at: time + S.react * (.7 + rnd1() * .6), go: rnd1() < S.roll }; const reach = e.boss ? 120 : e.type === 'rider' ? 90 : 62; if (e._bs.go && time > e._bs.at && Math.abs(e.x - P.x) < reach && Math.abs(e.y - P.y) < 70) threat = e; }
    for (const p of projs) if (p.from !== 'p') { const dx = p.x - P.x; if (Math.abs(dx) < 60 && Math.abs(p.y - P.y + 14) < 24 && Math.sign(p.vx) === -Math.sign(dx)) { if (!p._bs) p._bs = { go: rnd1() < S.roll * .8 }; if (p._bs.go) threat = p; } }
    if (threat && P.dash <= 0 && (P.rolls == null || P.rolls >= 1) && !(rollAt > time)) { rollAt = time + .35; const d = Math.sign(threat.x - P.x) || 1, clear = !solidAt(P.x + d * 60, P.y - 10); K('a', 0); K('d', 0); K(d * (clear ? 1 : -1) > 0 ? 'd' : 'a', 1); tap('Shift'); B.st.rolls++; threat._bs.go = false; return; }
    /* what we want */
    const it = interact && interact.o; if (it && P.onGround && time > nextAct && (!f || Math.abs(f.x - P.x) > 90)) { if (chests.includes(it) || (it === L.exit && !L.locked) || (it.item) || it === L.relic) { nextAct = time + .8; interact.act(); return; } }
    let tx = null, ty = null, k = '';
    const ch = chests.find(c => !c.open && !c.falling && !c.secret && !(c._no) && Math.abs(c.x - P.x) < 500);
    const near = f && Math.abs(f.x - P.x) < 230 && Math.abs(f.y - P.y) < 80;
    if (near || (boss && f)) { tx = f.x / T; ty = f.y / T; k = 'foe'; }
    else if (L.finalArena && L.finalArena.state === 1) { tx = L.finalArena.ox + 13; ty = L.finalArena.oy + 14; k = 'wait'; }
    else if (ch) { tx = ch.x / T; ty = ch.y / T; k = 'chest' + chests.indexOf(ch); if (!ch._t) ch._t = time; if (time - ch._t > 25) ch._no = 1; }
    else if (L.exit) { tx = L.exit.x; ty = L.exit.y; k = 'exit'; }
    let g = tx == null ? { dir: 0 } : k === 'foe' ? { dir: Math.sign(f.x - P.x) || 1 } : goTo(Math.floor(tx), Math.floor(ty), k);
    const dx = f ? f.x - P.x : 999, dy = f ? f.y - P.y : 0, reach = 40 + (f ? f.w / 2 : 0);
    let mv = g.dir, atk = false;
    /* it looks where it steps: jumps where the floor ends, presses again over nothing, and does not roll into a hole */
    const hole = x => { const c = Math.floor(x / T); for (let y = Math.floor((P.y - 2) / T); y < Math.min(L.h, Math.floor(P.y / T) + 7); y++) { const v = tileAt(c, y); if (v === 1 || v === 2) return false; } return true; };
    if (k === 'foe') {
      if (Math.abs(dy) > 46 && !f.fly) { const q = goTo(Math.floor(f.x / T), Math.floor(f.y / T), 'foe'); mv = q.dir; g = q; }
      if (Math.abs(dx) < reach && Math.abs(dy) < 52) { atk = true; mv = Math.abs(dx) < 16 ? 0 : 0; if (P.face !== Math.sign(dx) && Math.abs(dx) > 4) mv = Math.sign(dx); }
      if (f.fly && Math.abs(dx) < 60 && dy < -40 && P.onGround && rnd1() < .05) { holdJump = time + .25; }
      /* a boss with his guard up: wait for the opening with grit, poke to fill it */
      if (f.boss && f.guard > 0 && P.grit > 90 && rnd1() < .6) atk = false;
      /* arts */
      if (!(B.artAt > time)) { B.artAt = time + .25; if (rnd1() < S.art * .5) useArt(f, foes, dx, dy); }
    }
    if (atk && rnd1() < S.wait * .2) atk = false;
    if (f && f.boss && mv && (P.onGround ? hole(P.x + mv * 16) || hole(P.x + mv * 8) : hole(P.x) || hole(P.x + mv * 12))) g = { ...g, jump: true };
    if (f && f.boss && !P.onGround && hole(P.x)) { atk = false; if (!mv) mv = P.face; }
    K('d', mv > 0); K('a', mv < 0); K('j', atk);
    if (g.jump && P.onGround && !(holdJump > time)) holdJump = time + .34; if (g.jump && !P.onGround && P.vy > 30 && P.airJ > 0) { K(' ', 0); holdJump = time + .3; }
    K('s', !!g.drop); if (g.drop && P.onGround) tap(' ');
    /* not getting anywhere */
    if (time - lastT > 1) { if (Math.abs(P.x - lastX) < 10 && mv && !atk) { stuck++; if (stuck > 1) { holdJump = time + .35; path = null; } if (stuck > 5) { B.st.stuck++; stuck = 0; unstick(); } } else stuck = 0; lastX = P.x; lastT = time; }
    if (P.hitWall && mv && P.onGround) holdJump = time + .3;
    /* a held key jumps once: standing with it down means it has to be let go first */
    if (P.onGround && down[' ']) { if ((B.sj = (B.sj || 0) + 1) > 5) { K(' ', 0); B.sj = 0; return; } } else B.sj = 0;
    K(' ', holdJump > time);
  }
  function unstick() { const cx = Math.round(P.x / T - .5), cy = Math.round(P.y / T); B.sx = cx; B.sy = cy; if (!B['m' + lvlIdx]) { B['m' + lvlIdx] = 1; let m = '\n'; for (let y = Math.max(0, cy - 13); y < Math.min(L.h, cy + 6); y++) { let r = ''; for (let x = cx - 22; x < cx + 24; x++) r += x === cx && y === cy - 1 ? 'P' : path && path.some(q => q[0] === x && q[1] === y) ? '*' : '.#=^~!'[tileAt(x, y)] || '?'; m += r + '\n'; } B.map = m; } else B.map = '';  /* carry him a few tiles further along the way, and say so */ if (path && path.length > 3) { const p = path[Math.min(path.length - 1, 8)]; P.x = p[0] * T + 8; P.y = p[1] * T; P.vx = P.vy = 0; } else if (L.exit) { const d = Math.sign(L.exit.x * T - P.x); P.x += d * 5 * T; P.y = findFloor(P.x, Math.max(2 * T, P.y - 60)); } B.log.push(`${LEVELS[lvlIdx].id} stuck at ${B.sx},${B.sy} -> ${Math.round(P.x / T)},${Math.round(P.y / T)} goal ${goalK} ${B.map || ''}`); }
  function useArt(f, foes, dx, dy) {
    const close = foes.filter(e => Math.abs(e.x - P.x) < 95 && Math.abs(e.y - P.y) < 60).length, line = foes.filter(e => Math.sign(e.x - P.x) === Math.sign(dx) && Math.abs(e.x - P.x) < 190 && Math.abs(e.y - P.y) < 40).length;
    const open = !f.boss || !(f.guard > 0); const ok = id => P.arts.includes(id) && artReady(id) === '';
    const go = id => { P.face = Math.sign(dx) || P.face; tap(String(P.arts.indexOf(id) + 1), .3); B.st.arts[id] = (B.st.arts[id] || 0) + 1; };
    if (ok('hound') && (close > 2 || f.boss)) return go('hound'); if (ok('bell') && close > 3) return go('bell'); if (!open) return;
    if (ok('hem') && line > 1 || ok('hem') && f.boss) return go('hem'); if (ok('iai') && (line > 1 || f.boss) && Math.abs(dx) < 130) return go('iai'); if (ok('slam') && (close > 1 || f.boss) && Math.abs(dx) < 120) return go('slam'); if (ok('hem') && P.grit > 80 && Math.abs(dx) < 180) return go('hem'); if (ok('iai') && P.grit > 80 && Math.abs(dx) < 100) return go('iai');
  }
  /* wear what is better, by the game's own sheet damage and life; take Marrow points on the nearest Brands and life */
  function score() { return sheetDps().total * Math.sqrt(effLife(P.stats)); }
  function dress() {
    if (!P.bag) return; for (let i = P.bag.length - 1; i >= 0; i--) { const it = P.bag[i]; if (!it || !it.slot || it.junk) continue; if (typeof canWear === 'function' && !canWear(it)) continue; const slot = it.slot === 'weapon' ? 'weapon' : it.slot === 'ring' ? 'ring' : it.slot; if (!(slot in P.equip) && slot !== 'ring') continue;
      const key = slot === 'ring' && !('ring' in P.equip) ? (P.equip.ring1 ? 'ring2' : 'ring1') : slot, was = P.equip[key], off = P.equip.off, a = score(); if (it.slot === 'weapon' && it.base.h === 0) continue; P.equip[key] = it; if (it.slot === 'weapon' && it.base.h === 2) P.equip.off = null; calcStats(); if (score() > a * 1.02) { P.bag.splice(i, 1); if (was) P.bag.push(was); if (it.slot === 'weapon' && it.base.h === 2 && off) P.bag.push(off); B.st.worn++; if (it.slot === 'weapon') B.log.push(`${LEVELS[lvlIdx].id} ${P.lvl}: ${it.name} r${it.rarity} i${it.ilvl}`); } else { P.equip[key] = was; P.equip.off = off; calcStats(); } }
    if (P.bag.length > 18) P.bag.length = 18;
    let guard = 0; while (treeFree() > 0 && guard++ < 6) { const want = ['hemorrhage', 'grave-slam', 'iaid', 'last-breath', 'the-hound', 'headsman', 'funeral-bell', 'stillness'].filter(id => !tHas(id)); let done = false; for (const id of want) { const p = treePath(id); if (!p) continue; /* take the first step of the way there */ if (treeTake(p[0])) { done = true; break; } } if (!done) { const n = TREE.nodes.find(n => n.live && !tHas(n.id) && (treePath(n.id) || []).length === 1); if (!n || !treeTake(n.id)) break; } }
    P.life = Math.min(P.life, P.stats.life);
  }
  function screens() {
    if (mode === 'scene' && SC.on) { sceneEnd && sceneEnd(); return; }
    if (mode === 'case') { if (caseState && caseState.ready) closeCase(caseState.win && !P.equip[caseState.win.slot] ? 'equip' : true); else if (caseState && caseState.t0 != null && caseState.landed === false) land && 0; return; }
    if (mode === 'cut' && cut) { cut = null; bars(false); caption(''); mode = 'play'; return; }
    if (typeof memUp !== 'undefined' && memUp) { takeMemory(memUp.ids[Math.floor(rnd1() * memUp.ids.length)]); return; }
    const way = document.querySelector('#wayScr'); if (way && !way.hidden) { pickWay(['batto', 'kaeshi', 'batto', 'kaeshi'][Math.floor(rnd1() * 4)]); return; }
    if (mode === 'inv') { toggleInv(false); return; }
    if (mode === 'card' || mode === 'pause' || mode === 'map') { B.card = (B.card || 0) + 1; if (B.card % 12) return; const b = [...document.querySelectorAll('.card button, #card button, .screen:not([hidden]) button, #actcard, #journey button')].filter(b => b.offsetParent && !b.disabled); if (b.length) { const w = b.find(x => /climb on|continue|on you go|leave|go on|walk|next|onward/i.test(x.textContent)) || b[0]; w.click(); } else { dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })); } }
  }
  B.fresh = () => (B.st = { t: 0, low: 1, rolls: 0, pots: 0, worn: 0, stuck: 0, arts: {}, hurt: 0, deaths: 0, k0: P.kills, xp0: P.lvl });
  B.step = step; B.up = up; B.dressAll = () => { B.st = B.st || { worn: 0 }; dress(); P.bag = []; };
  /* who does the hurting on our side */
  const de = dmgEnemy; dmgEnemy = function (e, d, ...r) { const l = e.hp; const v = de.call(this, e, d, ...r); const k = Math.max(0, l - Math.max(0, e.hp)); if (k > 0 && B.st) { const lh = e.lastHit && time - e.lastHit.t < .06 ? e.lastHit.cls + (e.lastHit.heavy ? '+' : '') : ''; const st = (new Error().stack || '').split('\n').slice(2).map(q => (q.match(/([\w-]+)\.js/) || [])[1]).filter(q => q && !/hooks|botlib|clock/.test(q)); const n = (lh || st[0] || '?') + (e.boss ? '!' : ''); B.cnt = B.cnt || {}; B.cnt[n] = (B.cnt[n] || 0) + 1; B.out = B.out || {}; B.out[n] = (B.out[n] || 0) + k; } return v; };
  const hp = hurtPlayer; hurtPlayer = function (d, src) { const l = P.life; const r = hp.apply(this, arguments); if (B.st && P.life < l) { B.st.hurt += l - P.life; let n = src && (src.name || src.type); if (!n) { const f = (new Error().stack || '').split('\n').slice(2).map(l => (l.match(/at (?:Object\.)?([\w.$]+) .*?([\w-]+)\.js/) || [])).filter(m => m[1] && !/hurtPlayer|^o$|Object.<anonymous>/.test(m[1])); n = f[0] ? f[0][2] + ':' + f[0][1] : '?'; } B.by = B.by || {}; B.by[n] = (B.by[n] || 0) + (l - P.life); } return r; };
})();
