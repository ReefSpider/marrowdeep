'use strict';
/* ===== the four keys =====
   P.arts says which art sits on which key. A new one takes the first empty key by itself; to change them, click a key in
   the satchel or in the Marrow (artRow) and pick from the ones you know. The bar shows what each one is, whether you can
   afford it, and how long until it is back. Beside the grit orb, two pips count your rolls. */

/* ---------- a picture for each art, modelled like everything else ---------- */
const ArtIcon = (() => {
  const { mat, tube, ball, box, at, line, dot, VOID } = Fig,
    iron = mat('#8b8f9c', 'metal'),
    dark = mat('#3b3a44', 'metal'),
    brass = mat('#a8843e', 'metal'),
    red = mat('#c22a20'),
    wet = mat('#ff5238', 'glow'),
    bone = mat('#d6c8a6', 'bone'),
    stone = mat('#6a5f5a'),
    wrap = mat('#5a2420'),
    pale = mat('#dfe6ff', 'glow');
  const PIC = {
    hem: () => {
      tube([[-15, -13, 0], [-6, -4, 0], [5, 6, 0], [16, 17, 0]], [0.4, 3.4, 3, 0.2], red, { n: 8 });
      tube([[-9, -7, 3], [4, 5, 3], [13, 14, 2]], [0.2, 1.5, 0.2], wet, { n: 6, ink: -1 });
      for (const [x, y, r] of [[-14, 0, 2.2], [-5, -14, 2.6], [2, -7, 1.6], [-10, 9, 1.5], [13, 3, 1.7]]) ball([x, y, 1], r, red, { n: 7, m: 4 });
    },
    slam: () => {
      for (let i = 0; i < 6; i++) {
        const a = [-15, -10, -6, 6, 10, 15][i],
          h = [7, 12, 6, 7, 13, 6][i];
        tube([[a * 0.7, -15, 0], [a, -15 + h, 1]], [3, 0.3], stone, { n: 5 });
      }
      box([0, -17, 0], [38, 4, 8], dark, { ink: 0.1 });
      tube([[0, 17, 2], [0, 10, 2]], [1.6, 1.6], wrap, { n: 6 });
      tube([[-6.5, 9.4, 2], [6.5, 9.4, 2]], [1.5, 1.5], brass, { n: 6 });
      tube([[0, 9, 2], [0, -9, 2], [0, -15, 2]], [[3.2, 1.2], [2.7, 1], [0.3, 0.3]], iron, { n: 6 });
      ball([0, 18.4, 2], 2.2, brass, { n: 7, m: 4 });
    },
    iai: () => {
      tube([[-17, -10, 0], [-6, -4, 0], [6, 1, 0]], [2.3, 2.3, 2], dark, { n: 7 });
      tube([[-3, 7, 3], [6, 9.4, 3], [17, 10.4, 2]], [[1.7, 0.7], [1.5, 0.6], [0.2, 0.2]], iron, { n: 6 });
      tube([[-12, 3, 3], [-3.6, 6.8, 3]], [1.7, 1.7], wrap, { n: 6 });
      ball([-3.4, 6.9, 3.4], [1.4, 3.2, 2.4], brass, { n: 8, m: 4 });
      for (const [y, l] of [[14.6, 17], [16.4, 9]]) line([-l + 4, y - 3, 4], [l, y, 4], pale, 4, { bias: 2 });
    },
    bell: () => {
      tube([[0, -13, 0], [0, -10, 0], [0, -3, 0], [0, 6, 0], [0, 11, 0], [0, 13, 0]], [[14, 11], [13, 10], [9.6, 8], [8, 6.6], [5, 4], [1, 1]], mat('#8d95bd', 'metal'), { n: 14 });
      tube([[0, -13.4, 0], [0, -11, 0]], [[14.6, 11.6], [14.3, 11.3]], mat('#4b5078', 'metal'), { n: 14 });
      ball([0, -15.4, 3], 2.6, dark, { n: 8, m: 5 });
      ball([0, 15, 0], [2.2, 2.4, 1.2], dark, { n: 8, m: 4 });
      for (const s of [-1, 1]) for (const q of [0, 1]) line([s * (15 + q * 3), -4 + q * -3, 2], [s * (16.4 + q * 3), 3 + q * 3, 2], pale, 3, { bias: 1 });
    },
    teth: () => {
      for (let i = 0; i < 4; i++) {
        const x = -15 + i * 7.2,
          y = -14 + i * 6.6,
          p = [...Array(9)].map((_, j) => {
            const a = (j / 8) * Math.PI * 2,
              u = Math.cos(a) * 4.6,
              v = Math.sin(a) * 2.3 * (i % 2 ? 0.35 : 1);
            return [x + u * 0.74 - v * 0.68, y + u * 0.68 + v * 0.74, i % 2 ? 1.5 : 0];
          });
        tube(p, p.map(() => 1.25), i % 2 ? mat('#8a1a16', 'metal') : mat('#c8352a', 'metal'), { n: 5, cap: 0 });
      }
      tube([[8, 6, 2], [14, 12, 2], [18, 8, 2], [16, 2, 2], [12, 1, 2]], [1.8, 2, 1.9, 1.5, 0.1], iron, { n: 7 });
      tube([[13, 11, 2], [9, 17, 2], [4, 16, 2]], [1.7, 1.3, 0.1], iron, { n: 6 });
    },
    hound: () => at([-5, -3, 0], { s: 10.5 }, () => Body.H.hound(mat('#3a3038', 'metal'), { eye: mat('#ff4a2e', 'glow') })),
  };
  const have = {};
  /* lit when it is yours, a dark shape when it is not */
  /* anything built from Fig's shapes in a space 36 across, as an icon */
  function paint(fn) {
    const c = document.createElement('canvas');
    c.width = c.height = 88;
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 44, 44);
    Fig.begin(g);
    fn();
    Fig.end(g, { edge: 2, rim: 40 });
    return c;
  }
  function get(id) {
    if (have[id]) return have[id];
    const c = paint(PIC[id]);
    c.url = c.toDataURL();
    return (have[id] = c);
  }
  return { get, paint, has: id => !!PIC[id], url: id => get(id).url };
})();

