'use strict';
/* ===== you, in the satchel =====
   The worn slots stand round a figure of yourself, wearing what you wear, turned to face you and drawn large. Drag it to
   walk round it. Point at anything in the satchel and the figure tries it on before you do. When a chest gives you
   something to wear, it is already wearing it.
   It is the hero of the game (art/hero.js, art/wardrobe.js) seen from another side, not a picture of him. */
const Mannequin = (() => {
  const S = 7.4 /* canvas pixels to a unit; he is 30 units tall */,
    CW = 250,
    CH = 340;
  let cv = null,
    g = null,
    D = null /* a stand-in who only ever stands */,
    tryOn = null,
    yaw = 0.5,
    drag = null,
    nextT = 0,
    pop = 0;
  function build() {
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = CW;
    cv.height = CH;
    cv.className = 'mannequin';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'You, wearing your gear. Drag to turn.');
    g = cv.getContext('2d');
    cv.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, y: yaw };
      cv.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    cv.addEventListener('pointermove', e => {
      if (drag) yaw = drag.y - (e.clientX - drag.x) * 0.014;
    });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => (drag = null));
    return cv;
  }
  const slotOf = it => (it.slot === 'weapon' ? (it.base.h === 0 ? 'off' : 'weapon') : it.slot === 'ring' ? 'ring' : it.slot);
  /* the floor he stands on, and the colour of the best thing he has */
  function ground(eq) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, CW, CH);
    const best = Object.values(eq).reduce((m, it) => Math.max(m, it ? it.rarity : 0), 0),
      x = CW / 2,
      y = CH - 34;
    let q = g.createRadialGradient(x, y - 110, 10, x, y - 110, 190);
    q.addColorStop(0, '#2c1e1c');
    q.addColorStop(0.65, '#170f10');
    q.addColorStop(1, '#0b0708');
    g.fillStyle = q;
    g.fillRect(0, 0, CW, CH);
    g.save();
    g.translate(x, y);
    g.scale(1, 0.2);
    q = g.createRadialGradient(0, 0, 8, 0, 0, 112);
    q.addColorStop(0, best ? mixc(RARE_TRIM[best], '#1a0c0c', 0.45) : '#4a342a');
    q.addColorStop(1, 'rgba(20,12,12,0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, 0, 112, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.beginPath();
    g.arc(0, 0, 44, 0, 7);
    g.fill();
    g.restore();
  }
  function draw() {
    if (!P || !P.stats) return;
    if (!D || D._of !== P) D = Object.assign(Object.create(P), { _of: P, x: 0, y: 0 });
    const eq = Object.assign({}, P.equip);
    if (tryOn) {
      const s = slotOf(tryOn);
      eq[s] = tryOn;
      if (s === 'weapon' && tryOn.base.h === 2) eq.off = null;
    }
    const two = eq.weapon && eq.weapon.base.h === 2;
    Object.assign(D, {
      equip: eq, attack: null, vx: 0, vy: 0, onGround: true, dash: 0, hurtT: 0, block: false, wallT: 0, iai: null, dead: false, houndT: 0, ghostT: 0, face: 1, cloak: 0,
      swordA: two ? -0.95 : 0.62, offA: 0.95,
    });
    ground(eq);
    const sv = P,
      k = pop > 0 ? 1 + 0.05 * Math.sin((1 - pop) * Math.PI) : 1;
    P = D;
    try {
      g.setTransform(S * k, 0, 0, S * k, CW / 2, CH - 34);
      Fig.light(-0.42, 0.62, 0.66);
      Fig.view({ yaw: -yaw, dist: 130, hc: 19, S: S * k, ox: CW / 2, oy: CH - 34, up: 44 });
      drawHero(g);
    } finally {
      P = sv;
      Fig.view(null);
      Fig.light(-0.38, 0.66, 0.65);
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  return {
    get el() {
      return build();
    },
    /* it: something the pointer is on, or null */
    show(it) {
      const n = it && it.slot && it.slot !== 'seal' && !Object.values(P.equip).includes(it) ? it : null;
      if (n === tryOn) return;
      tryOn = n;
      nextT = 0;
      if (cv) cv.classList.toggle('trying', !!n);
    },
    /* something was put on: he straightens up */
    worn() {
      pop = 1;
      nextT = 0;
    },
    tick(dt) {
      if (!cv || !cv.isConnected || !(mode === 'case' || mode === 'unmake' || (mode === 'inv' && !$('#paneBag').hidden))) return;
      pop = Math.max(0, pop - dt * 3.4);
      nextT -= dt;
      if (nextT > 0 && !drag && !pop) return;
      nextT = 1 / 15;
      draw();
    },
  };
})();
after('renderInv', 'ui/mannequin', function () {
  const eq = $('#equip');
  if (eq && P) eq.appendChild(Mannequin.el);
  Mannequin.tick(1);
});
after('frame', 'ui/mannequin', function () {
  Mannequin.tick(1 / 60);
});
after('showTip', 'ui/mannequin', function (r, it) {
  if (mode === 'inv') Mannequin.show(it);
});
after('hideTip', 'ui/mannequin', function () {
  if (mode === 'inv') Mannequin.show(null);
});
after('equipFromBag', 'ui/mannequin', () => Mannequin.worn());
/* beside what a chest gave you */
after('land', 'ui/mannequin', function () {
  const it = caseState && caseState.win,
    r = $('#result');
  if (!it || !r || it.slot === 'ring' || it.slot === 'amulet' || it.slot === 'seal') return;
  const d = document.createElement('div');
  d.className = 'onYou';
  d.appendChild(Mannequin.el);
  r.appendChild(d);
  Mannequin.show(it);
  Mannequin.worn();
});
/* and in the world: whatever you have just put on rings, and shines for a moment in its own colour */
after('updPlayer', 'ui/mannequin', function (r, dt) {
  if (!P || P._remote) return;
  const was = P._wore,
    now = Object.values(P.equip);
  if (P.newT > 0) P.newT -= dt;
  if (was && was.length === now.length && now.every((x, i) => x === was[i])) return;
  P._wore = now;
  const it = was && now.filter(x => x && !was.includes(x)).sort((a, b) => b.rarity - a.rarity)[0];
  if (!it) return;
  P.newT = 0.5;
  Brush.burst(P.x, P.y - 15, 20 + it.rarity * 4, ['bone', 'cold', 'holy', 'fire', 'blood', 'blood'][it.rarity], { n: 7 + it.rarity * 2, dur: 0.35 });
  AU.clang && AU.clang();
  for (let i = 0; i < 4 + it.rarity * 3; i++) part({ x: P.x + rnd(-7, 7), y: P.y - rnd(4, 28), vx: rnd(-50, 50), vy: rnd(-90, -20), g: 160, life: rnd(0.3, 0.7), em: true, col: RARE_TRIM[it.rarity] });
});
