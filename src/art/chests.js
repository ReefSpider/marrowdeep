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
      const gr = ectx.createLinearGradient(0, sy - 120, 0, sy - 10);
      gr.addColorStop(0, `rgba(${g},0)`);
      gr.addColorStop(1, `rgba(${g},.22)`);
      ectx.fillStyle = gr;
      ectx.fillRect(sx - 12, sy - 120, 24, 110);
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
