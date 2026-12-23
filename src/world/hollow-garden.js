'use strict';
/* ===== the Hollow Garden 虚ろの庭: a secret level =====
   After any level (not the Rope-House or the last battle) a reel rolls for a hidden door: 1 in 100.
   On a hit, the next level is the Hollow Garden instead: a porcelain-and-gold world under a cracked moon,
   with petals falling upward. Foes there have twice the life, hit twice as hard and give twice the XP.
   Its last chamber drops the Hollow Reliquary, whose rarity odds are fixed: always Unique or better, Abyssal 1 in 50.
   When it's cleared, the climb carries on to the level that would have come next.
   Testing: add ?secret=1 to the address and every roll hits.
   How it works: the garden is loaded at the index of the level you came from (so monster level, gold and
   drops scale as they would have), with that slot of LEVELS swapped for the garden's definition while it loads. */
const SECRET = { on: false, from: -1, seed: 4243, p: new URLSearchParams(location.search).get('secret') === '1' ? 1 : 0.01 };
const HOLLOW = {
  id: 'hollow',
  kind: 'dungeon',
  secret: 1,
  name: 'The Hollow Garden',
  jp: '虚ろの庭',
  act: 'Secret',
  pal: 'hollow',
  cols: 6,
  rows: 3,
  up: 0.45,
  env: 'hollow',
  enemies: { wraith: 3, ghoul: 2, penitent: 2, knight: 1.5, nun: 1.5, witch: 1.2, hound: 2, archer: 1.5, husk: 2, brute: 1 },
  packs: [
    { t: 'wraith', n: [4, 6] },
    { t: 'hound', n: [4, 6] },
    { t: 'knight', n: [2, 3] },
  ],
  packP: 0.5,
};
PALS.hollow = {
  sky: ['#02030a', '#13234c', '#0a1430'],
  shaft: 'rgba(170,215,255,',
  stone: ['#cfc8b6', '#d9d3c3', '#c3bba7', '#e3ddce'],
  mortar: '#a8842f',
  cap: '#f1ece0',
  hi: '#ffffff',
  amb: [0.6, 0.64, 0.76],
  motif: 'hollow',
};
EPIGRAPH.hollow = { k: '幽玄', r: 'yūgen', t: 'The grace of a thing too deep to see the bottom of.' };
LETTERS.hollow =
  "I dreamed of a white garden under a cracked moon. You were in it, mending something with gold. You looked up and didn't know me. Wake up.";
CW[4] = [0, 0, 0, 0, 98, 2]; // Unique guaranteed, Abyssal 1 in 50
CNAME[4] = 'The Hollow Reliquary';

/* ---------- loading: the garden takes the place of the level you came from ---------- */
around(
  'loadLevel',
  'world/hollow-garden',
  o =>
    function (idx, opt) {
      if (SECRET.on && idx !== SECRET.from) SECRET.on = false;
      const real = LEVELS[idx];
      const sec = SECRET.on && real && real.kind !== 'cabin';
      if (!sec) {
        U.uAlt.value = 0;
        return o(idx, opt);
      }
      opt = Object.assign({}, opt || {});
      opt.seed = (opt.seed || 0) + SECRET.seed;
      LEVELS[idx] = HOLLOW;
      try {
        o(idx, opt);
      } finally {
        LEVELS[idx] = real;
      }
      U.uAlt.value = 1;
      L.lanterns = (L.torches || []).map(t => ({ x: t.x * T + 8, y: t.y * T - 6, ph: t.x * 1.7 + t.y }));
      L.torches = [];
      $('#actTxt').textContent = 'Secret · foes ×2' + (typeof diffLabel === 'function' ? ' · ' + diffLabel() : '');
    }
);
/* twice as hard: every foe made while the garden is loaded */
after('mkEnemy', 'world/hollow-garden', function (e, s) {
  if (SECRET.on) {
    e.hp *= 2;
    e.maxhp *= 2;
    e.dmg *= 2;
    e.xp *= 2;
  }
});
around(
  'moodFor',
  'world/hollow-garden',
  o =>
    function (def) {
      return def && def.secret ? 'title' : o(def);
    }
);
around(
  'epigraph',
  'world/hollow-garden',
  o =>
    function (id) {
      return o(SECRET.on ? 'hollow' : id);
    }
);

