'use strict';
/* ===== backdrops: what lies behind the level =====
   Real scenery standing in depth, from just behind the play plane to the horizon, so it slides past properly as you move.
   BACKDROP[name](b) builds one. `b` carries the builder and the sizes:
     b.near, b.mid, b.far   three Geo builders (split so each can be culled)
     b.span(z)              [x0, x1] the eye can ever see at depth z along this level
     b.each(z, step, fn)    walk that span, calling fn(x, i)
   y = 0 is the level's lowest floor. The kit below (Town, castles, mountains…) is shared with the cutscenes. */
const KIT3 = {
  /* a house with a pitched roof and lit windows */
  house(g, x, y, z, w, h, d, o = {}) {
    const wall = o.wall || g.pick(['#8a8070', '#7a7062', '#968a76']),
      roof = o.roof || g.pick(['#3a3038', '#44363a', '#332c34']),
      beam = o.beam || '#2a1e18',
      lit = o.lit == null ? 0.5 : o.lit,
      rh = o.rh || h * g.rnd(0.42, 0.62),
      front = o.front == null ? g.r() < 0.5 : o.front;
    g.style({ c: wall, m: o.wm == null ? MAT.plaster : o.wm, j: 0.08, k: 0.5, g: [0.55, 1.05] });
    g.box(x, y, z, w, h, d);
    if (o.timber !== false) {
      g.style({ c: beam, m: 0, j: 0.05 });
      const f = z + d / 2 + 0.6,
        t = Math.max(1.6, w * 0.035);
      for (let i = 0; i <= 3; i++) g.box(x - w / 2 + (i * w) / 3, y, f, t, h, 1.2);
      for (const q of [0.5, 0.97]) g.box(x, y + h * q, f, w, t, 1.4);
      if (g.r() < 0.7) g.tube([[x - w / 2, y + h * 0.52, f], [x - w / 6, y + h * 0.95, f]], t * 0.5, t * 0.5, 4);
      if (g.r() < 0.7) g.tube([[x + w / 2, y + h * 0.52, f], [x + w / 6, y + h * 0.95, f]], t * 0.5, t * 0.5, 4);
    }
    g.style({ c: roof, m: MAT.shingle, k: 0.6, j: 0.06 });
    if (front) {
      g.gableF(x, y + h, z, w * 1.12, rh, d * 1.1);
      g.style({ c: wall, m: 0, j: 0.02, g: null });
      g.poly([[x - w * 0.46, y + h, z + d * 0.56], [x + w * 0.46, y + h, z + d * 0.56], [x, y + h + rh * 0.86, z + d * 0.56]]);
    } else g.gable(x, y + h, z, w * 1.1, rh, d * 1.16);
    if (g.r() < 0.6) {
      g.style({ c: '#4a4044', m: MAT.brick, k: 0.6 });
      g.box(x + g.rnd(-0.3, 0.3) * w, y + h + rh * 0.3, z - d * 0.1, w * 0.12, rh * 0.95, w * 0.12);
    }
    /* windows: a sill, a cross of lead, and somebody home in some of them */
    const k = clamp(Math.min(w / 80, h / 50), 0.8, 2.1),
      nx = Math.max(1, Math.round(w / (23 * k))),
      ny = Math.max(1, Math.round(h / (31 * k))),
      f = z + d / 2 + 0.7;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (g.r() < 0.16) continue;
        const on = g.r() < lit,
          wx = x - w / 2 + ((i + 0.5) * w) / nx + g.rnd(-1, 1),
          wy = y + ((j + 0.3) * h) / ny,
          ww = 6.4 * k,
          wh = 9.6 * k;
        g.style({ c: beam, m: 0, j: 0.08 });
        g.box(wx, wy - 0.8 * k, f, ww + 2.2 * k, wh + 1.8 * k, 0.5);
        g.style({ c: on ? g.pick(o.glow || ['#f0a040', '#e89038', '#f4b45c', '#d87c30']) : '#12101a', m: 0, e: on ? g.rnd(0.34, 0.68) : 0, j: 0.12 });
        g.box(wx, wy, f + 0.5, ww, wh, 0.4);
        g.style({ c: on ? '#5a3016' : '#22202c', m: 0, j: 0 });
        g.box(wx, wy, f + 0.9, 0.8 * k, wh, 0.3);
        g.box(wx, wy + wh * 0.52, f + 0.9, ww, 0.8 * k, 0.3);
      }
  },
  tower(g, x, y, z, r, h, o = {}) {
    const c = o.c || '#4a464e';
    g.style({ c, m: o.m == null ? MAT.ashlar : o.m, k: o.k || 0.5, j: 0.05, g: [0.55, 1.06] });
    const seg = o.seg || 10;
    if (o.square) {
      g.box(x, y, z, r * 2, h, r * 2);
      g.box(x, y + h, z, r * 2.3, r * 0.34, r * 2.3);
    } else g.lathe(x, y, z, [[r * 1.12, 0], [r, h * 0.06], [r * 0.94, h * 0.92], [r * 1.16, h * 0.96], [r * 1.16, h]], seg);
    if (o.roof === 'cone') {
      g.style({ c: o.rc || '#33262c', m: MAT.shingle, k: 0.6, j: 0.05 });
      if (o.square) g.prism(x, y + h + r * 0.34, z, r * 1.7, 0, o.rh || r * 3, 4, { a: Math.PI / 4 });
      else g.lathe(x, y + h, z, [[r * 1.34, 0], [r * 0.55, (o.rh || r * 3) * 0.5], [0.02, o.rh || r * 3]], seg);
    } else if (o.roof !== 'none') {
      const n = o.square ? 0 : Math.max(6, seg);
      if (o.square) for (const s of [-1, 1]) g.merlons(x - r * 1.15, x + r * 1.15, y + h + r * 0.34, z + s * r, r * 0.34, r * 0.4, r * 0.24);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        g.at(x + Math.cos(a) * r * 1.05, y + h, z + Math.sin(a) * r * 1.05, { ry: -a }, () => g.box(0, 0, 0, r * 0.22, r * 0.42, r * 0.4));
      }
    }
    const lit = o.lit == null ? 0.4 : o.lit;
    for (let k = 0; k < (o.win == null ? 3 : o.win); k++) {
      const on = g.r() < lit;
      g.style({ c: on ? '#f0a044' : '#0b090c', m: 0, e: on ? 0.55 : 0 });
      g.box(x + g.rnd(-0.4, 0.4) * r, y + h * (0.3 + k * 0.22), z + r * 0.96, r * 0.16, r * 0.5, r * 0.16);
    }
    if (o.flag) {
      g.style({ c: '#1c1618', m: 0 });
      const ty = y + h + (o.roof === 'cone' ? o.rh || r * 3 : r * 0.5);
      g.box(x, ty - 2, z, 1.2, r * 1.6, 1.2);
      g.style({ c: o.flag, m: 0 });
      g.cloth(x + 0.8, ty + r * 1.5, x + r * 1.5, ty + r * 1.3, z, r * 0.7, { sway: 1.6, n: 5, m: 2 });
    }
  },
  wall(g, x0, x1, y, z, h, d, o = {}) {
    g.style({ c: o.c || '#46424a', m: o.m == null ? MAT.ashlar : o.m, k: o.k || 0.5, j: 0.04, g: [0.55, 1.05] });
    g.box((x0 + x1) / 2, y, z, x1 - x0, h, d);
    g.box((x0 + x1) / 2, y + h * 0.9, z + d * 0.1, x1 - x0, h * 0.05, d * 1.06);
    if (o.merlons !== 0) g.merlons(x0, x1, y + h, z + d * 0.4, o.mw || h * 0.12, o.mh || h * 0.12, d * 0.24);
  },
  /* a great church: nave, crossing, two towers, a rose window */
  cathedral(g, x, y, z, s, o = {}) {
    const c = o.c || '#4c4854',
      rc = o.rc || '#2c2630',
      glow = o.glow || '#ffb45c';
    g.at(x, y, z, { s, ry: o.ry || 0 }, () => {
      g.style({ c, m: MAT.ashlar, k: 0.35, j: 0.04, g: [0.5, 1.08] });
      g.box(0, 0, -50, 62, 92, 130);
      for (const q of [-1, 1]) {
        g.box(q * 43, 0, -4, 26, 150, 28);
        g.box(q * 43, 150, -4, 29, 4, 31);
        for (const e of [-1, 1]) for (const f of [-1, 1]) g.box(q * 43 + e * 12.5, 0, -4 + f * 13.5, 4, 158, 4);
      }
      g.style({ c: rc, m: MAT.shingle, k: 0.5, j: 0.03 });
      g.gable(0, 92, -50, 66, 46, 130, { z: 0 });
      g.gableF(0, 92, -48, 66, 46, 132);
      for (const q of [-1, 1]) {
        g.prism(q * 43, 154, -4, 19, 0, 96, 4, { a: Math.PI / 4 });
        for (const e of [-1, 1]) for (const f of [-1, 1]) g.prism(q * 43 + e * 12.5, 158, -4 + f * 13.5, 2.8, 0, 20, 4);
      }
      g.style({ c, m: MAT.ashlar, k: 0.35 });
      for (let i = 0; i < 4; i++)
        for (const q of [-1, 1]) {
          g.box(q * 40, 0, -28 - i * 28, 5, 62, 6);
          g.tube([[q * 40, 60, -28 - i * 28], [q * 30, 80, -28 - i * 28]], 2, 2, 4);
          g.prism(q * 40, 62, -28 - i * 28, 3.4, 0, 16, 4);
        }
      /* rose and portal */
      g.style({ c: tone(c, 1.2), m: 0 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283,
          b = ((i + 1) / 16) * 6.283;
        g.tube([[Math.cos(a) * 15, 72 + Math.sin(a) * 15, 16], [Math.cos(b) * 15, 72 + Math.sin(b) * 15, 16]], 1.5, 1.5, 4);
        if (i % 2 === 0) g.tube([[0, 72, 16], [Math.cos(a) * 15, 72 + Math.sin(a) * 15, 16]], 0.8, 0.8, 4);
      }
      g.style({ c: glow, m: 0, e: 0.6, j: 0.02 });
      g.at(0, 72, 15.4, { rx: Math.PI / 2 }, () => g.prism(0, 0, 0, 14, 14, 0.4, 16, { cap: 1 }));
      for (const q of [-43, 43]) for (let i = 0; i < 3; i++) g.box(q, 38 + i * 38, 10.4, 5, 20, 0.6);
      g.style({ c: tone(c, 0.9), m: 0 });
      g.arch(0, 0, 16, 18, 24, 5, 4, { p: 1 });
      g.style({ c: '#080608', m: 0 });
      g.box(0, 0, 15.6, 18, 32, 0.5);
    });
  },
  /* mountains: one ridge line of real slopes */
  ridge(g, x0, x1, z, d, h, seed, o = {}) {
    const n = Math.max(8, Math.round((x1 - x0) / (o.step || 46))),
      m = o.m || 9,
      r = mulberry(seed),
      F = [...Array(5)].map((_, i) => ({ f: (0.0011 * Math.pow(1.93, i) * 900) / (o.wide || 900), p: r() * 9, q: r() * 9 }));
    const nz = (x, zz) => {
      let s = 0,
        a = 1;
      for (const f of F) {
        const v = 1 - Math.abs(Math.sin(x * f.f * 3.1 + f.p + Math.sin(zz * f.f * 4 + f.q) * 1.3));
        s += a * v * v;
        a *= 0.5;
      }
      return s / 1.94;
    };
    const fn = (x, zz) => {
      const t = clamp((z - zz) / d, 0, 1),
        prof = Math.sin(Math.min(1, t * 1.35) * Math.PI * 0.5);
      return h * prof * (0.24 + 0.86 * nz(x, zz * 1.6)) + (o.base || 0);
    };
    const rock = o.rock || '#3c4048',
      snow = o.snow || '#d4dade',
      sl = o.snowAt == null ? 0.42 : o.snowAt;
    g.style({ c: rock, m: MAT.rock, k: o.k || 0.16, j: 0 });
    g.land(x0, x1, z - d, z, n, m, fn, (x, y, zz, up) => {
      const v = hsh(Math.round(x), Math.round(zz));
      return o.snow !== 0 && y > h * (sl + v * 0.12) && up > 0.36 ? tone(snow, 0.86 + v * 0.22) : tone(rock, 0.78 + v * 0.44);
    });
    return fn;
  },
  pine(g, x, y, z, h, c = '#1e2a26', snow) {
    g.style({ c: '#1c1614', m: 0 });
    g.box(x, y, z, h * 0.05, h * 0.3, h * 0.05);
    for (let i = 0; i < 4; i++) {
      g.style({ c, m: 0, j: 0.12, g: [0.6, 1.15] });
      g.prism(x, y + h * (0.14 + i * 0.2), z, h * (0.24 - i * 0.045), 0, h * 0.34, 6, { a: i });
      if (snow) {
        g.style({ c: snow, m: 0, j: 0.06 });
        g.prism(x, y + h * (0.3 + i * 0.2), z, h * (0.13 - i * 0.026), 0, h * 0.2, 6, { a: i });
      }
    }
  },
  /* ranks of small soldiers with spears; a few carry fire */
  host(g, x0, x1, y, z, rows, o = {}) {
    const st = o.step || 9,
      hgt = o.h || 13;
    for (let r = 0; r < rows; r++)
      for (let x = x0 + ((r * 4.7) % st); x < x1; x += st * g.rnd(0.85, 1.15)) {
        const zz = z - r * (o.gap || 14) + g.rnd(-3, 3),
          yy = typeof y === 'function' ? y(x, zz) : y;
        g.style({ c: g.pick(o.cols || ['#1c181c', '#241e22', '#161418']), m: 0, j: 0.1, g: [0.7, 1.2] });
        g.box(x, yy, zz, hgt * 0.34, hgt * 0.74, hgt * 0.24, { tx: 0.72 });
        g.box(x, yy + hgt * 0.74, zz, hgt * 0.2, hgt * 0.24, hgt * 0.2);
        if (g.r() < 0.66) g.box(x + hgt * 0.24, yy, zz, 0.7, hgt * g.rnd(1.6, 2), 0.7);
        if (g.r() < (o.fire == null ? 0.1 : o.fire)) {
          g.style({ c: '#ff9a3c', m: 0, e: 1, j: 0.05 });
          g.prism(x + hgt * 0.24, yy + hgt * 1.3, zz, hgt * 0.13, 0, hgt * 0.4, 4);
        } else if (o.eyes && g.r() < o.eyes) {
          g.style({ c: '#e8f0ff', m: 0, e: 1 });
          g.box(x, yy + hgt * 0.84, zz + hgt * 0.11, hgt * 0.14, 0.7, 0.4);
        }
      }
  },
  siegetower(g, x, y, z, h, o = {}) {
    g.style({ c: '#33261e', m: MAT.plank, k: 0.8, j: 0.08, g: [0.6, 1.1] });
    const w = h * 0.36;
    g.box(x, y + h * 0.07, z, w, h * 0.84, w, { tx: 0.8, tz: 0.8 });
    g.style({ c: '#241a16', m: 0 });
    for (let i = 1; i < 5; i++) g.box(x, y + h * 0.07 + (h * 0.84 * i) / 5, z + w * 0.44, w * 0.96, h * 0.016, 2);
    g.box(x + w * 0.42, y + h * 0.7, z, w * 0.5, h * 0.03, w * 0.6);
    for (const s of [-1, 1]) LEVEL_PROPS.wheel(g, x + s * w * 0.36, y + 7, z + w * 0.5);
    g.style({ c: '#6a1c1c', m: 0 });
    g.cloth(x - w * 0.3, y + h * 0.86, x + w * 0.3, y + h * 0.86, z + w * 0.42, h * 0.3, { cut: 'v', sway: 0.8 });
    if (o.fire) KIT3.fire(g, x, y + h * 0.9, z, w * 0.5, h * 0.3);
  },
  /* a fire and the smoke off it. The further away, the bigger its pixels are in the world, so they stay one size on screen */
  fire(g, x, y, z, w, h, o = {}) {
    const q = 1.5 / Math.max(1, (Render.D - z) / Render.D);
    if (o.smoke !== 0 && h > 40) g.sheet(x + w * 0.6, y + h * 0.4, z - 8, w * 4.2, h * 5.6, MAT.smoke, { c: o.sc || '#2e1c1c', e: 1, q });
    g.sheet(x, y - h * 0.05, z, w * 1.9, h * 1.35, MAT.fire, { q, c: o.c });
    if (w > 24) g.sheet(x + w * 0.55, y - 2, z + 2, w * 1.2, h * 0.7, MAT.fire, { q, c: o.c });
  },
  /* a burning, broken house */
  ruin(g, x, y, z, w, h, d, o = {}) {
    g.style({ c: o.c || '#2a2222', m: MAT.brick, k: 0.6, j: 0.08, g: [0.6, 1.1] });
    for (let i = 0; i < 6; i++) g.box(x - w / 2 + ((i + 0.5) * w) / 6, y, z, w / 6 + 0.4, h * g.rnd(0.35, 1.05), d);
    if (o.beams !== 0) {
      g.style({ c: '#120e0e', m: 0 });
      for (let i = 0; i < 4; i++) g.tube([[x + g.rnd(-0.5, 0.5) * w, y + h * 0.3, z], [x + g.rnd(-0.6, 0.6) * w, y + h * g.rnd(1, 1.5), z]], 1.6, 1.2, 4);
    }
    if (o.fire) KIT3.fire(g, x + g.rnd(-0.2, 0.2) * w, y + h * 0.5, z, w * 0.5, h * 0.9);
  },
  trebuchet(g, x, y, z, s) {
    g.at(x, y, z, { s }, () => {
      g.style({ c: '#2a1f1a', m: 0, j: 0.08 });
      for (const q of [-1, 1]) {
        g.tube([[-16, 0, q * 7], [0, 34, q * 5], [16, 0, q * 7]], 1.8, 1.8, 4);
        g.box(0, 0, q * 7, 42, 3, 3);
      }
      g.tube([[-22, 14, 0], [0, 34, 0], [34, 64, 0]], 2.2, 1, 5);
      g.box(-24, 4, 0, 13, 12, 10);
      g.tube([[34, 64, 0], [30, 40, 0]], 0.4, 0.4, 3);
    });
  },
};
const BACKDROP = {};
const Backdrops = (() => {
  let base = 0,
    maxY = 0,
    keep = 0.55,
    live = [],
    glows = [];
  function build(name, group, Lv, look) {
    disposeGroup(group);
    live = [];
    glows = [];
    const f = BACKDROP[name];
    base = Lv.h * T - (Lv.arena ? 32 : 32);
    maxY = Math.max(0, Lv.h * T - H);
    keep = look.rise == null ? 0.86 : look.rise;
    if (!f) return;
    const lw = Lv.w * T,
      D = Render.D,
      seed = Lv.w * 13 + Lv.h * 7 + (Lv.def.id ? Lv.def.id.length : 1),
      near = new Geo(seed + 1),
      mid = new Geo(seed + 2),
      far = new Geo(seed + 3);
    const span = z => {
      const hw = (W / 2) * ((D - z) / D) * 1.12;
      return [Math.min(0, W / 2 - hw), Math.max(lw, lw - W / 2 + hw)];
    };
    const b = {
      near, mid, far, lw, Lv, look, d: look.ground.depth || 48, span, group, live,
      /* a piece that moves by itself: built round 0,0,0, then placed and turned from b.live */
      moving(sd, fn) {
        const g = new Geo(sd);
        fn(g);
        const m = g.mesh();
        m.matrixAutoUpdate = true;
        m.frustumCulled = false;
        group.add(m);
        return m;
      },
      each(z, step, fn) {
        const [a, c] = span(z);
        let i = 0;
        for (let x = a; x <= c; x += typeof step === 'function' ? step() : step) fn(x, i++);
      },
    };
    f(b);
    glows = [near, mid].flatMap(g => g.glows || []);
    for (const g of [near, mid, far])
      if (g.i.length) {
        const m = g.mesh();
        m.frustumCulled = false;
        group.add(m);
      }
  }
  function follow(group, eye) {
    const rise = Math.max(0, maxY - camR.y);
    group.position.set(0, -base + rise * keep, 0);
    group.updateMatrixWorld(true);
    for (const f of live) f(time);
  }
  /* where a point of the backdrop falls on the painted layer: [x, y, scale] */
  function at(x, y, z) {
    const D = Render.D,
      s = D / (D - z),
      ex = camR.x + camPX - camPX / camZ + W / camZ / 2,
      ey = camR.y + camPY - camPY / camZ + H / camZ / 2 - Render.lift,
      Y = y - base + Math.max(0, maxY - camR.y) * keep;
    return [ex + (x - ex) * s - camR.x, ey - (Y + ey) * s - camR.y, s];
  }
  /* its lamps and fires, where they are now: the backdrop rides up a little with the camera */
  function eachGlow(fn) {
    const y = base - Math.max(0, maxY - camR.y) * keep;
    for (const g of glows) fn(g, g.x, g.y + y);
  }
  return { build, follow, at, eachGlow };
})();
