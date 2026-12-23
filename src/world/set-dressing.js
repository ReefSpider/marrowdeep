'use strict';
/* ===== v27 levels, part 1: fire walls, the burning barn, tall grass, decor that doesn't look like loot =====
   - Outdoors, the gates of a Blood Arena or the last chamber are a wall of fire as tall as the room, so it can't
     be jumped. The last chamber also closes its ceiling.
   - The last chamber of the Quiet Fields is a barn on fire.
   - The fields have tall grass. Anything in it, you included, can't be seen: only the grass moving gives it away.
   - The Last Light's crates looked like chests and the pass had gold boxes in its shrines. Now they are
     barricades, cairns and skull shrines. */

/* ---------- fire walls ---------- */
filter('setDoors', 'world/set-dressing', function (_, a, on) {
  if (!L || !L.def.open || !on) {
    if (!on) a.fire = 0;
    return;
  }
  a.closed = a.closed || [];
  const fill = (x, y) => {
    if (y < 0 || y >= L.h || x < 0 || x >= L.w) return;
    if (L.g[y][x] === 0 || L.g[y][x] === 4) {
      a.closed.push([x, y, L.g[y][x]]);
      L.g[y][x] = 1;
    }
  };
  for (let y = a.oy; y <= a.oy + 15; y++) for (const x of [a.ox, a.ox + RW - 1]) fill(x, y);
  if (a.final) for (let x = a.ox + 1; x < a.ox + RW - 1; x++) fill(x, a.oy);
  a.fire = time;
  AU.fire ? AU.fire() : AU.noise(0.8, 500, 200, 1, 0.35, 'lowpass', 0.5);
  shake(4);
});
/* reopening has to put water back as water */
before('setDoors', 'world/set-dressing', function (a, on) {
  if (!on && a.closed) {
    for (const c of a.closed)
      if (c[2] === 4) {
        L.g[c[1]][c[0]] = 4;
        c.done = 1;
      }
    a.closed = a.closed.filter(c => !c.done);
  }
});
function fireCol(wx, y0, y1, t0, a) {
  const sx = Math.round(wx - camR.x);
  if (sx < -20 || sx > W + 20) return;
  const top = Math.max(y0 - camR.y, -10),
    bot = Math.min(y1 - camR.y, H + 10);
  if (bot < top) return;
  const k = Math.min(1, (time - t0) * 2.5);
  for (let y = bot; y > top; y -= 3) {
    const ph = time * 9 + y * 0.21 + wx;
    const w = Math.round((5 + 3 * Math.sin(ph) + 2 * Math.sin(ph * 1.7)) * k);
    ectx.fillStyle = `rgba(255,${(90 + 60 * Math.sin(ph * 1.3) + 60) | 0},40,${(0.55 + 0.3 * Math.sin(ph * 2.1)).toFixed(2)})`;
    ectx.fillRect(sx - w, Math.round(y), w * 2, 3);
    ectx.fillStyle = 'rgba(255,236,170,.75)';
    ectx.fillRect(sx - Math.round(w * 0.35), Math.round(y), Math.max(1, Math.round(w * 0.7)), 3);
  }
  for (let i = 0; i < 3; i++) {
    const f = (time * 0.8 + i / 3 + wx * 0.013) % 1;
    ectx.fillStyle = `rgba(255,160,60,${(0.9 - f).toFixed(2)})`;
    ectx.fillRect(sx + Math.round(Math.sin(f * 9 + i) * 8), Math.round(bot - (bot - top) * f), 1, 2);
  }
  for (let y = y0; y < y1; y += 64) addLight(wx, y + 32, 90 * k, 0.9 * k, 1, 0.45, 0.15);
}
function drawFireWalls() {
  if (!L || !L.def.open || !L.arenas) return;
  for (const a of L.arenas) {
    if (!a.fire) continue;
    const y0 = a.oy * T,
      y1 = (a.oy + 16) * T;
    fireCol(a.ox * T + 8, y0, y1, a.fire, a);
    fireCol((a.ox + RW - 1) * T + 8, y0, y1, a.fire, a);
    if (
      !P.dead &&
      P.dash <= 0 &&
      (Math.abs(P.x - (a.ox * T + 8)) < 14 || Math.abs(P.x - ((a.ox + RW - 1) * T + 8)) < 14) &&
      P.y > y0 &&
      P.y < y1 + 8 &&
      !(P.fireHit > time)
    ) {
      P.fireHit = time + 0.8;
      hurtPlayer(4 + diff() * 2, { x: P.x < (a.ox + RW / 2) * T ? P.x - 20 : P.x + 20, hp: 0, dead: true });
    }
  }
}
after('drawHazards', 'world/set-dressing', function (_) {
  drawFireWalls();
});