/* what each does, short enough to read in a fight and long enough to know why you'd want it */
const ART_TXT = {
  hem: ['A lance of your blood goes through everyone in line.', 'Whoever dies of it bursts, and that can kill his neighbours too.', 'Aims at the mouse.'],
  slam: ['Leap, and crash down where you point.', 'The crater throws them into the air. One blow finishes anyone in the air.', 'A plunge (Down + Strike in the air) becomes one too.'],
  iai: ['Sheathe, then cut through a whole file in one step.', 'The wounds open a heartbeat later.', 'Hold the key to wait for your moment.'],
  bell: ['A bell falls on you that nobody else hears.', 'Everything near stands stunned for 2.6 s. One blow finishes each of them.', 'Bosses only reel.'],
  teth: ['A chain that drags up to three foes to your feet.', 'Or drags you: to stone, to iron rings, to anything too big to drag.', 'Aims at the mouse. Hold Up to throw it straight up.'],
  hound: ['Ten seconds of something else in your skin.', 'Longer arms, harder and faster blows, stolen life, and a roll that mauls. Kills keep him longer.', 'Rage fills as you bleed and make others bleed.'],
};
const artPrice = id => (ART[id].rage ? 'a full rage bar' : `${Math.round(artCost(id))} grit`);
const artsKnown = () => Object.keys(ART).filter(has);

