'use strict';
/* ===== pages: a whole screen to read, over the title or over the game =====
     Page.open({ id, title, sub, build(box), from })     from: 'title', 'pause', 'pause:journal' or 'play'
     Page.close()                                        back to where it was opened
   The deeds (story/deeds.js), the guide (ui/guide.js) and the credits (below) are pages. Esc or B goes back. */
const Page = (() => {
  let el = null,
    cur = null;
  function make() {
    el = document.createElement('div');
    el.className = 'screen';
    el.id = 'pageScr';
    el.hidden = true;
    el.innerHTML = '<h2 class="mh"></h2><p class="pgS"></p><div class="pgB"></div><div class="row"><button class="btn ghost" id="pgBack">Back <kbd>Esc</kbd></button></div>';
    stage.appendChild(el);
    $('#pgBack').onclick = close;
  }
  function open(o) {
    if (!el) make();
    cur = o;
    mode = 'page';
    hud.hidden = true;
    $('#title').hidden = true;
    $('#pause').hidden = true;
    el.dataset.page = o.id;
    el.querySelector('.mh').textContent = o.title;
    el.querySelector('.pgS').textContent = o.sub || '';
    const b = el.querySelector('.pgB');
    b.innerHTML = '';
    b.scrollTop = 0;
    o.build(b);
    el.hidden = false;
    const f = b.querySelector('button, [tabindex="0"]') || $('#pgBack');
    if (Controls.dev === 'pad') Controls.focusOn(f);
    else f.focus({ preventScroll: true });
  }
  function close() {
    if (!cur) return;
    const [where, view] = (cur.from || 'play').split(':'),
      then = cur.then;
    cur = null;
    el.hidden = true;
    hideTip();
    if (where === 'title') {
      mode = 'title';
      $('#title').hidden = false;
    } else if (where === 'pause') {
      openPause();
      pauseView(view || 'main');
    } else {
      mode = 'play';
      hud.hidden = false;
    }
    if (then) then();
  }
  addEventListener(
    'keydown',
    e => {
      if (mode !== 'page' || !cur) return;
      if (e.key === 'Escape' || (cur.key && cur.key === e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      } else if (cur.keys && cur.keys(e)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
  /* menus are shut from outside when the party moves on, or somebody goes down */
  const drop = () => {
    if (mode !== 'page') return;
    cur = null;
    el.hidden = true;
  };
  return { open, close, drop, get from() { return cur && cur.from; }, get id() { return cur && cur.id; } };
})();

/* ---------- small print on the title ---------- */
const TitleLinks = [];
function titleLink(id, label, fn, show) {
  TitleLinks.push({ id, show });
  let row = $('#title .tlinks');
  if (!row) {
    row = document.createElement('div');
    row.className = 'tlinks';
    $('#title').insertBefore(row, $('#title .keyhint') || null);
  }
  const b = document.createElement('button');
  b.id = id;
  b.className = 'tlink';
  b.textContent = label;
  b.style.order = ['tGuide', 'tDeeds', 'tCredits', 'tQuit'].indexOf(id);
  b.onclick = fn;
  row.appendChild(b);
}

/* ---------- credits ---------- */
/* who and what made this. Every library, font and recording in the game is named here: add to it when you add one */
const CREDITS = [
  ['Marrowdeep', ['A game by BT', 'Design, writing, code and painted figures made with Claude, by Anthropic']],
  ['Pictures', ['Story panels generated with Higgsfield, chosen and directed by BT', 'Everything in the world is drawn by the game itself as you play']],
  ['Sound', ['Recorded instruments, voices and foley licensed from Splice', 'Everything else is synthesised by the game itself']],
  ['Type', ['IM Fell English and IM Fell English SC, by Igino Marini', 'Pirata One, by Rodrigo Fuenzalida and Nicolás Massi', 'Shippori Mincho, by The Shippori Mincho Project', 'All under the SIL Open Font License 1.1']],
  ['Code', ['three.js, by its authors (MIT)', 'PeerJS, by its authors (MIT)']],
];
function openCredits(from) {
  Page.open({
    id: 'credits',
    title: 'Credits',
    from,
    build: b => {
      for (const [h, lines] of CREDITS) {
        const d = document.createElement('div');
        d.className = 'crd';
        const t = document.createElement('h3');
        t.textContent = h;
        d.append(t);
        for (const l of lines) {
          const p = document.createElement('p');
          p.textContent = l;
          d.append(p);
        }
        b.append(d);
      }
    },
  });
}

/* the desktop game: a way out, and no web address to share */
if (window.desk) {
  document.documentElement.classList.add('desk');
  if (desk.quit) {
    const b = document.createElement('button');
    b.className = 'btn ghost';
    b.id = 'pQuit';
    b.textContent = 'Quit to desktop';
    b.onclick = () => {
      if (mode !== 'title' && typeof saveGame === 'function') saveGame();
      Saves.flush();
      setTimeout(() => desk.quit(), 120);
    };
    $('#pause .col').appendChild(b);
    PV.leave.push('pQuit');
  }
}
