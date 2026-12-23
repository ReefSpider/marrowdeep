'use strict';
/* ===== jackpot 大当たり (v22): good loot pays out like a pokie =====
   Every stat that lands High or better strikes a charm, and each one in the same reveal rings a step higher up the
   scale, so a run of good rolls climbs. When the reveal ends, the item is scored (rarity plus its Max and Abyssal
   grades) and the win is celebrated to match:
     1 Good      Rare-class        a three-note charm, sparkles off the tooltip
     2 Great     Legendary-class   a five-note run, coins burst from the tooltip, the screen's edge glows its colour
     3 Big win   Unique-class      a winged saint descends in a shaft of light behind the panel (祝), votive candles
                                   catch in a sweep along the foot of the screen, feathers fall, the bell trill
     4 Jackpot   any Abyssal       a horned demon rises, its eyes open red into violet and its jaw roars (魔); red veins
                                   crawl in from the edges, embers rise, the candles burn red and violet, drums
   World drops (mid-fight) top out at Great unless Abyssal. The Gallows Wheel pays out the same way.
   No full-screen flashes (see v12): the edge glow breathes slowly, the bulbs are small. Reduced motion or the pause
   menu's "Big-win effects" switch keeps the sounds and drops the screen effects. */
const JP = { streak: 0, raf: 0, fx: [], coins: [], bulbs: null, glow: null };
const JP_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31]; // major pentatonic, semitones
const JP_BASE = 784; // G5
const jpOn = () => !RM && SETTINGS.wins !== false;

/* ---------- sound ---------- */
/* a struck charm: inharmonic bell partials, bright attack, short ring */
AU.charm = function (f, v, delay) {
  if (!this.c) return;
  const c = this.c,
    t = c.currentTime + (delay || 0);
  for (const [m, a, d] of [
    [1, 1, 1.1],
    [2.76, 0.32, 0.5],
    [5.4, 0.14, 0.26],
    [8.93, 0.06, 0.15],
  ]) {
    if (f * m > 18000) continue; /* nobody hears it */
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f * m;
    const g = c.createGain(),
      dur = d * (1 + v);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * a * 0.5), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    this.out(g, 0.35);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
};
AU.clink = function (delay, v) {
  const p = 0.85 + Math.random() * 0.4;
  this.tone('square', 2637 * p, 2637 * p, 0.05, 0.035 * (v || 1), 0.3, delay);
  this.tone('sine', 3951 * p, 3900 * p, 0.18, 0.05 * (v || 1), 0.4, (delay || 0) + 0.02);
};
const jpNote = i => JP_BASE * Math.pow(2, JP_SCALE[clamp(i, 0, JP_SCALE.length - 1)] / 12);
function jpArp(from, n, gap, v, delay) {
  for (let i = 0; i < n; i++) AU.charm(jpNote(from + i), v, (delay || 0) + i * gap);
}
/* the pokie bell: two charms alternating fast, getting louder, then a held chord */
function jpTrill(dur, v, root, delay) {
  const d0 = delay || 0,
    n = Math.round(dur * 14);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    AU.charm(jpNote(root + (i % 2 ? 2 : 0)), v * (0.35 + 0.65 * k), d0 + i / 14);
  }
  [0, 2, 4].forEach(s => AU.charm(jpNote(root + s + 5), v, d0 + dur + 0.02));
}
function jpCoins(n, span, v, delay) {
  for (let i = 0; i < n; i++) AU.clink((delay || 0) + Math.pow(i / n, 1.4) * span + Math.random() * 0.03, v);
}

/* ---------- scoring ---------- */
function jpTier(it) {
  if (!it) return 0;
  const aff = it.aff || [];
  const nMax = aff.filter(a => a.g === 3).length,
    nAby = aff.filter(a => a.g === 4).length,
    nHi = aff.filter(a => a.g === 2).length;
  if (it.rarity === 5 || nAby) return 4;
  const s = [0, 0, 1, 2, 3, 4][it.rarity] + nMax * 0.75 + nHi * 0.15;
  return s >= 3 ? 3 : s >= 2 ? 2 : s >= 1 ? 1 : 0;
}

