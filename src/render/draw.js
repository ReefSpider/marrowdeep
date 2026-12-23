'use strict';
/* ===== draw: the order things are painted in =====
   The 3D world draws itself (render/pipeline.js). This paints the layer that stands in it, back to front, then hands
   both over. Modules add to a step by hooking its function (drawHazards, drawEnemies, drawBossOverlays …). */
function flame(sx, sy, k, seed) {
  /* a small fire, in stepped tongues */
  const f = Math.floor(time * 14 + seed * 3);
  for (let i = -2; i <= 2; i++) {
    const h = (7.5 - Math.abs(i) * 2.2) * (0.72 + 0.5 * hsh(f + i * 7, seed)) * k,
      x = sx + i * 1.2 * k + Math.sin(time * 7 + seed + i) * 0.5;
    ectx.fillStyle = i ? '#e2581e' : '#ff8a2c';
    ectx.fillRect(x - 0.8 * k, sy - h, 1.6 * k, h);
    if (Math.abs(i) < 2) {
      ectx.fillStyle = '#ffc054';
      ectx.fillRect(x - 0.5 * k, sy - h * 0.6, 1.1 * k, h * 0.6);
    }
  }
  ectx.fillStyle = '#fff0b8';
  ectx.fillRect(sx - 0.8 * k, sy - 2.4 * k, 1.6 * k, 2.2 * k);
}
function drawExit() {
  const ex = L.exit.x * T + 8,
    ey = L.exit.y * T,
    sx = ex - camR.x,
    sy = ey - camR.y;
  if (L.noGate || sx < -80 || sx > W + 80) return;
  if (L.locked || L.noExit) {
    for (let x = -16; x <= 16; x += 5.3) {
      rect(ctx, sx + x - 1, sy - 70, 2, 70, '#3c3438');
      rect(ctx, sx + x - 1, sy - 70, 0.5, 70, '#7a7076');
    }
    for (const y of [-58, -38, -18]) rect(ctx, sx - 18, sy + y, 36, 2, '#4a4246');
  } else {
    /* a way out you can see from across the room */
    const p = 0.75 + 0.25 * Math.sin(time * 1.7);
    for (let i = 0; i < 9; i++) {
      ectx.fillStyle = `rgba(${200 - i * 8},${70 - i * 5},${44 - i * 4},${(0.05 * p).toFixed(3)})`;
      ectx.fillRect(sx - 17 + i * 0.6, sy - 62 + i * 6.6, 34 - i * 1.2, 62 - i * 6.6);
    }
    if (R() < 0.16) part({ x: ex + rnd(-14, 14), y: ey - 2, vx: rnd(-4, 4), vy: rnd(-34, -12), g: -4, life: rnd(0.8, 1.8), em: true, col: pick(['#e2583a', '#ff9a5a', '#8c2a1c']) });
    addLight(ex, ey - 28, 120, 0.85 * p, 1, 0.34, 0.22);
  }
}
function drawTorches() {
  for (const tc of L.torches) {
    const wx = tc.x * T + 8,
      wy = tc.y * T + 6,
      sx = wx - camR.x,
      sy = wy - camR.y;
    if (sx < -140 || sx > W + 140 || sy < -140 || sy > H + 140) continue;
    const fl = Math.sin(time * 11 + tc.x) * 0.5 + Math.sin(time * 19.3 + tc.x * 2) * 0.5;
    flame(sx, sy + 1, 1.25, tc.x);
    addLight(wx, wy - 4, 150 + fl * 7, 1.22 + fl * 0.09, 1, 0.56, 0.24);
    if (R() < 0.05) part({ x: wx + rnd(-2, 2), y: wy - 6, vx: rnd(-8, 8), vy: rnd(-46, -20), g: -6, life: rnd(0.6, 1.6), em: true, size: 0.5, col: pick(['#ff9a3c', '#ffcf7a']) });
  }
  /* lamps, candles and fires that stand about, in the level and behind it */
  const lamp = (g, x, y) => {
    if (x < camR.x - g.r || x > camR.x + W + g.r || y < camR.y - g.r || y > camR.y + H + g.r) return;
    addLight(x, y, g.r, g.i * (g.f ? 1 + g.f * (Math.sin(time * 9 + x) * 0.5 + Math.sin(time * 15.7 + y) * 0.5) : 1), g.c[0], g.c[1], g.c[2]);
  };
  for (const g of L.glows || []) lamp(g, g.x, g.y);
  Backdrops.eachGlow(lamp);
}
function drawChests() {
  for (const c of chests) {
    blit(g => drawChest(g, c), c.x, c.y, 1);
    if (!c.open) {
      const gl = 0.5 + 0.5 * Math.sin(time * 2.4 + c.x);
      if (c.tier === 2) addLight(c.x, c.y - 10, 90, 0.8 + gl * 0.3, 1, 0.25, 0.15);
      else if (c.tier) addLight(c.x, c.y - 8, 60, 0.6 + gl * 0.3, 1, 0.8, 0.4);
      else addLight(c.x, c.y - 8, 36, 0.25 + gl * 0.15, 1, 0.85, 0.6);
      if (c.secret)
        emisAt(c.x, c.y - 30, 1, g => {
          g.fillStyle = `rgba(255,240,200,${(0.2 + gl * 0.3).toFixed(2)})`;
          g.fillRect(0, 0, 1, 1);
        });
    } else if (c.t < 1.2) {
      const k = 1 - c.t / 1.2;
      addLight(c.x, c.y - 12, 90 * k + 20, 1.4 * k, 1, 0.8, 0.5);
    }
  }
}
function drawRelic() {
  if (!L.relic) return;
  const r = L.relic;
  blit(g => relicDraw(g, r.taken), r.x, r.y, 1);
  if (r.taken) return;
  const gl = 0.5 + 0.5 * Math.sin(time * 3);
  addLight(r.x + 12, r.y - 12, 60, 0.6 + gl * 0.3, 1, 0.85, 0.65);
}
function render() {
  const sh = shakeV;
  camR.x = Math.round(L.w * T <= W ? (L.w * T - W) / 2 : clamp(cam.x + rnd(-1, 1) * sh, 0, L.w * T - W));
  camR.y = Math.round(clamp(cam.y + rnd(-1, 1) * sh, 0, Math.max(0, L.h * T - H)));
  lights.length = 0;
  backUsed = false;
  beginFrame();
  if (bgev.length) drawBehind(drawBGEvents);
  drawBack();
  ctx.drawImage(LV, camR.x, camR.y, W, H, 0, 0, W, H);
  drawExit();
  drawTorches();
  drawPlats();
  drawHazards();
  drawRelic();
  drawChests();
  drawDrops();
  drawEnemies();
  drawHeroAndFX();
  drawLiquids();
  drawProjs();
  drawFX();
  drawParts();
  drawBossOverlays();
}
