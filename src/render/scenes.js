'use strict';
/* ===== scenes: a backdrop for every region ===== (see src/render/backdrops.js for the kit) */
const FLAT_Z = [-48, -140, -320, -700, -1500, -3400]; /* ground sheets get coarser with distance */
function ground3(b, fn, col, o = {}) {
  const zs = o.z || [-b.d, -170, -420, -1000, -2300, -5200];
  for (let i = 0; i < zs.length - 1; i++) {
    const g = i < 2 ? b.near : i < 3 ? b.mid : b.far,
      [x0, x1] = b.span(zs[i + 1]),
      dz = zs[i] - zs[i + 1];
    g.style({ c: '#444', m: o.m == null ? MAT.soil : o.m, k: [1, 0.7, 0.34, 0.16, 0.08][i], j: 0 });
    /* every sheet has a skirt that hangs down behind the one in front, so no sky shows through the seam */
    const lip = dz / 6;
    g.land(x0, x1, zs[i + 1], zs[i] + (i ? lip : 0), Math.max(6, Math.round((x1 - x0) / (dz * 0.24))), i ? 8 : 7, i ? (x, z) => fn(x, z) - (z > zs[i] + lip * 0.3 ? 8 + dz * 0.03 : 0) : fn, col);
  }
  earth3(b, x => fn(x, zs[0]), zs[0]);
}
/* what the ground is made of, seen where the level goes below it: the back of a pit, the wall of a hollow */
function earth3(b, top, z = -b.d, deep = 1400) {
  const G = b.look.ground,
    n = b.near,
    [x0, x1] = b.span(z);
  for (let x = x0; x < x1; x += 48) {
    n.style({ c: G.col[0], m: G.mat, j: 0.04, k: G.k || 1 });
    n.face([[x, top(x) - deep, z], [x + 48, top(x + 48) - deep, z], [x + 48, top(x + 48), z], [x, top(x), z]], [0, 0, 1], null, [0.5, 0.5, 0.8, 0.8]);
  }
}

/* a paved floor between the level and whatever stands at the back of the room */
function floor3(b, z1, a = '#3a3844', c = '#2a2832', s = 26) {
  const [x0, x1] = b.span(z1);
  for (let z = -b.d + 2, j = 0; z > z1; z -= s, j++)
    for (let x = x0 - s, i = 0; x < x1 + s; x += s, i++) {
      b.near.style({ c: (i + j) & 1 ? a : c, m: MAT.flat, j: 0.07 });
      b.near.face([[x, -2, z - s], [x + s - 0.7, -2, z - s], [x + s - 0.7, -2, z - 0.7], [x, -2, z - 0.7]], [0, 1, 0]);
    }
}

/* ---------- Prologue: the walls of Kesh, burning ---------- */
BACKDROP.kesh = b => {
  const { near: n, mid: m, far: f } = b;
  /* the back parapet of the wall you stand on */
  const [a, z1] = [0, b.lw];
  n.style({ c: '#4a4248', m: MAT.ashlar, j: 0.04, g: [0.7, 1] });
  n.box((a + z1) / 2, -30, -b.d - 5, z1 - a, 44, 10, { b: 1 });
  n.merlons(a, z1, 14, -b.d - 5, 20, 17, 10, 0.75);
  for (let x = a + 70; x < z1; x += 210) {
    n.style({ c: '#241a1a', m: 0 });
    n.box(x, 14, -b.d - 6, 2, 74, 2);
    n.style({ c: '#7a1c1a', m: MAT.damask, k: 1.4 });
    n.cloth(x + 1, 86, x + 27, 82, -b.d - 6, 34, { cut: 'rag', sway: 1.8, n: 8 });
  }
  /* the plain far below, black with men */
  const plain = (x, z) => -150 + Math.sin(x * 0.004) * 8 + Math.sin(z * 0.006 + x * 0.002) * 6;
  ground3(b, plain, (x, y, z) => blend('#2a1c1a', '#3a2620', hsh(Math.round(x), Math.round(z))));
  for (const [z, st] of [[-420, 9], [-620, 11], [-900, 14]]) KIT3.host(m, ...b.span(z), plain, z, 4, { step: st, h: 15, fire: 0.09, cols: ['#1a1214', '#221618', '#120d0f'] });
  b.each(-560, 340, (x, i) => KIT3.siegetower(m, x + 90, plain(x, -560), -560 - (i % 3) * 90, 150 + (i % 2) * 30, { fire: i % 3 === 0 }));
  b.each(-800, 520, (x, i) => KIT3.trebuchet(m, x + 200, plain(x, -800), -800, 1.5));
  /* the city inside the walls, on fire */
  b.each(-1150, 96, (x, i) => {
    const h = m.rnd(60, 130);
    if (i % 3 === 0) KIT3.ruin(m, x, -150, -1150 - m.rnd(0, 200), 80, h, 40, { fire: i % 2 === 0, c: '#221618' });
    else KIT3.house(m, x, -150, -1150 - m.rnd(0, 260), m.rnd(60, 90), h, 60, { lit: 0.75, glow: ['#ff7a2c', '#ff9a3c'], wall: '#33242a', roof: '#1c1418' });
  });
  b.each(-1700, 430, (x, i) => {
    KIT3.tower(f, x, -150, -1700 - (i % 2) * 200, 46 + (i % 3) * 12, 300 + ((i * 97) % 160), { c: '#2c2026', roof: i % 2 ? 'cone' : 'merlon', rc: '#1a1216', lit: 0.8, flag: '#7a1c1a' });
    if (i % 2) KIT3.fire(f, x + 210, -6, -1730, 70, 120);
    KIT3.wall(f, x, x + 430, -150, -1760, 150, 40, { c: '#261b20' });
  });
  KIT3.cathedral(f, b.lw * 0.55, -150, -2300, 3.3, { c: '#2a1e24', rc: '#171014', glow: '#ff8a34' });
  KIT3.ridge(f, ...b.span(-5200), -4500, 700, 700, 5, { rock: '#24181c', snow: 0, base: -260 });
};

