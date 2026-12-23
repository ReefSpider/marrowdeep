'use strict';
/* ===== you, on the stage: the figure, the shade and ghosts of it, the marks your weapon leaves ===== */

/* where the edge of a weapon is, along it from the hands */
function edgeOf(it) {
  if (!it) return { R: 17, da: 0, len: 6 };
  const b = it.base,
    long = ['sword', 'katana', 'rapier', 'dagger', 'cleaver'].includes(b.cls),
    [x, y] = artWeaponAnchors(b).reduce((p, q) => (Math.hypot(...q) > Math.hypot(...p) ? q : p));
  return { R: Math.hypot(x, y) + 1.5, da: Math.atan2(y, x), len: long ? Math.max(6, b.len * 0.58) : ['scythe', 'sickle'].includes(b.cls) ? 11 : 9.5 };
}
/* a point on the figure, in the world: x forward and y down from the feet, through its lean */
function onFigure(who, face, pose, x, y) {
  const r = pose ? pose.rot : 0,
    X = x * (pose ? pose.sx : 1),
    Y = y * (pose ? pose.sy : 1);
  return [who.x + face * (Math.cos(r) * X - Math.sin(r) * Y), who.y + Math.sin(r) * X + Math.cos(r) * Y];
}
/* keep where the blade is this frame, for the mark it leaves */
function keepBlade(who, a, face, pose, hx, hy, ang, it, k, tilt) {
  const l = who._cut || (who._cut = []),
    last = l[l.length - 1];
  if (last && last.t === time) return;
  const e = edgeOf(it),
    big = who.houndT > 0 ? HOUND.reach : 1,
    [x, y] = onFigure(who, face, pose, hx, hy);
  if (big > 1) k = 'blood';
  l.push({ t: time, x, y, a: tilt ? ang : ang + e.da + (pose ? pose.rot : 0), f: face, R: e.R * big, len: e.len * big, k, tilt, sd: a._mk || (a._mk = Brush.seed()), id: a._mk });
}
/* where a blow lands: a cut along the way the blade was going, a second across it when it goes deep */
function biteMark(e, mv, hand, dir, crit, id = 0) {
  const heavy = mv.dm >= 1.5,
    way =
      mv.t === 'thrust' ? ((P.attack && P.attack.aimA) || 0) + 0.02
      : mv.t === 'spin' ? 0.1
      : mv.t === 'plunge' ? 1.5
      : mv.t === 'slam' ? 1.05
      : mv.a1 > mv.a0 ? 0.62
      : -0.68,
    a = way + (Brush.H(e.x, id) - 0.5) * 0.36,
    an = dir >= 0 ? a : Math.PI - a,
    k = artHandElement(hand),
    x = e.x - dir * Math.min(e.w * 0.2, 6),
    y = clamp(P.y - 18, e.y - e.h + 4, Math.max(e.y - e.h + 4, e.y - 5)),
    L = (mv.t === 'thrust' ? 9 : 15) + Math.min(16, e.w * 0.5) + (heavy ? 6 : 0) + (crit ? 6 : 0);
  Brush.cut(x, y, an, { L, w: 2 + (heavy ? 0.9 : 0) + (crit ? 0.9 : 0), k, spikes: crit ? 9 : 5, dur: crit || heavy ? 0.26 : 0.19 });
  if (crit) Brush.cut(x, y, an + 1.75, { L: L * 0.8, w: 1.9, k, spikes: 0, dur: 0.24, t: -0.04 });
}
function swingMarks(pose, br) {
  const a = P.attack;
  if (a) {
    const mv = a.mv,
      pr = a.t / a.dur,
      off = a.hand === 'off',
      it = off ? P.equip.off : P.equip.weapon,
      ang = off ? P.offA : P.swordA,
      hx = (off ? -1 : 1) + armExt(a.hand),
      hy = -18 + br;
    if (mv.t === 'thrust') {
      if (pr > Math.max(0.25, mv.act[0]) && !a._mk) {
        a._mk = 1;
        const e = edgeOf(it),
          [x, y] = onFigure(P, P.face, pose, hx, hy),
          w = mv.a1 + (a.aimA || 0) + pose.rot,
          d = P.face > 0 ? w : Math.PI - w;
        Brush.lunge(x + Math.cos(d) * e.R * 0.4, y + Math.sin(d) * e.R * 0.4, d, e.R * 0.75 + (it ? 12 : 4), artHandElement(a.hand), { wide: it ? 4 : 3, dur: Math.max(0.15, a.dur * 0.5) });
      }
    } else if (mv.t === 'plunge') {
      const E = Brush.inks(artHandElement(a.hand)),
        t = Math.floor(time * 30);
      for (let i = -4; i <= 4; i++) {
        const h = Brush.H(i + 60, t),
          x = P.x - camR.x + i * 2.3,
          y = P.y - camR.y - 20 - Math.abs(i) * 3 - 14 * h;
        Brush.seg(ectx, E[Math.min(3, (Math.abs(i) >> 1) + (h > 0.5 ? 1 : 0))], x, y, x, y - 18 - 24 * Brush.H(i + 80, t), Math.abs(i) < 2 ? 1 : 0.5);
      }
    } else if (mv.t === 'spin') {
      const s = spinOf(P);
      if (s) keepBlade(P, a, P.face, pose, 0.4, -17.5 + br, s.q, it, artHandElement(a.hand), SPIN_TILT);
    } else if (mv.t !== 'shoot' && mv.t !== 'block' && pr > mv.act[0] * 0.7 && pr < mv.act[1] + 0.06) keepBlade(P, a, P.face, pose, hx, hy, ang, it, artHandElement(a.hand));
  }
  if (P._cut && P._cut.length) Brush.blade(P._cut);
  const sh = P.shade;
  if (sh) {
    const q = sh.atk;
    if (q && q.t > 0) {
      const pr = q.t / q.dur;
      if (pr > q.mv.act[0] * 0.7 && pr < q.mv.act[1] + 0.08) keepBlade(sh, q, sh.face, null, 1, -18, sh.ang, P.equip.weapon, 'shadow');
    }
    if (sh._cut && sh._cut.length) Brush.blade(sh._cut);
  }
}
function drawHeroAndFX() {
  const pose = heroPose(),
    br = heroBr();
  if (P.shade) {
    const sh = P.shade,
      sv = [P.x, P.y, P.face, P.swordA, P.attack];
    P.x = sh.x;
    P.y = sh.y;
    P.face = sh.face;
    P.swordA = sh.ang != null ? sh.ang : P.swordA;
    P.attack = null;
    blit(drawHero, sh.x, sh.y, sh.face, { alpha: 0.5, outline: '#1a0a24', ghost: 'rgba(120,80,200,.55)' });
    [P.x, P.y, P.face, P.swordA, P.attack] = sv;
  }
  for (const gh of ghosts) {
    const sv = [P.swordA, P.offA];
    P.swordA = gh.a;
    P.offA = gh.oa ?? P.offA;
    blit(drawHero, gh.x, gh.y, gh.face, { alpha: gh.life * 2.4, outline: '#3a5070', noOutline: true });
    [P.swordA, P.offA] = sv;
  }
  const blink = P.inv > 0 && !P.dead && P.hurtT <= 0 && P.dash <= 0 && P.ghostT <= 0 && Math.floor(time * 20) % 2 === 0;
  if (!blink)
    blit(drawHero, P.x, P.y + (P.lift || 0), P.face, {
      flash: P.hurtT > 0 ? 0.4 : P.newT > 0 ? Math.min(0.85, P.newT * 1.7) : 0,
      rot: pose.rot,
      sx: pose.sx,
      sy: pose.sy,
      rim: heroRim(),
      alpha: P.ghostT > 0 ? 0.55 : 1,
      ghost: P.ghostT > 0 ? 'rgba(200,210,255,.7)' : null,
    });
  gearFX(pose, br);
  if (P.iai && P.iai.ready) {
    const [x, y] = onFigure(P, P.face, pose, -4, -14),
      l = 3 + 2 * Math.sin(time * 30);
    Brush.seg(ectx, '#fff8ea', x - l - camR.x, y - camR.y, x + l - camR.x, y - camR.y, 0.5);
    Brush.seg(ectx, '#fff8ea', x - camR.x, y - l - camR.y, x - camR.x, y + l - camR.y, 0.5);
  }
  swingMarks(pose, br);
  if (P.teth) drawTether(P.teth);
  if (P.clarT > 0) {
    /* the moment holds its breath */
    ectx.globalAlpha = 0.5 * Math.min(1, P.clarT);
    Brush.ring(ectx, Brush.inks('cold'), P.x - camR.x, P.y - 14 - camR.y, 24, 30, 0.35, 61 + Math.floor(time * 7), 2);
    ectx.globalAlpha = 1;
  }
  addLight(P.x, P.y - 16, 85, 0.55, 0.85, 0.75, 0.62);
}
/* a chain of blood: links edge-on and face-on by turns, and a hook */
function drawTether(t) {
  const ox = P.x + P.face * 4,
    oy = P.y - 18;
  let tx, ty;
  if (t.state === 'pull') {
    tx = t.tgt ? t.tgt.x : t.px;
    ty = t.tgt ? t.tgt.y - t.tgt.h / 2 : t.py;
  } else {
    tx = ox + t.dx * t.len;
    ty = oy + t.dy * t.len;
  }
  const d = Math.hypot(tx - ox, ty - oy) || 1,
    ux = (tx - ox) / d,
    uy = (ty - oy) / d,
    n = Math.max(2, Math.floor(d / 4.6)),
    slack = t.state === 'out' ? 2.4 : t.state === 'back' ? 3.4 : 0;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      s = Math.sin(k * Math.PI) * Math.sin(k * 9 + time * 34) * slack,
      x = lerp(ox, tx, k) - uy * s - camR.x,
      y = lerp(oy, ty, k) + ux * s - camR.y;
    if (i % 2) {
      Brush.seg(ctx, '#2a0508', x - ux * 2.4, y - uy * 2.4, x + ux * 2.4, y + uy * 2.4, 2);
      Brush.seg(ectx, '#d8281e', x - ux * 1.8, y - uy * 1.8, x + ux * 1.8, y + uy * 1.8, 1);
    } else {
      for (const q of [-1, 1]) Brush.seg(ectx, q > 0 ? '#ff6a4c' : '#8a1216', x - ux * 2 - uy * 1.3 * q, y - uy * 2 + ux * 1.3 * q, x + ux * 2 - uy * 1.3 * q, y + uy * 2 + ux * 1.3 * q, 0.5);
    }
  }
  const hx = tx - camR.x,
    hy = ty - camR.y;
  for (const q of [-1, 1]) {
    Brush.seg(ctx, '#2a0508', hx, hy, hx - ux * 6 - uy * 5 * q, hy - uy * 6 + ux * 5 * q, 2);
    Brush.seg(ectx, '#ff7a5c', hx + ux * 2, hy + uy * 2, hx - ux * 5 - uy * 4.4 * q, hy - uy * 5 + ux * 4.4 * q, 1);
  }
  addLight(tx, ty, 34, 0.7, 1, 0.2, 0.1);
}
