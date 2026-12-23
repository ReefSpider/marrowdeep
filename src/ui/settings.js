'use strict';
/* ===== settings: one screen for everything a player may want changed =====
   Reached from the title and the pause menu. Other files add their own rows with Settings.add(tab, row):
     { id, label, tip, type: 'range' | 'check' | 'pick' | 'button', get(), set(v), min, max, step, fmt, opts: [[value, name]…], show() }
   The line at the foot of the screen says what the row you are on does; nothing here needs a tooltip.
   Values live in SETTINGS (audio/synth.js), saved as marrowdeep.settings; keys and buttons in engine/controls.js. */
const saveSettings = () => store.set('marrowdeep.settings', SETTINGS);
const setting = (id, d) => (SETTINGS[id] == null ? d : SETTINGS[id]);
const Settings = (() => {
  const TABS = [
    ['sound', 'Sound'],
    ['picture', 'Picture'],
    ['play', 'Play'],
    ['ease', 'Comfort'],
    ['keys', window.MOBILE ? 'Touch' : 'Controls'],
    ['saves', 'Saves'],
  ];
  const rows = Object.fromEntries(TABS.map(t => [t[0], []]));
  let tab = 'sound',
    from = 'title',
    el = null;
  const add = (t, ...r) => rows[t].push(...r);
  /* the common shapes: a value kept in SETTINGS under its own id */
  const kept = (id, d, then) => ({ id, get: () => setting(id, d), set: v => ((SETTINGS[id] = v), saveSettings(), then && then(v)) });
  const pc = v => Math.round(v * 100) + '%';

  function draw() {
    if (!el) {
      el = document.createElement('div');
      el.className = 'screen';
      el.id = 'setScr';
      stage.appendChild(el);
    }
    el.innerHTML = `<h2 class="mh">Settings</h2><div class="tabs" role="tablist">${TABS.map(([id, n]) => `<button class="tab${id === tab ? ' on' : ''}" role="tab" aria-selected="${id === tab}" data-t="${id}">${n}</button>`).join('')}</div><div class="setBody"></div><p class="setTip" aria-live="polite"></p><div class="row"><button class="btn ghost" id="sBack">Back <kbd>Esc</kbd></button></div>`;
    el.querySelectorAll('.tab').forEach(t => (t.onclick = () => ((tab = t.dataset.t), draw(), Controls.dev === 'pad' && Controls.focusOn(el.querySelector('.tab.on')))));
    const box = el.querySelector('.setBody');
    if (tab === 'keys' && !window.MOBILE) drawKeys(box);
    else {
      box.classList.add('cols');
      for (const r of rows[tab]) if (!r.show || r.show()) box.appendChild(rowEl(r));
    }
    el.querySelector('#sBack').onclick = close;
  }
  const say = t => {
    const p = el && el.querySelector('.setTip');
    if (p) p.textContent = t || '';
  };
  function rowEl(r) {
    if (r.type === 'head') {
      const h = document.createElement('h3');
      h.textContent = r.label;
      return h;
    }
    if (r.type === 'word') {
      const w = document.createElement('div');
      w.className = 'srow word';
      w.innerHTML = '<b></b><span></span>';
      w.firstChild.textContent = r.label;
      w.lastChild.textContent = r.text;
      return w;
    }
    const d = document.createElement(r.type === 'button' ? 'div' : 'label');
    d.className = 'srow ' + r.type;
    const n = document.createElement('span');
    n.textContent = r.label;
    d.appendChild(n);
    let c;
    if (r.type === 'range') {
      const v = document.createElement('i');
      c = document.createElement('input');
      c.type = 'range';
      Object.assign(c, { min: r.min == null ? 0 : r.min, max: r.max == null ? 1 : r.max, step: r.step || 0.05 });
      c.value = r.get();
      const f = r.fmt || pc;
      v.textContent = f(+c.value);
      c.oninput = () => (r.set(+c.value), (v.textContent = f(+c.value)));
      d.append(c, v);
    } else if (r.type === 'check') {
      c = document.createElement('input');
      c.type = 'checkbox';
      c.checked = !!r.get();
      c.onchange = () => r.set(c.checked);
      d.appendChild(c);
    } else if (r.type === 'pick') {
      c = document.createElement('button');
      c.type = 'button';
      c.className = 'spick';
      const at = () => Math.max(0, r.opts.findIndex(o => String(o[0]) === String(r.get()))),
        paint = () => (c.innerHTML = `<i>‹</i><b>${r.opts[at()][1]}</b><i>›</i>`),
        go = s => (r.set(r.opts[(at() + s + r.opts.length) % r.opts.length][0]), paint());
      paint();
      c.onclick = e => {
        e.preventDefault();
        const q = c.getBoundingClientRect();
        go(e.clientX && e.clientX < q.left + q.width * 0.35 ? -1 : 1);
      };
      c.onkeydown = e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        e.stopPropagation();
        go(e.key === 'ArrowLeft' ? -1 : 1);
      };
      d.appendChild(c);
    } else {
      c = document.createElement('button');
      c.className = 'btn ghost';
      c.textContent = r.go || 'Do it';
      c.onclick = () => r.set(c);
      d.appendChild(c);
    }
    c.id = 's_' + r.id;
    const tell = () => say(r.tip);
    d.addEventListener('pointerenter', tell);
    c.addEventListener('focus', tell);
    return d;
  }

  /* ---------- keys and buttons ---------- */
  function drawKeys(box) {
    let g = '';
    const pad = Controls.dev === 'pad';
    box.classList.add('setKeys');
    const t = document.createElement('div');
    t.className = 'keyTab';
    t.innerHTML = '<span></span><em>Keyboard and mouse</em><em>Controller</em>';
    for (const a of CTRL) {
      if (a.g !== g) {
        g = a.g;
        const h = document.createElement('h3');
        h.textContent = g;
        t.appendChild(h);
      }
      const n = document.createElement('span');
      n.textContent = a.n;
      t.appendChild(n);
      for (const kind of ['kb', 'pad']) {
        const b = document.createElement('button');
        b.className = 'kcell';
        const names = kind === 'kb' ? Controls.codes(a.id).map(Controls.codeName) : Controls.buttons(a.id).map(Controls.padName);
        const sticks = { left: 'Left stick', right: 'Left stick', up: 'Stick up', down: 'Stick down' };
        const l = [...new Set(kind === 'pad' && sticks[a.id] ? [sticks[a.id], ...names] : names)];
        b.innerHTML = l.length ? l.map(x => `<kbd class="num">${x}</kbd>`).join('') : '<i>none</i>';
        b.onclick = () => {
          b.classList.add('ask');
          b.textContent = kind === 'kb' ? 'Press a key' : 'Press a button';
          Controls.ask(a.id, kind, () => draw());
        };
        const tell = () => say(kind === 'kb' ? `${a.n}: click, then press the key or mouse button you want. Esc leaves it as it is.` : `${a.n}: choose this with the controller, then press the button you want.`);
        b.addEventListener('pointerenter', tell);
        b.addEventListener('focus', tell);
        t.appendChild(b);
      }
    }
    box.appendChild(t);
    const f = document.createElement('div');
    f.className = 'cols';
    for (const r of rows.keys) if (!r.show || r.show()) f.appendChild(rowEl(r));
    box.appendChild(f);
    say(pad ? 'The right stick aims. In menus the stick walks, A presses, B goes back, the shoulders turn the tabs.' : 'The mouse aims. A controller works the moment you touch it, and every key on the screen changes to its button.');
  }

  function open(f) {
    from = f;
    mode = 'settings';
    draw();
    el.hidden = false;
    hud.hidden = true;
    if (f === 'pause') $('#pause').hidden = true;
    if (f === 'title') $('#title').hidden = true;
    const b = el.querySelector('.tab.on');
    if (Controls.dev === 'pad') Controls.focusOn(b);
    else b.focus({ preventScroll: true });
    say('');
  }
  function close() {
    if (Controls.asking) return;
    if (el) el.hidden = true;
    hideTip();
    if (from === 'title') {
      mode = 'title';
      $('#title').hidden = false;
      const s = $('#titleSet');
      if (s) s.focus({ preventScroll: true });
    } else {
      openPause();
      pauseView('main');
    }
  }
  const drop = () => el && (el.hidden = true); /* shut from outside: the party has moved on */
  return { add, kept, open, close, drop, draw, get el() { return el; }, tab: t => (tab = t) };
})();
function openSettings(from) {
  Settings.open(from);
}
function closeSettings() {
  Settings.close();
}

