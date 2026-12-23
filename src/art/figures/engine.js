'use strict';
/* ===== Figures: small 3D bodies, modelled in code and drawn in software into the sprite canvas =====
   blit() still owns outlines, flashes, deaths and ghosts; this only paints the pixels inside.
   Space: +x is forward (the way the sprite faces), +y is up, +z comes toward the viewer. Feet stand at 0,0,0.
   The canvas transform (flip, lean, squash, size) is folded into the model, so pixels stay square and light stays put. */
const Fig = (() => {
  const MW = 1100,
    MH = 760,
    OX = 550,
    FEET = 540,
    TAU = Math.PI * 2;
  const zb = new Float32Array(MW * MH).fill(-1e9),
    ib = new Uint8Array(MW * MH),
    pb = new Uint16Array(MW * MH);
  const thr = new Float32Array(4096),
    pmat = new Uint16Array(4096);
  let OY = FEET,
    parts = 0,
    bx0 = MW,
    by0 = MH,
    bx1 = -1,
    by1 = -1;
  let ex = 0,
    ey = 0,
    px = 2;
  /* finished pixels go through a small canvas, or a large one for the giants */
  const mkOut = n => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const cx = cv.getContext('2d'),
      im = cx.createImageData(n, n);
    return { n, cv, cx, im, px: new Uint32Array(im.data.buffer) };
  };
  const OUT = [mkOut(160)];
  const outFor = n => {
    for (const o of OUT) if (o.n >= n) return o;
    const o = mkOut(n <= 320 ? 320 : n <= 640 ? 640 : 1100);
    OUT.push(o);
    return o;
  };

  /* ---------- materials: six tones of one colour, from ink to light ---------- */
  const MATS = [],
    MKEY = new Map();
  const pack = h => {
    const c = hex(h);
    return (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
  };
  /* kinds: cloth, metal, skin, bone, fur, mail, void (black whatever the light), glow (bright whatever the light) */
  const KIND = { cloth: 0, metal: 1, skin: 2, bone: 3, fur: 4, mail: 5, void: 6, glow: 7, quilt: 8 };
  function mat(col, kind = 'cloth', o) {
    const key = col + '|' + kind + (o ? JSON.stringify(o) : '');
    let i = MKEY.get(key);
    if (i != null) return i;
    const k = KIND[kind] || 0;
    let t;
    if (k === 7) t = [mixc(col, '#000000', 0.35), col, col, col, mixc(col, '#ffffff', 0.35), '#ffffff'];
    else if (k === 6) t = [col, col, col, mixc(col, '#3a3040', 0.12), mixc(col, '#3a3040', 0.3), mixc(col, '#6a5a60', 0.4)];
    else if (k === 1 || k === 5) {
      const c = hex(col),
        lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
      t = [
        mixc(col, '#050408', 0.9),
        mixc(col, '#0a0a12', 0.76),
        mixc(col, '#14161f', 0.5),
        mixc(col, '#1a1c26', 0.14),
        mixc(col, '#dfe6d8', 0.1 + lum * 0.4),
        mixc(col, '#fffbe8', 0.3 + lum * 0.85),
      ];
    }
    else if (k === 3) t = [mixc(col, '#0a0608', 0.86), mixc(col, '#2a1c20', 0.62), mixc(col, '#4a3830', 0.3), col, mixc(col, '#fff4d8', 0.34), mixc(col, '#fffaf0', 0.66)];
    else {
      const c = hex(col),
        lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
      t = [mixc(col, '#07050a', 0.87), mixc(col, '#120c1a', 0.66), mixc(col, '#1e1624', 0.36), col, mixc(col, '#ecd9ae', 0.07 + lum * 0.4), mixc(col, '#fff2d0', 0.15 + lum * 0.75)];
    }
    if (o && o.hi) t[5] = o.hi;
    if (o && o.lo) {
      t[1] = mixc(t[1], o.lo, 0.6);
      t[2] = mixc(t[2], o.lo, 0.4);
    }
    i = MATS.length;
    MATS.push({ c: t.map(pack), k, h: col, i: null });
    MKEY.set(key, i);
    return i;
  }
  /* the same six tones in the story panels' inks, coded as the cut-outs are (story/cinema/ink.js):
     red channel bone, green red ink, blue the dots between */
  let INK = false;
  const inkTones = m => {
    if (m.dim && m.k < 6) {
      const t = inkTones({ h: m.h, k: m.k });
      return [t[0], t[0], t[1], t[2], t[3], t[4]];
    }
    const c = hex(m.h),
      l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255,
      red = c[0] > Math.max(c[1], c[2]) * 1.75 && c[0] > 70,
      q = v => (255 << 24) | v,
      I = q(0),
      B = q(0x0000ff),
      D_ = q(0xff00ff),
      R1 = q(0x008200),
      R2 = q(0x00ff00);
    if (m.k === 6) return [I, I, I, I, I, I];
    if (m.k === 7) return red || (c[0] > 180 && c[1] < 150) ? [R2, R2, R2, R2, R2, B] : [B, B, B, B, B, B];
    if (red) return l > 0.2 ? [I, I, R1, R2, R2, R2] : [I, I, I, R1, R2, R2];
    if (l > 0.44) return [I, I, D_, B, B, B];
    if (l > 0.33) return [I, I, I, D_, B, B];
    if (l > 0.2) return [I, I, I, I, D_, B];
    return m.k === 1 || m.k === 5 ? [I, I, I, I, D_, B] : [I, I, I, I, I, D_];
  };
  const VOID = mat('#050306', 'void'),
    EDGE = (255 << 24) | (8 << 16) | (6 << 8) | 11;

  /* ---------- where the light comes from (screen space, y up) ---------- */
  let LX = -0.38,
    LY = 0.66,
    LZ = 0.65,
    HX = 0,
    HY = 0,
    HZ = 0;
  function light(x, y, z) {
    const n = Math.hypot(x, y, z) || 1;
    LX = x / n;
    LY = y / n;
    LZ = z / n;
    const m = Math.hypot(LX, LY, LZ + 1) || 1;
    HX = LX / m;
    HY = LY / m;
    HZ = (LZ + 1) / m;
  }
  light(LX, LY, LZ);

  /* ---------- frames ---------- */
  let D = [2, 0, 0, 2];
  const stack = [];
  let M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const A = new Float64Array(12),
    N = new Float64Array(9);
  function compose() {
    const [a, b, c, d] = D;
    for (let j = 0; j < 4; j++) {
      const x = M[j],
        y = M[4 + j],
        z = M[8 + j];
      A[j] = a * x - c * y;
      A[4 + j] = b * x - d * y;
      A[8 + j] = px * z;
    }
    A[3] += OX;
    A[7] += OY;
    for (let j = 0; j < 3; j++) {
      const l = Math.hypot(A[j], A[4 + j], A[8 + j]) || 1;
      N[j] = A[j] / l;
      N[3 + j] = -A[4 + j] / l;
      N[6 + j] = A[8 + j] / l;
    }
  }
  /* a frame at a point: o = { rx, ry, rz, s } or { f, u, r } (forward, up, right as unit vectors) */
  function at(p, o, fn) {
    let r;
    if (o && o.f) {
      const { f, u, r: s } = o,
        k = o.s || 1;
      r = [f[0] * k, u[0] * k, s[0] * k, f[1] * k, u[1] * k, s[1] * k, f[2] * k, u[2] * k, s[2] * k];
    } else {
      const { rx = 0, ry = 0, rz = 0, s = 1 } = o || {};
      const sx = Math.sin(rx),
        cx = Math.cos(rx),
        sy = Math.sin(ry),
        cy = Math.cos(ry),
        sz = Math.sin(rz),
        cz = Math.cos(rz),
        kx = Array.isArray(s) ? s[0] : s,
        ky = Array.isArray(s) ? s[1] : s,
        kz = Array.isArray(s) ? s[2] : s;
      /* Rz * Ry * Rx */
      r = [
        cz * cy * kx,
        (cz * sy * sx - sz * cx) * ky,
        (cz * sy * cx + sz * sx) * kz,
        sz * cy * kx,
        (sz * sy * sx + cz * cx) * ky,
        (sz * sy * cx - cz * sx) * kz,
        -sy * kx,
        cy * sx * ky,
        cy * cx * kz,
      ];
    }
    const m = M,
      q = new Array(12);
    for (let i = 0; i < 3; i++) {
      const a = m[i * 4],
        b = m[i * 4 + 1],
        c = m[i * 4 + 2];
      q[i * 4] = a * r[0] + b * r[3] + c * r[6];
      q[i * 4 + 1] = a * r[1] + b * r[4] + c * r[7];
      q[i * 4 + 2] = a * r[2] + b * r[5] + c * r[8];
      q[i * 4 + 3] = a * p[0] + b * p[1] + c * p[2] + m[i * 4 + 3];
    }
    stack.push(M);
    M = q;
    compose();
    fn();
    M = stack.pop();
    compose();
  }
  /* a point of the current frame, in figure space */
  const world = p => [
    M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3],
    M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7],
    M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11],
  ];

  /* the same point on the canvas itself, in its pixels */
  const where = p => {
    let x = A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + A[3],
      y = A[4] * p[0] + A[5] * p[1] + A[6] * p[2] + A[7];
    if (PD) {
      const k = near(A[8] * p[0] + A[9] * p[1] + A[10] * p[2] + A[11]);
      x = PX + (x - PX) * k;
      y = PY + (y - PY) * k;
    }
    return [x - OX + ex, y - OY + ey];
  };
  /* the same point as an offset on screen from where the sprite stands (y down), for the light layer; null outside blit() */
  let from = null;
  const mark = p => {
    if (!from) return null;
    const x = A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + A[3] - OX + ex,
      y = A[4] * p[0] + A[5] * p[1] + A[6] * p[2] + A[7] - OY + ey;
    return [x / RES - from.ox, y / RES - from.oy];
  };

  /* ---------- seen from somewhere else: a cutscene turns a figure to its own camera ----------
     v = { yaw, dist, hc, S, ox, oy, up }: how far round the camera stands (0 is the game's side view), how far off and how
     high above the feet in game units, canvas pixels per unit, where the feet are on the canvas, and for a close-up how high
     the part is that has to fit. null: the game's view. */
  let VIEW = null,
    PD = 0,
    PX = 0,
    PY = 0;
  const view = v => {
    VIEW = v;
    if (!v) PD = 0;
  };
  const near = z => PD / Math.max(PD * 0.22, PD - z);

  /* ---------- light on a surface, 0..255 ---------- */
  function shade(x, y, z, kind) {
    if (kind === 7) return 150;
    const nx = N[0] * x + N[1] * y + N[2] * z,
      ny = N[3] * x + N[4] * y + N[5] * z,
      nz = N[6] * x + N[7] * y + N[8] * z;
    return lit(nx, ny, nz, kind);
  }
  function lit(nx, ny, nz, kind) {
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1,
      d = (nx * LX + ny * LY + nz * LZ) / l;
    let v;
    if (kind === 1 || kind === 5) {
      const h = (nx * HX + ny * HY + nz * HZ) / l;
      v = 0.32 + 0.44 * d;
      if (h > 0.94) v += (h - 0.94) * 6.4;
      if (ny < -0.2) v += (-ny - 0.2) * 0.12;
    } else v = 0.45 + 0.5 * d;
    return v <= 0 ? 0 : v >= 1 ? 255 : (v * 255) | 0;
  }

  /* ---------- triangles ---------- */
  function tri(ax, ay, az, ai, bx, by, bz, bi, cx, cy, cz, ci, id) {
    if (PD) {
      const a = near(az),
        b = near(bz),
        c = near(cz);
      ax = PX + (ax - PX) * a;
      ay = PY + (ay - PY) * a;
      bx = PX + (bx - PX) * b;
      by = PY + (by - PY) * b;
      cx = PX + (cx - PX) * c;
      cy = PY + (cy - PY) * c;
    }
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area < 0.02 && area > -0.02) return;
    let x0 = ax < bx ? (ax < cx ? ax : cx) : bx < cx ? bx : cx,
      x1 = ax > bx ? (ax > cx ? ax : cx) : bx > cx ? bx : cx,
      y0 = ay < by ? (ay < cy ? ay : cy) : by < cy ? by : cy,
      y1 = ay > by ? (ay > cy ? ay : cy) : by > cy ? by : cy;
    x0 = Math.ceil(x0 - 0.5);
    y0 = Math.ceil(y0 - 0.5);
    x1 = Math.floor(x1 - 0.5);
    y1 = Math.floor(y1 - 0.5);
    if (x0 < 1) x0 = 1;
    if (y0 < 1) y0 = 1;
    if (x1 > MW - 2) x1 = MW - 2;
    if (y1 > MH - 2) y1 = MH - 2;
    if (x0 > x1 || y0 > y1) return;
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
    const inv = 1 / area,
      bdx = (cy - ay) * inv,
      bdy = -(cx - ax) * inv,
      cdx = -(by - ay) * inv,
      cdy = (bx - ax) * inv,
      zx = (bz - az) * bdx + (cz - az) * cdx,
      zy = (bz - az) * bdy + (cz - az) * cdy,
      ix = (bi - ai) * bdx + (ci - ai) * cdx,
      iy = (bi - ai) * bdy + (ci - ai) * cdy,
      dx = x0 + 0.5 - ax;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - ay;
      let wb = dx * bdx + dy * bdy,
        wc = dx * cdx + dy * cdy,
        z = az + dx * zx + dy * zy,
        v = ai + dx * ix + dy * iy,
        p = y * MW + x0;
      for (let x = x0; x <= x1; x++, p++) {
        if (wb >= -0.0005 && wc >= -0.0005 && wb + wc <= 1.0005 && z > zb[p]) {
          zb[p] = z;
          ib[p] = v < 0 ? 0 : v > 255 ? 255 : v;
          pb[p] = id;
        }
        wb += bdx;
        wc += cdx;
        z += zx;
        v += ix;
      }
    }
  }
  /* o.ink: how far in front a part must be before it draws an ink line on what lies behind it (0 always, -1 never) */
  function part(m, o) {
    const id = ++parts;
    pmat[id] = m;
    const k = o && o.ink != null ? o.ink : 0.55;
    thr[id] = k < 0 ? 1e9 : k * px;
    return id;
  }

  /* ---------- a tube along a path: limbs, bodies, helms, robes, horns ----------
     rad: a radius, or [across, front-to-back]. o.side is the "across" direction (default: toward the viewer).
     o.a0..o.a1 opens it (angles run from "across" through "front"); o.sq squares it off; o.flat facets it. */
  const V = new Float64Array(64 * 64 * 6),
    RING = [];
  for (let n = 3; n <= 16; n++) {
    const c = [];
    for (let j = 0; j < n; j++) c.push(Math.cos((j / n) * TAU), Math.sin((j / n) * TAU));
    RING[n] = c;
  }
  function tube(path, rad, m, o) {
    o = o || {};
    const n = o.n || 8,
      R = path.length,
      kind = MATS[m].k,
      id = o.id || part(m, o),
      a0 = o.a0 || 0,
      a1 = o.a1 == null ? TAU : o.a1,
      open = a1 - a0 < TAU - 0.01,
      cols = open ? n + 1 : n,
      side = o.side || [0, 0, 1],
      sq = o.sq ? 1 - o.sq * 0.62 : 1,
      ring = !open && a0 === 0 ? RING[n] : null;
    let k = 0;
    const T = [0, 0, 0];
    for (let i = 0; i < R; i++) {
      const p = path[i],
        q = path[i < R - 1 ? i + 1 : i],
        r = path[i > 0 ? i - 1 : i];
      let tx = q[0] - r[0],
        ty = q[1] - r[1],
        tz = q[2] - r[2];
      if (o.dir) [tx, ty, tz] = o.dir;
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl;
      ty /= tl;
      tz /= tl;
      let sd = side[0] * tx + side[1] * ty + side[2] * tz,
        ux = side[0] - sd * tx,
        uy = side[1] - sd * ty,
        uz = side[2] - sd * tz,
        ul = Math.hypot(ux, uy, uz);
      if (ul < 0.08) {
        sd = tx;
        ux = 1 - sd * tx;
        uy = -sd * ty;
        uz = -sd * tz;
        ul = Math.hypot(ux, uy, uz) || 1;
      }
      ux /= ul;
      uy /= ul;
      uz /= ul;
      const vx = ty * uz - tz * uy,
        vy = tz * ux - tx * uz,
        vz = tx * uy - ty * ux;
      const w = rad[i],
        ra = w.length ? w[0] : w,
        rb = w.length ? w[1] : w,
        wq = rad[i < R - 1 ? i + 1 : i],
        wr = rad[i > 0 ? i - 1 : i],
        sl = ((wq.length ? wq[0] + wq[1] : wq * 2) - (wr.length ? wr[0] + wr[1] : wr * 2)) / 2 / tl;
      if (i === 0) {
        T[0] = tx;
        T[1] = ty;
        T[2] = tz;
      }
      for (let j = 0; j < cols; j++) {
        let c, s;
        if (ring) {
          c = ring[j * 2];
          s = ring[j * 2 + 1];
        } else {
          const a = a0 + ((a1 - a0) * j) / n;
          c = Math.cos(a);
          s = Math.sin(a);
        }
        let nc = c,
          ns = s;
        if (sq !== 1) {
          nc = Math.sign(c) * Math.pow(Math.abs(c), 2 - sq);
          ns = Math.sign(s) * Math.pow(Math.abs(s), 2 - sq);
          c = Math.sign(c) * Math.pow(Math.abs(c), sq);
          s = Math.sign(s) * Math.pow(Math.abs(s), sq);
        }
        const X = p[0] + ux * ra * c + vx * rb * s,
          Y = p[1] + uy * ra * c + vy * rb * s,
          Z = p[2] + uz * ra * c + vz * rb * s,
          ea = nc * (rb + 0.01),
          eb = ns * (ra + 0.01),
          el = Math.hypot(ea, eb) || 1;
        const nx = (ux * ea + vx * eb) / el - tx * sl,
          ny = (uy * ea + vy * eb) / el - ty * sl,
          nz = (uz * ea + vz * eb) / el - tz * sl;
        V[k] = A[0] * X + A[1] * Y + A[2] * Z + A[3];
        V[k + 1] = A[4] * X + A[5] * Y + A[6] * Z + A[7];
        V[k + 2] = A[8] * X + A[9] * Y + A[10] * Z + A[11];
        V[k + 3] = N[0] * nx + N[1] * ny + N[2] * nz;
        V[k + 4] = N[3] * nx + N[4] * ny + N[5] * nz;
        V[k + 5] = N[6] * nx + N[7] * ny + N[8] * nz;
        k += 6;
      }
    }
    const inn = o.inside != null ? part(o.inside, { ink: -1 }) : 0;
    for (let i = 0; i < R - 1; i++)
      for (let j = 0; j < n; j++) {
        const a = (i * cols + j) * 6,
          b = (i * cols + ((j + 1) % cols)) * 6,
          c = a + cols * 6,
          d = b + cols * 6;
        const nz = V[a + 5] + V[b + 5] + V[c + 5] + V[d + 5];
        let back = nz < 0;
        if (back && !open && !inn) {
          if (nz < -0.5) continue;
          back = false;
        }
        face(a, b, c, d, back && inn ? inn : id, back && inn ? MATS[o.inside].k : kind, o.flat, back ? -1 : 1);
      }
    if (!open && o.cap !== 0) {
      cap(0, cols, -T[0], -T[1], -T[2], id, kind);
      const p = path[R - 1],
        q = path[R - 2],
        l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) || 1;
      cap((R - 1) * cols, cols, (p[0] - q[0]) / l, (p[1] - q[1]) / l, (p[2] - q[2]) / l, id, kind);
    }
    return id;
  }
  function face(a, b, c, d, id, kind, flat, sgn) {
    let ia, ib_, ic, idd;
    if (kind === 7) ia = ib_ = ic = idd = 150;
    else if (flat) {
      ia = ib_ = ic = idd = lit(
        sgn * (V[a + 3] + V[b + 3] + V[c + 3] + V[d + 3]),
        sgn * (V[a + 4] + V[b + 4] + V[c + 4] + V[d + 4]),
        sgn * (V[a + 5] + V[b + 5] + V[c + 5] + V[d + 5]),
        kind
      );
    } else {
      ia = lit(sgn * V[a + 3], sgn * V[a + 4], sgn * V[a + 5], kind);
      ib_ = lit(sgn * V[b + 3], sgn * V[b + 4], sgn * V[b + 5], kind);
      ic = lit(sgn * V[c + 3], sgn * V[c + 4], sgn * V[c + 5], kind);
      idd = lit(sgn * V[d + 3], sgn * V[d + 4], sgn * V[d + 5], kind);
    }
    tri(V[a], V[a + 1], V[a + 2], ia, V[b], V[b + 1], V[b + 2], ib_, V[c], V[c + 1], V[c + 2], ic, id);
    tri(V[b], V[b + 1], V[b + 2], ib_, V[d], V[d + 1], V[d + 2], idd, V[c], V[c + 1], V[c + 2], ic, id);
  }
  function cap(first, cols, nx, ny, nz, id, kind) {
    const vz = N[6] * nx + N[7] * ny + N[8] * nz;
    if (vz < -0.1) return;
    const v = shade(nx, ny, nz, kind),
      a = first * 6;
    for (let j = 1; j < cols - 1; j++) {
      const b = (first + j) * 6,
        c = b + 6;
      tri(V[a], V[a + 1], V[a + 2], v, V[b], V[b + 1], V[b + 2], v, V[c], V[c + 1], V[c + 2], v, id);
    }
  }

  /* ---------- a rounded lump: heads, joints, pauldrons. o.lat0..o.lat1 keeps only a band of it, bottom to top (-1..1) ---------- */
  function ball(p, r, m, o) {
    o = o || {};
    const rx = r.length ? r[0] : r,
      ry = r.length ? r[1] : r,
      rz = r.length ? r[2] : r,
      k = o.m || 5,
      b0 = o.lat0 == null ? -1 : o.lat0,
      b1 = o.lat1 == null ? 1 : o.lat1,
      path = [],
      rad = [];
    for (let i = 0; i <= k; i++) {
      const t = Math.asin(b0) + ((Math.asin(b1) - Math.asin(b0)) * i) / k,
        c = Math.max(0.02, Math.cos(t));
      path.push([p[0], p[1] + Math.sin(t) * ry, p[2]]);
      rad.push([rz * c, rx * c]);
    }
    return tube(path, rad, m, { n: 9, ...o, dir: [0, 1, 0] });
  }

  /* ---------- a box, centred across and in depth, standing on p; o.t narrows its top ---------- */
  function box(p, s, m, o) {
    o = o || {};
    const [w, h, d] = s,
      t = o.t == null ? 1 : o.t,
      kind = MATS[m].k,
      id = o.id || part(m, o);
    const x0 = p[0] - w / 2,
      x1 = p[0] + w / 2,
      z0 = p[2] - d / 2,
      z1 = p[2] + d / 2,
      X0 = p[0] - (w / 2) * t,
      X1 = p[0] + (w / 2) * t,
      Z0 = p[2] - (d / 2) * t,
      Z1 = p[2] + (d / 2) * t,
      y0 = p[1],
      y1 = p[1] + h;
    const v = [
      [x0, y0, z1],
      [x1, y0, z1],
      [X1, y1, Z1],
      [X0, y1, Z1],
      [x0, y0, z0],
      [x1, y0, z0],
      [X1, y1, Z0],
      [X0, y1, Z0],
    ];
    quad(v[0], v[1], v[2], v[3], id, kind, [0, 0, 1]);
    quad(v[5], v[4], v[7], v[6], id, kind, [0, 0, -1]);
    quad(v[1], v[5], v[6], v[2], id, kind, [1, 0, 0]);
    quad(v[4], v[0], v[3], v[7], id, kind, [-1, 0, 0]);
    quad(v[3], v[2], v[6], v[7], id, kind, [0, 1, 0]);
    quad(v[4], v[5], v[1], v[0], id, kind, [0, -1, 0]);
    return id;
  }
  function quad(a, b, c, d, id, kind, n) {
    if (N[6] * n[0] + N[7] * n[1] + N[8] * n[2] < -0.02) return;
    const v = shade(n[0], n[1], n[2], kind);
    flat3(a, b, c, v, id);
    flat3(a, c, d, v, id);
  }
  function flat3(a, b, c, v, id) {
    tri(
      A[0] * a[0] + A[1] * a[1] + A[2] * a[2] + A[3],
      A[4] * a[0] + A[5] * a[1] + A[6] * a[2] + A[7],
      A[8] * a[0] + A[9] * a[1] + A[10] * a[2] + A[11],
      v,
      A[0] * b[0] + A[1] * b[1] + A[2] * b[2] + A[3],
      A[4] * b[0] + A[5] * b[1] + A[6] * b[2] + A[7],
      A[8] * b[0] + A[9] * b[1] + A[10] * b[2] + A[11],
      v,
      A[0] * c[0] + A[1] * c[1] + A[2] * c[2] + A[3],
      A[4] * c[0] + A[5] * c[1] + A[6] * c[2] + A[7],
      A[8] * c[0] + A[9] * c[1] + A[10] * c[2] + A[11],
      v,
      id
    );
  }

  /* ---------- a flat shape (blades, feathers, plates): points in order, lit by its own plane; o.v forces a tone 0..1 ---------- */
  function poly(pts, m, o) {
    o = o || {};
    const id = o.id || part(m, o),
      a = pts[0],
      kind = MATS[m].k;
    let v = 128;
    if (o.v != null) v = o.v * 255;
    else {
      let nx = 0,
        ny = 0,
        nz = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const b = pts[i],
          c = pts[i + 1],
          ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2],
          vx = c[0] - a[0],
          vy = c[1] - a[1],
          vz = c[2] - a[2];
        nx += uy * vz - uz * vy;
        ny += uz * vx - ux * vz;
        nz += ux * vy - uy * vx;
      }
      const s = N[6] * nx + N[7] * ny + N[8] * nz < 0 ? -1 : 1;
      v = shade(nx * s, ny * s, nz * s, kind);
    }
    for (let i = 1; i < pts.length - 1; i++) flat3(a, pts[i], pts[i + 1], v, id);
    return id;
  }

  /* ---------- cloth: rows of points, two-sided. o.back is the lining; o.rag tears the last row into points ---------- */
  function sheet(rows, m, o) {
    o = o || {};
    const R = rows.length,
      C = rows[0].length,
      id = part(m, o),
      ib2 = o.back != null ? part(o.back, o) : id,
      kind = MATS[m].k,
      kb = o.back != null ? MATS[o.back].k : kind;
    let k = 0;
    for (let i = 0; i < R; i++)
      for (let j = 0; j < C; j++) {
        const p = rows[i][j],
          l = rows[i][j > 0 ? j - 1 : j],
          r = rows[i][j < C - 1 ? j + 1 : j],
          u = rows[i > 0 ? i - 1 : i][j],
          d = rows[i < R - 1 ? i + 1 : i][j];
        const ax = r[0] - l[0],
          ay = r[1] - l[1],
          az = r[2] - l[2],
          bx = d[0] - u[0],
          by = d[1] - u[1],
          bz = d[2] - u[2];
        let nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx;
        const q = Math.hypot(nx, ny, nz) || 1;
        nx /= q;
        ny /= q;
        nz /= q;
        V[k] = A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + A[3];
        V[k + 1] = A[4] * p[0] + A[5] * p[1] + A[6] * p[2] + A[7];
        V[k + 2] = A[8] * p[0] + A[9] * p[1] + A[10] * p[2] + A[11];
        V[k + 3] = N[0] * nx + N[1] * ny + N[2] * nz;
        V[k + 4] = N[3] * nx + N[4] * ny + N[5] * nz;
        V[k + 5] = N[6] * nx + N[7] * ny + N[8] * nz;
        k += 6;
      }
    const flip = o.flip ? -1 : 1;
    for (let i = 0; i < R - 1; i++)
      for (let j = 0; j < C - 1; j++) {
        const a = (i * C + j) * 6,
          b = a + 6,
          c = a + C * 6,
          d = c + 6,
          nz = V[a + 5] + V[b + 5] + V[c + 5] + V[d + 5],
          s = nz < 0 ? -1 : 1,
          bk = s * flip < 0;
        face(a, b, c, d, bk ? ib2 : id, bk ? kb : kind, o.flat, s);
      }
    if (o.rag) {
      const i = R - 1;
      for (let j = 0; j < C - 1; j++) {
        const p = rows[i][j],
          q = rows[i][j + 1],
          u = rows[i - 1][j],
          w = rows[i - 1][j + 1],
          len = o.rag * (0.45 + 0.9 * frac(Math.sin((j + 1) * 78.233 + (o.seed || 0)) * 43758.5)),
          dx = (p[0] + q[0] - u[0] - w[0]) / 2,
          dy = (p[1] + q[1] - u[1] - w[1]) / 2,
          dz = (p[2] + q[2] - u[2] - w[2]) / 2,
          l = Math.hypot(dx, dy, dz) || 1,
          b = (i * C + j) * 6,
          s = V[b + 5] < 0 ? -1 : 1,
          bk = s * flip < 0;
        const v = lit(s * V[b + 3], s * V[b + 4], s * V[b + 5], bk ? kb : kind);
        flat3(p, q, [(p[0] + q[0]) / 2 + (dx / l) * len, (p[1] + q[1]) / 2 + (dy / l) * len, (p[2] + q[2]) / 2 + (dz / l) * len], v * 0.86, bk ? ib2 : id);
      }
    }
    return id;
  }
  const frac = v => v - Math.floor(v);

  /* ---------- pen strokes on the surface: folds, straps, slits, edges. tone 0 is ink, 5 is light ---------- */
  const TONEV = [0, 30, 82, 138, 196, 250];
  function line(a, b, m, tone = 0, o) {
    o = o || {};
    const id = o.id || part(m, { ink: -1 }),
      ax = A[0] * a[0] + A[1] * a[1] + A[2] * a[2] + A[3],
      ay = A[4] * a[0] + A[5] * a[1] + A[6] * a[2] + A[7],
      az = A[8] * a[0] + A[9] * a[1] + A[10] * a[2] + A[11],
      bx = A[0] * b[0] + A[1] * b[1] + A[2] * b[2] + A[3],
      by = A[4] * b[0] + A[5] * b[1] + A[6] * b[2] + A[7],
      bz = A[8] * b[0] + A[9] * b[1] + A[10] * b[2] + A[11],
      n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))),
      w = o.w || 1,
      bias = (o.bias == null ? 0.5 : o.bias) * px;
    const v = tone === 0 ? 1 : TONEV[tone];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      stamp(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), az + (bz - az) * t + bias, v, w, id);
    }
  }
  function dot(p, m, tone = 5, o) {
    o = o || {};
    const id = o.id || part(m, { ink: -1 });
    stamp(
      Math.floor(A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + A[3]),
      Math.floor(A[4] * p[0] + A[5] * p[1] + A[6] * p[2] + A[7]),
      A[8] * p[0] + A[9] * p[1] + A[10] * p[2] + A[11] + (o.bias == null ? 0.6 : o.bias) * px,
      tone === 0 ? 1 : TONEV[tone],
      o.w || 1,
      id
    );
  }
  function stamp(X, Y, z, v, w, id) {
    if (PD) {
      const k = near(z);
      X = Math.round(PX + (X - PX) * k);
      Y = Math.round(PY + (Y - PY) * k);
      if (INK) w = Math.max(w, 1);
    }
    for (let j = 0; j < w; j++)
      for (let i = 0; i < w; i++) {
        const x = X + i,
          y = Y + j;
        if (x < 1 || y < 1 || x > MW - 2 || y > MH - 2) continue;
        const p = y * MW + x;
        if (z <= zb[p]) continue;
        zb[p] = z;
        ib[p] = v;
        pb[p] = id;
        if (x < bx0) bx0 = x;
        if (y < by0) by0 = y;
        if (x > bx1) bx1 = x;
        if (y > by1) by1 = y;
      }
  }

  /* ---------- start and finish one figure ---------- */
  function begin(c) {
    const t = c.getTransform();
    D = [t.a, t.b, t.c, t.d];
    px = Math.sqrt(Math.abs(t.a * t.d - t.b * t.c)) || 1;
    ex = Math.round(t.e);
    ey = Math.round(t.f);
    from = c === SCRS.sc ? SCRS : c === SCRB.sc ? SCRB : null;
    M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    OY = VIEW && VIEW.up ? FEET + Math.round((VIEW.up - 24) * VIEW.S) : FEET;
    if (VIEW) {
      const cy = Math.cos(VIEW.yaw),
        sy = Math.sin(VIEW.yaw);
      M = [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0];
      PD = VIEW.dist * VIEW.S;
      PX = OX + VIEW.ox - ex;
      PY = OY + VIEW.oy - VIEW.hc * VIEW.S - ey;
    }
    stack.length = 0;
    compose();
    parts = 0;
    bx0 = MW;
    by0 = MH;
    bx1 = by1 = -1;
  }
  /* o.edge: draw an ink outline round the whole of it (for an arm laid over a sword); o.rim: strength of the back light */
  function end(c, o) {
    if (bx1 < 0) return;
    o = o || {};
    const x0 = Math.max(1, bx0 - 1),
      y0 = Math.max(1, by0 - 1),
      x1 = Math.min(MW - 2, bx1 + 1),
      y1 = Math.min(MH - 2, by1 + 1),
      w = x1 - x0 + 1,
      h = y1 - y0 + 1;
    const O = outFor(Math.max(w, h)),
      img32 = O.px,
      IW = O.n,
      rim = o.rim == null ? 34 : o.rim,
      self = 3.2 * px,
      back = LX > 0 ? 1 : -1;
    for (let y = y0; y <= y1; y++) {
      let q = (y - y0) * IW,
        p = y * MW + x0;
      for (let x = x0; x <= x1; x++, p++, q++) {
        const id = pb[p];
        if (!id) {
          img32[q] = 0;
          continue;
        }
        const z = zb[p],
          mt = MATS[pmat[id]],
          k = mt.k;
        let v = ib[p],
          ink = v === 1;
        if (!ink && k !== 7) {
          const l = pb[p - 1],
            r = pb[p + 1],
            u = pb[p - MW],
            d = pb[p + MW];
          if (
            (l && zb[p - 1] - z > (l === id ? self : thr[l])) ||
            (r && zb[p + 1] - z > (r === id ? self : thr[r])) ||
            (u && zb[p - MW] - z > (u === id ? self : thr[u])) ||
            (d && zb[p + MW] - z > (d === id ? self : thr[d]))
          )
            ink = true;
          else if (rim && (!u || !(back > 0 ? r : l))) v += rim;
        }
        let t;
        if (ink) t = 0;
        else {
          /* tones meet in a checker, except in a scene's close-up where one square of it would be a tile */
          const e = INK && px > 6 ? 0 : (x + y) & 1 ? 5 : -5;
          if (k === 5 && (x + (y >> 1)) & 1) v -= 46;
          else if (k === 8 && (x + y) % 4 === 0) v -= 50;
          else if (k === 4 && ((x * 7 + y * 3) & 7) < 2) v -= 40;
          v += e;
          t = v < 52 ? 1 : v < 108 ? 2 : v < 168 ? 3 : v < 222 ? 4 : 5;
        }
        img32[q] = INK ? (mt.i || (mt.i = inkTones(mt)))[t] : mt.c[t];
      }
    }
    const X = ex - OX + x0,
      Y = ey - OY + y0;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    if (o.edge) {
      /* first its ink outline, only where something is already drawn */
      const E = (O.edge = O.edge || mkOut(IW)),
        e32 = E.px;
      for (let y = y0; y <= y1; y++) {
        let q = (y - y0) * IW,
          p = y * MW + x0;
        for (let x = x0; x <= x1; x++, p++, q++) e32[q] = !pb[p] && (pb[p - 1] || pb[p + 1] || pb[p - MW] || pb[p + MW]) ? EDGE : 0;
      }
      E.cx.putImageData(E.im, 0, 0, 0, 0, w, h);
      c.globalCompositeOperation = o.edge === 2 ? 'source-over' : 'source-atop';
      c.drawImage(E.cv, 0, 0, w, h, X, Y, w, h);
      c.globalCompositeOperation = 'source-over';
    }
    O.cx.putImageData(O.im, 0, 0, 0, 0, w, h);
    c.drawImage(O.cv, 0, 0, w, h, X, Y, w, h);
    c.restore();
    for (let y = y0; y <= y1; y++) {
      const p = y * MW;
      zb.fill(-1e9, p + x0, p + x1 + 1);
      pb.fill(0, p + x0, p + x1 + 1);
    }
  }
  return { mat, MATS, VOID, light, view, get viewing() { return !!VIEW; }, ink: v => (INK = !!v), at, world, where, mark, tube, ball, box, poly, sheet, line, dot, part, begin, end, size: () => px };
})();