/* ---------- which art is on which key ---------- */
function syncArts() {
  if (!P || P._remote) return;
  const l = (P.arts = Array.isArray(P.arts) ? P.arts.slice(0, 4) : []);
  while (l.length < 4) l.push(null);
  for (let i = 0; i < 4; i++) if (l[i] && (!ART[l[i]] || !has(l[i]) || l.indexOf(l[i]) < i)) l[i] = null;
  for (const id of artsKnown()) {
    if (l.includes(id)) continue;
    const i = l.indexOf(null);
    if (i >= 0) l[i] = id;
  }
}
after('syncTree', 'ui/art-bar', syncArts);
/* put an art on a key; what was there goes to where it came from */
function setArt(i, id) {
  const j = P.arts.indexOf(id);
  if (j >= 0) P.arts[j] = P.arts[i];
  P.arts[i] = id;
  if (typeof saveGame === 'function' && !P.lent) saveGame();
}

/* ---------- on the screen while you play ---------- */
const abEls = [...document.querySelectorAll('#abar .ab')];
const rollEl = document.createElement('div');
rollEl.id = 'rolls';
rollEl.innerHTML = '<i></i><i></i><i></i><i></i>';
$('#abar').after(rollEl);
let artWas = '';
after('updHud', 'ui/art-bar', function () {
  if (!P || !P.arts) return;
  const key = P.arts.join() + Controls.stamp;
  abEls.forEach((el, i) => {
    const id = P.arts[i];
    if (el._id !== id || el._st !== Controls.stamp) {
      el._id = id;
      el._st = Controls.stamp;
      el._n = null;
      const l = Controls.label('s' + (i + 1));
      el.innerHTML = `<small${l.b != null ? ' class="pad"' : ''}>${l.t}</small>` + (id ? `<img alt="${ART[id].n}" src="${ArtIcon.url(id)}"><b></b>` : '');
    }
    el.classList.toggle('on', !!id);
    if (!id) {
      el.classList.remove('ready', 'poor');
      el.style.setProperty('--cd', 0);
      return;
    }
    const a = ART[id],
      why = artReady(id),
      cd = a.rage ? (P.houndT > 0 ? 0 : 1 - P.rage / a.rage) : clamp((P.cd[id] || 0) / a.cd, 0, 1),
      n = a.rage ? '' : String(Math.round(artCost(id)));
    if (el._n !== n) {
      el._n = n;
      el.lastChild.textContent = n;
    }
    const f = cd.toFixed(3);
    if (el._cd !== f) el.style.setProperty('--cd', (el._cd = f));
    const ready = !why || why === 'on';
    if (ready && el._r === false) {
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    }
    el._r = ready;
    el.classList.toggle('ready', ready);
    el.classList.toggle('poor', why === 'grit');
  });
  if (key !== artWas) {
    artWas = key;
    $('#abar').classList.toggle('none', !P.arts.some(Boolean));
  }
  const m = rollMax(),
    r = P.rolls == null ? m : P.rolls;
  [...rollEl.children].forEach((el, i) => {
    const v = clamp(r - i, 0, 1),
      s = i >= m ? 'x' : v.toFixed(2);
    if (el._v === s) return;
    el._v = s;
    el.hidden = i >= m;
    el.style.setProperty('--f', v.toFixed(2));
    el.classList.toggle('full', v >= 1);
  });
});
/* you pressed it and couldn't pay */
function artBarShort(id) {
  const i = P.arts.indexOf(id),
    el = ART[id].rage ? $('#rage') : $('.orbf.grit');
  for (const e of [abEls[i], el]) {
    if (!e) continue;
    e.classList.remove('short');
    void e.offsetWidth;
    e.classList.add('short');
  }
}