before('toTitle', 'world/hollow-garden', function () {
  SECRET.on = false;
  U.uAlt.value = 0;
});

/* ---------- after a level: roll for the hidden door ---------- */
around(
  'nextLevel',
  'world/hollow-garden',
  o =>
    function () {
      if (SECRET.on) {
        SECRET.on = false;
        return o();
      } /* leaving the garden: on to the level that was next */
      const def = LEVELS[lvlIdx];
      const host = typeof COOP === 'undefined' || !COOP || NET.host;
      if (!def || def.kind === 'cabin' || def.id === 'count' || lvlIdx + 1 >= CABIN_IDX || !host) return o();
      const hit = Math.random() < SECRET.p;
      if (typeof COOP !== 'undefined' && COOP) bcast({ t: 'sroll', hit: hit ? 1 : 0 });
      showSecretRoll(hit, () => {
        if (hit) {
          enterSecret();
          return;
        }
        o();
        if (typeof COOP !== 'undefined' && COOP && mode === 'map')
          setTimeout(() => {
            if (COOP && mode === 'map' && !mapScr.hidden && mapScr._close) mapScr._close();
          }, 2600);
      });
    }
);
function enterSecret() {
  SECRET.on = true;
  SECRET.from = lvlIdx;
  goLevel(lvlIdx);
  toast('The Hollow Garden. Foes here have twice the life and hit twice as hard.');
  setTimeout(() => toast('A reliquary waits beyond the last chamber.'), 2600);
}

