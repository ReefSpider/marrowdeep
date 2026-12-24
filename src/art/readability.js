'use strict';
/* ===== look: depth and readability =====
   A haze between the far background and the level pushes the backdrop back; soft shadows under
   everyone standing on the floor sit them on it; kills never freeze the game. */
let lastKillT = -9;
before('killEnemy', 'art/readability', function (e, dir, crit) {
  if (!e.dead) lastKillT = time;
});


