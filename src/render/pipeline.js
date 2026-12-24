'use strict';
/* ===== pipeline: from the 3D world and the painted layer to the screen =====
   Render.frame() runs once a frame (src/ui/ui.js calls it after painting):
     solid   the level and its backdrop, in 3D            → colour + facing + depth
     light   lamps, moonlight, sky, water, ink outlines   → picture + glow
     glow    three soft copies of whatever shines
     final   the region's colours, hurt/fade effects, scaling to the window
   The picture is W×H game pixels at RES texels each. Quality (Settings) turns lamp shadows off, keeps fewer lamps and
   scales in fewer pixels (size, below); `auto` steps down by itself when frames run long. */
const Render = (() => {
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setPixelRatio(1); /* the screen's own pixels are counted in size() */
  renderer.setClearColor(0x000000, 0);
  stage.insertBefore(renderer.domElement, stage.firstChild);
  const ok = renderer.capabilities.isWebGL2;
  const IW = W * RES,
    IH = H * RES;
  const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const FT = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const near = 60,
    far = 9000;
  const canvasTex = (c, lin) => {
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = lin ? THREE.LinearFilter : THREE.NearestFilter;
    t.generateMipmaps = false;
    t.premultiplyAlpha = true;
    t.colorSpace = THREE.NoColorSpace;
    return t;
  };
  const tBase = canvasTex(cv),
    tEmis = canvasTex(ev),
    tBack = canvasTex(bv);
  /* ---------- targets ---------- */
  const gbuf = new THREE.WebGLMultipleRenderTargets(IW, IH, 2, { depthBuffer: true, stencilBuffer: false });
  for (const t of gbuf.texture) {
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.type = THREE.UnsignedByteType;
  }
  gbuf.depthTexture = new THREE.DepthTexture(IW, IH, THREE.UnsignedIntType);
  gbuf.depthTexture.minFilter = gbuf.depthTexture.magFilter = THREE.NearestFilter;
  const lit = new THREE.WebGLMultipleRenderTargets(IW, IH, 2, { depthBuffer: false });
  for (const t of lit.texture) {
    t.type = FT;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
  }
  const mkB = d => new THREE.WebGLRenderTarget(Math.max(2, IW >> d), Math.max(2, IH >> d), { type: FT, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
  const dn = [1, 2, 3, 4].map(mkB),
    up = [1, 2, 3].map(mkB);
  /* ---------- passes ---------- */
  const quadG = new THREE.PlaneGeometry(2, 2),
    quadS = new THREE.Scene(),
    quadC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    quad = new THREE.Mesh(quadG, null);
  quad.frustumCulled = false;
  quadS.add(quad);
  const pass = (fs, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SHD.quad, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  const V = (...a) => (a.length === 2 ? new THREE.Vector2(...a) : a.length === 3 ? new THREE.Vector3(...a) : new THREE.Vector4(...a));
  const uL = [...Array(LMAX)].map(() => V(0, 0, 1, 0)),
    uC = [...Array(LMAX)].map(() => V(0, 0, 0, 0));
  const u = {
    gA: { value: gbuf.texture[0] }, gN: { value: gbuf.texture[1] }, gD: { value: gbuf.depthTexture }, tBase: { value: tBase }, tEmis: { value: tEmis }, tBack: { value: tBack }, tSdf: { value: null }, tNoise: { value: Mats.noise },
    uRes: { value: V(IW, IH) }, uLvl: { value: V(16, 16) }, uNF: { value: V(near, far) }, uView: { value: V(0, 0, 1, 1) }, uEye: { value: V(0, 0, 620) }, uTime: { value: 0 }, uBackOn: { value: 0 }, uDepth: { value: 48 }, uIndoor: { value: 0 }, uShadow: { value: 1 }, uInkK: { value: 0.85 }, uFlash: { value: 0 }, uLiq: { value: 0 }, uDim: { value: 0.66 },
    uN: { value: 0 }, uL: { value: uL }, uC: { value: uC },
    uAmb: { value: V(0.3, 0.3, 0.36) }, uAmbS: { value: V(0.5, 0.5, 0.55) }, uKeyDir: { value: V(-0.4, -0.7, 0.55) }, uKeyCol: { value: V(0.4, 0.4, 0.5) }, uFogCol: { value: V(0.2, 0.2, 0.25) }, uFogHot: { value: V(0.4, 0.2, 0.1) }, uDeep: { value: V(0.03, 0.025, 0.03) }, uMist: { value: V(0.4, 0.4, 0.45) }, uWater: { value: V(0.2, 0.34, 0.36) }, uFoam: { value: V(0.6, 0.75, 0.75) }, uFog: { value: V(60, 0.0012, 0, 0.5) },
    uBank: { value: V(0, 1, 0, 0) }, uStorm: { value: 0 },
    uSky: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uCloud: { value: V(0, 0, 0.5, 0) }, uCloudLo: { value: V(0, 0, 0) }, uCloudHi: { value: V(0.3, 0.3, 0.3) }, uMoon: { value: V(0, 0, 0, 0) }, uMoonCol: { value: V(1, 1, 1) }, uWound: { value: V(0, 0, 0, 0) }, uStars: { value: 0 }, uHorizon: { value: 0 }, uBands: { value: 7 },
  };
  const mLight = pass(SHD.light, u);
  const uDn = { t: { value: null }, px: { value: V(0, 0) } },
    uUp = { t: { value: null }, px: { value: V(0, 0) } },
    mDn = pass(SHD.down, uDn),
    mUp = pass(SHD.up, uUp);
  const uf = {
    tCol: { value: lit.texture[0] }, tB0: { value: up[0].texture }, tB1: { value: up[1].texture }, tB2: { value: up[2].texture }, uRes: { value: V(IW, IH) }, uOut: { value: V(IW, IH) }, uTime: u.uTime,
    uImpact: { value: 0 }, uHurt: { value: 0 }, uLow: { value: 0 }, uFade: { value: 1 }, uSlow: { value: 0 }, uRed: { value: 0 }, uWhite: { value: 0 }, uAlt: { value: 0 }, uBloom: { value: 0.9 },
    uLift: { value: V(0.02, 0.012, 0.03) }, uGain: { value: V(1.04, 1, 0.95) }, uGrade: { value: V(1.12, 1.14, 0.95, 1) }, uVig: { value: V(0.015, 0.008, 0.015) }, uInk: { value: V(0, 2, 0.34, 1) },
  };
  const mFinal = pass(SHD.final, uf);
  const run = (m, target) => {
    quad.material = m;
    renderer.setRenderTarget(target);
    renderer.render(quadS, quadC);
  };
  /* ---------- the 3D scene ---------- */
  const scene = new THREE.Scene(),
    cam3 = new THREE.PerspectiveCamera(30, 16 / 9, near, far);
  cam3.matrixAutoUpdate = true;
  const mu = { uTime: u.uTime, uWind: { value: 0.3 }, uHero: { value: V(0, 0, 0) }, tMat: { value: Mats.tex }, tNoise: { value: Mats.noise }, uTint: { value: V(1, 1, 1, 1) }, uCut: { value: 0 }, uBurn: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) } };
  const solid = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SHD.solidV, fragmentShader: SHD.solidF, uniforms: mu, side: THREE.DoubleSide });
  const world = new THREE.Group(),
    backdrop = new THREE.Group();
  scene.add(world, backdrop);
  const D = 620; /* how far the eye stands from the play plane: smaller = stronger perspective */
  let lift = 34; /* how far above the middle of the view the eye sits, so floors show their tops */
  /* ---------- quality ---------- */
  const Q = { level: 2, auto: true, slow: 0, t: 0 };
  function setQuality(q) {
    Q.auto = q === 'auto' || q == null;
    setLevel(Q.auto ? (window.MOBILE ? 1 : 2) : clamp(+q, 0, 2));
  }
  function setLevel(n) {
    Q.level = n;
    u.uShadow.value = n > 0 ? 1 : 0;
    uf.uBloom.value = n > 0 ? 0.9 : 0.6;
    if (shown) size(...shown);
  }
  function pace(dt) {
    if (!Q.auto || Q.level === 0) return;
    Q.t += dt;
    if (dt > 1 / 40) Q.slow += dt;
    if (Q.t > 6) {
      if (Q.slow > 3.6) setLevel(Q.level - 1);
      Q.t = Q.slow = 0;
    }
  }
  /* ---------- the level's distance field: how far every spot is from stone, water and lava ---------- */
  function distanceField(Lv) {
    const K = 4,
      w = Lv.w * K,
      h = Lv.h * K,
      px = T / K,
      INF = 1e6;
    const edt = inside => {
      const d = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = inside((x / K) | 0, (y / K) | 0) ? 0 : INF;
      const a = 1,
        b = Math.SQRT2;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          let v = d[i];
          if (x > 0) v = Math.min(v, d[i - 1] + a);
          if (y > 0) {
            v = Math.min(v, d[i - w] + a);
            if (x > 0) v = Math.min(v, d[i - w - 1] + b);
            if (x < w - 1) v = Math.min(v, d[i - w + 1] + b);
          }
          d[i] = v;
        }
      for (let y = h - 1; y >= 0; y--)
        for (let x = w - 1; x >= 0; x--) {
          const i = y * w + x;
          let v = d[i];
          if (x < w - 1) v = Math.min(v, d[i + 1] + a);
          if (y < h - 1) {
            v = Math.min(v, d[i + w] + a);
            if (x < w - 1) v = Math.min(v, d[i + w + 1] + b);
            if (x > 0) v = Math.min(v, d[i + w - 1] + b);
          }
          d[i] = v;
        }
      return d;
    };
    const g = Lv.g,
      is = (...v) => (x, y) => v.includes(g[y][x]),
      not = f => (x, y) => !f(x, y);
    const enc = (o, i, k) => clamp(((o[k] - i[k]) * px + (o[k] > i[k] ? -px / 2 : px / 2)) / 128 + 0.5, 0, 1) * 255;
    const so = edt(is(1)),
      si = edt(not(is(1)));
    let water = false,
      lava = false;
    for (const row of g)
      for (const v of row) {
        if (v === 4) water = true;
        if (v === 5) lava = true;
      }
    const wo = water ? edt(is(4)) : null,
      wi = water ? edt(not(is(4))) : null,
      lo = lava ? edt(is(5)) : null,
      li = lava ? edt(not(is(5))) : null;
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const k = y * w + x,
          tx = (x / K) | 0,
          ty = (y / K) | 0,
          v = g[ty][tx];
        data[k * 4] = enc(so, si, k);
        data[k * 4 + 1] = water ? 255 - enc(wo, wi, k) : 0;
        data[k * 4 + 2] = lava ? 255 - enc(lo, li, k) : 0;
        let dep = 0;
        if (v === 4 || v === 5) {
          let top = ty;
          while (top > 0 && g[top - 1][tx] === v) top--;
          dep = (y + 0.5) * px - top * T - 2;
        }
        data[k * 4 + 3] = clamp(dep / 64, 0, 1) * 255;
      }
    const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
    if (u.tSdf.value) u.tSdf.value.dispose();
    u.tSdf.value = t;
    u.uLvl.value.set(Lv.w * T, Lv.h * T);
    u.uLiq.value = lava ? 2 : water ? 1 : 0;
  }
  /* ---------- a frame ---------- */
  const eye = { x: 0, y: 0 };
  function setCamera() {
    const z = camZ,
      vw = W / z,
      vh = H / z,
      x0 = camR.x + camPX - camPX / z,
      y0 = camR.y + camPY - camPY / z;
    eye.x = x0 + vw / 2;
    eye.y = y0 + vh / 2 - lift;
    const k = near / D;
    cam3.position.set(eye.x, -eye.y, D);
    cam3.rotation.set(0, 0, 0);
    cam3.updateMatrixWorld();
    cam3.projectionMatrix.makePerspective((-vw / 2) * k, (vw / 2) * k, (vh / 2 - lift) * k, (-vh / 2 - lift) * k, near, far);
    cam3.projectionMatrixInverse.copy(cam3.projectionMatrix).invert();
    u.uView.value.set(x0, y0, vw / IW, vh / IH);
    u.uEye.value.set(eye.x, eye.y, D);
  }
  /* spread whatever shines in `src` into three soft copies: up[0] tight … up[2] wide */
  function glowFrom(src, sw, sh) {
    for (let i = 0; i < 4; i++) {
      uDn.t.value = src;
      uDn.px.value.set(1 / sw, 1 / sh);
      run(mDn, dn[i]);
      src = dn[i].texture;
      sw = dn[i].width;
      sh = dn[i].height;
    }
    for (let i = 2; i >= 0; i--) {
      uUp.t.value = i === 2 ? dn[3].texture : up[i + 1].texture;
      uUp.px.value.set(0.5 / dn[i + 1].width, 0.5 / dn[i + 1].height);
      run(mUp, up[i]);
    }
  }
  function frame(dt, target = null) {
    setCamera();
    if (typeof Backdrops !== 'undefined') Backdrops.follow(backdrop, eye);
    /* the brightest lamps win a place */
    const ls = lights.length > LMAX ? lights.slice().sort((a, b) => b[2] * b[3] - a[2] * a[3]) : lights,
      n = Math.min(Q.level > 0 ? LMAX : 12, ls.length);
    for (let i = 0; i < n; i++) {
      const l = ls[i];
      uL[i].set(l[0], l[1], l[2], l[3]);
      uC[i].set(l[4], l[5], l[6], l[7] && i < (Q.level > 1 ? 14 : 6) ? 1 : 0);
    }
    u.uN.value = n;
    u.uTime.value = time;
    /* the four stretches of burned wheat nearest the eye */
    const fields = (typeof L !== 'undefined' && L && L.grass ? L.grass.filter(q => q.fire) : []).sort((q, r) => Math.abs(q.x0 + q.x1 - 2 * camR.x - W) - Math.abs(r.x0 + r.x1 - 2 * camR.x - W));
    for (let i = 0; i < 4; i++) {
      const q = fields[i];
      if (q) mu.uBurn.value[i].set(q.fire.a, q.fire.b, -q.y, q.fire.k);
      else mu.uBurn.value[i].w = 0;
    }
    if (typeof P !== 'undefined' && P) mu.uHero.value.set(P.x, -P.y, P.dead ? 0 : 0.4 + Math.min(0.8, Math.abs(P.vx) / 150));
    tBase.needsUpdate = true;
    tEmis.needsUpdate = true;
    u.uBackOn.value = backUsed ? 1 : 0;
    if (backUsed) tBack.needsUpdate = true;
    renderer.setRenderTarget(gbuf);
    renderer.clear(true, true, false);
    renderer.render(scene, cam3);
    run(mLight, lit);
    if (typeof Weather !== 'undefined') Weather.draw(lit);
    glowFrom(lit.texture[1], IW, IH);
    run(mFinal, target);
    if (dt) pace(dt);
  }
  /* the game's own picture as a texture, for a dissolve into a cutscene and back */
  let pic = null;
  function picture() {
    pic = pic || new THREE.WebGLRenderTarget(IW, IH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
    const o = uf.uOut.value,
      w = o.x,
      h = o.y;
    o.set(IW, IH);
    frame(0, pic);
    o.set(w, h);
    return pic.texture;
  }
  /* where the game's camera stands, the way a cutscene writes it: place, what it looks at, lens, roll, shift (story/cinema/stage.js) */
  function gameCam() {
    setCamera();
    return [eye.x, -eye.y, D, eye.x, -eye.y, 0, (Math.atan(H / camZ / 2 / D) * 360) / Math.PI, 0, (-2 * lift * camZ) / H];
  }
  /* How many pixels the last pass draws, for a stage of sw × sh. Where the picture goes into the screen a whole number of
     times (twice into 1920 × 1080, four times into 4K), once is enough: the browser repeats each pixel, and what you see is
     the same for a quarter of the work, or a sixteenth. Elsewhere the last pass softens the seams between the pixels itself,
     up to a width that depends on quality. */
  let shown = null;
  function size(sw, sh) {
    shown = [sw, sh];
    const dpr = window.devicePixelRatio || 1,
      pw = Math.round(sw * dpr),
      ph = Math.round(sh * dpr),
      m = Math.round(pw / IW),
      whole = m > 1 && Math.abs(pw - IW * m) < 2 && Math.abs(ph - IH * m) < 2,
      f = Math.ceil(pw / (window.MOBILE ? [1000, 1300, 1600] : [1400, 1700, 2600])[Q.level]),
      w = whole ? IW : Math.round(pw / f),
      h = whole ? IH : Math.round(ph / f);
    renderer.setSize(w, h, false);
    renderer.domElement.style.imageRendering = whole ? 'pixelated' : '';
    uf.uOut.value.set(w, h);
  }
  const setV = (v, a) => (Array.isArray(a) ? v.set(...a) : v.copy(a));
  return { renderer, canvas: renderer.domElement, scene, world, backdrop, cam3, solid, mu, u, uf, gbuf, up, IW, IH, pass, glowFrom, frame, picture, gameCam, size, distanceField, setQuality, Q, V, setV, D, ok, near, far, run, get lift() { return lift; }, set lift(v) { lift = v; } };
})();
/* the names the rest of the game knows the picture's controls by */
const renderer = Render.renderer;
const U = Render.uf;
U.uAmb = { value: new THREE.Vector3(0.4, 0.37, 0.42) }; /* older code sets a level's ambient here; looks (render/looks.js) own it now */
U.uN = Render.u.uN;
let SCALE = 2;
function fit() {
  document.documentElement.classList.toggle('bare', !!(window.desk || document.fullscreenElement)); /* to the very edge of the screen */
  const cs = getComputedStyle(document.body);
  const aw = document.body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = document.body.clientHeight;
  let s = Math.min(aw / W, ah / H);
  if (!window.MOBILE && s >= 2 && Math.floor(s) / s > 0.94) s = Math.floor(s);
  s = Math.max(window.MOBILE ? 0.2 : 0.5, s);
  const sw = Math.floor(W * s),
    sh = Math.floor(H * s);
  stage.style.width = sw + 'px';
  stage.style.height = sh + 'px';
  /* --u is 1% of a 16:9 stage of this height, so screens laid out for 16:9 keep their proportions on a wider phone */
  stage.style.setProperty('--u', Math.min(sw, ((sh * 16) / 9) * (window.MOBILE ? window.MUI || 1.18 : 1)) / 100 + 'px');
  Render.size(sw, sh);
  SCALE = sw / W;
}
addEventListener('resize', fit);