/* ---------- the roll ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = `
#srScr{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 45%,rgba(10,14,30,.9),rgba(2,2,5,.97) 70%);pointer-events:auto;cursor:pointer;transition:background .6s}
#srScr .srK{font-family:'Shippori Mincho',var(--fb);font-weight:800;font-size:calc(var(--u)*4.2);color:#cfd8ff;text-shadow:0 0 calc(var(--u)*1.4) rgba(140,180,255,.6);line-height:1}
#srScr .srT{font-family:var(--fd);font-size:calc(var(--u)*2.6);color:var(--bone);margin:calc(var(--u)*.5) 0 calc(var(--u)*.2)}
#srScr .srS{font-family:var(--fs);font-size:max(10px,calc(var(--u)*1.2));color:#8a8aa0;letter-spacing:.12em;margin-bottom:calc(var(--u)*1.4)}
#srScr .srS b{color:#9fe0ff;font-weight:400}
.srreel{position:relative;width:min(92%,calc(var(--u)*80));height:calc(var(--u)*11);overflow:hidden;border-top:1px solid #20243a;border-bottom:1px solid #20243a;background:#05060c}
.srstrip{position:absolute;left:0;top:0;height:100%;display:flex;gap:calc(var(--u)*.5);padding:calc(var(--u)*.6) 0;will-change:transform}
.srt{flex:none;width:calc(var(--u)*8.4);height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*.3);background:linear-gradient(#10121c,#0a0b12);border-bottom:3px solid #3a3e52;font-family:var(--fs);font-size:max(9px,calc(var(--u)*1));color:#6a6e84}
.srt i{font-style:normal;font-family:'Shippori Mincho',var(--fb);font-weight:800;font-size:calc(var(--u)*3);color:#4a4e64;line-height:1}
.srt.h{background:linear-gradient(#1a2440,#0c1226);border-bottom-color:#d4ac48;color:#e8eeff;box-shadow:inset 0 0 calc(var(--u)*2) rgba(140,200,255,.35)}
.srt.h i{color:#f4f6ff;text-shadow:0 0 calc(var(--u)*1) #9fe0ff,0 0 calc(var(--u)*.3) #fff}
.srt.won{outline:2px solid #fff;outline-offset:-2px}
.srmk{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#e8e0c8;box-shadow:0 0 calc(var(--u)*.8) rgba(255,240,200,.8);z-index:2}
#srScr .srR{font-family:var(--fd);font-size:calc(var(--u)*3);min-height:1.4em;margin-top:calc(var(--u)*1.2);color:#8a8aa0;text-align:center}
#srScr .srR small{display:block;font-family:var(--fs);font-size:.42em;letter-spacing:.1em;color:#9a9ab0}
#srScr.hit{background:radial-gradient(ellipse at 50% 45%,rgba(200,220,255,.5),rgba(10,14,30,.96) 70%)}
#srScr.hit .srR{color:#f4f6ff;text-shadow:0 0 calc(var(--u)*1.6) #9fe0ff}
#srScr .srX{position:absolute;right:calc(var(--u)*1.4);bottom:calc(var(--u)*1.2);font-family:var(--fs);font-size:max(10px,calc(var(--u)*1.05));color:#4a4e64;letter-spacing:.1em}
#srFlash{position:absolute;inset:0;z-index:41;pointer-events:none;background:#f6f8ff;opacity:0;transition:opacity .7s}
`;
  document.head.appendChild(st);
})();
let SROLL = null;
function showSecretRoll(hit, done) {
  if (SROLL) SROLL.end(true);
  const el = document.createElement('div');
  el.id = 'srScr';
  el.innerHTML = `<div class="srK">隠</div><div class="srT">A door that shouldn't be there?</div><div class="srS">The hidden door · <b>1 in 100</b></div>
    <div class="srreel"><div class="srstrip" id="srStrip"></div><div class="srmk"></div></div><div class="srR" id="srRes"></div><div class="srX">E · skip</div>`;
  stage.appendChild(el);
  const strip = el.querySelector('#srStrip'),
    N = 46,
    WI = 38,
    tiles = [];
  const tile = h => {
    const d = document.createElement('div');
    d.className = 'srt' + (h ? ' h' : '');
    d.innerHTML = h ? '<i>隠</i>???' : '<i>上</i>The way up';
    return d;
  };
  /* the strip shows the door now and then, and on a miss it sometimes stops one short of it */
  const near = !hit && R() < 0.55 ? WI + (R() < 0.5 ? 1 : -1) : -1;
  for (let i = 0; i < N; i++) {
    const h = i === WI ? hit : i === near ? true : Math.abs(i - WI) > 2 && R() < 0.06;
    const d = tile(h);
    strip.appendChild(d);
    tiles.push(d);
  }
  const reel = el.querySelector('.srreel'),
    reelW = reel.clientWidth,
    cw = tiles[1].offsetLeft - tiles[0].offsetLeft,
    tw = tiles[0].offsetWidth;
  const x0 = Math.max(0, 2 * cw - reelW / 2),
    target = WI * cw + (near > WI ? 0.72 : near >= 0 ? 0.28 : rnd(0.15, 0.85)) * tw - reelW / 2;
  const dur = RM ? 700 : 2600,
    t0 = performance.now();
  let li = -1,
    ended = false,
    landed = false,
    raf = 0;
  const res = el.querySelector('#srRes');
  const finish = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', key, true);
    el.remove();
    const f = $('#srFlash');
    if (f) f.remove();
    SROLL = null;
    if (done) done();
  };
  const land = () => {
    if (landed) return;
    landed = true;
    strip.style.transform = `translateX(${-target}px)`;
    tiles[WI].classList.add('won');
    if (hit) {
      el.classList.add('hit');
      res.innerHTML = '虚ろの庭 · The Hollow Garden<small>Foes ×2 · a reliquary at the end · Abyssal 1 in 100</small>';
      AU.perfect();
      AU.bell();
      AU.abyssStat && AU.abyssStat();
      shake(3);
      const fl = document.createElement('div');
      fl.id = 'srFlash';
      stage.appendChild(fl);
      setTimeout(() => {
        fl.style.opacity = '1';
      }, 1500);
      setTimeout(finish, RM ? 1200 : 2400);
    } else {
      res.innerHTML = '上 · The way up';
      AU.tone('sine', 220, 196, 0.5, 0.06, 0.4);
      setTimeout(finish, RM ? 400 : 900);
    }
  };
  const step = now => {
    const p = Math.min(1, (now - t0) / dur),
      e = 1 - Math.pow(1 - p, 4),
      x = x0 + (target - x0) * e;
    strip.style.transform = `translateX(${-x}px)`;
    const idx = Math.floor((x + reelW / 2) / cw);
    if (idx !== li) {
      li = idx;
      AU.tick();
    }
    if (p < 1) raf = requestAnimationFrame(step);
    else land();
  };
  const key = ev => {
    const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    if (k === 'e' || k === 'Enter' || k === ' ' || k === 'Escape') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (!landed) land();
      else finish();
    }
  };
  addEventListener('keydown', key, true);
  el.onclick = () => {
    if (!landed) land();
    else finish();
  };
  AU.spin && AU.spin();
  raf = requestAnimationFrame(step);
  SROLL = {
    end: quiet => {
      if (quiet) {
        done = null;
      }
      finish();
    },
  };
}

