'use strict';
/* ===== util: numbers, colours, seeded dice, storage ===== */
const W = (typeof window !== 'undefined' && window.MDW) || 480,
  H = 270,
  T = 16,
  RES = 2; /* v33: phones widen the view to their own shape (mobile-boot in index.html) */
const $ = s => document.querySelector(s);
let COOP = null; /* set while a co-op descent is running (net.js) */
let RNG = Math.random;
const R = () => RNG();
const rnd = (a, b) => a + R() * (b - a),
  ri = (a, b) => Math.floor(a + R() * (b - a + 1)),
  pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, t) => {
  const A = hex(a),
    B = hex(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(lerp(v, B[i], t))
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
const wpick = ws => {
  let s = 0;
  for (const k in ws) s += ws[k];
  let r = R() * s;
  for (const k in ws) {
    r -= ws[k];
    if (r <= 0) return k;
  }
  return Object.keys(ws)[0];
};
const hsh = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function mulberry(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function withSeed(seed, fn) {
  const prev = RNG;
  RNG = mulberry(seed >>> 0);
  try {
    return fn();
  } finally {
    RNG = prev;
  }
}
const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null');
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      /* v45: say so once instead of failing quietly (storage full, private window, blocked) */ if (!store.warned) {
        store.warned = true;
        setTimeout(() => {
          try {
            toast("Your progress can't be saved in this browser: its storage is full or blocked.", 2);
          } catch (_) {}
        }, 0);
      }
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  },
};
/* less movement: what the computer asks for, unless the player has said (ui/settings.js, Comfort) */
const RM = (c => c === 'on' || (c !== 'off' && matchMedia('(prefers-reduced-motion: reduce)').matches))((store.get('marrowdeep.settings') || {}).calm);
if (RM) document.documentElement.classList.add('calm');