/* ---------- Act I ---------- */
BACKDROP.meadow = b => {
  const { near: n, mid: m, far: f } = b;
  const hill = (x, z) => Math.sin(x * 0.0061 + z * 0.004) * 9 * Math.min(1, (-z - b.d) / 200) + Math.sin(x * 0.0017 + 1) * 26 * Math.min(1, (-z - b.d) / 700) + Math.max(0, -z - 900) * 0.03 - Math.min(4, (-z - b.d) * 0.06);
  ground3(b, hill, (x, y, z) => blend(z > -600 ? '#6a5a30' : '#4a4430', '#8a7440', hsh(Math.round(x / 9), Math.round(z / 9)) * 0.7 + (Math.sin(z * 0.05 + x * 0.004) > 0.2 ? 0.3 : 0)));
  /* wheat running to the horizon, cut in strips */
  for (const [z, st, h] of [[-66, 7, 22], [-92, 8, 26], [-130, 9, 28], [-185, 11, 30], [-260, 14, 32]]) b.each(z, st, x => {
    if (Math.sin(x * 0.011 + z) > -0.35) n.style({ m: 0 }).tuft(x, hill(x, z) - 2, z, 5, h, 8, ['#a8863c', '#8a6a2e', '#c2a050', '#6e5a2c'], { sway: 0.8, w: 1.1, ear: '#cda954' });
  });
  b.each(-170, 330, (x, i) => {
    /* scarecrows that face you */
    const y = hill(x, -170);
    n.style({ c: '#241a16', m: MAT.bark, j: 0.1 });
    n.box(x, y, -170, 3, 52, 3);
    n.box(x, y + 36, -170, 38, 2.6, 2.6);
    n.style({ c: '#2c2420', m: MAT.damask, k: 2 });
    n.cloth(x - 17, y + 38, x + 17, y + 38, -168, 27, { cut: 'rag', sway: 0.7, n: 8 });
    n.style({ c: '#6a5a3a', m: MAT.damask, k: 3 });
    n.rock(x, y + 47, -169, 5.4, 6, 5, { n: 8 });
    n.style({ c: '#1a1210', m: 0 });
    n.lathe(x, y + 51, -169, [[9, 0], [8.6, 1], [4, 2], [3.4, 7], [0, 8]], 9);
  });
  b.each(-240, 190, (x, i) => i % 2 && LEVEL_PROPS.fence(n, x, hill(x, -240), -240));
  b.each(-520, 560, (x, i) => {
    const y = hill(x, -520);
    if (i % 3 === 1) {
      KIT3.ruin(m, x, y, -520, 100, 60, 50, { c: '#2a1c18', fire: 1 });
      KIT3.fire(m, x + 20, y + 40, -500, 60, 80);
    } else {
      KIT3.house(m, x, y, -540, 90, 46, 52, { wall: '#4a3a30', roof: '#241a1a', lit: 0.3, glow: ['#ff9a4a'] });
      LEVEL_PROPS.gallows(m, x + 130, hill(x + 130, -520), -520);
    }
  });
  b.each(-420, 260, (x, i) => {
    m.style({ c: '#1e1614', m: MAT.bark, j: 0.1 });
    if (i % 2) m.tree(x + 60, hill(x + 60, -420), -420 - (i % 3) * 50, 130 + ((i * 37) % 60), { depth: 4, spread: 0.7, lean: 0.12 });
  });
  /* the hunt on the ridge */
  b.each(-1300, 210, (x, i) => {
    const y = hill(x, -1300);
    f.style({ c: '#120c0e', m: 0 });
    f.box(x, y + 14, -1300, 34, 14, 9, { tx: 0.86 });
    for (const q of [-12, -6, 8, 14]) f.box(x + q, y, -1300, 3, 16, 3);
    f.box(x + 19, y + 24, -1300, 9, 16, 6, { tx: 0.8 });
    f.box(x - 2, y + 26, -1300, 10, 20, 7);
    f.box(x + 5, y + 20, -1300, 1.4, 48, 1.4);
    f.style({ c: '#ff8a34', m: 0, e: 1 });
    f.prism(x + 5, y + 68, -1300, 3.4, 0, 10, 4);
  });
  KIT3.ridge(f, ...b.span(-3600), -2600, 900, 300, 3, { rock: '#3a2a2a', snow: 0, wide: 1500 });
  KIT3.ridge(f, ...b.span(-5400), -4300, 900, 620, 9, { rock: '#432a2c', snow: 0, wide: 2200 });
};
BACKDROP.fen = b => {
  const { near: n, mid: m, far: f } = b;
  const mud = (x, z) => -9 + Math.sin(x * 0.02 + z * 0.03) * 5 + Math.sin(x * 0.007) * 6;
  ground3(b, mud, (x, y, z, up) => blend('#1c2418', '#33402a', hsh(Math.round(x / 7), Math.round(z / 7))));
  /* standing water between the hummocks */
  n.style({ c: '#26343a', m: MAT.snow, k: 0.5, j: 0, e: 0.03 });
  for (const [z0, z1, g] of [[-b.d, -420, n], [-420, -1000, m], [-1000, -5000, f]]) {
    const [x0, x1] = b.span(z1);
    g.style({ c: '#2a3a40', m: MAT.snow, k: 0.4, j: 0, e: 0.04 });
    g.face([[x0, -9, z0], [x1, -9, z0], [x1, -9, z1], [x0, -9, z1]], [0, 1, 0]);
  }
  for (const [z, st, h] of [[-70, 16, 30], [-110, 20, 36], [-190, 26, 40], [-300, 34, 44]]) b.each(z, st, x => n.style({ m: 0 }).tuft(x + n.rnd(-8, 8), mud(x, z) - 3, z, 9, h, 7, ['#3a4c2a', '#50643a', '#2c3a24', '#44384a'], { sway: 0.7, w: 1 }));
  const moss = (g, X, Y, Z) => {
    g.style({ c: g.pick(['#3a4a2c', '#4a5c34', '#2e3c26']), m: 0, j: 0.12 });
    g.tuft(X, Y, Z, 9, -g.rnd(20, 58), 9, ['#3a4a2c', '#4a5c34', '#2e3c26', '#566a3c'], { sway: 0.9, w: 1.3 });
  };
  for (const [z, st, h] of [[-120, 300, 330], [-300, 260, 380], [-560, 230, 420]]) b.each(z, st, (x, i) => {
    const g = z > -200 ? n : m;
    g.style({ c: z > -200 ? '#16171a' : '#1e2024', m: MAT.bark, j: 0.06 });
    g.tree(x + g.rnd(-60, 60), -14, z - g.rnd(0, 60), h * g.rnd(0.8, 1.1), { depth: 4, spread: 0.8, r: h * 0.05, leaf: (q, X, Y, Z) => q.r() < 0.42 && moss(q, X, Y, Z), droop: 0.5 });
  });
  b.each(-420, 430, (x, i) => {
    const g = m,
      y = -10,
      z = -420 - (i % 2) * 110;
    g.style({ c: '#2a221e', m: MAT.plank, k: 0.8, j: 0.08 });
    for (const [q, r] of [[-22, -14], [22, -14], [-22, 14], [22, 14], [0, 14]]) g.tube([[x + q * 1.15, y - 8, z + r], [x + q, y + 42, z + r]], 1.8, 1.5, 5);
    g.box(x, y + 40, z, 60, 3, 40);
    KIT3.house(g, x, y + 43, z, 46, 28, 30, { wall: '#332a26', roof: '#1a1716', lit: 0.8, glow: ['#c4e07a', '#ffc060'], timber: false, wm: MAT.plank, rh: 24, front: false });
    g.style({ c: '#2a221e', m: 0 });
    LEVEL_PROPS.ladder(g, x + 30, y, z + 20, 48, 48);
    g.rope(x + 30, y + 50, x + 215, y + 58, z, 12, 0.6);
  });
  b.each(-900, 150, (x, i) => {
    f.style({ c: '#20222a', m: 0, j: 0.1 });
    f.tree(x, -12, -900 - (i % 4) * 160, 300 + ((i * 53) % 160), { depth: 3, spread: 0.7, roots: 0, r: 11 });
  });
  b.each(-1900, 120, (x, i) => {
    f.style({ c: '#2a2a36', m: 0, j: 0.1 });
    f.box(x, -10, -1900 - (i % 3) * 200, 16, 420 + ((i * 71) % 260), 16, { tx: 0.5 });
  });
  KIT3.ridge(f, ...b.span(-5000), -3800, 900, 380, 12, { rock: '#30303e', snow: 0 });
};
BACKDROP.ashes = b => {
  const { near: n, mid: m, far: f } = b;
  const dune = (x, z) => -4 + (Math.sin(x * 0.008 + z * 0.012) * 10 + Math.sin(x * 0.0031 + z * 0.002 + 1.7) * 26 + Math.abs(Math.sin(x * 0.0044 - z * 0.006)) * 16) * Math.min(1, (-z - b.d) / 260);
  ground3(b, dune, (x, y, z, up) => blend('#a88a5c', '#d2b684', clamp(up * 1.4 - 0.7 + hsh(Math.round(x / 6), Math.round(z / 6)) * 0.3, 0, 1)), { m: MAT.snow });
  b.each(-150, 250, (x, i) => {
    if (i % 2) {
      n.style({ c: '#c8b890', m: 0, j: 0.06, g: [0.6, 1.1] });
      LEVEL_PROPS.ribs(n, x, dune(x, -150) - 3, -150);
    } else KIT3.ruin(n, x, dune(x, -160) - 6, -160, 90, 70, 18, { c: '#7a6a54' });
  });
  b.each(-330, 300, (x, i) => {
    const y = dune(x, -330) - 14;
    m.at(x, y, -330 - (i % 3) * 60, { rz: (i % 2 ? -1 : 1) * (0.08 + (i % 3) * 0.06) }, () => KIT3.tower(m, 0, 0, 0, 30 + (i % 3) * 7, 190 + ((i * 61) % 120), { c: '#6e5e4c', roof: 'none', lit: 0, win: 4, k: 0.7 }));
    m.style({ c: '#5a4c40', m: MAT.brick, k: 0.7 });
    m.archWall(x + 130, y, -340, 90, 90, 40, 40, 14, { p: 1 });
  });
  b.each(-760, 380, (x, i) => {
    const y = dune(x, -760) - 30;
    KIT3.wall(m, x - 160, x + 150, y, -780, 110 + (i % 2) * 50, 34, { c: '#75644f', m: MAT.ashlar });
    m.at(x + 60, y, -760, { rz: 0.1 }, () => KIT3.tower(m, 0, 0, 0, 44, 330, { c: '#66564a', roof: i % 2 ? 'merlon' : 'none', lit: 0 }));
  });
  b.each(-1700, 620, (x, i) => {
    f.at(x, -80, -1700, { rz: i % 2 ? 0.05 : -0.09 }, () => KIT3.tower(f, 0, 0, 0, 80, 640 + (i % 3) * 120, { c: '#8c7860', roof: 'none', lit: 0 }));
    KIT3.cathedral(f, x + 330, -110, -1900, 2.4, { c: '#85725a', rc: '#6a5a48', glow: '#4a3a30' });
  });
  KIT3.ridge(f, ...b.span(-5200), -3900, 1000, 420, 15, { rock: '#a08a68', snow: 0, wide: 1700 });
};
BACKDROP.pass = b => {
  const { near: n, mid: m, far: f } = b;
  const slope = (x, z) => -30 + (Math.sin(x * 0.011 + z * 0.02) * 14 + Math.abs(Math.sin(x * 0.0052 + z * 0.004)) * 60) * Math.min(1, (-z - b.d) / 300);
  ground3(b, slope, (x, y, z, up) => blend('#6a7886', '#c4d0d8', clamp(up * 1.9 - 0.9, 0, 1)), { m: MAT.snow });
  for (const [z, st, h] of [[-130, 74, 90], [-230, 60, 110], [-380, 66, 130]]) b.each(z, st, (x, i) => {
    if (hsh(i, z) > 0.42) KIT3.pine(z > -200 ? n : m, x + hsh(i, 3) * 40, slope(x, z) - 4, z, h * (0.7 + hsh(i, 5) * 0.6), z > -200 ? '#1c2628' : '#26323a', '#8fa0ae');
  });
  b.each(-620, 760, (x, i) => {
    /* a monastery on its crag, prayer flags between */
    const y = 90 + (i % 2) * 70,
      z = -680;
    m.style({ c: '#3c444e', m: MAT.rock, k: 0.4, j: 0.03, g: [0.6, 1.1] });
    m.lathe(x, -60, z, [[170, 0], [120, y * 0.5], [92, y], [84, y + 58]], 9);
    for (let k = 0; k < 3; k++) {
      m.style({ c: '#5a4a44', m: MAT.plaster, k: 0.5, g: [0.6, 1.1] });
      m.box(x, y + k * 42, z, 96 - k * 26, 32, 60 - k * 14);
      m.style({ c: '#2a2026', m: MAT.shingle, k: 0.5 });
      m.prism(x, y + 32 + k * 42, z, (96 - k * 26) * 0.82, (96 - k * 26) * 0.4, 14, 4, { a: Math.PI / 4 });
      m.style({ c: '#f0a044', m: 0, e: 0.6 });
      for (let q = -1; q <= 1; q++) if (m.r() < 0.7) m.box(x + q * (26 - k * 8), y + 10 + k * 42, z + 31 - k * 7, 5, 9, 0.6);
    }
    for (let q = 0; q < 2; q++) {
      const x1 = x + 380,
        y1 = 160 + ((i + 1) % 2) * 70 - q * 30;
      m.style({ c: '#1c1c22', m: 0 });
      m.rope(x + 40, y + 60 - q * 30, x1, y1, z + 20, 34, 0.7, 14);
      for (let k = 1; k < 16; k++) {
        const u = k / 16,
          yy = (y + 60 - q * 30) * (1 - u) + y1 * u - 34 * 4 * u * (1 - u);
        m.style({ c: ['#a8443a', '#c8b070', '#d8dce0', '#5a7484'][k % 4], m: 0 });
        m.cloth(x + 40 + (x1 - x - 40) * u, yy, x + 52 + (x1 - x - 40) * u, yy, z + 20, 13, { sway: 1.4, n: 2, m: 2 });
      }
    }
  });
  KIT3.ridge(m, ...b.span(-1400), -900, 420, 460, 21, { rock: '#4a535e', snow: '#c8d4dc', snowAt: 0.3, wide: 800, k: 0.3 });
  KIT3.ridge(f, ...b.span(-3000), -2000, 800, 980, 24, { rock: '#5a6470', snow: '#c4d0d8', snowAt: 0.32, wide: 1300 });
  KIT3.ridge(f, ...b.span(-5600), -4300, 900, 1900, 29, { rock: '#6c7884', snow: '#c0ccd6', snowAt: 0.3, wide: 2200 });
};
BACKDROP.fort = b => {
  const { near: n, mid: m, far: f } = b;
  const yard = (x, z) => -3 + Math.sin(x * 0.02 + z * 0.02) * 2 - Math.max(0, -z - 300) * 0.1;
  ground3(b, yard, (x, y, z, up) => blend('#5c6678', '#a4b0c2', 0.4 + hsh(Math.round(x / 8), Math.round(z / 8)) * 0.6), { m: MAT.snow });
  b.each(-250, 420, (x, i) => {
    KIT3.wall(n, x - 210, x + 210, -6, -270, 124, 30, { c: '#4c4a50', k: 0.8 });
    KIT3.tower(n, x, -6, -256, 38, 210 + (i % 2) * 40, { c: '#54525a', roof: i % 2 ? 'cone' : 'merlon', rc: '#2a2a36', lit: 0.7, k: 0.8, flag: '#a8a8a0' });
    n.style({ c: '#b4c0d0', m: MAT.snow });
    n.box(x + 210, 118, -270, 180, 3, 31, { b: 1 });
    LEVEL_PROPS.brazier(n, x + 100, 118, -262);
    LEVEL_PROPS.brazier(n, x - 120, 118, -262);
    KIT3.house(n, x + 120, -5, -190, 70, 40, 34, { wall: '#4a4240', roof: '#a4b2c4', lit: 0.7, rh: 26, front: false });
  });
  b.each(-620, 540, (x, i) => {
    KIT3.tower(m, x + 200, -40, -640, 64, 430, { c: '#3e4048', roof: 'merlon', lit: 0.6, k: 0.5, flag: '#8a8a86' });
    KIT3.wall(m, x - 100, x + 500, -40, -700, 210, 50, { c: '#383a44' });
  });
  KIT3.ridge(f, ...b.span(-3000), -1700, 800, 800, 31, { rock: '#2c313e', snow: '#aeb9c8', snowAt: 0.32, wide: 1200 });
  KIT3.ridge(f, ...b.span(-5600), -4100, 900, 1600, 33, { rock: '#343a4a', snow: '#b4bfce', snowAt: 0.3, wide: 2000 });
};

