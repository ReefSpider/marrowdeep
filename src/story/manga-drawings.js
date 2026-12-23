'use strict';
/* ===== manga art (v19): the in-engine drawings behind each panel =====
   Drawn in greys and one red, at the panel's own size; the ink filter (manga.js) turns greys into screentone, edges into
   ink lines and keeps the red. Faces stay in shadow and figures are mostly silhouettes against light: that is where
   manga gets its weight, and it is what code can draw well. A Higgsfield still with the same panel id replaces any of these. */
const RD = '#c0181c';
function A(g, w, h) {
  const s = Math.min(w, h);
  const o = {
    g,
    w,
    h,
    s,
    X: u => u * w,
    Y: v => v * h,
    fill(c) {
      g.fillStyle = c;
      g.fillRect(0, 0, w, h);
    },
    vgrad(c0, c1, y0, y1) {
      const gr = g.createLinearGradient(0, (y0 || 0) * h, 0, (y1 == null ? 1 : y1) * h);
      gr.addColorStop(0, c0);
      gr.addColorStop(1, c1);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    },
    glow(x, y, r, c, a) {
      const gr = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * s);
      gr.addColorStop(0, c);
      gr.addColorStop(1, a || 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    },
    poly(pts, c) {
      g.fillStyle = c;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
      g.closePath();
      g.fill();
    },
    rect(x, y, ww, hh, c) {
      g.fillStyle = c;
      g.fillRect(x * w, y * h, ww * w, hh * h);
    },
    circ(x, y, r, c) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x * w, y * h, r * s, 0, Math.PI * 2);
      g.fill();
    },
    ell(x, y, rx, ry, c, rot) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x * w, y * h, rx * s, ry * s, rot || 0, 0, Math.PI * 2);
      g.fill();
    },
    line(pts, c, lw) {
      g.strokeStyle = c;
      g.lineWidth = (lw || 0.006) * s;
      g.lineCap = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
      g.stroke();
    },
    flame(x, y, sz, lit) {
      o.glow(x, y - sz * 0.4, sz * 3, `rgba(255,250,235,${lit == null ? 0.6 : lit})`);
      const tear = (k, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x * w, (y - sz * 1.5 * k) * h);
        g.quadraticCurveTo((x + (sz * 0.5 * k * h) / w) * w, (y - sz * 0.35 * k) * h, x * w, y * h + sz * 0.05 * h);
        g.quadraticCurveTo((x - (sz * 0.5 * k * h) / w) * w, (y - sz * 0.35 * k) * h, x * w, (y - sz * 1.5 * k) * h);
        g.fill();
      };
      tear(1.12, '#141012');
      tear(1, '#fffdf6');
      tear(0.42, '#8a827a');
    },
    candle(x, y, hgt, wd, lit) {
      o.rect(x - wd / 2 - 0.004, y - hgt - 0.004, wd + 0.008, hgt + 0.004, '#141012');
      o.rect(x - wd / 2, y - hgt, wd, hgt, '#e4ded2');
      o.rect(x - wd / 2, y - hgt, wd * 0.28, hgt, '#a8a090');
      o.poly(
        [
          [x + wd * 0.1, y - hgt],
          [x + wd * 0.3, y - hgt + hgt * 0.5],
          [x + wd * 0.42, y - hgt],
        ],
        '#f4f0e8'
      );
      o.line(
        [
          [x, y - hgt],
          [x, y - hgt - 0.022],
        ],
        '#141012',
        0.005
      );
      if (lit !== false) o.flame(x, y - hgt - 0.018, 0.06);
    },
    rays(x, y, n, len, c, spread) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * (spread || 2.4);
        o.poly(
          [
            [x, y],
            [x + Math.cos(a - 0.03) * len, y + (Math.sin(a - 0.03) * len * w) / h],
            [x + Math.cos(a + 0.03) * len, y + (Math.sin(a + 0.03) * len * w) / h],
          ],
          c
        );
      }
    },
    rubble(y0, n, c) {
      for (let i = 0; i < n; i++) {
        const x = R(),
          yy = y0 + R() * (1 - y0),
          r = 0.01 + R() * 0.03;
        o.poly(
          [
            [x - r, yy],
            [x, yy - r * 1.4],
            [x + r, yy],
            [x + r * 0.4, yy + r * 0.6],
          ],
          c
        );
      }
    },
  };
  return o;
}
/* ---------- the game's own sprites in a panel ----------
   Figures are drawn with the same functions the game draws them with (the hero in your current gear, the bosses, the Host),
   scaled up on the pixel grid, with the game's ink outline. sil: a flat silhouette colour (backlit); outline: its colour. */
