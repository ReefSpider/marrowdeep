'use strict';
/* ===== regions (v24): how Acts I and II look and feel =====
   One look per region, from the mood boards (art/moodboard/, palettes.json): a backdrop painted at the game's pixel
   scale with ordered dithering, the ground baked to match (earth, sand, snow, cobbles, masonry), set dressing,
   weather in front of the world, and each region's one mechanic:
     meadow  too quiet: crows that sit, scarecrows that face you; dew mist; nothing sings
     fen     horror: black water, hands that grab when you wade; marsh mist
     ashes   what's left of Kesh: wind, sandstorms that cut what you can see, glass, granary ribs
     pass    fog banks hide the drops; rocks fall (a shadow first); snow
     fort    the border fort at the top of the pass; snow and braziers
     villages the festival: folk who stop and watch you pass; a tithe mark on every tenth door; bells at the wrong time
     slums   rot, laundry, tithe-lanterns, drips
     oldcity the most normal place in the game: warm windows, signs, his portrait on every wall (its eyes follow you)
     royal   damask, gilt, portraits that bleed
     bridge  a red sky, statues, the gate of pikes
   Through Act I the red Wound sits on the horizon and grows region by region, so the sky tells you how close home is. */

/* ---------- dithering helpers ---------- */
const RBAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];


/* ---------- the looks ----------
   ground: colours for baked earth · mason: built places use dressed stone · wound: [x,y,w,h] on the far layer */
const LOOKS = {
  meadow: {
    soil: ['#4c5640', '#465036', '#525c44'],
    deep: '#262c22',
    top: '#a69357',
    top2: '#d2bd82',
    tuft: ['#a69357', '#d2bd82', '#7f8b6f', '#55614f'],
    edge: '#55614f',
    water: 'rgba(40,60,60,.55)',
    wound: [150, 232, 7, 1.2],
    weather: 'mist',
    fog: '#e6e3d4',
  },
  fen: {
    soil: ['#2a2e20', '#24281c', '#30362a'],
    deep: '#10120c',
    top: '#3e5a2c',
    top2: '#6f8a3a',
    tuft: ['#3e5a2c', '#6f8a3a', '#4a2f4f', '#2a1c30'],
    edge: '#141a16',
    water: 'rgba(16,26,20,.78)',
    wound: [760, 190, 10, 1.8],
    weather: 'marsh',
    fog: '#3e5a2c',
  },
  ashes: {
    soil: ['#a08860', '#957a50', '#8a7652'],
    deep: '#4a3a28',
    top: '#c4ad80',
    top2: '#e2d2a6',
    tuft: ['#957548', '#c4ad80', '#6b6460'],
    edge: '#6b6460',
    water: 'rgba(134,168,160,.6)',
    wound: [440, 120, 18, 3.2],
    weather: 'sand',
    fog: '#d8cdb0',
  },
  pass: {
    soil: ['#2a2e34', '#32363c', '#262a30'],
    deep: '#121418',
    top: '#e7e9e7',
    top2: '#b8bdc0',
    tuft: ['#e7e9e7', '#b8bdc0', '#7b848b'],
    edge: '#454d55',
    water: 'rgba(60,70,80,.6)',
    wound: [300, 90, 26, 4.5],
    weather: 'snow',
    fog: '#b8bdc0',
    fogBanks: 1,
  },
  fort: {
    mason: 1,
    stone: ['#4a4642', '#524e4a', '#423e3a', '#5a5652'],
    mortar: '#1a1816',
    deep: '#0e0c0c',
    top: '#eceae4',
    top2: '#8a8580',
    tuft: ['#eceae4', '#c8c4bc'],
    edge: '#2c3240',
    water: 'rgba(30,36,48,.6)',
    wound: [560, 90, 42, 7],
    weather: 'snow',
    fog: '#2c3240',
  },
  villages: {
    soil: ['#5a4430', '#644c36', '#4e3a28'],
    deep: '#1a120c',
    top: '#8a6a32',
    top2: '#d4b25a',
    tuft: ['#d4b25a', '#8a6a32', '#b8704a'],
    edge: '#4a2c38',
    water: 'rgba(40,30,40,.6)',
    wound: [760, 70, 30, 5.5],
    weather: 'chaff',
    fog: '#b8704a',
    folk: 1,
  },
  slums: {
    mason: 1,
    stone: ['#4a3a28', '#52402c', '#423424', '#5a4632'],
    mortar: '#1e160e',
    deep: '#100e0c',
    top: '#4a3a28',
    top2: '#6a6a32',
    tuft: ['#6a6a32', '#2e3424'],
    edge: '#100e0c',
    water: 'rgba(46,52,36,.8)',
    wound: [470, 40, 12, 2.2],
    weather: 'drip',
    fog: '#2e3424',
  },
  oldcity: {
    mason: 1,
    cobble: 1,
    stone: ['#5e5a54', '#66625c', '#56524c', '#6e6a64'],
    mortar: '#24221e',
    deep: '#0e0e12',
    top: '#9a9488',
    top2: '#cfc6b2',
    tuft: [],
    edge: '#3e4450',
    water: 'rgba(26,30,42,.6)',
    wound: [210, 66, 22, 4],
    weather: 'none',
    fog: '#2a3040',
    portraits: 1,
  },
  royal: {
    mason: 1,
    stone: ['#3a1a1e', '#421e22', '#34161a', '#4a2226'],
    mortar: '#1a0a0c',
    deep: '#0a0606',
    top: '#6e5420',
    top2: '#b8913a',
    tuft: [],
    edge: '#0a0606',
    water: 'rgba(40,10,14,.7)',
    wound: null,
    weather: 'motes',
    fog: '#5a1420',
    portraits: 2,
  },
  bridge: {
    mason: 1,
    stone: ['#3a3a40', '#424248', '#34343a', '#4a4a50'],
    mortar: '#16161a',
    deep: '#0e0a0a',
    top: '#6e6a68',
    top2: '#a8a4a0',
    tuft: [],
    edge: '#0e0a0a',
    water: 'rgba(40,8,10,.7)',
    wound: [480, 54, 60, 9],
    weather: 'embers',
    fog: '#5a0a0e',
    pikes: 1,
  },
};
const lookOf = def => (def && def.look ? LOOKS[def.look] : null);


