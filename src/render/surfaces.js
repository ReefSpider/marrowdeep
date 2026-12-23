'use strict';
/* ===== surfaces: the painted 2D layer, lights and the camera =====
   Heroes, foes, chests, blood and effects are painted onto two canvases every frame:
     ctx   things with a colour of their own; src/render lights them and sets them into the 3D world at the play plane
     ectx  things that give off light: sparks, eyes, sword trails. Added on top, and they glow
     bctx  painted scenery behind the level (boss stages, things on the horizon). Only uploaded on frames that use it */
const stage = $('#stage');
function mkSurface() {
  const c = document.createElement('canvas');
  c.width = W * RES;
  c.height = H * RES;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return [c, g];
}
const [cv, mainCtx] = mkSurface(),
  [ev, ectx] = mkSurface(),
  [bv, bctx] = mkSurface();
let ctx = mainCtx; /* drawing behind the level points this at bctx for a moment */
let backUsed = false;
function drawBehind(fn) {
  backUsed = true;
  ctx = bctx;
  try {
    fn();
  } finally {
    ctx = mainCtx;
  }
}
function mkScr(n) {
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = c.height = n * RES;
    return c;
  };
  const s = mk(),
    l = mk(),
    r = mk();
  return { n, ox: n / 2, oy: Math.round(n * 0.75), s, sc: s.getContext('2d'), l, lc: l.getContext('2d'), r, rc: r.getContext('2d') };
}
const SCRS = mkScr(128),
  SCRB = mkScr(320);

/* ---------- shared world/time state ---------- */
let time = 0,
  freeze = 0,
  impactT = 0,
  shakeV = 0,
  hurtV = 0,
  timeScale = 1,
  camZ = 1,
  camZT = 1,
  camPX = W / 2,
  camPY = H / 2;
const cam = { x: 0, y: 0 },
  camR = { x: 0, y: 0 };
/* a light: world x, y, radius, strength, colour. `soft` lights pass through stone (glows, magic); the rest cast shadows */
const lights = [];
function addLight(wx, wy, r, i, cr, cg, cb, soft) {
  if (lights.length >= 64 || !(i > 0) || !(r > 0)) return;
  const sx = (wx - camR.x - camPX) * camZ + camPX,
    sy = (wy - camR.y - camPY) * camZ + camPY,
    rz = r * camZ;
  if (sx < -rz || sx > W + rz || sy < -rz || sy > H + rz) return;
  lights.push([wx, wy, r, i, cr, cg, cb, soft ? 0 : 1]);
}
let frameNo = 0;
function beginFrame() {
  frameNo++;
  const z = camZ,
    tx = (camPX - camPX * z) * RES,
    ty = (camPY - camPY * z) * RES;
  for (const g of [mainCtx, ectx, bctx]) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W * RES, H * RES);
    g.setTransform(RES * z, 0, 0, RES * z, tx, ty);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
  }
  ctx = mainCtx;
}
function shake(v) {
  shakeV = Math.max(shakeV, RM ? v * 0.3 : v);
}
const rect = (c, x, y, w, h, col) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};

/* ---------- sprite blit with ink outline, flash, emissive rim ---------- */
/* a colour here puts a bright line round everything drawn until it is taken away again (the 'Outline the living' setting) */
let edgeCol = null;
function blit(fn, wx, wy, face, o) {
  o = o || {};
  const S = o.big ? SCRB : SCRS,
    N = S.n,
    D = N * RES,
    sc = S.sc,
    slc = S.lc,
    rmc = S.rc;
  const x = Math.round((wx - camR.x) * RES) / RES - S.ox,
    y = Math.round((wy - camR.y) * RES) / RES - S.oy;
  if (x > W + 40 || x + N < -40 || y > H + 40 || y + N < -40) return;
  sc.setTransform(RES, 0, 0, RES, 0, 0);
  sc.clearRect(0, 0, N, N);
  sc.globalAlpha = 1;
  sc.save();
  sc.translate(S.ox, S.oy);
  if (face < 0) sc.scale(-1, 1);
  if (o.rot) sc.rotate(o.rot);
  if (o.sx || o.sy) sc.scale(o.sx || 1, o.sy || 1);
  fn(sc);
  sc.restore();
  slc.globalCompositeOperation = 'source-over';
  slc.clearRect(0, 0, D, D);
  slc.drawImage(S.s, 0, 0);
  slc.globalCompositeOperation = 'source-in';
  slc.fillStyle = o.outline || '#0b0708';
  slc.fillRect(0, 0, D, D);
  slc.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  const ow = o.thin ? 0.5 : 1;
  if (!o.noOutline) {
    ctx.drawImage(S.l, x - ow, y, N, N);
    ctx.drawImage(S.l, x + ow, y, N, N);
    ctx.drawImage(S.l, x, y - ow, N, N);
    ctx.drawImage(S.l, x, y + ow, N, N);
  }
  ctx.drawImage(S.s, x, y, N, N);
  const rim = o.rim || edgeCol;
  if (rim) {
    slc.globalCompositeOperation = 'source-in';
    slc.fillStyle = rim;
    slc.fillRect(0, 0, D, D);
    slc.globalCompositeOperation = 'source-over';
    rmc.globalCompositeOperation = 'source-over';
    rmc.clearRect(0, 0, D, D);
    rmc.drawImage(S.l, -RES, 0);
    rmc.drawImage(S.l, RES, 0);
    rmc.drawImage(S.l, 0, -RES);
    rmc.drawImage(S.l, 0, RES);
    rmc.globalCompositeOperation = 'destination-out';
    rmc.drawImage(S.s, 0, 0);
    rmc.globalCompositeOperation = 'source-over';
    ectx.drawImage(S.r, x, y, N, N);
  }
  if (o.flash > 0) {
    slc.globalCompositeOperation = 'source-in';
    slc.fillStyle = '#fff6e6';
    slc.fillRect(0, 0, D, D);
    slc.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, o.flash) * (o.alpha == null ? 1 : o.alpha);
    ctx.drawImage(S.l, x, y, N, N);
  }
  if (o.ghost) {
    slc.globalCompositeOperation = 'source-in';
    slc.fillStyle = o.ghost;
    slc.fillRect(0, 0, D, D);
    slc.globalCompositeOperation = 'source-over';
    ectx.globalAlpha = 0.55;
    ectx.drawImage(S.l, x, y, N, N);
    ectx.globalAlpha = 1;
  }
  ctx.globalAlpha = 1;
}
function emisAt(wx, wy, face, fn, pose) {
  ectx.save();
  ectx.translate(Math.round(wx - camR.x), Math.round(wy - camR.y));
  if (face < 0) ectx.scale(-1, 1);
  if (pose) {
    ectx.rotate(pose.rot);
    ectx.scale(pose.sx, pose.sy);
  }
  fn(ectx);
  ectx.restore();
}
const FONT = {
  0: '111101101101111',
  1: '010110010010111',
  2: '111001111100111',
  3: '111001111001111',
  4: '101101111001001',
  5: '111100111001111',
  6: '111100111101111',
  7: '111001010010010',
  8: '111101111101111',
  9: '111101111001111',
  '+': '000010111010000',
  '!': '010010010000010',
};
function pxText(c, str, x, y, col, s) {
  c.fillStyle = col;
  let cx = x;
  for (const ch of str) {
    const f = FONT[ch];
    if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') c.fillRect(cx + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
    cx += 4 * s;
  }
}

