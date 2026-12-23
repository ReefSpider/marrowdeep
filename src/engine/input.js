'use strict';
/* ===== input: buffered actions so no press is lost, and mouse aim ===== */
const keys = {},
  buf = {};
let mouseHeld = false,
  rmouseHeld = false;
const ACT = {
  j: 'atk',
  x: 'atk',
  k: 'off',
  space: 'jump',
  w: 'jump',
  ArrowUp: 'jump',
  Shift: 'dash',
  l: 'dash',
  q: 'potion',
  1: 's1',
  2: 's2',
  3: 's3',
  4: 's4',
};
const GAMEKEYS = new Set(['space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Shift']);
const norm = e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  return k === ' ' ? 'space' : k;
};
addEventListener('keydown', e => {
  const k = norm(e);
  if (k === 'j' || k === 'x') aimMouse = false;
  if (!keys[k] && !e.repeat && ACT[k] && mode === 'play') buf[ACT[k]] = time;
  keys[k] = true;
  if (GAMEKEYS.has(k) && mode !== 'title') e.preventDefault();
  uiKey(k, e);
});
addEventListener('keyup', e => {
  keys[norm(e)] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  mouseHeld = rmouseHeld = false;
});
const down = (...ks) => ks.some(k => keys[k]);
const took = (a, win) => {
  if (buf[a] != null && time - buf[a] <= win) {
    buf[a] = null;
    return true;
  }
  return false;
};
/* mouse aim: the cursor's position in world space, so swings and bolts go where you point */
let mouseSX = W / 2,
  mouseSY = H / 2,
  aimMouse = false;
function setMouse(e) {
  const r = stage.getBoundingClientRect();
  if (!r.width) return;
  mouseSX = ((e.clientX - r.left) / r.width) * W;
  mouseSY = ((e.clientY - r.top) / r.height) * H;
}
stage.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  setMouse(e);
  aimMouse = true;
});
function mouseWorld() {
  return { x: (mouseSX - camPX) / camZ + camPX + camR.x, y: (mouseSY - camPY) / camZ + camPY + camR.y };
}
stage.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') {
    setMouse(e);
    aimMouse = true;
  }
  if (mode !== 'play' || e.pointerType !== 'mouse' || e.target.closest('button')) return;
  const act = Controls.mouse(e.button); /* any button can be moved: engine/controls.js */
  if (act === 'atk') {
    buf.atk = time;
    mouseHeld = e.button + 1;
  } else if (act === 'off') {
    buf.off = time;
    rmouseHeld = e.button + 1;
  }
});
addEventListener('pointerup', e => {
  if (mouseHeld === e.button + 1) mouseHeld = false;
  if (rmouseHeld === e.button + 1) rmouseHeld = false;
});
stage.addEventListener('contextmenu', e => {
  if (mode === 'play' || mode === 'cut') e.preventDefault();
});
