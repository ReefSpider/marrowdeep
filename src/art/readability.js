'use strict';
/* ===== look: depth and readability =====
   A haze between the far background and the level pushes the backdrop back; soft shadows under
   everyone standing on the floor sit them on it; kills never freeze the game. */
let lastKillT = -9;
before('killEnemy', 'art/readability', function (e, dir, crit) {
  if (!e.dead) lastKillT = time;
});

function footShadow(x, y, w) {
  const sx = Math.round(x - camR.x),
    sy = Math.round(y - camR.y);
  if (sx < -30 || sx > W + 30 || sy < -10 || sy > H + 10) return;
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.fillRect(sx - Math.round(w / 2), sy - 1, Math.round(w), 2);
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.fillRect(sx - Math.round(w / 2) - 2, sy - 1, 2, 1);
  ctx.fillRect(sx + Math.round(w / 2), sy - 1, 2, 1);
}

