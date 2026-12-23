'use strict';
/* ===== great blows =====
   What only the great ones strike with: a pillar of burning light, a chord that fills a third of the room, a root of the
   Wound out of the floor, dead men on dead horses. Made of hairs and shapes like every other blow (strokes.js), with dark
   left between them: whoever stands inside one can always be seen. Nothing in here touches the fight or its dice. */
const Great = (() => {
  const { H, seg } = Brush,
    sn = v => Math.round(v * 2) / 2,
    LIGHT = ['#fff3d8', '#ffcf8c', '#d97a34', '#6e2412'],
    COLD = ['#eef4ff', '#a9c0ff', '#5a74cc', '#232f66'];

  /* ---------- a pillar of light ----------
     sx its middle on the screen, bottom where it lands, w half its width, k what is left of it (1 to 0) */
  function pillar(sx, bottom, w, k, sd, E = LIGHT) {
    if (sx < -w * 3 || sx > W + w * 3 || k <= 0) return;
    const g = ectx,
      span = bottom + 24;
    g.fillStyle = E[2];
    g.globalAlpha = 0.09 * k;
    g.fillRect(sn(sx - w * 1.7), -24, sn(w * 3.4), span);
    g.globalAlpha = 0.13 * k;
    g.fillRect(sn(sx - w), -24, sn(w * 2), span);
    g.globalAlpha = 1;
    const n = Math.max(3, Math.round(w * 1.15));
    for (let i = -n; i <= n; i++) {
      const s = Math.abs(i) / n,
        a = H(sd, i + 40);
      /* it dies from its edges in, a hair at a time */
      if (a * 0.55 + s * 0.5 > k * 1.35) continue;
      const x = sn(sx + (i / n) * w * (0.75 + 0.25 * k) + (a - 0.5)),
        run = 30 + 70 * H(sd, i + 80),
        gap = 26 + 40 * s + 30 * H(sd, i + 120),
        c = s < 0.08 ? 0 : s < 0.45 ? 1 : 2,
        t = s < 0.08 ? 1 : 0.5;
      g.fillStyle = E[c];
      g.globalAlpha = s < 0.08 ? 0.9 * k : 0.62;
      for (let y = -24 - run + ((time * (520 + 260 * a) + a * 400) % (run + gap)); y < bottom; y += run + gap) {
        const y0 = Math.max(-24, y),
          y1 = Math.min(bottom, y + run);
        if (y1 > y0) g.fillRect(x, sn(y0), t, sn(y1 - y0));
      }
    }
    g.globalAlpha = 1;
    /* where it lands the floor boils */
    const f = Math.floor(time * 24);
    for (let i = 0; i < 12; i++) {
      const u = H(sd + f, i) * 2 - 1,
        r = w * 1.7 * u,
        h = (1 - Math.abs(u)) * (5 + 9 * H(sd + f, i + 20)) * k;
      g.fillStyle = E[Math.abs(u) < 0.4 ? 0 : 1];
      g.fillRect(sn(sx + r), sn(bottom - h), 0.5, sn(h));
      g.fillRect(sn(sx + r * 1.25 - 1.5), bottom - 0.5, 3, 0.5);
    }
  }

  /* ---------- a chord ----------
     The air between sx and sx + w sounding like a string: k 1 to 0, loud says whether it hurts yet */
  function chord(sx, w, bottom, k, sd, loud, E = LIGHT) {
    if (sx + w < 0 || sx > W) return;
    const g = ectx,
      n = Math.max(3, Math.round(w / 9));
    if (loud) {
      g.fillStyle = E[2];
      g.globalAlpha = 0.1 * k;
      g.fillRect(sn(sx), 0, sn(w), bottom);
      g.globalAlpha = 1;
    }
    for (let i = 0; i <= n; i++) {
      const edge = i === 0 || i === n,
        x = sx + (i / n) * w,
        m = 2 + Math.floor(H(sd, i) * 3),
        amp = (loud ? 3.4 : 1.1) * k * (edge ? 0.35 : 1),
        ph = Math.sin(time * (46 + 9 * m) + i * 1.7);
      if (x < -6 || x > W + 6) continue;
      g.fillStyle = E[edge ? 0 : H(sd, i + 9) < 0.4 ? 1 : 2];
      g.globalAlpha = loud ? 0.35 + 0.65 * k : 0.55 * k;
      const st = loud ? 4 : 7;
      for (let y = 0; y < bottom; y += st) {
        /* a hair of it is always missing, and more as it fades */
        if (!edge && H(sd + i, (y / st) | 0) > 0.55 + 0.35 * k) continue;
        g.fillRect(sn(x + Math.sin((y / bottom) * Math.PI * m) * amp * ph), y, 0.5, Math.min(st, bottom - y));
      }
    }
    g.globalAlpha = 1;
    /* dust jumps off the floor */
    if (loud)
      for (let i = 0; i < w / 7; i++) {
        const u = H(sd, i + 60),
          h = Math.abs(Math.sin(time * 26 + i * 2.3)) * 7 * k * (0.4 + u);
        g.fillStyle = E[1];
        g.fillRect(sn(sx + ((i + u) / (w / 7)) * w), sn(bottom - 1 - h), 1, 0.5);
      }
  }

  /* ---------- a root of the Wound ---------- h how much of it is out of the floor, x and y in the world */
  function root(x, y, h, sd) {
    if (h < 3) return;
    const flesh = Fig.mat('#7a2622', 'skin'),
      deep = Fig.mat('#4a1416', 'skin'),
      bone = Fig.mat('#d3c6a0', 'bone'),
      f = H(sd, 1) < 0.5 ? -1 : 1;
    blit(
      c => {
        Fig.begin(c);
        const path = [],
          rad = [],
          n = 8;
        for (let i = 0; i <= n; i++) {
          const q = i / n,
            sway = Math.sin(time * 9 + q * 4 + sd) * 2.2 * q + Math.sin(q * 3.6 + sd) * 5 * q;
          path.push([sway + 3.4 * q * q * q, q * h - 3, 0]);
          rad.push(q < 1 ? 5.4 * (1 - q * 0.8) : 0.1);
        }
        Fig.tube(path, rad, flesh, { n: 9 });
        /* a second, thinner one wound round it */
        const vine = path.map((p, i) => [p[0] + Math.cos(i * 1.7 + sd) * rad[i] * 1.05, p[1], Math.sin(i * 1.7 + sd) * rad[i] * 1.05]);
        Fig.tube(vine, vine.map((_, i) => 1.5 * (1 - i / (n + 1))), deep, { n: 5, ink: 0.15 });
        for (let i = 1; i < n; i++) {
          const p = path[i],
            r = rad[i];
          Fig.tube([[p[0] + r * 0.8, p[1], 1.4], [p[0] + r + 2.6 - i * 0.16, p[1] + 1.6, 1.8], [p[0] + r + 3.6 - i * 0.2, p[1] + 3.8, 1.6]], [1.1 - i * 0.08, 0.7, 0.05], bone, { n: 5, ink: 0.1 });
        }
        Fig.end(c);
      },
      x,
      y,
      f,
      {}
    );
    addLight(x, y - h * 0.5, 40, 0.5, 1, 0.2, 0.14);
  }

  /* ---------- a drawn line ---------- the cut that crosses the whole screen: k 1 to 0 */
  function line(sy, k, sd, E = LIGHT) {
    for (let i = -2; i <= 2; i++) {
      const s = Math.abs(i) / 2,
        a = H(sd, i + 5);
      if (s > k * 1.4) continue;
      const x0 = W * (1 - k) * (0.4 * a + 0.3 * s),
        x1 = W - W * (1 - k) * 0.25 * a;
      ectx.fillStyle = E[i === 0 ? 0 : s < 1 ? 1 : 2];
      ectx.fillRect(sn(x0), sn(sy + i * 1.1), sn(x1 - x0), i === 0 ? 1 : 0.5);
    }
  }

  /* ---------- the dead ---------- a figure painted once round its step and turned to cold light.
     draw(g, u) paints it with u 0 to 1 through the step */
  const DEAD = {};
  function deadFrames(key, n, w, h, ox, oy, draw) {
    if (DEAD[key]) return DEAD[key];
    const list = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('canvas'),
        g = c.getContext('2d', { willReadFrequently: true });
      c.width = w * RES;
      c.height = h * RES;
      g.setTransform(RES, 0, 0, RES, ox * RES, oy * RES);
      draw(g, i / n);
      const im = g.getImageData(0, 0, c.width, c.height),
        d = im.data;
      for (let p = 0; p < d.length; p += 4) {
        if (d[p + 3] < 40) continue;
        const l = (d[p] * 0.35 + d[p + 1] * 0.5 + d[p + 2] * 0.15) / 255,
          k = Math.min(1, l * 1.5);
        d[p] = 38 + 196 * k;
        d[p + 1] = 52 + 190 * k;
        d[p + 2] = 118 + 137 * k;
        d[p + 3] = 70 + 185 * Math.min(1, k * 1.3);
      }
      g.putImageData(im, 0, 0);
      list.push(c);
    }
    return (DEAD[key] = { list, w, h, ox, oy });
  }
  const LANCER = { state: 'charge', vx: 500, vy: 0, face: 1, w: 26, h: 40, dead: false, hp: 1, maxhp: 1 };
  /* one of Rook's lancers, who died years ago: sx, sy where his horse's feet are on the screen */
  function lancer(sx, sy, dir, a) {
    const F = deadFrames('lancer', 8, 132, 92, 62, 84, (g, u) => {
        const e = Object.assign(LANCER, { walk: (u * Math.PI * 2) / 1.5, anim: u, _fm: null });
        Beasts.rider(g, e);
      }),
      i = Math.floor(time * 15) % F.list.length,
      put = (g, back, al, j) => {
        g.save();
        g.translate(Math.round((sx - dir * back) * RES) / RES, Math.round(sy * RES) / RES);
        g.scale(dir, 1);
        g.globalAlpha = al * a;
        g.imageSmoothingEnabled = false;
        g.drawImage(F.list[(i + F.list.length - j) % F.list.length], -F.ox, -F.oy, F.w, F.h);
        g.restore();
      };
    /* what he leaves behind him */
    put(ectx, 34, 0.1, 2);
    put(ectx, 22, 0.18, 1);
    put(ectx, 11, 0.3, 1);
    put(ctx, 0, 0.55, 0);
    put(ectx, 0, 0.72, 0);
    ectx.fillStyle = COLD[2];
    for (let q = 0; q < 7; q++) {
      const y = sy - 6 - 40 * H(3, q),
        l = 18 + 30 * H(5, q);
      ectx.globalAlpha = 0.5 * a;
      ectx.fillRect(sn(dir > 0 ? sx - 20 - l - q * 5 : sx + 20 + q * 5), sn(y), sn(l), 0.5);
    }
    ectx.globalAlpha = 1;
  }
  return { pillar, chord, root, line, lancer, deadFrames, LIGHT, COLD, seg };
})();
