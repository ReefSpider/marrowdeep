'use strict';
/* ===== drawing what flies, falls and flashes: particles, projectiles, effects, what the dead drop ===== */
function drawParts() {
  for (const p of parts) {
    const sx = p.x - camR.x,
      sy = p.y - camR.y;
    if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
    if (p.type === 'num') Brush.number(p, sx, sy);
    else Brush.mote(p, sx, sy);
  }
}
function drawFX() {
  for (const f of fx) if (f.draw) f.draw(f);
}

/* ---------- what a foe's weapon leaves in the air, whenever it moves fast enough ---------- */
const FOE_INK = ['#e8b48c', '#a3482e', '#5c1f1b', '#2a0d0e'];
function foeStroke(e, x, y) {
  const l = e._cut || (e._cut = []),
    last = l[l.length - 1];
  if (e._tip && e._fist && !e.dead && (!last || last.t !== time)) l.push({ t: time, x: x + e._tip[0], y: y + e._tip[1], hx: x + e._fist[0], hy: y + e._fist[1] });
  if (l.length > 1) Brush.ribbon(l, e.elems && e.elems.length ? Brush.inks(e.elems[0]) : FOE_INK, { v0: e.boss ? 300 : 260, claw: e._claw, sd: 5 + ((e.seed || 0) * 7) | 0 });
}

