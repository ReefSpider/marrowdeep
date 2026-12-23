'use strict';
/* ===== geo: a box of building blocks for 3D scenery =====
   Everything a level, a backdrop or a cutscene stands on is put together from these and merged into a few big meshes.
   Units are game pixels; here y points UP (the level's y points down, so a floor at y=224 is built at -224).
     const g = new Geo(seed);
     g.style({ c: '#5a5650', m: MAT.ashlar });      colour, material
     g.box(x, y, z, w, h, d);                       x,z centre, y foot
     g.at(100, 0, -300, { ry: 0.3, s: 2 }, () => { … })   build inside a moved, turned, scaled frame
     group.add(g.mesh());                                                                                       */
const rgb01 = h => (Array.isArray(h) ? h : [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]);
const tone = (h, k) => rgb01(h).map(v => clamp(v * k, 0, 1));
const blend = (a, b, t) => {
  const A = rgb01(a),
    B = rgb01(b);
  return A.map((v, i) => v + (B[i] - v) * t);
};
class Geo {
  constructor(seed = 1) {
    this.p = [];
    this.n = [];
    this.c = [];
    this.a = [];
    this.i = [];
    this.m = new THREE.Matrix4();
    this.nm = new THREE.Matrix3();
    this.id = true;
    this.r = mulberry(seed >>> 0);
    this.s = { c: [0.5, 0.5, 0.5], m: 0, k: 1, w: 0, e: 0, j: 0.1, g: null, o: 0.5 };
    this._v = new THREE.Vector3();
  }
  /* c colour, m material, k texture scale, w sway in the wind, e gives off light, j brightness jitter per piece, g [foot, head] shading.
     c, m and j carry over from the last call; the rest start fresh each time */
  style(o) {
    const s = (this.s = Object.assign({}, this.s, { g: null, e: 0, w: 0, k: 1, o: 0.5 }, o));
    s.c = rgb01(s.c);
    return this;
  }
  rnd(a, b) {
    return a + this.r() * (b - a);
  }
  ri(a, b) {
    return Math.floor(a + this.r() * (b - a + 1));
  }
  pick(a) {
    return a[Math.floor(this.r() * a.length)];
  }
  at(x, y, z, o, fn) {
    if (typeof o === 'function') {
      fn = o;
      o = {};
    }
    const pm = this.m.clone(),
      pn = this.nm.clone(),
      pid = this.id;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
      s = o.s == null ? 1 : o.s;
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3((o.flip ? -1 : 1) * s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1))));
    this.nm.getNormalMatrix(this.m);
    this.id = false;
    fn(this);
    this.m.copy(pm);
    this.nm.copy(pn);
    this.id = pid;
    return this;
  }
  _tone() {
    const s = this.s,
      k = 1 + (this.r() - 0.5) * 2 * s.j;
    return [s.c[0] * k, s.c[1] * k, s.c[2] * k];
  }
  vert(x, y, z, nx, ny, nz, col, shade = 1) {
    const s = this.s,
      v = this._v;
    if (this.id) {
      this.p.push(x, y, z);
      this.n.push(nx, ny, nz);
    } else {
      v.set(x, y, z).applyMatrix4(this.m);
      this.p.push(v.x, v.y, v.z);
      v.set(nx, ny, nz).applyMatrix3(this.nm).normalize();
      this.n.push(v.x, v.y, v.z);
    }
    this.c.push(col[0] * shade, col[1] * shade, col[2] * shade, s.e);
    this.a.push(s.m, s.k, s.w * (s.wy ? clamp((y - s.wy[0]) / (s.wy[1] - s.wy[0]), 0, 1) : 1), s.o);
    return this.p.length / 3 - 1;
  }
  /* a sheet of fire or smoke, facing you: the shader draws it (SHD.solid) */
  sheet(x, y, z, w, h, kind, o = {}) {
    const s0 = this.s,
      sd = this.r() * 2 - 1;
    this.s = Object.assign({}, s0, { m: kind, w: 0, k: clamp(Math.round(h * (o.q || 1.4)), 12, 120), c: rgb01(o.c || '#ffffff'), e: o.e == null ? 1 : o.e, g: null });
    const b = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => {
      const i = this.vert(x + (a * w) / 2, y + ((c + 1) * h) / 2, z, 0, 0, 1, this.s.c);
      this.n[i * 3] = a;
      this.n[i * 3 + 1] = c;
      this.n[i * 3 + 2] = sd;
      return i;
    });
    this.i.push(b[0], b[1], b[2], b[0], b[2], b[3]);
    this.s = s0;
    return this;
  }
  /* a lamp the game should light: position, reach, strength, colour, flicker */
  glow(x, y, z, r, i, c, f = 0) {
    const v = this._v.set(x, y, z);
    if (!this.id) v.applyMatrix4(this.m);
    (this.glows = this.glows || []).push({ x: v.x, y: -v.y, r, i, c, f });
    return this;
  }
  sh(t) {
    const g = this.s.g;
    return g ? g[0] + (g[1] - g[0]) * clamp(t, 0, 1) : 1;
  }
  /* a flat face from corners, in order round the edge */
  face(pts, n, col, shades) {
    const b = pts.map((q, i) => this.vert(q[0], q[1], q[2], n[0], n[1], n[2], col || this._tone(), shades ? shades[i] : 1));
    for (let i = 1; i < b.length - 1; i++) this.i.push(b[0], b[i], b[i + 1]);
  }
  poly(pts, col, shades) {
    const [a, b, c] = pts,
      ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const l = Math.hypot(...n) || 1;
    this.face(pts, n.map(q => q / l), col, shades);
  }
  /* box: foot centre, size; o.tx/o.tz shrink the top, o.b cuts the front edges so they catch light, o.skip leaves faces out ('t','b','l','r','f','k') */
  box(x, y, z, w, h, d, o = {}) {
    const c = this._tone(),
      hw = w / 2,
      hd = d / 2,
      tw = hw * (o.tx == null ? 1 : o.tx),
      td = hd * (o.tz == null ? 1 : o.tz),
      y1 = y + h,
      s0 = this.sh(0),
      s1 = this.sh(1),
      sk = o.skip || '',
      b = Math.min(o.b || 0, w / 3, h / 3);
    const F = (p, sh) => this.poly(p, c, sh);
    if (b) {
      const Z = z + hd,
        Zt = z + td;
      F([[x - hw + b, y + b, Z], [x + hw - b, y + b, Z], [x + tw - b, y1 - b, Zt], [x - tw + b, y1 - b, Zt]], [s0, s0, s1, s1]);
      F([[x - tw, y1 - b, Zt - b], [x - tw + b, y1 - b, Zt], [x + tw - b, y1 - b, Zt], [x + tw, y1 - b, Zt - b], [x + tw - b, y1, Zt - b], [x - tw + b, y1, Zt - b]].slice(1, 3).concat([[x + tw - b, y1, Zt - b], [x - tw + b, y1, Zt - b]]), [s1, s1, s1, s1]);
      F([[x - hw, y + b, Z - b], [x - hw + b, y + b, Z], [x - tw + b, y1 - b, Zt], [x - tw, y1 - b, Zt - b]], [s0, s0, s1, s1]);
      F([[x + hw - b, y + b, Z], [x + hw, y + b, Z - b], [x + tw, y1 - b, Zt - b], [x + tw - b, y1 - b, Zt]], [s0, s0, s1, s1]);
      F([[x - hw + b, y, Z - b], [x + hw - b, y, Z - b], [x + hw - b, y + b, Z], [x - hw + b, y + b, Z]], [s0, s0, s0, s0]);
      if (!sk.includes('t')) F([[x - tw, y1 - b, Zt - b], [x + tw, y1 - b, Zt - b], [x + tw - b, y1, Zt - b], [x - tw + b, y1, Zt - b]], [s1, s1, s1, s1]);
    } else if (!sk.includes('f')) F([[x - hw, y, z + hd], [x + hw, y, z + hd], [x + tw, y1, z + td], [x - tw, y1, z + td]], [s0, s0, s1, s1]);
    if (o.back) F([[x + hw, y, z - hd], [x - hw, y, z - hd], [x - tw, y1, z - td], [x + tw, y1, z - td]], [s0, s0, s1, s1]);
    if (!sk.includes('l')) F([[x - hw, y, z - hd], [x - hw, y, z + hd], [x - tw, y1, z + td], [x - tw, y1, z - td]], [s0, s0, s1, s1]);
    if (!sk.includes('r')) F([[x + hw, y, z + hd], [x + hw, y, z - hd], [x + tw, y1, z - td], [x + tw, y1, z + td]], [s0, s0, s1, s1]);
    if (!sk.includes('t')) F([[x - tw, y1, z + td], [x + tw, y1, z + td], [x + tw, y1, z - td], [x - tw, y1, z - td]], [s1, s1, s1, s1]);
    if (o.under) F([[x - hw, y, z - hd], [x + hw, y, z - hd], [x + hw, y, z + hd], [x - hw, y, z + hd]], [s0 * 0.7, s0 * 0.7, s0 * 0.7, s0 * 0.7]);
    return this;
  }
  /* turned shapes: columns, towers, bells, trees. prof is [[radius, height], …] from the foot up */
  lathe(x, y, z, prof, seg = 8, o = {}) {
    const c = this._tone(),
      a0 = o.a0 || 0,
      a1 = o.a1 == null ? Math.PI * 2 : o.a1,
      H = prof[prof.length - 1][1] - prof[0][1] || 1,
      sy = o.sz || 1;
    let prev = null;
    for (let j = 0; j < prof.length; j++) {
      const [r, h] = prof[j],
        q = prof[Math.min(prof.length - 1, j + 1)],
        p = prof[Math.max(0, j - 1)],
        slope = Math.atan2(p[0] - q[0], q[1] - p[1] || 1e-3),
        ny = Math.sin(slope),
        nr = Math.cos(slope),
        row = [];
      for (let i = 0; i <= seg; i++) {
        const t = a0 + ((a1 - a0) * i) / seg,
          cs = Math.cos(t),
          sn = Math.sin(t);
        row.push(this.vert(x + cs * r, y + h, z + sn * r * sy, cs * nr, ny, sn * nr, c, this.sh((h - prof[0][1]) / H)));
      }
      if (prev) for (let i = 0; i < seg; i++) this.i.push(prev[i], row[i], row[i + 1], prev[i], row[i + 1], prev[i + 1]);
      prev = row;
    }
    return this;
  }
  /* the same, but every side a flat facet */
  prism(x, y, z, r0, r1, h, seg = 6, o = {}) {
    const c = this._tone(),
      a = o.a || 0,
      s0 = this.sh(0),
      s1 = this.sh(1);
    for (let i = 0; i < seg; i++) {
      const t0 = a + (i / seg) * Math.PI * 2,
        t1 = a + ((i + 1) / seg) * Math.PI * 2,
        P = (t, r, yy) => [x + Math.cos(t) * r, yy, z + Math.sin(t) * r];
      if (r1 > 0.01) this.poly([P(t1, r0, y), P(t0, r0, y), P(t0, r1, y + h), P(t1, r1, y + h)], c, [s0, s0, s1, s1]);
      else this.poly([P(t1, r0, y), P(t0, r0, y), [x, y + h, z]], c, [s0, s0, s1]);
      if (o.cap && r1 > 0.01) this.poly([P(t0, r1, y + h), P(t1, r1, y + h), [x, y + h, z]], c, [s1, s1, s1]);
    }
    return this;
  }
  /* a pitched roof: ridge along x (or z with o.z) */
  gable(x, y, z, w, h, d, o = {}) {
    if (o.z) return this.at(x, y, z, { ry: Math.PI / 2 }, g => g.gable(0, 0, 0, d, h, w));
    const c = this._tone(),
      hw = w / 2,
      hd = d / 2;
    this.poly([[x - hw, y, z + hd], [x + hw, y, z + hd], [x + hw, y + h, z], [x - hw, y + h, z]], c, [0.8, 0.8, 1.1, 1.1]);
    this.poly([[x + hw, y, z - hd], [x - hw, y, z - hd], [x - hw, y + h, z], [x + hw, y + h, z]], c);
    this.poly([[x - hw, y, z - hd], [x - hw, y, z + hd], [x - hw, y + h, z]], tone(c, 0.6));
    this.poly([[x + hw, y, z + hd], [x + hw, y, z - hd], [x + hw, y + h, z]], tone(c, 0.6));
    return this;
  }
  /* front-facing gable: the triangle looks at you */
  gableF(x, y, z, w, h, d) {
    const c = this._tone(),
      hw = w / 2,
      hd = d / 2;
    this.poly([[x - hw, y, z + hd], [x + hw, y, z + hd], [x, y + h, z + hd]], c);
    this.poly([[x - hw, y, z - hd], [x - hw, y, z + hd], [x, y + h, z + hd], [x, y + h, z - hd]], c);
    this.poly([[x + hw, y, z + hd], [x + hw, y, z - hd], [x, y + h, z - hd], [x, y + h, z + hd]], c);
    return this;
  }
  /* an arch ring standing on y, open width w, spring height h, pointed when o.p */
  arch(x, y, z, w, h, t, d, o = {}) {
    const c = this._tone(),
      n = o.n || 9,
      R0 = w / 2,
      R1 = w / 2 + t,
      pt = o.p ? 1 : 0,
      f = z + d / 2,
      b = z - d / 2,
      Pt = (k, R) => {
        const a = Math.PI * (1 - k);
        if (!pt) return [x + Math.cos(a) * R, y + h + Math.sin(a) * R];
        const s = k < 0.5 ? 1 : -1,
          q = k < 0.5 ? k * 2 : (1 - k) * 2,
          big = R * 1.62,
          cx = x + s * (big - R),
          am = Math.acos((big - R) / big),
          aa = q * am;
        return [cx - s * Math.cos(aa) * big, y + h + Math.sin(aa) * big];
      };
    if (!o.ring) {
      this.box(x - R0 - t / 2, y, z, t, h, d);
      this.box(x + R0 + t / 2, y, z, t, h, d);
    }
    for (let i = 0; i < n; i++) {
      const [ax, ay] = Pt(i / n, R0),
        [bx, by] = Pt((i + 1) / n, R0),
        [ex, ey] = Pt((i + 1) / n, R1),
        [fx_, fy] = Pt(i / n, R1),
        k = 0.92 + 0.16 * (i & 1),
        cc = tone(c, k);
      this.poly([[ax, ay, f], [bx, by, f], [ex, ey, f], [fx_, fy, f]].reverse(), cc);
      this.poly([[ax, ay, b], [bx, by, b], [bx, by, f], [ax, ay, f]], tone(cc, 0.55));
      this.poly([[fx_, fy, f], [ex, ey, f], [ex, ey, b], [fx_, fy, b]], cc);
    }
    return this;
  }
  /* wall between two heights with an arched hole left in it */
  archWall(x, y, z, W_, H_, w, h, d, o = {}) {
    const c = this._tone(),
      n = o.n || 8,
      R = w / 2,
      f = z + d / 2,
      top = y + H_,
      pt = o.p ? 1.45 : 1;
    this.face([[x - W_ / 2, y, f], [x - R, y, f], [x - R, top, f], [x - W_ / 2, top, f]], [0, 0, 1], c, [this.sh(0), this.sh(0), this.sh(1), this.sh(1)]);
    this.face([[x + R, y, f], [x + W_ / 2, y, f], [x + W_ / 2, top, f], [x + R, top, f]], [0, 0, 1], c, [this.sh(0), this.sh(0), this.sh(1), this.sh(1)]);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1 - i / n),
        b = Math.PI * (1 - (i + 1) / n),
        X0 = x + Math.cos(a) * R,
        X1 = x + Math.cos(b) * R,
        Y0 = Math.min(top, y + h + Math.sin(a) * R * pt),
        Y1 = Math.min(top, y + h + Math.sin(b) * R * pt);
      this.face([[X0, Y0, f], [X1, Y1, f], [X1, top, f], [X0, top, f]], [0, 0, 1], c, [1, 1, this.sh(1), this.sh(1)]);
      this.poly([[X0, Y0, f], [X0, Y0, z - d / 2], [X1, Y1, z - d / 2], [X1, Y1, f]], tone(c, 0.5));
    }
    this.poly([[x - R, y, f], [x - R, y, z - d / 2], [x - R, y + h, z - d / 2], [x - R, y + h, f]], tone(c, 0.62));
    this.poly([[x + R, y, z - d / 2], [x + R, y, f], [x + R, y + h, f], [x + R, y + h, z - d / 2]], tone(c, 0.62));
    return this;
  }
  /* a lump of stone */
  rock(x, y, z, rx, ry, rz, o = {}) {
    const c = this._tone(),
      N = o.n || 7,
      M_ = o.m || 5,
      sd = this.r() * 99,
      V_ = [];
    const nz = (a, b) => hsh(Math.round(a * 7) + sd, Math.round(b * 7) + sd * 3);
    for (let j = 0; j <= M_; j++) {
      const ph = (j / M_) * Math.PI * (o.half ? 0.56 : 1),
        row = [];
      for (let i = 0; i < N; i++) {
        const th = (i / N) * Math.PI * 2 + j * 0.4,
          k = 0.72 + 0.42 * nz(i, j === 0 || j === M_ ? 9 : j);
        row.push([x + Math.cos(th) * Math.sin(ph) * rx * k, y + Math.cos(ph) * ry * (0.85 + 0.2 * nz(j, i)), z + Math.sin(th) * Math.sin(ph) * rz * k]);
      }
      V_.push(row);
    }
    for (let j = 0; j < M_; j++)
      for (let i = 0; i < N; i++) {
        const a = V_[j][i],
          b = V_[j][(i + 1) % N],
          d = V_[j + 1][i],
          e = V_[j + 1][(i + 1) % N],
          k = 0.86 + 0.28 * nz(i * 3, j * 5);
        if (j > 0) this.poly([a, d, b], tone(c, k));
        this.poly([b, d, e], tone(c, k * 0.97));
      }
    return this;
  }
  /* a tapering tube through points: branches, ropes, horns, roots */
  tube(pts, r0, r1, seg = 5) {
    const c = this._tone();
    let prev = null;
    const T_ = new THREE.Vector3(),
      A = new THREE.Vector3(),
      B = new THREE.Vector3(),
      up = new THREE.Vector3(0, 0, 1);
    for (let j = 0; j < pts.length; j++) {
      const p = pts[j],
        q = pts[Math.min(pts.length - 1, j + 1)],
        o = pts[Math.max(0, j - 1)];
      T_.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
      A.crossVectors(T_, Math.abs(T_.z) > 0.9 ? B.set(1, 0, 0) : up).normalize();
      B.crossVectors(T_, A);
      const r = r0 + ((r1 - r0) * j) / (pts.length - 1),
        row = [];
      for (let i = 0; i <= seg; i++) {
        const t = (i / seg) * Math.PI * 2,
          cs = Math.cos(t),
          sn = Math.sin(t),
          nx = A.x * cs + B.x * sn,
          ny = A.y * cs + B.y * sn,
          nz = A.z * cs + B.z * sn;
        row.push(this.vert(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz, c, this.sh(j / (pts.length - 1))));
      }
      if (prev) for (let i = 0; i < seg; i++) this.i.push(prev[i], row[i], row[i + 1], prev[i], row[i + 1], prev[i + 1]);
      prev = row;
    }
    return this;
  }
  /* a bare, reaching tree */
  tree(x, y, z, h, o = {}) {
    const g = this,
      dep = o.depth || 4,
      sp = o.spread || 0.62,
      thick = o.r || h * 0.045;
    const grow = (px, py, pz, ax, az, len, r, k) => {
      const n = 4,
        pts = [[px, py, pz]];
      let X = px,
        Y = py,
        Z = pz,
        a = ax,
        b = az;
      for (let i = 0; i < n; i++) {
        a += g.rnd(-0.17, 0.17) + (o.lean || 0) * 0.05;
        b += g.rnd(-0.14, 0.14);
        X += Math.sin(a) * (len / n);
        Z += Math.sin(b) * (len / n) * 0.7;
        Y += Math.cos(a) * Math.cos(b) * (len / n) - (o.droop || 0) * (dep - k) * 0.14 * (len / n);
        pts.push([X, Y, Z]);
      }
      g.tube(pts, r, r * 0.62, k > 2 ? 6 : 4);
      if (k > 0) {
        const m = k === dep ? g.ri(2, 3) : g.ri(2, 3);
        for (let i = 0; i < m; i++) {
          const q = pts[g.ri(k === dep ? 3 : 2, n)];
          grow(q[0], q[1], q[2], a + g.rnd(0.35, 1.05) * sp * 1.5 * (i & 1 ? 1 : -1), b + g.rnd(-0.6, 0.6), len * g.rnd(0.55, 0.78), r * 0.58, k - 1);
        }
      } else if (o.leaf) o.leaf(g, X, Y, Z);
    };
    if (o.roots !== 0) for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28 + g.r();
      g.tube([[x, y + thick * 1.6, z], [x + Math.cos(a) * thick * 1.6, y + thick * 0.5, z + Math.sin(a) * thick * 1.4], [x + Math.cos(a) * thick * 3.6, y - thick * 0.3, z + Math.sin(a) * thick * 3]], thick * 0.72, thick * 0.16, 5);
    }
    grow(x, y, z, o.lean ? o.lean * 0.3 : g.rnd(-0.08, 0.08), 0, h * 0.46, thick, dep);
    return this;
  }
  /* a tuft of grass or reeds: thin blades that move in the wind */
  tuft(x, y, z, n, h, spread, cols, o = {}) {
    const s0 = this.s;
    for (let i = 0; i < n; i++) {
      const c = rgb01(this.pick(cols)),
        bx = x + this.rnd(-spread, spread),
        bz = z + this.rnd(-spread, spread) * (o.dz == null ? 0.6 : o.dz),
        H_ = h * this.rnd(0.55, 1.15),
        w = (o.w || 0.9) * this.rnd(0.7, 1.2),
        ln = this.rnd(-0.32, 0.32) * H_ + (o.lean || 0) * H_;
      this.s = Object.assign({}, s0, { w: 0, m: 0 });
      const a = this.vert(bx - w, y, bz, 0, 0.35, 0.94, c, 0.42),
        b = this.vert(bx + w, y, bz, 0, 0.35, 0.94, c, 0.42);
      this.s = Object.assign({}, s0, { w: (o.sway || 0.5) * 0.45, m: 0 });
      const d = this.vert(bx - w * 0.7 + ln * 0.4, y + H_ * 0.58, bz, 0, 0.35, 0.94, c, 0.82),
        e = this.vert(bx + w * 0.7 + ln * 0.4, y + H_ * 0.58, bz, 0, 0.35, 0.94, c, 0.82);
      this.s = Object.assign({}, s0, { w: o.sway || 0.5, m: 0 });
      const f = this.vert(bx + ln, y + H_, bz, 0, 0.35, 0.94, c, 1.16);
      this.i.push(a, b, e, a, e, d, d, e, f);
      if (o.ear) {
        const ec = rgb01(o.ear);
        const p = this.vert(bx + ln - w * 1.5, y + H_ * 0.98, bz + 0.2, 0, 0.2, 0.97, ec, 0.9),
          q = this.vert(bx + ln + w * 1.5, y + H_ * 0.98, bz + 0.2, 0, 0.2, 0.97, ec, 1),
          t = this.vert(bx + ln * 1.2, y + H_ * 1.22, bz + 0.2, 0, 0.2, 0.97, ec, 1.2);
        this.i.push(p, q, t);
      }
    }
    this.s = s0;
    return this;
  }
  /* land: a sheet of ground whose height comes from fn(x, z) */
  land(x0, x1, z0, z1, nx, nz, fn, col) {
    const s = this.s,
      base = this.p.length / 3,
      dx = (x1 - x0) / nx,
      dz = (z1 - z0) / nz;
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + i * dx,
          z = z0 + j * dz,
          h = fn(x, z),
          gx = (fn(x + dx * 0.5, z) - fn(x - dx * 0.5, z)) / dx,
          gz = (fn(x, z + dz * 0.5) - fn(x, z - dz * 0.5)) / dz,
          l = 1 / Math.hypot(gx, 1, gz);
        this.vert(x, h, z, -gx * l, l, -gz * l, col ? rgb01(col(x, h, z, l)) : s.c, 1);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = base + j * (nx + 1) + i;
        this.i.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
      }
    return this;
  }
  /* hanging cloth: top edge from (x0,y0) to (x1,y1), length len; o.cut 'v' | 'rag' | 'flat' */
  cloth(x0, y0, x1, y1, z, len, o = {}) {
    const n = o.n || 6,
      m = o.m || 5,
      c = this._tone(),
      s0 = this.s,
      rows = [];
    for (let j = 0; j <= m; j++) {
      const row = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m,
          fold = Math.sin(u * Math.PI * (o.folds || 3) + (o.ph || 0)),
          cut = o.cut === 'v' ? 1 - Math.abs(u - 0.5) * 0.9 : o.cut === 'rag' ? 0.72 + 0.4 * hsh(i * 3 + Math.round(x0), 7) : 1;
        this.s = Object.assign({}, s0, { w: (o.sway == null ? 0.8 : o.sway) * v });
        row.push(this.vert(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - len * v * cut - (o.sag || 0) * Math.sin(u * Math.PI) * (1 - v * 0.6), z + fold * (o.fold == null ? 2.2 : o.fold) * (0.3 + v), Math.cos(u * Math.PI * (o.folds || 3)) * 0.42, 0.1, 0.9, c, 0.8 + fold * 0.24));
      }
      rows.push(row);
    }
    this.s = s0;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) this.i.push(rows[j][i], rows[j + 1][i], rows[j][i + 1], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]);
    return this;
  }
  /* sagging rope or chain between two points */
  rope(x0, y0, x1, y1, z, sag, r = 0.7, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      p.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z]);
    }
    return this.tube(p, r, r, 4);
  }
  chain(x, y, z, len, k = 1) {
    for (let i = 0; i * 4.4 * k < len; i++) {
      const yy = y - i * 4.4 * k;
      if (i & 1) this.box(x, yy - 5 * k, z, 1 * k, 5.4 * k, 2.6 * k);
      else {
        this.box(x - 1.1 * k, yy - 5 * k, z, 0.9 * k, 5.2 * k, 0.9 * k);
        this.box(x + 1.1 * k, yy - 5 * k, z, 0.9 * k, 5.2 * k, 0.9 * k);
      }
    }
    return this;
  }
  /* battlements along x */
  merlons(x0, x1, y, z, w, h, d, gap = 0.7) {
    for (let x = x0 + w / 2; x + w / 2 <= x1 + 0.5; x += w * (1 + gap)) this.box(x, y, z, w, h * this.rnd(0.94, 1.04), d, { b: Math.min(1.2, w * 0.12) });
    return this;
  }
  get tris() {
    return this.i.length / 3;
  }
  buffer() {
    const g = new THREE.BufferGeometry(),
      nv = this.p.length / 3;
    const n8 = new Int8Array(this.n.length);
    for (let i = 0; i < n8.length; i++) n8[i] = clamp(this.n[i], -1, 1) * 127;
    const c8 = new Uint8Array(this.c.length);
    for (let i = 0; i < c8.length; i++) c8[i] = clamp(this.c[i], 0, 1) * 255;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(c8, 4, true));
    g.setAttribute('aux', new THREE.BufferAttribute(new Float32Array(this.a), 4));
    g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    return g;
  }
  mesh(mat) {
    const m = new THREE.Mesh(this.buffer(), mat || Render.solid);
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    return m;
  }
}
const disposeGroup = g => {
  g.traverse(o => o.geometry && o.geometry.dispose());
  g.clear();
};
