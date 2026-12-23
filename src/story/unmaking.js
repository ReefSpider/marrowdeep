'use strict';
/* ===== the unmaking =====
   After the trial. You stand in the dark in everything you won on the walls of Kesh, with your arts lit and your level over
   your head, and they take it: the sword, the helm, the gauntlets, the boots, the colours, one blow each. The arts go out
   like candles. The level runs down to 1. What is left is a man with a candle, and the road.
   Everything on the screen is the real thing: your worn items, the figure from the satchel, the keys from the bar.
   Three of the pieces can be won back: whoever has one gives it up the first time you put him down (OWED).
   Hold to skip, like any scene. */
const OWED = { piet: 'Hollowmere Colours', rook: "The Hound's Jaw", count: 'The Unpaid Debt' };
const UNMAKE = [
  { say: 'They came for you before it was light.', d: 2.2 },
  { slot: 'weapon', say: 'Your sword. They said it killed the King.', d: 2.1 },
  { slot: 'helm', say: 'Your helm.', d: 1.2 },
  { slot: ['gloves', 'boots'], say: 'What was on your hands, and on your feet.', d: 1.4 },
  { slot: 'armor', say: 'Your colours. Cassian folded them himself.', d: 2.3 },
  { arts: 1, say: 'Whatever was awake in your blood went quiet.', d: 2.4 },
  { lvl: 1, say: 'Your name.', d: 2.2 },
  { slot: 'amulet', keep: 1, say: 'They let you keep the candle. It was only a candle.', d: 3 },
  { end: 1, say: 'All of it is still out there.', d: 2.8 },
];
let unmk = null;
function unmake(done) {
  if (!lent()) return done();
  const el = document.createElement('div');
  el.id = 'unmake';
  el.className = 'screen';
  const names = ['weapon', 'helm', 'gloves', 'boots', 'armor', 'amulet'].filter(s => P.equip[s]);
  el.innerHTML = `<div class="lv">Level <b>${P.lvl}</b></div><div class="fg"></div><div class="its"></div><div class="ar"></div><div class="say"></div>`;
  for (const s of names) {
    const it = P.equip[s],
      d = document.createElement('div');
    d.className = 'it';
    d.dataset.s = s;
    d.style.setProperty('--c', RCOL[it.rarity]);
    d.append(iconEl(it));
    const t = document.createElement('span');
    t.innerHTML = `<b>${it.name}</b><i>${RAR[it.rarity]}</i>`;
    d.append(t);
    el.querySelector('.its').append(d);
  }
  P.arts.forEach(id => {
    if (!id) return;
    const d = document.createElement('div');
    d.className = 'a';
    d.innerHTML = `<img alt="" src="${ArtIcon.url(id)}">`;
    el.querySelector('.ar').append(d);
  });
  stage.appendChild(el);
  el.querySelector('.fg').appendChild(Mannequin.el);
  Mannequin.show(null);
  const b = skipButton(el);
  SkipHold.reset();
  mode = 'unmake';
  hud.hidden = true;
  AU.setTension(0);
  MUS.setMood('calm');
  unmk = { el, b, i: -1, t: 0, done, lvl: P.lvl };
  nextLoss();
}
function nextLoss() {
  const u = unmk,
    s = UNMAKE[++u.i];
  u.t = 0;
  u.s = s;
  if (!s) return unmadeEnd();
  const q = u.el.querySelector('.say');
  q.textContent = s.say;
  q.classList.remove('on');
  void q.offsetWidth;
  q.classList.add('on');
  for (const k of [].concat(s.slot || [])) {
    const d = u.el.querySelector(`.it[data-s="${k}"]`);
    if (!d) continue;
    if (s.keep) {
      d.classList.add('kept');
      d.querySelector('b').textContent = 'A Candle Stub';
      d.querySelector('i').textContent = 'yours';
      AU.tone('sine', 520, 520, 1.2, 0.05, 0.6);
      continue;
    }
    d.classList.add('gone');
    P.equip[k] = null;
    AU.slam();
    AU.clang();
    AU.chain();
  }
  if (s.slot && !s.keep) {
    P.houndT = 0;
    Mannequin.worn();
    u.el.classList.remove('hit');
    void u.el.offsetWidth;
    u.el.classList.add('hit');
  }
  if (s.arts) u.el.querySelectorAll('.a').forEach((a, i) => setTimeout(() => (a.classList.add('out'), AU.noise(0.3, 1800, 200, 1, 0.16, 'lowpass', 0.4), AU.tone('sine', 300 - i * 40, 90, 0.35, 0.07, 0.4)), 180 + i * 330));
  if (s.end) {
    u.el.classList.add('last');
    AU.bell();
  }
}
function unmadeEnd() {
  const u = unmk;
  unmk = null;
  mode = 'card';
  U.uFade.value = 0;
  fadeTarget = 0;
  takeBack();
  if (!P.equip.amulet) P.equip.amulet = candleStub();
  calcStats();
  P.life = P.stats.life;
  Mannequin.el.remove();
  u.el.remove();
  fadeTarget = 1;
  u.done();
}
function candleStub() {
  const it = mkBase('Bone Amulet');
  it.name = 'A Candle Stub';
  it.aff = [{ k: 'life', v: 5, g: 1, lo: 5, hi: 5 }];
  it.fl = 'Bring it back lit.';
  return fin(it);
}
after('frame', 'story/unmaking', function () {
  const u = unmk;
  if (!u) return;
  const dt = 1 / 60;
  u.t += dt;
  if (u.s.lvl) {
    const k = clamp(u.t / 1.5, 0, 1),
      n = Math.max(1, Math.round(lerp(u.lvl, 1, k * k)));
    if (u.n !== n) {
      u.n = n;
      u.el.querySelector('.lv b').textContent = n;
      if (n % 3 === 0) AU.tick();
    }
  }
  if (SkipHold.tick(dt)) return unmadeEnd();
  u.b.draw(false);
  if (u.t >= u.s.d * (RM ? 0.7 : 1)) nextLoss();
});

