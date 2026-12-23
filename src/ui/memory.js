'use strict';
/* ===== what your hands remember =====
   They took his sword, his mail and his years. Four times on the way back one of the nine Brands comes back by itself: you
   are shown three and keep one. It costs no point (marrow/tree.js: META.tree.f) and works at once, on the first empty key.
   The first is in the Quiet Fields, after the first men who come for you, so that nobody plays a level without an art.
     offerMemory(key, wait)   as soon as nothing is happening
     META.mem                 which of the four this character has already had */
const MEMORY = {
  fields: { of: ['hemorrhage', 'grave-slam', 'iaid'], s: 'They took your sword, your mail and your name. They did not think to take this.' },
  merrow: { of: ['funeral-bell', 'shade-step', 'thousand-cuts'], s: 'He taught you to fight. Your hands were listening even when you weren’t.' },
  brann: { of: ['the-hound', 'last-breath', 'stillness'], s: 'Something that was yours in Kesh has found the road home.' },
  gideon: { of: [], s: 'The last of what you were. The rest you have made yourself.' },
};
/* one line to say what it is for, and what it goes well with */
const MEM_TXT = {
  hemorrhage: ['A lance of your own blood goes through everyone in line.', 'Whoever dies of it bursts, and that can kill his neighbours too.', 'For men who come at you in a row.'],
  'grave-slam': ['Leap, and crash down where you point.', 'Everyone on the crater is thrown into the air, where one blow finishes them.', 'For being surrounded.'],
  iaid: ['One cut through a whole file, too fast to see.', 'The wounds open a heartbeat later. You end up behind them.', 'For getting in, and getting out.'],
  'funeral-bell': ['A bell falls on you that nobody else hears.', 'Everything near stands stunned for two and a half seconds. One blow finishes each of them.', 'For when there are too many.'],
  'shade-step': ['Your roll leaves a shade where you stood.', 'It copies your next blow from there.', 'Always on. Roll, then strike.'],
  'thousand-cuts': ['The last blow of a combo leaves six blades in the air.', 'They fall a moment later.', 'Always on. Finish your combos.'],
  'the-hound': ['Ten seconds of something else in your skin.', 'Longer arms, harder blows, stolen life. Kills keep him longer.', 'Costs a full rage bar.'],
  'last-breath': ['Once a level, refuse to die.', 'You are a shade for a few seconds, then crawl back with a third of your life.', 'Always on.'],
  stillness: ['Stand still for a breath and a ward closes round you.', 'It takes the next blow for you.', 'Always on. For the patient.'],
};
let memWant = null;
function memoryOf(key) {
  const own = id => tHas(id),
    all = Object.keys(MEM_TXT),
    l = MEMORY[key].of.filter(id => !own(id) && TREE.by[id] && TREE.by[id].live);
  for (const id of all) if (l.length < 3 && !l.includes(id) && !own(id) && TREE.by[id] && TREE.by[id].live) l.push(id);
  return l.slice(0, 3);
}
const memHad = key => !!(META && META.mem && META.mem.includes(key));
function offerMemory(key, wait = 0) {
  if (!P || P.lent || memHad(key) || (memWant && memWant.key === key)) return;
  memWant = { key, t: wait };
}
before('loadLevel', 'ui/memory', () => (memWant = null));
after('update', 'ui/memory', function (_, dt) {
  if (!memWant || mode !== 'play' || P.dead || cut || SC.on) return;
  memWant.t -= dt;
  if (memWant.t > 0 || !P.onGround) return;
  const k = memWant.key;
  memWant = null;
  showMemory(k);
});
/* the later ones, at the start of the first quiet level after the man who held them */
after('goLevel', 'ui/memory', function (_, i) {
  const d = LEVELS[i];
  if (!P || P._remote || !d || d.kind !== 'dungeon') return;
  for (const key of ['fields', 'merrow', 'brann', 'gideon']) {
    const at = LEVELS.findIndex(x => x.id === (key === 'fields' ? 'meadow' : key));
    if (at >= 0 && i > at && !memHad(key)) {
      offerMemory(key, 1.8);
      break;
    }
  }
});