/* ---------- projectiles ---------- */
/* a trail of hairs behind something, against the way it goes */
function flightTrail(sx, sy, a, l, E, n, w, sd) {
  const cx = Math.cos(a),
    cy = Math.sin(a),
    t = Math.floor(time * 30);
  for (let i = 0; i < n; i++) {
    const s = n > 1 ? (i / (n - 1)) * 2 - 1 : 0,
      h = Brush.H(sd + i, t),
      len = l * (1 - Math.abs(s) * 0.5) * (0.6 + 0.5 * h),
      o = s * w;
    Brush.seg(ectx, E[Math.min(3, Math.round(Math.abs(s) * 1.6 + h))], sx - cy * o, sy + cx * o, sx - cx * len - cy * o * 0.4, sy - cy * len + cx * o * 0.4, i === (n - 1) / 2 ? 1 : 0.5);
  }
}
const PROJ = {
  arrow(p, sx, sy, a) {
    flightTrail(sx, sy, a, 22, Brush.inks('bone'), 1, 0, 3);
    Bits.put(ctx, Bits.turned('arrow', a), sx, sy);
  },
  bolt(p, sx, sy, a) {
    flightTrail(sx, sy, a, 30, Brush.inks(), 3, 1, 5);
    Bits.put(ctx, Bits.turned('bolt', a), sx, sy);
  },
  knife(p, sx, sy, a) {
    flightTrail(sx, sy, a, 13, Brush.inks('bone'), 3, 2, 7);
    Bits.put(ctx, Bits.turned('knife', a + time * 24 * Math.sign(p.vx || 1)), sx, sy);
  },
  tooth(p, sx, sy, a) {
    flightTrail(sx, sy, a, 9, Brush.inks('bone'), 1, 0, 9);
    Bits.put(ctx, Bits.turned('tooth', a), sx, sy);
  },
  shard(p, sx, sy, a) {
    flightTrail(sx, sy, a, 10, Brush.inks('bone'), 1, 0, 11);
    Bits.put(ctx, Bits.turned('shard', a), sx, sy);
  },
  /* a lance of your own blood */
  blood(p, sx, sy, a) {
    const E = Brush.inks('blood'),
      cx = Math.cos(a),
      cy = Math.sin(a),
      w = p.spike ? 3.4 : 2.4,
      l = p.spike ? 34 : 27;
    const lens = (g, col, h, b, f) =>
      pxPoly(g, col, [
        [sx - cx * b, sy - cy * b],
        [sx - cx * 4 - cy * h, sy - cy * 4 + cx * h],
        [sx + cx * f, sy + cy * f],
        [sx - cx * 4 + cy * h, sy - cy * 4 - cx * h],
      ]);
    flightTrail(sx - cx * 6, sy - cy * 6, a, l + 10, ['#ff8a6a', '#e02a20', '#a3141a', '#5a0a10'], 7, w + 1.6, 13);
    lens(ctx, '#1c0306', w + 1.2, l * 0.7, 10);
    lens(ectx, '#c01a1c', w, l * 0.62, 8.5);
    lens(ectx, '#ff6a4a', w * 0.45, l * 0.4, 7);
    Brush.seg(ectx, '#ffe2d0', sx - cx * 3, sy - cy * 3, sx + cx * 6, sy + cy * 6, 0.5);
    addLight(p.x, p.y, 46, 0.75, 1, 0.16, 0.1);
    if (R() < 0.7) part({ type: 'blood', x: p.x - cx * 8, y: p.y - cy * 8, vx: rnd(-26, 26) - cx * 30, vy: rnd(-40, 20), g: 420, life: 0.5, col: pick(BLOOD) });
  },
  /* a lantern witch's dead */
  wisp(p, sx, sy, a) {
    const E = ['#b8ffc4', '#4fbf72', '#1f6e40', '#0e3a22'],
      t = Math.floor(time * 18);
    for (let i = -4; i <= 4; i++) {
      const h = Brush.H(i + 17, t),
        up = 11 + 9 * h - Math.abs(i) * 1.8,
        b = a + Math.PI + i * 0.2,
        x0 = sx + Math.cos(b) * 4,
        y0 = sy + Math.sin(b) * 4 - 1;
      Brush.seg(ectx, E[Math.min(3, (Math.abs(i) >> 1) + (h > 0.5 ? 1 : 0))], x0, y0, sx + Math.cos(b) * up, sy + Math.sin(b) * up - up * 0.4, 1);
    }
    Bits.put(ctx, Bits.skull(p.vx < 0 ? -1 : 1, 0), sx, sy);
    for (const e of [0.2, 2.2]) Brush.seg(ectx, '#7dff9a', sx + e * (p.vx < 0 ? -1 : 1), sy - 0.5, sx + e * (p.vx < 0 ? -1 : 1), sy, 0.5);
    addLight(p.x, p.y, 42, 0.7, 0.45, 1, 0.55);
  },
  tear(p, sx, sy) {
    pxPoly(ctx, '#3a060a', [[sx, sy - 9], [sx + 3.2, sy + 1], [sx + 2, sy + 4], [sx - 2, sy + 4], [sx - 3.2, sy + 1]]);
    pxPoly(ectx, '#b0181a', [[sx, sy - 8], [sx + 2.4, sy + 1], [sx + 1.4, sy + 3.2], [sx - 1.4, sy + 3.2], [sx - 2.4, sy + 1]]);
    Brush.seg(ectx, '#ff9a80', sx - 1, sy - 0.5, sx - 1, sy + 1, 0.5);
    flightTrail(sx, sy - 6, Math.PI / 2, 14, ['#ff7a60', '#c4221c', '#7a1014', '#40080c'], 3, 1.2, 19);
  },
  /* one note of the choir: a square note, as monks write them, in a ring of its own sound */
  note(p, sx, sy) {
    const E = Brush.inks('shadow'),
      b = Math.sin(time * 20);
    Brush.ring(ectx, ['#b98ee6', '#7d52ac', '#4f3172', '#281738'], sx, sy, 6.5 + b, 6.5 + b, 0.24 + 0.1 * b, 21 + Math.floor(time * 12), 2);
    pxPoly(ctx, '#120a18', [[sx - 3.4, sy], [sx, sy - 3], [sx + 3.4, sy], [sx, sy + 3]]);
    pxPoly(ectx, '#d9bcf4', [[sx - 2.4, sy], [sx, sy - 2], [sx + 2.4, sy], [sx, sy + 2]]);
    Brush.seg(ectx, '#d9bcf4', sx + 2, sy, sx + 2, sy - 8, 0.5);
    addLight(p.x, p.y, 30, 0.4, 0.8, 0.6, 1);
  },
  orb(p, sx, sy, a) {
    const r = p.r * 1.12;
    for (let i = -2; i <= 2; i++) {
      const b = a + Math.PI + i * 0.32 + Math.sin(time * 9 + i) * 0.16;
      Brush.seg(ctx, i % 2 ? '#7a1a1c' : '#a83a34', sx + Math.cos(b) * r * 0.8, sy + Math.sin(b) * r * 0.8, sx + Math.cos(b) * r * (2.1 + 0.3 * Math.sin(time * 13 + i)), sy + Math.sin(b) * r * 2, 1);
    }
    Bits.put(ctx, Bits.eyeball(r, a), sx, sy);
    const q = 0.5 + 0.2 * Math.sin(time * 14);
    ectx.globalAlpha = q;
    Brush.ring(ectx, ['#ff7a5a', '#d8301e', '#7a1410', '#40080a'], sx, sy, r + 1.4, r + 1.4, 0.3, 23 + Math.floor(time * 10), 1);
    ectx.globalAlpha = 1;
    addLight(p.x, p.y, 44, 0.7, 1, 0.22, 0.12);
  },
  acid(p, sx, sy, a) {
    const cx = Math.cos(a),
      cy = Math.sin(a);
    for (const [d, r] of [[9, 1], [5.5, 1.6], [0, 3]]) {
      const x = sx - cx * d,
        y = sy - cy * d + Math.sin(time * 22 + d) * 0.6;
      pxPoly(ctx, '#1c2a0c', [[x - r - 1, y], [x - r * 0.7, y - r - 0.6], [x + r * 0.7, y - r - 0.6], [x + r + 1, y], [x + r * 0.6, y + r + 1], [x - r * 0.6, y + r + 1]]);
      pxPoly(ectx, '#7cae2c', [[x - r, y], [x - r * 0.6, y - r], [x + r * 0.6, y - r], [x + r, y], [x + r * 0.5, y + r], [x - r * 0.5, y + r]]);
      Brush.seg(ectx, '#e8ffa0', x - r * 0.4, y - r * 0.5, x, y - r * 0.5, 0.5);
    }
    addLight(p.x, p.y, 26, 0.4, 0.7, 1, 0.3);
  },
  /* the ground itself, coming at you */
  wave(p, sx, sy) {
    const d = Math.sign(p.vx) || 1,
      t = Math.floor(time * 24);
    for (let i = 5; i >= 0; i--) {
      const h = [17, 14, 10.5, 7.5, 5, 3][i] * (0.82 + 0.36 * Brush.H(i + 31, t)),
        x = sx - d * i * 4.2 + d * 2,
        w = 3.4 - i * 0.26,
        lean = d * (4.6 - i * 0.5);
      pxPoly(ctx, '#120a0c', [[x - w - 1, sy + 1], [x + lean, sy - h - 1.2], [x + w + 1, sy + 1]]);
      pxPoly(ctx, '#3a2526', [[x - w, sy + 1], [x + lean, sy - h], [x + w, sy + 1]]);
      const g = i ? (i < 3 ? '#e2401e' : '#8a1c14') : '#ffb468';
      Brush.seg(ectx, g, x + d * w * 0.8, sy, x + lean, sy - h, i < 2 ? 1 : 0.5);
      if (i < 2) Brush.seg(ectx, '#ffe6b0', x + d * w * 0.3 + lean * 0.4, sy - h * 0.5, x + lean, sy - h, 0.5);
    }
    addLight(p.x, p.y - 7, 48, 0.7, 1, 0.3, 0.14);
    if (R() < 0.6) part({ x: p.x - d * rnd(4, 18), y: p.y - 2, vx: rnd(-20, 20) - d * 20, vy: rnd(-90, -30), g: 320, life: rnd(0.2, 0.5), em: R() < 0.4, col: R() < 0.5 ? '#ff8a4a' : '#6a4a42' });
  },
  ice(p, sx, sy, a) {
    const E = Brush.inks('cold'),
      cx = Math.cos(a),
      cy = Math.sin(a);
    flightTrail(sx, sy, a, 14, E, 3, 1.4, 37);
    pxPoly(ectx, E[1], [[sx - cx * 6, sy - cy * 6], [sx - cy * 1.8, sy + cx * 1.8], [sx + cx * 5, sy + cy * 5], [sx + cy * 1.8, sy - cx * 1.8]]);
    Brush.seg(ectx, '#ffffff', sx - cx * 3, sy - cy * 3, sx + cx * 4, sy + cy * 4, 0.5);
  },
};
function drawProjs() {
  for (const p of projs) {
    const sx = p.x - camR.x,
      sy = p.y - camR.y;
    if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
    const f = PROJ[p.type];
    if (f) f(p, sx, sy, Math.atan2(p.vy, p.vx));
    else {
      ectx.fillStyle = '#fff';
      ectx.fillRect(sx - 1, sy - 1, 2, 2);
    }
  }
}

