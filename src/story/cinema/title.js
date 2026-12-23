'use strict';
/* ===== the title screen: the road home, printed in ink and alive =====
   You from behind on the last horse you own; Hollowmere on its hill with one window lit; the Wound open over it. The view
   leans after the mouse. It is one endless shot on the cutscene stage (stage.js), up while the title and its side screens
   are, and gone the moment a game starts. */
SCENERY.title = s => {
  const g = s.geo(501),
    f = s.geo(503),
    far = s.geo(505);
  const bend = z => 40 * Math.sin(Math.min(0, z) * 0.0042) + Math.min(0, z) * -0.13,
    y = (x, z) => {
      const d = Math.abs(x - bend(z));
      return (d < 30 ? -1.2 : Math.sin(x * 0.021 + z * 0.012) * 5 + Math.min(16, (d - 30) * 0.075)) + Math.max(0, -z - 420) * 0.075;
    };
  g.style({ c: DARK, m: MAT.soil, k: 0.5, j: 0 });
  g.land(-900, 1000, -1100, 260, 96, 72, y, (x, yy, z) => (Math.abs(x - bend(z)) < 30 ? tone(PALE, 0.8 + hsh(Math.round(x), Math.round(z)) * 0.4) : hsh(Math.round(x / 9), Math.round(z / 30)) > 0.7 ? tone(PALE, 0.8) : tone(DARK, 1)));
  for (let i = 0; i < 150; i++) {
    const z = g.rnd(-520, 170),
      x = bend(z) + (g.r() < 0.5 ? -1 : 1) * g.rnd(38, 330);
    g.style({ m: 0 }).tuft(x, y(x, z) - 1, z, 9, g.rnd(9, 22), 6, [INKY, DARK, DIM], { sway: 0.9, w: 1 });
  }
  /* what the war left along it */
  for (const [x, z, h, l] of [[-96, -70, 74, 0.16], [-190, -210, 92, -0.1], [206, -250, 84, 0.12], [-60, -420, 90, 0.08]]) MK.flag(g, x, y(x, z) - 3, z, h, { lean: l, c: '#a8a093' });
  MK.tree(g, -168, y(-168, -40) - 6, -40, 190, { lean: 0.2, c: DIM });
  MK.tree(g, 268, y(268, -120) - 6, -120, 210, { lean: -0.22, c: DIM });
  for (const [x, z] of [[-122, -160], [-250, -330], [120, -380]]) g.at(x, y(x, z) - 2, z, { ry: 0.3 }, () => {
    /* somebody it didn't end well for */
    g.style({ c: DIM, m: 0 });
    g.box(0, 0, 0, 3, 62, 3);
    g.box(12, 60, 0, 30, 3, 3);
    g.tube([[24, 60, 0], [24, 46, 0]], 0.5, 0.5, 4);
    g.style({ c: INKY, m: 0 });
    g.lathe(24, 20, 0, [[1.5, 0], [4.2, 10], [3.4, 20], [2.6, 23], [0.4, 28]], 7);
  });
  /* Hollowmere */
  const cx = 250,
    cz = -1500,
    base = 34;
  MK.wall(f, cx - 900, cx - 70, base, cz + 60, 118, 40, { c: STONE, k: 0.5 });
  MK.wall(f, cx + 70, cx + 900, base, cz + 60, 118, 40, { c: STONE, k: 0.5 });
  MK.gate(f, cx, base, cz + 70, 1.55, { flags: 0 });
  for (const [x, r, h] of [[-640, 34, 210], [-430, 30, 190], [-230, 34, 220], [250, 34, 214], [460, 30, 196], [700, 34, 226]]) MK.tower(f, cx + x, base - 6, cz + 70, r, h, { c: STONE, roof: 'merlon' });
  for (let i = 0; i < 46; i++) {
    const x = cx - 620 + (i % 23) * 55 + far.rnd(-12, 12),
      j = i > 22 ? 1 : 0;
    MK.house(far, x, base + 50 + j * 54 + Math.max(0, 60 - Math.abs(x - cx) * 0.16), cz - 90 - j * 90, 56, 54 + ((i * 31) % 40), 50, { wall: DIM, lit: 0.05 });
  }
  for (const [x, r, h] of [[-330, 26, 330], [-196, 34, 420], [-108, 26, 520], [-20, 44, 640], [74, 28, 560], [160, 38, 470], [286, 28, 360], [400, 24, 300]]) MK.tower(far, cx + x, base + 60, cz - 260, r, h, { c: STONE, roof: 'cone', win: 3 });
  KIT3.ridge(far, -3800, 4200, -2700, 700, 330, 5, { rock: DARK, snow: 0, wide: 1800, step: 90 });
  /* her window */
  const w = s.part(9, q => {
    q.style({ c: '#fff4d8', m: 0, e: 1, j: 0 });
    q.box(0, 0, 0, 15, 26, 3);
  });
  w.position.set(cx - 108, base + 386, cz - 230);
  s.live.push(t => (w.visible = Math.sin(t * 11) + Math.sin(t * 17.3) > -1.7));
};

