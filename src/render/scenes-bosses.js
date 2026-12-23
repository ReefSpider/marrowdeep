'use strict';
/* ===== scenes-bosses: the places the bosses hold ===== (the kit is in backdrops.js, the regions in scenes.js)
   Parts of a stage that move with the fight (the Collector's scales, the turning rose, the ram at the gate) are built
   as pieces of their own with b.moving() and driven from L.sp, the stage's state (bosses/stages-*.js). */
Object.assign(KIT3, {
  /* a horseman with a lance */
  rider(g, x, y, z, k = 1, o = {}) {
    g.at(x, y, z, { s: k, ry: o.ry || 0 }, () => {
      g.style({ c: o.c || '#171216', m: 0, j: 0.06, g: [0.7, 1.15] });
      g.box(0, 17, 0, 40, 16, 13, { b: 3 });
      for (const [q, r] of [[-15, 4], [-11, -4], [12, 4], [16, -4]]) g.tube([[q, 19, r], [q + 1, 9, r], [q - 1, 0, r]], 2.2, 1.5, 5);
      g.tube([[17, 27, 0], [25, 40, 0], [29, 45, 0]], 6, 4, 6);
      g.box(33, 38, 0, 14, 7, 6, { b: 1.4 });
      g.tube([[-20, 30, 0], [-28, 24, 0], [-30, 12, 0]], 2.4, 0.6, 5);
      g.style({ c: o.m || '#2a2228', m: 0, j: 0.06 });
      g.box(-3, 31, 0, 12, 19, 10, { tx: 0.8 });
      g.rock(-2, 55, 0, 4.6, 5.4, 4.6, { n: 7 });
      g.style({ c: '#1c1412', m: 0 });
      g.box(6, 14, 8, 1.4, 70, 1.4);
      g.style({ c: o.flag || '#8a1c1e', m: 0 });
      g.cloth(7, 82, 24, 79, 8, 9, { sway: 1.4, n: 4, m: 2, cut: 'rag' });
    });
  },
  /* one of the Hollowed on its knees */
  kneeler(g, x, y, z, k = 1, o = {}) {
    g.at(x, y, z, { s: k, ry: o.ry || 0 }, () => {
      g.style({ c: o.c || '#231c22', m: 0, j: 0.12, g: [0.6, 1.2] });
      g.box(0, 0, 0, 15, 7, 11, { b: 1.4 });
      g.at(1, 6, 0, { rz: -0.42 }, () => g.box(0, 0, 0, 10, 14, 10, { tx: 0.8 }));
      g.rock(9, 19, 0, 4.2, 4.6, 4.2, { n: 7 });
      g.tube([[7, 14, 5], [12, 7, 6], [10, 1, 6]], 1.5, 1.2, 4);
      if (o.eyes) {
        g.style({ c: '#ff5a3a', m: 0, e: 1 });
        g.box(12.6, 18.6, 1, 0.8, 1, 3);
      }
    });
  },
  /* somebody writing at a high desk by a candle */
  clerk(g, x, y, z) {
    g.style({ c: '#120d0c', m: 0, j: 0.1 });
    g.box(x, y, z, 10, 18, 8, { tx: 0.7 });
    g.rock(x + 1, y + 22, z, 3.6, 4.2, 3.6, { n: 7 });
    g.style({ c: '#3a2718', m: MAT.plank });
    g.box(x + 13, y, z + 3, 14, 15, 8);
    g.box(x + 13, y + 15, z + 3, 17, 1.4, 11);
    g.style({ c: '#e6dcc4', m: 0 });
    g.box(x + 11, y + 16.4, z + 4, 8, 0.6, 6);
    g.style({ c: '#ffc06a', m: 0, e: 1 });
    g.prism(x + 19, y + 19, z + 3, 0.9, 0, 3.6, 5);
  },
  /* a heap of coin */
  hoard(g, x, y, z, r, h) {
    g.style({ c: '#c4933a', m: MAT.rock, k: 1.6, j: 0.1, e: 0.07 });
    g.rock(x, y, z, r, h, r * 0.7, { n: 11, m: 6 });
    for (let i = 0; i < r * 0.7; i++) {
      const a = g.r() * 6.28,
        q = Math.sqrt(g.r());
      g.style({ c: g.pick(['#e8b850', '#d8a43c', '#f4d070']), m: 0, e: 0.12, j: 0.1 });
      g.at(x + Math.cos(a) * r * q, y + h * Math.sqrt(1 - q * q) * 0.95, z + Math.sin(a) * r * q * 0.7, { rx: g.rnd(-0.6, 0.6), rz: g.rnd(-0.6, 0.6) }, () => g.prism(0, 0, 0, 1.7, 1.7, 0.6, 7, { cap: 1 }));
    }
  },
  /* a crow on something */
  crow(g, x, y, z, k = 1, dir = 1) {
    g.at(x, y, z, { s: k, ry: dir < 0 ? Math.PI : 0 }, () => {
      g.style({ c: '#15121a', m: 0, j: 0.08, g: [0.7, 1.3] });
      g.at(0, 4.6, 0, { rz: 0.34 }, () => g.rock(0, 0, 0, 5.4, 2.7, 2.6, { n: 9, m: 6 }));
      g.rock(4.6, 8, 0, 2.2, 2, 1.9, { n: 8 });
      g.at(-5, 3, 0, { rz: 0.42 }, () => g.box(-2, -0.6, 0, 6, 1, 2.4, { tx: 0.7 }));
      g.style({ c: '#4a443e', m: 0 });
      g.at(6.6, 7.8, 0, { rz: -Math.PI / 2 }, () => g.prism(0, 0, 0, 0.8, 0, 3.2, 4));
      for (const q of [-0.8, 0.8]) g.box(0.6, 0, q, 0.5, 2.4, 0.5);
      g.style({ c: '#e8b84a', m: 0, e: 0.8 });
      g.box(5.6, 8, 1.7, 0.7, 0.7, 0.4);
    });
  },
  /* a pew's worth of candles on a rack */
  votive(g, x, y, z, n = 9) {
    g.style({ c: '#2a2220', m: 0 });
    g.box(x, y, z, 2, 13, 2);
    for (let r = 0; r < 2; r++) {
      g.style({ c: '#3a302a', m: 0 });
      g.box(x, y + 13 + r * 5, z - r * 5, n * 3.4, 1.2, 4);
      for (let i = 0; i < n; i++) {
        if (g.r() < 0.2) continue;
        const h = g.rnd(2.5, 6),
          q = x + (i - (n - 1) / 2) * 3.3;
        g.style({ c: '#e8dcc4', m: 0 });
        g.box(q, y + 14.2 + r * 5, z - r * 5, 1.5, h, 1.5);
        g.style({ c: '#ffc46a', m: 0, e: 1 });
        g.prism(q, y + 14.4 + r * 5 + h, z - r * 5, 0.8, 0, 2.8, 4);
      }
    }
  },
});

