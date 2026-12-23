'use strict';
/* ===== weather: snow, rain, sand, embers, dust =====
   Points that live in depth, from in front of the fighters to far behind them, worked out on the graphics card from the
   clock alone. They wrap round whatever the camera sees, so there is nothing to keep track of and nothing to paint.
     Weather.set(name)   the region's weather (WEATHER below); looks.js calls it
     Weather.gust        1 is a normal day; a sandstorm raises it (world/regions.js)
     Weather.draw()      after the light, before the glow (pipeline.js)
   A kind: n how many · v speed · size in game pixels · shape [wide, tall] · col, col2 · a how solid · e how much it glows ·
   wob [how far, how fast] · z [front, back] · blink */
const WXKIND = {
  snow: { n: 420, v: [-20, 34], size: 1.7, col: '#eef4f8', col2: '#b8c8d4', a: 0.92, wob: [7, 0.9], z: [70, -620] },
  snowfall: { n: 760, v: [-70, 60], size: 1.8, col: '#f2f7fa', col2: '#b4c6d4', a: 0.94, wob: [9, 1.3], z: [80, -620] },
  rain: { n: 260, v: [-26, 430], size: 9, shape: [0.09, 1], col: '#a9a48e', col2: '#6e6a58', a: 0.5, wob: [0, 0], z: [50, -420] },
  sand: { n: 420, v: [150, 10], size: 3.4, shape: [1, 0.3], col: '#f0dcae', col2: '#c8a870', a: 0.62, wob: [0, 0], z: [80, -460] },
  embers: { n: 130, v: [9, -30], size: 1.5, col: '#ffb04a', col2: '#ff5a20', a: 1, e: 1, wob: [10, 1.6], z: [70, -460], blink: 1.7 },
  emberfall: { n: 230, v: [16, -46], size: 1.6, col: '#ffb54e', col2: '#ff5220', a: 1, e: 1, wob: [12, 1.7], z: [70, -460], blink: 2.1 },
  ash: { n: 150, v: [-9, 13], size: 1.6, col: '#a89c98', col2: '#5e5454', a: 0.7, wob: [8, 0.9], z: [70, -420] },
  ashup: { n: 280, v: [7, -26], size: 1.7, col: '#cfc0b4', col2: '#6e5c58', a: 0.8, wob: [9, 0.8], z: [80, -480] },
  chaff: { n: 120, v: [15, 6], size: 1.5, col: '#f0bc6c', col2: '#a87a3c', a: 0.75, wob: [10, 1.4], z: [70, -420], blink: 0.7 },
  dust: { n: 90, v: [3, -1.5], size: 1.3, col: '#f2dcae', col2: '#a88e60', a: 0.5, wob: [7, 0.5], z: [50, -260], blink: 0.35 },
  fireflies: { n: 46, v: [2, -1], size: 1.6, col: '#d6f08a', col2: '#8cc85a', a: 1, e: 1, wob: [22, 0.55], z: [40, -300], blink: 0.32 },
  petals: { n: 210, v: [14, 20], size: 2, shape: [1, 0.7], col: '#fbe2ec', col2: '#e8a8c0', a: 0.95, wob: [16, 1.1], z: [70, -460], blink: 1.2 },
  feathers: { n: 60, v: [-12, 17], size: 2.4, shape: [1, 0.45], col: '#2a2430', col2: '#0e0b10', a: 0.95, wob: [20, 1], z: [60, -340] },
  souls: { n: 40, v: [0, -11], size: 1.8, col: '#ffeec0', col2: '#ffc87a', a: 1, e: 1, wob: [14, 0.6], z: [30, -460], blink: 0.22 },
};
/* what falls where. Names are the looks' (looks.js) */
const WEATHER = {
  kesh: ['embers', 'ash'], meadow: ['chaff', 'embers'], odo: ['embers', 'chaff'], fen: ['fireflies'], sisters: ['fireflies'], ashes: ['sand'], preacher: ['sand', 'ash'],
  pass: ['snow'], merrow: ['snowfall'], cabin: ['snow'], fort: ['snow'], piet: ['snow', 'embers'], villages: ['chaff'], brann: ['embers', 'ash'],
  slums: ['rain'], tithe: ['dust'], oldcity: ['dust'], choir: ['dust'], cathedral: ['dust'], royal: ['dust'], bridge: ['embers', 'ash'], rook: ['embers', 'ash'], gideon: ['embers', 'ash'],
  hell: ['embers', 'ashup'], mother: ['souls', 'ashup'], kiln: ['emberfall'], saint: ['emberfall'], breach: ['ashup'], count: ['ashup', 'embers'], garden: ['petals'], spire: ['snow', 'feathers'],
};
SHD.wxV = `precision highp float;
in vec4 seed; uniform mat4 viewMatrix, projectionMatrix; uniform vec2 uOff,uCam,uView; uniform vec2 uZ,uWob; uniform vec3 uSize; uniform float uTime,uD,uPx,uBlink; out float vK,vA;
void main(){ float z=mix(uZ.x,uZ.y,seed.z*seed.z*.6+seed.z*.4); float s=(uD-z)/uD; vec2 box=uView*s*1.12+24.; float q=.6+.8*seed.w;
  vec2 p=seed.xy*box+uOff*q; p.x+=sin(uTime*uWob.y*(.6+seed.w)+seed.y*40.)*uWob.x; p.y+=cos(uTime*uWob.y*(.5+seed.x)+seed.z*40.)*uWob.x*.5; vec2 o=uCam-box*.5; p=mod(p-o,box)+o;
  vK=seed.w; vA=uBlink>0.?smoothstep(-.35,.35,sin(uTime*uBlink*(.7+.6*seed.y)*6.28+seed.x*40.)):1.; vA*=1.-.6*smoothstep(0.,-600.,z);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,z,1.); gl_PointSize=max(uSize.x>4.?3.:1.,floor(uSize.x*(.7+.6*seed.y)*uPx/s+.5)); }`;