/* ---------- Act II ---------- */
BACKDROP.villages = b => {
  const { near: n, mid: m, far: f } = b;
  const field = (x, z) => -3 + Math.sin(x * 0.009 + z * 0.01) * 5 * Math.min(1, (-z - b.d) / 200) + Math.max(0, -z - 700) * 0.02;
  ground3(b, field, (x, y, z) => blend('#5a4426', '#94743a', hsh(Math.round(x / 9), Math.round(z / 9)) * 0.6 + (Math.sin(z * 0.08) > 0.3 ? 0.4 : 0)));
  for (const [z, st, h] of [[-74, 9, 24], [-104, 11, 28], [-330, 17, 32]]) b.each(z, st, x => Math.sin(x * 0.009 + z) > 0.1 && n.style({ m: 0 }).tuft(x, field(x, z) - 2, z, 5, h, 8, ['#b88c3a', '#94702e', '#cfa650'], { sway: 0.7, w: 1.1, ear: '#dcb85e' }));
  b.each(-190, 128, (x, i) => {
    KIT3.house(n, x + n.rnd(-14, 14), field(x, -190) - 2, -190 - (i % 2) * 40, n.rnd(74, 100), n.rnd(46, 62), 52, { wall: n.pick(['#8c6a58', '#9a7a5e', '#7a5a50']), roof: n.pick(['#4a2c30', '#5a3a2c', '#3c2830']), lit: 0.66 });
    if (i % 3 === 0) LEVEL_PROPS.sheaf(n, x + 62, field(x, -140), -140);
    if (i % 4 === 1) LEVEL_PROPS.hay(n, x + 56, field(x, -150), -150);
  });
  /* bunting and a maypole: the festival nobody is enjoying */
  b.each(-120, 210, (x, i) => {
    n.style({ c: '#3a261e', m: 0 });
    n.box(x, field(x, -120), -120, 3, 92, 3);
    n.rope(x, 90, x + 210, 90, -120, 17, 0.45, 12);
    for (let k = 1; k < 18; k++) {
      const u = k / 18;
      n.style({ c: ['#d8b45a', '#e8dcc0', '#a83a30'][k % 3], m: 0 });
      n.poly([[x + 210 * u - 4, 90 - 68 * u * (1 - u), -119], [x + 210 * u + 4, 90 - 68 * u * (1 - u), -119], [x + 210 * u, 80 - 68 * u * (1 - u), -118]]);
    }
  });
  b.each(-420, 700, (x, i) => {
    m.style({ c: '#e8dcc0', m: 0 });
    m.box(x, field(x, -420), -420, 5, 190, 5);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.28;
      m.style({ c: k & 1 ? '#c4a04a' : '#a8382e', m: 0 });
      m.tube([[x, 186, -420], [x + Math.cos(a) * 80, 8, -420 + Math.sin(a) * 60]], 1, 1, 3);
    }
  });
  b.each(-560, 160, (x, i) => KIT3.house(m, x, field(x, -560), -560 - (i % 3) * 80, 110, 66, 70, { wall: '#7a5a54', roof: '#3a2630', lit: 0.6 }));
  b.each(-1500, 380, (x, i) => {
    KIT3.wall(f, x - 190, x + 190, -20, -1560, 210, 40, { c: '#3e2a34' });
    KIT3.tower(f, x, -20, -1540, 60, 340 + (i % 2) * 60, { c: '#442e38', roof: 'merlon', lit: 0.6, flag: '#a83a30', square: 1 });
  });
  KIT3.cathedral(f, b.lw * 0.6, -20, -2500, 3.6, { c: '#3a2632', rc: '#241822', glow: '#ff9a4a' });
  KIT3.ridge(f, ...b.span(-5400), -4400, 700, 460, 41, { rock: '#583840', snow: 0 });
};
BACKDROP.slums = b => {
  const { near: n, mid: m, far: f } = b;
  const mud = (x, z) => -5 + Math.sin(x * 0.03 + z * 0.02) * 2;
  ground3(b, mud, (x, y, z) => blend('#2a241c', '#3e382a', hsh(Math.round(x / 6), Math.round(z / 6))));
  const stack = (g, x, z, w, lv, o) => {
    /* rooms piled on rooms, each a little out of true */
    let y = -6;
    for (let k = 0; k < lv; k++) {
      const h = g.rnd(38, 54),
        ww = w * g.rnd(0.86, 1.14),
        xx = x + g.rnd(-7, 7);
      g.at(xx, y, z, { rz: g.rnd(-0.028, 0.028) }, () => KIT3.house(g, 0, 0, 0, ww, h, 46, { wall: g.pick(o.w), roof: g.pick(o.r), lit: o.lit, glow: ['#ffb04a', '#ff8a3c', '#d8c060'], rh: k === lv - 1 ? 30 : 5, wm: g.r() < 0.5 ? MAT.plank : MAT.plaster }));
      if (g.r() < 0.6) {
        g.style({ c: '#33281e', m: MAT.plank });
        g.box(xx + ww * 0.3, y + h * 0.5, z + 30, ww * 0.44, 2, 16);
        for (const q of [0.1, 0.5]) g.box(xx + ww * q, y + h * 0.5, z + 37, 1.4, 11, 1.4);
        g.box(xx + ww * 0.3, y + h * 0.5 + 10, z + 37, ww * 0.44, 1.2, 1.2);
      }
      y += h + 2;
    }
  };
  b.each(-140, 104, (x, i) => stack(n, x, -150 - (i % 2) * 24, 88, 3 + (i % 3), { w: ['#4a3c2c', '#54452f', '#3e3428'], r: ['#2a221c', '#332a20'], lit: 0.44 }));
  b.each(-120, 180, (x, i) => {
    for (let k = 0; k < 2; k++) {
      const y = 76 + k * 74 + (i % 3) * 16;
      n.style({ c: '#1c1612', m: 0 });
      n.rope(x, y, x + 180, y + 10, -112, 13, 0.4, 10);
      for (let q = 1; q < 9; q++) {
        const u = q / 9,
          yy = y + 10 * u - 52 * u * (1 - u);
        n.style({ c: n.pick(['#a8a08a', '#8a7a58', '#6a6a4a', '#7a4a3c', '#c0b490']), m: MAT.damask, k: 3 });
        n.cloth(x + 180 * u - 5, yy, x + 180 * u + 5, yy, -112, n.rnd(11, 20), { sway: 0.9, n: 4, m: 3, folds: 2 });
      }
    }
  });
  b.each(-330, 126, (x, i) => stack(m, x, -340 - (i % 3) * 50, 112, 5 + (i % 3), { w: ['#3c342a', '#463c2e'], r: ['#241e1a'], lit: 0.36 }));
  b.each(-800, 170, (x, i) => {
    f.style({ c: '#2e2a22', m: MAT.brick, k: 0.3, j: 0.08, g: [0.6, 1.1] });
    f.box(x, -10, -820 - (i % 3) * 120, 150, 330 + ((i * 83) % 190), 90);
    f.style({ c: '#26221e', m: MAT.brick, k: 0.4 });
    f.box(x + 40, 330, -800, 26, 150, 26);
    for (let k = 0; k < 5; k++) {
      f.style({ c: '#ffae4a', m: 0, e: 0.7 });
      f.box(x + f.rnd(-60, 60), f.rnd(40, 330), -770 - (i % 3) * 120, 8, 13, 0.6);
    }
  });
  b.each(-1900, 480, (x, i) => KIT3.wall(f, x - 240, x + 240, -20, -1900, 760, 80, { c: '#33322a', k: 0.2 }));
};
BACKDROP.oldcity = b => {
  const { near: n, mid: m, far: f } = b;
  const st = (x, z) => -3 - Math.max(0, -z - 500) * 0.03;
  ground3(b, st, (x, y, z) => blend('#3a3c46', '#565864', hsh(Math.round(x / 5), Math.round(z / 5))), { m: MAT.cobble });
  b.each(-170, 118, (x, i) => {
    KIT3.house(n, x + n.rnd(-5, 5), -4, -190 - (i % 3) * 14, n.rnd(98, 116), n.rnd(104, 152), 60, { wall: n.pick(['#b0a48c', '#a89a80', '#9c9688', '#b4a288']), roof: n.pick(['#363c4a', '#2e3442', '#40384a']), lit: 0.4, front: i % 2 === 0, rh: n.rnd(44, 64) });
    n.style({ c: '#6a6660', m: MAT.flat });
    n.box(x, -4, -150, 30, 5, 20, { b: 1 });
  });
  b.each(-120, 230, (x, i) => {
    LEVEL_PROPS.lamppost(n, x + 40, -4, -112, 48, 90);
    if (i % 2) LEVEL_PROPS.stall(n, x + 150, -4, -126);
    n.style({ c: '#1c1a20', m: 0 });
    n.rope(x - 60, 128, x + 170, 122, -140, 12, 0.4, 10);
    for (let k = 1; k < 8; k++) {
      n.style({ c: '#f0a850', m: 0, e: 0.6 });
      n.box(x - 60 + (230 * k) / 8, 121 - 48 * (k / 8) * (1 - k / 8), -139, 3.4, 4.4, 3.4);
    }
  });
  b.each(-420, 132, (x, i) => KIT3.house(m, x, -6, -430 - (i % 3) * 60, m.rnd(110, 134), m.rnd(150, 230), 90, { wall: m.pick(['#7c7a7c', '#86806f', '#74707a']), roof: '#2a303e', lit: 0.5, rh: m.rnd(56, 80) }));
  b.each(-900, 300, (x, i) => {
    KIT3.tower(m, x, -20, -900, 40, 400 + ((i * 67) % 130), { c: '#4c5060', roof: 'cone', rc: '#262c3a', lit: 0.6, square: i % 2 === 0, rh: 140 });
    KIT3.house(m, x + 150, -20, -840, 170, 260, 120, { wall: '#5c5c66', roof: '#262c3a', lit: 0.45, rh: 90 });
  });
  KIT3.cathedral(f, b.lw * 0.5, -30, -1500, 3.1, { c: '#4e5468', rc: '#262c3c', glow: '#ffc874' });
  KIT3.cathedral(f, b.lw * 0.5 + 1700, -30, -2300, 3.4, { c: '#454b5e', rc: '#232838', glow: '#ffc874', ry: 0.3 });
  b.each(-2200, 170, (x, i) => KIT3.house(f, x, -40, -2200 - (i % 4) * 160, 190, 260 + ((i * 41) % 130), 120, { wall: '#3c4254', roof: '#222838', lit: 0.4, timber: false, rh: 110 }));
};
BACKDROP.royal = b => {
  const { near: n, mid: m, far: f } = b;
  const st = (x, z) => -60;
  ground3(b, st, () => '#2a1a22', { m: MAT.cobble });
  /* through the windows: the garden terrace, then the palace itself against a red night */
  b.each(-150, 150, (x, i) => {
    n.style({ c: '#5c4650', m: MAT.flat, j: 0.06 });
    n.box(x, -20, -150, 150, 34, 8);
    for (let k = -4; k <= 4; k++) n.lathe(x + k * 16, 14, -150, [[3, 0], [4, 5], [2, 10], [3.4, 16]], 7);
    n.box(x, 30, -150, 150, 4, 10);
    if (i % 2) {
      n.style({ c: '#6a545c', m: MAT.plaster });
      LEVEL_PROPS.statue(n, x + 60, 34, -150, 48, 200);
    }
  });
  b.each(-420, 210, (x, i) => {
    m.style({ c: '#20181c', m: 0 });
    m.lathe(x, -60, -420, [[4, 0], [5, 60], [26, 70], [20, 150], [4, 230]], 7);
  });
  b.each(-1000, 330, (x, i) => {
    KIT3.tower(m, x, -60, -1000 - (i % 2) * 160, 54, 520 + ((i * 53) % 200), { c: '#3c2830', roof: 'cone', rc: '#22141c', lit: 0.8, flag: '#a83030', rh: 190 });
    KIT3.house(m, x + 160, -60, -980, 230, 320, 140, { wall: '#4a343c', roof: '#22161e', lit: 0.7, timber: false, rh: 120 });
  });
  KIT3.cathedral(f, b.lw * 0.5, -80, -2100, 4, { c: '#3a2430', rc: '#1e121a', glow: '#ff7a48' });
};
BACKDROP.bridge = b => {
  const { near: n, mid: m, far: f } = b;
  /* balustrade behind you, kings of stone along it */
  n.style({ c: '#4e484e', m: MAT.ashlar, j: 0.04, g: [0.7, 1.05] });
  n.box(b.lw / 2, -70, -b.d - 6, b.lw + 900, 76, 12);
  n.box(b.lw / 2, 27, -b.d - 6, b.lw + 900, 5, 14, { b: 1 });
  for (let x = 0; x < b.lw; x += 15) {
    n.style({ c: '#5a545a', m: 0, j: 0.08 });
    n.lathe(x, 6, -b.d - 6, [[2.6, 0], [4.2, 6], [2, 13], [3.4, 21]], 7);
  }
  for (let x = 90; x < b.lw; x += 230) {
    n.style({ c: '#46404a', m: MAT.ashlar });
    n.box(x, -40, -b.d - 12, 34, 84, 26, { b: 2 });
    n.at(x, 44, -b.d - 12, { s: 1.75 }, () => LEVEL_PROPS.statue(n, 0, 0, 0, 48, 200));
    LEVEL_PROPS.brazier(n, x + 115, 32, -b.d - 6);
  }
  /* the gulf, and the bridge's own arches marching away */
  b.each(-520, 420, (x, i) => {
    m.style({ c: '#332a30', m: MAT.ashlar, k: 0.5, j: 0.04, g: [0.4, 1.05] });
    m.box(x, -560, -560, 90, 560, 70);
    m.archWall(x + 210, -300, -560, 330, 330, 300, 90, 60, { n: 12 });
    m.box(x + 210, 30, -560, 420, 14, 80);
    m.merlons(x, x + 420, 44, -536, 22, 18, 8);
    if (i % 2) KIT3.tower(m, x, 44, -560, 44, 210, { c: '#3a2e34', roof: 'cone', rc: '#1e1418', lit: 0.8, flag: '#b03030' });
  });
  /* the palace */
  const px = b.lw * 0.62;
  for (let i = -5; i <= 5; i++) KIT3.tower(f, px + i * 190, -420, -1900 - Math.abs(i) * 60, 74 - Math.abs(i) * 4, 1080 - Math.abs(i) * 110 + ((i * 71) & 63), { c: '#2c2026', roof: 'cone', rc: '#170f13', lit: 0.8, rh: 330, flag: '#b02c2c', win: 6, k: 0.2 });
  KIT3.wall(f, px - 1500, px + 1500, -420, -1820, 620, 120, { c: '#2a1f25', k: 0.2 });
  KIT3.cathedral(f, px, -160, -1780, 4.4, { c: '#33242b', rc: '#180f14', glow: '#ff5a34' });
  b.each(-3000, 260, (x, i) => KIT3.tower(f, x, -500, -3000 - (i % 3) * 220, 90, 760 + ((i * 97) % 420), { c: '#3a1c22', roof: 'cone', rc: '#28141a', lit: 0.4, rh: 260 }));
  /* mist in the gulf */
  const [x0, x1] = b.span(-4000);
  f.style({ c: '#5a1c20', m: MAT.snow, k: 0.1, e: 0.12, j: 0 });
  f.face([[x0, -430, -700], [x1, -430, -700], [x1, -430, -5000], [x0, -430, -5000]], [0, 1, 0]);
};