/* ---------- Act I ---------- */
/* Saint Edda's: what the fire left of a church, and the ashes past it */
BACKDROP.church = b => {
  const { near: n } = b,
    cx = b.lw / 2,
    Z = -118;
  BACKDROP.ashes(b);
  const wall = { c: '#6e5c4a', m: MAT.ashlar, k: 0.8, j: 0.05, g: [0.55, 1.08] };
  /* the nave wall: lancets with the pale sky in them, its top burnt to a saw */
  b.each(Z, 104, (x, i) => {
    const e = Math.abs(x - cx) < 80;
    if (e) return;
    const h = 150 + hsh(i, 5) * 110;
    n.style(wall);
    n.archWall(x, -4, Z, 104, h, 26, Math.min(96, h - 40), 14, { p: 1 });
    for (let k = 0; k < 5; k++) n.box(x - 42 + k * 21, h - 5, Z, 21, hsh(i, k) * 40, 13);
    n.style(Object.assign({}, wall, { c: '#7e6a54' }));
    n.box(x - 52, -4, Z + 12, 17, h * 0.86, 22, { tx: 0.86, tz: 0.7 });
    n.box(x - 52, h * 0.86 - 4, Z + 10, 21, 5, 22, { b: 1 });
    /* roof ribs, charred */
    if (hsh(i, 9) > 0.3) {
      n.style({ c: '#1c1512', m: MAT.bark, j: 0.1 });
      n.tube([[x - 52, h * 0.86, Z + 6], [x - 40, h + 50, Z + 4], [x - 6, h + 96, Z]], 4, 2.4, 6);
    }
    if (i % 2) LEVEL_PROPS.pew(n, x + 20, -4, -84);
  });
  /* the east end, and the saint's window over it */
  n.style(wall);
  for (const q of [-1, 1]) {
    n.box(cx + q * 62, -4, Z, 34, 262, 18);
    n.style(Object.assign({}, wall, { c: '#7e6a54' }));
    n.box(cx + q * 84, -4, Z + 10, 18, 220, 26, { tx: 0.86, tz: 0.7 });
    n.prism(cx + q * 84, 216, Z + 8, 12, 0, 40, 4, { a: 0.785 });
    n.style(wall);
  }
  n.box(cx, -4, Z, 92, 44, 18);
  n.arch(cx, 40, Z, 90, 116, 20, 18, { p: 1, n: 14 });
  n.gable(cx, 250, Z, 150, 46, 16);
  /* the glass: whole while he preaches, gone once it burns */
  const cols = ['#a82a24', '#2c4c9c', '#b8862a', '#1f7050', '#7a2868', '#c8a050'];
  const inside = (x, y) => (y < 116 ? Math.abs(x) < 44 : Math.hypot(Math.abs(x) + 45 * 0.62, y - 116) < 45 * 1.62);
  const pane = b.moving(71, g => {
    for (let y = 2; y < 200; y += 9.4)
      for (let x = -42; x < 44; x += 9.4) {
        if (!inside(x + 4.7, y + 4.7)) continue;
        const saint = (Math.abs(x + 4.7) < 13 && y > 40 && y < 112) || Math.hypot(x + 4.7, y - 122) < 13;
        g.style({ c: saint ? '#d8b46a' : g.pick(cols), m: 0, e: saint ? 0.72 : g.rnd(0.3, 0.62), j: 0.22 });
        g.box(x + 4.7, y, 0, 8.5, 8.5, 1);
      }
    g.style({ c: '#ffcf6a', m: 0, e: 1 });
    g.box(22, 74, 1.4, 7, 11, 1);
    g.style({ c: '#171010', m: 0 });
    for (const q of [-15, 15]) g.box(q, 0, 1, 2.4, 160, 2);
    for (const q of [40, 88, 130]) g.box(0, q, 1, 88, 2.2, 2);
  });
  const fire = b.moving(73, g => {
    for (const q of [-26, 0, 24]) g.sheet(q, -8, -10, 46, 120 + q, MAT.fire, { q: 1.2 });
    g.sheet(10, 40, -30, 160, 300, MAT.smoke, { c: '#4a3a30', q: 1 });
  });
  pane.position.set(cx, 40, Z);
  fire.position.set(cx, 36, Z - 12);
  b.live.push(() => {
    const S = L.sp || {};
    pane.visible = S.glass !== 0 && S.glass !== false;
    fire.visible = !!S.burn;
  });
};
/* the wall over the pass at night, and the host at its foot */
BACKDROP.lastgate = b => {
  const { near: n, mid: m, far: f } = b,
    lw = b.lw,
    cx = lw * 0.42;
  /* the parapet you have your back to */
  n.style({ c: '#5a5964', m: MAT.ashlar, k: 0.9, j: 0.04, g: [0.55, 1.05] });
  n.box(lw / 2, -70, -b.d - 7, lw + 900, 86, 14);
  for (let x = -440, i = 0; x < lw + 440; x += 30, i++) {
    n.style({ c: '#626170', m: MAT.ashlar, k: 0.9, j: 0.06, g: [0.6, 1.05] });
    n.box(x, 16, -b.d - 7, 18, 17 + hsh(i, 1) * 2, 13, { b: 1 });
    n.style({ c: '#c4d0e2', m: MAT.snow, k: 0.9 });
    n.box(x, 33, -b.d - 7, 19, 2.4, 14, { b: 1.1 });
    n.box(x + 15, 16, -b.d - 7, 12, 1.6, 14, { b: 0.7 });
  }
  for (let x = 130; x < lw; x += 300) {
    LEVEL_PROPS.brazier(n, x, 0, -b.d + 16);
    n.style({ c: '#2a2320', m: 0 });
    n.box(x + 150, 16, -b.d - 7, 2, 90, 2);
    n.style({ c: '#7a2422', m: MAT.damask, k: 1.4 });
    n.cloth(x + 151, 104, x + 183, 100, -b.d - 7, 40, { cut: 'rag', sway: 1.8, n: 8 });
  }
  /* the valley */
  const val = (x, z) => -250 + Math.sin(x * 0.004 + z * 0.003) * 22 + Math.sin(x * 0.011) * 6 + Math.max(0, -z - 900) * 0.07;
  ground3(b, val, (x, y, z, up) => blend('#3e4a60', '#7c8aa4', 0.3 + hsh(Math.round(x / 9), Math.round(z / 9)) * 0.7), { m: MAT.snow, z: [-b.d - 14, -240, -520, -1100, -2300, -5200] });
  for (const [z, st, h, fi] of [[-300, 13, 20, 0.2], [-430, 12, 19, 0.16], [-620, 12, 18, 0.13], [-880, 14, 18, 0.11]]) KIT3.host(m, ...b.span(z), val, z, 4, { step: st, h, gap: 24, fire: fi, eyes: 0.3, cols: ['#10131c', '#151926', '#0b0e16'] });
  b.each(-560, 430, (x, i) => KIT3.siegetower(m, x + 150, val(x + 150, -560), -560 - (i % 3) * 90, 250 + (i % 2) * 40, { fire: i % 2 === 0 }));
  /* the bastion the ram works at */
  for (const q of [-1, 1]) KIT3.tower(n, cx + q * 74, -270, -262, 34, 292, { c: '#4c4c58', roof: 'merlon', lit: 0.8, k: 0.8, flag: q > 0 ? '#8a2a28' : 0 });
  n.style({ c: '#4c4c58', m: MAT.ashlar, k: 0.8, g: [0.5, 1.05] });
  n.archWall(cx, -270, -262, 116, 210, 58, 110, 30, { p: 1 });
  n.merlons(cx - 58, cx + 58, -60, -250, 13, 12, 10);
  n.style({ c: '#241a14', m: MAT.plank, k: 0.9 });
  n.box(cx, -270, -270, 56, 130, 6);
  /* the ram under its roof of hides */
  const roof = b.moving(81, g => {
    g.style({ c: '#2e241c', m: MAT.plank, k: 0.9, j: 0.1 });
    for (const x of [-44, 0, 44]) for (const z of [-15, 15]) g.box(x, 0, z, 4, 42, 4);
    g.style({ c: '#3c3028', m: MAT.damask, k: 1.4 });
    g.gable(0, 42, 0, 112, 22, 42);
    for (const x of [-44, 44]) for (const z of [-20, 20]) LEVEL_PROPS.wheel(g, x, 6, z);
  });
  const ram = b.moving(83, g => {
    g.style({ c: '#4a3524', m: MAT.bark });
    g.at(0, 0, 0, { rz: Math.PI / 2 }, () => g.prism(0, -58, 0, 6, 6, 116, 8, { cap: 1 }));
    g.style({ c: '#8a8690', m: 0 });
    g.at(58, 0, 0, { rz: -Math.PI / 2 }, () => g.prism(0, 0, 0, 7.6, 4, 15, 8, { cap: 1 }));
  });
  const rx = cx - 118,
    ry = val(rx, -240) - 4;
  roof.position.set(rx, ry, -226);
  b.live.push(t => {
    const r = (L.sp && L.sp.ram) || null,
      sw = r && r.on ? (r.t <= M53.ramTell ? -0.5 + r.sw * 0.9 : -0.5 * Math.min(1, (time - r.last) / 0.6)) : Math.sin(t * 0.8) * 0.08;
    ram.position.set(rx + 8 + sw * 44, ry + 24 + sw * sw * 14, -226);
  });
  /* the Last Light, on the east tower */
  KIT3.tower(n, lw - 70, -60, -100, 40, 292, { c: '#565563', roof: 'merlon', lit: 0.7, k: 0.8 });
  n.style({ c: '#2a2320', m: 0 });
  n.lathe(lw - 70, 236, -100, [[12, 0], [30, 14], [32, 18]], 10);
  KIT3.fire(n, lw - 70, 246, -96, 58, 92);
  n.glow(lw - 70, 264, 0, 300, 1.1, [1, 0.62, 0.3], 0.12);
  KIT3.ridge(f, ...b.span(-3000), -1700, 800, 900, 31, { rock: '#2c313e', snow: '#aeb9c8', snowAt: 0.32, wide: 1200, base: -200 });
  KIT3.ridge(f, ...b.span(-5600), -4100, 900, 1700, 33, { rock: '#343a4a', snow: '#b4bfce', snowAt: 0.3, wide: 2000, base: -200 });
};
/* the Black Camp: Merrow's tents under the pass */
BACKDROP.blackcamp = b => {
  const { near: n, mid: m } = b;
  BACKDROP.pass(b);
  const y = -4;
  for (let i = 0; i < 9; i++) {
    n.style({ c: '#3a2a1e', m: MAT.bark, j: 0.1 });
    n.tube([[29 * T + Math.cos(i * 0.7) * 26, 0, -24 + Math.sin(i * 0.7) * 12], [29 * T, 24, -24]], 3, 2, 5);
  }
  KIT3.fire(n, 29 * T, -2, -20, 34, 62);
  b.each(-150, 210, (x, i) => {
    const z = -120 - (i % 3) * 46,
      s = 1.25 + (i % 2) * 0.35;
    n.at(x, y, z, { s, ry: (i % 3) * 0.3 - 0.3 }, () => {
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * 6.283,
          e = ((k + 1) / 9) * 6.283;
        n.style({ c: k & 1 ? '#3a3a44' : '#30303a', m: MAT.damask, k: 1, j: 0.05, g: [0.6, 1.1] });
        if (k !== 2) n.poly([[Math.cos(a) * 34, 0, Math.sin(a) * 34], [Math.cos(e) * 34, 0, Math.sin(e) * 34], [Math.cos(e) * 30, 26, Math.sin(e) * 30], [Math.cos(a) * 30, 26, Math.sin(a) * 30]]);
        n.poly([[Math.cos(a) * 34, 24, Math.sin(a) * 34], [Math.cos(e) * 34, 24, Math.sin(e) * 34], [0, 58, 0]]);
        n.style({ c: '#c2ced8', m: MAT.snow });
        n.poly([[Math.cos(a) * 18, 42, Math.sin(a) * 18], [Math.cos(e) * 18, 42, Math.sin(e) * 18], [0, 60, 0]]);
      }
      n.style({ c: '#f0a044', m: 0, e: 0.55 });
      n.box(0, 1, 28, 11, 18, 0.6);
      n.style({ c: '#1c181c', m: 0 });
      n.box(0, 56, 0, 1.4, 26, 1.4);
      n.style({ c: '#5a1a1e', m: 0 });
      n.cloth(1, 81, 20, 79, 0, 12, { cut: 'rag', sway: 1.8, n: 6 });
    });
    if (i % 2) LEVEL_PROPS.rackspears(n, x + 82, y, -96);
  });
  /* his old company, in ranks, looking at nothing */
  KIT3.host(m, ...b.span(-330), (x, z) => -8 + Math.max(0, -z - 330) * 0.1, -330, 4, { step: 17, h: 38, gap: 40, fire: 0, eyes: 0.9, cols: ['#23262e', '#1c1f27', '#2a2d36'] });
};