/* each good stat as it lands: the charm climbs with the streak */
JP.stat = function (g, fast, rowEl) {
  if (g < 2) return;
  this.streak++;
  const step = this.streak - 1 + (g === 3 ? 2 : g === 4 ? 4 : 0),
    v = fast ? 0.32 : 0.45;
  AU.charm(jpNote(step), v);
  if (g >= 3) AU.charm(jpNote(step + 2), v * 0.8, 0.07);
  if (g === 4) AU.charm(jpNote(step + 4), v * 0.9, 0.14);
  if (rowEl && jpOn()) {
    rowEl.classList.remove('jpg');
    void rowEl.offsetWidth;
    rowEl.classList.add('jpg');
    if (g >= 3) jpSparks(rowEl, g === 4 ? 14 : 7, g === 4 ? '#ff4a3d' : '#ffcf6a');
  }
};

/* the payout, once the whole item is revealed */
JP.win = function (it, ctx, box) {
  const t = jpTier(it);
  if (!t) return;
  const drop = ctx === 'drop',
    v = drop ? 0.38 : 0.5,
    col = RCOL[it.rarity] || '#ffcf6a';
  const vt = drop ? (t === 4 ? 3 : Math.min(t, 2)) : t; // what the screen does
  if (t === 1) {
    jpArp(this.streak + 1, 3, 0.07, v);
    AU.coin();
  }
  if (t === 2) {
    jpArp(this.streak + 1, 5, 0.06, v);
    jpCoins(8, 0.7, 0.8, 0.25);
  }
  if (t === 3) {
    jpArp(3, 6, 0.05, v);
    jpTrill(drop ? 0.7 : 1.4, v, 5, 0.32);
    jpCoins(drop ? 10 : 26, drop ? 1 : 2.2, 0.9, 0.5);
    AU.taiko && AU.taiko(1.1);
  }
  if (t === 4) {
    jpArp(3, 8, 0.045, v);
    jpTrill(drop ? 1.1 : 2.6, v * 1.1, 7, 0.4);
    jpCoins(drop ? 16 : 44, drop ? 1.4 : 3.4, 1, 0.6);
    if (AU.taiko) {
      AU.taiko(1.3);
      AU.taiko(1.2, AU.c && AU.c.currentTime + 0.45, 0.8);
      AU.taiko(1.4, AU.c && AU.c.currentTime + 0.9, 0.7);
    }
    AU.tone('sine', 41, 30, 2.4, 0.6, 0.8, 0.4);
  }
  if (!jpOn()) return;
  const ab = t === 4;
  if (vt >= 1 && box) jpSparks(box, vt >= 2 ? 16 : 10, ab ? '#ff4a3d' : col);
  if (vt >= 2) {
    jpBurst(box, vt >= 3 ? 40 : 22, ab);
    jpGlow(ab ? '#a8141a' : col, vt >= 3 ? 2.4 : 1.5);
  }
  if (vt >= 3) {
    jpBulbs(ab ? 4.4 : 3.6, ab);
    if (ab) jpRain(90, ab);
    if (!drop || ab) {
      jpApparition(ab ? 'demon' : 'saint', box, ab ? 4.0 : 3.6, drop);
      if (ab)
        setTimeout(() => {
          AU.roar();
          AU.slam();
          shake(drop ? 3 : 6);
        }, 1700);
      else {
        AU.bell && AU.bell();
        shake(2);
      }
    }
  }
  if (t >= 3 && typeof MUS !== 'undefined' && MUS.out && AU.c) {
    const c = AU.c.currentTime;
    MUS.out.gain.setTargetAtTime(0.3, c, 0.1);
    MUS.out.gain.setTargetAtTime(0.9, c + (ab ? 4.5 : 3), 1);
  }
};

/* the Gallows Wheel pays the same way: by how many times the bet came back */
JP.cash = function (mult, sym) {
  const t = sym === 'crown' ? 4 : mult >= 40 ? 3 : mult >= 10 ? 2 : 1;
  const fake = { rarity: [0, 2, 3, 4, 5][t], aff: [] };
  this.streak = 0;
  this.win(fake, 'wheel', $('#slCab') || null);
};

