'use strict';
/* ===== materials: the surfaces the world is made of =====
   Fourteen tileable textures, worked out once at start-up (nothing to download). Each covers 128×128 world units at two
   texels a unit, so a texel is one pixel of the picture at the play plane.
     red, green  the surface's slope (so torches catch the edges of bricks)
     blue        how light or dark that spot is, 0.5 = unchanged
     alpha       how shut-in it is: mortar lines and cracks take less light */
const MAT = { flat: 0, brick: 1, ashlar: 2, cobble: 3, rock: 4, plank: 5, shingle: 6, soil: 7, bark: 8, damask: 9, plaster: 10, bone: 11, iron: 12, snow: 13, fire: 14, smoke: 15 };
const MAT_N = 14,
  MAT_S = 256;

const Mats = (() => {
  const S = MAT_S,
    M = S - 1;
  const rng = seed => mulberry(seed >>> 0);
  /* value noise that wraps every `per` cells */
  function lattice(per, seed) {
    const r = rng(seed),
      g = new Float32Array(per * per);
    for (let i = 0; i < g.length; i++) g[i] = r();
    return (x, y) => {
      const u = (x / S) * per,
        v = (y / S) * per,
        x0 = Math.floor(u),
        y0 = Math.floor(v),
        fx = u - x0,
        fy = v - y0,
        a = ((x0 % per) + per) % per,
        b = (a + 1) % per,
        c = ((y0 % per) + per) % per,
        d = (c + 1) % per,
        sx = fx * fx * (3 - 2 * fx),
        sy = fy * fy * (3 - 2 * fy);
      return (g[c * per + a] * (1 - sx) + g[c * per + b] * sx) * (1 - sy) + (g[d * per + a] * (1 - sx) + g[d * per + b] * sx) * sy;
    };
  }
  function fbm(per, oct, seed) {
    const L = [...Array(oct)].map((_, i) => lattice(per << i, seed + i * 77));
    let tot = 0;
    for (let i = 0; i < oct; i++) tot += 1 / (1 << i);
    return (x, y) => {
      let s = 0;
      for (let i = 0; i < oct; i++) s += L[i](x, y) / (1 << i);
      return s / tot;
    };
  }
  /* wrapped voronoi: distance to the nearest and second nearest point, and which one */
  function cells(n, seed, jit = 1) {
    const r = rng(seed),
      P = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push([(i + 0.5 + (r() - 0.5) * jit) / n, (j + 0.5 + (r() - 0.5) * jit) / n, r()]);
    return (x, y) => {
      const u = x / S,
        v = y / S,
        ci = Math.floor(u * n),
        cj = Math.floor(v * n);
      let a = 9,
        b = 9,
        id = 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const ii = (ci + di + n) % n,
            jj = (cj + dj + n) % n,
            p = P[jj * n + ii];
          let dx = p[0] - u,
            dy = p[1] - v;
          dx -= Math.round(dx);
          dy -= Math.round(dy);
          const d = Math.hypot(dx, dy) * n;
          if (d < a) {
            b = a;
            a = d;
            id = p[2];
          } else if (d < b) b = d;
        }
      return [a, b, id];
    };
  }
  const sm = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  /* courses of cut stone: rows of height `rh`, stones of about `bw`, worn at the edges */
  function courses(rh, bw, vary, seed, gap, round) {
    const rows = S / rh,
      r = rng(seed),
      R_ = [],
      n1 = fbm(16, 3, seed + 5),
      n2 = fbm(5, 3, seed + 9);
    for (let j = 0; j < rows; j++) {
      const cuts = [];
      let x = (j & 1) * bw * 0.5 + (r() - 0.5) * bw * vary;
      const x0 = x;
      while (x < x0 + S - bw * 0.6) {
        const w = Math.max(bw * 0.5, bw * (1 + (r() - 0.5) * 2 * vary));
        cuts.push([x, r(), r()]);
        x += w;
      }
      R_.push(cuts);
    }
    return (x, y) => {
      const wob = (n2(x, y) - 0.5) * 3,
        yy = (((y + wob) % S) + S) % S,
        j = Math.min(rows - 1, Math.floor(yy / rh)),
        fy = yy - j * rh,
        c = R_[j];
      let k = c.length - 1;
      const xx = x + (n2(y, x) - 0.5) * 3;
      const rel = v => (((xx - v) % S) + S) % S;
      let best = 1e9;
      for (let i = 0; i < c.length; i++) {
        const d = rel(c[i][0]);
        if (d < best) {
          best = d;
          k = i;
        }
      }
      let nxt = 1e9;
      for (let i = 0; i < c.length; i++) {
        const d = (((c[i][0] - xx) % S) + S) % S;
        if (d < nxt) nxt = d;
      }
      const e = Math.min(best, nxt, fy, rh - fy),
        chip = n1(x, y);
      const edge = sm(gap - 0.6 + (chip > 0.68 ? 1.6 : 0), gap + round, e);
      return { h: edge * (0.72 + 0.28 * chip) + c[k][1] * 0.12, m: 0.72 + c[k][2] * 0.42 + (chip - 0.5) * 0.35, a: 0.35 + 0.65 * edge, e };
    };
  }
  const defs = [];
  {
    const n = fbm(10, 4, 11);
    defs[MAT.flat] = (x, y) => {
      const v = n(x, y);
      return { h: v * 0.5, m: 0.84 + v * 0.32, a: 1 };
    };
  }
  {
    const c = courses(16, 34, 0.22, 21, 1.2, 3.2);
    defs[MAT.brick] = c;
  }
  {
    const c = courses(32, 62, 0.34, 33, 1.1, 5),
      cr = cells(5, 41),
      n = fbm(7, 4, 44);
    defs[MAT.ashlar] = (x, y) => {
      const o = c(x, y),
        v = cr(x + n(x, y) * 26, y + n(y, x) * 26),
        k = sm(0.05, 0, v[1] - v[0]) * (n(x, y) > 0.55 ? 1 : 0);
      o.h -= k * 0.5;
      o.m -= k * 0.35;
      o.a *= 1 - k * 0.5;
      return o;
    };
  }
  {
    const c = cells(9, 51, 0.7),
      n = fbm(20, 3, 52);
    defs[MAT.cobble] = (x, y) => {
      const v = c(x, y),
        e = v[1] - v[0],
        k = sm(0.03, 0.3, e);
      return { h: k * (0.6 + 0.4 * (1 - v[0])) + n(x, y) * 0.12, m: 0.7 + v[2] * 0.45 + (n(x, y) - 0.5) * 0.25, a: 0.3 + 0.7 * k };
    };
  }
  {
    const n = fbm(4, 5, 61),
      w = fbm(3, 3, 62),
      c = cells(6, 63, 0.95);
    defs[MAT.rock] = (x, y) => {
      const q = w(x, y),
        s = Math.abs((((y * 0.055 + q * 5.4) % 1) + 1) % 1 - 0.5) * 2,
        v = c(x + q * 40, y * 1 + n(x, y) * 30),
        cr = sm(0.0, 0.14, v[1] - v[0]),
        f = n(x, y);
      return { h: (0.35 + 0.65 * v[2]) * 0.55 * cr + s * 0.22 + f * 0.45, m: 0.62 + v[2] * 0.36 + f * 0.4 - (1 - cr) * 0.25, a: 0.35 + 0.65 * cr };
    };
  }
  {
    const n = fbm(6, 4, 71),
      r = rng(72),
      off = [...Array(16)].map(() => [r(), r(), r()]);
    defs[MAT.plank] = (x, y) => {
      const j = Math.floor(y / 16) & 15,
        fy = y % 16,
        o = off[j],
        cut = (o[0] * S) | 0,
        dx = Math.min((((x - cut) % S) + S) % S, (((cut - x) % S) + S) % S),
        g = n(x * 0.35 + o[1] * 200, y * 3.2),
        g2 = n(x * 0.2 + 90, y * 6),
        e = Math.min(fy, 16 - fy, dx),
        k = sm(0, 1.8, e),
        nail = dx > 3 && dx < 6 && (fy > 3 && fy < 6 || fy > 10 && fy < 13) ? 1 : 0;
      return { h: k * 0.7 + g * 0.35, m: 0.68 + o[2] * 0.3 + (g2 - 0.5) * 0.7 - nail * 0.4, a: 0.3 + 0.7 * k };
    };
  }
  {
    const n = fbm(12, 3, 81),
      r = rng(82),
      id = [...Array(512)].map(() => r());
    defs[MAT.shingle] = (x, y) => {
      const j = Math.floor(y / 16),
        fy = (y % 16) / 16,
        xx = (x + (j & 1) * 8) % S,
        i = Math.floor(xx / 16),
        fx = (xx % 16) / 16,
        v = id[(j * 16 + i) % 512],
        lip = 0.78 + v * 0.16,
        k = sm(0, 0.12, Math.min(fx, 1 - fx)) * sm(1, lip, fy);
      return { h: fy * 0.9 * k, m: 0.62 + v * 0.42 + fy * 0.22 + (n(x, y) - 0.5) * 0.3, a: 0.3 + 0.7 * k };
    };
  }
  {
    const n = fbm(6, 5, 91),
      c = cells(15, 92, 1),
      rt = fbm(5, 3, 93);
    defs[MAT.soil] = (x, y) => {
      const f = n(x, y),
        v = c(x, y),
        st = v[2] > 0.72 ? sm(0.42, 0.18, v[0]) : 0,
        root = sm(0.035, 0, Math.abs(rt(x, y * 0.5) - 0.5)) * 0.6;
      return { h: f * 0.6 + st * 0.6 + root * 0.35, m: 0.6 + f * 0.62 + st * 0.35 - root * 0.16, a: 0.55 + 0.45 * f + st * 0.2 };
    };
  }
  {
    const n = fbm(5, 4, 101),
      f = fbm(24, 2, 102);
    defs[MAT.bark] = (x, y) => {
      const q = n(x, y * 0.4) * 5 + x * 0.085,
        s = Math.abs(((q % 1) + 1) % 1 - 0.5) * 2,
        k = sm(0.08, 0.5, s);
      return { h: k * 0.8 + f(x, y) * 0.2, m: 0.6 + k * 0.38 + (f(x, y) - 0.5) * 0.3, a: 0.3 + 0.7 * k };
    };
  }
  {
    const n = fbm(14, 3, 111);
    defs[MAT.damask] = (x, y) => {
      const p = 64,
        i = Math.floor(x / p),
        yy = (y + (i & 1) * 32) % 64,
        dx = Math.abs((x % p) - 32) / 32,
        dy = (yy - 32) / 32,
        r1 = Math.hypot(dx * 1.7, dy),
        a = Math.atan2(dy, dx),
        petal = 0.46 + 0.2 * Math.cos(a * 4) + 0.1 * Math.cos(a * 10),
        k = (r1 < petal && r1 > petal - 0.16) || r1 < 0.12 || (Math.abs(dy) > 0.62 && dx < 0.5 - Math.abs(Math.abs(dy) - 0.8) * 2) ? 1 : 0;
      return { h: k * 0.25 + n(x, y) * 0.2, m: 0.86 + k * 0.42 + (n(x, y) - 0.5) * 0.3, a: 1 };
    };
  }
  {
    const n = fbm(5, 5, 121),
      c = cells(4, 122),
      n2 = fbm(20, 2, 123);
    defs[MAT.plaster] = (x, y) => {
      const f = n(x, y),
        v = c(x + f * 50, y + n(y, x) * 50),
        k = sm(0.045, 0, v[1] - v[0]) * (f > 0.5 ? 1 : 0),
        off = f > 0.66 ? 1 : 0;
      return { h: 0.6 + f * 0.25 - k * 0.5 - off * 0.35, m: 0.86 + (f - 0.5) * 0.5 + (n2(x, y) - 0.5) * 0.16 - k * 0.4 - off * 0.26, a: 1 - k * 0.5 - off * 0.2 };
    };
  }
  {
    const c = cells(8, 131, 0.55),
      n = fbm(20, 3, 132);
    defs[MAT.bone] = (x, y) => {
      const v = c(x, y),
        n8 = S / 8,
        k = sm(0.6, 0.12, v[0]);
      const lx = ((x % n8) - n8 / 2) / n8,
        ly = ((y % n8) - n8 / 2) / n8,
        skull = v[2] > 0.42,
        eye = skull && v[0] < 0.42 && Math.hypot(Math.abs(lx) - 0.14, ly * 1.1 - 0.02) < 0.085 ? 1 : 0,
        shaft = !skull && Math.abs(Math.sin((x + y * (v[2] > 0.2 ? 1 : -1)) * 0.2)) > 0.86 ? 1 : 0;
      return { h: k * 0.9 + n(x, y) * 0.12 - eye * 0.7, m: 0.42 + k * 0.62 + v[2] * 0.1 - eye * 0.7 - shaft * 0.22, a: 0.25 + 0.75 * k - eye * 0.3 };
    };
  }
  {
    const n = fbm(9, 4, 141);
    defs[MAT.iron] = (x, y) => {
      const px = x % 64,
        py = y % 64,
        e = Math.min(px, 64 - px, py, 64 - py),
        k = sm(0, 2.4, e),
        rv = Math.hypot(Math.min(px, 64 - px) - 7, Math.min(py, 64 - py) - 7),
        r = sm(3.4, 1.6, rv),
        f = n(x, y);
      return { h: k * 0.4 + r * 0.55 + f * 0.12, m: 0.72 + f * 0.5 + r * 0.22 - (f > 0.62 ? 0.12 : 0), a: 0.4 + 0.6 * k };
    };
  }
  {
    const n = fbm(4, 4, 151),
      s = fbm(40, 1, 152);
    defs[MAT.snow] = (x, y) => {
      const r = Math.sin((y * 0.13 + n(x, y) * 7) * Math.PI) * 0.5 + 0.5;
      return { h: r * 0.35 + n(x, y) * 0.5, m: 0.9 + (r - 0.5) * 0.12 + (n(x, y) - 0.5) * 0.24 + (s(x, y) > 0.93 ? 0.2 : 0), a: 1 };
    };
  }
  /* how steep each one reads */
  const STEEP = [1.2, 3.2, 3.4, 3.2, 3.4, 2.2, 2.6, 2.4, 3, 0.9, 1.5, 3.4, 2.4, 1.2];
  let tex = null;
  function build() {
    const data = new Uint8Array(S * S * 4 * MAT_N),
      hgt = new Float32Array(S * S);
    for (let l = 0; l < MAT_N; l++) {
      const f = defs[l],
        base = l * S * S * 4,
        k = STEEP[l];
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const o = f(x, y),
            i = y * S + x;
          hgt[i] = o.h;
          data[base + i * 4 + 2] = clamp(o.m, 0, 2) * 127.5;
          data[base + i * 4 + 3] = clamp(o.a, 0, 1) * 255;
        }
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const i = y * S + x,
            dx = (hgt[y * S + ((x + 1) & M)] - hgt[y * S + ((x - 1) & M)]) * k,
            dy = (hgt[((y + 1) & M) * S + x] - hgt[((y - 1) & M) * S + x]) * k,
            n = 1 / Math.hypot(dx, dy, 1);
          data[base + i * 4] = (-dx * n * 0.5 + 0.5) * 255;
          data[base + i * 4 + 1] = (-dy * n * 0.5 + 0.5) * 255;
        }
    }
    tex = new THREE.DataArrayTexture(data, S, S, MAT_N);
    tex.format = THREE.RGBAFormat;
    tex.type = THREE.UnsignedByteType;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  }
  /* one small tile of cloud noise for sky, mist and water */
  let noise = null;
  function buildNoise() {
    const a = fbm(4, 6, 201),
      b = fbm(8, 5, 202),
      c = fbm(16, 4, 203),
      d = new Uint8Array(S * S * 4);
    const r = rng(9);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4;
        d[i] = a(x, y) * 255;
        d[i + 1] = b(x, y) * 255;
        d[i + 2] = c(x, y) * 255;
        d[i + 3] = r() * 255;
      }
    noise = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
    noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
    noise.magFilter = noise.minFilter = THREE.LinearFilter;
    noise.needsUpdate = true;
    return noise;
  }
  return { get tex() { return tex || build(); }, get noise() { return noise || buildNoise(); } };
})();
