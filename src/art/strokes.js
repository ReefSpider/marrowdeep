'use strict';
/* ===== strokes =====
   Whatever moves too fast to have a body: the mark a blade leaves, the flash of a cut, sparks, blood, smoke, numbers.
   They are laid on the way the story's ink is, hair by hair on the half-unit grid: white where the edge went, dry at the tail.
   ectx gives light and glows, ctx is lit like the characters. Nothing in here touches the fight or its dice. */
const Brush = (() => {
  const Q = 0.5,
    sn = v => Math.round(v / Q) * Q;
  /* the same number for the same mark every frame */
  const H = (s, i) => {
    const n = Math.sin(s * 127.1 + i * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  let serial = 1;
  const seed = () => (serial = (serial % 997) + 1);

  /* four inks: core, light, middle, dark. The glow layer adds light to what is there, so only the core is near white */
  const INKS = { bare: ['#fff2da', '#b89d74', '#7a4833', '#3f1613'], blood: ['#ffb08c', '#d83420', '#8a1418', '#3a080c'] };
  function inks(k) {
    if (INKS[k]) return INKS[k];
    const E = ART_ECOL[k];
    if (!E) return INKS.bare;
    return (INKS[k] = [mixc(E[1], '#ffffff', 0.45), mixc(E[1], E[0], 0.35), mixc(E[0], '#000000', 0.15), mixc(E[0], '#000000', 0.55)]);
  }

  const lately = [];
  /* a line of square pixels, w units thick */
  function seg(g, col, x0, y0, x1, y1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / Math.max(Q, w * 0.5))),
      o = w / 2;
    g.fillStyle = col;
    for (let i = 0; i <= n; i++) g.fillRect(sn(x0 + ((x1 - x0) * i) / n - o), sn(y0 + ((y1 - y0) * i) / n - o), w, w);
  }

  /* ---------- the mark of a swing ----------
     Samples of where the blade was, in the world, so the mark stays put while you lunge on:
     { t, x, y (the hands), a (which way it points), f (facing), R (to the tip), len (of the edge), k (element), sd, id,
       tilt (a spin: how far the circle opens toward you) } */
  const LIFE = 0.17;
  function blade(list) {
    while (list.length && time - list[0].t > LIFE + 0.05) list.shift();
    if (list.length < 2) return;
    let pts = [];
    const flush = s => {
      if (pts.length > 1) mark(pts, { E: inks(s.k), sd: s.sd, len: s.len, spin: s.tilt });
      pts = [];
    };
    for (let i = 1; i < list.length; i++) {
      const p = list[i - 1],
        q = list[i];
      if (p.id !== q.id) {
        flush(p);
        continue;
      }
      const n = Math.max(1, Math.ceil((Math.abs(q.a - p.a) * q.R) / 3.2));
      for (let j = pts.length ? 1 : 0; j <= n; j++) {
        const u = j / n,
          a = lerp(p.a, q.a, u),
          x = lerp(p.x, q.x, u) - camR.x,
          y = lerp(p.y, q.y, u) - camR.y,
          c = Math.cos(a) * q.f,
          s = Math.sin(a) * (q.tilt || 1);
        /* the far side of a spin passes behind him */
        const back = q.tilt && s < 0 && Math.abs(c * q.R) < 7;
        pts.push([x + c * q.R, y + s * q.R, x + c * (q.R - q.len), y + s * (q.R - q.len), back ? 9 : time - lerp(p.t, q.t, u)]);
      }
    }
    flush(list[list.length - 1]);
  }
  /* the same for a foe, which is only known by where its weapon was: { t, hx, hy (the fist), x, y (the tip) }.
     A foe's blow can be over in one frame, so the blade is swung round the fist between samples, not slid.
     It shows when the tip is quick; a heave leaves nothing */
  function ribbon(list, E, o) {
    while (list.length && time - list[0].t > LIFE + 0.05) list.shift();
    let pts = [];
    const { v0 = 250, sd = 5, claw = false } = o || {},
      flush = () => {
        if (pts.length > 1) mark(pts, { E, sd, len: Math.hypot(pts[0][0] - pts[0][2], pts[0][1] - pts[0][3]), claw });
        pts = [];
      };
    for (let i = 1; i < list.length; i++) {
      const p = list[i - 1],
        q = list[i],
        d = Math.hypot(q.x - p.x, q.y - p.y),
        dt = q.t - p.t;
      if (!(dt > 0) || d / dt < v0 || Math.hypot(q.hx - p.hx, q.hy - p.hy) > 60) {
        flush();
        continue;
      }
      const a0 = Math.atan2(p.y - p.hy, p.x - p.hx),
        r0 = Math.hypot(p.y - p.hy, p.x - p.hx),
        r1 = Math.hypot(q.y - q.hy, q.x - q.hx);
      let da = Math.atan2(q.y - q.hy, q.x - q.hx) - a0;
      da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2;
      const n = Math.max(1, Math.ceil(Math.max(d, Math.abs(da) * Math.max(r0, r1)) / 3.2));
      for (let j = pts.length ? 1 : 0; j <= n; j++) {
        const u = j / n,
          a = a0 + da * u,
          r = lerp(r0, r1, u),
          hx = lerp(p.hx, q.hx, u) - camR.x,
          hy = lerp(p.hy, q.hy, u) - camR.y,
          c = Math.cos(a),
          s = Math.sin(a),
          b = claw ? r - 5 : r * 0.45;
        pts.push([hx + c * r, hy + s * r, hx + c * b, hy + s * b, time - lerp(p.t, q.t, u)]);
      }
    }
    flush();
  }
  /* hairs from the tip (0) in toward the hands (1). pts: [tip x, y, inner x, y, age] */
  function mark(pts, o) {
    const { E, sd } = o,
      n = o.claw ? 3 : Math.max(4, Math.round(o.len / 1.15)),
      calm = RM ? 0.6 : 1;
    for (let i = n - 1; i >= 0; i--) {
      const q = i / (n - 1),
        hair = H(sd, i),
        life = LIFE * calm * (o.claw ? 0.9 : (1 - 0.68 * q) * (0.55 + 0.62 * hair));
      /* the brush is never quite full: a hair is missing here and there */
      if (!o.claw && q > 0.2 && hair < 0.2) continue;
      for (let j = 1; j < pts.length; j++) {
        const A = pts[j - 1],
          B = pts[j],
          k = A[4] / life;
        if (k > 1) continue;
        /* it dries out in patches, not all at once */
        if (k > 0.42 && H(sd + i * 3, j >> 1) < (k - 0.42) * 1.25) continue;
        const v = (o.claw ? 0.1 : q * 1.15) + k * 0.6 + hair * 0.16,
          c = v < 0.24 ? 0 : v < 0.62 ? 1 : v < 1.05 ? 2 : 3;
        seg(ectx, E[c], lerp(A[0], A[2], q), lerp(A[1], A[3], q), lerp(B[0], B[2], q), lerp(B[1], B[3], q), i && c < 2 && !o.claw ? 1.5 : 1);
      }
    }
  }

  /* ---------- the mark of a thrust: hairs along the line, the longest in the middle ---------- */
  function lunge(x, y, a, L, k, o) {
    const sd = seed(),
      E = inks(k),
      cx = Math.cos(a),
      cy = Math.sin(a),
      wide = (o && o.wide) || 5;
    fx.push({
      t: 0,
      dur: (o && o.dur) || 0.22,
      draw(f) {
        const q = f.t / f.dur,
          head = 1 - Math.pow(1 - Math.min(1, q * 2.4), 3),
          tail = Math.pow(clamp((q - 0.16) / 0.84, 0, 1), 0.8);
        for (let i = -wide; i <= wide; i++) {
          const s = Math.abs(i) / wide,
            h = H(sd, i + 20),
            l = L * (1 - s * s * 0.6) * (0.78 + 0.3 * h),
            b = L * 0.34 * s + l * tail * (0.7 + 0.5 * h),
            e = l * head;
          if (b >= e) continue;
          const v = s * 0.95 + q * 0.7 + (i ? 0.2 : 0),
            off = i * 1.05 * (1 - 0.25 * q);
          seg(
            ectx,
            E[v < 0.3 ? 0 : v < 0.72 ? 1 : v < 1.1 ? 2 : 3],
            x + cx * b - cy * off - camR.x,
            y + cy * b + cx * off - camR.y,
            x + cx * e - cy * off * 0.55 - camR.x,
            y + cy * e + cx * off * 0.55 - camR.y,
            i ? 1 : 1.5
          );
        }
      },
    });
  }

  /* ---------- where it bites: a sliver of white over a sliver of black, and splinters ---------- */
  function cut(x, y, a, o) {
    if (fx.length > 90) return;
    let { L = 22, w = 2.6, dur = 0.2, k, spikes = 5, slide = 7, back = 1, t = 0 } = o || {};
    /* light adds up: five cuts in one place at once would be a white hole, so the later ones are thinner and darker */
    while (lately.length && time - lately[0][2] > 0.13) lately.shift();
    const full = lately.reduce((n, q) => n + (Math.abs(q[0] - x) < 34 && Math.abs(q[1] - y) < 26 ? 1 : 0), 0);
    lately.push([x, y, time]);
    if (full > 5) return;
    const sd = seed(),
      E = full > 1 ? inks(k).map((c, i, l) => l[Math.min(3, i + (full > 3 ? 2 : 1))]) : inks(k),
      cx = Math.cos(a),
      cy = Math.sin(a);
    if (full > 1) {
      w *= 0.7;
      spikes = spikes >> 1;
    }
    const lens = (g, col, l, h, d) =>
      pxPoly(g, col, [
        [x + cx * (d - l) - camR.x, y + cy * (d - l) - camR.y],
        [x + cx * d - cy * h - camR.x, y + cy * d + cx * h - camR.y],
        [x + cx * (d + l * 1.15) - camR.x, y + cy * (d + l * 1.15) - camR.y],
        [x + cx * d + cy * h - camR.x, y + cy * d - cx * h - camR.y],
      ]);
    fx.push({
      t,
      dur,
      draw(f) {
        if (f.t < 0) return;
        const q = f.t / f.dur,
          e = 1 - (1 - q) * (1 - q),
          l = L * (0.6 + 0.4 * e),
          h = w * Math.pow(1 - q, 1.25),
          d = slide * e;
        if (back && q < 0.75) lens(ctx, '#0d0709', l + 2, h + 1.2, d);
        lens(ectx, E[q < 0.55 ? 0 : 1], l, h, d);
        if (q < 0.5) {
          const u = q / 0.5;
          for (let i = 0; i < spikes; i++) {
            const b = a + (H(sd, i) - 0.5) * 4.6,
              r0 = 3 + u * 9,
              r1 = r0 + (4 + H(sd, i + 9) * 9) * (1 - u);
            seg(ectx, E[u < 0.5 ? 0 : 1], x + Math.cos(b) * r0 - camR.x, y + Math.sin(b) * r0 - camR.y, x + Math.cos(b) * r1 - camR.x, y + Math.sin(b) * r1 - camR.y, 1);
          }
        }
      },
    });
  }

  /* a ring of brush hair, broken and drying; ry flattens it to the ground */
  function ring(g, E, cx, cy, rx, ry, q, sd, hairs = 3) {
    const n = Math.max(12, Math.round((rx + ry) * 0.75));
    for (let h = 0; h < hairs; h++) {
      const k = 1 - (h * 1.6) / Math.max(rx, 1);
      for (let i = 0; i < n; i++) {
        if (H(sd + h * 7, i >> 1) < q * 1.15 - 0.12) continue;
        const a = (i / n) * Math.PI * 2,
          b = ((i + 1) / n) * Math.PI * 2,
          v = h * 0.34 + q * 0.7;
        seg(g, E[v < 0.3 ? 0 : v < 0.65 ? 1 : v < 1 ? 2 : 3], cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, cx + Math.cos(b) * rx * k, cy + Math.sin(b) * ry * k, h ? 1 : 1.5);
      }
    }
  }
  /* four inks from one colour, for rings that are not an element's */
  const FROM = {};
  const from = col => FROM[col] || (FROM[col] = [mixc(col, '#ffffff', 0.3), col, mixc(col, '#000000', 0.4), mixc(col, '#000000', 0.7)]);
  /* a ring that stands: a ward, an aura. It keeps breaking up and closing */
  function halo(col, sx, sy, rx, ry, a = 0.6, hairs = 1, rate = 7) {
    ectx.globalAlpha = a;
    ring(ectx, from(col), sx, sy, rx, ry, 0.34, (Math.round(rx * 3 + ry) % 89) + Math.floor(time * rate), hairs);
    ectx.globalAlpha = 1;
  }
  /* and one that goes out: a bell, a shout, a command */
  function wave(x, y, rx, ry, col, dur, hairs = 3) {
    const sd = seed(),
      E = from(col);
    fx.push({
      t: 0,
      dur,
      draw(f) {
        const q = f.t / f.dur,
          e = 1 - Math.pow(1 - q, 2);
        ring(ectx, E, x - camR.x, y - camR.y, 6 + rx * e, 6 + ry * e, q, sd, hairs);
      },
    });
  }
  /* a cloud of something that hangs in the air. k: how thick */
  function cloud(col, x, y, r, t, k) {
    for (let i = 0; i < 12; i++) {
      const a = i * 0.63 * 1.7 + t * (i % 2 ? 0.4 : -0.3),
        d = r * (0.2 + 0.6 * H(3, i));
      puff(ctx, col, x + Math.cos(a) * d - camR.x, y + Math.sin(a * 1.3) * d * 0.5 - camR.y, r * (0.24 + 0.16 * H(5, i)), 0.2 + 0.55 * k);
    }
  }

  /* blood thrown out in tongues, each with a drop running ahead of it */
  function splash(sx, sy, R, q, sd, flat) {
    const e = 1 - Math.pow(1 - q, 2.4),
      n = 14;
    for (let i = 0; i < n; i++) {
      const a = ((i + H(sd, i) * 0.9) / n) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a) * flat,
        far = R * (0.5 + 0.6 * H(sd, i + 20)),
        r1 = far * e,
        r0 = far * Math.max(0, e * 1.5 - 0.55),
        fall = 18 * q * q,
        w = (2.2 + 1.8 * H(sd, i + 60)) * (1 - q);
      if (r1 - r0 < 1.5) continue;
      const P0 = [sx + c * r0, sy + s * r0 + fall * 0.4],
        P1 = [sx + c * r1, sy + s * r1 + fall],
        M = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
      pxPoly(ctx, '#2a0408', [P0, [M[0] - s * (w + 1), M[1] + c * (w + 1)], P1, [M[0] + s * (w + 1), M[1] - c * (w + 1)]]);
      pxPoly(ctx, i % 3 ? '#9c1417' : '#c4231f', [P0, [M[0] - s * w, M[1] + c * w], P1, [M[0] + s * w, M[1] - c * w]]);
      if (q < 0.5) seg(ectx, INKS.blood[q < 0.2 ? 0 : 1], M[0], M[1], P1[0], P1[1], 0.5);
      ctx.fillStyle = '#b01a1a';
      ctx.fillRect(sn(P1[0] + c * 4 * e), sn(P1[1] + s * 4 * e), 1.5, 1.5);
    }
  }
  /* something lets go: spikes out of the middle, a ring after them */
  function burst(x, y, R, k, o) {
    const sd = seed(),
      E = inks(k),
      n = (o && o.n) || 11,
      flat = (o && o.flat) || 1;
    fx.push({
      t: 0,
      dur: (o && o.dur) || 0.34,
      draw(f) {
        const q = f.t / f.dur,
          e = 1 - Math.pow(1 - q, 3),
          sx = x - camR.x,
          sy = y - camR.y;
        if (k === 'blood') {
          splash(sx, sy, R, q, sd, flat);
          if (q < 0.4) addLight(x, y, R * 1.5, 1 - q / 0.4, 1, 0.16, 0.1);
          return;
        }
        ring(ectx, E, sx, sy, R * e, R * e * flat, q, sd, 3);
        for (let i = 0; i < n; i++) {
          const a = ((i + H(sd, i) * 0.8) / n) * Math.PI * 2,
            r1 = R * (0.35 + 0.75 * e) * (0.6 + 0.6 * H(sd, i + 40)),
            r0 = r1 * Math.min(0.97, 0.25 + e);
          if (q > 0.7) continue;
          const c = Math.cos(a),
            s = Math.sin(a) * flat,
            h = 1.9 * (1 - q);
          pxPoly(ectx, E[q < 0.25 ? 0 : q < 0.5 ? 1 : 2], [
            [sx + c * r0 - s * h, sy + s * r0 + c * h],
            [sx + c * r1, sy + s * r1],
            [sx + c * r0 + s * h, sy + s * r0 - c * h],
          ]);
        }
        if (q < 0.4) addLight(x, y, R * 1.7, 1 - q / 0.4, ...hex(E[1]).map(v => v / 255));
      },
    });
  }

  /* ---------- the ground gives way: slabs thrown up in a row, running outward ---------- */
  const SLAB = ['#171114', '#2c2226', '#4a3b3d', '#8a7468'];
  function quake(x, y, len, dirs, k) {
    const sd = seed(),
      E = k ? inks(k) : null;
    fx.push({
      t: 0,
      dur: 0.62,
      draw(f) {
        for (const d of dirs) {
          const n = Math.max(2, Math.round(len / 7.5));
          for (let i = n - 1; i >= 0; i--) {
            const u = (i + 0.4) / n,
              t = (f.t - u * 0.1) / 0.5;
            if (t <= 0 || t >= 1) continue;
            const gx = x + d * (2 + u * len * 1.05),
              tx = Math.floor(gx / T);
            if (tileAt(tx, Math.floor((y + 2) / T)) === 0) continue;
            const up = t < 0.18 ? 1 - Math.pow(1 - t / 0.18, 2) : 1 - Math.pow((t - 0.18) / 0.82, 2.2),
              h = (7 + 9 * H(sd, i)) * (1 - u * 0.4) * up,
              w = 3.2 + 2.6 * H(sd, i + 30),
              lean = d * (2 + 5 * H(sd, i + 60)) * (0.5 + 0.5 * up),
              top = w * (0.45 + 0.3 * H(sd, i + 90)),
              sx = gx - camR.x,
              sy = y - camR.y,
              A = [sx - w, sy + 0.5],
              B = [sx + lean - top, sy - h * 0.86],
              C = [sx + lean + top * 0.8, sy - h],
              F = [sx + w, sy + 0.5];
            /* a slab of the floor on edge: ink, its dark side, its lit side, the bright lip */
            pxPoly(ctx, SLAB[0], [[A[0] - 1, A[1]], [B[0] - 1, B[1] - 1], [C[0] + 1, C[1] - 1], [F[0] + 1, F[1]]]);
            pxPoly(ctx, SLAB[1], [A, B, C, F]);
            pxPoly(ctx, SLAB[2], [A, B, [lerp(B[0], C[0], 0.45), lerp(B[1], C[1], 0.45)], [sx - w * 0.15, sy + 0.5]]);
            seg(ctx, SLAB[3], B[0], B[1], C[0], C[1], 0.5);
            if (E && t < 0.5) seg(ectx, E[1], sx + w * 0.2, sy, sx + lean * 0.6, sy - h * 0.6, 1);
          }
        }
        if (f.t < 0.12) addLight(x, y - 6, 60, 0.9 * (1 - f.t / 0.12), 1, 0.8, 0.55);
      },
    });
  }

  /* ---------- a pillar of light, hairs falling ---------- */
  function beam(sx, bottom, w, k, q, sd) {
    const E = inks(k),
      p = Math.pow(1 - q, 1.4),
      half = w * p;
    ectx.globalAlpha = 0.13 * p;
    ectx.fillStyle = E[1];
    ectx.fillRect(sn(sx - half * 1.5), -20, sn(half * 3), bottom + 20);
    ectx.globalAlpha = 1;
    for (let i = -7; i <= 7; i++) {
      if (H(sd, i + 70) < 0.22 + q * 0.3) continue;
      const s = Math.abs(i) / 7,
        h = H(sd, i + 10),
        x = sx + (i / 7) * half * 1.25,
        top = -20 + (bottom + 20) * clamp(q * 1.5 - 0.35 + h * 0.3 + s * 0.2, 0, 1);
      if (top < bottom) seg(ectx, E[s + q < 0.16 ? 0 : s + q * 0.9 < 0.72 ? 1 : 2], x, top, x, bottom - s * 3 * h, s < 0.3 ? 1.5 : 1);
    }
    for (let i = 0; i < 9; i++) {
      const a = H(sd, i + 40) * 2 - 1,
        r = w * (1 + 2.4 * q) * a;
      seg(ectx, E[1], sx + r * 0.75, bottom - 0.5, sx + r, bottom - 0.5 - Math.abs(a) * 1.5 * q, 1);
    }
  }

  /* ---------- smoke and dust: soft lumps, dithering away ---------- */
  const PUFF = new Map();
  function puffPic(col, r, fade) {
    const key = col + r + '|' + fade;
    let c = PUFF.get(key);
    if (c) return c;
    if (PUFF.size > 900) PUFF.clear();
    const n = Math.ceil(r * 2 + 3) * 2;
    c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'),
      m = n / 2;
    const m4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const dx = (x + 0.5 - m) / 2,
          dy = (y + 0.5 - m) / 2,
          a = Math.atan2(dy, dx),
          e = r * (0.86 + 0.14 * Math.sin(a * 3 + r) + 0.08 * Math.sin(a * 5 + r * 2));
        const d = Math.hypot(dx, dy) / e;
        if (d > 1) continue;
        const keep = (1 - fade / 5) * 1.25 - d * 0.42;
        if ((m4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 > keep) continue;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
        const lit = -dx * 0.55 - dy * 0.85;
        if (lit > r * 0.32) {
          g.fillStyle = 'rgba(255,236,210,.2)';
          g.fillRect(x, y, 1, 1);
        } else if (lit < -r * 0.3) {
          g.fillStyle = 'rgba(10,5,8,.34)';
          g.fillRect(x, y, 1, 1);
        }
      }
    PUFF.set(key, c);
    return c;
  }
  function puff(g, col, x, y, r, k) {
    const c = puffPic(col, Math.max(1, Math.round(r * 2) / 2), clamp(Math.floor((1 - k) * 5), 0, 4)),
      n = c.width / 2;
    g.drawImage(c, sn(x - n / 2), sn(y - n / 2), n, n);
  }

  /* ---------- numbers: cut out of bone ---------- */
  const GL = {
    0: '.##.#..##..##..##..#.##.',
    1: '.#..##...#...#...#..###.',
    2: '###....#.##.#...#...####',
    3: '###....#.##....#...####.',
    4: '#..##..#####...#...#...#',
    5: '#####...###....#...####.',
    6: '.##.#...###.#..##..#.##.',
    7: '####...#..#...#..#...#..',
    8: '.##.#..#.##.#..##..#.##.',
    9: '.##.#..##..#.###...#.##.',
    '+': '.....#..###..#..........',
    '-': '........###.............',
    '!': '.#...#...#...#.......#..',
    k: '#...#..##.#.##..#.#.#..#',
    M: '#..##########..##..##..#',
  };
  const WID = { 1: 3, '+': 3, '-': 3, '!': 2 };
  const NUMS = new Map();
  function numPic(txt, col, s) {
    const key = txt + col + s;
    let c = NUMS.get(key);
    if (c) return c;
    if (NUMS.size > 400) NUMS.clear();
    let w = 0;
    for (const ch of txt) w += GL[ch] ? (WID[ch] || 4) + 1 : 2;
    const S = s * 2;
    c = { w: (w * S + 4) / 2, h: (6 * S + 4) / 2 };
    for (const lay of ['ink', 'lit']) {
      const cv = document.createElement('canvas');
      cv.width = w * S + 4;
      cv.height = 6 * S + 4;
      const g = cv.getContext('2d');
      let x = 2;
      for (const ch of txt) {
        const f = GL[ch];
        if (f)
          for (let i = 0; i < 24; i++) {
            if (f[i] !== '#') continue;
            const px = x + (i % 4) * S,
              py = 2 + ((i / 4) | 0) * S;
            if (lay === 'ink') {
              g.fillStyle = '#0c0608';
              g.fillRect(px - 2, py - 2, S + 4, S + 4);
            } else {
              const row = (i / 4) | 0;
              g.fillStyle = row < 2 ? mixc(col, '#ffffff', 0.35) : row < 4 ? col : mixc(col, '#000000', 0.22);
              g.fillRect(px, py, S, S);
            }
          }
        x += (f ? (WID[ch] || 4) + 1 : 2) * S;
      }
      c[lay] = cv;
    }
    NUMS.set(key, c);
    return c;
  }
  function number(p, sx, sy) {
    const age = 0.9 - p.life,
      pop = age < 0.04 ? 1.35 : age < 0.08 ? 1.15 : 1,
      c = numPic(p.txt, p.col, p.big ? 1.5 : 1),
      w = c.w * pop,
      h = c.h * pop,
      a = clamp(p.life / 0.25, 0, 1);
    ctx.globalAlpha = a;
    ctx.drawImage(c.ink, sn(sx - w / 2), sn(sy - h / 2), w, h);
    ctx.globalAlpha = 1;
    ectx.globalAlpha = a;
    ectx.drawImage(c.lit, sn(sx - w / 2), sn(sy - h / 2), w, h);
    ectx.globalAlpha = 1;
  }

  /* ---------- the small stuff ---------- */
  function mote(p, sx, sy) {
    const l0 = p.l0 || (p.l0 = Math.max(p.life, 0.05)),
      k = clamp(p.life / l0, 0, 1);
    if (p.type === 'dust') {
      puff(ctx, p.col, sx, sy, p.size * 1.15 + 0.6 + (1 - k) * (1.6 + p.size), k);
      return;
    }
    const v = Math.hypot(p.vx, p.vy);
    if (p.type === 'blood') {
      /* a drop with a thread behind it */
      const l = Math.min(7, v * 0.022),
        ux = v ? p.vx / v : 0,
        uy = v ? p.vy / v : 1,
        w = p.size > 1 ? 1.5 : 1;
      if (l > 1.5) {
        seg(ctx, '#3a070b', sx, sy, sx - ux * l, sy - uy * l, w * 0.66 < 0.75 ? 0.5 : 1);
        seg(ctx, p.col, sx, sy, sx - ux * l * 0.55, sy - uy * l * 0.55, w);
      }
      ctx.fillStyle = p.col;
      ctx.fillRect(sn(sx - w / 2), sn(sy - w / 2), w + 0.5, w + 0.5);
      ctx.fillStyle = 'rgba(255,150,120,.75)';
      ctx.fillRect(sn(sx - w / 2), sn(sy - w / 2), 0.5, 0.5);
      return;
    }
    if (p.em) {
      /* a spark: white, then its own colour, then out */
      const l = Math.min(9, v * 0.03) * (0.4 + 0.6 * k),
        w = p.size > 1 ? 1.5 : k > 0.35 ? 1 : 0.5;
      if (l > 1.5) {
        seg(ectx, p.col, sx, sy, sx - (p.vx / v) * l, sy - (p.vy / v) * l, w === 1.5 ? 1 : 0.5);
        ectx.fillStyle = k > 0.55 ? '#fff6dc' : p.col;
        ectx.fillRect(sn(sx - w / 2), sn(sy - w / 2), w, w);
      } else {
        ectx.fillStyle = p.col;
        ectx.globalAlpha = Math.min(1, k * 2.2);
        ectx.fillRect(sn(sx - w / 2), sn(sy - w / 2), w, w);
        ectx.globalAlpha = 1;
      }
      return;
    }
    /* splinters turn over as they fall */
    const s = p.size,
      f = Math.floor((p.life * 14 + sx) % 2);
    ctx.fillStyle = p.col;
    ctx.fillRect(sn(sx), sn(sy), f ? s * 1.5 : s, f ? s * 0.75 : s);
  }

  return { inks, seg, blade, ribbon, lunge, cut, burst, ring, halo, wave, cloud, quake, beam, puff, number, mote, H, seed };
})();
