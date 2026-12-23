/* one clock for everything in the page: timers, animation frames and performance.now all run on stepped time */
(() => {
  window.__t = performance.now() + 100; let id = 1e6; const q = new Map();
  window.setTimeout = (f, ms = 0, ...a) => { const i = ++id; q.set(i, { f, at: __t + Math.max(0, +ms || 0), a }); return i; };
  window.clearTimeout = window.clearInterval = i => q.delete(i);
  window.setInterval = (f, ms = 16, ...a) => { const i = ++id; q.set(i, { f, at: __t + Math.max(4, +ms || 0), a, every: Math.max(4, +ms || 0) }); return i; };
  performance.now = () => __t;
  window.requestAnimationFrame = f => { if (f === frame) return 1; return setTimeout(() => f(__t), 16); };
  window.cancelAnimationFrame = i => q.delete(i);
  window.stepG = (ms, n = 1) => { for (let i = 0; i < n; i++) { __t += ms; const due = [...q].filter(([, x]) => x.at <= __t).sort((a, b) => a[1].at - b[1].at); for (const [k, x] of due) { if (!q.has(k)) continue; if (x.every) x.at += x.every; else q.delete(k); try { x.f(...x.a); } catch (e) { console.error('timer ' + (e && e.stack || e)); } } last = __t - ms; frame(__t); } };
})();