/* ---------- Act II ---------- */
/* the siege works before Hollowmere */
BACKDROP.siege = b => {
  const { near: n, mid: m, far: f } = b,
    lw = b.lw,
    hx = lw * 0.6;
  const hill = (x, z) => -4 + Math.sin(x * 0.01 + z * 0.01) * 4 * Math.min(1, (-z - b.d) / 160) + 74 * Math.exp(-(((x - hx) / 240) ** 2) - ((z + 330) / 130) ** 2) + Math.max(0, -z - 700) * 0.03;
  ground3(b, hill, (x, y, z) => blend('#40302a', '#6a5038', hsh(Math.round(x / 8), Math.round(z / 8))));
  /* wicker, powder, stakes */
  b.each(-84, 66, (x, i) => {
    const q = hsh(i, 3);
    if (q < 0.34) {
      n.style({ c: '#6a4e30', m: MAT.thatch || MAT.plank, k: 1.2, j: 0.08, g: [0.55, 1.1] });
      for (let k = 0; k < 3; k++) n.lathe(x + k * 17 - 17, -4, -84 - (k % 2) * 9, [[8, 0], [9, 10], [8.4, 24]], 9);
      n.style({ c: '#4a3a28', m: MAT.soil });
      for (let k = 0; k < 3; k++) n.rock(x + k * 17 - 17, 20, -84 - (k % 2) * 9, 8, 4, 8, { half: 1, n: 7, m: 3 });
    } else if (q < 0.62) for (let k = 0; k < 5; k++) {
      n.style({ c: '#4e3826', m: MAT.bark, j: 0.1 });
      n.at(x + k * 11 - 22, -8, -88, { rz: (k % 2 ? 0.5 : -0.4) }, () => n.prism(0, 0, 0, 2.6, 0.2, 44, 5));
    } else if (q < 0.78) {
      for (const [a, c] of [[0, 0], [14, 0], [7, 11]]) LEVEL_PROPS.barrel(n, x + a, -4 + c, -88);
    }
  });
  b.each(-190, 170, (x, i) => {
    if (Math.abs(x - hx) < 170) return;
    const y = hill(x, -190);
    n.at(x, y, -180 - (i % 2) * 40, { s: 1.3, ry: 0.4 - (i % 3) * 0.3 }, () => {
      n.style({ c: i % 2 ? '#8a3a2c' : '#a08a64', m: MAT.damask, k: 0.8, j: 0.05, g: [0.6, 1.1] });
      n.gable(0, 0, 0, 62, 44, 60);
      n.style({ c: '#1a120e', m: 0 });
      n.poly([[-7, 0, 30.4], [7, 0, 30.4], [0, 32, 30.4]]);
      n.style({ c: '#ffae54', m: 0, e: 0.7 });
      n.box(0, 1, 26, 6, 11, 0.4);
    });
  });
  /* the great bombard on its hill */
  const gy = hill(hx, -330);
  m.style({ c: '#3a2a1e', m: MAT.plank, k: 0.9 });
  m.box(hx, gy, -330, 150, 14, 44, { b: 2 });
  for (const q of [-52, 52]) for (const z of [-306, -354]) LEVEL_PROPS.wheel(m, hx + q, gy + 10, z);
  const gun = b.moving(91, g => {
    g.style({ c: '#4a4448', m: MAT.flat, j: 0.03, g: [0.6, 1.15] });
    g.at(0, 0, 0, { rz: Math.PI / 2 + 0.42 }, () => {
      g.lathe(0, -70, 0, [[12, 0], [25, 6], [25, 46], [21, 50], [19, 120], [23, 124], [25, 150], [18, 152], [17, 130]], 14);
      for (const y of [-30, 4, 40]) g.lathe(0, y, 0, [[25, 0], [27, 2], [27, 7], [25, 9]], 14);
    });
  });
  const flash = b.moving(93, g => {
    g.style({ c: '#ffd27a', m: 0, e: 1 });
    g.rock(0, 0, 0, 30, 24, 24, { n: 9 });
    g.sheet(-40, -30, 4, 120, 90, MAT.fire, { q: 1 });
  });
  const puff = b.moving(95, g => g.sheet(0, 0, 0, 230, 250, MAT.smoke, { c: '#6a5850', q: 1 }));
  b.live.push(t => {
    const d = time - ((L.sp && L.sp.gun) || -99),
      rec = clamp(1 - d / 0.5, 0, 1);
    gun.position.set(hx + rec * 22, gy + 40, -330);
    flash.position.set(hx - 118, gy + 92, -324);
    flash.visible = d >= 0 && d < 0.18;
    puff.position.set(hx - 150 - Math.min(3, d) * 26, gy + 40 + Math.min(3, d) * 14, -340);
    puff.visible = d >= 0 && d < 3;
  });
  for (let i = 0; i < 5; i++) KIT3.host(m, hx + 60 + i * 15, hx + 62 + i * 15, hill(hx + 60 + i * 15, -316), -312, 1, { step: 30, h: 30, fire: i === 1 ? 1 : 0 });
  /* engines at work */
  b.each(-520, 420, (x, i) => {
    if (Math.abs(x - hx) < 200) return;
    const y = hill(x, -520);
    if (i % 2) KIT3.siegetower(m, x, y, -540, 210, { fire: i % 3 === 0 });
    else {
      KIT3.trebuchet(m, x, y, -520, 2);
      m.style({ c: '#241812', m: 0 });
    }
  });
  KIT3.host(m, ...b.span(-460), hill, -460, 3, { step: 12, h: 21, gap: 26, fire: 0.14, cols: ['#1c1218', '#241820', '#150e14'] });
  /* and the city it is all for */
  b.each(-1300, 330, (x, i) => {
    KIT3.wall(f, x - 165, x + 165, -10, -1340, 250, 50, { c: '#4a333c' });
    KIT3.tower(f, x, -10, -1310, 56, 350 + (i % 3) * 40, { c: '#523a42', roof: i % 2 ? 'merlon' : 'cone', rc: '#2c1a24', lit: 0.6, flag: i % 3 ? 0 : '#a83a30' });
    if (i % 3 === 1) KIT3.fire(f, x + 160, 220, -1300, 80, 150);
  });
  b.each(-1700, 150, (x, i) => KIT3.house(f, x, 150, -1700 - (i % 3) * 120, 130, 130 + ((i * 47) % 100), 90, { wall: '#4c3640', roof: '#2a1a24', lit: 0.5, timber: false, rh: 80 }));
  KIT3.cathedral(f, lw * 0.4, 120, -2300, 3.4, { c: '#44303c', rc: '#241822', glow: '#ff9a4a' });
};
/* the Counting House: a wall of drawers with a soul in each */
BACKDROP.vault = b => {
  const { near: n, mid: m } = b,
    cx = b.lw / 2,
    Z = -168,
    [x0, x1] = b.span(Z);
  floor3(b, Z, '#3c3024', '#241c16', 24);
  n.style({ c: '#1a130e', m: 0 });
  n.box((x0 + x1) / 2, -4, Z - 9, x1 - x0 + 60, 460, 6);
  for (let y = 0, r = 0; y < 330; y += 22, r++)
    for (let x = x0, i = 0; x < x1; x += 31, i++) {
      if (Math.hypot(x + 15 - cx, y + 10 - 108) < 100) continue;
      const h = hsh(i, r + 3),
        out = h > 0.93 ? 13 : h > 0.86 ? 5 : 0;
      n.style({ c: ['#5a3f26', '#4a3420', '#66492c', '#523a22'][(i * 7 + r * 3) & 3], m: MAT.plank, k: 0.9, j: 0.08, g: [0.8, 1.05] });
      n.box(x + 15, y, Z + out, 28.6, 19.4, 12, { b: 1.4 });
      n.style({ c: '#c89a48', m: 0, e: 0.03, j: 0.1 });
      n.box(x + 15, y + 7, Z + out + 7, 7, 2.6, 2.4);
      n.box(x + 15, y + 12, Z + out + 6.4, 9, 4, 0.6);
      if (out > 9) {
        /* what is kept in them */
        n.style({ c: '#9fe0d0', m: 0, e: 0.7 });
        n.rock(x + 15, y + 21, Z + out - 1, 4, 3, 3, { n: 6 });
      }
    }
  /* two iron galleries, and the clerks who never stop */
  for (const y of [128, 238]) {
    n.style({ c: '#3a2c1e', m: MAT.plank, k: 0.9 });
    n.box((x0 + x1) / 2, y - 5, Z + 27, x1 - x0, 5, 40);
    n.style({ c: '#2c2622', m: 0, j: 0.05 });
    n.box((x0 + x1) / 2, y + 18, Z + 46, x1 - x0, 1.8, 1.8);
    for (let x = x0; x < x1; x += 13) n.box(x, y, Z + 46, 1.1, 18, 1.1);
    for (let x = x0 + 60 + (y & 31), i = 0; x < x1; x += 118, i++) if (Math.abs(x - cx) > 96 || y > 200) KIT3.clerk(n, x, y, Z + 30);
    for (let x = x0 + 30; x < x1; x += 210) {
      n.style({ c: '#4a3a2a', m: 0 });
      LEVEL_PROPS.ladder(n, x, y - 128 + (y > 200 ? 18 : 0), Z + 24, 48, 48);
    }
  }
  /* the door it all comes out of */
  n.at(cx, 108, Z + 6, { rx: Math.PI / 2 }, () => {
    n.style({ c: '#4c4440', m: MAT.flat, j: 0.03 });
    n.lathe(0, 0, 0, [[98, -6], [98, 8], [84, 12], [84, 5]], 36);
    n.style({ c: '#5e5650', m: MAT.rock, k: 0.9, j: 0.03 });
    n.lathe(0, 0, 0, [[82, 3], [80, 12], [58, 15], [56, 11], [34, 12], [32, 17], [14, 18], [0.1, 18]], 36);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      n.style({ c: '#c89a48', m: 0, j: 0.06 });
      n.lathe(Math.cos(a) * 69, 14, Math.sin(a) * 69, [[5, 0], [5, 4], [0.1, 7]], 8);
      if (i % 2 === 0) n.tube([[0, 24, 0], [Math.cos(a) * 30, 24, Math.sin(a) * 30]], 1.8, 1.8, 6);
    }
    n.style({ c: '#d8a850', m: 0 });
    n.lathe(0, 20, 0, [[7, 0], [7, 6], [0.1, 9]], 10);
  });
  for (const q of [-1, 1]) for (let k = 0; k < 4; k++) {
    const x = cx + q * (150 + k * 210);
    n.style({ c: '#4a3c30', m: MAT.ashlar, k: 0.9, g: [0.6, 1.05] });
    n.box(x, -4, -122, 24, 420, 24, { b: 2 });
    n.style({ c: '#8a6c38', m: 0, j: 0.04 });
    for (const y of [2, 60, 122, 232]) n.box(x, y, -122, 27, 5, 27, { b: 1 });
    /* lamps on brackets */
    n.style({ c: '#2a221c', m: 0 });
    n.tube([[x + 12, 92, -112], [x + 26, 98, -108], [x + 26, 90, -108]], 1.2, 1.2, 5);
    n.style({ c: '#ffc268', m: 0, e: 1 });
    n.lathe(x + 26, 80, -108, [[2, 0], [4.4, 3], [4, 8], [1.6, 10]], 8);
    n.glow(x + 26, 84, 0, 130, 0.85, [1, 0.72, 0.36], 0.08);
  }
  for (const [q, r, h] of [[-250, 46, 22], [-330, 30, 14], [236, 40, 20], [320, 54, 26], [430, 34, 15], [-460, 40, 18]]) KIT3.hoard(n, cx + q, -3, -92, r, h);
  for (const q of [-200, 180, 380]) LEVEL_PROPS.crate(n, cx + q, -2, -84);
  /* the scales. One pan is his ledger, the other is your purse */
  const SZ = -80,
    sy = 128,
    arm = 94;
  n.style({ c: '#8a6a34', m: 0, j: 0.04, g: [0.7, 1.1] });
  n.lathe(cx, -3, SZ, [[24, 0], [21, 5], [8, 9], [4, 16], [3.4, sy - 6], [6, sy - 3], [4, sy + 6], [0.1, sy + 15]], 12);
  const beam = b.moving(101, g => {
    g.style({ c: '#d0a048', m: 0, j: 0.03 });
    g.tube([[-arm, 0, 0], [-arm * 0.5, 5, 0], [0, 7, 0], [arm * 0.5, 5, 0], [arm, 0, 0]], 2.6, 2.6, 8);
    g.lathe(0, -2, 0, [[0.1, 0], [8, 6], [0.1, 13]], 10);
    for (const q of [-1, 1]) g.rock(q * arm, 0, 0, 4, 4, 4, { n: 8 });
  });
  const pans = [-1, 1].map(q =>
    b.moving(103 + q, g => {
      g.style({ c: '#b48a40', m: 0 });
      for (const [a, c] of [[-24, 0], [24, 0], [0, 14], [0, -14]]) g.tube([[0, 0, 0], [a, -46, c]], 0.6, 0.6, 4);
      g.lathe(0, -51, 0, [[4, 0], [20, 2], [27, 6], [26, 7], [8, 4]], 16);
    })
  );
  const heap = b.moving(107, g => KIT3.hoard(g, 0, 0, 0, 20, 20)),
    purse = b.moving(109, g => {
      g.style({ c: '#7a5434', m: MAT.damask, k: 2 });
      g.lathe(0, 0, 0, [[10, 0], [15, 6], [13, 14], [5, 19], [8, 25]], 10);
      g.style({ c: '#d8b060', m: 0 });
      g.lathe(0, 18, 0, [[5.4, 0], [5.8, 1.6], [5.4, 3.2]], 8);
    });
  b.live.push(() => {
    const S = L.sp || {},
      gold = P ? P.gold || 0 : 0,
      hoard = S.hoard || 0,
      tilt = clamp((hoard - gold) / (hoard + gold + 40), -1, 1) * 0.22;
    beam.position.set(cx, sy, SZ);
    beam.rotation.z = tilt;
    pans.forEach((p, i) => {
      const q = i ? 1 : -1;
      p.position.set(cx + q * arm * Math.cos(tilt), sy + q * arm * Math.sin(tilt), SZ);
    });
    const a = Math.min(1, Math.sqrt(hoard) / 16),
      c = Math.min(1, Math.sqrt(gold) / 16);
    heap.position.set(pans[0].position.x, pans[0].position.y - 48, SZ);
    heap.scale.setScalar(0.12 + a);
    heap.visible = hoard > 0;
    purse.position.set(pans[1].position.x, pans[1].position.y - 47, SZ);
    purse.scale.setScalar(0.45 + c * 0.7);
  });
};
/* the Cathedral of the Crown: the rose over the organ, and the seats of the Choir */
BACKDROP.rosechoir = b => {
  const { near: n, mid: m } = b,
    cx = b.lw / 2,
    Z = -210,
    R = 88,
    ry = 208;
  cavern(Object.assign({}, b, { near: m, each: (z, st, fn) => z < -400 && b.each(z, st, fn) }), { c: '#3a3848', m: MAT.ashlar, p: 1 });
  const [x0, x1] = b.span(Z);
  floor3(b, Z, '#4a4656', '#2e2c38');
  /* the west wall, with a hole in it for the rose */
  n.style({ c: '#4a4656', m: MAT.ashlar, k: 0.8, j: 0.04, g: [0.55, 1.05] });
  n.box((x0 + cx - R - 16) / 2, -4, Z, cx - R - 16 - x0, 620, 16);
  n.box((x1 + cx + R + 16) / 2, -4, Z, x1 - cx - R - 16, 620, 16);
  n.box(cx, -4, Z, R * 2 + 34, ry - R - 6, 16);
  n.box(cx, ry + R + 10, Z, R * 2 + 34, 320, 16);
  n.at(cx, ry, Z + 4, { rx: Math.PI / 2 }, () => {
    n.style({ c: '#6a6474', m: MAT.plaster, j: 0.03 });
    n.lathe(0, 0, 0, [[R + 24, -10], [R + 20, 8], [R + 9, 13], [R + 3, 8], [R, -6]], 36);
  });
  for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) n.poly([[cx + a * (R + 17), ry + c * (R + 12), Z + 8.2], [cx + a * (R + 17), ry + c * 34, Z + 8.2], [cx + a * R * 0.72, ry + c * R * 0.86, Z + 8.2], [cx + a * 34, ry + c * (R + 12), Z + 8.2]]);
  const cols = ['#b02c24', '#2f4ea6', '#c08c2a', '#7c2a74'];
  const rose = b.moving(121, g => {
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236,
        P_ = (r, q) => [Math.cos(a + q) * r, Math.sin(a + q) * r, 0];
      for (const [r0, r1, e, k] of [[12, 32, 0.4, 1], [35, 58, 0.56, 0], [61, R - 3, 0.42, 2]]) {
        for (let s = 0; s < 3; s++) {
          const q0 = 0.05 + s * 0.146,
            q1 = q0 + 0.136;
          g.style({ c: cols[(i + k + (s === 1 ? 1 : 0)) % 4], m: 0, e, j: 0.16 });
          g.poly([P_(r0, q0), P_(r1, q0), P_(r1, q1), P_(r0, q1)]);
        }
      }
      g.style({ c: '#2a2630', m: 0 });
      g.tube([[Math.cos(a) * 9, Math.sin(a) * 9, 1], [Math.cos(a) * R, Math.sin(a) * R, 1]], 1.8, 2.2, 5);
    }
    g.style({ c: '#2a2630', m: 0 });
    for (const r of [10.5, 33.5, 59.5]) for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.283,
        e = ((i + 1) / 30) * 6.283;
      g.tube([[Math.cos(a) * r, Math.sin(a) * r, 1], [Math.cos(e) * r, Math.sin(e) * r, 1]], 1.5, 1.5, 4);
    }
    g.style({ c: '#ffe6b0', m: 0, e: 1 });
    g.at(0, 0, 0, { rx: Math.PI / 2 }, () => g.prism(0, -1, 0, 8, 8, 1.4, 14, { cap: 1 }));
  });
  rose.position.set(cx, ry, Z + 2);
  b.live.push(() => (rose.rotation.z = -((L.sp && L.sp.rot) || 0) * 0.45));
  /* five ranks of pipes either side: the rank that speaks is the ground that burns */
  const case_ = (x, y, w, h, d) => {
    n.style({ c: '#33241c', m: MAT.plank, k: 0.8, j: 0.05 });
    n.box(x, y, Z + 22, w, h, d, { b: 1.4 });
  };
  for (const q of [-1, 1]) for (let r = 0; r < 5; r++) {
    const x = cx + q * (142 + r * 62),
      rank = q < 0 ? 4 - r : r;
    case_(x, -4, 60, 46, 34);
    case_(x, 92 + rank * 7, 60, 6, 34);
    for (let k = 0; k < 6; k++) {
      const h = 100 + rank * 16 + [0, 26, 44, 44, 26, 0][k],
        px = x - 24 + k * 9.6;
      n.style({ c: '#a8834a', m: 0, j: 0.06, g: [0.66, 1.12] });
      n.lathe(px, 42, Z + 34, [[1.6, 0], [4.1, 9], [4.1, h], [4.6, h + 2]], 9);
      n.style({ c: '#1a1210', m: 0 });
      n.box(px, 54, Z + 38.4, 4.4, 5, 0.8);
    }
    /* a stall for one of them */
    case_(x, -4, 54, 24, 70);
    n.style({ c: '#4a3428', m: MAT.plank });
    n.box(x, 20, Z + 64, 52, 3, 14);
  }
  for (const q of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = cx + q * (118 + k * 236);
    n.style({ c: '#565264', m: MAT.ashlar, k: 0.7, g: [0.6, 1.05] });
    n.lathe(x, -4, -118, [[24, 0], [22, 8], [16, 14], [15, 300], [20, 312], [15, 316], [15, 640]], 12);
    for (let a = 0; a < 4; a++) n.lathe(x + Math.cos(a * 1.571 + 0.785) * 15, 6, -118 + Math.sin(a * 1.571 + 0.785) * 15, [[4.6, 0], [4, 5], [4, 620]], 7);
    KIT3.votive(n, x + q * 46, -2, -92, 11);
    n.glow(x + q * 46, 20, 0, 96, 0.7, [1, 0.74, 0.42], 0.14);
  }
};
/* the Gate of Pikes: the palace end of the bridge */
BACKDROP.pikes = b => {
  const { near: n, mid: m } = b,
    gx = b.lw * 0.66,
    Z = -190;
  BACKDROP.bridge(b);
  const st = { c: '#5c5060', m: MAT.ashlar, k: 0.7, j: 0.04, g: [0.5, 1.06] };
  const K = 0.8; /* all of it a size down, so the balcony clears the boss's name */
  n.at(gx * (1 - K), -8 * (1 - K), Z * (1 - K), { s: K }, () => {
    /* the span runs up to it */
    n.style({ c: '#4a4450', m: MAT.ashlar, k: 0.8 });
    n.box(gx, -70, Z + 66, 420, 66, 130);
    n.style(st);
    n.archWall(gx, -8, Z, 176, 236, 74, 130, 34, { p: 1, n: 14 });
    for (const q of [-1, 1]) {
      KIT3.tower(n, gx + q * 122, -8, Z + 6, 44, 340, { c: '#564a5a', roof: 'cone', rc: '#2c1c26', lit: 0.9, k: 0.7, flag: '#b03030', rh: 130 });
      n.style({ c: '#7a1a1e', m: MAT.damask, k: 1.4, g: [0.8, 1.1] });
      n.cloth(gx + q * 66 - 13, 182, gx + q * 66 + 13, 182, Z + 20, 96, { cut: 'v', sway: 0.5, n: 6 });
      LEVEL_PROPS.brazier(n, gx + q * 62, -4, Z + 50);
      n.glow(gx + q * 62, 20, 0, 120, 0.8, [1, 0.6, 0.3], 0.15);
    }
    n.style({ c: '#1a1216', m: 0 });
    n.box(gx, -8, Z - 10, 74, 196, 2);
    for (let i = -3; i <= 3; i++) n.box(gx + i * 10.4, -8, Z + 4, 2.6, 130 + (3 - Math.abs(i)) * 14, 2.6);
    for (let y = 16; y < 170; y += 26) n.box(gx, y, Z + 4, 70, 2.4, 2.4);
    /* the balcony, and who is on it */
    n.style(Object.assign({}, st, { c: '#6e6070' }));
    n.box(gx, 196, Z + 26, 104, 8, 30, { b: 1 });
    for (let i = -5; i <= 5; i++) n.lathe(gx + i * 9.6, 204, Z + 38, [[2, 0], [2.8, 3], [1.4, 8], [2.2, 13]], 7);
    n.box(gx, 217, Z + 38, 104, 3.4, 5);
    n.style({ c: '#ffb45a', m: 0, e: 0.6 });
    n.box(gx, 204, Z + 17.6, 22, 40, 0.6);
  });
  const king = b.moving(131, g => {
    g.style({ c: '#141014', m: 0, j: 0.03 });
    g.lathe(0, 0, 0, [[8, 0], [6, 14], [5, 22], [2.4, 26]], 9);
    g.style({ c: '#d8b89c', m: 0 });
    g.rock(0, 29, 0, 3, 3.8, 3, { n: 8 });
    g.style({ c: '#e0b04a', m: 0, e: 0.2 });
    for (let i = 0; i < 6; i++) g.box(Math.cos(i * 1.047) * 2.9, 32, Math.sin(i * 1.047) * 2.9, 1.2, 3.4, 1.2);
    g.box(0, 31.4, 0, 6.2, 1.4, 6.2);
    g.style({ c: '#8a1a1e', m: 0 });
    g.cloth(-5, 23, 5, 23, -3, 20, { sway: 0.6, n: 5 });
  });
  king.position.set(gx, 204 * K - 8 * (1 - K), Z + 27 * K);
  king.scale.setScalar(K);
  n.at(gx * (1 - K), -8 * (1 - K), Z * (1 - K), { s: K }, () => {
    /* three shapes over the gate */
    for (const [q, k] of [[-22, 0.62], [0, 1], [22, 0.62]]) {
      n.style({ c: '#1c1416', m: 0 });
      n.box(gx + q, 232, Z + 10, 1.8, 74, 1.8);
      n.style({ c: '#2a1c20', m: 0, j: 0.06 });
      n.at(gx + q, 306 - 26 * k, Z + 11, { s: k, rz: q * 0.006 }, () => {
        n.cloth(-7, 22, 7, 22, 0, 34, { cut: 'rag', sway: 0.9, n: 5 });
        n.rock(0, 25, 0, 4.6, 5.4, 4.4, { n: 7 });
      });
    }
  });
  /* chains to the towers of the bridge */
  for (const [y, s] of [[300, 60], [250, 44]]) {
    m.style({ c: '#3a2c34', m: 0 });
    m.rope(gx - 160, y, gx - 700, y - 170, Z, s, 2.2, 18);
  }
};
/* the Long Span: his lancers wait further along it */
BACKDROP.span = b => {
  const { near: n, lw } = b;
  BACKDROP.bridge(b);
  for (let i = 0; i < 7; i++) KIT3.rider(n, lw * 0.5 + i * 78 + (i % 2) * 18, -4, -b.d - 34 - (i % 2) * 20, 0.86, { ry: Math.PI, c: '#1c1418', m: '#33262e' });
  n.style({ c: '#443c46', m: MAT.ashlar, k: 0.8 });
  n.box(lw * 0.5 + 240, -70, -b.d - 50, 700, 66, 80);
};

