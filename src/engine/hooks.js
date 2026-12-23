'use strict';
/* ===== hooks: how one module adds to another's function =====
   The game is built in layers: loot, talents, co-op, regions and bosses all have something to do when a level loads or a
   foe is hit. They used to do it by re-assigning the function and calling the old copy, 43 deep in the worst case. Now
   each layer is registered here, by name, and the chain for any function can be read back:

     before('hurtPlayer','combat/roles',function(dmg,src){ … })          runs first; the newest runs first
     after ('loadLevel','world/traps',function(result,idx,opt){ … })     runs when the function is done; the oldest runs first
     filter('xpNext','home/long-climb',function(result,lvl){ return … }) like after, but what it returns becomes the result
     around('update','world/cold-open',next=>function(dt){ … next(dt) … }) for the few that must stop or change the call

   Order is load order (src/manifest.js). In the console:
     Hooks.list('loadLevel')   every layer on a function, in the order it runs
     Hooks.names()             every function that has layers, deepest first
     Hooks.profile(5)          time each layer for 5 seconds of play and print the slowest */
const Hooks = (function () {
  const G = typeof window !== 'undefined' ? window : globalThis,
    reg = Object.create(null);
  let prof = null;
  const timed = (s, fn) =>
    function (...a) {
      if (!prof) return fn.apply(this, a);
      const t = performance.now();
      try {
        return fn.apply(this, a);
      } finally {
        const k = s.name + ' · ' + s.who,
          p = prof[k] || (prof[k] = { ms: 0, n: 0 });
        p.ms += performance.now() - t;
        p.n++;
      }
    };
  /* neighbouring before/after layers run as one flat list; an around wraps everything registered before it */
  function compile(r) {
    let f = r.base,
      pre = [],
      post = [];
    const flush = () => {
      if (!pre.length && !post.length) return;
      const inner = f,
        b = pre.slice().reverse(),
        a = post.slice();
      f = function (...args) {
        for (let i = 0; i < b.length; i++) b[i].fn.apply(this, args);
        let res = inner.apply(this, args);
        for (let i = 0; i < a.length; i++) {
          const v = a[i].fn.call(this, res, ...args);
          if (a[i].kind === 'filter') res = v;
        }
        return res;
      };
      pre = [];
      post = [];
    };
    for (const s of r.steps) {
      if (s.kind === 'before') pre.push(s);
      else if (s.kind !== 'around') post.push(s);
      else {
        flush();
        f = timed(s, s.make(f));
      }
    }
    flush();
    Object.defineProperty(f, 'name', { value: r.name, configurable: true });
    return f;
  }
  function add(kind, name, who, fn) {
    let r = reg[name];
    const cur = G[name];
    if (typeof cur !== 'function') throw new Error(`${who}: there is no function "${name}" to hook. Is it loaded later, or declared with let/const?`);
    if (!r || r.run !== cur)
      r = reg[name] = {
        name,
        base: cur,
        steps: r && r.run !== cur ? [] : [],
        run: null,
      }; /* re-assigned by hand since: start again from what is there */
    const s = { kind, name, who };
    if (kind === 'around') s.make = fn;
    else s.fn = timed(s, fn);
    r.steps.push(s);
    G[name] = r.run = compile(r);
  }
  return {
    add,
    names: () =>
      Object.values(reg)
        .map(r => [r.name, r.steps.length])
        .sort((a, b) => b[1] - a[1]),
    list(name) {
      const r = reg[name];
      if (!r) return [];
      const b = r.steps.filter(s => s.kind === 'before').reverse(),
        a = r.steps.filter(s => s.kind === 'after' || s.kind === 'filter'),
        w = r.steps.filter(s => s.kind === 'around').reverse();
      return [...w, ...b, { kind: 'itself', who: r.base.name || name }, ...a].map(s => `${s.kind.padEnd(7)} ${s.who}`);
    },
    profile(sec) {
      prof = {};
      setTimeout(
        () => {
          const t = Object.entries(prof)
            .map(([k, v]) => ({ layer: k, ms: +v.ms.toFixed(1), calls: v.n }))
            .sort((a, b) => b.ms - a.ms)
            .slice(0, 25);
          prof = null;
          console.table(t);
        },
        (sec || 5) * 1000
      );
    },
  };
})();
const before = (name, who, fn) => Hooks.add('before', name, who, fn),
  after = (name, who, fn) => Hooks.add('after', name, who, fn),
  filter = (name, who, fn) => Hooks.add('filter', name, who, fn),
  around = (name, who, make) => Hooks.add('around', name, who, make);