/* ---------- Act III: under the city ---------- */
function cavern(b, o) {
  /* a hall too big to be real: rows of pillars going back into the haze */
  const { near: n, mid: m, far: f } = b;
  for (const [z, st, r, h, g] of [[-190, 260, 26, 900, n], [-430, 330, 44, 1200, m], [-900, 470, 80, 1700, m], [-1900, 760, 150, 2600, f]]) b.each(z, st, (x, i) => {
    g.style({ c: tone(o.c, 1 - 0.05 * (i % 2)), m: o.m, k: 90 / (r * 4), j: 0.05, g: [0.8, 1] });
    const y = -340;
    if (o.round !== 0) g.lathe(x, y, z, [[r * 1.5, 0], [r * 1.4, h * 0.03], [r, h * 0.06], [r * 0.92, h * 0.5], [r, h * 0.62], [r * 1.5, h * 0.7]], 10);
    else g.box(x, y, z, r * 2, h, r * 2);
    g.arch(x + st / 2, y + h * 0.42, z, st - r * 2, 0, r * 0.7, r * 1.2, { ring: 1, p: o.p, n: 11 });
    if (o.each) o.each(g, x, z, r, i);
  });
}
BACKDROP.hell = b => {
  const { near: n, mid: m, far: f } = b;
  cavern(b, { c: '#3a2222', m: MAT.brick, p: 1, each: (g, x, z, r, i) => {
    if (i % 2) KIT3.fire(g, x + r * 3, -330 + g.rnd(0, 260), z + r, r * 1.6, r * 4);
    LEVEL_PROPS.cage(g, x + r * 2.6, -60 + (i % 3) * 120, z, 48, 330);
  } });
  /* a stair that goes on down */
  b.each(-300, 560, (x, i) => {
    for (let k = 0; k < 22; k++) {
      m.style({ c: '#4a2c28', m: MAT.flat, j: 0.08 });
      m.box(x + k * 15 * (i % 2 ? 1 : -1), -300 + k * 13, -320, 17, 14, 70, { b: 1 });
    }
  });
  const [x0, x1] = b.span(-5000);
  f.style({ c: '#ff6a1c', m: MAT.rock, k: 0.08, e: 0.85, j: 0 });
  f.face([[x0, -350, -b.d - 20], [x1, -350, -b.d - 20], [x1, -350, -5000], [x0, -350, -5000]], [0, 1, 0]);
};
BACKDROP.kiln = b => {
  const { near: n, mid: m, far: f } = b;
  cavern(b, { c: '#3c2826', m: MAT.brick, each: () => {} });
  b.each(-340, 380, (x, i) => {
    /* kilns the size of churches, saints standing in the mouths */
    const y = -340 + (i % 2) * 180;
    m.style({ c: '#46302c', m: MAT.brick, k: 0.6, j: 0.05, g: [0.6, 1.1] });
    m.lathe(x, y, -430, [[130, 0], [140, 80], [120, 220], [60, 330], [34, 400], [38, 460]], 14);
    m.style({ c: '#ff7a24', m: MAT.rock, k: 0.4, e: 1 });
    m.box(x, y, -296, 74, 96, 4);
    m.style({ c: '#5a403a', m: MAT.flat });
    m.arch(x, y, -290, 74, 74, 16, 14, { n: 11 });
    m.style({ c: '#120a0a', m: 0 });
    m.at(x, y, -286, { s: 2 }, () => LEVEL_PROPS.statue(m, 0, 0, 0, 48, 200));
    KIT3.fire(m, x, y, -290, 40, 90);
  });
  const [x0, x1] = b.span(-5000);
  f.style({ c: '#e85a1c', m: MAT.rock, k: 0.08, e: 0.8, j: 0 });
  f.face([[x0, -350, -500], [x1, -350, -500], [x1, -350, -5000], [x0, -350, -5000]], [0, 1, 0]);
};
BACKDROP.breach = b => {
  const { near: n, mid: m, far: f } = b;
  /* the mountain split open: broken columns, falling stone hanging in the air, light from above */
  b.each(-200, 230, (x, i) => {
    n.style({ c: '#443836', m: MAT.ashlar, k: 0.8, j: 0.06, g: [0.5, 1.1] });
    const h = 220 + ((i * 83) % 260);
    n.lathe(x, -240, -210, [[30, 0], [24, 26], [22, h * 0.9], [26, h]], 9);
    n.rock(x + 10, -240 + h + 10, -210, 26, 18, 22, { n: 8 });
  });
  for (const [z, g, k] of [[-260, n, 12], [-520, m, 30], [-1100, m, 60]]) b.each(z, k * 5, (x, i) => {
    g.style({ c: g.pick(['#4a3c3a', '#3c3030', '#54443e']), m: MAT.rock, k: 0.4, j: 0.08 });
    g.rock(x, g.rnd(-200, 620), z + g.rnd(-90, 90), k * g.rnd(0.5, 1.3), k * g.rnd(0.4, 1), k, { n: 8 });
  });
  b.each(-900, 520, (x, i) => {
    m.style({ c: '#3a2c2c', m: MAT.rock, k: 0.2, j: 0.03, g: [0.5, 1.1] });
    m.lathe(x, -400, -960, [[260, 0], [190, 300], [120, 700], [160, 1100], [280, 1500]], 9);
  });
  /* the split has no bottom: the far walls go down as far as anybody can look */
  KIT3.ridge(f, ...b.span(-3000), -1900, 800, 1500, 51, { rock: '#4a2e2a', snow: 0, wide: 1000, base: -2600 });
  KIT3.ridge(f, ...b.span(-5600), -4000, 900, 2300, 57, { rock: '#5c342c', snow: 0, wide: 1700, base: -4600 });
};
BACKDROP.cathedral = b => {
  const { near: n, mid: m, far: f } = b;
  cavern(b, { c: '#3a3844', m: MAT.ashlar, p: 1 });
  b.each(-250, 260, (x, i) => {
    n.style({ c: '#2c2a34', m: MAT.ashlar, k: 0.8, g: [0.6, 1.05] });
    n.archWall(x, -20, -270, 260, 640, 74, 250, 16, { p: 1, n: 12 });
    for (let r = 0; r < 26; r++)
      for (let c = 0; c < 6; c++) {
        const yy = 10 + r * 12;
        if (yy > 250 && Math.abs(c - 2.5) * 12 > (330 - yy) * 0.5) continue;
        n.style({ c: n.pick(['#8c2430', '#24406c', '#a07428', '#2e5a4a', '#5a2a5c', '#b08a50']), m: 0, e: n.rnd(0.3, 0.75), j: 0.2 });
        n.box(x - 31 + c * 12.4, yy, -278, 11.4, 11, 0.6);
      }
  });
  b.each(-120, 150, (x, i) => LEVEL_PROPS.candelabra(n, x, -4, -120));
};
BACKDROP.garden = b => {
  const { near: n, mid: m, far: f } = b;
  const gr = (x, z) => -4 + Math.sin(x * 0.012 + z * 0.01) * 6;
  ground3(b, gr, (x, y, z) => blend('#26343a', '#46606a', hsh(Math.round(x / 8), Math.round(z / 8))));
  for (const [z, st, h] of [[-90, 150, 200], [-230, 170, 260], [-480, 190, 320]]) b.each(z, st, (x, i) => {
    const g = z > -240 ? n : m;
    g.style({ c: '#d8dce4', m: MAT.bark, j: 0.05, g: [0.6, 1.1] });
    g.tree(x + g.rnd(-40, 40), -6, z, h, { depth: 4, leaf: (q, X, Y, Z) => {
      q.style({ c: q.pick(['#e8b8c8', '#d898b0', '#f0d0d8']), m: 0, j: 0.12, e: 0.06 });
      q.rock(X, Y, Z, 11, 7, 8, { n: 7, m: 4 });
    } });
  });
  b.each(-300, 420, (x, i) => {
    m.style({ c: '#8c2c2c', m: 0, j: 0.05 });
    for (const s of [-1, 1]) m.lathe(x + s * 44, -6, -300, [[6, 0], [5, 10], [4.6, 110]], 8);
    m.box(x, 104, -300, 122, 9, 9);
    m.box(x, 84, -300, 100, 6, 6);
  });
  KIT3.ridge(f, ...b.span(-4000), -2200, 900, 700, 61, { rock: '#30424e', snow: '#8aa0ac', snowAt: 0.4 });
};
BACKDROP.spire = b => {
  const { near: n, mid: m, far: f } = b;
  b.each(-130, 150, (x, i) => {
    n.style({ c: '#3c2c20', m: MAT.plank, k: 0.8, j: 0.1 });
    n.box(x, -300, -130, 9, 900, 9);
    for (let k = 0; k < 5; k++) {
      n.tube([[x, -200 + k * 150, -128], [x + 150, -100 + k * 150, -128]], 3, 3, 4);
      n.box(x + 75, -110 + k * 150, -130, 150, 5, 14);
    }
  });
  const [x0, x1] = b.span(-5000);
  f.style({ c: '#4a4452', m: MAT.snow, k: 0.1, e: 0.05, j: 0 });
  f.face([[x0, -520, -400], [x1, -520, -400], [x1, -520, -5200], [x0, -520, -5200]], [0, 1, 0]);
  KIT3.ridge(f, ...b.span(-5400), -3400, 900, 700, 71, { rock: '#3a3644', snow: 0, base: -520 });
};