SHD.wxF = `precision highp float; precision highp int;
in float vK,vA; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; uniform sampler2D gD; uniform vec3 uCol,uCol2,uSize; uniform vec2 uAE;
void main(){ if(gl_FragCoord.z>texelFetch(gD,ivec2(gl_FragCoord.xy),0).r) discard; vec2 p=abs(gl_PointCoord-.5); if(p.x>.5*uSize.y||p.y>.5*uSize.z) discard;
  float a=uAE.x*vA; if(a<.03) discard; vec3 c=mix(uCol2,uCol,smoothstep(.2,.8,vK)); oC=vec4(c,a); oG=vec4(c*uAE.y,a); }`;

const Weather = (() => {
  const scene = new THREE.Scene(),
    sys = {},
    r = mulberry(77);
  let on = [],
    gust = 1;
  function make(k) {
    const o = WXKIND[k],
      s = new Float32Array(o.n * 4),
      g = new THREE.BufferGeometry(),
      sh = o.shape || [1, 1];
    for (let i = 0; i < s.length; i++) s[i] = r();
    g.setAttribute('seed', new THREE.BufferAttribute(s, 4));
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(o.n * 3), 3));
    const m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: SHD.wxV, fragmentShader: SHD.wxF, transparent: true, depthTest: false, depthWrite: false,
      uniforms: {
        uOff: { value: new THREE.Vector2() }, uCam: { value: new THREE.Vector2() }, uView: { value: new THREE.Vector2() }, uZ: { value: new THREE.Vector2(...o.z) }, uWob: { value: new THREE.Vector2(...o.wob) }, uSize: { value: new THREE.Vector3(o.size, ...sh) },
        uTime: Render.u.uTime, uD: { value: Render.D }, uPx: { value: RES }, uBlink: { value: o.blink || 0 }, gD: { value: Render.gbuf.depthTexture }, uCol: { value: new THREE.Vector3(...rgb01(o.col)) }, uCol2: { value: new THREE.Vector3(...rgb01(o.col2)) }, uAE: { value: new THREE.Vector2(o.a, o.e || 0) },
      },
    });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    return { o, p, x: 0, y: 0 };
  }
  function set(name) {
    scene.clear();
    on = (WEATHER[name] || []).map(k => (sys[k] = sys[k] || make(k)));
    for (const q of on) scene.add(q.p);
    gust = 1;
  }
  let last = 0;
  function draw(target) {
    if (!on.length) return;
    const dt = clamp(time - last, 0, 0.1),
      c = Render.cam3.position;
    last = time;
    for (const q of on) {
      const u = q.p.material.uniforms,
        n = Math.round(q.o.n * (Render.Q.level > 0 ? 1 : 0.5) * Math.min(1, 0.55 + gust * 0.45));
      q.x += q.o.v[0] * dt * gust;
      q.y -= q.o.v[1] * dt * (1 + (gust - 1) * 0.3);
      u.uOff.value.set(q.x, q.y);
      u.uCam.value.set(c.x, c.y + Render.lift);
      u.uView.value.set(W / camZ, H / camZ);
      u.uAE.value.x = Math.min(1, q.o.a * (0.8 + gust * 0.2));
      q.p.geometry.setDrawRange(0, n);
    }
    Render.renderer.setRenderTarget(target);
    Render.renderer.render(scene, Render.cam3);
  }
  return { set, draw, get gust() { return gust; }, set gust(v) { gust = v; } };
})();