/* ---------- winning it back ---------- */
/* made for the level you are when you get it back; each player has their own */
function owedBy(kind) {
  const n = OWED[kind];
  if (!n || lent() || !META || (META.back && META.back[kind])) return null;
  const def = UNIQUES.concat(ABYSSAL).find(u => u.name === n);
  if (!def) return null;
  const it = mkFixed({ ...def }, ABYSSAL.includes(def) ? 5 : 4),
    lv = ilvlNow() + 2;
  it.ilvl = lv;
  empower(it, lv);
  return fin(it);
}
/* something of yours comes across the air to you: `land` runs when it arrives */
function flyItem(it, x0, y0, delay, land) {
  const at = f => {
    const k = clamp(f.t / 0.42, 0, 1),
      e = k * k;
    return [lerp(x0, P.x, e), lerp(y0, P.y - 16, e) - Math.sin(k * Math.PI) * 46, k];
  };
  fx.push({
    t: -delay,
    dur: 0.5,
    upd(f) {
      if (f.t < 0 || f.done) return;
      const [x, y, k] = at(f);
      for (let i = 0; i < 2; i++) part({ x: x + rnd(-3, 3), y: y + rnd(-3, 3), vx: rnd(-14, 14), vy: rnd(-20, 6), g: 30, life: rnd(0.3, 0.6), em: true, col: RCOL[it.rarity] });
      if (k < 1) return;
      f.done = 1;
      AU.reveal(it.rarity);
      shake(4);
      soloSlow(0.12);
      num(P.x, P.y - 40, it.name, RCOL[it.rarity], true);
      land();
    },
    draw(f) {
      if (f.t < 0 || f.done) return;
      const [x, y] = at(f);
      emisAt(x, y, 1, g => g.drawImage(getIcon(it), -9, -9, 18, 18));
      addLight(x, y, 60, 1, ...hex(RCOL[it.rarity]).map(v => v / 255));
    },
  });
}
after('bossDefeated', 'story/unmaking', function (r, e) {
  const it = e && owedBy(e.kind);
  if (!it) return;
  (META.back = META.back || {})[e.kind] = 1;
  flyItem(it, e.x, e.y - e.h * 0.6, 1.4, () => {
    noteBest(it);
    if (!bagAdd(it)) dropItem(it, P.x, P.y - 10, true);
    toast(`${it.name}. They took it from you. It is in your satchel again.`, 2);
    if (typeof saveGame === 'function') saveGame();
  });
});