/* ---------- living props: watchers, lanterns, portraits ---------- */
function drawRegionProps() {
  if (!L || !L.props) return;
  const lk = lookOf(L.def);
  for (const p of L.props) {
    const sx = Math.round(p.x - camR.x),
      sy = Math.round(p.y - camR.y);
    if (sx < -40 || sx > W + 40 || sy < -60 || sy > H + 60) continue;
    if (p.k === 'folk') {
      /* they stop working and watch you pass */ const near = Math.abs(P.x - p.x) < 170;
      p.turn = approach(p.turn, near ? 1 : 0, 0.03);
      const face = near ? Math.sign(P.x - p.x) || 1 : Math.sin(time * 0.6 + p.seed) > 0 ? 1 : -1;
      const bob = near ? 0 : Math.round(Math.sin(time * 3 + p.seed));
      rect(ctx, sx - 3, sy - 14 + bob, 6, 9, p.seed % 2 > 1 ? '#4a2c38' : '#1a141c');
      rect(ctx, sx - 2, sy - 5, 1, 5, '#1a141c');
      rect(ctx, sx + 1, sy - 5, 1, 5, '#1a141c');
      rect(ctx, sx - 2, sy - 19 + bob, 5, 5, '#ebdfc4');
      if (near) {
        rect(ctx, sx - 1 + face, sy - 17, 1, 1, '#1a141c');
        rect(ctx, sx + 1 + face, sy - 17, 1, 1, '#1a141c');
        rect(ctx, sx - 1 + face, sy - 15, 3, 1, '#6a1a22');
      } else if (Math.sin(time * 1.4 + p.seed) > 0) rect(ctx, sx + face * 3, sy - 12 + bob, 3, 1, '#8a6a32');
    } else if (p.k === 'lantern') {
      rect(ctx, sx, sy - 14, 1, 14, '#100e0c');
      rect(ctx, sx - 2, sy, 5, 6, '#2a1e14');
      const fl = 0.6 + 0.4 * Math.sin(time * 7 + p.x);
      ectx.fillStyle = `rgba(176,20,26,${(0.6 + 0.3 * fl).toFixed(2)})`;
      ectx.fillRect(sx - 1, sy + 1, 3, 4);
      addLight(p.x, p.y + 4, 70, 0.9 * fl, 1, 0.2, 0.15);
    } else if (p.k === 'lamp') {
      rect(ctx, sx - 3, sy, 7, 6, '#0e0e12');
      ectx.fillStyle = 'rgba(224,176,96,.85)';
      ectx.fillRect(sx - 2, sy + 1, 5, 4);
      addLight(p.x, p.y + 3, 90, 0.9, 1, 0.75, 0.45);
    } else if (p.k === 'brazier' || p.k === 'candle') {
      const fl = Math.sin(time * 13 + p.x) * 0.5 + 0.5;
      ectx.fillStyle = 'rgba(255,150,60,.8)';
      ectx.fillRect(sx - 1, sy - 2 - Math.round(fl * 2), 3, 3);
      addLight(p.x, p.y, p.k === 'candle' ? 50 : 90, 0.8 + fl * 0.2, 1, 0.6, 0.3);
    } else if (p.k === 'portrait') {
      rect(ctx, sx - 9, sy - 12, 18, 22, '#b8913a');
      rect(ctx, sx - 7, sy - 10, 14, 18, '#1a1418');
      rect(ctx, sx - 4, sy - 8, 8, 9, '#cfc6b2');
      rect(ctx, sx - 5, sy - 9, 10, 2, p.bleed ? '#2a1a14' : '#d8c48a');
      rect(ctx, sx - 6, sy + 1, 12, 7, p.bleed ? '#5a1420' : '#2a2020');
      const dx = clamp(Math.round((P.x - p.x) / 90), -1, 1),
        dy = clamp(Math.round((P.y - 20 - p.y) / 90), -1, 1);
      rect(ctx, sx - 2 + dx, sy - 5 + dy, 1, 1, '#0a0606');
      rect(ctx, sx + 1 + dx, sy - 5 + dy, 1, 1, '#0a0606');
      if (p.bleed) {
        const k = (time * 0.2 + p.x) % 1;
        rect(ctx, sx - 2, sy - 4, 1, Math.round(4 + k * 10), '#b0141a');
        rect(ctx, sx + 1, sy - 4, 1, Math.round(3 + ((k + 0.4) % 1) * 12), '#b0141a');
      }
    } else if (p.k === 'horse') {
      rect(ctx, sx, sy - 5, 10, 4, '#cfc6b2');
      rect(ctx, sx + 1, sy - 1, 1, 1, '#cfc6b2');
      rect(ctx, sx + 8, sy - 1, 1, 1, '#cfc6b2');
      rect(ctx, sx + 8, sy - 9, 4, 4, '#cfc6b2');
      rect(ctx, sx + 10, sy - 8, 1, 1, '#0e0a0a');
      rect(ctx, sx + 22, sy - 2, 7, 2, '#e8e0d0');
      rect(ctx, sx + 30, sy - 3, 3, 3, '#e8e0d0');
    }
  }
  /* the gate of pikes over the bridge's exit */
  if (lk && lk.pikes && L.exit) {
    const ex = L.exit.x * T + 8 - camR.x,
      ey = L.exit.y * T - camR.y;
    for (const [o, s] of [
      [-14, 2],
      [0, 3],
      [14, 2],
    ]) {
      rect(ctx, Math.round(ex + o), Math.round(ey - 118), 1, 40, '#0e0a0a');
      ctx.fillStyle = '#0e0a0a';
      ctx.beginPath();
      ctx.arc(ex + o, ey - 120 - s, s + 1, 0, 7);
      ctx.fill();
    }
  }
}
after('drawHazards', 'world/regions', function (_) {
  drawRegionProps();
});

