'use strict';
/* ===== stage: where cutscenes are shot =====
   A scene is a list of shots. A shot is a 3D set (sets.js), people cut out of the story panels standing in it, a camera
   that moves, a light that throws shadows, weather, and a line or two of words (shots.js).
     Cine.open() · Cine.show(shot) · Cine.close()
     Cine.frame(dt)           called by the main loop instead of the level's own frame while a scene is on
     Cine.game(1 | 0, x, y)   dissolve to the game's own picture or away from it, starting at that spot of the screen
   Words, keys and timing are the player's (player.js).
   Everything is measured in the game's units: a grown man is about 34 tall. y points up. */
const CUTS = { index: null, tex: {}, wait: {} };
function cutIndex() {
  if (CUTS.index) return Promise.resolve(CUTS.index);
  return fetch('art/cut/index.json')
    .then(r => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then(j => (CUTS.index = j));
}
function cutLoad(name) {
  if (CUTS.tex[name]) return Promise.resolve(CUTS.tex[name]);
  return (CUTS.wait[name] =
    CUTS.wait[name] ||
    new Promise(res => {
      const im = new Image();
      im.onload = () => {
        const t = new THREE.Texture(im);
        t.premultiplyAlpha = false;
        t.colorSpace = THREE.NoColorSpace;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.needsUpdate = true;
        CUTS.tex[name] = t;
        res(t);
      };
      im.onerror = () => {
        console.warn('cut-out missing:', name);
        res(null);
      };
      im.src = 'art/cut/' + name + '.webp';
    }));
}

const Cine = (() => {
  const rd = Render.renderer,
    { IW, IH } = Render,
    GW = IW >> 1,
    GH = IH >> 1,
    V3 = (a, b, c) => new THREE.Vector3(a, b, c),
    V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
  const S = { on: false, list: [], i: -1, shot: null, t: 0, clock: 0, cast: [], parts: [], set: null, setName: '', fade: 1, fadeTo: 1, mix: 1, mixT: 0.4, jolt: 0, flash: 0, bar: 0, barTo: 0.122, game: 0, gameTo: 0 };
  let ready = false,
    ink,
    out,
    u,
    uo,
    inkT,
    cur = 0,
    shT,
    shCam,
    scene,
    cam;
  const palette = { bone: [0.925, 0.9, 0.845], ink: [0.05, 0.036, 0.038], red: [0.8, 0.09, 0.1], red2: [0.37, 0.03, 0.05], grey: [0.47, 0.44, 0.41], grey2: [0.235, 0.21, 0.205] };
  function init() {
    if (ready) return;
    ready = true;
    const mk = () => {
      const t = new THREE.WebGLMultipleRenderTargets(GW, GH, 2, { depthBuffer: false });
      for (const q of t.texture) {
        q.minFilter = q.magFilter = THREE.LinearFilter;
        q.generateMipmaps = false;
      }
      return t;
    };
    inkT = [mk(), mk()];
    shT = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: true });
    shT.depthTexture = new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType);
    shT.depthTexture.minFilter = shT.depthTexture.magFilter = THREE.NearestFilter;
    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(30, IW / IH, 3, 9000);
    const c3 = a => ({ value: V3(...a) });
    u = {
      gA: { value: Render.gbuf.texture[0] }, gN: { value: Render.gbuf.texture[1] }, gD: { value: Render.gbuf.depthTexture }, tNoise: { value: Mats.noise }, tSh: { value: shT.depthTexture },
      uNF: { value: new THREE.Vector2(3, 9000) }, uInv: { value: new THREE.Matrix4() }, uShM: { value: new THREE.Matrix4() }, uCam: { value: V3(0, 0, 0) }, uTime: { value: 0 }, uShOn: { value: 1 }, uFine: { value: 1 },
      uKeyP: { value: V4(0, 1, 0, 0) }, uKey: { value: V4(1, 400, 0.1, 0) }, uAmb: { value: V4(0.1, 0.04, 0.06, 1) }, uN: { value: 0 }, uLp: { value: [...Array(INK_LAMPS)].map(() => V4(0, 0, 0, 1)) }, uLc: { value: [...Array(INK_LAMPS)].map(() => V4(0, 0, 0, 0)) },
      uFog: { value: V4(300, 1200, 0, 1) }, uLine: { value: V4(1, 1, 900, 1) }, uSky: { value: V4(0, 0, 0, 1) }, uCloud: { value: V4(0, 1, 0.01, 1) }, uMoon: { value: V4(0, 0, 0, 0) },
      cBone: c3(palette.bone), cInk: c3(palette.ink), cRed: c3(palette.red), cRed2: c3(palette.red2), cGrey: c3(palette.grey), cGrey2: c3(palette.grey2),
    };
    ink = Render.pass(SHD.ink, u);
    uo = {
      tInk: { value: null }, tPrev: { value: null }, tB0: { value: Render.up[0].texture }, tB1: { value: Render.up[1].texture }, tB2: { value: Render.up[2].texture }, tNoise: { value: Mats.noise },
      uRes: { value: new THREE.Vector2(GW, GH) }, uOut: Render.uf.uOut, uTime: u.uTime, uBar: { value: 0 }, uFade: { value: 1 }, uMix: { value: 1 }, uMode: { value: 0 }, uFlash: { value: 0 }, uGlow: { value: 1 }, uVig: { value: 0.75 }, uJolt: { value: new THREE.Vector2() }, uTint: { value: V3(1, 1, 1) }, tGame: { value: null }, uGame: { value: V4(0, 0.5, 0.5, 0) },
    };
    out = Render.pass(SHD.cineOut, uo);
  }

  /* ---------- people ---------- */
  const planes = {};
  function plane(w, h) {
    const k = w.toFixed(2) + 'x' + h.toFixed(2);
    if (!planes[k]) {
      const g = new THREE.PlaneGeometry(w, h, 10, 14);
      g.translate(0, h / 2, 0);
      planes[k] = g;
    }
    return planes[k];
  }
  /* c the cut-out, x y z where its feet are, h how tall it stands. Options:
       flip, ry turn, rx tip back (things lying on a table), face how far it turns to the camera (0–1), lit 0–1, br breath, sw cloth, lean, clip [x0,y0,x1,y1], sh:0 no shadow
       pan [H, cx, cy]   instead of x y h: put it back where it sat in its panel, for a panel H tall
       fig            in place of c: somebody drawn live from the game (figActor, below)
       act(a, t, k)   moves it: t seconds, k 0–1 through the shot. a.x a.y a.z a.rz a.lit a.gone a.sx a.sy … */
  function actor(o) {
    if (o.fig) return figActor(o);
    const inf = (CUTS.index && CUTS.index[o.c]) || { w: 100, h: 200, at: [0, 0, 100, 100], ar: 1.78 };
    if (o.pan) {
      /* a piece of a panel, put where it was in the panel: [panel height, centre x, centre y] */
      const [H_, cx = 0, cy = 0] = o.pan,
        [ax, ay, aw, ah] = inf.at;
      o = Object.assign({}, o, { x: cx + ((ax + aw / 2) / 100 - 0.5) * H_ * inf.ar + (o.x || 0), y: cy + (0.5 - (ay + ah) / 100) * H_ + (o.y || 0), h: (ah / 100) * H_ });
    }
    o = Object.assign({ x: 0, y: 0, z: 0 }, o);
    const w = (o.h * inf.w) / inf.h;
    const m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: SHD.cutV, fragmentShader: SHD.cutF, side: THREE.DoubleSide,
      uniforms: { tCut: { value: CUTS.tex[o.c] }, uTime: u.uTime, uMove: { value: V4(o.br == null ? 0.004 : o.br, o.sw || 0, o.lean || 0, (o.x * 1.7 + o.z) % 6.3) }, uSize: { value: new THREE.Vector2(w, o.h) }, uLit: { value: 1 }, uGone: { value: 0 }, uClip: { value: V4(...(o.clip || [0, 0, 1, 1])) }, uEdge: { value: new THREE.Vector2() } },
    });
    const q = new THREE.Mesh(plane(w, o.h), m);
    q.frustumCulled = false;
    const a = Object.assign({ x: 0, y: 0, z: 0, rx: 0, rz: 0, ry: 0, face: 0.8, lit: 1, gone: 0, sx: 1, sy: 1, flip: 0 }, o, { o, mesh: q, w });
    scene.add(q);
    return a;
  }
  /* somebody from the game itself, drawn again for this camera and printed in the same inks (art/figures/engine.js):
     a solid body that can be walked round, moving on twos like the rest of a drawn film.
       fig(g, t, a)   paints it, feet at 0,0, in game units
       r, y0, y1      how far it reaches sideways, below and above its feet · S canvas pixels per unit · fps
       flip           it faces left · turn: turned further round, in radians · ll: the least light from the front */
  function figActor(o) {
    o = Object.assign({ x: 0, y: 0, z: 0, r: 60, y0: -8, y1: 84, S: 4, fps: 12 }, o);
    const cv = document.createElement('canvas'),
      w = o.r * 2,
      h = o.y1 - o.y0;
    cv.width = Math.ceil(w * o.S);
    cv.height = Math.ceil(h * o.S);
    const tex = new THREE.CanvasTexture(cv);
    Object.assign(tex, { premultiplyAlpha: false, colorSpace: THREE.NoColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    const m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: SHD.cutV, fragmentShader: SHD.cutF, side: THREE.DoubleSide,
      uniforms: { tCut: { value: tex }, uTime: u.uTime, uMove: { value: V4(0, 0, 0, 0) }, uSize: { value: new THREE.Vector2(w, h) }, uLit: { value: 1 }, uGone: { value: 0 }, uClip: { value: V4(0, 0, 1, 1) }, uEdge: { value: new THREE.Vector2(1.5 / cv.width, 1.5 / cv.height) } },
    });
    const g = new THREE.PlaneGeometry(w, h);
    g.translate(0, o.y0 + h / 2, 0);
    const q = new THREE.Mesh(g, m);
    q.frustumCulled = false;
    scene.add(q);
    return Object.assign({ x: 0, y: 0, z: 0, rx: 0, rz: 0, ry: 0, lit: 1, gone: 0, sx: 1, sy: 1, flip: 0, turn: 0 }, o, { o, mesh: q, w, live: { cv, tex, g: cv.getContext('2d'), q: -1, th: 0, geo: g } });
  }
  function paintActor(a) {
    const v = a.live,
      p = cam.position,
      dx = p.x - a.x,
      dz = p.z - a.z,
      th = Math.atan2(dx, dz),
      n = Math.floor(S.t * a.fps);
    if (n === v.q && Math.abs(th - v.th) < 0.3) return;
    v.q = n;
    v.th = th;
    if (a.gone >= 1) return;
    const { cv, g, tex } = v,
      s = a.S,
      ox = cv.width / 2,
      oy = cv.height + a.y0 * s,
      c = Math.cos(th),
      z = Math.sin(th),
      K = S.keyP || (S.shot.key && (S.shot.key.p || S.shot.key.d)) || [-0.4, 0.7, 0.6],
      far = !S.keyP && S.shot.key && S.shot.key.d,
      l = far ? K : [K[0] - a.x, K[1] - a.y - 20, K[2] - a.z],
      q = Math.hypot(...l) || 1,
      lx = (l[0] * c - l[2] * z) / q,
      lz = (l[0] * z + l[2] * c) / q;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(a.flip ? -s : s, 0, 0, s, ox, oy);
    Fig.light(lx, l[1] / q, Math.max(lz, a.ll == null ? 0.12 : a.ll));
    Fig.view({ yaw: (a.flip ? -th : th) + (a.turn || 0), dist: Math.max(20, Math.hypot(dx, dz)), hc: p.y - a.y, S: s, ox, oy });
    Fig.ink(true);
    try {
      a.fig(g, S.t, a);
    } finally {
      Fig.view(null);
      Fig.ink(false);
      Fig.light(-0.38, 0.66, 0.65);
    }
    tex.needsUpdate = true;
  }
  function placeActor(a, ry) {
    a.mesh.position.set(a.x, a.y, a.z);
    a.mesh.rotation.set(a.rx, a.rx ? a.ry : ry, a.rz, 'YXZ');
    a.mesh.scale.set((a.flip && !a.live ? -1 : 1) * a.sx, a.sy, 1);
    a.mesh.material.uniforms.uLit.value = a.lit;
    a.mesh.material.uniforms.uGone.value = a.gone;
    a.mesh.updateMatrixWorld();
  }

  /* ---------- weather ---------- */
  const PARTS = {
    embers: { n: 110, v: [5, 24, 0], wob: [5, 1.7, 1.3, 1.5], kind: [0, 1, 2.4, 1] },
    sparks: { n: 70, v: [12, 60, 0], wob: [3, 3, 1.4, 1.2], kind: [0, 1, 5, 0] },
    ash: { n: 170, v: [-6, -9, 0], wob: [4, 0.9, 1.2, 1.4], kind: [1, 0, 0, 1] },
    snow: { n: 420, v: [-16, -26, 3], wob: [5, 1.1, 1, 1.7], kind: [1, 0, 0, 1] },
    dust: { n: 70, v: [1.5, 1, 0], wob: [3, 0.5, 1, 0.75], kind: [1, 0, 0.7, 1] },
    petals: { n: 160, v: [-9, -17, 2], wob: [8, 1.4, 1, 2.6], kind: [1, 0, 0, 1] },
    blood: { n: 5, v: [0, -46, 0], wob: [0, 0, 0.5, 2.2], kind: [0, 1, 0, 1] },
    souls: { n: 60, v: [0, 12, 0], wob: [6, 0.8, 1.2, 2.2], kind: [1, 0, 1.2, 1] },
    rain: { n: 380, v: [-46, -330, 0], wob: [0, 0, 0.5, 15], kind: [1, 0, 0, 0], streak: 1 },
    rush: { n: 60, v: [0, 520, 0], wob: [0, 0, 0.9, 60], kind: [1, 0, 0, 0], streak: 1 },
  };
  function weather(o) {
    const d = Object.assign({}, PARTS[o.k], o),
      n = Math.round(d.n * (Render.Q.level > 0 ? 1 : 0.5)),
      r = mulberry(n + d.b0[0] * 3 + 7),
      s = new Float32Array(n * 4 * (d.streak ? 2 : 1));
    const g = new THREE.BufferGeometry();
    if (d.streak) {
      const e = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        const q = [r(), r(), r(), r()];
        s.set(q, i * 8);
        s.set(q, i * 8 + 4);
        e[i * 2 + 1] = 1;
      }
      g.setAttribute('end', new THREE.BufferAttribute(e, 1));
    } else for (let i = 0; i < s.length; i++) s[i] = r();
    g.setAttribute('seed', new THREE.BufferAttribute(s, 4));
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((s.length / 4) * 3), 3));
    const m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: d.streak ? SHD.streakV : SHD.partV, fragmentShader: d.streak ? SHD.partF.replace('gl_PointCoord-.5', 'vec2(0.)') : SHD.partF,
      uniforms: { uTime: { value: 0 }, uPx: { value: IH * 1.9 }, uBox0: { value: V3(...d.b0) }, uBox1: { value: V3(...d.b1) }, uVel: { value: V3(...d.v) }, uWob: { value: V4(...d.wob) }, uKind: { value: V4(...d.kind) } },
    });
    const q = d.streak ? new THREE.LineSegments(g, m) : new THREE.Points(g, m);
    q.frustumCulled = false;
    scene.add(q);
    return { mesh: q, o: d };
  }

  /* ---------- sets ---------- */
  function buildSet(name, o) {
    dropSet();
    if (name === 'level') {
      /* the level you are in, as it stands, with its floor carried on toward the viewer so a camera can stand on it */
      scene.add(Render.world, Render.backdrop);
      const grp = new THREE.Group();
      if (o && o.floor != null) {
        const g = new Geo(77);
        g.style({ c: o.c || '#4a4440', m: MAT[o.m || 'stone'], k: 0.5, j: 0.1 });
        g.land(o.x - 900, o.x + 900, 0, 420, 60, 14, (x, z) => o.floor + (Math.sin(x * 0.05 + z * 0.07) * 0.5 - 0.6) * Math.min(1, z / 20));
        const m = g.mesh();
        m.frustumCulled = false;
        grp.add(m);
      }
      scene.add(grp);
      S.set = { grp, live: [], name };
      S.setName = name + JSON.stringify(o || 0);
      return;
    }
    const grp = new THREE.Group(),
      geos = [],
      live = [];
    const s = {
      group: grp, o: o || {}, live,
      geo(seed = 1) {
        const g = new Geo(seed + geos.length * 91);
        geos.push(g);
        return g;
      },
      /* something that moves on its own: fn(g) builds it round 0,0,0 and it can be turned and carried */
      part(seed, fn) {
        const g = new Geo(seed);
        fn(g);
        const m = g.mesh();
        m.matrixAutoUpdate = true;
        m.frustumCulled = false;
        grp.add(m);
        return m;
      },
    };
    if (SCENERY[name]) SCENERY[name](s, s.o);
    for (const g of geos)
      if (g.i.length) {
        const m = g.mesh();
        m.frustumCulled = false;
        grp.add(m);
      }
    scene.add(grp);
    S.set = { grp, live, name };
    S.setName = name + JSON.stringify(o || 0);
  }
  function dropSet() {
    if (!S.set) return;
    if (S.set.name === 'level') Render.scene.add(Render.world, Render.backdrop);
    scene.remove(S.set.grp);
    disposeGroup(S.set.grp);
    S.set = null;
    S.setName = '';
  }
  function dropCast() {
    for (const a of S.cast) {
      scene.remove(a.mesh);
      a.mesh.material.dispose();
      if (a.live) {
        a.live.tex.dispose();
        a.live.geo.dispose();
      }
    }
    for (const p of S.parts) {
      scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
    }
    S.cast = [];
    S.parts = [];
  }

  /* ---------- a shot ---------- */
  const ease = { io: k => k * k * (3 - 2 * k), out: k => 1 - Math.pow(1 - k, 2.2), in: k => Math.pow(k, 2), lin: k => k, slow: k => k * 0.35 + 0.65 * k * k * (3 - 2 * k) };
  function start(d) {
    if (d.make) d = Object.assign({}, d, d.make());
    dropCast();
    const sn = d.set || 'void',
      key = sn + JSON.stringify(d.setO || 0);
    if (S.setName !== key) buildSet(sn, d.setO);
    S.shot = d;
    S.keyP = null;
    S.t = 0;
    S.cast = (d.cast || []).map(actor);
    S.parts = (d.parts || []).map(weather);
    S.jolt = d.jolt || 0;
    S.flash = d.flash || 0;
    const k = d.key || {},
      a = d.amb || [0.12, 0.05, 0.05],
      f = d.fog || [260, 1100, 0, 1],
      l = d.line || [1, 1, 700, 1],
      sk = d.sky || {};
    if (k.d) u.uKeyP.value.set(...k.d, 0);
    else u.uKeyP.value.set(...(k.p || [60, 160, 120]), 1);
    if (k.d) u.uKeyP.value.multiplyScalar(1 / Math.hypot(...k.d));
    if (k.d) u.uKeyP.value.w = 0;
    u.uKey.value.set(k.i == null ? 1 : k.i, k.r || 520, k.soft || 0.08, k.fl || 0);
    u.uAmb.value.set(a[0], a[1], a[2] || 0, d.gain || 1);
    u.uFog.value.set(...f);
    u.uLine.value.set(...l);
    u.uSky.value.set(sk.top || 0, sk.low || 0, sk.hor || 0, sk.stars == null ? 1 : sk.stars);
    u.uCloud.value.set(...(sk.cloud || [0, 1, 0.01, 1]));
    u.uMoon.value.set(...(sk.moon || [0, 0, 0, 0]));
    const ls = d.lamps || [];
    u.uN.value = Math.min(INK_LAMPS, ls.length);
    ls.slice(0, INK_LAMPS).forEach((q, i) => {
      u.uLp.value[i].set(q[0], q[1], q[2], q[3] || 120);
      u.uLc.value[i].set(q[4] == null ? 0.8 : q[4], 0, q[5] || 0, 0);
    });
    uo.uGlow.value = d.glow == null ? 1 : d.glow;
    uo.uTint.value.set(...(d.tint || [1, 1, 1]));
    uo.uVig.value = d.vig == null ? 0.75 : d.vig;
    if (d.begin) d.begin(S);
  }
  /* carry the main light about (a torch in somebody's hand) */
  function moveKey(x, y, z) {
    u.uKeyP.value.set(x, y, z, 1);
    S.keyP = [x, y, z];
  }
  const _t = V3(0, 0, 0);
  function camera() {
    const d = S.shot,
      raw = S.t / (d.dur || 6),
      c = typeof d.cam === 'function' ? [d.cam(S.t, raw)] : d.cam || [[0, 40, 220, 0, 30, 0, 30]];
    /* it never quite stops: past the end it goes on, slower and slower */
    const k = raw < 1 ? (ease[d.ease || 'slow'] || ease.slow)(raw) : 1 + 0.1 * (1 - Math.exp(-(raw - 1) * 2.2));
    const n = c.length - 1,
      f = n > 0 ? k * n : 0,
      i = clamp(Math.floor(f), 0, Math.max(0, n - 1)),
      q = n > 0 ? f - i : 0,
      A = c[i],
      B = c[Math.min(n, i + 1)],
      P = c[Math.max(0, i - 1)],
      N = c[Math.min(n, i + 2)];
    const at = j => {
      const a = A[j] == null ? (j === 6 ? 30 : 0) : A[j],
        b = B[j] == null ? a : B[j];
      if (n < 1) return a;
      if (n < 2) return a + (b - a) * q;
      const p = P[j] == null ? a : P[j],
        m = N[j] == null ? b : N[j],
        q2 = q * q,
        q3 = q2 * q;
      return 0.5 * (2 * a + (b - p) * q + (2 * p - 5 * a + 4 * b - m) * q2 + (3 * a - p - 3 * b + m) * q3);
    };
    const h = RM ? 0 : d.hand == null ? 0.35 : d.hand,
      T = S.clock,
      hx = (Math.sin(T * 0.83) + Math.sin(T * 1.91 + 2) * 0.5) * h,
      hy = (Math.sin(T * 1.07 + 1) + Math.sin(T * 2.3) * 0.4) * h;
    cam.position.set(at(0) + hx, at(1) + hy, at(2));
    _t.set(at(3) + hx * 0.4, at(4) + hy * 0.4, at(5));
    cam.up.set(Math.sin(at(7) || 0), Math.cos(at(7) || 0), 0);
    cam.lookAt(_t);
    cam.fov = at(6);
    cam.updateProjectionMatrix();
    const up = at(8);
    if (up) {
      /* the lens slides up or down without tipping, as the game's own does */
      cam.projectionMatrix.elements[9] = up;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    }
    cam.updateMatrixWorld();
    return clamp(raw, 0, 1);
  }
  function shadow() {
    const k = S.shot.key || {};
    u.uShOn.value = k.sh === 0 ? 0 : 1;
    if (k.sh === 0) return;
    const t = k.t || [0, 20, 0];
    if (k.d) {
      const s = k.s || 240,
        l = 900 / Math.hypot(...k.d);
      shCam = shCam && shCam.isOrthographicCamera ? shCam : new THREE.OrthographicCamera();
      Object.assign(shCam, { left: -s, right: s, top: s, bottom: -s, near: 10, far: 1800 });
      shCam.position.set(t[0] + k.d[0] * l, t[1] + k.d[1] * l, t[2] + k.d[2] * l);
    } else {
      shCam = shCam && shCam.isPerspectiveCamera ? shCam : new THREE.PerspectiveCamera();
      Object.assign(shCam, { fov: k.f || 80, aspect: 1, near: 6, far: (k.r || 520) * 1.2 });
      shCam.position.set(...(S.keyP || k.p || [60, 160, 120]));
    }
    shCam.up.set(0, 1, 0.001);
    shCam.lookAt(t[0], t[1], t[2]);
    shCam.updateProjectionMatrix();
    shCam.updateMatrixWorld();
    for (const a of S.cast) {
      if (a.o.sh === 0) {
        a.mesh.visible = false;
        continue;
      }
      placeActor(a, k.d ? Math.atan2(k.d[0], k.d[2]) : Math.atan2(shCam.position.x - a.x, shCam.position.z - a.z));
    }
    for (const p of S.parts) p.mesh.visible = false;
    rd.setRenderTarget(shT);
    rd.clear(true, true, false);
    rd.render(scene, shCam);
    for (const a of S.cast) a.mesh.visible = true;
    for (const p of S.parts) p.mesh.visible = true;
    u.uShM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(shCam.projectionMatrix).multiply(shCam.matrixWorldInverse);
  }
  function draw() {
    const d = S.shot;
    u.uTime.value = S.clock;
    const mt = Render.mu.uWind.value;
    Render.mu.uWind.value = d.wind == null ? 0.4 : d.wind;
    const raw = camera();
    for (const a of S.cast) {
      if (a.o.act) a.o.act(a, S.t, raw);
      if (a.o.bob) a.y = (a.o.y || 0) + Math.abs(Math.sin(S.t * a.o.bob[0])) * a.o.bob[1];
    }
    for (const f of S.set ? S.set.live : []) f(S.t, raw, S);
    if (d.live) d.live(S, S.t, raw);
    if (d.fogAt) {
      /* distance counted from somebody, not from the camera: [x, y, z, starts, ends, fades to, how much] */
      const q = d.fogAt,
        f = Math.hypot(cam.position.x - q[0], cam.position.y - q[1], cam.position.z - q[2]);
      u.uFog.value.set(f + q[3], f + q[4], q[5] || 0, q[6] == null ? 1 : q[6]);
    }
    for (const a of S.cast) if (a.live) paintActor(a);
    for (const p of S.parts) p.mesh.material.uniforms.uTime.value = S.clock + 40;
    shadow();
    for (const a of S.cast) placeActor(a, a.live ? a.live.th : a.ry + Math.atan2(cam.position.x - a.x, cam.position.z - a.z) * a.face);
    u.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    u.uCam.value.copy(cam.position);
    u.uFine.value = Render.Q.level > 0 ? 1 : 0;
    rd.setRenderTarget(Render.gbuf);
    rd.clear(true, true, false);
    rd.render(scene, cam);
    Render.mu.uWind.value = mt;
    Render.run(ink, inkT[cur]);
    Render.glowFrom(inkT[cur].texture[1], GW, GH);
    uo.tInk.value = inkT[cur].texture[0];
    uo.tPrev.value = inkT[1 - cur].texture[0];
    uo.uMix.value = S.mix;
    uo.uMode.value = S.mode || 0;
    uo.uFade.value = S.fade;
    uo.uBar.value = S.bar;
    uo.uFlash.value = S.flash;
    const j = S.jolt > 0.01 && !RM ? S.jolt : 0;
    uo.uJolt.value.set((Math.random() - 0.5) * 0.02 * j, (Math.random() - 0.5) * 0.03 * j);
    uo.uGame.value.x = S.game;
    Render.run(out, null);
  }
  /* the game's picture, whole (on: true) or gone (false), then on its way to the other: `to` 1 or 0, from a spot of the screen */
  function game(to, x = 0.5, y = 0.5) {
    init();
    /* the level may be standing on this stage: the game needs it back for its picture */
    const lent = S.set && S.set.name === 'level';
    if (lent) Render.scene.add(Render.world, Render.backdrop);
    uo.tGame.value = Render.picture();
    if (lent) scene.add(Render.world, Render.backdrop);
    S.game = to ? 0.001 : 1;
    S.gameTo = to;
    uo.uGame.value.set(S.game, x, y, to);
  }
  function frame(dt) {
    dt = Math.min(dt, 0.05);
    S.bar += (S.barTo - S.bar) * Math.min(1, dt * 5);
    if (!S.shot) {
      if (S.game > 0) {
        uo.uGame.value.x = S.game;
        uo.uBar.value = S.bar;
        uo.uFade.value = 1;
        uo.uMix.value = 1;
        uo.uFlash.value = 0;
        uo.uJolt.value.set(0, 0);
        Render.run(out, null);
      } else {
        rd.setRenderTarget(null);
        rd.clear(true, true, false);
      }
      return;
    }
    if (S.game !== S.gameTo) S.game = clamp(S.game + clamp(S.gameTo - S.game, -dt / 0.6, dt / 0.6), 0, 1);
    const t0 = S.t;
    S.t += dt;
    for (const [at, fn, snd] of S.shot.beats || [])
      if (t0 < at && S.t >= at) {
        fn(S);
        if (snd && AU[snd]) AU[snd]();
      }
    S.clock += dt;
    S.fade += clamp(S.fadeTo - S.fade, -dt / 0.45, dt / 0.45);
    if (S.mix < 1) S.mix = Math.min(1, S.mix + dt / S.mixT);
    S.jolt *= Math.exp(-dt * 5);
    S.flash *= Math.exp(-dt * 7);
    draw();
  }
  /* bring on a shot: 'cut' | 'ink' (dissolve) | 'wipe' | 'iris' | 'black' */
  function show(d) {
    init();
    const tr = d.tr || 'ink';
    if (S.shot && tr !== 'cut') {
      cur = 1 - cur;
      S.mix = 0;
      S.mixT = d.trT || (tr === 'ink' ? 0.55 : 0.5);
      S.mode = { ink: 0, wipe: 1, iris: 2 }[tr] || 0;
    } else S.mix = 1;
    start(d);
  }
  /* the screen is the scene's from open() to close() */
  function open() {
    init();
    Object.assign(S, { on: true, shot: null, fade: 0, fadeTo: 1, mix: 1, jolt: 0, flash: 0, barTo: 0.122, bar: 0.122, game: 0, gameTo: 0 });
  }
  function close() {
    dropCast();
    dropSet();
    Object.assign(S, { on: false, shot: null, game: 0, gameTo: 0 });
  }
  const needs = d => [...new Set((d.cast || []).map(a => a.c).filter(Boolean))];
  async function load(list) {
    await cutIndex();
    await Promise.all([...new Set(list.flatMap(needs))].map(cutLoad));
  }
  return { S, init, open, close, game, moveKey, show, frame, draw, load, dropSet, dropCast, buildSet, needs, get cam() { return cam; }, get scene() { return scene; }, u: () => u, uo: () => uo };
})();