/* ---------- Act III ---------- */
/* the Cradle: a hall hung with cradles, a small light in each */
BACKDROP.cradle = b => {
  const { near: n, mid: m, far: f } = b,
    cx = b.lw / 2;
  cavern(b, { c: '#463032', m: MAT.brick, p: 1, each: () => {} });
  const cradle = (g, x, y, z, k, lit) => {
    g.style({ c: '#1c1414', m: 0 });
    g.chain(x - 9 * k, y + 330, z, 316, 1.1 * k);
    g.chain(x + 9 * k, y + 330, z, 316, 1.1 * k);
    g.at(x, y, z, { s: k, rz: Math.sin(x) * 0.07 }, () => {
      g.style({ c: '#6e4e34', m: MAT.plank, k: 1, j: 0.08, g: [0.6, 1.1] });
      g.box(0, 2, 0, 26, 10, 14, { tx: 1.14, tz: 1.14 });
      for (const q of [-1, 1]) {
        g.box(q * 14, 1, 0, 2, 17, 15);
        g.tube([[q * 13, 1, -10], [q * 13, -2, 0], [q * 13, 1, 10]], 1.1, 1.1, 5);
      }
      g.style({ c: '#c8bca0', m: 0 });
      g.rock(0, 11, 0, 11, 3.6, 6, { n: 8 });
      if (lit) {
        g.style({ c: '#ffe0a0', m: 0, e: 1 });
        g.rock(-3, 17, 0, 2.6, 2.6, 2.6, { n: 8 });
      }
    });
    if (lit && z > -200) g.glow(x, y + 16 * k, 0, 70, 0.5, [1, 0.84, 0.56], 0.05);
  };
  b.each(-104, 118, (x, i) => cradle(n, x + hsh(i, 2) * 40, 96 + hsh(i, 1) * 110, -92 - hsh(i, 3) * 40, 1.15, hsh(i, 4) > 0.35));
  b.each(-240, 90, (x, i) => cradle(m, x + hsh(i, 6) * 30, 40 + hsh(i, 5) * 250, -210 - hsh(i, 7) * 90, 1.3, hsh(i, 8) > 0.4));
  b.each(-460, 70, (x, i) => {
    f.style({ c: '#ffd894', m: 0, e: 1 });
    f.rock(x + hsh(i, 9) * 50, -30 + hsh(i, 11) * 380, -460 - hsh(i, 12) * 260, 3.4, 3.4, 3.4, { n: 6 });
  });
  /* the ribs of something that used to be a mother too */
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) {
    n.style({ c: '#a8967c', m: MAT.bone, k: 0.9, j: 0.05, g: [0.5, 1.05] });
    const z = -150 - i * 16,
      x = cx + q * (150 + i * 44);
    n.tube([[x, -10, z], [x + q * 44, 96, z], [x + q * 18, 214, z], [x - q * 60, 284, z], [x - q * 112, 268, z]], 9, 2.4, 8);
  }
  for (let i = 0; i < 9; i++) KIT3.votive(n, cx - 420 + i * 105, -2, -84 - (i % 2) * 14, 9);
  const [x0, x1] = b.span(-5000);
  f.style({ c: '#8c2c1c', m: MAT.rock, k: 0.08, e: 0.4, j: 0 });
  f.face([[x0, -350, -600], [x1, -350, -600], [x1, -350, -5000], [x0, -350, -5000]], [0, 1, 0]);
};
/* the Reliquary Furnace: they kept every piece of her */
BACKDROP.furnace = b => {
  const { near: n, mid: m, far: f } = b,
    cx = b.lw / 2,
    Z = -176;
  cavern(b, { c: '#4a302a', m: MAT.brick, each: () => {} });
  floor3(b, Z, '#5a3a30', '#3a2620', 30);
  /* the great mouth, and the halo hung in front of it */
  n.style({ c: '#6a4a3c', m: MAT.ashlar, k: 0.8, j: 0.05, g: [0.5, 1.08] });
  n.archWall(cx, -6, Z, 250, 330, 134, 210, 40, { n: 16 });
  n.style({ c: '#1a0c08', m: 0 });
  n.box(cx, -6, Z - 26, 140, 220, 3);
  /* banked low and red: the Saint is the bright thing in this room */
  KIT3.fire(n, cx - 26, -8, Z - 12, 66, 132, { smoke: 0, c: '#7c3a28' });
  KIT3.fire(n, cx + 34, -8, Z - 16, 60, 104, { smoke: 0, c: '#8a4630' });
  n.glow(cx, 60, 0, 260, 0.9, [1, 0.5, 0.2], 0.12);
  n.at(cx, 226, Z + 44, { rx: Math.PI / 2 }, () => {
    n.style({ c: '#d8a040', m: 0, e: 0.16, j: 0.04 });
    n.lathe(0, 0, 0, [[62, -2], [66, 0], [62, 2], [58, 0]], 30);
    n.lathe(0, 0, 0, [[44, -1.4], [46, 0], [44, 1.4]], 26);
  });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283;
    n.style({ c: i % 2 ? '#e0ae50' : '#b07a34', m: 0, e: 0.12 });
    n.tube([[cx + Math.cos(a) * 64, 226 + Math.sin(a) * 64, Z + 44], [cx + Math.cos(a) * (i % 2 ? 92 : 80), 226 + Math.sin(a) * (i % 2 ? 92 : 80), Z + 44]], 1.8, 0.3, 5);
  }
  /* niches with a relic in each: a hand, a skull, a heart behind a grille */
  b.each(Z, 92, (x, i) => {
    if (Math.abs(x - cx) < 172) return;
    for (let r = 0; r < 3; r++) {
      const y = 4 + r * 104;
      n.style({ c: '#5a3e36', m: MAT.ashlar, k: 0.8, j: 0.05, g: [0.6, 1.05] });
      n.archWall(x, y - 8, Z, 92, 104, 44, 44, 20, { p: 1 });
      n.style({ c: '#d09a3e', m: 0, j: 0.05, e: 0.05 });
      n.arch(x, y, Z + 11, 44, 44, 4, 3, { p: 1, n: 10 });
      n.box(x, y - 3, Z + 12, 54, 4, 8, { b: 1 });
      n.style({ c: '#38180f', m: 0, e: 0.12 });
      n.box(x, y, Z - 6, 44, 66, 1);
      const q = (i * 5 + r * 3) % 4;
      n.style({ c: '#e2d2b0', m: MAT.bone, j: 0.05 });
      if (q === 0) LEVEL_PROPS.skull(n, x, y + 4, Z + 3, 2.4);
      else if (q === 1) for (let k = 0; k < 5; k++) n.tube([[x - 6 + k * 3, y + 14, Z + 2], [x - 9 + k * 4.5, y + 34 + (k === 2 ? 5 : 0), Z + 2]], 1.7, 1, 5);
      else if (q === 2) {
        n.style({ c: '#c03a2c', m: 0, e: 0.5 });
        n.rock(x, y + 22, Z + 2, 9, 11, 6, { n: 9 });
      } else for (let k = 0; k < 4; k++) n.tube([[x - 12 + k * 8, y + 4, Z + 2], [x - 10 + k * 7, y + 38, Z + 2]], 2, 2, 5);
      n.style({ c: '#8a6430', m: 0 });
      for (let k = -2; k <= 2; k++) n.box(x + k * 8, y, Z + 9, 1.1, 52 - Math.abs(k) * 5, 1.1);
      if (r === 0 && i % 2) {
        n.style({ c: '#ffcf7a', m: 0, e: 1 });
        for (const e of [-26, 26]) n.prism(x + e, y + 6, Z + 16, 1.2, 0, 5, 5);
      }
    }
  });
  b.each(-120, 190, (x, i) => {
    n.style({ c: '#241816', m: 0 });
    n.chain(x, 420, -112, 150 + hsh(i, 2) * 130, 1.5);
  });
  const [x0, x1] = b.span(-5000);
  f.style({ c: '#e85a1c', m: MAT.rock, k: 0.08, e: 0.8, j: 0 });
  f.face([[x0, -350, -500], [x1, -350, -500], [x1, -350, -5000], [x0, -350, -5000]], [0, 1, 0]);
};
/* the Throne Beneath the Wound: where the palace was */
BACKDROP.throne = b => {
  const { near: n, mid: m, far: f } = b,
    cx = b.lw / 2;
  const y = (x, z) => -4 + Math.sin(x * 0.014 + z * 0.02) * 4 * Math.min(1, (-z - b.d) / 140) + Math.max(0, -z - 420) * 0.035;
  ground3(b, y, (x, yy, z) => blend('#2a1e24', '#4c363c', hsh(Math.round(x / 7), Math.round(z / 7))), { m: MAT.rock });
  /* the steps, and the throne with nobody in it */
  for (let i = 0; i < 6; i++) {
    n.style({ c: '#6c5c68', m: MAT.ashlar, k: 0.8, j: 0.04, g: [0.6, 1.1] });
    n.box(cx, -6 + i * 9, -190 - i * 5, 290 - i * 34, 10, 120 - i * 14, { b: 1.4 });
  }
  n.style({ c: '#3c2c38', m: MAT.flat, j: 0.04, g: [0.6, 1.1] });
  n.box(cx, 48, -206, 52, 20, 34, { b: 2 });
  n.box(cx, 48, -222, 56, 118, 10, { b: 2 });
  for (const q of [-1, 1]) {
    n.box(cx + q * 27, 48, -206, 9, 40, 36, { b: 2 });
    n.prism(cx + q * 25, 166, -222, 6, 0, 34, 4, { a: 0.785 });
    n.style({ c: '#c8963c', m: 0, e: 0.08 });
    n.rock(cx + q * 27, 90, -188, 5, 5, 5, { n: 8 });
    n.style({ c: '#3c2c38', m: MAT.flat });
  }
  n.style({ c: '#8c1a20', m: MAT.damask, k: 1.4 });
  n.box(cx, 68, -205, 38, 4, 28);
  n.cloth(cx - 20, 158, cx + 20, 158, -216, 84, { sway: 0.1, n: 6 });
  n.gable(cx, 166, -222, 58, 26, 10);
  /* the palace, or what is left standing of it */
  const wall = { c: '#584a56', m: MAT.ashlar, k: 0.7, j: 0.05, g: [0.45, 1.06] };
  b.each(-300, 230, (x, i) => {
    if (Math.abs(x - cx) < 150) return;
    const h = 190 + hsh(i, 1) * 200;
    m.style(wall);
    m.archWall(x, y(x, -300) - 8, -310, 150, h, 78, Math.min(150, h - 60), 26, { p: 1, n: 12 });
    for (let k = 0; k < 6; k++) m.box(x - 62 + k * 25, y(x, -300) + h - 12, -310, 25, hsh(i, k + 3) * 70, 24);
    if (i % 2) {
      m.style({ c: '#6a1a20', m: MAT.damask, k: 1.2 });
      m.cloth(x - 98, 176, x - 66, 176, -292, 120, { cut: 'rag', sway: 0.9, n: 7 });
    }
  });
  b.each(-150, 300, (x, i) => {
    if (Math.abs(x - cx) < 190) return;
    n.style(Object.assign({}, wall, { c: '#665664' }));
    const h = 90 + hsh(i, 4) * 150;
    n.lathe(x, -6, -150, [[24, 0], [20, 10], [16, 18], [14, h], [17, h + 3]], 10);
    n.rock(x + 4, h - 2, -150, 15, 8, 13, { n: 8 });
    LEVEL_PROPS.brazier(n, x + 74, y(x + 74, -96), -96);
  });
  /* the Host, on its knees, all facing one way */
  for (const [z, st, k, g] of [[-92, 48, 1, n], [-128, 44, 1, n], [-250, 40, 1.1, m], [-360, 36, 1.15, m], [-520, 36, 1.3, m], [-760, 40, 1.6, m]]) b.each(z, st, (x, i) => {
    const xx = x + hsh(i, z) * 16;
    if (Math.abs(xx - cx) < (z > -240 ? 170 : 60) || hsh(i, z + 1) < 0.16) return;
    KIT3.kneeler(g, xx, y(xx, z), z - hsh(i, z + 2) * 16, k, { ry: xx < cx ? 0 : Math.PI, c: ['#2c232a', '#251d24', '#342a32'][i % 3], eyes: hsh(i, z + 5) > 0.55 });
  });
  /* stones that have forgotten which way is down */
  for (const [z, k, g] of [[-240, 9, n], [-460, 20, m], [-1000, 46, f]]) b.each(z, k * 9, (x, i) => {
    g.style({ c: '#4e414c', m: MAT.ashlar, k: 0.5, j: 0.08 });
    g.at(x + hsh(i, 1) * k * 5, 190 + hsh(i, z) * 330, z, { rx: hsh(i, 3) * 3, rz: hsh(i, 4) * 3 }, () => g.box(0, 0, 0, k * (1 + hsh(i, 5) * 1.6), k * (0.6 + hsh(i, 6)), k, { b: k * 0.06 }));
  });
  for (let i = -5; i <= 5; i++) if (i) KIT3.tower(f, cx + i * 250, -60, -1500 - Math.abs(i) * 60, 60, 420 + ((i * i * 71) % 260), { c: '#3c2c38', roof: i % 2 ? 'none' : 'cone', rc: '#22161e', lit: 0.3 });
  KIT3.ridge(f, ...b.span(-5200), -3600, 900, 520, 81, { rock: '#3a2830', snow: 0 });
};