/* ---------- the Hollow Reliquary: fixed odds, its own look ---------- */
around(
  'oddsW',
  'world/hollow-garden',
  o =>
    function (w, mf) {
      return w === CW[4] ? w.slice() : o(w, mf);
    }
);
around(
  'playChestCine',
  'world/hollow-garden',
  o =>
    function (tier, rar, done) {
      if (tier !== 4) return o(tier, rar, done);
      const g2 = CHEST_GLOW[2];
      CHEST_GLOW[2] = CHEST_GLOW[4];
      try {
        return o(2, rar, done);
      } finally {
        CHEST_GLOW[2] = g2;
      }
    }
);
after('showCase', 'world/hollow-garden', function (_, tier, ilvl, win, onClose) {
  if (tier === 4) $('#caseSub').textContent = 'THE HOLLOW GARDEN · SECRET';
});
after('findInteract', 'world/hollow-garden', function (b) {
  if (b && b.o && b.o.tier === 4 && typeof b.txt === 'string') b.txt = b.txt.replace('undefined', 'The Hollow Reliquary');
});
around(
  'drawChest',
  'world/hollow-garden',
  o =>
    function (c, ch) {
      if (ch.tier !== 4) return o(c, ch);
      const op = ch.open;
      rect(c, -11, -13, 22, 13, '#a8a294');
      rect(c, -11, -13, 22, 1, '#d8d2c4');
      rect(c, -11, -2, 22, 2, '#5e5a52');
      rect(c, 9, -12, 2, 10, '#7e786c');
      rect(c, -11, -12, 1, 10, '#c4beb0');
      rect(c, -11, -8, 22, 2, '#c89a30');
      rect(c, -11, -8, 22, 1, '#f0cc68');
      rect(c, -7, -13, 2, 12, '#c89a30');
      rect(c, 5, -13, 2, 12, '#c89a30');
      rect(c, -8, -12, 1, 3, '#e0bc58');
      rect(c, -7, -10, 1, 2, '#e0bc58');
      rect(c, -6, -9, 2, 1, '#e0bc58');
      rect(c, 4, -6, 1, 3, '#e0bc58');
      rect(c, 5, -4, 2, 1, '#e0bc58');
      rect(c, 6, -3, 1, 2, '#e0bc58');
      rect(c, -11, -13, 2, 2, '#d4ac48');
      rect(c, 9, -13, 2, 2, '#d4ac48');
      rect(c, -11, -2, 2, 2, '#d4ac48');
      rect(c, 9, -2, 2, 2, '#d4ac48');
      if (!op) {
        rect(c, -12, -20, 24, 7, '#b4aea0');
        rect(c, -12, -20, 24, 1, '#e4dece');
        rect(c, -12, -14, 24, 1, '#5e5a52');
        rect(c, -7, -20, 2, 7, '#c89a30');
        rect(c, 5, -20, 2, 7, '#c89a30');
        rect(c, -3, -17, 6, 6, '#c89a30');
        rect(c, -2, -16, 4, 4, '#1a2a40');
        rect(c, -1, -15, 2, 2, '#7fe0ff');
      } else {
        rect(c, -12, -30, 24, 4, '#f3efe6');
        rect(c, -12, -30, 24, 1, '#ffffff');
        rect(c, -11, -13, 22, 2, '#0c1020');
      }
    }
);