function ilseSprite(c, o) {
  o = o || {};
  const R_ = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  R_(-5, -3, 10, 3, '#3a1e2a');
  R_(-4, -20, 8, 18, '#4a2a36');
  R_(-4, -20, 2, 18, '#3a1e2a');
  R_(-5, -21, 10, 4, '#5a3a44');
  R_(2, -17, 2, 7, '#d8c0a0');
  R_(3, -11, 2, 1, '#d8c0a0');
  R_(-2, -27, 5, 6, '#d8c0a0');
  R_(-3, -28, 7, 2, '#2a1a14');
  R_(-4, -27, 2, 12, '#2a1a14');
  R_(-3, -26, 1, 4, '#2a1a14');
  R_(1, -25, 1, 1, '#2a1a14');
  R_(1, -22, 2, 1, '#b89880');
  if (o.candle !== false) {
    R_(4, -15, 2, 4, '#e8e0d0');
    R_(4.5, -17, 1, 2, '#fff6d0');
  }
}
let HERO_POSE = { a: 1.25 };
function heroSprite(c) {
  if (!P) {
    return;
  }
  const sv = {
    a: P.attack,
    d: P.dash,
    h: P.hurtT,
    t: P.teth,
    i: P.iai,
    vx: P.vx,
    vy: P.vy,
    g: P.onGround,
    w: P.wallT,
    dd: P.dead,
    sa: P.swordA,
    ho: P.houndT,
    gh: P.ghostT,
  };
  Object.assign(P, {
    attack: null,
    dash: 0,
    hurtT: 0,
    teth: null,
    iai: null,
    vx: 0,
    vy: 0,
    onGround: true,
    wallT: 0,
    dead: false,
    swordA: HERO_POSE.a,
    houndT: 0,
    ghostT: 0,
  });
  try {
    drawHero(c);
  } catch (e) {
  } finally {
    Object.assign(P, {
      attack: sv.a,
      dash: sv.d,
      hurtT: sv.h,
      teth: sv.t,
      iai: sv.i,
      vx: sv.vx,
      vy: sv.vy,
      onGround: sv.g,
      wallT: sv.w,
      dead: sv.dd,
      swordA: sv.sa,
      houndT: sv.ho,
      ghostT: sv.gh,
    });
  }
}
function bossSprite(kind) {
  const B = BOSSES[kind];
  const e = {
    anim: 1.3,
    phase: 1,
    state: 'idle',
    st: 0,
    face: 1,
    vx: 0,
    vy: 0,
    w: B.w,
    h: B.h,
    pat: null,
    alpha: 1,
    hp: 1,
    maxhp: 1,
    kind,
    shield: 0,
    flash: 0,
    dead: false,
    deadT: 0,
    intro: false,
    fly: !!B.fly,
    x: 0,
    y: 0,
  };
  const fn = { mother: drawMother, choir: drawChoir, tithe: drawTithe, saint: drawSaint, count: drawCount }[kind];
  return c => {
    try {
      fn(c, e);
    } catch (err) {}
  };
}
function enemySprite(type) {
  const e = { type, walk: 1, state: 'chase', st: 0, seed: 2, champ: 0, face: 1, vx: 0, vy: 0, anim: 1, w: EDEF[type].w, h: EDEF[type].h };
  return c => {
    try {
      EDRAW[type](c, e);
    } catch (err) {}
  };
}
const SPR = {
  sellsword: { fn: heroSprite, h: 34, box: 70 },
  girl: { fn: ilseSprite, h: 28, box: 40 },
  hag: { fn: bossSprite('mother'), h: 96, box: 150 },
  count: { fn: bossSprite('count'), h: 40, box: 90 },
  saint: { fn: bossSprite('saint'), h: 84, box: 150 },
};
function spriteTo(g, fn, x, y, k, face, o) {
  o = o || {};
  const box = o.box || 70,
    S = Math.ceil(box * k * 1.6),
    oy = Math.round(S * 0.82);
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const sc = c.getContext('2d');
  sc.imageSmoothingEnabled = false;
  sc.translate(Math.round(S / 2), oy);
  sc.scale(k * face, k);
  if (o.rot) sc.rotate(o.rot);
  fn(sc);
  if (o.sil) {
    sc.setTransform(1, 0, 0, 1, 0, 0);
    sc.globalCompositeOperation = 'source-in';
    sc.fillStyle = o.sil;
    sc.fillRect(0, 0, S, S);
  }
  const ol = document.createElement('canvas');
  ol.width = ol.height = S;
  const oc = ol.getContext('2d');
  oc.drawImage(c, 0, 0);
  oc.globalCompositeOperation = 'source-in';
  oc.fillStyle = o.outline || '#0c0a0a';
  oc.fillRect(0, 0, S, S);
  const d = Math.max(1, Math.round(k * (o.outline ? 0.9 : 0.5))),
    X = Math.round(x - S / 2),
    Yy = Math.round(y - oy);
  g.imageSmoothingEnabled = false;
  for (const [dx, dy] of [
    [-d, 0],
    [d, 0],
    [0, -d],
    [0, d],
  ])
    g.drawImage(ol, X + dx, Yy + dy);
  g.drawImage(c, X, Yy);
}
/* figure(a, x, y, hh, kind, opt): feet at (x,y) in panel fractions, height hh of the panel. opt.c set → backlit silhouette in
   that colour; opt.col → the sprite's own colours; opt.rim → an outline in that colour. */