/* ---------- weather, in front of the world ---------- */
const WX = [...Array(160)].map((_, i) => ({ x: Math.random() * W, y: Math.random() * H, z: 0.3 + Math.random() * 0.7, s: Math.random() * 10 }));
function drawRegionWeather() {
  const lk = lookOf(L && L.def);
  if (!lk) return;
  const wx = lk.weather;
  for (const m of WX) {
    let x,
      y,
      col = null,
      w = 1,
      h = 1;
    if (wx === 'snow') {
      x = (((m.x - camR.x * m.z * 0.6 + Math.sin(time * 0.8 + m.s) * 10 + time * 12 * m.z) % W) + W) % W;
      y = (((m.y + time * 28 * m.z - camR.y * m.z * 0.6) % H) + H) % H;
      col = `rgba(236,234,228,${(0.35 + m.z * 0.5).toFixed(2)})`;
      w = h = m.z > 0.8 ? 2 : 1;
    } else if (wx === 'sand') {
      const k = storm();
      x = (((m.x - camR.x * m.z * 0.7 + time * (60 + k * 260) * m.z) % W) + W) % W;
      y = (((m.y + Math.sin(time * 3 + m.s) * 5 - camR.y * m.z * 0.5) % H) + H) % H;
      col = `rgba(216,205,176,${(0.15 + m.z * 0.25 + k * 0.3).toFixed(2)})`;
      w = m.z > 0.6 ? 3 : 2;
    } else if (wx === 'mist') {
      if (m.s > 4) continue;
      x = (((m.x - camR.x * m.z * 0.5 + time * 14 * m.z) % W) + W) % W;
      y = (((m.y + Math.sin(time * 0.5 + m.s) * 4 - camR.y * m.z * 0.3) % H) + H) % H;
      col = `rgba(243,238,226,${(0.08 + m.z * 0.12).toFixed(2)})`;
      w = 6;
    } else if (wx === 'marsh') {
      if (m.s > 6) continue;
      x = (((m.x - camR.x * m.z * 0.5 + Math.sin(time * 0.3 + m.s) * 20) % W) + W) % W;
      y = (((m.y + Math.sin(time * 0.7 + m.s) * 8 - camR.y * m.z * 0.3) % H) + H) % H;
      if (m.s < 0.5) {
        col = `rgba(169,180,108,${(0.4 + 0.4 * Math.sin(time * 2 + m.s * 9)).toFixed(2)})`;
      } else {
        col = 'rgba(62,90,44,.12)';
        w = 8;
        h = 2;
      }
    } else if (wx === 'chaff') {
      if (m.s > 5) continue;
      x = (((m.x - camR.x * m.z * 0.6 + time * 10 * m.z) % W) + W) % W;
      y = (((m.y + time * 6 * m.z + Math.sin(time * 2 + m.s) * 4 - camR.y * m.z * 0.4) % H) + H) % H;
      col = `rgba(226,166,92,${(0.2 + m.z * 0.3).toFixed(2)})`;
    } else if (wx === 'drip') {
      if (m.s > 3) continue;
      x = (((m.x - camR.x * m.z * 0.6) % W) + W) % W;
      y = (((m.y + time * 120 * m.z - camR.y * m.z * 0.6) % H) + H) % H;
      col = 'rgba(168,162,148,.35)';
      h = 3;
    } else if (wx === 'motes') {
      if (m.s > 4) continue;
      x = (((m.x - camR.x * m.z * 0.4 + Math.sin(time * 0.2 + m.s) * 12) % W) + W) % W;
      y = (((m.y + Math.sin(time * 0.3 + m.s) * 10 - camR.y * m.z * 0.3) % H) + H) % H;
      col = `rgba(232,212,160,${(0.06 + m.z * 0.12).toFixed(2)})`;
    } else if (wx === 'embers') {
      if (m.s > 5) continue;
      x = (((m.x - camR.x * m.z * 0.6 + Math.sin(time + m.s) * 8) % W) + W) % W;
      y = (((m.y - time * 22 * m.z - camR.y * m.z * 0.4) % H) + H) % H;
      col = `rgba(255,${100 + ((m.s * 20) | 0)},50,${(0.2 + m.z * 0.3).toFixed(2)})`;
    }
    if (col) {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }
  }
  /* fog banks hide the drops */
  if (lk.fogBanks) {
    for (let i = 0; i < 3; i++) {
      const fy = (L.h - 1 - i * 4.5) * T - camR.y;
      if (fy < -40 || fy > H + 60) continue;
      const a = 0.55 - i * 0.12;
      for (let x = 0; x < W; x += 2) {
        const yy = fy - 18 - 8 * Math.sin((x + camR.x * 0.9) / 37 + time * 0.4 + i);
        ctx.fillStyle = `rgba(184,189,192,${a.toFixed(2)})`;
        ctx.fillRect(x, Math.round(yy), 2, Math.max(0, Math.round(H - yy)));
      }
    }
  }
  if (wx === 'sand') {
    const k = storm();
    if (k > 0) {
      ctx.fillStyle = `rgba(216,205,176,${(k * 0.55).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}
after('render', 'world/regions', function (_) {
  if (L && lookOf(L.def)) drawRegionWeather();
});
around(
  'drawWeather',
  'world/regions',
  o =>
    function () {
      if (L && lookOf(L.def)) return;
      o();
    }
);

/* ---------- region mechanics ---------- */
let RG = { storm: 0, stormT: 18, rockT: 9, grabT: 4, bellT: 20, rocks: [] };
function storm() {
  return RG.storm;
}
after('loadLevel', 'world/regions', function (r, idx, opt) {
  RG = { storm: 0, stormT: rnd(14, 22), rockT: rnd(6, 10), grabT: rnd(2, 4), bellT: rnd(14, 26), rocks: [] };
});
function updRegion(dt) {
  const lk = lookOf(L && L.def);
  if (!lk || mode !== 'play') return;
  const look = L.def.look;
  if (look === 'ashes') {
    RG.stormT -= dt;
    if (RG.stormT <= 0 && RG.storm <= 0) {
      RG.stormOn = rnd(5, 8);
      RG.stormT = rnd(20, 30);
      toast('A sandstorm comes in off the salt.');
      AU.wind && AU.wind();
    }
    if (RG.stormOn > 0) {
      RG.stormOn -= dt;
      RG.storm = approach(RG.storm, 1, dt * 0.8);
      if (!P.dead && !P.onGround) P.vx += 40 * dt;
    } else RG.storm = approach(RG.storm, 0, dt * 0.5);
  }
  if (look === 'pass' && L.def.kind !== 'boss') {
    RG.rockT -= dt;
    if (RG.rockT <= 0 && !P.dead) {
      RG.rockT = rnd(5, 9);
      const x = P.x + P.vx * 0.6 + rnd(-30, 30);
      RG.rocks.push({ x, y: camR.y - 20, vy: 0, t: 0, warn: 0.9, gy: findFloor(x, P.y - 40) });
    }
  }
  for (const r of RG.rocks) {
    r.t += dt;
    if (r.t < r.warn) continue;
    r.vy += 900 * dt;
    r.y += r.vy * dt;
    if (!r.hit && Math.abs(P.x - r.x) < 9 && r.y > P.y - P.h && r.y < P.y + 4) {
      r.hit = 1;
      hurtPlayer(10 + diff() * 3, { x: r.x, hp: 0, dead: true });
    }
    if (r.y >= r.gy) {
      r.done = 1;
      dust(r.x, r.gy, 8);
      AU.slam();
      shake(Math.abs(P.x - r.x) < 120 ? 3 : 1);
    }
  }
  RG.rocks = RG.rocks.filter(r => !r.done && r.t < 6);
  if (look === 'fen' && !P.dead && P.dash <= 0) {
    const inW = tileAt(Math.floor(P.x / T), Math.floor((P.y - 4) / T)) === 4;
    if (inW) {
      RG.grabT -= dt;
      if (RG.grabT <= 0) {
        RG.grabT = rnd(3, 5.5);
        RG.grab = { x: P.x, t: 0 };
        P.vx *= 0.2;
        P.grabbed = 0.7;
        hurtPlayer(5 + diff() * 2, { x: P.x, hp: 0, dead: true });
        AU.noise(0.3, 300, 900, 2, 0.3, 'bandpass', 0.3);
        toast('Something under the water has your ankle. Roll free.');
      }
    }
  }
  if (P.grabbed > 0) {
    P.grabbed -= dt;
    if (P.dash > 0) P.grabbed = 0;
    else P.vx *= 0.5;
  }
  if (RG.grab) {
    RG.grab.t += dt;
    if (RG.grab.t > 0.9) RG.grab = null;
  }
  if (look === 'villages' || look === 'oldcity') {
    RG.bellT -= dt;
    if (RG.bellT <= 0) {
      RG.bellT = rnd(18, 34);
      if (AU.bell) AU.bell();
      else AU.tone('sine', 330, 330, 2, 0.06, 1.6);
    }
  }
}
after('update', 'world/regions', function (_, dt) {
  if (L) updRegion(dt);
});
function drawRegionHaz() {
  for (const r of RG.rocks) {
    const sx = r.x - camR.x;
    if (r.t < r.warn) {
      const a = 0.25 + 0.35 * Math.abs(Math.sin(r.t * 14));
      ectx.fillStyle = `rgba(20,20,24,${a.toFixed(2)})`;
      ectx.fillRect(Math.round(sx - 6), Math.round(r.gy - camR.y - 1), 12, 2);
    } else {
      rect(ctx, Math.round(sx - 4), Math.round(r.y - camR.y - 8), 8, 8, '#2a2e34');
      rect(ctx, Math.round(sx - 4), Math.round(r.y - camR.y - 8), 8, 1, '#7b848b');
    }
  }
  if (RG.grab) {
    const sx = RG.grab.x - camR.x,
      sy = P.y - camR.y,
      k = Math.min(1, RG.grab.t * 5) * (1 - Math.max(0, (RG.grab.t - 0.6) / 0.3));
    rect(ctx, Math.round(sx - 1), Math.round(sy - 10 * k), 2, Math.round(10 * k), '#a9b46c');
    for (let f = -2; f <= 2; f++) rect(ctx, Math.round(sx + f * 1.5), Math.round(sy - 10 * k - 3), 1, 3, '#a9b46c');
  }
}
after('drawHazards', 'world/regions', function (_) {
  drawRegionHaz();
});

/* ---------- background events ---------- */
around(
  'spawnBG',
  'world/regions',
  o =>
    function (type) {
      const N = ['riders', 'wound', 'wisps', 'vultures', 'sandstorm', 'rockfall', 'bells'];
      if (!N.includes(type)) return o(type);
      const e = { type, t: 0, dur: 6, x: rnd(60, W - 60), y: rnd(40, 140) };
      if (type === 'riders') {
        e.dur = rnd(7, 10);
        e.dir = R() < 0.5 ? 1 : -1;
        e.n = ri(2, 4);
        e.y = rnd(150, 175);
      } else if (type === 'vultures') {
        e.dur = rnd(8, 12);
        e.n = ri(2, 4);
        e.cx = rnd(80, W - 80);
        e.cy = rnd(30, 70);
      } else if (type === 'wisps') {
        e.dur = rnd(5, 8);
        e.n = ri(2, 4);
        e.y = rnd(120, 170);
      } else if (type === 'bells') {
        e.dur = 0.1;
        if (AU.bell) AU.bell();
      } else if (type === 'rockfall') {
        e.dur = 1.6;
        e.x = rnd(40, W - 40);
      } else if (type === 'wound') {
        e.dur = 2.4;
      } else if (type === 'sandstorm') {
        e.dur = 0.1;
        RG.stormT = Math.min(RG.stormT, 1);
      }
      bgev.push(e);
    }
);
after('drawBGEvents', 'world/regions', function (_) {
  for (const e of bgev) {
    const k = e.t / e.dur;
    if (e.type === 'riders') {
      for (let i = 0; i < e.n; i++) {
        const x = (e.dir > 0 ? -40 : W + 40) + e.dir * (W + 80) * k + i * -e.dir * 18,
          y = e.y + Math.sin(time * 16 + i) * 1;
        ctx.fillStyle = 'rgba(26,26,30,.55)';
        ctx.fillRect(Math.round(x), Math.round(y), 9, 4);
        ctx.fillRect(Math.round(x + (e.dir > 0 ? 7 : -1)), Math.round(y - 3), 3, 3);
        ctx.fillRect(Math.round(x + 3), Math.round(y - 6), 3, 4);
        ctx.fillRect(Math.round(x + 1), Math.round(y + 4), 1, 3);
        ctx.fillRect(Math.round(x + 7), Math.round(y + 4), 1, 3);
      }
    } else if (e.type === 'vultures') {
      for (let i = 0; i < e.n; i++) {
        const a = time * 0.6 + i * 2.1,
          x = e.cx + Math.cos(a) * 40,
          y = e.cy + Math.sin(a) * 12;
        ctx.fillStyle = 'rgba(42,33,28,.7)';
        ctx.fillRect(Math.round(x - 3), Math.round(y), 3, 1);
        ctx.fillRect(Math.round(x + 1), Math.round(y), 3, 1);
        ctx.fillRect(Math.round(x), Math.round(y + 1), 1, 1);
      }
    } else if (e.type === 'wisps') {
      for (let i = 0; i < e.n; i++) {
        const x = e.x + i * 30 + Math.sin(time * 0.7 + i) * 20,
          y = e.y + Math.sin(time + i * 2) * 6;
        const a = Math.sin(k * Math.PI);
        ectx.fillStyle = `rgba(169,200,108,${(0.5 * a).toFixed(2)})`;
        ectx.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
    } else if (e.type === 'rockfall') {
      ctx.fillStyle = 'rgba(42,46,52,.6)';
      for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(e.x + i * 3 - 6), Math.round(30 + k * 170 + i * 7), 2, 2);
    }
    /* 'wound' is quiet now: the red band across the top of the screen read as a flicker (BT, v24 notes) */
  }
});

/* ---------- sound: each region's ambience bed ---------- */
if (typeof AMB !== 'undefined') {
  const o = AMB.envNow.bind(AMB);
  AMB.envNow = function () {
    const lk = typeof L !== 'undefined' && L && L.def && L.def.look;
    if (!lk) return o();
    return (
      {
        meadow: 'ash',
        fen: 'water',
        ashes: 'ash',
        pass: 'ash',
        fort: 'war',
        villages: 'war',
        slums: 'debt',
        oldcity: 'debt',
        royal: 'bone',
        bridge: 'war',
      }[lk] || o()
    );
  };
}

/* ---------- the generator's stock foes, translated per region ----------
   Shafts, relic guards and wall ambushes call for wraiths, brutes and the Wall-Born; on the March and in the city
   those become the local equivalent. The Gilded Debtor stays (a fortune on legs is a fortune anywhere). */
const REMAP = {
  meadow: { wraith: 'crow', witch: 'crow', swarm: 'crow', brute: 'rider', knight: 'rider', lurker: 'scarecrow', hanged: 'scarecrow' },
  fen: { wraith: 'lantern', witch: 'lantern', swarm: 'lantern', brute: 'drowner', knight: 'drowner', lurker: 'drowner', hanged: 'drowner' },
  ashes: { wraith: 'saltwraith', witch: 'saltwraith', swarm: 'vulture', brute: 'buried', knight: 'rider', lurker: 'buried', hanged: 'buried' },
  pass: { wraith: 'harpy', witch: 'harpy', swarm: 'harpy', brute: 'footman', knight: 'footman', lurker: 'hermit', hanged: 'hermit' },
  fort: { wraith: 'archer', witch: 'archer', swarm: 'archer', brute: 'footman', knight: 'footman', lurker: 'pikeman', hanged: 'pikeman' },
  villages: { wraith: 'engineer', witch: 'engineer', swarm: 'villager', brute: 'footman', knight: 'footman', lurker: 'villager', hanged: 'villager' },
  slums: { wraith: 'rat', witch: 'plague', swarm: 'rat', brute: 'guard', knight: 'taker', lurker: 'cutpurse', hanged: 'beggar' },
  oldcity: {
    wraith: 'gargoyle',
    witch: 'gargoyle',
    swarm: 'gargoyle',
    brute: 'handknight',
    knight: 'handknight',
    lurker: 'cutpurse',
    hanged: 'bellman',
  },
  royal: { wraith: 'puppet', witch: 'puppet', swarm: 'puppet', brute: 'handknight', knight: 'handknight', lurker: 'servant', hanged: 'puppet' },
  bridge: { wraith: 'archer', witch: 'archer', swarm: 'archer', brute: 'handknight', knight: 'handknight', lurker: 'guard', hanged: 'guard' },
};
after('genLevel', 'world/regions', function (Lv, def, seed) {
  const m = def.look && REMAP[def.look];
  if (m && Lv.spawns)
    for (const s of Lv.spawns) {
      if (m[s.t]) {
        s.t = m[s.t];
        delete s.hang;
        delete s.ceil;
      }
    }
});
around(
  'mkEnemy',
  'world/regions',
  o =>
    function (s) {
      const m = L && L.def && L.def.look && REMAP[L.def.look];
      if (m && m[s.t]) {
        s = Object.assign({}, s, { t: m[s.t] });
        delete s.hang;
        delete s.ceil;
      }
      return o(s);
    }
);

/* ---------- who and what is alive in the scenery ---------- */
after('bakeLevel', 'world/regions', function (c, Lv) {
  const lk = lookOf(Lv.def);
  if (!lk) return;
  const look = Lv.def.look,
    flat = (x, y) => Lv.g[y][x] === 1 && Lv.g[y - 1] && Lv.g[y - 1][x] === 0 && Lv.g[y - 2] && Lv.g[y - 2][x] === 0;
  let last = -9;
  if (look === 'villages' || look === 'meadow')
    for (let x = 5; x < Lv.w - 5; x++)
      for (let y = 3; y < Lv.h; y++) {
        if (!flat(x, y) || !flat(x + 1, y) || x - last < (look === 'meadow' ? 13 : 5)) continue;
        const r = hsh(x * 17, y * 3);
        if (r < 0.62) continue;
        last = x;
        if (look === 'villages') Lv.props.push({ k: 'folk', x: x * T + 8, y: y * T, seed: r * 97, turn: 0 });
        else for (const [o, s] of [[4, 3], [14, 5], [21, 7]]) if (hsh(x + o, y) > 0.4) Lv.props.push({ k: 'crowfeed', x: x * T + o, y: y * T, seed: s });
      }
  if (look === 'oldcity')
    for (let x = 6; x < Lv.w - 6; x += ri(11, 17))
      for (let y = 4; y < Lv.h - 2; y++) {
        if (Lv.g[y][x] !== 0 || Lv.g[y + 1][x] !== 0 || (Lv.g[y + 2] && Lv.g[y + 2][x] !== 1)) continue;
        Lv.props.push({ k: 'portrait', x: x * T + 8, y: y * T - 6 });
        break;
      }
  if (look === 'bridge' && Lv.exit) Lv.props.push({ k: 'horse', x: Lv.exit.x * T - 60, y: Lv.exit.y * T });
});