/* ---------- sound ---------- */
const soundSet = () => AU.setVol();
Settings.add(
  'sound',
  { ...Settings.kept('master', 1, soundSet), label: 'Everything', type: 'range', tip: 'How loud the whole game is.' },
  { ...Settings.kept('music', 0.75, soundSet), label: 'Music and voices', type: 'range', tip: 'The score, and the people in the scenes.' },
  { ...Settings.kept('sfx', 1, soundSet), label: 'Effects', type: 'range', tip: 'Blades, footsteps, fire, and whatever that was.' },
  { ...Settings.kept('bgmute', true), label: 'Quiet when I look away', type: 'check', tip: 'Goes silent while another window is in front.' }
);
{
  let away = false;
  const look = () => {
    const a = SETTINGS.bgmute !== false && (document.hidden || !document.hasFocus());
    if (a === away) return;
    away = a;
    AU.away = a;
    AU.setVol();
  };
  for (const t of ['blur', 'focus']) addEventListener(t, () => setTimeout(look, 60));
  document.addEventListener('visibilitychange', look);
}

/* ---------- picture ---------- */
const picSet = () => {
  const c = Render.canvas,
    b = setting('bright', 1);
  if (c) c.style.filter = Math.abs(b - 1) > 0.01 ? `brightness(${b})` : '';
  const f = $('#fps');
  if (f) f.hidden = !SETTINGS.fps;
};
Settings.add(
  'picture',
  {
    id: 'full',
    label: 'Full screen',
    type: 'check',
    tip: 'Fill the whole screen. F11 does the same.',
    show: () => !!(document.fullscreenEnabled || (window.desk && desk.fullscreen)),
    get: () => (window.desk && desk.isFull ? desk.isFull() : !!document.fullscreenElement),
    set: v => fullScreen(v),
  },
  {
    ...Settings.kept('gfx', 'auto', v => Render.setQuality(v)),
    label: 'Graphics',
    type: 'pick',
    opts: [['auto', 'Automatic'], ['2', 'High'], ['1', 'Medium'], ['0', 'Low']],
    tip: 'Automatic lowers itself if the game starts to stutter. Low turns off shadows and most of the weather.',
  },
  { ...Settings.kept('bright', 1, picSet), label: 'Brightness', type: 'range', min: 0.7, max: 1.6, tip: 'It is meant to be dark. It is not meant to be unreadable.' },
  { ...Settings.kept('fps', false, picSet), label: 'Show the frame rate', type: 'check', tip: 'Frames a second, in the corner.' },
  { ...Settings.kept('nums', true), label: 'Damage numbers', type: 'check', tip: 'How hard each blow landed.' },
  { ...Settings.kept('sigils', true, v => ((v ? sigStart : sigStop)(), window.sigCssSet && window.sigCssSet())), label: 'Demonic sigils', type: 'check', tip: 'The Pit writes in seals. Off, they are plain kanji.' }
);
function fullScreen(on) {
  if (window.desk && desk.fullscreen) return desk.fullscreen(on);
  if (on && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  if (!on && document.fullscreenElement) document.exitFullscreen();
}

/* ---------- play ---------- */
Settings.add(
  'play',
  {
    ...Settings.kept('mercy', 1),
    label: 'How hard they hit',
    type: 'pick',
    opts: [[1, 'As they were made to'], [0.75, 'A quarter softer'], [0.5, 'Half as hard'], [0.25, 'Barely']],
    tip: 'For a hand that is learning, a bad day, or the story. Nothing is locked or taken away for using it, and in co-op it changes only you.',
  },
  { ...Settings.kept('scares', true), label: 'Jump scares', type: 'check', tip: 'Faces, watchers, and things behind you in the Pit.' },
  { ...Settings.kept('wins', true), label: 'Big-win effects', type: 'check', tip: 'The saint and the demon who come for great loot. The sounds stay either way.' },
  {
    id: 'lessons',
    label: 'Teach me again',
    type: 'button',
    go: 'From the start',
    tip: 'Every lesson the game has given you comes back the next time it matters.',
    set: b => {
      store.del('marrowdeep.taught');
      if (typeof Coach !== 'undefined' && Coach.forget) Coach.forget();
      b.textContent = 'Done';
    },
  }
);

/* ---------- comfort ---------- */
const TEXT_SIZES = [[1, 'Normal'], [1.2, 'Large'], [1.4, 'Larger']];
const easeSet = () => {
  stage.style.setProperty('--say', setting('text', 1));
  stage.classList.toggle('bigtext', setting('text', 1) > 1);
  stage.classList.toggle('marks', !!SETTINGS.marks);
};
Settings.add(
  'ease',
  { ...Settings.kept('text', 1, easeSet), label: 'Words', type: 'pick', opts: TEXT_SIZES, tip: 'What people say, what the game tells you, and what is written on your gear.' },
  { ...Settings.kept('shake', 1), label: 'Screen shake', type: 'range', tip: 'How much a heavy blow moves the picture. Nothing at all is fine.' },
  { ...Settings.kept('marks', false, easeSet), label: 'Marks for rarity', type: 'check', tip: 'Gear carries one to six points for how rare it is, so you never have to tell the colours apart.' },
  { ...Settings.kept('edge', false), label: 'Outline the living', type: 'check', tip: 'A bright line round you and a red one round your foes, whatever is behind them.' },
  {
    ...Settings.kept('calm', 'auto'),
    label: 'Less movement',
    type: 'pick',
    opts: [['auto', 'As my computer says'], ['on', 'On'], ['off', 'Off']],
    tip: 'Fewer camera moves, no slow motion, no sudden zooms. Takes hold the next time the game starts.',
  }
);
before('drawEnemies', 'ui/settings', () => (edgeCol = SETTINGS.edge ? '#ff4630' : null));
before('drawHeroAndFX', 'ui/settings', () => (edgeCol = SETTINGS.edge ? '#cfe6ff' : null));
after('drawHeroAndFX', 'ui/settings', () => (edgeCol = null));
around('hurtPlayer', 'ui/settings', o => (d, src) => o(d * setting('mercy', 1), src));
around('shake', 'ui/settings', o => v => {
  if (v >= 4) Controls.rumble(Math.min(1, v / 14), Math.min(1, v / 9), 60 + v * 14);
  o(v * setting('shake', 1));
});
around('num', 'ui/settings', o => (...a) => (SETTINGS.nums === false ? undefined : o(...a)));

/* ---------- controls ---------- */
Settings.add(
  'keys',
  { ...Settings.kept('rumble', true), label: 'Controller rumble', type: 'check', tip: 'You feel the heavy ones.', show: () => !window.MOBILE },
  {
    id: 'keysBack',
    label: 'Put every key back',
    type: 'button',
    go: 'Reset',
    tip: 'Keys and buttons return to the way the game came.',
    show: () => !window.MOBILE,
    set: () => (Controls.reset(), Settings.draw()),
  }
);
before('frame', 'ui/settings', now => {
  Controls.poll(now);
  if (stage.dataset.mode !== mode) stage.dataset.mode = mode; /* so the styles can tell a menu from the world */
});

/* ---------- saves (engine/saves.js) ---------- */
/* say it on the button, then start again with what was read */
const reload = b => {
  b.textContent = 'Starting again';
  b.disabled = true;
  setTimeout(() => location.reload(), 700);
};
Settings.add(
  'saves',
  { type: 'word', label: 'Where they are', text: window.desk ? "In the game's own folder on this computer, and in Steam's cloud if you have it on." : 'In this browser, on this computer. Clearing its data clears them, so keep a copy.' },
  {
    id: 'saveOut',
    label: 'Copy everything to a file',
    type: 'button',
    go: 'Save a copy',
    tip: 'Every character, the stash, your settings and your keys, in one small file.',
    set: async b => {
      await Saves.toFile();
      b.textContent = 'Saved';
    },
  },
  {
    id: 'saveIn',
    label: 'Bring them back from a file',
    type: 'button',
    go: 'Choose the file',
    tip: 'Replaces what is here with what is in the file. What you have now is kept as an earlier save, below.',
    set: async b => {
      const e = await Saves.fromFile();
      if (e == null) return;
      if (e) b.textContent = e;
      else reload(b);
    },
  },
  ...[1, 2].map(n => {
    const c = () => Saves.copies().find(x => x.n === n);
    return {
      id: 'saveBack' + n,
      get label() {
        return `Go back to ${Saves.when(c().at)}`;
      },
      type: 'button',
      get go() {
        return `${c().heads} character${c().heads === 1 ? '' : 's'}`;
      },
      tip: 'A copy the game made by itself. Press twice: what you have now will be replaced.',
      show: () => !!c(),
      set: b => {
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = 'Replace what I have?';
        } else if (Saves.back(n)) reload(b);
      },
    };
  })
);
after('toTitle', 'ui/settings', () => {
  const n = Saves.note;
  if (n) setTimeout(() => toast(n, 2), 900);
});

/* ---------- the frame rate ---------- */
{
  const f = document.createElement('div');
  f.id = 'fps';
  f.hidden = true;
  stage.appendChild(f);
  let n = 0,
    t0 = 0;
  after('frame', 'ui/settings', () => {
    if (f.hidden) return;
    n++;
    const t = performance.now();
    if (t - t0 < 500) return;
    f.textContent = Math.round((n * 1000) / (t - t0));
    n = 0;
    t0 = t;
  });
}
after('toTitle', 'ui/settings', () => (picSet(), easeSet()));
picSet();
easeSet();
