'use strict';
/* ===== saves that survive =====
   Your characters and the stash are the only things in storage that can't be made again, so they get more care:
     - every few minutes, and whenever a save would hold fewer characters than the last one, the copy before is kept
       (two of them, the older one from another day if there is one);
     - a save that can't be read is never written over: the newest copy that can be read is put back, and you are told;
     - everything can be written to a file and read back on another computer (Settings, Saves);
     - in the desktop game the same file is kept beside the game, where Steam's cloud picks it up. Whichever is newer wins.
   The rest of the game goes on using store.get and store.set; this wraps them. */
const Saves = (() => {
  const KEEP = ['marrowdeep.slots', 'marrowdeep.stash', 'marrowdeep.stashPos', 'marrowdeep.stashTabs'],
    MAIN = KEEP[0],
    COPY = n => 'marrowdeep.copy' + n,
    SKIP = /^marrowdeep\.(copy\d|playtest|baltl|lastcoop|debug)$/,
    EVERY = 4 * 60e3;
  const raw = k => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    put = (k, v) => {
      try {
        v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
        return true;
      } catch (e) {
        return false;
      }
    },
    read = t => {
      try {
        return JSON.parse(t || 'null');
      } catch (e) {
        return undefined;
      }
    },
    heads = db => ((db && db.list) || []).filter(s => s.data).length;
  let last = 0,
    note = '';

  /* ---------- copies ---------- */
  const snap = () => ({ at: Date.now(), v: GAME.version, keys: Object.fromEntries(KEEP.map(k => [k, raw(k)])) });
  function keep(why) {
    const now = snap();
    if (!heads(read(now.keys[MAIN]))) return;
    const a = read(raw(COPY(1)));
    if (a && a.keys && (!read(raw(COPY(2))) || Date.now() - a.at > 12 * 3600e3 || why === 'fewer')) put(COPY(2), JSON.stringify(a));
    put(COPY(1), JSON.stringify(now));
    last = Date.now();
  }
  const copies = () =>
    [1, 2]
      .map(n => ({ n, c: read(raw(COPY(n))) }))
      .filter(x => x.c && x.c.keys && heads(read(x.c.keys[MAIN])))
      .map(x => ({ n: x.n, at: x.c.at, heads: heads(read(x.c.keys[MAIN])) }));
  function back(n) {
    const c = read(raw(COPY(n)));
    if (!c || !c.keys) return false;
    for (const k of KEEP) put(k, c.keys[k]);
    return true;
  }
  /* at the start: is what we have readable? */
  function check() {
    const t = raw(MAIN);
    if (t != null && read(t) === undefined) {
      put(MAIN + '.broken', t);
      const c = copies()[0];
      if (c && back(c.n)) note = `Your save could not be read, so the copy from ${when(c.at)} was put back.`;
      else put(MAIN, null);
    } else if (t == null && copies().length && !raw('marrowdeep.wiped')) {
      const c = copies()[0];
      if (back(c.n)) note = `Your characters had gone missing. The copy from ${when(c.at)} was put back.`;
    }
  }
  const when = t => {
    const d = new Date(t),
      day = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    return `${day}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
  };

  /* ---------- one file with everything ---------- */
  function pack() {
    const keys = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith('marrowdeep.') && !SKIP.test(k)) keys[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return JSON.stringify({ game: 'marrowdeep', v: GAME.version, at: Date.now(), keys });
  }
  /* '' if it worked, otherwise what is wrong with it */
  function unpack(text) {
    const f = read(text);
    if (!f || f.game !== 'marrowdeep' || !f.keys) return 'That is not a Marrowdeep save.';
    const db = read(f.keys[MAIN]);
    if (f.keys[MAIN] != null && (!db || !Array.isArray(db.list))) return 'That save is damaged.';
    keep('fewer');
    for (const k of Object.keys(f.keys)) if (k.startsWith('marrowdeep.') && !SKIP.test(k) && read(f.keys[k]) !== undefined) put(k, f.keys[k]);
    return '';
  }
  async function toFile() {
    const d = new Date(),
      name = `marrowdeep ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.save.json`,
      text = pack();
    if (window.desk && desk.saveAs) return desk.saveAs(name, text);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return true;
  }
  function fromFile() {
    return new Promise(done => {
      const i = document.createElement('input');
      i.type = 'file';
      i.accept = '.json,application/json';
      i.onchange = () => (i.files[0] ? i.files[0].text().then(t => done(unpack(t))) : done(null));
      i.oncancel = () => done(null);
      i.click();
    });
  }

  /* ---------- the desktop game's own file ---------- */
  let dirty = 0;
  function mirror() {
    if (!window.desk || !desk.writeSave) return;
    clearTimeout(dirty);
    dirty = setTimeout(flush, 1500);
  }
  function flush() {
    if (!dirty || !window.desk || !desk.writeSave) return;
    clearTimeout(dirty);
    dirty = 0;
    put('marrowdeep.at', JSON.stringify(Date.now()));
    desk.writeSave(pack());
  }
  addEventListener('pagehide', flush);
  if (window.desk && desk.readSave) {
    const t = desk.readSave(),
      f = read(t);
    if (f && f.at > (read(raw('marrowdeep.at')) || 0) + 2000) {
      unpack(t);
      put('marrowdeep.at', JSON.stringify(f.at));
    }
  }

  check();
  const set = store.set;
  store.set = function (k, v) {
    if (k === MAIN) {
      const was = read(raw(MAIN)),
        fewer = heads(was) > heads(v);
      if (fewer) keep('fewer');
      else if (Date.now() - last > EVERY) keep();
      put('marrowdeep.wiped', heads(v) ? null : '1'); /* the player emptied it himself: nothing has gone missing */
    }
    const ok = set.call(store, k, v);
    if (ok && !SKIP.test(k)) mirror();
    return ok;
  };
  return { copies, back, toFile, fromFile, unpack, pack, keep, when, flush, get note() { const n = note; note = ''; return n; } };
})();