/* ---------- the last chamber drops the reliquary instead of the usual one ---------- */
filter('finalCleared', 'world/hollow-garden', function (_, a) {
  if (!L || !L.def || !L.def.secret) return;
  const c = chests
    .slice()
    .reverse()
    .find(x => x.tier === 1 && x.falling);
  if (c) c.tier = 4;
  else chests.push({ x: (a.ox + RW / 2) * T, y: (a.oy + 1) * T, tier: 4, open: false, t: 0, falling: true, vy: 0, floorY: (a.oy + 14) * T });
  toast('Something white falls out of the moonlight.');
});


(function () {
  const petals = [];
  for (let i = 0; i < 90; i++) petals.push({ x: Math.random() * W, y: Math.random() * H, z: 0.3 + Math.random() * 0.7, s: Math.random() * 10 });
  around(
    'drawWeather',
    'world/hollow-garden',
    o =>
      function () {
        if (!L || L.env !== 'hollow') return o();
        for (const p of petals) {
          const x = (((p.x - camR.x * p.z * 0.5 + Math.sin(time * 0.8 + p.s) * 14 + time * 10 * p.z) % W) + W) % W,
            y = (((p.y - time * (14 + p.z * 22) - camR.y * p.z * 0.3) % H) + H) % H;
          const flip = Math.sin(time * 3 + p.s * 5);
          if (p.s > 9.2) {
            ectx.fillStyle = `rgba(255,220,130,${(0.35 + 0.35 * Math.sin(time * 4 + p.s * 7)).toFixed(2)})`;
            ectx.fillRect(x | 0, y | 0, 1, 1);
            continue;
          }
          ctx.fillStyle = p.s > 5 ? 'rgba(255,214,230,.85)' : 'rgba(255,255,255,.8)';
          ctx.fillRect(x | 0, y | 0, flip > 0 ? 2 : 1, 1);
        }
      }
  );
})();
filter('drawHazards', 'world/hollow-garden', function (_) {
  if (!L || !L.lanterns) return;
  for (const l of L.lanterns) {
    const bob = Math.sin(time * 1.4 + l.ph) * 3,
      sx = Math.round(l.x - camR.x),
      sy = Math.round(l.y - camR.y + bob);
    if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
    rect(ctx, sx, sy - 14, 1, 8, '#3a3a4a');
    rect(ctx, sx - 3, sy - 6, 7, 9, '#f4efe2');
    rect(ctx, sx - 3, sy - 6, 7, 1, '#c8402a');
    rect(ctx, sx - 3, sy + 2, 7, 1, '#c8402a');
    const fl = 0.7 + 0.3 * Math.sin(time * 6 + l.ph * 3);
    ectx.fillStyle = `rgba(190,235,255,${(0.45 * fl).toFixed(2)})`;
    ectx.fillRect(sx - 2, sy - 4, 5, 5);
    addLight(l.x, l.y + bob, 90, 0.9 * fl, 0.62, 0.85, 1);
  }
  for (const c of chests)
    if (c.tier === 4 && !c.open) {
      const gl = 0.5 + 0.5 * Math.sin(time * 2);
      addLight(c.x, c.y - 10, 70, 0.45 + gl * 0.25, 0.7, 0.9, 1);
      emisAt(c.x, c.y, 1, g => {
        g.fillStyle = `rgba(160,230,255,${(0.35 + gl * 0.45).toFixed(2)})`;
        g.fillRect(-1, -15, 2, 2);
        g.fillStyle = `rgba(255,215,120,${(0.12 + gl * 0.18).toFixed(2)})`;
        g.fillRect(-11, -8, 22, 1);
      });
      if (R() < 0.2)
        part({ x: c.x + rnd(-12, 12), y: c.y - rnd(0, 16), vx: 0, vy: -24, g: -8, life: 0.8, em: true, col: pick(['#e8fbff', '#ffe6a0']) });
    }
});
