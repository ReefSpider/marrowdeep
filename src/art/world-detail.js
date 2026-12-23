'use strict';
/* Environment detail is baked once. Coordinate hashes never advance gameplay RNG. */
function envHash(x, y, s = 0) {
  let n = Math.imul(x + 37, 374761393) ^ Math.imul(y + 71, 668265263) ^ Math.imul(s + 11, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function envWood(g, x, y, w, kind = 'fixed', phase = 0) {
  const lift = kind === 'lift',
    crumble = kind === 'crumb',
    base = lift ? '#493d33' : '#59412d',
    hi = lift ? '#887966' : '#92714a',
    dark = '#251e19';
  pxRect(g, base, x, y, w, 4);
  pxRect(g, hi, x, y, w, 1);
  pxRect(g, dark, x, y + 4, w, 2);
  for (let i = 2; i < w - 2; i += 8) {
    const h = envHash(i, w);
    pxLine(g, h > 0.5 ? '#715337' : '#382b20', x + i, y + 2, x + Math.min(w - 2, i + 4), y + 2);
    if (h > 0.6) pxRect(g, '#b09266', x + i, y + 1, 2, 1);
  }
  for (let i = 3; i < w - 2; i += 16) {
    pxRect(g, dark, x + i, y + 1, 2, 3);
    pxRect(g, '#a6a08a', x + i, y + 1, 1, 1);
  }
  if (lift) {
    for (const i of [1, w - 5]) {
      pxRect(g, '#292b2d', x + i, y, 4, 6);
      pxRect(g, '#7c7c70', x + i, y, 3, 1);
      pxRect(g, '#a6a08a', x + i + 1, y + 3, 1, 1);
    }
    pxLine(g, '#6c6151', x + 7, y + 4, x + w - 8, y + 4);
  }
  if (crumble) {
    for (let i = 6; i < w - 2; i += 11) {
      pxLine(g, dark, x + i, y + 1, x + i - 2, y + 3);
      pxRect(g, dark, x + i - 2, y + 3, 1, 2);
    }
    if (phase === 1) pxRect(g, '#b49365', x + Math.floor(w / 2), y, 2, 1);
  }
}

after('drawChest', 'art/world-detail', function (_, c, ch) {
  const gold = ch.elite ? '#dcc590' : '#ad9663';
  if (ch.tier === 0) {
    for (const x of [-5, 2]) {
      pxLine(c, '#986c43', x, -10, x + 1, -4);
      pxRect(c, '#312a25', x + 1, -8, 1, 2);
    }
    pxRect(c, '#30383c', -10, -5, 2, 3);
    pxRect(c, '#a1a391', -10, -5, 2, 1);
  } else if (ch.tier === 1) {
    for (const s of [-1, 1]) {
      pxLine(c, gold, s * 8, -12, s * 6, -10);
      pxRect(c, '#d5c49a', s * 7, -5, 1, 1);
    }
    pxRect(c, '#b6aa86', -1, -8, 2, 3);
    pxRect(c, '#38312b', 0, -7, 1, 2);
  } else if (ch.tier === 2) {
    pxPoly(c, '#b9b09a', [
      [-3, -15],
      [2, -15],
      [4, -12],
      [2, -9],
      [-2, -9],
      [-4, -12],
    ]);
    pxRect(c, '#28282c', -2, -13, 2, 2);
    pxRect(c, '#28282c', 1, -13, 2, 2);
    pxRect(c, '#51483e', 0, -11, 1, 1);
    for (const x of [-2, 0, 2]) pxRect(c, '#ddd1b2', x, -9, 1, 1);
    for (const x of [-15, 13]) {
      pxRect(c, gold, x, -16, 2, 2);
      pxRect(c, gold, x, -4, 2, 2);
    }
  }
});
after('relicDraw', 'art/world-detail', function (_, c, taken) {
  pxLine(c, '#645748', -6, -7, -4, -2);
  pxRect(c, '#a1977c', -2, -16, 1, 1);
  pxRect(c, '#5e594c', 0, -13, 1, 2);
});
function drawGround() {
  let li = 0;
  for (const f of flames) {
    const sx = Math.round(f.x - camR.x),
      sy = Math.round(f.y - camR.y);
    if (sx < -30 || sx > W + 30) continue;
    const k = Math.min(1, (f.life - f.t) / 0.5) * Math.min(1, f.t * 6);
    ectx.save();
    ectx.globalAlpha = k;
    for (let j = 0; j < 4; j++) {
      const x = sx - 6 + j * 4,
        h = Math.round((5 + Math.abs(Math.sin(time * 9 + j + f.x)) * 5) * k);
      pxPoly(ectx, '#c85d32', [
        [x - 1, sy],
        [x - 2, sy - 3],
        [x, sy - h],
        [x + 1, sy - h + 3],
        [x + 3, sy - 2],
        [x + 2, sy],
      ]);
      pxRect(ectx, '#f0bd6d', x, sy - 3, 1, 3);
    }
    ectx.restore();
    if (li++ % 3 === 0) addLight(f.x, f.y - 6, 35, 0.6 * k, 1, 0.5, 0.2);
  }
  for (const cloud of clouds) {
    const x = Math.round(cloud.x - camR.x),
      y = Math.round(cloud.y - camR.y);
    if (x < -80 || x > W + 80) continue;
    const k = Math.min(1, (cloud.life - cloud.t) / 0.6) * Math.min(1, cloud.t * 4);
    ctx.save();
    ctx.globalAlpha = 0.16 * k;
    const col = `rgb(${cloud.col.map(v => Math.round(v * 0.6)).join(',')})`;
    for (let j = 0; j < 5; j++) {
      const xx = x + Math.round(Math.sin(time * 0.8 + j * 2) * cloud.r * 0.45),
        yy = y + Math.round(Math.cos(time * 0.6 + j) * cloud.r * 0.2),
        r = cloud.r * 0.4;
      pxPoly(ctx, col, [
        [xx - r, yy - r * 0.4],
        [xx - r * 0.5, yy - r],
        [xx + r * 0.4, yy - r * 0.8],
        [xx + r, yy],
        [xx + r * 0.5, yy + r * 0.5],
        [xx - r * 0.6, yy + r * 0.6],
      ]);
    }
    ctx.restore();
    for (let j = 0; j < 5; j++) {
      const xx = x + Math.round(Math.sin(j * 2 + time * 0.3) * cloud.r * 0.65),
        yy = y - Math.round((time * 8 + j * 7) % 20);
      pxRect(ectx, '#809353', xx, yy, 1, 1);
    }
  }
}