/* ---------- drops ---------- */
function drawDrops() {
  for (const d of drops) {
    const sx = d.x - camR.x,
      sy = Math.round(d.y - camR.y);
    if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
    if (d.kind === 'gold') {
      Bits.put(ctx, d.big ? Bits.purse() : Bits.gold(clamp(2 + Math.floor(Math.log2(1 + (d.n || 1))), 2, 9)), sx, sy);
      const g = (time * 0.7 + d.x * 0.13) % 1.6;
      if (g < 0.22) glint(sx + Math.sin(d.x) * 3, sy - 3 - (d.big ? 4 : 0), g / 0.22, '#fff3c0');
    } else if (d.kind === 'potion') {
      Bits.put(ctx, Bits.bottle(), sx, sy);
      ectx.globalAlpha = 0.4 + 0.15 * Math.sin(time * 4 + d.x);
      Brush.seg(ectx, '#ff5a3a', sx, sy - 3.5, sx + 1.5, sy - 3, 2);
      ectx.globalAlpha = 1;
      addLight(d.x, d.y - 4, 26, 0.45, 1, 0.24, 0.15);
    } else if (d.kind === 'orb') bloodOrb(d, sx, sy - 4);
    else lootOnGround(d, sx, sy);
  }
}
/* a four-pointed gleam that opens and shuts */
function glint(x, y, q, col) {
  const l = Math.sin(q * Math.PI) * 3.4;
  Brush.seg(ectx, col, x - l, y, x + l, y, 0.5);
  Brush.seg(ectx, col, x, y - l, x, y + l, 0.5);
}
function bloodOrb(d, sx, sy) {
  const r = 2.6 + 0.5 * Math.sin(time * 10 + d.x);
  if (d.vx || d.vy) flightTrail(sx, sy, Math.atan2(d.vy || 0, d.vx || 1), Math.min(20, Math.hypot(d.vx || 0, d.vy || 0) * 0.07), ['#ff9a7a', '#d8281e', '#7a1014', '#40080c'], 3, 1.6, 41);
  const hex6 = k => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [sx + Math.cos((i * Math.PI) / 4) * r * k, sy + Math.sin((i * Math.PI) / 4) * r * k]);
  pxPoly(ctx, '#2a0408', hex6(1.5));
  pxPoly(ectx, '#a3141a', hex6(1.05));
  pxPoly(ectx, '#ff5a3c', hex6(0.55));
  Brush.seg(ectx, '#ffe0d0', sx - 1, sy - 1.5, sx - 0.5, sy - 1.5, 0.5);
  addLight(d.x, d.y - 4, 26, 0.55, 1, 0.15, 0.1);
}
/* the better it is, the taller the light that stands over it */
function lootOnGround(d, sx, sy) {
  const r = d.item.rarity,
    col = RCOL[r],
    c = hex(col).map(v => v / 255),
    bob = Math.round(Math.sin(time * 3 + d.x) * 2) / 2;
  if (r > 0) {
    const h = 26 + r * 17,
      w = 1.5 + r * 0.9,
      t = Math.floor(time * 9);
    for (let i = -3; i <= 3; i++) {
      const s = Math.abs(i) / 3,
        q = Brush.H(i + 51, t + (i & 1) * 3),
        l = h * (1 - s * 0.62) * (0.8 + 0.25 * q);
      for (let j = 0; j < 4; j++) {
        ectx.globalAlpha = (0.42 - j * 0.1) * (1 - s * 0.55) * (r > 3 ? 1.2 : 1);
        Brush.seg(ectx, s ? col : mixc(col, '#ffffff', 0.5), sx + (i / 3) * w, sy - (l * j) / 4, sx + (i / 3) * w, sy - (l * (j + 1)) / 4, s ? 0.5 : 1);
      }
    }
    ectx.globalAlpha = 0.5;
    Brush.ring(ectx, [col, col, col, col], sx, sy, 7 + r, 2, 0.25, 53 + t, 1);
    ectx.globalAlpha = 1;
    if (r > 1 && R() < 0.03 * r) part({ x: d.x + rnd(-w, w) * 2, y: d.y - 2, vx: 0, vy: -rnd(16, 40), g: -10, life: rnd(0.5, 1), em: true, col });
    addLight(d.x, d.y - 8, 30 + r * 12, 0.5 + r * 0.16, ...c);
  }
  ctx.drawImage(getIcon(d.item), Math.round(sx * 2) / 2 - 8, sy - 17 + bob, 16, 16);
}
