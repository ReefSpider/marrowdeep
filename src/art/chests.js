'use strict';
/* ===== The light a closed chest gives off (the chests themselves are in art/figures/things.js) ===== */
/* light, a shaft and sparks round closed chests in the world */
function chestGlow() {
  if (!chests) return;
  for (const c of chests) {
    if (c.open || c.falling) continue;
    const sx = Math.round(c.x - camR.x),
      sy = Math.round(c.y - camR.y);
    if (sx < -40 || sx > W + 40 || sy < -80 || sy > H + 20) continue;
    if (c.tier === 2) {
      const g = c.elite ? [255, 214, 106] : [255, 90, 60];
      addLight(c.x, c.y - 14, 110, 1.1, g[0] / 255, g[1] / 255, g[2] / 255);
      const t = Math.floor(time * 8),
        col = c.elite ? '#c89a3e' : '#b03c22';
      for (let i = -6; i <= 6; i++) {
        const s = Math.abs(i) / 6,
          h = Brush.H(i + 90, t + (i & 1) * 5),
          l = 112 * (1 - s * 0.55) * (0.7 + 0.35 * h);
        for (let j = 0; j < 5; j++) {
          ectx.globalAlpha = (0.34 - j * 0.068) * (1 - s * 0.5);
          Brush.seg(ectx, col, sx + i * 2.4, sy - 12 - (l * j) / 5, sx + i * 2.4, sy - 12 - (l * (j + 1)) / 5, s < 0.4 ? 1 : 0.5);
        }
      }
      ectx.globalAlpha = 1;
      if (R() < 0.35)
        part({
          x: c.x + rnd(-16, 16),
          y: c.y - rnd(4, 20),
          vx: rnd(-8, 8),
          vy: rnd(-60, -20),
          g: -10,
          life: 0.8,
          em: true,
          col: c.elite ? '#ffe8a0' : '#ff8a5a',
        });
    } else if (c.tier === 1) {
      addLight(c.x, c.y - 12, 70, 0.8, 1, 0.8, 0.4);
      if (R() < 0.12) part({ x: c.x + rnd(-10, 10), y: c.y - rnd(6, 18), vx: 0, vy: -30, g: -5, life: 0.7, em: true, col: '#ffe1a0' });
    } else addLight(c.x, c.y - 8, 36, 0.35, 1, 0.85, 0.6);
  }
}
after('drawHazards', 'art/chests', function (_) {
  chestGlow();
});
