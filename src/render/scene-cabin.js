'use strict';
/* ===== scene-cabin: the inside of the Rope-House =====
   One long room under the eaves of the mountain, with the Pit under the last floorboard. Everything you can use stands
   at its place in CAB (home/ropehouse.js); the altar and the wheel are only there once they have opened (ui/kit.js). */
LOOK3.cabin = {
  back: 'cabin', wind: 0.15, indoor: 0.8,
  light: { amb: [0.44, 0.35, 0.31], spr: [0.74, 0.64, 0.56], key: [-0.3, -0.5, 0.7], keyCol: [0.44, 0.33, 0.25] },
  sky: { c: ['#0a1220', '#16243a', '#2c425c', '#566e86'], cloud: [0.9, 0.012, 0.36, 0.1], lo: '#142030', hi: '#54687e', moon: [0.34, 0.24, 0.05, 1], moonCol: '#dfe8f4', stars: 0.6 },
  fog: { col: '#1c2836', hot: '#3a4c60', start: 130, dens: 0.0012, mist: 0, mistCol: '#3a4c60', glow: 0.4 },
  grade: { exp: 1.24, con: 1.14, sat: 1.04, vig: 1.1, lift: [0.016, 0.008, 0.014], gain: [1.06, 1, 0.9], bloom: 1.2 },
  ground: { cap: 'wood', mat: MAT.plank, depth: 104, under: 'beams', beam: '#33231a', col: ['#4c3626', '#443022', '#553d2b'], capCol: ['#7a5a3e', '#6c4e36', '#866446'], relief: 0 },
};
BACKDROP.cabin = b => {
  const { near: n, mid: m, far: f, lw } = b,
    Z = -b.d - 2,
    X = k => CAB[k] * T + 8,
    TOP = 224,
    wood = { c: '#6a4c34', m: MAT.plank, k: 0.8, j: 0.06, g: [0.7, 1.06] },
    dark = { c: '#3e2b1e', m: MAT.plank, k: 0.9, j: 0.06 },
    iron = { c: '#38343a', m: 0, j: 0.08 },
    put = (o, fn) => {
      n.style(o);
      fn();
    };
  /* ---------- outside: the pass at night, through the windows ---------- */
  KIT3.ridge(f, ...b.span(-2600), -1500, 700, 760, 24, { rock: '#46566a', snow: '#a9bccc', snowAt: 0.3, wide: 900, base: -160 });
  b.each(-420, 110, (x, i) => KIT3.pine(m, x + hsh(i, 1) * 60, -60, -420 - hsh(i, 2) * 200, 150 + hsh(i, 3) * 110, '#1a262c', '#7c90a2'));
  ground3(b, (x, z) => -60 + Math.max(0, -z - 500) * 0.12, () => '#8094a8', { m: MAT.snow, z: [Z - 30, -400, -1000, -2400, -5200] });

  /* ---------- the back wall: logs, with three windows let into them ---------- */
  const wins = [[X('bed') + 32, 40, 62, 46], [X('ilse'), 46, 96, 34], [X('table') + 56, 40, 62, 60], [X('bell') + 26, 40, 62, 60]];
  const cut = x => wins.find(w => Math.abs(x - w[0]) < w[1] / 2 + 6);
  for (let y = 0, r = 0; y < TOP; y += 15, r++) {
    let x = 0;
    while (x < lw) {
      let x1 = x;
      const w0 = cut(x + 4),
        hole = w0 && y + 15 > w0[3] && y < w0[3] + w0[2];
      while (x1 < lw && !!(cut(x1 + 4) && y + 15 > cut(x1 + 4)[3] && y < cut(x1 + 4)[3] + cut(x1 + 4)[2]) === !!hole) x1 += 8;
      if (!hole) put(Object.assign({}, wood, { c: ['#6a4c34', '#5e432e', '#74543a'][(r * 5 + ((x / 90) | 0)) % 3] }), () => n.at((x + x1) / 2, y + 7.5, Z, { rz: Math.PI / 2 }, () => n.prism(0, -(x1 - x) / 2, 0, 8.6, 8.6, x1 - x, 7, { a: 0.3 })));
      x = x1;
    }
  }
  for (const [x, w, h, y] of wins) {
    put(dark, () => {
      n.box(x, y - 5, Z + 8, w + 16, 6, 18, { b: 1 });
      n.box(x, y + h, Z + 8, w + 14, 7, 12, { b: 1 });
      for (const q of [-1, 1]) n.box(x + q * (w / 2 + 3), y, Z + 8, 7, h, 12, { b: 1 });
      n.box(x, y, Z + 6, 2.4, h, 3);
      n.box(x, y + h * 0.56, Z + 6, w, 2.4, 3);
    });
    put({ c: '#dfe9f0', m: MAT.snow }, () => n.rock(x - w * 0.12, y + 1, Z + 4, w * 0.42, 5, 5, { half: 1, n: 9, m: 4 }));
    n.glow(x, y + h * 0.5, 0, 90, 0.3, [0.5, 0.66, 1]);
  }
  /* posts and tie-beams, with the ropes the house is named for */
  for (let x = 88, i = 0; x < lw; x += 136, i++) {
    put(Object.assign({}, dark, { c: '#4a3424' }), () => {
      n.box(x, 0, Z + 14, 14, TOP, 14, { b: 1.6 });
      n.box(x, TOP - 28, -b.d / 2, 13, 15, b.d + 4, { b: 1.6 });
      for (const q of [-1, 1]) n.tube([[x, TOP - 62, Z + 16], [x + q * 34, TOP - 22, Z + 16]], 4.4, 4.4, 5);
    });
  }
  put(Object.assign({}, dark, { c: '#4a3424' }), () => n.box(lw / 2, TOP - 18, Z + 18, lw, 13, 12, { b: 1.4 }));
  const coil = (x, y, z, r, c) => {
    put({ c, m: MAT.bark, k: 1.6, j: 0.1 }, () => {
      for (let k = 0; k < 4; k++) for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283,
          e = ((i + 1) / 14) * 6.283,
          q = r - (k % 2) * 1.6;
        n.tube([[x + Math.cos(a) * q, y + Math.sin(a) * q * 1.15, z + k * 2], [x + Math.cos(e) * q, y + Math.sin(e) * q * 1.15, z + k * 2]], 1.5, 1.5, 4);
      }
    });
  };
  for (const [x, y, r] of [[150, 142, 13], [224, 158, 11], [392, 146, 13], [420, 130, 10], [520, 158, 12], [604, 128, 14], [672, 154, 12]]) {
    coil(x, y, Z + 16, r, ['#a8875a', '#8f7048', '#bb9a68'][(x / 7) % 3 | 0]);
    put(iron, () => n.box(x, y + r + 1, Z + 14, 2, 3, 7));
  }
  put({ c: '#9a7c52', m: MAT.bark, k: 1.6, j: 0.1 }, () => {
    for (const [a, c, s] of [[88, 224, 24], [224, 360, 18], [360, 496, 28], [496, 632, 20]]) n.rope(a, TOP - 16, c, TOP - 16, -34, s, 1.3, 14);
  });
  /* things hung up to dry, and a lamp or two */
  for (let i = 0; i < 9; i++) {
    const x = 118 + i * 58 + hsh(i, 2) * 20,
      y = TOP - 36 - hsh(i, 3) * 10;
    put({ c: ['#5c6a3a', '#7a4438', '#a08a50'][i % 3], m: 0 }, () => {
      n.box(x, y + 8, -52, 0.8, 24, 0.8);
      n.tuft(x, y + 10, -52, 9, -20, 3, ['#5c6a3a', '#7a7a44', '#6a4a3a'], { sway: 0.1, w: 1.4 });
    });
  }
  const lantern = (x, y, z, r = 130) => {
    put(iron, () => {
      n.chain(x, TOP - 12, z, TOP - 12 - y - 15, 0.9);
      n.prism(x, y + 9, z, 6, 0.6, 6, 4, { a: 0.785 });
      n.box(x, y - 2, z, 9, 2, 9);
      for (const [q, e] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) n.box(x + q, y, z + e, 1, 10, 1);
    });
    put({ c: '#ffc46a', m: 0, e: 1 }, () => n.box(x, y, z, 5.4, 8, 5.4));
    n.glow(x, y + 4, 0, r, 0.75, [1, 0.72, 0.4], 0.05);
  };
  lantern(X('stash') + 18, 124, -40);
  lantern(X('table') + 6, 118, -44, 150);
  lantern(X('bell') - 44, 128, -40);
  /* a long rug */
  for (const [x, w, c] of [[X('ilse') + 14, 150, '#7a2a26'], [X('bed') + 14, 76, '#3c4a5a']]) for (let i = 0; i < w; i += 6) put({ c: i % 18 === 0 ? '#c8a860' : i % 12 === 0 ? tone(c, 0.7) : c, m: MAT.damask, k: 1.6 }, () => n.box(x - w / 2 + i + 3, 0, -36, 6.1, 0.7, 44));

  /* ---------- the bed, and what is kept over it ---------- */
  const bx = X('bed') + 6;
  put(dark, () => {
    n.box(bx, 0, -48, 66, 13, 34, { b: 1 });
    n.box(bx - 34, 0, -48, 6, 40, 38, { b: 1.4 });
    n.box(bx + 34, 0, -48, 5, 22, 38, { b: 1.4 });
  });
  put({ c: '#ddd2bc', m: MAT.plaster }, () => {
    n.box(bx, 13, -48, 62, 5, 32, { b: 2 });
    n.rock(bx - 21, 21, -48, 10, 5, 13, { n: 10 });
  });
  put({ c: '#7c2626', m: MAT.damask, k: 1.6 }, () => {
    n.box(bx + 12, 17, -48, 42, 4, 35, { b: 2 });
    n.cloth(bx - 8, 20, bx + 32, 20, -29.6, 15, { sway: 0, n: 8, fold: 1.4 });
  });
  put(wood, () => n.box(bx - 6, 74, Z + 16, 60, 3, 13, { b: 0.6 }));
  MKcandle(n, bx - 26, 77, Z + 18, 9);
  n.glow(bx - 26, 90, 0, 70, 0.5, [1, 0.76, 0.44], 0.1);
  put({ c: '#c8a878', m: MAT.plank }, () => {
    /* Tomas's horse */
    n.at(bx + 6, 77, Z + 18, { s: 0.62 }, () => {
      n.box(0, 9, 0, 22, 9, 7, { b: 1 });
      for (const [q, e] of [[-8, 2], [-8, -2], [8, 2], [8, -2]]) n.box(q, 0, e, 2.6, 10, 2.6);
      n.tube([[9, 15, 0], [14, 23, 0], [19, 24, 0]], 3.4, 2.4, 5);
      n.box(0, -1, 0, 28, 2, 8);
    });
  });
  for (let i = 0; i < 4; i++) put({ c: ['#5a3428', '#3a4a3e', '#6a5a30', '#4a3048'][i], m: MAT.flat }, () => n.box(bx - 14 + i * 3.6, 77, Z + 17, 3, 10 + (i % 2) * 2, 8));
  /* ---------- the stash ---------- */
  const sx = X('stash');
  put({ c: '#5a3c26', m: MAT.plank, k: 0.8 }, () => {
    n.box(sx, 0, -36, 44, 19, 26, { b: 1 });
    n.at(sx, 19, -36, { rz: Math.PI / 2 }, () => n.prism(0, -22, 0, 13.4, 13.4, 44, 12, { a: 0 }));
  });
  put({ c: '#57545c', m: MAT.iron, j: 0.06 }, () => {
    for (const q of [-17, 0, 17]) {
      n.box(sx + q, 0, -36, 4, 20, 27.4);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 3.1416,
          e = ((k + 1) / 6) * 3.1416;
        n.tube([[sx + q, 19 + Math.sin(a) * 14, -36 + Math.cos(a) * 14], [sx + q, 19 + Math.sin(e) * 14, -36 + Math.cos(e) * 14]], 1.8, 1.8, 4);
      }
    }
    n.box(sx, 18, -22, 46, 3, 2);
  });
  put({ c: '#d8a94c', m: 0, e: 0.06 }, () => n.box(sx, 13, -21.6, 9, 11, 2.4, { b: 1 }));
  LEVEL_PROPS.sacks(n, sx + 40, 0, -62);
  /* ---------- the rack: a peg for each way of going down ---------- */
  const rx = X('rack');
  put(dark, () => {
    n.box(rx, 0, -58, 58, 5, 16, { b: 1 });
    for (const q of [-26, 26]) n.box(rx + q, 0, -60, 5, 76, 5, { b: 1 });
    n.box(rx, 62, -60, 60, 5, 5, { b: 1 });
    n.box(rx, 28, -60, 60, 4, 4, { b: 1 });
  });
  const blades = [0, 1, 2].map(i =>
    b.moving(201 + i, g => {
      g.style({ c: '#c4ccd6', m: 0, j: 0.03 });
      if (i === 0) {
        g.box(0, 0, 0, 4, 48, 1.4, { tx: 0.8 });
        g.prism(0, 48, 0, 2.4, 0, 6, 4, { a: 0.785 });
      } else if (i === 1) {
        g.box(-1, 0, 0, 2.6, 42, 1.2);
        g.at(4, 40, 0, { rz: 0.3 }, () => g.box(0, 0, 0, 15, 11, 1.6, { tx: 1.4 }));
      } else {
        g.box(0, 0, 0, 1.8, 54, 1.8);
        g.prism(0, 54, 0, 3, 0, 13, 4);
      }
      g.style({ c: i === 0 ? '#c89a48' : '#5a3a24', m: 0 });
      if (i === 0) {
        g.box(0, -2, 0, 14, 2.6, 3);
        g.box(0, -13, 0, 2.6, 12, 2.6);
        g.rock(0, -15, 0, 2.4, 2.4, 2.4, { n: 7 });
      } else g.box(0, -10, 0, 2, 30, 2);
    })
  );
  blades.forEach((q, i) => {
    q.position.set(rx - 17 + i * 17, 20, -52);
    q.rotation.z = (i - 1) * 0.05;
  });
  put({ c: '#8a8f9a', m: MAT.flat }, () => n.at(rx, 108, Z + 14, { rx: Math.PI / 2 }, () => n.lathe(0, 0, 0, [[15, 0], [15, 2], [11, 4], [4, 5], [3, 8], [0.1, 9]], 18)));
  /* ---------- Ilse's window: the candle ---------- */
  const ix = X('ilse');
  MKcandle(n, ix + 9, wins[1][3] + 1, Z + 14, 15);
  n.glow(ix + 9, wins[1][3] + 22, 0, 110, 0.85, [1, 0.8, 0.48], 0.07);
  put(dark, () => {
    n.box(ix, 0, -44, 42, 7.4, 18, { b: 1 });
    n.box(ix, 7, -52, 42, 26, 3, { b: 1 });
    for (const q of [-1, 1]) n.box(ix + q * 20, 7, -44, 3, 9, 17, { b: 1 });
  });
  put({ c: '#8a4a3c', m: MAT.damask, k: 1.6 }, () => n.box(ix, 7.4, -43, 36, 2.6, 15, { b: 1.4 }));
  /* ---------- the hearth ---------- */
  const hx = X('fire') + 6;
  const stone = { c: '#7a7066', m: MAT.ashlar, k: 0.9, j: 0.07, g: [0.62, 1.08] };
  put(stone, () => {
    for (const q of [-1, 1]) n.box(hx + q * 27, 0, Z + 26, 16, 58, 44, { b: 1.6 });
    n.box(hx, 54, Z + 26, 70, 14, 44, { b: 1.6 });
    n.box(hx, 68, Z + 20, 56, 160, 30, { tx: 0.8, tz: 0.9 });
    n.box(hx, 0, Z + 44, 80, 4, 46, { b: 1.4 });
  });
  put(dark, () => n.box(hx, 66, Z + 32, 82, 6, 54, { b: 1.4 }));
  put({ c: '#0c0706', m: 0 }, () => n.box(hx, 4, Z + 10, 40, 52, 2));
  put({ c: '#4a2f1e', m: MAT.bark, j: 0.1 }, () => {
    for (const [q, r] of [[-7, 0.2], [6, -0.25], [0, 0.05]]) n.at(hx + q, 8, Z + 32, { rz: Math.PI / 2 + r }, () => n.prism(0, -14, 0, 3.4, 3, 28, 7, { cap: 1 }));
  });
  n.sheet(hx, 5, Z + 35, 42, 46, MAT.fire, { q: 1.6 });
  n.sheet(hx + 6, 5, Z + 33, 26, 34, MAT.fire, { q: 1.6 });
  n.glow(hx, 24, 0, 280, 1.25, [1, 0.58, 0.26], 0.1);
  LEVEL_PROPS.skull(n, hx - 26, 72, Z + 44, 1.2);
  for (const q of [14, 22, 29]) MKcandle(n, hx + q, 72, Z + 46, 5 + (q % 5) * 1.4);
  put(iron, () => {
    n.tube([[hx - 14, 54, Z + 40], [hx - 14, 44, Z + 40]], 0.6, 0.6, 4);
    n.lathe(hx - 14, 30, Z + 40, [[3, 0], [8, 4], [8.4, 10], [7, 13]], 10);
  });
  for (let i = 0; i < 9; i++) put({ c: '#6a4a30', m: MAT.bark, j: 0.14 }, () => n.at(hx + 50 + (i % 3) * 8, 4 + ((i / 3) | 0) * 7, -64, { rx: Math.PI / 2 }, () => n.prism(0, -12, 0, 4, 4, 24, 7, { cap: 1 })));
  /* ---------- the map table: the Pit, modelled in wax ---------- */
  const tx = X('table') + 8;
  put(wood, () => {
    n.box(tx, 22, -36, 62, 4, 32, { b: 1 });
    for (const [q, e] of [[-26, -12], [26, -12], [-26, 12], [26, 12]]) n.box(tx + q, 0, -36 + e, 4.4, 22, 4.4);
    n.box(tx, 7, -36, 54, 2.6, 3);
  });
  put({ c: '#d8c8a2', m: MAT.plaster, k: 1.4 }, () => n.box(tx, 26, -35, 52, 0.8, 27));
  for (let i = 0; i < 5; i++) put({ c: ['#c8bca0', '#a89878', '#7a6450', '#5a3a30', '#8a2a20'][i], m: 0, e: i === 4 ? 0.5 : 0 }, () => n.lathe(tx - 4, 27 + i * 0.4 - i * 0.2, -36, [[15 - i * 2.6, 0], [14 - i * 2.6, 3 - i * 0.4]], 14));
  MKcandle(n, tx + 22, 27, -44, 8);
  MKcandle(n, tx - 23, 27, -26, 5);
  put({ c: '#1a1416', m: 0 }, () => {
    for (const [q, e] of [[14, -28], [8, -44], [-18, -44]]) n.lathe(tx + q, 27, e, [[2, 0], [1, 1.4], [1.3, 4], [0.1, 6]], 7);
  });
  put({ c: '#c4ccd6', m: 0 }, () => n.at(tx + 17, 27, -30, { rz: 0.24 }, () => n.box(0, 0, 0, 1.4, 14, 0.6, { tx: 0.4 })));
  /* shelves of jars along the wall */
  for (const [x, y, w] of [[sx + 6, 62, 46], [sx + 6, 92, 46]]) {
    put(wood, () => n.box(x, y, Z + 16, w, 3, 14, { b: 0.6 }));
    for (let i = 0; i < 6; i++) put({ c: ['#5a7a6a', '#a8623a', '#8a8a5a', '#6a4a6a', '#b09a6a'][(i * 3 + y) % 5], m: 0, j: 0.1, e: i % 3 === 0 ? 0.1 : 0 }, () => n.lathe(x - w / 2 + 7 + i * 9, y + 3, Z + 17, [[3.2, 0], [3.6, 2], [3.4, 9], [2, 10.5], [2.2, 12.4]], 9));
  }

  /* ---------- the Hungry Altar: it carved itself into the wall ---------- */
  const ax = X('altar');
  const altar = b.moving(211, g => {
    g.style({ c: '#a89c86', m: MAT.plaster, k: 0.7, j: 0.05, g: [0.6, 1.1] });
    g.lathe(0, 0, 0, [[0.1, 0]], 3);
    for (const q of [-1, 1]) {
      g.box(q * 54, -84, 6, 17, 172, 26, { b: 2 });
      g.box(q * 54, 88, 8, 22, 8, 30, { b: 2 });
    }
    g.arch(0, 34, 6, 92, 0, 18, 26, { ring: 1, p: 0, n: 16 });
    g.rock(0, 18, -14, 47, 56, 22, { n: 16, m: 10 });
    g.style({ c: '#241a18', m: 0 });
    g.box(0, -20, 6, 44, 11, 8);
    g.style({ c: '#d8ccb0', m: 0 });
    for (let i = 0; i < 8; i++) {
      g.prism(-19 + i * 5.4, -9, 10, 2.4, 0.3, -6.4, 4);
      g.prism(-19 + i * 5.4, -20, 10, 2.4, 0.3, 5.6, 4);
    }
    g.style({ c: '#ff4a20', m: 0, e: 0.75 });
    g.box(0, -17, 3, 36, 4, 2);
    g.style({ c: '#6e6254', m: MAT.ashlar });
    for (const [x, y, r] of [[-20, 24, 10], [20, 24, 10], [0, 42, 7], [-36, 6, 5], [36, 6, 5], [-13, 56, 5], [13, 56, 5]]) g.at(x, y, 6 - Math.abs(x) * 0.16, { rx: Math.PI / 2 }, () => g.lathe(0, 0, 0, [[r * 1.45, 0], [r * 1.3, 3], [r, 3], [r, 0]], 12, { sz: 0.7 }));
    /* the slab */
    g.style({ c: '#847868', m: MAT.ashlar, k: 0.8, j: 0.05 });
    g.box(0, -88, 46, 76, 24, 28, { b: 2 });
    g.box(0, -64, 46, 88, 7, 36, { b: 2 });
    g.style({ c: '#5a1210', m: 0 });
    g.box(0, -57.6, 46, 30, 1, 20);
    g.box(0, -88, 61, 5, 28, 1.2);
    for (let i = 0; i < 9; i++) {
      const h = 5 + ((i * 7) % 6);
      g.style({ c: '#efe3c8', m: 0 });
      g.prism(-38 + i * 9.4, -57, 34 + (i % 2) * 20, 1.8, 1.5, h, 7, { cap: 1 });
      g.style({ c: '#ffc060', m: 0, e: 1 });
      g.prism(-38 + i * 9.4, -57 + h, 34 + (i % 2) * 20, 1.1, 0, 4.4, 5);
    }
  });
  const lids = [[-20, 24, 10], [20, 24, 10], [0, 42, 7], [-36, 6, 5], [36, 6, 5], [-13, 56, 5], [13, 56, 5]].map(([x, y, r], i) => {
    const q = b.moving(221 + i, g => {
      g.style({ c: '#efe6cf', m: 0, e: 0.14 });
      g.rock(0, 0, 0, r * 0.96, r * 0.62, 3, { n: 12, m: 6 });
      g.style({ c: '#ff3220', m: 0, e: 1 });
      g.rock(0, 0, 2.6, r * 0.42, r * 0.42, 1.6, { n: 9 });
      g.style({ c: '#120406', m: 0 });
      g.box(0, -r * 0.4, 4, r * 0.16, r * 0.8, 0.8);
    });
    q.position.set(ax + x * 0.82, (88 + y) * 0.82, Z + 27 - Math.abs(x) * 0.15);
    return q;
  });
  altar.position.set(ax, 88 * 0.82, Z + 16);
  altar.scale.setScalar(0.82);
  /* ---------- the Gallows Wheel ---------- */
  const wx = X('slots');
  const wheel = b.moving(231, g => {
    g.style({ c: '#5a3a24', m: MAT.plank, k: 0.8, j: 0.06 });
    g.box(0, 0, 0, 46, 60, 26, { b: 1.4 });
    g.style({ c: '#3a2618', m: MAT.plank });
    g.box(0, 60, 0, 52, 7, 32, { b: 1.4 });
    g.box(-14, 67, 0, 7, 62, 7, { b: 1 });
    g.box(4, 122, 0, 44, 6, 6, { b: 1 });
    g.tube([[-14, 104, 0], [4, 122, 0]], 2.4, 2.4, 4);
    g.style({ c: '#b09468', m: MAT.bark });
    g.tube([[20, 122, 0], [20, 100, 0]], 0.9, 0.9, 5);
    LEVEL_PROPS.skull(g, 20, 88, 0, 1.9);
    g.style({ c: '#d8a640', m: 0, e: 0.05, j: 0.04 });
    for (const y of [20, 45]) g.box(0, y, 13.6, 42, 2, 1.6);
    for (const x of [-20, -6.6, 6.6, 20]) g.box(x, 20, 13.6, 2, 27, 1.6);
    g.style({ c: '#1a100c', m: 0 });
    g.box(0, 22, 13, 40, 23, 0.8);
    g.box(0, 6, 13.4, 30, 7, 1);
    g.style({ c: '#8a8a94', m: 0 });
    g.tube([[25, 28, 6], [33, 32, 8], [34, 52, 10]], 1.6, 1.4, 5);
    g.style({ c: '#d02a22', m: 0, e: 0.2 });
    g.rock(34, 55, 10, 4, 4, 4, { n: 9 });
    for (let i = 0; i < 9; i++) {
      g.style({ c: i & 1 ? '#ffd070' : '#ff7a34', m: 0, e: 1 });
      g.rock(-22 + i * 5.5, 64, 16.6, 1.5, 1.5, 1.5, { n: 6 });
    }
  });
  wheel.position.set(wx, 0, -34);
  b.live.push(() => {
    const on = cabOpen('altar'),
      w = ALT_ROOM.wake;
    altar.visible = on;
    lids.forEach((q, i) => {
      const k = clamp(w * 1.5 - (i % 4) * 0.13, 0, 1);
      q.visible = on && k > 0.03;
      q.scale.set(0.82, 0.82 * Math.max(0.05, k), 0.82);
    });
    wheel.visible = cabOpen('slots');
    blades.forEach((q, i) => (q.visible = !!(META.loadouts && META.loadouts[i])));
  });

  /* ---------- the rope ladder up to the Crowspire, and who uses it ---------- */
  const lx = CAB.spire * T + 8;
  const ladder = b.moving(241, g => {
    g.style({ c: '#a8875a', m: MAT.bark, k: 1.6, j: 0.1 });
    for (const q of [-8, 8]) g.tube([[q, 0, 0], [q, -TOP * 0.5, 0], [q, -TOP + 4, 0]], 1.1, 1.1, 5);
    for (let y = 14; y < TOP - 4; y += 13) {
      g.style({ c: '#6a4a30', m: MAT.plank, j: 0.1 });
      g.box(0, -y, 0, 19, 2.4, 2.8, { b: 0.5 });
    }
    KIT3.crow(g, 1, -76.6, 0, 1, -1);
  });
  ladder.position.set(lx, TOP, -20);
  b.live.push(t => (ladder.rotation.z = Math.sin(t * 0.9) * 0.008));
  put({ c: '#0a0606', m: 0 }, () => n.box(lx, TOP - 3, -24, 32, 4, 32));
  put(dark, () => {
    for (const q of [-1, 1]) n.box(lx + q * 18, TOP - 7, -24, 5, 7, 40, { b: 1 });
  });

  /* ---------- the bell by the door, and its rope ---------- */
  const lbx = X('bell');
  put(dark, () => {
    n.box(lbx, 104, Z + 22, 7, 7, 50, { b: 1 });
    n.tube([[lbx, 84, Z + 6], [lbx, 104, Z + 34]], 2.6, 2.6, 5);
  });
  const bell = b.moving(251, g => {
    g.style({ c: '#b08a42', m: 0, j: 0.05, g: [0.66, 1.16] });
    g.lathe(0, -21, 0, [[11.4, 0], [10.6, 1.6], [8.4, 5], [7.4, 10], [6.4, 14], [3.6, 17], [0.4, 17.6]], 14);
    g.style({ c: '#7c5e28', m: 0 });
    g.lathe(0, -21.4, 0, [[12, 0], [12, 1.4]], 14);
    g.lathe(0, -12, 0, [[8.1, 0], [8.1, 1]], 14);
    g.style({ c: '#4a4c52', m: 0 });
    g.box(0, -3.4, 0, 3, 5, 3, { b: 0.6 });
    g.rock(0, -23, 0, 2.4, 2.6, 2.4, { n: 8 });
    g.style({ c: '#a8875a', m: MAT.bark, k: 1.8, j: 0.1 });
    g.tube([[0, -23, 0], [1, -44, 1], [0, -66, 2]], 0.9, 0.9, 5);
    g.rock(0, -68, 2, 2.4, 3, 2.4, { n: 7 });
    g.tube([[0, -69, 2], [0.6, -75, 2]], 1.3, 0.4, 5);
  });
  bell.position.set(lbx, 104, Z + 44);
  b.live.push(t => (bell.rotation.z = Math.sin(t * 1.3) * 0.045 + (ALT_ROOM.ring > 0 ? Math.sin(t * 13) * 0.5 * ALT_ROOM.ring : 0)));

  /* ---------- the windlass, and the hole it stands over ---------- */
  const ex = b.Lv.exit.x * T + 8;
  put(Object.assign({}, dark, { c: '#4e3626' }), () => {
    for (const q of [-1, 1]) {
      n.box(ex + q * 34, 0, -44, 8, 92, 8, { b: 1.2 });
      n.tube([[ex + q * 34, 60, -44], [ex + q * 48, 0, -44]], 3.4, 3.4, 5);
      n.tube([[ex + q * 34, 60, -44], [ex + q * 34, 0, -74]], 3.4, 3.4, 5);
    }
    n.box(ex, 92, -44, 84, 8, 10, { b: 1.4 });
  });
  put({ c: '#a8875a', m: MAT.bark, k: 1.6, j: 0.1 }, () => {
    n.at(ex, 64, -44, { rz: Math.PI / 2 }, () => {
      for (let k = 0; k < 11; k++) n.lathe(0, -22 + k * 4, 0, [[10.4, 0], [12, 1.8], [10.4, 3.6]], 12);
    });
    n.tube([[ex - 9, 54, -36], [ex - 9, 0, -34]], 1.5, 1.5, 5);
    n.tube([[ex + 9, 54, -36], [ex + 9, 0, -34]], 1.5, 1.5, 5);
  });
  put(iron, () => {
    n.at(ex, 64, -44, { rz: Math.PI / 2 }, () => n.prism(0, -44, 0, 2.6, 2.6, 88, 8, { cap: 1 }));
    n.tube([[ex + 44, 64, -44], [ex + 46, 82, -38], [ex + 56, 82, -36]], 2, 2, 5);
  });
  put({ c: '#120806', m: 0 }, () => n.box(ex, -0.4, -34, 52, 1.2, 34));
  put({ c: '#ff5a24', m: 0, e: 0.7 }, () => n.box(ex, 0, -34, 40, 1.4, 22));
  put(wood, () => {
    for (const q of [-1, 1]) n.box(ex + q * 28, 0, -34, 6, 5, 40, { b: 1 });
    n.at(ex - 2, 4, -55, { rx: -1.15 }, () => n.box(0, 0, 0, 54, 40, 4, { b: 1 }));
  });
  n.glow(ex, 12, 0, 120, 0.8, [1, 0.36, 0.16], 0.06);
  LEVEL_PROPS.crate(n, ex - 78, 0, -70);
  LEVEL_PROPS.barrel(n, ex - 60, 0, -60);
  /* and in front, a chair back and a hanging lamp the eye passes behind */
  put({ c: '#1c1410', m: 0 }, () => {
    n.box(8, 0, 26, 26, TOP, 14);
    n.box(lw - 8, 0, 26, 26, TOP, 14);
  });
};
/* a candle for a shelf or a sill */
function MKcandle(g, x, y, z, h) {
  g.style({ c: '#efe4cc', m: 0, j: 0.04 });
  g.lathe(x, y, z, [[3, 0], [2.2, 1], [1.9, h * 0.6], [2.1, h]], 7);
  g.prism(x, y + h, z, 1.9, 1.7, 0.4, 7, { cap: 1 });
  g.style({ c: '#ffc868', m: 0, e: 1, j: 0 });
  g.lathe(x, y + h + 0.6, z, [[0.05, 0], [1.1, 1.4], [1, 2.6], [0.05, 6]], 6);
}
