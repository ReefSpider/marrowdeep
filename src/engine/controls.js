'use strict';
/* ===== controls: what your hands do, and what the game calls it =====
   Everywhere else the game knows one set of keys (A D to run, J to strike, E to open, 1–4 for arts …). This file stands
   between them and what you really press:
     - keys are read by where they sit on the board (ev.code), so AZERTY and Dvorak hands land right, and any of them can
       be moved (ui/settings.js). A moved key is swallowed here and sent on under the name the game knows;
     - side buttons of a mouse can be bound like keys;
     - a controller plays the whole game: sticks run and aim, buttons press the same names, and in menus the stick walks
       from thing to thing, A presses, B goes back, the shoulders turn tabs, and Y is a right-click;
     - every <kbd> on the screen shows what is under your fingers now: your key, or your pad's button.
   Synthetic events have no `code`; those from ui/touch.js and the tests pass straight through. */
const CTRL = [
  /* id, what it does, the name the game knows, keyboard and mouse, controller, group */
  ['left', 'Run left', 'a', ['KeyA', 'ArrowLeft'], [], 'Moving'],
  ['right', 'Run right', 'd', ['KeyD', 'ArrowRight'], [], 'Moving'],
  ['jump', 'Jump', ' ', ['Space'], [0], 'Moving'],
  ['up', 'Jump, climb, aim up', 'w', ['KeyW', 'ArrowUp'], [], 'Moving'],
  ['down', 'Drop down, plunge in the air', 's', ['KeyS', 'ArrowDown'], [13], 'Moving'],
  ['dash', 'Roll', 'Shift', ['ShiftLeft', 'ShiftRight', 'KeyL'], [1], 'Moving'],
  ['atk', 'Strike', 'j', ['Mouse0', 'KeyJ', 'KeyX'], [2], 'Fighting'],
  ['off', 'Off hand, shield', 'k', ['Mouse2', 'KeyK'], [3], 'Fighting'],
  ['s1', 'Art 1', '1', ['Digit1'], [4], 'Fighting'],
  ['s2', 'Art 2', '2', ['Digit2'], [5], 'Fighting'],
  ['s3', 'Art 3', '3', ['Digit3'], [6], 'Fighting'],
  ['s4', 'Art 4', '4', ['Digit4'], [7], 'Fighting'],
  ['fin', 'Finish a kneeling boss', 'f', ['KeyF'], [3], 'Fighting'],
  ['potion', 'Drink', 'q', ['KeyQ'], [12], 'Fighting'],
  ['use', 'Open, take, talk', 'e', ['KeyE'], [3], 'The world'],
  ['wear', 'Put on what lies here', 'r', ['KeyR'], [], 'The world'],
  ['inv', 'Satchel', 'i', ['KeyI', 'Tab'], [8], 'The world'],
  ['tree', 'The Marrow', 't', ['KeyT'], [11], 'The world'],
  ['map', 'Map', 'm', ['KeyM'], [10], 'The world'],
  ['codex', 'Codex', 'c', ['KeyC'], [], 'The world'],
  ['duel', 'Duel a friend', 'v', ['KeyV'], [], 'The world'],
  ['guide', 'Guide', 'h', ['KeyH', 'F1'], [], 'The world'],
  ['pause', 'Pause', 'Escape', ['Escape'], [9], 'The world'],
].map(([id, n, key, kb, pad, g]) => ({ id, n, key, kb, pad, g }));