const TitleStage = (() => {
  const T_ = { on: false, want: false, mx: 0, my: 0, x: 0, y: 0 };
  const SHOT = {
    set: 'title', dur: 1e6, hand: 0.3, tr: 'cut',
    cam: t => {
      const p = Math.min(1, t / 14),
        q = 1 - (1 - p) * (1 - p);
      T_.x += (T_.mx - T_.x) * 0.045;
      T_.y += (T_.my - T_.y) * 0.045;
      return [-34 + T_.x * 22 + Math.sin(t * 0.11) * 5, 33 - T_.y * 9 + Math.sin(t * 0.17) * 1.6, 214 - q * 34, 6 + T_.x * 5, 66 - T_.y * 3, -220, 37, 0];
    },
    cast: [
      { c: 'eye-veins', x: 300, y: 700, z: -2100, h: 330, face: 0, br: 0, sh: 0, act: (a, t) => {
        /* it opens on you, and now and then it blinks */
        const b = (t + 6) % 17;
        a.sy = Math.max(0.01, easeK(t, 1.2, 3.4) * (b < 0.5 ? Math.abs(b - 0.25) * 4 : 1)) * (1 + 0.02 * Math.sin(t * 0.9));
        a.y = 700 + 165 * (1 - a.sy);
      } },
      { c: 'rider-back', x: 58, y: 0, z: 44, h: 70, sw: 0.02, br: 0.004, act: (a, t) => { a.rz = Math.sin(t * 0.8) * 0.006; } },
      ...[0, 1, 2].map(i => ({ c: 'crow-fly', z: -90 - i * 60, h: 11 - i, br: 0, sh: 0, face: 1, act: (a, t) => { const q = (t * 11 + i * 23) % 420; a.x = -190 + q; a.y = 92 + i * 9 + Math.sin(t * 0.7 + i * 2) * 7; a.sy = 0.7 + 0.4 * Math.sin(t * 8.5 + i * 2); a.rz = Math.sin(t * 0.7 + i) * 0.06; } })),
    ],
    key: { d: [-0.45, 0.62, 0.5], t: [40, 0, -20], s: 300, i: 0.95 }, amb: [0.13, 0.05, 0.05], gain: 1.1, fog: [330, 2900, 0, 0.94], line: [1, 1, 2600, 1],
    sky: { stars: 0.7, hor: -0.04, cloud: [0.52, 1, 0.008, 0.9] }, wind: 0.9, vig: 0.85,
    parts: [{ k: 'embers', b0: [-240, 0, -200], b1: [260, 190, 140], n: 90 }, { k: 'ash', b0: [-240, 0, -200], b1: [260, 190, 150], n: 150 }],
  };
  /* the screens that belong to the title: anything else ends it */
  const MINE = new Set(['title', 'settings', 'slots', 'lobby']);
  const showing = () => mode === 'title' || ['title', 'slotsScr'].some(id => $('#' + id) && !$('#' + id).hidden) || (UI30.setFrom === 'title' && $('#setScr') && !$('#setScr').hidden) || MINE.has(mode);
  async function start() {
    if (T_.on || T_.want || SC.on || !Render.ok) return;
    T_.want = true;
    Cine.init();
    await Cine.load([SHOT]);
    T_.want = false;
    if (!showing() || SC.on || Cine.S.on) return;
    T_.on = true;
    Cine.open();
    Object.assign(Cine.S, { bar: 0, barTo: 0, fade: 0, fadeTo: 1 });
    Cine.show(SHOT);
    document.documentElement.classList.add('inkTitle');
  }
  function stop() {
    if (!T_.on) return;
    T_.on = false;
    Cine.close();
    document.documentElement.classList.remove('inkTitle');
  }
  addEventListener('pointermove', e => {
    T_.mx = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1);
    T_.my = clamp((e.clientY / innerHeight) * 2 - 1, -1, 1);
  });
  after('toTitle', 'story/title', start);
  before('playScene', 'story/title', stop);
  before('sceneTick', 'story/title', () => {
    if (T_.on && !showing()) stop();
  });
  return { start, stop, get on() { return T_.on; } };
})();
