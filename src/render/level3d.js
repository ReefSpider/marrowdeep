'use strict';
/* ===== level3d: the level's tiles, built in 3D =====
   The game still plays on a flat grid (Lv.g). This turns the grid into a place: every solid tile has a front you see at
   the play plane, a top you can see along, sides and an underside; rooms indoors get a back wall with bays, windows and
   pillars; planks hang from chains or stand on posts. A region's look (src/render/looks.js) says what it is all made of:
     look.ground { mat, col[], deep, depth, cap, capCol[], capMat, under, relief, tuft… }   earth, stone and what grows on it
     look.wall   { mat, col, bays{…weights}, pillar… }                                        rooms with a roof only
     look.props  { name: weight }                                                             things standing about (LEVEL_PROPS)
   Nothing here changes what is solid. */
const Level3D = (() => {
  const CH = 40; /* tiles per mesh, so what is off screen is not drawn */
  const tl = (Lv, x, y) => (x < 0 || x >= Lv.w || y < 0 ? 1 : y >= Lv.h ? 1 : Lv.g[y][x]);
  let torchesOut = [];

  function caps(g, G, x0, x1, y, d, Lv, edgeL, edgeR) {
    /* x0..x1 in px, y up */
    const st = G.cap,
      cc = G.capCol || G.col;
    if (st === 'slab' || st === 'marble') {
      let x = x0 - (edgeL ? 2 : 0);
      const end = x1 + (edgeR ? 2 : 0);
      while (x < end - 0.5) {
        let w = Math.min(end - x, g.rnd(13, 27));
        if (end - x - w < 8) w = end - x;
        g.style({ c: g.pick(cc), m: G.capMat == null ? MAT.flat : G.capMat, j: 0.12, k: 1 });
        g.box(x + w / 2, y - 5 - g.rnd(0, 1.4), 2.5 - d / 2, w - 0.7, 5 + 0, d + 3, { b: 1.1, skip: 'lr' });
        if (st === 'marble') {
          g.style({ c: G.trim || '#b8913a', m: MAT.flat, j: 0.05 });
          g.box(x + w / 2, y - 6.6, 1.8, w, 1.4, 3, { skip: 'lr' });
        }
        x += w;
      }
    } else if (st === 'cobble') {
      for (let x = x0; x < x1; ) {
        const w = Math.min(x1 - x, g.rnd(5, 9));
        g.style({ c: g.pick(cc), m: MAT.flat, j: 0.16 });
        g.box(x + w / 2, y - 4 - g.r(), 0.6, w - 0.5, 4, 5 + g.r() * 1.4, { b: 1.2, skip: 'lr' });
        x += w;
      }
      g.style({ c: cc[0], m: MAT.cobble, j: 0.03, k: 1 });
      g.face([[x0, y - 0.2, -1.5], [x1, y - 0.2, -1.5], [x1, y - 0.2, -d], [x0, y - 0.2, -d]], [0, 1, 0]);
    } else if (st === 'wood') {
      for (let x = x0; x < x1; ) {
        const w = Math.min(x1 - x, g.rnd(9, 13));
        g.style({ c: g.pick(cc), m: MAT.plank, j: 0.14 });
        g.box(x + w / 2, y - 3.4 - g.r() * 0.6, 1.5 - d / 2, w - 0.6, 3.4, d + 3, { b: 0.7, skip: 'lr' });
        x += w;
      }
    } else {
      /* earth, sand, snow: a lip of lumps, then the ground running back */
      const snow = st === 'snow',
        sand = st === 'sand';
      g.style({ c: g.pick(cc), m: snow || sand ? MAT.snow : MAT.soil, j: 0.05 });
      const bump = snow ? 3.4 : 2.2;
      g.land(x0, x1, -d, -1, Math.max(2, Math.round((x1 - x0) / 9)), 5, (x, z) => y - 0.4 + (z < -3 ? (Math.sin(x * 0.13 + z * 0.2) * 0.5 + Math.sin(x * 0.041 + 2) * 0.7) * bump * Math.min(1, -z / 14) + (-z / d) * 1.2 : 0));
      for (let x = x0 - (edgeL ? 1 : 0); x < x1; ) {
        const w = g.rnd(9, 19);
        g.style({ c: g.pick(cc), m: snow || sand ? MAT.snow : MAT.soil, j: 0.09 });
        const cx = Math.min(x + w / 2, x1 + (edgeR ? 1 : -w * 0.36));
        g.rock(cx, y - (snow ? 3.4 : 3.9), 0.4, w * 0.62, snow ? 3.6 : 4.1, 3.6 + g.r() * 1.6, { n: 8, m: 4 });
        x += w * 0.72;
      }
    }
    /* what grows on it */
    if (G.tuft && !(G.tuftOn === 'earth' && tl(Lv, 0, 0))) {
      const t = G.tuft;
      for (let x = x0 + 2; x < x1 - 2; x += g.rnd(t.gap[0], t.gap[1])) {
        const z = g.r() < (t.front || 0.12) ? g.rnd(2, 6) : -g.rnd(3, d - 3),
          fr = z > 0;
        g.style({ c: t.cols[0], m: 0, o: 0.3 });
        g.tuft(x, y - 0.6, z, g.ri(t.n[0], t.n[1]), g.rnd(t.h[0], t.h[1]) * (fr ? 0.45 : 1), t.spread || 4, t.cols, { sway: t.sway == null ? 0.6 : t.sway, w: t.w, ear: t.ear && !fr ? t.ear : null });
      }
    }
    if (G.rubble)
      for (let x = x0 + 4; x < x1 - 4; x += g.rnd(18, 60) / G.rubble) {
        const r = g.rnd(1.2, 3.6);
        g.style({ c: g.pick(cc), m: MAT.flat, j: 0.16 });
        g.rock(x, y + r * 0.2, -g.rnd(3, d - 4), r * 1.3, r, r, { n: 6, m: 4 });
      }
  }

  function under(g, G, x0, x1, y, d) {
    const u = G.under;
    if (!u) return;
    if (u === 'beams') {
      for (let x = x0 + g.rnd(3, 12); x < x1 - 4; x += g.rnd(22, 34)) {
        g.style({ c: G.beam || '#3a2a1e', m: MAT.plank, j: 0.12 });
        g.box(x, y - 5, -d / 2 + 1, 5, 5.5, d, { under: 1, b: 0.6 });
      }
      g.style({ c: G.beam || '#3a2a1e', m: MAT.plank, j: 0.1 });
      g.box((x0 + x1) / 2, y - 2.4, 1.2, x1 - x0, 3, 3, { under: 1, skip: 'lr' });
    } else if (u === 'corbel') {
      g.style({ c: g.pick(G.col), m: G.mat, j: 0.08 });
      g.box((x0 + x1) / 2, y - 3, 0.4, x1 - x0, 3.6, 5, { under: 1, b: 1 });
      for (let x = x0 + 8; x < x1 - 4; x += 32) {
        g.style({ c: g.pick(G.col), m: MAT.flat, j: 0.1 });
        g.box(x, y - 9, -3, 6, 6.5, 9, { under: 1, b: 1, tx: 1.35, tz: 1.3 });
      }
    } else {
      /* roots, stalactites, icicles, moss */
      const ice = u === 'ice',
        gap = u === 'roots' ? [6, 18] : [9, 30];
      for (let x = x0 + g.rnd(2, 8); x < x1 - 2; x += g.rnd(gap[0], gap[1])) {
        const z = -g.rnd(0, d - 4),
          L_ = g.rnd(4, u === 'roots' ? 17 : 22) * (g.r() < 0.2 ? 1.6 : 1);
        if (u === 'roots') {
          g.style({ c: G.root || '#2a2018', m: MAT.flat, j: 0.2 });
          g.tube([[x, y + 2, z], [x + g.rnd(-2, 2), y - L_ * 0.4, z], [x + g.rnd(-4, 4), y - L_, z + g.rnd(-2, 2)]], 0.9, 0.18, 4);
        } else {
          g.style({ c: ice ? '#cfe2ea' : g.pick(G.col), m: ice ? 0 : MAT.rock, j: 0.12, e: ice ? 0.05 : 0, g: [1.2, 0.7] });
          g.prism(x, y + 1, z, ice ? 1.7 : g.rnd(2, 4.6), 0, -L_, 6);
        }
      }
    }
  }

  function side(g, G, x, y0, y1, dir, d) {
    /* y0<y1, up; dir -1 faces left */
    g.style({ c: g.pick(G.col), m: G.mat, j: 0.04, k: G.k || 1 });
    g.face([[x, y0, 0], [x, y0, -d], [x, y1, -d], [x, y1, 0]], [dir, 0, 0], null, [0.92, 0.7, 0.7, 0.92]);
    if (G.quoin) {
      let k = 0;
      for (let y = y0; y < y1 - 3; y += 8) {
        const w = k++ & 1 ? 12 : 8;
        g.style({ c: g.pick(G.quoin), m: MAT.flat, j: 0.12 });
        g.box(x - (dir * w) / 2 + dir * 1.4, y + 0.3, -2, w, Math.min(7.4, y1 - y), 6.6, { b: 1 });
      }
    } else if (G.cap === 'earth' || G.cap === 'sand' || G.cap === 'snow') {
      for (let y = y0 + 3; y < y1 - 5; y += g.rnd(7, 15)) {
        const r = g.rnd(2.4, 5.4);
        g.style({ c: g.pick(G.col), m: G.mat, j: 0.12 });
        g.rock(x - dir * r * 0.35, y, -g.rnd(-0.5, 6), r, r * g.rnd(0.9, 1.5), r, { n: 6, m: 4 });
      }
    }
  }

  function planks(g, Lv, look) {
    const P_ = look.plank || {},
      cols = P_.col || ['#6a4a30', '#5a3e28', '#755338'],
      iron = P_.iron || '#3a3436';
    const pw = P_.d || 24;
    for (let y = 0; y < Lv.h; y++) {
      let x = 0;
      while (x < Lv.w) {
        if (Lv.g[y][x] !== 2) {
          x++;
          continue;
        }
        let x1 = x;
        while (x1 < Lv.w && Lv.g[y][x1] === 2) x1++;
        const X0 = x * T,
          X1 = x1 * T,
          Y = -y * T;
        const c = g[(x / CH) | 0];
        for (let q = X0; q < X1 - 0.5; ) {
          const w = Math.min(X1 - q, c.rnd(8, 12));
          c.style({ c: c.pick(cols), m: MAT.plank, j: 0.16 });
          c.box(q + w / 2, Y - 3 - c.r() * 0.7, 2 - pw / 2, w - 0.5, 3, pw + c.rnd(-2, 2), { b: 0.7, under: 1, skip: 'lr' });
          q += w;
        }
        c.style({ c: tone(cols[1], 0.62), m: MAT.plank, j: 0.08 });
        c.box((X0 + X1) / 2, Y - 6.4, 0.4, X1 - X0, 3.6, 3, { b: 0.6, under: 1 });
        c.box((X0 + X1) / 2, Y - 6.4, 4 - pw, X1 - X0, 3.6, 3, { under: 1 });
        /* what holds it up: chains from a ceiling, posts from a floor, or a brace into the wall */
        for (const [px, s, tx] of [[X0 + 3, -1, x - 1], [X1 - 3, 1, x1]]) {
          const wall = tl(Lv, tx, y) === 1;
          if (wall) {
            c.style({ c: tone(cols[1], 0.7), m: MAT.plank, j: 0.1 });
            c.tube([[px + s * 3, Y - 19, -4], [px - s * 9, Y - 5, -4]], 1.5, 1.5, 4);
            continue;
          }
          let up = 0,
            dn = 0;
          const cx = clamp(Math.floor(px / T), 0, Lv.w - 1);
          for (let k = 1; k < 12; k++) if (y - k >= 0 && Lv.g[y - k][cx] === 1) {
            up = k;
            break;
          }
          for (let k = 1; k < 11; k++) if (y + k < Lv.h && Lv.g[y + k][cx] === 1) {
            dn = k;
            break;
          }
          if (up && (!dn || up <= dn + 2) && !P_.posts) {
            c.style({ c: iron, m: 0, j: 0.12 });
            c.chain(px, Y + up * T - T + 1, 0.5, up * T - T, 0.85);
            c.chain(px, Y + up * T - T + 1, 5 - pw, up * T - T, 0.85);
          } else if (dn) {
            c.style({ c: tone(cols[1], 0.66), m: MAT.plank, j: 0.1 });
            c.box(px, Y - dn * T, 3 - pw, 3.4, dn * T - 4, 3.4);
            c.box(px, Y - dn * T, -3, 3.4, dn * T - 4, 3.4);
            if (dn > 3) c.tube([[px, Y - dn * T + 14, 3 - pw], [px, Y - 8, -3]], 0.9, 0.9, 4);
          }
        }
        x = x1;
      }
    }
  }

  function spikes(g, Lv, look) {
    const S = look.spike || {};
    for (let y = 0; y < Lv.h; y++)
      for (let x = 0; x < Lv.w; x++) {
        if (Lv.g[y][x] !== 3) continue;
        const c = g[(x / CH) | 0],
          Y = -(y + 1) * T;
        c.style({ c: S.floor || '#16100e', m: MAT.soil, j: 0.1 });
        c.box(x * T + 8, Y - 4, -20, T, 7, 42, { skip: 'lr' });
        for (let k = 0; k < 7; k++) {
          const z = -k * 5.4 - c.rnd(0, 3) + 1,
            h = c.rnd(9, 14.5) * (k === 0 ? 1 : 1.12);
          c.style({ c: S.col || '#8a7a68', m: S.m == null ? 0 : S.m, j: 0.2, g: [0.35, 1.25] });
          c.prism(x * T + ((k * 7.3 + c.rnd(0, 4)) % 16), Y + 2, z, 1.9, 0, h, 4, { a: c.r() * 3 });
        }
      }
  }

  /* under the open sky a pit has a back: earth up to the lower of its two lips, with a ragged top */
  function pits(g, Lv, look) {
    const G = look.ground,
      d = G.depth || 48;
    if (look.wall && !Lv.def.open) return;
    for (let y = 0; y < Lv.h; y++)
      for (let x = 1; x < Lv.w; x++) {
        if (Lv.g[y][x] !== 3 || Lv.g[y][x - 1] === 3) continue;
        let x1 = x;
        while (x1 < Lv.w && Lv.g[y][x1] === 3) x1++;
        let up = 0;
        while (up < 6 && tl(Lv, x - 1, y - up) === 1 && tl(Lv, x1, y - up) === 1) up++;
        if (!up) continue;
        const c = g[(x / CH) | 0],
          Y0 = -(y + 1) * T,
          Y1 = Y0 + up * T;
        c.style({ c: G.col[0], m: G.mat, j: 0.03, k: G.k || 1 });
        c.face([[x * T - 6, Y0, -d], [x1 * T + 6, Y0, -d], [x1 * T + 6, Y1, -d], [x * T - 6, Y1, -d]], [0, 0, 1], null, [0.5, 0.5, 0.9, 0.9]);
        for (let q = x * T - 4; q < x1 * T + 6; q += c.rnd(9, 17)) {
          c.style({ c: c.pick(G.capCol || G.col), m: MAT.flat, j: 0.12 });
          c.rock(q, Y1 - 1, -d, c.rnd(5, 9), c.rnd(2.4, 4.4), 4, { n: 7, m: 4 });
        }
      }
  }

  function backWall(g, Lv, look) {
    const Wl = look.wall;
    if (!Wl || Lv.def.open) return;
    const d = look.ground.depth || 48,
      z = -d,
      bay = 64,
      names = Object.keys(Wl.bays),
      tot = names.reduce((s, k) => s + Wl.bays[k], 0);
    const RM_ = Lv.rooms && Lv.rooms.length ? Lv.rooms.map(r => [r.x * RW * T, r.y * RH * T, RW * T, RH * T, r]) : [[0, 0, Lv.w * T, Lv.h * T, null]];
    for (const [rx, ry, rw, rh, room] of RM_) {
      const y0 = -(ry + rh) + 8,
        H_ = rh - 6,
        floor = y0 + 24,
        n = Math.round(rw / bay);
      for (let b = 0; b < n; b++) {
        const cx = rx + (b + 0.5) * (rw / n),
          bw = rw / n,
          c = g[clamp((cx / T / CH) | 0, 0, g.length - 1)];
        let q = c.r() * tot,
          kind = names[0];
        for (const k of names) {
          q -= Wl.bays[k];
          if (q <= 0) {
            kind = k;
            break;
          }
        }
        c.style({ c: c.pick(Wl.col), m: Wl.mat, j: 0.05, k: Wl.k || 1, g: [0.72, 1] });
        const wd = 10;
        if (kind === 'window' || kind === 'tall') {
          const w = kind === 'tall' ? 30 : 24,
            sill = floor + (kind === 'tall' ? 22 : 52),
            h = kind === 'tall' ? 120 : 62;
          c.box(cx, y0, z - wd / 2, bw, sill - y0, wd, { skip: 'lr' });
          c.archWall(cx, sill, z - wd / 2, bw, y0 + H_ - sill, w, h, wd, { p: Wl.pointed });
          c.style({ c: Wl.trim || c.pick(Wl.col), m: MAT.flat, j: 0.06 });
          c.arch(cx, sill, z + 1, w, h, 3, 4, { p: Wl.pointed, n: 8 });
          c.box(cx, sill - 4, z + 2, w + 12, 4, 7, { b: 1 });
          if (Wl.bars !== 0) {
            c.style({ c: Wl.bar || '#17120f', m: 0, j: 0.05 });
            for (const o of [-w / 4, 0, w / 4]) c.box(cx + o, sill, z - 6, 1.4, h + (o ? w * 0.36 : w * 0.5), 1.4);
            for (let yy = 16; yy < h + 4; yy += 20) c.box(cx, sill + yy, z - 6, w, 1.4, 1.4);
          }
          if (Wl.glass) {
            c.style({ c: c.pick(Wl.glass), m: 0, j: 0.1, e: Wl.glassE == null ? 0.5 : Wl.glassE });
            for (let yy = 0; yy < h + 8; yy += 10)
              for (let xx = -w / 2; xx < w / 2 - 1; xx += w / 4) {
                if (c.r() < (Wl.broken || 0.12)) continue;
                c.style({ c: c.pick(Wl.glass), m: 0, j: 0.16, e: (Wl.glassE == null ? 0.5 : Wl.glassE) * c.rnd(0.5, 1) });
                c.face([[cx + xx, sill + yy, z - 8], [cx + xx + w / 4, sill + yy, z - 8], [cx + xx + w / 4, sill + yy + 10, z - 8], [cx + xx, sill + yy + 10, z - 8]], [0, 0, 1]);
              }
          }
        } else if (kind === 'arch') {
          const w = 44,
            h = 92;
          c.archWall(cx, floor - 26, z - wd / 2, bw, y0 + H_ - floor + 26, w, h + 26, wd, { p: Wl.pointed });
          c.style({ c: Wl.trim || c.pick(Wl.col), m: MAT.flat, j: 0.08 });
          c.arch(cx, floor - 26, z + 1.5, w, h + 26, 4, 5, { p: Wl.pointed, n: 10, ring: 0 });
        } else if (kind === 'open') {
          /* fallen in: only the jagged foot of a wall */
          let px = cx - bw / 2;
          while (px < cx + bw / 2 - 1) {
            const w = Math.min(cx + bw / 2 - px, c.rnd(9, 18)),
              h = 24 + c.rnd(4, 46) * (0.4 + Math.abs((px + w / 2 - cx) / bw) * 1.6);
            c.style({ c: c.pick(Wl.col), m: Wl.mat, j: 0.08, k: Wl.k || 1, g: [0.7, 1.05] });
            c.box(px + w / 2, y0, z - wd / 2, w, h, wd, { b: 1.4 });
            px += w;
          }
        } else {
          c.face([[cx - bw / 2, y0, z], [cx + bw / 2, y0, z], [cx + bw / 2, y0 + H_, z], [cx - bw / 2, y0 + H_, z]], [0, 0, 1], null, [0.7, 0.7, 1, 1]);
          if (WALL_DECOR[kind]) WALL_DECOR[kind](c, cx, floor, z, bw, H_ - 24, Wl);
        }
        /* pillars between the bays */
        const px = cx - bw / 2;
        if (Wl.pillar && b > 0) {
          c.style({ c: Wl.pillarCol || Wl.trim || Wl.col[0], m: Wl.pillarMat == null ? MAT.flat : Wl.pillarMat, j: 0.05, g: [0.8, 1] });
          if (Wl.pillar === 'column') {
            c.lathe(px, floor - 12, z + 5, [[8.5, 0], [8.5, 5], [6.4, 8], [5.6, 11], [5.2, H_ * 0.55], [6, H_ * 0.55 + 4], [9, H_ * 0.55 + 10], [9, H_ * 0.55 + 14]], 9);
            c.arch(px + bw / 2, floor - 12 + H_ * 0.55 + 10, z + 4, bw - 9, 4, 4.5, 6, { p: Wl.pointed, ring: 1, n: 9 });
          } else if (Wl.pillar === 'post') {
            c.box(px, y0, z + 3.5, 6, H_, 7, { b: 0.8 });
            c.tube([[px, y0 + H_ * 0.62, z + 4], [px + 22, y0 + H_ * 0.86, z + 4]], 2, 2, 4);
            c.tube([[px, y0 + H_ * 0.62, z + 4], [px - 22, y0 + H_ * 0.86, z + 4]], 2, 2, 4);
          } else {
            c.box(px, y0, z + 4, 11, H_ * 0.7, 9, { b: 1.4 });
            c.box(px, y0 + H_ * 0.7, z + 3, 11, 8, 8, { b: 1, tx: 0.7 });
          }
        }
      }
      if (Wl.beam) {
        for (let yb = 0; yb < 2; yb++) {
          const c = g[clamp(((rx + rw / 2) / T / CH) | 0, 0, g.length - 1)];
          c.style({ c: Wl.beam, m: MAT.plank, j: 0.08 });
          c.box(rx + rw / 2, y0 + H_ * (yb ? 0.94 : 0.56), z + 4, rw, 6, 8, { b: 0.8, under: 1, skip: 'lr' });
        }
      }
    }
  }

  function gate(g, Lv, look) {
    if (!Lv.exit || Lv.noGate) return;
    const G = look.gate || {},
      x = Lv.exit.x * T + 8,
      y = -Lv.exit.y * T,
      c = g[clamp((Lv.exit.x / CH) | 0, 0, g.length - 1)],
      col = G.col || look.ground.quoin || look.ground.col;
    c.style({ c: '#070405', m: 0, j: 0 });
    c.box(x, y, -34, 38, 72, 4);
    c.style({ c: c.pick(col), m: G.mat == null ? MAT.flat : G.mat, j: 0.1 });
    for (const s of [-1, 1]) {
      let k = 0;
      for (let yy = 0; yy < 56; yy += 9) {
        c.style({ c: c.pick(col), m: MAT.flat, j: 0.14 });
        c.box(x + s * (24 + (k & 1)), y + yy, -12, 10 + (k++ & 1) * 2, 8.6, 22, { b: 1.2 });
      }
      c.box(x + s * 25, y, -11, 15, 5, 27, { b: 1.2 });
    }
    c.arch(x, y + 54, -12, 38, 0, 10, 22, { ring: 1, p: G.p, n: 11 });
    c.style({ c: tone(c.pick(col), 0.85), m: MAT.flat, j: 0.08 });
    c.box(x, y + 74, -12, 9, 12, 25, { b: 1.4, tx: 1.3 });
    if (G.dress) G.dress(c, x, y);
  }

  function build(Lv, look) {
    const G = look.ground,
      d = G.depth || 48,
      nC = Math.ceil(Lv.w / CH),
      g = [...Array(nC)].map((_, i) => new Geo(i * 131 + Lv.w * 7 + Lv.h)),
      at = x => g[clamp((x / CH) | 0, 0, nC - 1)];
    torchesOut = [];
    /* fronts: one quad per run, per row, so the material runs on unbroken */
    for (let y = 0; y < Lv.h; y++) {
      let x = 0;
      while (x < Lv.w) {
        if (tl(Lv, x, y) !== 1) {
          x++;
          continue;
        }
        let x1 = x;
        while (x1 < Lv.w && Lv.g[y][x1] === 1 && ((x1 / CH) | 0) === ((x / CH) | 0)) x1++;
        const c = at(x);
        c.style({ c: G.col[(y * 7 + ((x / 9) | 0)) % G.col.length], m: G.mat, j: 0.02, k: G.k || 1 });
        c.face([[x * T, -(y + 1) * T, 0], [x1 * T, -(y + 1) * T, 0], [x1 * T, -y * T, 0], [x * T, -y * T, 0]], [0, 0, 1]);
        x = x1;
      }
    }
    /* below and beside the map: more of the same, so the edge of the world is never seen */
    const end = [[-900, 0, -Lv.h * T - 500, 700], [Lv.w * T, Lv.w * T + 900, -Lv.h * T - 500, 700]];
    for (const [a, b, y0, y1] of end) at(a < 0 ? 0 : Lv.w - 1).style({ c: G.col[0], m: G.mat, j: 0 }).face([[a, y0, 0], [b, y0, 0], [b, a < 0 && Lv.surface && !Lv.arena ? -14 * T : y1, 0], [a, a < 0 && Lv.surface && !Lv.arena ? -14 * T : y1, 0]], [0, 0, 1]);
    g[0].style({ c: G.col[0], m: G.mat, j: 0 }).face([[-900, -Lv.h * T - 500, -1], [Lv.w * T + 900, -Lv.h * T - 500, -1], [Lv.w * T + 900, -Lv.h * T, -1], [-900, -Lv.h * T, -1]], [0, 0, 1]);
    /* tops and undersides */
    for (let y = 0; y < Lv.h; y++) {
      for (const dir of [-1, 1]) {
        let x = 0;
        while (x < Lv.w) {
          const open = q => tl(Lv, q, y) === 1 && y + dir >= 0 && y + dir < Lv.h && Lv.g[y + dir][q] !== 1;
          if (!open(x)) {
            x++;
            continue;
          }
          let x1 = x;
          while (x1 < Lv.w && open(x1) && x1 - x < 60) x1++;
          const c = at((x + x1) >> 1),
            eL = tl(Lv, x - 1, y) !== 1,
            eR = tl(Lv, x1, y) !== 1;
          if (dir < 0) caps(c, G, x * T, x1 * T, -y * T, d, Lv, eL, eR);
          else {
            const Y = -(y + 1) * T;
            c.style({ c: G.col[0], m: G.mat, j: 0.03, k: G.k || 1 });
            c.face([[x * T, Y, 0], [x1 * T, Y, 0], [x1 * T, Y, -d], [x * T, Y, -d]], [0, -1, 0], null, [0.8, 0.8, 0.5, 0.5]);
            under(c, G, x * T, x1 * T, Y, d);
          }
          x = x1;
        }
      }
    }
    /* sides */
    for (let x = 0; x < Lv.w; x++)
      for (const dir of [-1, 1]) {
        let y = 0;
        while (y < Lv.h) {
          const open = q => Lv.g[q][x] === 1 && x + dir >= 0 && x + dir < Lv.w && Lv.g[q][x + dir] !== 1;
          if (!open(y)) {
            y++;
            continue;
          }
          let y1 = y;
          while (y1 < Lv.h && open(y1)) y1++;
          side(at(x), G, dir < 0 ? x * T : (x + 1) * T, -y1 * T, -y * T, dir, d);
          y = y1;
        }
      }
    /* stones that stand proud of the front, near the edges only */
    if (G.relief)
      for (let y = 0; y < Lv.h; y++)
        for (let x = 0; x < Lv.w; x++) {
          if (Lv.g[y][x] !== 1 || hsh(x * 5 + 1, y * 9) > G.relief) continue;
          let near = false;
          for (let k = 1; k < 4 && !near; k++) near = tl(Lv, x, y - k) !== 1 || tl(Lv, x, y + k) !== 1 || tl(Lv, x - k, y) !== 1 || tl(Lv, x + k, y) !== 1;
          if (!near || tl(Lv, x, y - 1) !== 1) continue;
          const c = at(x);
          c.style({ c: c.pick(G.reliefCol || G.quoin || G.col), m: MAT.flat, j: 0.14 });
          if (G.mat === MAT.soil || G.mat === MAT.rock || G.mat === MAT.snow) c.rock(x * T + c.rnd(3, 13), -y * T - c.rnd(4, 12), 0, c.rnd(2.4, 5), c.rnd(2, 3.6), 2.4, { n: 6, m: 4 });
          else c.box(x * T + (hsh(x, y) > 0.5 ? 4 : 12), -y * T - 15.6 + (hsh(y, x) > 0.5 ? 8 : 0), 0, c.rnd(10, 15), 7.2, 3.4, { b: 0.9 });
        }
    planks(g, Lv, look);
    spikes(g, Lv, look);
    pits(g, Lv, look);
    /* the skin of water and lava seen from above, running back */
    for (const s of Lv.wspans || []) {
      if (!s.top) continue;
      const c = at((s.x0 / T) | 0),
        Y = -s.y - 3;
      if (s.v === 4) c.style({ c: (look.water && look.water.top) || '#3a565a', m: MAT.snow, j: 0, e: 0.02 });
      else c.style({ c: '#ff7a24', m: MAT.rock, j: 0, e: 0.75 });
      c.face([[s.x0, Y, -1], [s.x1, Y, -1], [s.x1, Y, -d], [s.x0, Y, -d]], [0, 1, 0]);
    }
    backWall(g, Lv, look);
    gate(g, Lv, look);
    /* torches: a bracket on the wall, a stake in the ground, or a basket on a chain; nothing hangs from nothing */
    const roofed = look.wall && !Lv.def.open;
    Lv.torches = Lv.torches.filter(t => {
      const x = t.x * T + 8,
        y = -(t.y * T + 8),
        c = at(t.x);
      let dn = 0,
        up = 0;
      for (let k = 1; k < 7 && !dn; k++) if (tl(Lv, t.x, t.y + k) === 1 || tl(Lv, t.x, t.y + k) === 2) dn = k;
      for (let k = 1; k < 10 && !up; k++) if (t.y - k >= 0 && Lv.g[t.y - k][t.x] === 1) up = k;
      if (!roofed && !dn && !up) return false;
      c.style({ c: '#2c2624', m: 0, j: 0.1 });
      if (roofed) {
        c.box(x, y - 13, -8, 2.2, 13, 2.2);
        c.box(x, y - 8, -d / 2 - 4, 1.8, 1.8, d - 8);
      } else if (dn) {
        c.style({ c: '#4a3423', m: MAT.plank, j: 0.1 });
        c.box(x, -(t.y + dn) * T, -5, 2.6, dn * T - 9, 2.6);
        c.style({ c: '#2c2624', m: 0, j: 0.1 });
      } else c.chain(x, y + up * T - 8, -5, up * T - 12, 0.9);
      c.prism(x, y - 5, -5, 1.6, 3.8, 6, 6);
      c.box(x, y - 0.4, -5, 8.4, 1.4, 8.4);
      return true;
    });
    /* things standing about, always behind the fighting */
    if (look.props) {
      const names = Object.keys(look.props),
        tot = names.reduce((s, k) => s + look.props[k], 0);
      let last = -9;
      for (let x = 3; x < Lv.w - 3; x++)
        for (let y = 2; y < Lv.h; y++) {
          if (Lv.g[y][x] !== 1 || Lv.g[y - 1][x] !== 0 || Lv.g[y][x + 1] !== 1 || Lv.g[y - 1][x + 1] !== 0) continue;
          if (hsh(x * 17, y * 3) < (look.propRate || 0.62) || Math.abs(x - last) < 2 || Math.abs(x - Lv.exit.x) < 4) continue;
          last = x;
          const c = at(x);
          let q = c.r() * tot,
            k = names[0];
          for (const n of names) {
            q -= look.props[n];
            if (q <= 0) {
              k = n;
              break;
            }
          }
          let head = 0;
          while (head < 9 && tl(Lv, x, y - 1 - head) !== 1) head++;
          if (LEVEL_PROPS[k]) LEVEL_PROPS[k](c, x * T + 8, -y * T, -d + 12 + c.rnd(0, d * 0.35), d, head * T);
        }
    }
    for (const q of Lv.decor || []) if (LEVEL_PROPS[q.k]) LEVEL_PROPS[q.k](at((q.x / T) | 0), q.x, -q.y, -d * 0.55, d, 200);
    for (const n of Lv.nests || []) LEVEL_PROPS.nest(at((n.x / T) | 0), n.x, -n.y, -9, d);
    for (const j of Lv.jets || []) LEVEL_PROPS.vent(at((j.x / T) | 0), j.x, -j.y, -8, d);
    if (look.extra) look.extra(Lv, at, d);
    Lv.glows = g.flatMap(c => c.glows || []);
    return g;
  }
  return { build, tl };
})();