/* ---------- screen effects ---------- */
function jpLayer() {
  let el = $('#jpfx');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'jpfx';
  stage.appendChild(el);
  const c = document.createElement('canvas');
  c.id = 'jpcv';
  el.appendChild(c);
  return el;
}
function jpCss() {
  if ($('#jpCss')) return;
  const st = document.createElement('style');
  st.id = 'jpCss';
  st.textContent = `
#jpfx{position:absolute;inset:0;pointer-events:none;z-index:95;overflow:hidden}
#jpcv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}
#jpfx .spk{position:absolute;width:calc(var(--u)*.5);height:calc(var(--u)*.5);background:var(--c);box-shadow:0 0 calc(var(--u)*.6) var(--c);animation:jpSpk .75s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes jpSpk{0%{transform:translate(0,0) scale(1.3);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
#jpfx .glow{position:absolute;inset:0;box-shadow:inset 0 0 calc(var(--u)*7) calc(var(--u)*1.2) var(--c);opacity:0;animation:jpGlow var(--d) ease-in-out forwards}
@keyframes jpGlow{0%{opacity:0}25%{opacity:.85}55%{opacity:.5}75%{opacity:.7}100%{opacity:0}}
#jpap{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;z-index:-1;pointer-events:none}
.jpdim{transition:opacity .5s;opacity:.12!important}
.jpg{animation:jpRow .7s ease-out}
@keyframes jpRow{0%{box-shadow:0 0 0 0 rgba(255,207,106,0)}25%{box-shadow:0 0 calc(var(--u)*1.2) calc(var(--u)*.2) rgba(255,207,106,.75)}100%{box-shadow:0 0 0 0 rgba(255,207,106,0)}}
@media (prefers-reduced-motion: reduce){.jpg{animation:none}}`;
  document.head.appendChild(st);
}
function jpRect(el) {
  const s = stage.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, sw: s.width, sh: s.height };
}
function jpSparks(el, n, col) {
  jpCss();
  const L = jpLayer(),
    r = jpRect(el);
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = 'spk';
    const side = i % 4,
      x = side === 0 ? r.x + Math.random() * r.w : side === 1 ? r.x + r.w : side === 2 ? r.x + Math.random() * r.w : r.x,
      y = side === 0 ? r.y : side === 1 ? r.y + Math.random() * r.h : side === 2 ? r.y + r.h : r.y + Math.random() * r.h;
    const a = Math.atan2(y - (r.y + r.h / 2), x - (r.x + r.w / 2)) + (Math.random() - 0.5) * 0.6,
      dist = 20 + Math.random() * 50;
    d.style.cssText = `left:${x}px;top:${y}px;--c:${col};--dx:${Math.cos(a) * dist}px;--dy:${Math.sin(a) * dist}px;animation-delay:${Math.random() * 0.15}s`;
    L.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }
}
function jpGlow(col, dur) {
  jpCss();
  const L = jpLayer();
  const d = document.createElement('div');
  d.className = 'glow';
  d.style.cssText = `--c:${col};--d:${dur}s`;
  L.appendChild(d);
  setTimeout(() => d.remove(), dur * 1000 + 50);
}
/* coins and candles share one canvas on the game's own grid, so they sit with the art */
function jpCanvas() {
  jpCss();
  const L = jpLayer(),
    c = $('#jpcv');
  if (c.width !== W * RES) {
    c.width = W * RES;
    c.height = H * RES;
  }
  return { width: W, height: H };
}
function jpBurst(el, n, ab) {
  const c = jpCanvas();
  const r = el ? jpRect(el) : { x: c.width, y: c.height * 0.4, w: 0, h: 0, sw: 1, sh: 1 };
  const k = c.width / (r.sw || stage.clientWidth || 1);
  const cx = (r.x + r.w / 2) * k,
    cy = (r.y + r.h * 0.35) * k;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4,
      sp = 90 + Math.random() * 170;
    JP.coins.push({
      x: cx + (Math.random() - 0.5) * r.w * k * 0.6,
      y: cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      ph: Math.random() * 6,
      ab,
      life: 1.6 + Math.random() * 0.6,
    });
  }
  jpRun();
}
function jpRain(n, ab) {
  const c = jpCanvas();
  for (let i = 0; i < n; i++)
    JP.coins.push(
      ab
        ? {
            x: Math.random() * c.width,
            y: c.height + 4 + Math.random() * c.height * 0.8,
            vx: (Math.random() - 0.5) * 16,
            vy: -(40 + Math.random() * 70),
            ph: Math.random() * 6,
            ab,
            life: 6,
            rise: 1,
          }
        : {
            x: Math.random() * c.width,
            y: -8 - Math.random() * c.height * 0.9,
            vx: (Math.random() - 0.5) * 20,
            vy: 60 + Math.random() * 80,
            ph: Math.random() * 6,
            ab,
            life: 6,
            rain: 1,
          }
    );
  jpRun();
}
function jpBulbs(dur, ab) {
  JP.bulbs = { t: 0, dur, ab };
  jpRun();
}