/* ---------- pointing at one ---------- */
function abTip(id, i) {
  if (!id) return `<div class="g">Key ${i + 1} · empty</div><div class="w" style="margin-top:.35em;text-align:left">Arts come from the Marrow (T) and from the bosses you put down.</div>`;
  const t = ART_TXT[id],
    why = artReady(id),
    st = why === 'cd' ? `Back in ${Math.max(0, P.cd[id]).toFixed(1)} s` : why === 'grit' ? 'Not enough grit. Land some blows.' : why === 'rage' ? `Rage ${Math.floor(P.rage)}%` : why === 'on' ? `${P.houndT.toFixed(1)} s left` : 'Ready';
  return (
    `<div style="color:#ff9a7a;font-size:1.15em">${ART[id].n} <span class="g">· key ${i + 1} · ${artPrice(id)}</span></div>` +
    `<div class="w" style="margin-top:.35em;text-align:left">${t[0]} ${t[1]}</div>` +
    `<div class="g" style="margin-top:.3em;text-align:left">${t[2]}</div>` +
    `<div style="margin-top:.3em;color:#e8c25a">${st}</div>`
  );
}

/* ---------- changing them ---------- */
let artPick = null;
function artRow(host) {
  const d = document.createElement('div');
  d.className = 'artRow';
  host.appendChild(d);
  const draw = () => {
    d.innerHTML = '';
    P.arts.forEach((id, i) => {
      const b = document.createElement('button');
      b.className = 'artSlot' + (id ? ' on' : '');
      b.innerHTML = `<small>${i + 1}</small>` + (id ? `<img alt="${ART[id].n}" src="${ArtIcon.url(id)}">` : '');
      b.setAttribute('aria-label', id ? `Key ${i + 1}: ${ART[id].n}. Change` : `Key ${i + 1}: empty`);
      b.onpointerenter = () => !artPick && showTipHTML(abTip(id, i), b);
      b.onpointerleave = () => !artPick && hideTip();
      b.onclick = e => {
        e.stopPropagation();
        pick(i, b);
      };
      d.appendChild(b);
    });
  };
  const pick = (i, b) => {
    closePick();
    const l = artsKnown();
    if (!l.length) {
      invMsg('No arts yet. Take a Brand in the Marrow (T).');
      return;
    }
    hideTip();
    const m = document.createElement('div');
    m.className = 'artPick';
    m.innerHTML = `<div class="h">Key ${i + 1}</div>`;
    for (const id of l) {
      const o = document.createElement('button'),
        j = P.arts.indexOf(id);
      o.className = j === i ? 'cur' : '';
      o.innerHTML = `<img alt="" src="${ArtIcon.url(id)}"><span><b>${ART[id].n}</b> <i>${artPrice(id)}${j >= 0 && j !== i ? ` · now on ${j + 1}` : ''}</i><br>${ART_TXT[id][0]}</span>`;
      o.onclick = e => {
        e.stopPropagation();
        setArt(i, id);
        AU.clang && AU.tone('triangle', 420, 300, 0.08, 0.12, 0.1);
        closePick();
        draw();
      };
      m.appendChild(o);
    }
    stage.appendChild(m);
    artPick = m;
    const s = stage.getBoundingClientRect(),
      r = b.getBoundingClientRect();
    m.style.left = clamp(r.left - s.left, 8, s.width - m.offsetWidth - 8) + 'px';
    m.style.top = clamp(r.top - s.top - m.offsetHeight - 8, 8, s.height - m.offsetHeight - 8) + 'px';
    m.querySelector('button').focus({ preventScroll: true });
  };
  draw();
  return d;
}
function closePick() {
  if (artPick) artPick.remove();
  artPick = null;
}
addEventListener('pointerdown', e => artPick && !artPick.contains(e.target) && closePick());
addEventListener(
  'keydown',
  e => {
    if (!artPick || norm(e) !== 'Escape') return;
    e.stopImmediatePropagation();
    e.preventDefault();
    closePick();
  },
  true
);
/* under what you wear */
after('renderInv', 'ui/art-bar', function () {
  const st = $('#stats');
  if (!st) return;
  closePick();
  const old = st.parentElement.querySelector('.artRow');
  if (old) old.remove();
  const box = document.createElement('div');
  artRow(box);
  st.before(box.firstChild);
});
before('toggleInv', 'ui/art-bar', closePick);