const Controls = (() => {
  const by = Object.fromEntries(CTRL.map(a => [a.id, a])),
    STORE = 'marrowdeep.keys';
  let kb = {} /* code → action id */,
    pad = {} /* button → [action ids] */,
    mine = null,
    dev = 'kb',
    style = 'xbox',
    listen = null /* waiting for a key to bind */,
    layout = null;

  /* ---------- bindings ---------- */
  function read() {
    const s = store.get(STORE) || {};
    mine = { kb: Object.assign({}, s.kb), pad: Object.assign({}, s.pad) };
    index();
  }
  const codes = id => mine.kb[id] || by[id].kb,
    buttons = id => mine.pad[id] || by[id].pad;
  function index() {
    kb = {};
    pad = {};
    for (const a of CTRL) {
      for (const c of codes(a.id)) kb[c] = a.id;
      for (const b of buttons(a.id)) (pad[b] = pad[b] || []).push(a.id);
    }
  }
  function save() {
    store.set(STORE, mine);
    index();
    relabel();
  }
  /* one key does one thing: whoever had it loses it. A pad's button may do two (Y opens a chest or uses the off hand) */
  function bind(id, code) {
    for (const a of CTRL) if (a.id !== id && codes(a.id).includes(code)) mine.kb[a.id] = codes(a.id).filter(c => c !== code);
    mine.kb[id] = [code];
    save();
  }
  function bindPad(id, b) {
    const share = new Set(['use', 'fin', 'off']);
    for (const a of CTRL) if (a.id !== id && buttons(a.id).includes(b) && !(share.has(a.id) && share.has(id))) mine.pad[a.id] = buttons(a.id).filter(c => c !== b);
    mine.pad[id] = [b];
    save();
  }
  function reset() {
    mine = { kb: {}, pad: {} };
    store.del(STORE);
    index();
    relabel();
  }

  /* ---------- names ---------- */
  const NAMES = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', Backspace: 'Bksp', CapsLock: 'Caps', Mouse0: 'Left-click', Mouse1: 'Middle-click', Mouse2: 'Right-click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Backquote: '`' };
  function codeName(c) {
    if (NAMES[c] && !(layout && layout.get(c))) return NAMES[c];
    const l = layout && layout.get(c);
    if (l) return l.toUpperCase();
    return NAMES[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
  }
  const PAD = {
    xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '↑', '↓', '←', '→'],
    ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', '↑', '↓', '←', '→'],
    nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', '↑', '↓', '←', '→'],
  };
  const padName = b => PAD[style][b] || 'Button ' + b;
  /* what to show for an action right now */
  function label(id, menu) {
    if (dev === 'pad') {
      if (menu && (id === 'use' || id === 'jump')) return { t: padName(0), b: 0 };
      if (menu && id === 'pause') return { t: padName(1), b: 1 };
      const b = buttons(id)[0];
      if (b != null) return { t: padName(b), b };
      if (id === 'left' || id === 'right') return { t: 'Stick', s: 1 };
      if (id === 'up') return { t: 'Stick ↑', s: 1 };
    }
    const c = codes(id)[0];
    return { t: c ? codeName(c) : '—' };
  }
  /* the words the game's own <kbd>s use, and the actions they stand for */
  const WORDS = { e: 'use', enter: 'use', esc: 'pause', escape: 'pause', space: 'jump', q: 'potion', shift: 'dash', s: 'down', i: 'inv', f: 'fin', t: 'tree', m: 'map', k: 'off', j: 'atk', click: 'atk', 'left-click': 'atk', 'right-click': 'off', a: 'left', d: 'right', w: 'up', r: 'wear', v: 'duel', c: 'codex' };
  function show(el) {
    if (el.dataset.pb) {
      /* a button of the pad that has no key: only ever shown to a pad */
      const b = +el.dataset.pb;
      el.textContent = padName(b);
      el.classList.add('pad');
      if (b < 4) el.dataset.b = (style === 'nin' ? 'n' : style === 'ps' ? 'p' : 'x') + b;
      return;
    }
    if (el.dataset.a) {
      /* says outright which action it stands for */
      const l = label(el.dataset.a);
      el.textContent = l.t;
      el.classList.toggle('pad', dev === 'pad' && (l.b != null || !!l.s));
      if (l.b != null && l.b < 4) el.dataset.b = (style === 'nin' ? 'n' : style === 'ps' ? 'p' : 'x') + l.b;
      else delete el.dataset.b;
      return;
    }
    const raw = el.dataset.k == null ? (el.dataset.k = el.textContent) : el.dataset.k;
    if (el.classList.contains('num')) return;
    const art = /^[1-4]$/.test(raw) && !el.closest('.screen') ? 's' + raw : null,
      ids = art ? [art] : raw === 'A D' ? ['left', 'right'] : raw.split(/\s*[·+]\s*/).map(w => WORDS[w.trim().toLowerCase()]);
    if (!ids.length || ids.some(x => !x)) return;
    const menu = !!el.closest('.screen, #card, .cardWrap, #scene, .modal') || (typeof mode !== 'undefined' && mode !== 'play');
    let l = ids.map(id => label(id, menu));
    if (raw === 'A D' && dev === 'pad') l = [{ t: 'Stick', s: 1 }];
    if (raw.includes('·')) l = [l[0]];
    const t = l.map(x => x.t).join(raw.includes('+') ? ' + ' : ' ');
    if (el.textContent !== t) el.textContent = t;
    el.classList.toggle('pad', dev === 'pad' && l.some(x => x.b != null || x.s));
    if (l.length === 1 && l[0].b != null && l[0].b < 4) el.dataset.b = style === 'nin' ? 'n' + l[0].b : style === 'ps' ? 'p' + l[0].b : 'x' + l[0].b;
    else delete el.dataset.b;
  }
  let stamp = 0;
  const relabel = () => (stamp++, document.querySelectorAll('kbd').forEach(show));
  new MutationObserver(ms => {
    if (dev === 'kb' && !Object.keys(mine.kb).length && !layout) return; /* nothing to translate */
    for (const m of ms)
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.tagName === 'KBD') show(n);
        else if (n.firstElementChild) n.querySelectorAll('kbd').forEach(show);
      }
  }).observe(document.body, { childList: true, subtree: true });
  function use(d) {
    if (dev === d) return;
    dev = d;
    stage.classList.toggle('onpad', d === 'pad');
    if (d === 'kb') unfocus();
    relabel();
  }

  /* ---------- the keyboard and the mouse ---------- */
  const typing = t => t && t.closest && t.closest('input:not([type=range]):not([type=checkbox]), textarea, [contenteditable]'),
    send = (type, key, target) => (target || window).dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true })),
    held = new Set();
  function onKey(ev) {
    if (!ev.code || !ev.isTrusted) return;
    if (listen) {
      if (ev.type === 'keydown' && !ev.repeat) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        took_(ev.code === 'Escape' ? null : ev.code);
      }
      return;
    }
    use('kb');
    if (typing(ev.target)) return;
    const id = kb[ev.code],
      now = ev.key === ' ' ? ' ' : ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    if (id) {
      const want = by[id].key;
      if (now === want || (ev.code.startsWith('Arrow') && by[id].kb.includes(ev.code)) || (ev.code === 'Tab' && id === 'inv')) return;
      if (mode !== 'play' && !['use', 'inv', 'tree', 'map', 'codex', 'pause', 's1', 's2', 's3', 's4', 'fin', 'wear', 'jump', 'guide'].includes(id)) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (!(ev.type === 'keydown' && ev.repeat)) send(ev.type, want, ev.target);
      return;
    }
    /* a key that used to do something and has been moved does nothing now */
    if (mode === 'play' && CTRL.some(a => a.key === now && a.id !== 'pause')) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  }
  addEventListener('keydown', onKey, true);
  addEventListener('keyup', onKey, true);
  /* the mouse: which action is on this button (engine/input.js asks) */
  const mouse = b => kb['Mouse' + b];
  addEventListener(
    'pointerdown',
    ev => {
      if (ev.pointerType !== 'mouse' || !ev.isTrusted) return; /* a controller presses buttons with made-up ones */
      if (listen && listen.kind === 'kb') {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        took_('Mouse' + ev.button);
        return;
      }
      use('kb');
      const id = mouse(ev.button);
      if (mode === 'play' && id && id !== 'atk' && id !== 'off' && !ev.target.closest('button')) {
        send('keydown', by[id].key);
        held.add(ev.button);
      }
    },
    true
  );
  addEventListener('pointerup', ev => {
    if (ev.pointerType === 'mouse' && held.delete(ev.button) && mouse(ev.button)) send('keyup', by[mouse(ev.button)].key);
  });
  addEventListener('pointermove', ev => {
    if (ev.pointerType === 'mouse' && ev.isTrusted && Math.abs(ev.movementX) + Math.abs(ev.movementY) > 3) use('kb');
  });

  /* ---------- asking for a new key ---------- */
  function took_(c) {
    const l = listen;
    listen = null;
    if (c != null) l.kind === 'kb' ? bind(l.id, c) : bindPad(l.id, c);
    l.done(c);
  }
  function ask(id, kind, done) {
    listen = { id, kind, done, at: performance.now() };
  }

  /* ---------- the controller ---------- */
  const DEAD = 0.26;
  let was = [],
    walk = { x: 0, y: 0, t: 0 },
    pushed = { a: 0, d: 0, w: 0, s: 0 },
    aimT = 0,
    lastMode = '',
    settle = 0;
  function poll(now) {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    let g = null;
    for (const p of list) if (p && p.connected && (!g || p.timestamp > g.timestamp)) g = p;
    if (!g) {
      if (was.length) letGo();
      return;
    }
    const b = g.buttons.map(x => (typeof x === 'number' ? x : x.value) > 0.45),
      ax = g.axes,
      lx = Math.abs(ax[0] || 0) > DEAD ? ax[0] : 0,
      ly = Math.abs(ax[1] || 0) > DEAD ? ax[1] : 0,
      rx = ax[2] || 0,
      ry = ax[3] || 0,
      rs = Math.hypot(rx, ry) > 0.35;
    if (b.some((v, i) => v && !was[i]) || lx || ly || rs) {
      if (dev !== 'pad') {
        style = /xbox|xinput|045e|28de/i.test(g.id) ? 'xbox' : /054c|sony|dualsense|dualshock|^wireless controller/i.test(g.id) ? 'ps' : /057e|nintendo|pro controller|joy-con/i.test(g.id) ? 'nin' : 'xbox';
        use('pad');
      }
    }
    if (listen && listen.kind === 'pad') {
      const i = b.findIndex((v, k) => v && !was[k]);
      was = b;
      if (i >= 0 && now - listen.at > 200) took_(i);
      return;
    }
    if (dev !== 'pad') {
      was = b;
      return;
    }
    if (mode === 'play') {
      if (at) unfocus();
      lastMode = mode;
      hold('a', lx < -DEAD || (b[14] && !pad[14]));
      hold('d', lx > DEAD || (b[15] && !pad[15]));
      hold('w', ly < -0.55, true);
      hold('s', ly > 0.55);
      if (rs) {
        const f = 92;
        mouseSX = clamp((P.x - camR.x - camPX) * camZ + camPX + rx * f, 0, W);
        mouseSY = clamp((P.y - 15 - camR.y - camPY) * camZ + camPY + ry * f, 0, H);
        aimMouse = true;
        aimT = now;
      } else if (now - aimT > 250) aimMouse = false;
    } else {
      for (const k of ['a', 'd', 'w', 's']) hold(k, false);
      if (mode !== lastMode) {
        /* a new screen: stand on whatever it wants pressed first */
        lastMode = mode;
        settle = now + 140;
      }
      if (at && !seen(at)) unfocus();
      if (settle && now > settle) {
        settle = 0;
        if (!at && !treeOpen()) {
          const l = places(),
            f = l.find(p => p.el === document.activeElement) || l.find(p => p.el.matches('.btn:not(.ghost)')) || l.find(p => p.el.matches('[data-nav], .gitem, .slot')) || l[0];
          if (f) focusOn(f.el);
        }
      }
      stroll(lx + (b[15] ? 1 : 0) - (b[14] ? 1 : 0), ly + (b[13] ? 1 : 0) - (b[12] ? 1 : 0), now);
      if (treeOpen() && rs) {
        TREEUI.cam.x += (rx * 9) / TREEUI.scale;
        TREEUI.cam.y += (ry * 9) / TREEUI.scale;
        tClampCam();
      } else if (Math.abs(ry) > 0.3) scrollBy(ry * 14);
    }
    for (let i = 0; i < b.length; i++) {
      if (b[i] === !!was[i]) continue;
      b[i] ? press(i, rs) : release(i);
    }
    was = b;
  }
  const down_ = {};
  function hold(k, on, quiet) {
    if (!!pushed[k] === !!on) return;
    pushed[k] = on;
    if (quiet) keys[k] = !!on; /* up on the stick looks up; it is not a jump */
    else send(on ? 'keydown' : 'keyup', k);
  }
  function press(i, aiming) {
    if (mode !== 'play') return menuPress(i);
    const ids = pad[i] || [];
    let id = ids[0];
    if (ids.length > 1) id = ids.includes('use') && interact ? 'use' : ids.includes('fin') && kneeling() ? 'fin' : ids.find(x => x !== 'use' && x !== 'fin') || ids[0];
    if (!id) return;
    down_[i] = by[id].key;
    send('keydown', by[id].key);
    if (aiming) aimMouse = true;
  }
  function release(i) {
    if (down_[i] == null) return;
    send('keyup', down_[i]);
    delete down_[i];
  }
  function letGo() {
    for (const i in down_) release(i);
    for (const k in pushed) hold(k, false);
    was = [];
  }
  const kneeling = () => enemies.some(e => e.boss && !e.dead && (e.state === 'kneel' || e.kneel) && Math.abs(e.x - P.x) < 90);
  function rumble(s, w, ms) {
    if (dev !== 'pad' || SETTINGS.rumble === false) return;
    for (const p of navigator.getGamepads ? navigator.getGamepads() : [])
      if (p && p.vibrationActuator && p.vibrationActuator.playEffect) p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: clamp(s, 0, 1), weakMagnitude: clamp(w, 0, 1) }).catch(() => {});
  }

  /* ---------- walking about a menu ---------- */
  const PICK = 'button, select, input, [tabindex="0"], .slot, .gitem, .gtab, .srow.word, .mannequin, [data-nav]';
  let at = null;
  const seen = el => {
    if (el.disabled || el.hidden || !el.getClientRects().length) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return null;
    const x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      t = document.elementFromPoint(clamp(x, 1, innerWidth - 1), clamp(y, 1, innerHeight - 1));
    return t && (t === el || el.contains(t) || t.contains(el)) ? { el, x, y, w: r.width, h: r.height } : null;
  };
  const places = () => [...stage.querySelectorAll(PICK)].map(seen).filter(Boolean);
  function fire(el, type, C = PointerEvent, more) {
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new C(type, { ...more, bubbles: !/enter|leave/.test(type), cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerType: 'mouse', button: type === 'contextmenu' ? 2 : 0 }));
  }
  function unfocus() {
    if (!at) return;
    at.classList.remove('padat');
    for (const t of ['pointerout', 'pointerleave']) fire(at, t);
    for (const t of ['mouseout', 'mouseleave']) fire(at, t, MouseEvent);
    at = null;
  }
  function focusOn(el) {
    if (el === at) return;
    unfocus();
    at = el;
    el.classList.add('padat');
    if (el.focus) el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    for (const t of ['pointerover', 'pointerenter', 'pointermove']) fire(el, t);
    for (const t of ['mouseover', 'mouseenter', 'mousemove']) fire(el, t, MouseEvent);
    AU.tone && AU.tone('triangle', 700, 760, 0.04, 0.03, 0.05);
  }
  function stroll(x, y, now) {
    const go = Math.abs(x) > 0.5 || Math.abs(y) > 0.5;
    if (!go) {
      walk.t = 0;
      return;
    }
    if (now < walk.t) return;
    walk.t = now + (walk.t ? 130 : 330);
    const h = Math.abs(x) >= Math.abs(y),
      dx = h ? Math.sign(x) : 0,
      dy = h ? 0 : Math.sign(y);
    if (treeOpen()) return send('keydown', dx < 0 ? 'ArrowLeft' : dx > 0 ? 'ArrowRight' : dy < 0 ? 'ArrowUp' : 'ArrowDown');
    if (at && at.matches && at.matches('input[type=range]') && dx) {
      at.value = +at.value + dx * (+at.step || 1) * (at.max - at.min > 20 * (+at.step || 1) ? 2 : 1);
      at.dispatchEvent(new Event('input', { bubbles: true }));
      at.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    const l = places(),
      me = at && seen(at);
    if (!l.length) return;
    if (!me) return focusOn((l.find(p => p.el.classList.contains('on') || p.el === document.activeElement) || l[0]).el);
    let best = null,
      bs = 1e9;
    for (const p of l) {
      if (p.el === at || p.el.contains(at) || at.contains(p.el)) continue;
      const ex = p.x - me.x,
        ey = p.y - me.y,
        along = ex * dx + ey * dy,
        across = Math.abs(dx ? ey : ex) - (dx ? (p.h + me.h) / 2 : (p.w + me.w) / 2) * 0.7;
      if (along < 3) continue;
      const s = along + Math.max(0, across) * 2.6;
      if (s < bs) {
        bs = s;
        best = p;
      }
    }
    if (best) focusOn(best.el);
  }
  const treeOpen = () => typeof TREEUI !== 'undefined' && TREEUI.open;
  function scrollBy(d) {
    let e = at || stage;
    const can = x => x && x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY);
    while (e && e !== document.body && !can(e)) e = e.parentElement;
    if (!can(e)) e = [...stage.querySelectorAll('.screen:not([hidden]) *')].find(can);
    if (e) e.scrollTop += d;
  }
  function menuPress(i) {
    if (i === 0) {
      if (mode === 'scene' || mode === 'cut' || mode === 'case' || mode === 'death') return keyPress('e', i);
      if (treeOpen()) return keyPress('Enter', i);
      if (at && seen(at)) {
        if (at.matches('select')) {
          at.selectedIndex = (at.selectedIndex + 1) % at.options.length;
          at.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          const el = at;
          for (const t of ['pointerdown', 'pointerup']) fire(el, t);
          el.click();
        }
        return;
      }
      const f = document.activeElement;
      if (f && f !== document.body && stage.contains(f) && seen(f)) return f.click();
      const l = places();
      return l.length ? focusOn((l.find(p => p.el.matches('.btn')) || l[0]).el) : keyPress('Enter', i);
    }
    if (i === 1) return keyPress('Escape', i);
    if (i === 3 && at) return fire(at, 'contextmenu', MouseEvent);
    if (i === 2) {
      if (!at || !at.classList.contains('gitem')) return keyPress('r', i);
      for (const t of ['pointerdown', 'pointerup']) fire(at, t, PointerEvent, { shiftKey: true }); /* let go of it */
      return;
    }
    if (i === 4 || i === 5) {
      const l = places().filter(p => p.el.matches('.tab, [role=tab]')),
        on = l.findIndex(p => p.el.classList.contains('on') || p.el.getAttribute('aria-selected') === 'true');
      if (l.length > 1) return l[(on + (i === 5 ? 1 : -1) + l.length) % l.length].el.click();
      if (treeOpen()) return keyPress(i === 5 ? '+' : '-', i);
    }
    if (i === 8) return keyPress('i', i);
    if (i === 9) return keyPress('Escape', i);
    if (i === 11) return keyPress('t', i);
  }
  function keyPress(k, i) {
    down_[i] = k;
    send('keydown', k);
  }

  if (navigator.keyboard && navigator.keyboard.getLayoutMap)
    navigator.keyboard
      .getLayoutMap()
      .then(m => {
        /* only needed when a letter is not where an English board has it */
        if ([...'QWASDEFRTIMCJKLXV'].some(c => (m.get('Key' + c) || c.toLowerCase()) !== c.toLowerCase())) ((layout = m), relabel());
      })
      .catch(() => {});
  read();
  return { poll, mouse, label, codes, buttons, codeName, padName, ask, bind, bindPad, reset, rumble, relabel, use, focusOn, get dev() { return dev; }, get stamp() { return stamp; }, get asking() { return listen; }, get mine() { return mine; }, by };
})();
/* the name of a key in the middle of a sentence */
const keyOf = id => Controls.label(id).t;
/* a key cap that follows its action wherever the player puts it */
const keyCap = id => `<kbd data-a="${id}">${keyOf(id)}</kbd>`;