/* ---------- the burning barn (the Quiet Fields' last chamber) ---------- */
function barnArena() {
  return L && L.def.look === 'meadow' && L.def.kind !== 'boss' && L.finalArena;
}
function drawBarnBack() {
  const a = barnArena();
  if (!a) return;
  const x0 = a.ox * T - camR.x,
    y0 = a.oy * T - camR.y,
    w = RW * T,
    h = RH * T;
  if (x0 > W || x0 + w < 0 || y0 > H || y0 + h < 0) return;
  const fl = n => 0.5 + 0.5 * Math.sin(time * 7 + n);
  /* the glow behind the boards */
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, 'rgba(60,10,6,.0)');
  g.addColorStop(0.5, 'rgba(120,30,10,.55)');
  g.addColorStop(1, 'rgba(200,70,20,.7)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.round(x0), Math.round(y0), w, h);
  /* charred plank walls, with gaps the fire shows through */
  for (let x = 0; x < w; x += 9) {
    const gap = hsh(a.ox * 31 + x, 7) > 0.8;
    if (gap) continue;
    const top = h * 0.18 + hsh(x, a.oy) * 0.12 * h;
    ctx.fillStyle = hsh(x, 3) > 0.5 ? '#1a1210' : '#120c0a';
    ctx.fillRect(Math.round(x0 + x), Math.round(y0 + top), 8, Math.round(h - top));
    ctx.fillStyle = '#2a1a12';
    ctx.fillRect(Math.round(x0 + x), Math.round(y0 + top), 1, Math.round(h - top));
  }
  /* posts and the roof truss, half burned through */
  ctx.fillStyle = '#0a0606';
  for (const px of [10, w / 2 - 5, w - 20]) ctx.fillRect(Math.round(x0 + px), Math.round(y0 + h * 0.12), 10, Math.round(h * 0.88));
  ctx.strokeStyle = '#0a0606';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0 + 4, y0 + h * 0.2);
  ctx.lineTo(x0 + w / 2, y0 + 4);
  ctx.lineTo(x0 + w * 0.78, y0 + h * 0.12);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x0 + w * 0.84, y0 + h * 0.18);
  ctx.lineTo(x0 + w - 4, y0 + h * 0.24);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x0 + 20, y0 + h * 0.2);
  ctx.lineTo(x0 + w - 20, y0 + h * 0.2);
  ctx.stroke();
  /* the loft beam with a hanging lantern and a rope */
  ctx.fillStyle = '#0a0606';
  ctx.fillRect(Math.round(x0 + w * 0.3), Math.round(y0 + h * 0.2), 1, Math.round(h * 0.22));
  ctx.fillRect(Math.round(x0 + w * 0.3 - 3), Math.round(y0 + h * 0.42), 7, 9);
  /* flames along the eaves and up the boards */
  for (let i = 0; i < 14; i++) {
    const fx = x0 + ((i + 0.5) * w) / 14,
      base = y0 + h * (0.2 + 0.05 * Math.sin(i * 2.3)),
      fh = 18 + 14 * fl(i * 1.9);
    ectx.fillStyle = `rgba(255,${(110 + 80 * fl(i)) | 0},40,${(0.45 + 0.35 * fl(i * 3)).toFixed(2)})`;
    ectx.beginPath();
    ectx.moveTo(fx - 7, base);
    ectx.quadraticCurveTo(fx + 5 * Math.sin(time * 5 + i), base - fh, fx + 2, base - fh * 1.1);
    ectx.quadraticCurveTo(fx + 3, base - fh * 0.4, fx + 7, base);
    ectx.fill();
  }
  for (let i = 0; i < 5; i++) {
    const fx = x0 + w * (0.12 + 0.19 * i),
      fh = 30 + 20 * fl(i * 2.7),
      base = y0 + h;
    ectx.fillStyle = `rgba(255,${(80 + 70 * fl(i + 1)) | 0},30,${(0.35 + 0.25 * fl(i)).toFixed(2)})`;
    ectx.beginPath();
    ectx.moveTo(fx - 10, base);
    ectx.quadraticCurveTo(fx + 6 * Math.sin(time * 4 + i), base - fh, fx, base - fh * 1.2);
    ectx.quadraticCurveTo(fx + 4, base - fh * 0.5, fx + 10, base);
    ectx.fill();
  }
  /* smoke rolling out under the roof */
  for (let i = 0; i < 10; i++) {
    const f = (time * 0.06 + i / 10) % 1;
    ctx.fillStyle = `rgba(20,14,14,${(0.35 * (1 - f)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x0 + w * (i / 10) + Math.sin(time * 0.5 + i) * 10, y0 + h * 0.18 - f * 60, 10 + f * 22, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 4; i++) addLight(a.ox * T + w * (0.15 + 0.23 * i), a.oy * T + h * 0.7, 140, 0.85 + 0.15 * fl(i), 1, 0.45, 0.15);
}
after('drawBack', 'world/set-dressing', function (_) {
  if (L) {
    drawBarnBack();
    if (typeof drawBackFolk === 'function') drawBackFolk();
  }
});
/* embers and ash falling in the barn, in front */
function drawBarnFront() {
  const a = barnArena();
  if (!a) return;
  const x0 = a.ox * T - camR.x,
    y0 = a.oy * T - camR.y,
    w = RW * T,
    h = RH * T;
  if (x0 > W || x0 + w < 0) return;
  for (let i = 0; i < 40; i++) {
    const f = (time * (0.12 + (i % 5) * 0.03) + i * 0.137) % 1;
    const x = x0 + ((i * 53) % w) + Math.sin(time + i) * 6,
      y = y0 + h - f * h;
    ectx.fillStyle = `rgba(255,${120 + (i % 4) * 30},50,${(0.8 * (1 - f)).toFixed(2)})`;
    ectx.fillRect(Math.round(x), Math.round(y), 1, 1 + (i % 2));
  }
  if (a.state === 1) {
    ctx.fillStyle = 'rgba(40,10,4,.12)';
    ctx.fillRect(Math.max(0, Math.round(x0)), Math.max(0, Math.round(y0)), Math.min(W, w), Math.min(H, h));
  }
}

/* ---------- tall grass ---------- */
function plantGrass(Lv) {
  Lv.grass = [];
  if (Lv.def.look !== 'meadow' && Lv.def.look !== 'fen') return;
  const fen = Lv.def.look === 'fen';
  const ground = (x, y) => Lv.g[y] && Lv.g[y][x] === 1 && Lv.g[y - 1] && Lv.g[y - 1][x] === 0 && Lv.g[y - 2] && Lv.g[y - 2][x] === 0;
  const fin = Lv.rooms && Lv.rooms.length ? Lv.rooms[Lv.rooms.length - 1] : null,
    first = Lv.rooms && Lv.rooms[0];
  for (let y = 3; y < Lv.h; y++) {
    let run = 0;
    for (let x = 2; x < Lv.w - 1; x++) {
      const inRoom = r => r && x >= r.x * RW && x < (r.x + 1) * RW && y >= r.y * RH && y < (r.y + 1) * RH;
      const ok = ground(x, y) && !inRoom(fin) && !(inRoom(first) && x < first.x * RW + 8);
      if (ok) run++;
      if ((!ok || x === Lv.w - 2) && run >= 4) {
        const len = run;
        let s = x - run;
        run = 0;
        /* a patch or two in each run, 3-7 tiles wide */
        while (s < x - 3) {
          const h = hsh(s * 13, y * 7);
          const pw = Math.min(x - s, 3 + Math.floor(h * 5));
          if (h > (fen ? 0.45 : 0.35)) Lv.grass.push({ x0: s * T, x1: (s + pw) * T, y: y * T, fen, seed: h * 100, rustle: 0 });
          s += pw + 2 + Math.floor(hsh(s, y) * 5);
        }
      } else if (!ok) run = 0;
    }
  }
}
after('genLevel', 'world/set-dressing', function (Lv) {
  if (Lv.def.open) plantGrass(Lv);
  else Lv.grass = [];
});
function inGrass(x, y) {
  if (!L || !L.grass) return null;
  for (const g of L.grass) if (x > g.x0 + 2 && x < g.x1 - 2 && Math.abs(y - g.y) < 6) return g;
  return null;
}
/* the blades are 3D (LOOK3.*.extra below) and bend away from you; here they only shed */
function rustleGrass() {
  const g = inGrass(P.x, P.y);
  if (!g || P.dead) return;
  g.rustle = Math.abs(P.vx) > 20 ? Math.min(1, g.rustle + 0.08) : g.rustle * 0.96;
  if (g.rustle > 0.3 && R() < 0.08) part({ x: P.x + rnd(-8, 8), y: g.y - 26, vx: rnd(-20, 20), vy: rnd(-40, -10), g: 120, life: 0.6, col: g.fen ? '#6a8640' : '#c8a452' });
}
function growGrass(Lv, at) {
  for (const p of Lv.grass || []) {
    const cols = p.fen ? ['#3e5a2c', '#557438', '#2c4222', '#6c8a44'] : ['#a8863c', '#8a6a2e', '#c8a250', '#6e5426'];
    for (let x = p.x0; x < p.x1; x += 3.2) {
      const g = at((x / T) | 0),
        e = Math.min(1, 0.5 + Math.min(x - p.x0, p.x1 - x) / 24);
      for (const [z, k] of [[-16, 1.06], [-7, 1], [9, 0.94], [14, 0.82]]) {
        g.style({ c: cols[0], m: 0 });
        g.tuft(x + g.rnd(-1.4, 1.4), -p.y - 1, z, z > 0 ? 3 : 2, (p.fen ? 38 : 35) * k * e * g.rnd(0.86, 1.1), 2.6, cols, { sway: 0.95, w: 1.15, dz: 0.4, ear: p.fen ? 0 : '#dcb964' });
      }
    }
  }
}
filter('render', 'world/set-dressing', function (_) {
  if (!L) return;
  if (mode === 'play' || mode === 'pause' || mode === 'cut') {
    if (mode === 'play') rustleGrass();
    drawBarnFront();
  }
});
/* foes can't see you in the grass either, unless they're close */
around(
  'updEnemy',
  'world/set-dressing',
  o =>
    function (e, dt) {
      if (L && L.grass && L.grass.length && !e.boss && inGrass(P.x, P.y) && Math.abs(P.x - e.x) > 70 && Math.abs(P.vx) < 60) {
        const sv = P.ghostT;
        P.ghostT = Math.max(sv, 0.01);
        try {
          return o(e, dt);
        } finally {
          P.ghostT = sv;
        }
      }
      return o(e, dt);
    }
);


/* ---------- the Quiet Fields at dusk: the first thing anyone sees of the March ----------
   Was a pale, empty noon. Now: a bruised dusk with the sun going down red behind a burning farm, dead trees
   with men hanging in them, crucified scarecrows on the near ridge, and at the start of the road a gibbet with
   the last people who didn't pay the tithe. The crows have found them. */
LOOKS.meadow = Object.assign(LOOKS.meadow, {
  soil: ['#3a3a2c', '#34342a', '#403e30'],
  deep: '#1a1a14',
  top: '#7a6a40',
  top2: '#a08a56',
  tuft: ['#7a6a40', '#a08a56', '#5a5a44', '#3e4234'],
  edge: '#3e4234',
  fog: '#6a3a34',
  weather: 'chaff',
});
PALS.meadow = Object.assign(PALS.meadow, { sky: ['#3a1a1e', '#7a3a2a', '#c0703a'], shaft: 'rgba(255,170,110,', amb: [0.62, 0.5, 0.46] });

function drawMeadowProps() {
  if (!L || !L.props || L.def.look !== 'meadow') return;
  for (const p of L.props) {
    const sx = Math.round(p.x - camR.x),
      sy = Math.round(p.y - camR.y);
    if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 80) continue;
    if (p.k === 'hanged') {
      const a = Math.sin(time * 0.9 + p.seed) * 0.12,
        bx = sx + Math.sin(a) * p.len,
        by = sy + Math.cos(a) * p.len;
      ctx.strokeStyle = '#2a1e16';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(bx, by);
      ctx.stroke();
      rect(ctx, Math.round(bx - 2), Math.round(by), 5, 5, '#5a4a3a');
      rect(ctx, Math.round(bx - 1), Math.round(by + 1), 1, 1, '#120c0e');
      rect(ctx, Math.round(bx + 1), Math.round(by + 1), 1, 1, '#120c0e');
      rect(ctx, Math.round(bx - 3), Math.round(by + 5), 7, 12, '#2a2026');
      rect(ctx, Math.round(bx - 3), Math.round(by + 5), 7, 1, '#4a2c38');
      rect(ctx, Math.round(bx - 2), Math.round(by + 17), 2, 9, '#2a2026');
      rect(ctx, Math.round(bx + 1), Math.round(by + 17), 2, 8, '#2a2026');
      rect(ctx, Math.round(bx - 4), Math.round(by + 6), 1, 9, '#2a2026');
      rect(ctx, Math.round(bx + 4), Math.round(by + 6), 1, 9, '#2a2026');
      if (Math.sin(time * 0.3 + p.seed * 3) > 0.6) {
        rect(ctx, Math.round(bx + 2), Math.round(by - 3), 3, 2, '#0e0a0c');
      }
    } else if (p.k === 'crowfeed') {
      const peck = Math.sin(time * 6 + p.seed) > 0.4 ? 1 : 0,
        near = Math.abs(P.x - p.x) < 50;
      if (near && !p.fled) {
        p.fled = time;
        for (let i = 0; i < 5; i++) part({ x: p.x, y: p.y, vx: rnd(-80, 80), vy: rnd(-140, -60), g: -30, life: 1.2, col: '#0e0a0c' });
        AU.noise && AU.noise(0.3, 2600, 900, 2, 0.18, 'bandpass', 0.3);
      }
      if (p.fled && time - p.fled < 12) continue;
      if (p.fled && !near) p.fled = 0;
      rect(ctx, sx - 3, sy - 4 + peck, 6, 4, '#0e0a0c');
      rect(ctx, sx + (peck ? 2 : 1), sy - 6 + peck * 2, 3, 3, '#0e0a0c');
      rect(ctx, sx + (peck ? 5 : 4), sy - 5 + peck * 2, 2, 1, '#3a3430');
      rect(ctx, sx - 5, sy - 3, 3, 1, '#0e0a0c');
    }
  }
}
after('drawHazards', 'world/set-dressing', function (_) {
  drawMeadowProps();
});

/* ---------- the Harvest Villages: they watch you from the houses ----------
   The villagers no longer stand in the street. They are behind the windows, in the doorways and round the
   corners of the houses, back from the road, and you see their eyes first. Look straight at one and it ducks
   out of sight; turn away and it's back. */
const HUT = { w: 58, front: -5 };
function villageHuts(Lv, at) {
  let n = 0;
  for (const p of Lv.props) {
    if (p.k !== 'folk') continue;
    p.k = 'watch';
    p.kind = ['window', 'door', 'corner', 'window', 'loft'][n++ % 5];
    p.hide = 0;
    p.blink = 2 + (p.seed % 4);
    p.y0 = p.y;
    const g = at((p.x / T) | 0),
      x = p.x,
      y = -p.y,
      h = p.kind === 'loft' ? 66 : 50,
      z = HUT.front - 20,
      f = HUT.front,
      dark = '#33231c',
      roof = g.pick(['#8a6a3c', '#7a5c34', '#5a3a34']);
    g.style({ c: g.pick(['#a08468', '#8e725a', '#ab8c6a']), m: MAT.plaster, k: 0.7, j: 0.05, g: [0.55, 1.05] });
    g.box(x, y, z, HUT.w, h, 40);
    g.poly([[x - HUT.w / 2, y + h, f], [x + HUT.w / 2, y + h, f], [x, y + h + 26, f]]);
    g.style({ c: dark, m: MAT.plank, k: 0.8, j: 0.08 });
    for (const q of [-HUT.w / 2 + 2, HUT.w / 2 - 2]) g.box(x + q, y, f, 4, h, 2);
    for (const q of [0, h * 0.52, h - 3]) g.box(x, y + q, f, HUT.w, 3.4, 2);
    g.tube([[x - HUT.w / 2 + 3, y + h * 0.54, f + 0.6], [x - 12, y + h - 3, f + 0.6]], 1.4, 1.4, 4);
    g.tube([[x + HUT.w / 2 - 3, y + h * 0.54, f + 0.6], [x + 12, y + h - 3, f + 0.6]], 1.4, 1.4, 4);
    /* thatch, hanging low */
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
      const u0 = k / 5,
        u1 = (k + 1.25) / 5,
        P_ = (u, l) => [x + s * (HUT.w / 2 + 9) * (1 - u), y + h - 7 + 38 * u + l, 0];
      g.style({ c: tone(roof, 0.86 + k * 0.05), m: MAT.bark, k: 1.3, j: 0.08 });
      const a = P_(u0, k % 2),
        c = P_(Math.min(1, u1), 1.6);
      g.poly(s > 0 ? [[a[0], a[1], f + 9], [a[0], a[1], z - 26], [c[0], c[1], z - 26], [c[0], c[1], f + 9]] : [[a[0], a[1], z - 26], [a[0], a[1], f + 9], [c[0], c[1], f + 9], [c[0], c[1], z - 26]]);
      g.poly([[a[0], a[1], f + 9], [c[0], c[1], f + 9], [c[0], c[1] - 4, f + 8], [a[0], a[1] - 4, f + 8]]);
    }
    /* the hole they look out of */
    const [ox, oy, w, H_] = watchHole(p);
    if (p.kind !== 'corner') {
      g.style({ c: dark, m: 0 });
      g.box(x + ox + w / 2, y - oy - H_ - 2, f + 0.6, w + 6, H_ + (p.kind === 'door' ? 5 : 6), 1.6);
      g.style({ c: '#07050a', m: 0 });
      g.box(x + ox + w / 2, y - oy - H_, f + 1.6, w, H_, 0.8);
      if (p.kind !== 'door') {
        g.style({ c: '#6a4a34', m: MAT.plank });
        g.box(x + ox - 5, y - oy - H_, f + 2, 6, H_, 1);
        g.box(x + ox + w / 2, y - oy - H_ - 3, f + 3, w + 7, 2, 4);
      }
    }
    LEVEL_PROPS[g.pick(['barrel', 'sacks', 'pots'])](g, x + (n % 2 ? 40 : -40), y, -24);
  }
}
/* where in its house a watcher stands: x, y (down is +), width, height, from the doorstep */
const watchHole = p => (p.kind === 'window' ? [-6, -34, 12, 12] : p.kind === 'door' ? [-7, -30, 14, 30] : p.kind === 'loft' ? [-6, -58, 12, 12] : [HUT.w / 2 - 2, -24, 8, 24]);
LOOK3.meadow.extra = LOOK3.fen.extra = LOOK3.odo.extra = LOOK3.sisters.extra = growGrass;
LOOK3.villages.extra = villageHuts;
function drawBackFolk() {
  if (!L || !L.props || L.def.look !== 'villages') return;
  for (const p of L.props) {
    if (p.k !== 'watch') continue;
    const sx = Math.round(p.x - camR.x),
      sy = Math.round(p.y - camR.y);
    if (sx < -50 || sx > W + 50 || sy < -80 || sy > H + 40) continue;
    const dx = P.x - p.x,
      near = Math.abs(dx) < 110,
      faced = near && Math.sign(dx) !== (P.face || 1) && !P.dead; /* the hero is looking their way */
    p.hide = approach(p.hide, faced ? 1 : 0, faced ? 0.12 : 0.015);
    p.blink -= 1 / 60;
    if (p.blink < -0.12) p.blink = rnd(2, 6);
    const [ox, oy, w, h] = watchHole(p);
    /* the watcher: a shape in the dark, then the eyes */
    const up = 1 - p.hide;
    if (up < 0.05) continue;
    const hx = sx + ox + w / 2 + (p.kind === 'corner' ? 2 : 0),
      hy = sy + oy + (p.kind === 'door' ? 6 : 4) + Math.round(p.hide * 10);
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + ox - (p.kind === 'corner' ? 0 : 0), sy + oy, p.kind === 'corner' ? 12 : w, h);
    ctx.clip();
    rect(ctx, hx - 3, hy, 6, 6, '#0e0a08');
    rect(ctx, hx - 5, hy + 6, 10, 10, '#0e0a08');
    ctx.restore();
    if (p.blink > 0 && up > 0.5) {
      const lk = clamp(Math.round(dx / 120), -1, 1);
      ectx.fillStyle = `rgba(240,226,180,${(0.75 * up).toFixed(2)})`;
      ectx.fillRect(hx - 2 + lk, hy + 2, 1, 1);
      if (p.kind !== 'corner') ectx.fillRect(hx + 1 + lk, hy + 2, 1, 1);
      ectx.fillStyle = `rgba(240,226,180,${(0.18 * up).toFixed(2)})`;
      ectx.fillRect(hx - 3 + lk, hy + 1, 6, 3);
    }
  }
}

/* ---------- the Old City: his portraits are not a man's any more ---------- */
function drawDemonPortraits() {
  if (!L || !L.props || L.def.look !== 'oldcity') return;
  for (const p of L.props) {
    if (p.k !== 'portrait' || p.bleed) continue;
    const sx = Math.round(p.x - camR.x),
      sy = Math.round(p.y - camR.y);
    if (sx < -30 || sx > W + 30 || sy < -40 || sy > H + 40) continue;
    const near = Math.abs(P.x - p.x) < 90 && Math.abs(P.y - p.y) < 90,
      k = near ? 1 : 0;
    p.wake = approach(p.wake || 0, k, 0.04);
    rect(ctx, sx - 10, sy - 13, 20, 24, '#3a2a14');
    rect(ctx, sx - 9, sy - 12, 18, 22, '#6a4a1a');
    rect(ctx, sx - 7, sy - 10, 14, 18, '#120608');
    /* horns that go out past the frame */
    ctx.fillStyle = '#1a1214';
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy - 8);
    ctx.quadraticCurveTo(sx - 12, sy - 14, sx - 9, sy - 20);
    ctx.lineTo(sx - 6, sy - 12);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx + 4, sy - 8);
    ctx.quadraticCurveTo(sx + 12, sy - 14, sx + 9, sy - 20);
    ctx.lineTo(sx + 6, sy - 12);
    ctx.fill();
    rect(ctx, sx - 5, sy - 9, 10, 11, '#8a8070');
    rect(ctx, sx - 5, sy - 9, 10, 1, '#a89c88');
    rect(ctx, sx - 5, sy - 4, 1, 4, '#5a5048');
    rect(ctx, sx + 4, sy - 4, 1, 4, '#5a5048');
    rect(ctx, sx - 6, sy - 11, 12, 2, '#b8913a');
    rect(ctx, sx - 5, sy - 13, 1, 2, '#b8913a');
    rect(ctx, sx, sy - 13, 1, 2, '#b8913a');
    rect(ctx, sx + 4, sy - 13, 1, 2, '#b8913a');
    const dx = clamp(Math.round((P.x - p.x) / 90), -1, 1),
      dy = clamp(Math.round((P.y - 20 - p.y) / 90), -1, 1);
    rect(ctx, sx - 4, sy - 7, 3, 3, '#0a0204');
    rect(ctx, sx + 1, sy - 7, 3, 3, '#0a0204');
    ectx.fillStyle = `rgba(255,${(40 + 80 * p.wake) | 0},30,${(0.6 + 0.4 * p.wake).toFixed(2)})`;
    ectx.fillRect((sx - 3 + dx * 0.5) | 0, (sy - 6 + dy * 0.5) | 0, 1, 1);
    ectx.fillRect((sx + 2 + dx * 0.5) | 0, (sy - 6 + dy * 0.5) | 0, 1, 1);
    const mo = Math.round(1 + p.wake * 3);
    rect(ctx, sx - 4, sy - 2, 8, mo, '#1a0204');
    for (let t = -3; t < 4; t += 2) {
      rect(ctx, sx + t, sy - 2, 1, 1, '#e8e0c8');
      if (mo > 2) rect(ctx, sx + t, sy - 2 + mo - 1, 1, 1, '#e8e0c8');
    }
    rect(ctx, sx - 7, sy + 2, 14, 6, '#2a0608');
    rect(ctx, sx - 1, sy + 2, 2, 6, '#5a1420');
    if (p.wake > 0.6) {
      const f = (time * 0.4 + p.x) % 1;
      rect(ctx, sx - 3, sy - 4, 1, Math.round(2 + f * 8), '#8a0a10');
      rect(ctx, sx + 3, sy - 4, 1, Math.round(2 + ((f + 0.5) % 1) * 8), '#8a0a10');
      addLight(p.x, p.y - 6, 40, 0.5 * p.wake, 1, 0.2, 0.1);
    }
  }
}
after('drawHazards', 'world/set-dressing', function (_) {
  drawDemonPortraits();
});