function figure(a, x, y, hh, kind, opt) {
  opt = opt || {};
  const sp = SPR[kind];
  if (!sp) return;
  const k = Math.max(0.5, Math.round(((hh * a.h) / sp.h) * 2) / 2);
  spriteTo(a.g, sp.fn, x * a.w, y * a.h, k, opt.face || 1, {
    box: sp.box,
    sil: opt.col ? null : opt.c || '#0c0a0a',
    outline: opt.rim || null,
    rot: opt.rot,
  });
}
const MART = {
  /* the wall at night, the Host below, fires */
  wall_siege(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#9a948e', '#d8d2c8', 0, 0.45);
    a.circ(0.8, 0.17, 0.065, '#fbf8f0');
    a.glow(0.8, 0.17, 0.25, 'rgba(255,255,250,.5)');
    a.poly(
      [
        [0, 0.5],
        [1, 0.44],
        [1, 0.62],
        [0, 0.66],
      ],
      '#141012'
    );
    for (let x = 0; x < 1.02; x += 0.055) a.rect(x, 0.43 - x * 0.06, 0.03, 0.08, '#141012');
    a.rect(0, 0.6, 1, 0.4, '#7a7472');
    for (let i = 0; i < 6; i++) {
      const fx = 0.06 + i * 0.18 + R() * 0.04,
        fy = 0.45 - fx * 0.06;
      a.glow(fx, fy, 0.07, 'rgba(255,250,240,.85)');
      a.poly(
        [
          [fx - 0.012, fy],
          [fx, fy - 0.05],
          [fx + 0.012, fy],
        ],
        '#fffdf6'
      );
      a.line(
        [
          [fx, fy],
          [fx + 0.02, fy - 0.2],
        ],
        'rgba(60,56,56,.5)',
        0.03
      );
    }
    const hk = enemySprite('husk');
    for (let r = 0; r < 3; r++) {
      const k = Math.max(0.5, Math.round((((0.1 + r * 0.035) * h) / 24) * 2) / 2),
        n = Math.ceil(w / (k * 16));
      for (let i = 0; i <= n; i++) {
        const x = (i + (r % 2) * 0.5) / n,
          y = 0.8 + r * 0.09;
        spriteTo(g, hk, x * w, y * h, k, -1, { box: 40, sil: r < 2 ? '#2a2426' : null });
      }
    }
    if (v !== 'nored') a.glow(0.5, 0.62, 0.6, 'rgba(190,20,24,.28)');
  },
  /* Ilse's window: a candle, her silhouette, rooftops */
  window_candle(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#141012');
    a.rect(0.18, 0.08, 0.64, 0.84, '#4a4446');
    const sky = v === 'red' ? '#7a3436' : '#6a6466';
    a.rect(0.22, 0.12, 0.56, 0.5, sky);
    a.glow(0.5, 0.35, 0.4, 'rgba(200,196,190,.5)');
    for (let i = 0; i < 7; i++) {
      const x = 0.22 + i * 0.08;
      a.poly(
        [
          [x, 0.62],
          [x + 0.04, 0.5 - R() * 0.06],
          [x + 0.08, 0.62],
        ],
        '#2a2628'
      );
    }
    a.rect(0.49, 0.12, 0.02, 0.5, '#141012');
    a.rect(0.22, 0.36, 0.56, 0.02, '#141012');
    a.rect(0.18, 0.62, 0.64, 0.06, '#2a2428');
    const lo = v === 'low';
    a.candle(0.5, 0.62, lo ? 0.03 : 0.11, 0.05, true);
    figure(a, 0.36, 0.98, 0.42, 'girl', { col: 1, face: 1 });
    a.glow(0.5, 0.5, 0.18, 'rgba(255,248,230,.35)');
    if (v === 'red') a.glow(0.5, 0.1, 0.5, 'rgba(190,20,24,.35)');
  },
  /* close on a candle stub */
  candle_close(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#0e0b0c');
    const lit = v !== 'unlit' && v !== 'out';
    a.rect(0.38, 0.45, 0.24, 0.55, '#ccc6b8');
    a.rect(0.38, 0.45, 0.06, 0.55, '#8a8478');
    a.ell(0.5, 0.45, 0.12, 0.025, '#e4dece');
    for (let i = 0; i < 3; i++)
      a.poly(
        [
          [0.4 + i * 0.08, 0.45],
          [0.42 + i * 0.08, 0.6 + R() * 0.15],
          [0.44 + i * 0.08, 0.45],
        ],
        '#ddd7c8'
      );
    a.line(
      [
        [0.5, 0.45],
        [0.5, 0.38],
      ],
      '#1a1414',
      0.012
    );
    if (lit) {
      a.glow(0.5, 0.25, 0.6, 'rgba(255,250,235,.85)');
      a.ell(0.5, 0.25, 0.06, 0.14, '#fffdf6');
      a.ell(0.5, 0.31, 0.025, 0.05, '#c8c0b0');
    } else if (v === 'out') {
      for (let i = 0; i < 6; i++) a.ell(0.5 + Math.sin(i * 1.3) * 0.04, 0.32 - i * 0.05, 0.03, 0.02, `rgba(200,196,190,${0.5 - i * 0.07})`);
    }
    if (v === 'blood')
      a.poly(
        [
          [0.36, 0.6],
          [0.4, 0.58],
          [0.42, 0.75],
          [0.38, 0.8],
        ],
        RD
      );
  },
  /* two hands, a candle passed between them */
  hands_candle(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#5a5456', '#2a2426');
    a.glow(0.52, 0.42, 0.32, 'rgba(250,244,230,.6)');
    a.poly(
      [
        [0, 0.8],
        [0.3, 0.66],
        [0.44, 0.6],
        [0.49, 0.66],
        [0.4, 0.74],
        [0, 1],
      ],
      '#0c0a0a'
    );
    a.line(
      [
        [0, 0.8],
        [0.3, 0.66],
        [0.44, 0.6],
      ],
      '#d8d2c6',
      0.006
    );
    for (let i = 0; i < 3; i++) a.rect(0.1 + i * 0.08, 0.7 - i * 0.02, 0.05, 0.02, '#2a2426');
    a.poly(
      [
        [1, 0.72],
        [0.68, 0.62],
        [0.56, 0.6],
        [0.54, 0.66],
        [0.64, 0.73],
        [1, 0.88],
      ],
      '#e4ddd0'
    );
    a.line(
      [
        [1, 0.72],
        [0.68, 0.62],
        [0.56, 0.6],
        [0.54, 0.66],
        [0.64, 0.73],
        [1, 0.88],
      ],
      '#141012',
      0.007
    );
    for (let i = 0; i < 4; i++)
      a.line(
        [
          [0.57 + i * 0.025, 0.6],
          [0.58 + i * 0.027, 0.565],
        ],
        '#141012',
        0.006
      );
    a.candle(0.5, 0.62, 0.16, 0.055, true);
    if (v === 'two') a.candle(0.64, 0.6, 0.12, 0.045, true);
  },
  /* a crow on the sill with a letter */
  crow(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#5a5456', '#1e1a1c');
    a.circ(0.8, 0.2, 0.08, '#e8e4dc');
    a.rect(0, 0.72, 1, 0.28, '#2a2426');
    a.ell(0.45, 0.55, 0.14, 0.1, '#0c0a0a', -0.3);
    a.ell(0.58, 0.42, 0.07, 0.065, '#0c0a0a');
    a.poly(
      [
        [0.63, 0.42],
        [0.75, 0.45],
        [0.63, 0.47],
      ],
      '#1a1616'
    );
    a.circ(0.6, 0.405, 0.008, '#f0ece4');
    a.poly(
      [
        [0.33, 0.58],
        [0.12, 0.7],
        [0.36, 0.66],
      ],
      '#0c0a0a'
    );
    a.line(
      [
        [0.44, 0.64],
        [0.42, 0.73],
      ],
      '#0c0a0a',
      0.008
    );
    a.line(
      [
        [0.5, 0.64],
        [0.52, 0.73],
      ],
      '#0c0a0a',
      0.008
    );
    a.rect(0.47, 0.66, 0.08, 0.03, '#e8e2d4');
    a.circ(0.51, 0.675, 0.012, RD);
  },
  /* a rolled letter, a red seal */
  crow_letter(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#2a2426');
    a.poly(
      [
        [0.08, 0.2],
        [0.92, 0.14],
        [0.95, 0.82],
        [0.06, 0.88],
      ],
      '#e6decc'
    );
    for (let i = 0; i < 9; i++)
      a.line(
        [
          [0.14, 0.28 + i * 0.06],
          [0.86 - R() * 0.15, 0.26 + i * 0.06],
        ],
        '#8a8276',
        0.004
      );
    a.circ(0.8, 0.78, 0.06, RD);
    a.circ(0.8, 0.78, 0.035, '#8a1014');
    a.line(
      [
        [0.02, 0.95],
        [0.3, 0.6],
      ],
      '#0c0a0a',
      0.02
    );
    a.ell(0.25, 0.6, 0.1, 0.04, '#0c0a0a', -0.6);
  },
  /* the Count raises his crown, the Wound opens */
  count_crown(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#c8c2b8', '#4a4446');
    a.ell(0.5, 0.16, 0.36, 0.075, '#0c0a0a');
    a.ell(0.5, 0.16, 0.31, 0.045, RD);
    a.ell(0.5, 0.16, 0.06, 0.04, '#0c0a0a');
    a.rays(0.5, 0.16, 11, 0.5, 'rgba(190,20,24,.28)', 2.2);
    figure(a, 0.5, 1.02, 0.78, 'count', { col: 1, rim: '#f4f0e8' });
  },
  wound_eye(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#2a0e10', '#0a0606');
    a.ell(0.5, 0.45, 0.55, 0.18, '#0a0606');
    a.ell(0.5, 0.45, 0.5, 0.12, RD);
    a.ell(0.5, 0.45, 0.08, 0.11, '#0a0606');
    a.ell(0.47, 0.42, 0.015, 0.02, '#f4f0e8');
    for (let i = 0; i < 14; i++) {
      const x = R();
      a.line(
        [
          [x, 0.1 + R() * 0.2],
          [x + (R() - 0.5) * 0.1, 0.3],
        ],
        '#120808',
        0.004
      );
    }
    if (v === 'ash') for (let i = 0; i < 80; i++) a.circ(R(), R(), 0.004 + R() * 0.004, '#a8a098');
    else for (let i = 0; i < 20; i++) figure(a, R(), 0.9 + R() * 0.1, 0.06, 'sellsword', { c: '#060404' });
  },
  /* the fall */
  fall(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#e8e4dc', '#2a2426');
    a.rubble(0.0, 40, '#3a3436');
    figure(a, 0.5, 0.66, 0.36, 'sellsword', { col: 1, rot: 0.5 });
    a.circ(0.62, 0.4, 0.012, '#fffdf6');
    a.glow(0.62, 0.4, 0.05, 'rgba(255,250,235,.8)');
  },
  /* a hand among the bones, the candle */
  bones_wake(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#1a1618');
    for (let i = 0; i < 26; i++) {
      const x = R(),
        y = 0.5 + R() * 0.5;
      a.ell(x, y, 0.05, 0.04, '#b8b2a6');
      a.ell(x - 0.015, y, 0.01, 0.012, '#1a1618');
      a.ell(x + 0.015, y, 0.01, 0.012, '#1a1618');
    }
    for (let i = 0; i < 14; i++) {
      const x = R(),
        y = 0.55 + R() * 0.4,
        l = 0.08 + R() * 0.08,
        ag = R() * 3;
      a.line(
        [
          [x, y],
          [x + Math.cos(ag) * l, y + Math.sin(ag) * l * 0.5],
        ],
        '#a8a296',
        0.012
      );
    }
    a.poly(
      [
        [0.3, 1],
        [0.4, 0.68],
        [0.48, 0.62],
        [0.56, 0.66],
        [0.52, 0.72],
        [0.44, 0.74],
        [0.38, 1],
      ],
      '#3a3234'
    );
    for (let i = 0; i < 4; i++)
      a.line(
        [
          [0.48 + i * 0.02, 0.64],
          [0.5 + i * 0.025, 0.56],
        ],
        '#3a3234',
        0.016
      );
    a.candle(0.62, 0.78, 0.06, 0.03, false);
    a.glow(0.6, 0.3, 0.5, 'rgba(120,116,110,.4)');
  },
  /* the hero from behind, looking up a shaft */
  sellsword_back(g, w, h, v) {
    const a = A(g, w, h);
    HERO_POSE.a = v === 'ghost' ? 1.25 : -2.45;
    a.fill('#141012');
    a.poly(
      [
        [0.3, 0],
        [0.7, 0],
        [0.62, 1],
        [0.38, 1],
      ],
      '#5a5456'
    );
    a.glow(0.5, 0, 0.5, 'rgba(240,236,228,.85)');
    for (let i = 0; i < 5; i++) a.rect(0.36 + R() * 0.26, 0.15 + i * 0.16, 0.08, 0.012, '#2a2628');
    figure(a, 0.5, 1.0, 0.5, 'sellsword', v === 'ghost' ? { c: '#8a847e', rim: '#141012' } : { col: 1 });
    if (v === 'ghost') for (let i = 0; i < 60; i++) a.circ(0.3 + R() * 0.4, R(), 0.003 + R() * 0.004, '#3a3436');
    if (v === 'red') a.glow(0.5, 0, 0.4, 'rgba(190,20,24,.4)');
  },
  /* eyes in shadow, one red glint */
  sellsword_eyes(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#cfc9bf', '#8a847e', 0.2, 0.9);
    a.rect(0, 0, 1, 0.2, '#141012');
    for (let i = 0; i < 14; i++) {
      const x = -0.05 + i * 0.08;
      a.poly(
        [
          [x - 0.05, 0],
          [x + 0.04, 0.38 + ((i * 37) % 7) / 60],
          [x + 0.09, 0],
        ],
        '#141012'
      );
    }
    a.poly(
      [
        [0, 0.2],
        [1, 0.2],
        [1, 0.34],
        [0, 0.3],
      ],
      '#141012'
    );
    a.vgrad('rgba(0,0,0,0)', 'rgba(0,0,0,0)');
    for (const [ex, f] of [
      [0.3, -1],
      [0.7, 1],
    ]) {
      a.poly(
        [
          [ex - 0.12, 0.6],
          [ex - 0.02, 0.555],
          [ex + 0.11, 0.575],
          [ex + 0.05, 0.63],
          [ex - 0.08, 0.635],
        ],
        '#f6f2ea'
      );
      a.line(
        [
          [ex - 0.13, 0.61],
          [ex - 0.02, 0.55],
          [ex + 0.12, 0.57],
        ],
        '#141012',
        0.016
      );
      a.circ(ex + f * -0.005, 0.595, 0.032, '#141012');
      a.circ(ex + 0.012, 0.585, 0.009, '#fbf8f0');
      a.line(
        [
          [ex - 0.12, 0.5],
          [ex + 0.12, 0.49 + f * 0.02],
        ],
        '#141012',
        0.014
      );
    }
    if (v !== 'calm') a.circ(0.705, 0.6, 0.011, RD);
    a.rect(0, 0.78, 1, 0.22, '#141012');
    a.poly(
      [
        [0.48, 0.64],
        [0.5, 0.74],
        [0.46, 0.75],
      ],
      '#6a645e'
    );
    if (v === 'tear')
      a.line(
        [
          [0.69, 0.64],
          [0.68, 0.77],
        ],
        '#fbf8f0',
        0.007
      );
  },
  /* Agathe, hooded, with a bundle */
  agathe(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#e8e2d8', '#8a847e');
    a.glow(0.5, 0.4, 0.5, 'rgba(255,252,246,.9)');
    figure(a, 0.5, 1.0, 0.9, 'hag', { col: 1, rim: '#ece6d8' });
    if (v === 'tear')
      a.line(
        [
          [0.54, 0.52],
          [0.545, 0.6],
        ],
        '#ece6d8',
        0.004
      );
  },
  /* the cradle, small lights rising */
  cradle(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#121012');
    a.ell(0.5, 0.82, 0.36, 0.12, '#3a3234');
    a.poly(
      [
        [0.16, 0.8],
        [0.84, 0.8],
        [0.78, 0.95],
        [0.22, 0.95],
      ],
      '#2a2224'
    );
    a.line(
      [
        [0.2, 0.98],
        [0.5, 0.9],
        [0.8, 0.98],
      ],
      '#4a4244',
      0.02
    );
    for (let i = 0; i < 8; i++) a.ell(0.3 + i * 0.06, 0.76, 0.03, 0.02, '#d8d2c4');
    const rise = v === 'rise';
    for (let i = 0; i < (rise ? 16 : 5); i++) {
      const x = 0.25 + R() * 0.5,
        y = rise ? 0.1 + R() * 0.6 : 0.72 + R() * 0.05;
      a.glow(x, y, 0.05, 'rgba(255,252,240,.9)');
      a.circ(x, y, 0.008, '#fffdf6');
    }
  },
  /* the chapel bell under black water */
  bell(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#3a3a40', '#060608');
    for (let i = 0; i < 6; i++)
      a.line(
        [
          [0.5, 0],
          [0.5 + (i - 2.5) * 0.02, 0.25],
        ],
        '#1a1a1e',
        0.006
      );
    a.poly(
      [
        [0.36, 0.7],
        [0.4, 0.32],
        [0.5, 0.25],
        [0.6, 0.32],
        [0.64, 0.7],
        [0.7, 0.76],
        [0.3, 0.76],
      ],
      '#2a2a2e'
    );
    a.poly(
      [
        [0.4, 0.32],
        [0.44, 0.3],
        [0.42, 0.7],
        [0.36, 0.7],
      ],
      '#4a4a50'
    );
    a.circ(0.5, 0.8, 0.04, '#2a2a2e');
    for (let i = 0; i < 30; i++) a.circ(R(), R(), 0.003 + R() * 0.006, 'rgba(200,200,210,.6)');
    for (let r = 1; r < 4; r++) {
      g.strokeStyle = `rgba(220,220,230,${0.4 / r})`;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(0.5 * w, 0.55 * h, r * 0.18 * w, r * 0.07 * h, 0, 0, Math.PI * 2);
      g.stroke();
    }
  },
  /* a wall of singing mouths */
  choir_mouths(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#9a948a');
    const shut = v === 'shut';
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 5; i++) {
        const x = 0.12 + i * 0.19 + (r % 2) * 0.09,
          y = 0.22 + r * 0.28;
        a.ell(x, y, 0.08, 0.1, '#5a5452');
        a.ell(x, y + 0.02, 0.06, shut ? 0.006 : 0.05, '#0c0a0a');
        if (!shut) for (let t = -3; t <= 3; t++) a.rect(x + t * 0.016 - 0.006, y - 0.025, 0.012, 0.02, '#ece6d8');
      }
    if (!shut)
      for (let i = 0; i < 10; i++) {
        const x = R(),
          y = R() * 0.9;
        a.poly(
          [
            [x, y],
            [x + 0.03, y - 0.04],
            [x + 0.035, y + 0.02],
          ],
          '#0c0a0a'
        );
      }
  },
  /* the Tithe ledger */
  ledger(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#1a1616');
    a.poly(
      [
        [0.04, 0.1],
        [0.49, 0.14],
        [0.49, 0.95],
        [0.04, 0.9],
      ],
      '#e2dac8'
    );
    a.poly(
      [
        [0.51, 0.14],
        [0.96, 0.1],
        [0.96, 0.9],
        [0.51, 0.95],
      ],
      '#e8e0ce'
    );
    a.rect(0.49, 0.12, 0.02, 0.84, '#8a8276');
    for (let i = 0; i < 13; i++) {
      const y = 0.2 + i * 0.055;
      a.line(
        [
          [0.08, y],
          [0.3 + R() * 0.12, y],
        ],
        '#4a4440',
        0.006
      );
      a.line(
        [
          [0.56, y],
          [0.76 + R() * 0.14, y],
        ],
        '#4a4440',
        0.006
      );
    }
    const close = v === 'close' || v === 'struck';
    if (close || v === 'father') {
      a.rect(0.56, 0.53, 0.36, 0.05, 'rgba(190,20,24,.25)');
      a.line(
        [
          [0.56, 0.56],
          [0.88, 0.56],
        ],
        '#2a2424',
        0.01
      );
    }
    if (close) {
      a.line(
        [
          [0.56, 0.62],
          [0.84, 0.62],
        ],
        RD,
        0.014
      );
      a.line(
        [
          [0.6, 0.6],
          [0.62, 0.64],
        ],
        RD,
        0.008
      );
    }
    if (v === 'struck') {
      a.line(
        [
          [0.54, 0.6],
          [0.9, 0.635],
        ],
        '#0c0a0a',
        0.02
      );
      a.line(
        [
          [0.54, 0.64],
          [0.9, 0.6],
        ],
        '#0c0a0a',
        0.012
      );
      a.poly(
        [
          [0.8, 0.9],
          [0.98, 0.4],
          [1, 0.42],
          [0.83, 0.92],
        ],
        '#2a2424'
      );
    }
  },
  /* the Collector's cage opens */
  cage_open(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#1a1618');
    a.glow(0.5, 0.4, 0.5, 'rgba(200,196,188,.5)');
    for (let i = 0; i < 9; i++) a.rect(0.18 + i * 0.08, 0.1, 0.015, 0.75, '#0c0a0a');
    a.rect(0.16, 0.1, 0.68, 0.03, '#0c0a0a');
    a.rect(0.16, 0.84, 0.68, 0.03, '#0c0a0a');
    a.poly(
      [
        [0.84, 0.1],
        [1, 0.02],
        [1, 0.75],
        [0.84, 0.87],
      ],
      'rgba(12,10,10,.85)'
    );
    for (let i = 0; i < 6; i++) {
      const x = 0.25 + i * 0.1;
      a.line(
        [
          [x, 0.9],
          [x + 0.05, 0.55 - R() * 0.15],
        ],
        '#3a3234',
        0.03
      );
      a.circ(x + 0.05, 0.52 - R() * 0.1, 0.02, '#d8d2c4');
    }
    for (let i = 0; i < 12; i++) a.ell(R(), 0.88 + R() * 0.1, 0.02, 0.008, '#bab4a8');
  },
  /* the Saint's gold mask falls away */
  mask_fall(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#2a2224');
    a.glow(0.5, 0.4, 0.5, 'rgba(240,230,210,.5)');
    g.save();
    g.translate(0.52 * w, 0.55 * h);
    g.rotate(0.4);
    g.translate(-0.52 * w, -0.55 * h);
    a.ell(0.52, 0.55, 0.17, 0.22, '#e8e0cc');
    a.ell(0.46, 0.5, 0.04, 0.025, '#1a1414');
    a.ell(0.58, 0.5, 0.04, 0.025, '#1a1414');
    a.rect(0.48, 0.66, 0.08, 0.01, '#1a1414');
    a.line(
      [
        [0.46, 0.53],
        [0.45, 0.62],
      ],
      RD,
      0.01
    );
    a.line(
      [
        [0.58, 0.53],
        [0.585, 0.64],
      ],
      RD,
      0.01
    );
    g.restore();
    for (let i = 0; i < 5; i++)
      a.line(
        [
          [0.2 + i * 0.15, 0.05],
          [0.22 + i * 0.15, 0.15],
        ],
        '#a8a094',
        0.008
      );
  },
  /* the Saint lowers her arms */
  saint_arms(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#e8e2d6');
    a.glow(0.5, 0.3, 0.6, 'rgba(255,252,244,1)');
    figure(a, 0.5, 1.0, 0.85, 'saint', { col: 1 });
    for (let i = 0; i < 7; i++) {
      const x = 0.3 + R() * 0.4;
      a.line(
        [
          [x, 0.6 + R() * 0.3],
          [x + 0.01, 0.66 + R() * 0.3],
        ],
        '#4a4444',
        0.008
      );
    }
  },
  /* the Count, half his face in shadow */
  count_face(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#0e0a0a');
    a.ell(0.5, 0.6, 0.26, 0.38, '#bab2a6');
    a.poly(
      [
        [0.5, 0.2],
        [0.8, 0.3],
        [0.8, 1],
        [0.5, 1],
      ],
      '#0e0a0a'
    );
    a.ell(0.4, 0.55, 0.05, 0.02, '#0e0a0a');
    a.circ(0.4, 0.55, 0.008, '#f4f0e8');
    a.line(
      [
        [0.36, 0.78],
        [0.5, 0.8],
      ],
      '#2a2224',
      0.012
    );
    for (let i = -3; i <= 3; i++)
      a.poly(
        [
          [0.5 + i * 0.06 - 0.025, 0.28],
          [0.5 + i * 0.06, 0.12 - (i % 2 ? 0 : 0.04)],
          [0.5 + i * 0.06 + 0.025, 0.28],
        ],
        '#ddd5c6'
      );
    a.rect(0.32, 0.27, 0.36, 0.04, '#ddd5c6');
    if (v === 'crack')
      a.line(
        [
          [0.42, 0.12],
          [0.46, 0.3],
          [0.43, 0.45],
          [0.47, 0.6],
        ],
        RD,
        0.012
      );
    else a.ell(0.5, 0.22, 0.2, 0.03, 'rgba(190,20,24,.5)');
  },
  crown_break(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#5a5254', '#1a1618');
    a.rect(0, 0.7, 1, 0.3, '#2a2426');
    a.poly(
      [
        [0.3, 0.72],
        [0.33, 0.5],
        [0.38, 0.62],
        [0.44, 0.45],
        [0.5, 0.6],
        [0.56, 0.44],
        [0.62, 0.62],
        [0.66, 0.5],
        [0.7, 0.72],
      ],
      '#ddd5c6'
    );
    a.line(
      [
        [0.5, 0.45],
        [0.48, 0.6],
        [0.52, 0.72],
      ],
      '#0c0a0a',
      0.01
    );
    a.poly(
      [
        [0.66, 0.74],
        [0.72, 0.68],
        [0.76, 0.74],
      ],
      '#ddd5c6'
    );
    for (let i = 0; i < 6; i++) a.circ(0.3 + R() * 0.4, 0.75 + R() * 0.1, 0.008, RD);
  },
  /* Hollowmere at dawn */
  dawn_city(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#f4f0e8', '#8a8486', 0, 0.75);
    a.circ(0.5, 0.7, 0.12, '#fffdf6');
    a.rays(0.5, 0.7, 13, 0.9, 'rgba(255,255,250,.5)', 2.8);
    for (let i = 0; i < 22; i++) {
      const x = i / 21,
        hh = 0.12 + R() * 0.22;
      a.rect(x - 0.025, 0.75 - hh, 0.05, hh + 0.3, '#2a2628');
      if (R() < 0.5)
        a.poly(
          [
            [x - 0.03, 0.75 - hh],
            [x, 0.75 - hh - 0.08],
            [x + 0.03, 0.75 - hh],
          ],
          '#2a2628'
        );
    }
    a.rect(0, 0.88, 1, 0.12, '#1a1618');
    for (let i = 0; i < 6; i++) a.ell(0.1 + R() * 0.8, 0.2 + R() * 0.2, 0.015, 0.006, '#2a2628');
  },
  /* the door, light spilling out, Ilse in it */
  door(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#1a1618');
    a.rect(0.3, 0.1, 0.4, 0.9, '#0c0a0a');
    a.rect(0.34, 0.14, 0.32, 0.86, '#fffaf0');
    a.glow(0.5, 0.6, 0.6, 'rgba(255,250,235,.6)');
    a.poly(
      [
        [0.34, 1],
        [0.66, 1],
        [0.9, 1.2],
        [0.1, 1.2],
      ],
      '#d8d2c4'
    );
    figure(a, 0.5, 1.0, 0.6, 'girl', { c: '#0c0a0a' });
  },
  embrace(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#2a2426');
    a.poly(
      [
        [0.36, 0.02],
        [0.64, 0.02],
        [0.64, 0.5],
        [0.36, 0.5],
      ],
      '#fbf8f0'
    );
    a.glow(0.5, 0.25, 0.35, 'rgba(255,255,255,.9)');
    a.rect(0.33, 0, 0.03, 0.52, '#0c0a0a');
    a.rect(0.64, 0, 0.03, 0.52, '#0c0a0a');
    a.poly(
      [
        [0.36, 0.5],
        [0.64, 0.5],
        [0.98, 1],
        [0.02, 1],
      ],
      '#ece6d8'
    );
    a.line(
      [
        [0.36, 0.5],
        [0.64, 0.5],
      ],
      '#0c0a0a',
      0.008
    );
    a.poly(
      [
        [0.47, 0.5],
        [0.53, 0.5],
        [0.62, 1],
        [0.36, 1],
      ],
      '#141012'
    );
    a.poly(
      [
        [0.53, 0.5],
        [0.57, 0.5],
        [0.8, 1],
        [0.62, 1],
      ],
      '#4a4446'
    );
    a.ell(0.49, 1.0, 0.08, 0.03, '#141012');
    figure(a, 0.47, 0.5, 0.36, 'sellsword', { c: '#0c0a0a', face: 1 });
    figure(a, 0.545, 0.5, 0.3, 'girl', { c: '#3a3436', face: -1, rim: '#fbf8f0' });
  },
  candle_relit(g, w, h, v) {
    const a = A(g, w, h);
    a.vgrad('#e8e4dc', '#9a9496');
    a.rect(0.1, 0.05, 0.8, 0.62, '#d8d4cc');
    a.rect(0.49, 0.05, 0.02, 0.62, '#4a4446');
    a.rect(0.1, 0.34, 0.8, 0.02, '#4a4446');
    a.rect(0.05, 0.67, 0.9, 0.08, '#3a3436');
    a.candle(0.42, 0.67, 0.04, 0.045, true);
    a.candle(0.58, 0.67, 0.11, 0.05, true);
    a.ell(0.8, 0.6, 0.06, 0.045, '#0c0a0a', -0.3);
    a.ell(0.85, 0.53, 0.03, 0.03, '#0c0a0a');
    a.poly(
      [
        [0.87, 0.53],
        [0.92, 0.55],
        [0.87, 0.56],
      ],
      '#1a1616'
    );
  },
  hands_ash(g, w, h, v) {
    const a = A(g, w, h);
    a.fill('#1a1618');
    a.glow(0.5, 0.4, 0.5, 'rgba(220,214,204,.6)');
    for (const [x, f] of [
      [0.36, -1],
      [0.64, 1],
    ]) {
      a.ell(x, 0.6, 0.12, 0.14, '#bab2a6');
      for (let i = 0; i < 4; i++) a.ell(x + f * (0.02 - i * 0.035), 0.44, 0.022, 0.08, '#bab2a6');
    }
    for (let i = 0; i < 40; i++) a.circ(0.3 + R() * 0.4, 0.3 + R() * 0.5, 0.004 + R() * 0.005, '#3a3234');
    a.poly(
      [
        [0.32, 0.62],
        [0.36, 0.58],
        [0.38, 0.66],
      ],
      '#4a4244'
    );
  },
};
