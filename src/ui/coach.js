'use strict';
/* ===== the coach =====
   One line at a time, at the top of the picture: a key, and what it does for you right now. It waits until you have done
   it, says so, and leaves. Everything the game has to teach goes through here, where it matters and never before.

     Coach.say({ id, k: ['A','D'], t: 'Run', done: () => …, art: 'hem', once: true, min, max, need: () => … })
       k      keys, as the game names them (they are shown as whatever you have bound or are holding: ui/controls.js)
       art    an art's id instead: its key and its picture, and the key on the bar is pointed at
       done   true once you have done it (asked every frame); without it the line stays `max` seconds
       once   only ever shown once on this machine
       need   if it stops being true the line goes away without a word */
const Coach = (() => {
  const el = document.createElement('div');
  el.id = 'coach';
  el.className = 'layer';
  el.setAttribute('role', 'status');
  stage.appendChild(el);
  let cur = null,
    q = [],
    seen = null;
  const known = () => seen || (seen = store.get('marrowdeep.taught') || {});
  const learned = id => !!known()[id];
  function learn(id) {
    if (!id || known()[id]) return;
    known()[id] = 1;
    store.set('marrowdeep.taught', known());
  }
  const keyOf = o => (o.art ? [String(Math.max(0, P.arts.indexOf(o.art)) + 1)] : o.k || []);
  function say(o) {
    if (o.once && learned(o.id)) return false;
    if ((cur && cur.id === o.id) || q.some(x => x.id === o.id)) return true;
    if (o.now) {
      q = [];
      if (cur) leave(false);
    }
    q.push(o);
    return true;
  }
  function show(o) {
    cur = o;
    o.at = time;
    const d = document.createElement('div');
    d.className = 'co';
    const ks = keyOf(o),
      keys = (ks.join() === 'A,D' ? ['A D'] : ks).map(k => `<kbd>${k}</kbd>`).join(''); /* one stick, not two */
    d.innerHTML = (o.art ? `<img alt="" src="${ArtIcon.url(o.art)}">` : '') + `<span class="ks">${window.MOBILE && o.m ? `<em>${o.m}</em>` : keys}</span><span class="t">${o.t}</span><i></i>`;
    el.replaceChildren(d);
    o.el = d;
    place();
    AU.ting && AU.tone('triangle', 660, 880, 0.12, 0.05, 0.3);
    point(o.art);
  }
  /* under whatever else is up there: a foe's name, who speaks, a boss's call */
  let placed = 0;
  function place() {
    placed = time + 0.15;
    const top = el.getBoundingClientRect().top,
      zoom = +getComputedStyle(cur.el).zoom || 1;
    let y = 0;
    for (const e of stage.querySelectorAll('#target.on, #bossbar.on, #bossbar.on .wg, #caption.on > *, #bossname.call.on > *')) if (e.textContent.trim()) y = Math.max(y, e.getBoundingClientRect().bottom - top);
    cur.el.style.setProperty('--under', Math.round(y / zoom) + 'px');
  }
  function point(id) {
    document.querySelectorAll('#abar .ab').forEach((b, i) => b.classList.toggle('look', !!id && P.arts[i] === id));
  }
  function leave(ok) {
    const o = cur;
    cur = null;
    if (!o) return;
    point(null);
    if (ok && o.once) learn(o.id);
    const d = o.el;
    d.classList.add(ok ? 'ok' : 'go');
    if (ok) AU.tone('triangle', 880, 1320, 0.14, 0.06, 0.35);
    setTimeout(() => d.remove(), ok ? 620 : 260);
    if (o.then) o.then(ok);
  }
  function tick() {
    const on = mode === 'play' && P && !P.dead && !SC.on && !cut;
    el.hidden = !on;
    if (!on) return;
    if (!cur) {
      if (el.firstChild && !el.firstChild.classList.contains('go')) return; /* let the last one finish leaving */
      const o = q.shift();
      if (o && (!o.need || o.need())) show(o);
      return;
    }
    const t = time - cur.at;
    if (time > placed || placed > time + 1) place();
    if (cur.need && !cur.need()) return leave(false);
    if (cur.done && t > (cur.min || 0.15) && cur.done()) return leave(true);
    if (t > (cur.max || (cur.done ? 1e9 : 5))) leave(!cur.done);
  }
  function clear() {
    q = [];
    if (cur) leave(false);
  }
  return { say, tick, clear, learned, learn, place: () => cur && place(), forget: () => (seen = {}), get cur() { return cur; } };
})();
after('frame', 'ui/coach', Coach.tick);
after('caption', 'ui/coach', Coach.place);
before('loadLevel', 'ui/coach', Coach.clear);