/* ---------- pieces that answer to the fight ---------- */
/* the Gallows Road: the hunt has set the barn alight, and later the field */
BACKDROP.gallowsroad = b => {
  const { near: n, mid: m, lw } = b,
    cx = lw * 0.5;
  BACKDROP.meadow(b);
  b.each(-150, 260, (x, i) => LEVEL_PROPS.gallows(n, x + hsh(i, 1) * 60, -4, -150 - (i % 2) * 30));
  const bx = cx + 90,
    bz = -230;
  /* a barn worth hiding in */
  n.style({ c: '#6a3a2c', m: MAT.plank, k: 0.8, j: 0.06, g: [0.6, 1.08] });
  n.box(bx, -6, bz, 130, 62, 70);
  n.poly([[bx - 65, 56, bz + 35], [bx + 65, 56, bz + 35], [bx + 40, 92, bz + 35], [bx, 108, bz + 35], [bx - 40, 92, bz + 35]]);
  n.style({ c: '#3a2822', m: MAT.shingle, k: 0.7 });
  for (const q of [-1, 1]) {
    n.poly(q > 0 ? [[bx + 70, 54, bz + 40], [bx + 70, 54, bz - 40], [bx + 41, 94, bz - 40], [bx + 41, 94, bz + 40]] : [[bx - 70, 54, bz - 40], [bx - 70, 54, bz + 40], [bx - 41, 94, bz + 40], [bx - 41, 94, bz - 40]]);
    n.poly(q > 0 ? [[bx + 41, 94, bz + 40], [bx + 41, 94, bz - 40], [bx, 112, bz - 40], [bx, 112, bz + 40]] : [[bx - 41, 94, bz - 40], [bx - 41, 94, bz + 40], [bx, 112, bz + 40], [bx, 112, bz - 40]]);
  }
  n.style({ c: '#d8c8a8', m: 0, j: 0.05 });
  n.tube([[bx - 24, -6, bz + 36], [bx + 24, 44, bz + 36]], 1.6, 1.6, 4);
  n.tube([[bx + 24, -6, bz + 36], [bx - 24, 44, bz + 36]], 1.6, 1.6, 4);
  for (const q of [-24, 24]) n.box(bx + q, -6, bz + 36, 3, 52, 2);
  n.box(bx, 44, bz + 36, 52, 3, 2);
  n.style({ c: '#1a100c', m: 0 });
  n.box(bx, 66, bz + 35.6, 18, 17, 0.8);
  const fire = b.moving(141, g => {
    for (const [q, w, h] of [[-44, 60, 130], [0, 80, 190], [46, 60, 140]]) KIT3.fire(g, q, 0, 0, w, h, { smoke: q === 0 ? 1 : 0 });
  });
  const field = b.moving(143, g => {
    const [x0, x1] = b.span(-190);
    for (let x = x0, i = 0; x < x1; x += 52, i++) g.sheet(x, -8, -hsh(i, 2) * 26, 66, 44 + hsh(i, 1) * 34, MAT.fire, { q: 1.2 });
  });
  field.position.set(0, 0, -168);
  b.live.push(() => {
    const S = L.sp || {},
      k = S.barn || 0,
      e = enemies.find(q => q.boss);
    fire.visible = k > 0.02;
    fire.position.set(bx, 30, bz + 40);
    fire.scale.set(0.6 + 0.4 * k, Math.max(0.05, k), 1);
    field.visible = !!((e && e.phase > 2) || S.close);
  });
};
/* the Sisters' Pool: one who sinks stands up again behind the reeds, as tall as the trees */
BACKDROP.sisterspool = b => {
  const cx = b.lw / 2;
  BACKDROP.fen(b);
  const pale = '#c2cc84';
  const body = i =>
    b.moving(151 + i, g => {
      g.style({ c: '#26332c', m: MAT.damask, k: 1.2, j: 0.05, g: [0.5, 1.1] });
      g.lathe(0, -30, 0, [[74, 0], [62, 60], [50, 120], [36, 160], [30, 176], [31, 200], [22, 222], [5, 234]], 14, { sz: 0.7 });
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * 6.283;
        g.style({ c: k % 2 ? '#1c2720' : '#33442f', m: 0, j: 0.1 });
        g.tuft(Math.cos(a) * 32, 176 - (k % 3) * 8, 14 + Math.sin(a) * 18, 5, -g.rnd(50, 110), 8, ['#26352a', '#33482f', '#1e2a24'], { sway: 0.8, w: 2 });
      }
      /* the face */
      g.style({ c: i === 0 ? '#76805c' : '#8a9468', m: MAT.plaster, j: 0.02 });
      g.rock(0, 178, 19, 17, 23, 10, { n: 12, m: 8 });
      g.style({ c: '#0d1210', m: 0 });
      if (i === 0) g.box(0, 180, 29, 34, 8, 2);
      else for (const q of [-7, 7]) g.rock(q, 184, 28, 3.6, 3, 2, { n: 8 });
      if (i !== 0) {
        g.style({ c: '#f0f4d0', m: 0, e: 1 });
        for (const q of [-7, 7]) g.rock(q, 184, 30, 1.5, 1.4, 1, { n: 6 });
      }
      if (i === 1) {
        g.style({ c: '#050606', m: 0 });
        g.rock(0, 167, 28, 6, 9, 3, { n: 10 });
      }
    });
  const arm = (i, d) =>
    b.moving(161 + i * 2 + (d > 0 ? 1 : 0), g => {
      g.style({ c: '#26332c', m: MAT.damask, k: 1.2 });
      g.tube([[0, 0, 0], [d * 12, -30, 8], [d * 16, -62, 12]], 15, 8, 8);
      g.style({ c: pale, m: 0, j: 0.04 });
      g.rock(d * 17, -68, 13, 8, 9, 6, { n: 8 });
      const nf = i === 2 ? 8 : 5;
      for (let k = 0; k < nf; k++) {
        const a = (k - (nf - 1) / 2) * 0.3,
          l = (i === 2 ? 34 : 22) * (1 - Math.abs(a) * 0.2);
        g.tube([[d * 17, -72, 13], [d * 17 + Math.sin(a) * l * 0.6, -72 - Math.cos(a) * l * 0.6, 17], [d * 17 + Math.sin(a) * l, -72 - Math.cos(a) * l, 13]], 2.2, 0.8, 5);
      }
    });
  const G = [0, 1, 2].map(i => ({ body: body(i), l: arm(i, -1), r: arm(i, 1) }));
  b.live.push(t => {
    const gs = (L.sp && L.sp.giants) || [];
    G.forEach((q, i) => {
      const g = gs.find(o => o.i === i),
        on = !!g;
      q.body.visible = q.l.visible = q.r.visible = on;
      if (!on) return;
      const rise = clamp(g.t / 3, 0, 1),
        e = 1 - (1 - rise) * (1 - rise),
        act = g.act ? clamp((time - g.act) / 1.6, 0, 1) : 1,
        lean = g.act && act < 1 ? Math.sin(act * Math.PI) : 0,
        x = cx + (g.ax - 0.5) * 620,
        y = -8 - 230 * (1 - e) + Math.sin(t * 0.7 + i) * 3,
        z = -205 + lean * 46;
      q.body.position.set(x, y, z);
      q.body.rotation.set(lean * 0.16, 0, Math.sin(t * 0.5 + i) * 0.02);
      const up = i === 2 ? 0.35 + lean * 0.65 : lean * 0.5;
      for (const [a, d] of [[q.l, -1], [q.r, 1]]) {
        a.position.set(x + d * 36, y + 136, z + 10 + lean * 20);
        a.rotation.set(-up * 1.5, 0, d * (0.2 + up * 1.9));
      }
    });
  });
};
/* snow coming off the mountain over the Black Camp */
(function () {
  const o = BACKDROP.blackcamp;
  BACKDROP.blackcamp = b => {
    o(b);
    const cx = b.lw / 2;
    const slide = b.moving(171, g => {
      for (let i = 0; i < 34; i++) {
        const r = g.rnd(16, 52);
        g.style({ c: g.pick(['#dfe7ee', '#c8d4de', '#eef3f6']), m: MAT.snow, j: 0.05, g: [0.7, 1.1] });
        g.rock(g.rnd(-190, 190), g.rnd(-40, 60) - Math.abs(i - 17) * 2, g.rnd(-30, 30), r * 1.3, r, r, { n: 9 });
      }
      g.sheet(0, -40, 30, 620, 300, MAT.smoke, { c: '#dce6ee', q: 0.7 });
    });
    b.live.push(() => {
      const a = L.sp && L.sp.ava;
      slide.visible = !!a && a.st === 1;
      if (!slide.visible) return;
      const k = 1 - a.t / M53.avaTell;
      slide.position.set(cx - 260 + k * 420, 430 - k * k * 420, -620 + k * 380);
      slide.scale.setScalar(0.35 + k * 0.85);
    });
  };
})();