let memUp = null;
function showMemory(key) {
  const ids = memoryOf(key);
  if (!ids.length) return;
  let el = $('#memScr');
  if (!el) {
    el = document.createElement('div');
    el.id = 'memScr';
    el.className = 'screen';
    stage.appendChild(el);
  }
  memUp = { key, ids };
  mode = 'card';
  hud.hidden = true;
  el.hidden = false;
  AU.tone('sine', 110, 82, 1.4, 0.2, 0.6);
  AU.tone('triangle', 440, 660, 0.5, 0.06, 0.6, 0.15);
  el.innerHTML = `<h2>What do your hands remember?</h2><p class="mS">${MEMORY[key].s}</p><div class="mRow"></div><p class="mF">Yours for good. It costs nothing.</p>`;
  const row = el.querySelector('.mRow');
  ids.forEach((id, i) => {
    const n = tNode(id),
      t = MEM_TXT[id],
      art = ART[n.sk],
      b = document.createElement('button');
    b.className = 'mC';
    b.innerHTML = `<span class="mP"></span><span class="mN">${n.name}</span><span class="mD">${t[0]}</span><span class="mD">${t[1]}</span><span class="mW">${t[2]}</span><span class="mB">${art ? `Art · ${artPrice(n.sk)}` : 'Always on'}</span><kbd>${i + 1}</kbd>`;
    b.querySelector('.mP').appendChild(ArtClip.el(n.sk));
    b.onclick = () => takeMemory(id);
    row.appendChild(b);
  });
  setTimeout(() => row.firstChild && row.firstChild.focus({ preventScroll: true }), 60);
}
function takeMemory(id) {
  if (!memUp) return;
  const key = memUp.key,
    n = tNode(id);
  memUp = null;
  META.mem = (META.mem || []).concat(key);
  treeFreeNode(id);
  $('#memScr').hidden = true;
  mode = 'play';
  hud.hidden = false;
  AU.lvl();
  Brush.ring(ectx, Brush.inks('blood'), P.x - camR.x, P.y - 14 - camR.y, 10, 60, 1, 5, 3);
  sparks(P.x, P.y - 16, 22, '#ff8a6a');
  P.grit = 100;
  P.inv = Math.max(P.inv, 0.8);
  /* and now show him what it does */
  if (ART[n.sk]) Coach.say({ id: 'mem-' + n.sk, art: n.sk, t: MEM_TXT[id][2].replace(/^For/, `${ART[n.sk].n}: for`), done: () => (P.cd[n.sk] || 0) > 0 || P.houndT > 0, max: 20 });
}
addEventListener(
  'keydown',
  ev => {
    if (!memUp) return;
    const i = '123'.indexOf(ev.key);
    if (i >= 0 && ev.key.length === 1 && memUp.ids[i]) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      takeMemory(memUp.ids[i]);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'a' || ev.key === 'd') {
      const b = [...document.querySelectorAll('#memScr .mC')],
        at = b.indexOf(document.activeElement);
      b[(at + (ev.key === 'ArrowLeft' || ev.key === 'a' ? -1 : 1) + b.length) % b.length].focus();
      ev.preventDefault();
      ev.stopImmediatePropagation();
    } else if (ev.key !== 'Enter' && ev.key !== 'Tab' && ev.key !== ' ') ev.stopImmediatePropagation(); /* it has to be answered */
  },
  true
);

/* ---------- moving pictures ----------
   Short clips of the real thing, filmed in the game itself (tools/clips/film.js): art/clips/<id>.webp, a strip of frames.
   Used here, in the Marrow, on the art keys and in the guide. Without the file, the art's icon stands in. */
const ArtClip = (() => {
  const W_ = 240,
    H_ = 144;
  let has = null;
  const list = () => has || (has = window.CLIPS || {});
  function el(id) {
    const d = document.createElement('span'),
      c = list()[id];
    d.className = 'clip';
    if (!c) {
      d.classList.add('still');
      if (ArtIcon.has(id)) d.style.backgroundImage = `url(${ArtIcon.url(id)})`;
      return d;
    }
    d.style.setProperty('--n', c.n);
    d.style.setProperty('--t', (c.n / c.fps).toFixed(2) + 's');
    if (c.n < 2) d.classList.add('one');
    if (c.wide) d.style.aspectRatio = c.wide;
    d.style.backgroundImage = `url(art/clips/${id}.webp?v=${GAME.version})`;
    return d;
  }
  return { el, W: W_, H: H_, has: id => !!list()[id], wide: id => !!(list()[id] || {}).wide };
})();