/* ---------- the apparitions (the figures themselves are in art/figures/visions.js) ----------
   A big win brings down a winged saint in a shaft of light (祝, blessed); the abyss sends up a horned demon whose eyes
   open and whose jaw roars (魔). In a chest or the wheel they are drawn behind the panel, so the stats stay readable;
   the reel above dims while they're there. Laid out on a page of 320×180, drawn at the game's own pixel. */
const JPS = 3; /* pixels to one unit of that page */
function jpApparition(kind, box, D, faint) {
  jpCss();
  const host = box && box.closest ? box.closest('.screen') : null;
  const cv = document.createElement('canvas');
  cv.width = 320 * JPS;
  cv.height = 180 * JPS;
  cv.id = 'jpap';
  const dimmed = [];
  $('#jpap') && $('#jpap').remove();
  const tok = (JP.apTok = (JP.apTok || 0) + 1);
  const front = kind === 'demon';
  if (front && host) {
    cv.style.zIndex = '5';
    host.appendChild(cv);
  } else if (host) {
    host.style.isolation = 'isolate';
    host.insertBefore(cv, host.firstChild);
    for (const s of ['#reel', '#odds', '#caseName', '#caseSub']) {
      const e = host.querySelector(s);
      if (e) {
        e.classList.add('jpdim');
        dimmed.push(e);
      }
    }
  } else {
    cv.style.zIndex = '0';
    jpLayer().insertBefore(cv, $('#jpcv'));
  }
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  const t0 = performance.now(),
    ps = [],
    rg = mulberry((Math.random() * 1e9) >>> 0);
  const veins = [];
  if (kind === 'demon')
    for (let i = 0; i < 14; i++) {
      const side = i % 4;
      let x = side === 1 ? 320 : side === 3 ? 0 : rg() * 320,
        y = side === 0 ? 0 : side === 2 ? 180 : rg() * 180;
      const pts = [[x, y]];
      let ang = Math.atan2(90 - y, 160 - x);
      for (let k = 0; k < 9; k++) {
        ang += (rg() - 0.5) * 0.9;
        x += Math.cos(ang) * (7 + rg() * 7);
        y += Math.sin(ang) * (7 + rg() * 7);
        pts.push([x, y]);
      }
      veins.push({ pts, d: rg() * 0.5 });
    }
  const step = now => {
    const t = JP.freezeAt != null ? JP.freezeAt : (now - t0) / 1000;
    if (t > D || !cv.isConnected) {
      cv.remove();
      if (JP.apTok === tok) {
        dimmed.forEach(e => e.classList.remove('jpdim'));
        if (host) host.style.isolation = '';
      }
      return;
    }
    g.setTransform(JPS, 0, 0, JPS, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, 320, 180);
    const a = clamp(Math.min(t / 0.35, (D - t) / 0.8), 0, 1) * (faint ? 0.75 : 1);
    (kind === 'demon' ? jpDemon : jpSaint)(g, t, a, ps, faint, veins, rg, D);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* a figure is modelled again twenty times a second and shown every frame. x, y: where its 0,0 goes; S: pixels to its unit */
function jpFigure(ps, key, t, w, h, ox, oy, S, fn) {
  const m = ps[key] || (ps[key] = {}),
    n = Math.floor(t * 20);
  if (!m.cv) {
    m.cv = document.createElement('canvas');
    m.cv.width = w;
    m.cv.height = h;
    m.g = m.cv.getContext('2d');
  }
  if (m.n !== n) {
    m.n = n;
    m.g.setTransform(1, 0, 0, 1, 0, 0);
    m.g.clearRect(0, 0, w, h);
    m.g.setTransform(S, 0, 0, S, ox, oy);
    fn(m.g);
  }
  return m.cv;
}
const jpPut = (g, cv, x, y) => {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(cv, Math.round(x), Math.round(y));
  g.restore();
};
/* things that float: { x, y, vx, vy, l (seconds left), c, k: 'feather' | 'mote' | 'ember' } */
function jpFloat(g, t, a, ps) {
  for (const p of ps) {
    p.l -= 1 / 60;
    p.x += p.vx / 60 + (p.k === 'feather' ? Math.sin(t * 2.4 + p.s) * 0.22 : 0);
    p.y += p.vy / 60;
    if (p.l <= 0) continue;
    g.globalAlpha = a * Math.min(1, p.l);
    if (p.k === 'feather') {
      /* it rocks as it falls */
      const b = Math.sin(t * 2.4 + p.s) * 0.9,
        c = Math.cos(b) * 2.6,
        d = Math.sin(b) * 2.6;
      pxPoly(g, '#8f836c', [[p.x - c, p.y - d], [p.x - d * 0.35, p.y + c * 0.35 + 0.4], [p.x + c, p.y + d], [p.x + d * 0.35, p.y - c * 0.35]]);
      pxPoly(g, p.c, [[p.x - c, p.y - d], [p.x, p.y], [p.x + c, p.y + d], [p.x + d * 0.35, p.y - c * 0.35]]);
    } else {
      g.fillStyle = p.c;
      const w = p.k === 'ember' ? 0.67 : 0.5;
      g.fillRect(Math.round(p.x * 3) / 3, Math.round(p.y * 3) / 3, w, p.k === 'ember' ? 1.3 : w);
    }
  }
  for (let i = ps.length - 1; i >= 0; i--) if (ps[i].l <= 0) ps.splice(i, 1);
  g.globalAlpha = 1;
}
function jpVerdict(g, ch, col, x, k, a) {
  if (k <= 0) return;
  g.globalAlpha = a * k;
  g.fillStyle = '#0d0709';
  g.font = `bold ${Math.round(52 * (1.35 - 0.35 * k))}px "Shippori Mincho",serif`;
  g.textAlign = 'center';
  for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(ch, x + i, 104 + j);
  g.fillStyle = col;
  g.fillText(ch, x, 104);
  g.globalAlpha = 1;
}
function jpSaint(g, t, a, ps, faint) {
  const drop = Math.pow(1 - clamp(t / 1.1, 0, 1), 3),
    cx = 160,
    hy = 58 - 70 * drop;
  if (!faint) {
    const vg = g.createRadialGradient(160, 80, 40, 160, 90, 210);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(0,0,0,${(0.7 * a).toFixed(2)})`);
    g.fillStyle = vg;
    g.fillRect(0, 0, 320, 180);
  }
  /* the shaft of light it comes down in: threads of it, each with its own flicker */
  const f = Math.floor(t * 14);
  for (let i = -15; i <= 15; i++) {
    const k = i / 15,
      h = Brush.H(i + 40, 3),
      fl = 0.75 + 0.25 * Brush.H(i + 40, f);
    g.globalAlpha = a * fl * (0.34 - 0.26 * Math.abs(k)) * (0.5 + 0.7 * h);
    pxPoly(g, h > 0.7 ? '#fff0c4' : '#e8bc70', [[cx + k * 15, 0], [cx + k * 15 + 1.4, 0], [cx + k * 62 + 3.4, 180], [cx + k * 62 - 1, 180]]);
  }
  const glow = clamp((t - 0.3) / 0.6, 0, 1),
    hg = g.createRadialGradient(cx, hy, 3, cx, hy, 52 * glow + 1);
  g.globalAlpha = a;
  hg.addColorStop(0, 'rgba(255,238,190,.6)');
  hg.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = hg;
  g.fillRect(cx - 54, hy - 54, 108, 108);
  const u = clamp((t - 0.25) / 1.1, 0, 1),
    S = 5.6,
    cv = jpFigure(ps, 'saint', t, 640, 420, 320, 330, S, q => Visions.saint(q, t, 1 - Math.pow(1 - u, 3), 1 - Math.pow(1 - clamp((t - 0.5) / 0.9, 0, 1), 2), clamp((t - 1.1) / 1.3, 0, 1)));
  jpPut(g, cv, cx * JPS - 320, hy * JPS - (330 - 32.4 * S) + Math.sin(t * 1.9) * 3);
  g.globalAlpha = 1;
  if (t < 2.9 && Math.random() < 0.55)
    ps.push(Math.random() < 0.45 ? { k: 'feather', s: Math.random() * 6, x: cx + rnd(-86, 86), y: hy + rnd(-20, 14), vx: rnd(-4, 4), vy: rnd(13, 24), l: 3, c: '#efe6d0' } : { k: 'mote', x: cx + rnd(-60, 60), y: hy + rnd(-30, 30), vx: rnd(-5, 5), vy: rnd(6, 18), l: 2.4, c: '#ffe08a' });
  jpFloat(g, t, a, ps);
  jpVerdict(g, '祝', '#ffd27a', 268, clamp((t - 0.7) / 0.4, 0, 1), a * 0.95);
}
function jpDemon(g, t, a, ps, faint, veins, rg, D) {
  const rise = 1 - Math.pow(1 - clamp((t - 0.2) / 1.3, 0, 1), 3),
    sink = Math.pow(clamp((t - (D - 1.1)) / 1, 0, 1), 2),
    cx = 160,
    cy = 270 - 158 * rise + 170 * sink;
  if (!faint) {
    g.fillStyle = `rgba(14,0,4,${(0.62 * a * (1 - sink)).toFixed(2)})`;
    g.fillRect(0, 0, 320, 180);
    const vg = g.createRadialGradient(160, 100, 40, 160, 96, 200);
    vg.addColorStop(0, `rgba(120,14,12,${(0.5 * a * rise).toFixed(2)})`);
    vg.addColorStop(0.45, `rgba(50,2,8,${(0.4 * a).toFixed(2)})`);
    vg.addColorStop(1, `rgba(70,0,10,${(0.8 * a).toFixed(2)})`);
    g.fillStyle = vg;
    g.fillRect(0, 0, 320, 180);
  }
  /* veins of red crawl in from the edges */
  g.globalAlpha = a;
  for (const v of veins) {
    const gr = Math.floor(clamp((t - v.d) / 1.4, 0, 1) * (v.pts.length - 1));
    for (let k = 1; k <= gr; k++) {
      Brush.seg(g, '#3e0509', ...v.pts[k - 1], ...v.pts[k], 1.5);
      Brush.seg(g, '#9a1016', ...v.pts[k - 1], ...v.pts[k], 0.5);
    }
    const tip = v.pts[gr];
    Brush.seg(g, Math.sin(t * 9 + v.d * 20) > 0 ? '#ff4a3d' : '#b04aff', ...tip, ...tip, 1);
  }
  /* the eyes open, red into violet; then it roars */
  const open = clamp((t - 1.1) / 0.4, 0, 1),
    roar = t < 1.7 ? 0 : clamp((t - 1.7) / 0.18, 0, 1) * clamp(1 - (t - 3.1) / 0.6, 0, 1),
    violet = Math.sin(t * 2.6) > 0 ? 0 : 1,
    S = 6.4,
    jit = roar > 0.4 ? [(Math.random() - 0.5) * 5 * roar, (Math.random() - 0.5) * 5 * roar] : [0, 0],
    cv = jpFigure(ps, 'demon', t, 960, 760, 480, 340, S, q => {
      Visions.demon(q, t, open, roar, violet);
      if (t > 0.9) Visions.claws(q, t, 1 - Math.pow(1 - clamp((t - 0.9) / 0.4, 0, 1), 3));
    });
  if (open > 0)
    for (const s of [-1, 1]) {
      const ex = cx + (s * 5 * S) / JPS,
        ey = cy - (5.5 * S) / JPS,
        eg = g.createRadialGradient(ex, ey, 1, ex, ey, 30);
      eg.addColorStop(0, violet ? `rgba(190,70,255,${0.5 * open})` : `rgba(255,60,40,${0.55 * open})`);
      eg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = eg;
      g.fillRect(ex - 30, ey - 30, 60, 60);
    }
  jpPut(g, cv, cx * JPS - 480 + jit[0], cy * JPS - 340 + jit[1]);
  /* its breath */
  if (roar > 0.5)
    for (let i = 0; i < 4; i++) ps.push({ k: 'ember', x: cx + rnd(-10, 10), y: cy + 34, vx: rnd(-90, 90), vy: rnd(-50, 40), l: 0.9, c: pick(['#ff7a3a', '#ffb060', '#ff3a2a']) });
  if (Math.random() < 0.8) ps.push({ k: 'ember', x: cx + rnd(-150, 150), y: 184, vx: rnd(-8, 8), vy: rnd(-70, -28), l: 3, c: Math.random() < 0.5 ? '#ff4a3d' : '#b04aff' });
  jpFloat(g, t, a, ps);
  jpVerdict(g, '魔', '#c8161c', 44, clamp((t - 1.8) / 0.3, 0, 1), a * 0.95);
}

function jpRun() {
  if (JP.raf) return;
  let last = performance.now();
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const c = $('#jpcv');
    if (!c) {
      JP.raf = 0;
      return;
    }
    const g = c.getContext('2d'),
      w = W,
      h = H;
    g.setTransform(RES, 0, 0, RES, 0, 0);
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, w, h);
    /* votive candles along the foot of the screen: they catch one after another in a sweep, back and forth, then
       burn together and gutter out. In the abyss the flames turn red and violet. (The pokie's chasing lights, in wax.) */
    const B = JP.bulbs;
    if (B) {
      B.t += dt;
      const sp = 14,
        n = Math.ceil(w / sp),
        fade = Math.min(1, (B.dur - B.t) / 0.6, B.t / 0.2),
        sweep = B.t * 24;
      for (let i = 0; i < n; i++) {
        const x = i * sp + 6.5,
          k = (i * 7) % 3,
          y = h + 0.5 - (6 + k * 1.8);
        g.globalAlpha = fade;
        Bits.put(g, Bits.candle(k), x, h + 0.5);
        const pos = sweep % (2 * n),
          head = pos < n ? pos : 2 * n - pos,
          lit = B.t > B.dur * 0.55 || Math.abs(i - head) < 3.5 || (i * 13 + ((B.t * 6) | 0)) % 11 === 0;
        if (!lit) continue;
        const f = Math.sin(B.t * 17 + i * 2.3),
          fh = 4.6 + f * 0.9,
          lean = Math.sin(B.t * 5 + i) * 0.7,
          [c0, c1, c2] = B.ab ? (i % 2 ? ['#a01a14', '#ff5a3c', '#ffd0b0'] : ['#5a1c96', '#b860ff', '#f0d0ff']) : ['#c8641e', '#ffb04a', '#fff3c4'];
        g.globalAlpha = fade * 0.16;
        g.fillStyle = c1;
        for (const r of [7, 5, 3]) g.fillRect(x - r, y - 3 - r * 0.8, r * 2, r * 1.6);
        g.globalAlpha = fade;
        for (const [col, wd, l] of [[c0, 1.8, fh], [c1, 1.2, fh * 0.78], [c2, 0.6, fh * 0.45]]) pxPoly(g, col, [[x - wd * 0.6, y], [x - wd, y - l * 0.35], [x + lean, y - l], [x + wd, y - l * 0.35], [x + wd * 0.6, y]]);
      }
      g.globalAlpha = 1;
      if (B.t > B.dur) JP.bulbs = null;
    }
    /* coins: pixel discs that spin (their width breathes) and bounce once off the floor */
    for (const q of JP.coins) {
      q.life -= dt;
      q.vy += (q.rise ? -10 : q.rain ? 60 : 420) * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.ph += dt * 9;
      if (!q.rain && q.y > h - 6 && q.vy > 0) {
        q.y = h - 6;
        q.vy *= -0.35;
        q.vx *= 0.6;
      }
      if (q.rise) {
        g.globalAlpha = Math.min(1, q.life / 0.4) * (Math.sin(q.ph * 2) > -0.6 ? 1 : 0.3);
        g.fillStyle = Math.sin(q.ph * 0.7) > 0 ? '#ff4a3d' : '#b04aff';
        g.fillRect(Math.round(q.x), Math.round(q.y), 1, 2);
        continue;
      }
      const wd = Math.max(1, Math.round(Math.abs(Math.cos(q.ph)) * 5)),
        X = Math.round(q.x - wd / 2),
        Y = Math.round(q.y) - 3,
        C = q.ab ? ['#3a0a12', '#8a1c2a', '#d84050', '#ffa0a8'] : ['#3a2408', '#a87420', '#e0ac44', '#fff0b0'];
      g.globalAlpha = Math.min(1, q.life / 0.4);
      g.fillStyle = C[0];
      g.fillRect(X - 1, Y, wd + 2, 5);
      g.fillRect(X, Y - 1, wd, 7);
      g.fillStyle = C[Math.cos(q.ph) > 0 ? 2 : 1];
      g.fillRect(X, Y, wd, 5);
      if (wd > 2) {
        g.fillStyle = C[1];
        g.fillRect(X + wd - 1, Y + 1, 1, 4);
        g.fillStyle = C[3];
        g.fillRect(X, Y, 1, 2);
      }
    }
    g.globalAlpha = 1;
    JP.coins = JP.coins.filter(q => q.life > 0 && q.y < h + 10 + (q.rise ? h : 0) && q.y > -30);
    if (JP.bulbs || JP.coins.length) JP.raf = requestAnimationFrame(step);
    else {
      JP.raf = 0;
      g.clearRect(0, 0, w, h);
    }
  };
  JP.raf = requestAnimationFrame(step);
}

/* ---------- hooks ---------- */
around(
  'statReel',
  'loot/jackpot',
  o =>
    function (it, box, done, opt) {
      JP.streak = 0;
      const fast = !!(opt && opt.fast);
      return o(
        it,
        box,
        function () {
          try {
            JP.win(it, fast ? 'drop' : 'chest', box);
          } catch (e) {
            console.warn('jackpot', e);
          }
          if (done) return done.apply(this, arguments);
        },
        opt
      );
    }
);
if (typeof settle === 'function') {
  around(
    'settle',
    'loot/jackpot',
    o =>
      function (sy, bet) {
        const g0 = P.gold;
        o(sy, bet);
        const won = P.gold - g0;
        if (won > bet)
          try {
            JP.cash(won / bet, sy[0]);
          } catch (e) {}
      }
  );
}
/* the pause menu switch */
after('openPause', 'loot/jackpot', function (_) {
  let cb = $('#pWins');
  if (!cb) {
    const sc = $('#pScare');
    const lab = sc && sc.closest('label');
    if (lab) {
      const l = document.createElement('label');
      l.className = 'chk';
      l.innerHTML = 'Big-win effects <input type="checkbox" id="pWins">';
      lab.parentNode.insertBefore(l, lab.nextSibling);
      cb = $('#pWins');
    }
  }
  if (cb) {
    cb.checked = SETTINGS.wins !== false;
    cb.onchange = () => {
      SETTINGS.wins = cb.checked;
      store.set('marrowdeep.settings', SETTINGS);
    };
  }
});
/* the candles are for the reel, not for the fight after it */
after('closeCase', 'loot/jackpot', function () {
  if (JP.bulbs && mode === 'play') JP.bulbs.dur = Math.min(JP.bulbs.dur, JP.bulbs.t + 0.9);
});

