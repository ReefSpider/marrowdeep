'use strict';
/* ===== deeds: what they will say you did =====
   The game's achievements. Kept for the whole installation, not for one character (marrowdeep.deeds). In the Steam game
   each is an achievement of the same name in capitals (tools/steam/achievements.md is written from this list).
     Deeds.do(id)        done
     Deeds.add(id, n)    counted towards its goal
   pic: ['boss', kind] ['foe', type] ['art', id] ['item', name] ['fig', DEED_FIG name]: all drawn by the game itself. */
const DEEDS = [
  /* the road */
  { id: 'kesh', n: 'One Night a King', d: 'Take the walls of Kesh, and lose everything you took.', pic: ['item', 'The Unpaid Debt'] },
  { id: 'remember', n: 'Hands Remember', d: 'Something they did not think to take comes back to you.', pic: ['art', 'hem'] },
  { id: 'odo', n: 'Unhorsed', d: 'Put down Ser Odo Gallowmark, who only ever wanted to win.', pic: ['boss', 'odo'] },
  { id: 'sisters', n: 'Three Gifts', d: 'Silence the Three Sisters of the Rushmere Fen.', pic: ['boss', 'sisters'] },
  { id: 'preacher', n: 'Last Sermon', d: 'Put out the Lantern Preacher.', pic: ['boss', 'preacher'] },
  { id: 'merrow', n: 'He Taught You That', d: 'Beat Captain Merrow, who taught you to fight.', pic: ['boss', 'merrow'] },
  { id: 'piet', n: 'The Last Light', d: 'Get past Piet, who would rather have let you.', pic: ['boss', 'piet'] },
  { id: 'brann', n: 'Out of Powder', d: 'Break Lord Brann and his guns.', pic: ['boss', 'brann'] },
  { id: 'tithe', n: 'Paid in Full', d: 'Close the Tithe-Collector’s ledger.', pic: ['boss', 'tithe'] },
  { id: 'choir', n: 'Quiet, Please', d: 'End the Choir of Teeth.', pic: ['boss', 'choir'] },
  { id: 'rook', n: 'Marshal of Nothing', d: 'Bring down Marshal Oswin Rook on the palace bridge.', pic: ['boss', 'rook'] },
  { id: 'gideon', n: 'Whose Torch It Was', d: 'Cross the bridge that Ser Gideon Vale is standing on.', pic: ['boss', 'gideon'] },
  { id: 'mother', n: 'Mother’s Milk', d: 'Leave the Pit without its mother.', pic: ['boss', 'mother'] },
  { id: 'saint', n: 'Unforgiven', d: 'Refuse the Saint of the Kiln.', pic: ['boss', 'saint'] },
  { id: 'home', n: 'Go Home', d: 'Finish it with your brother, and walk into the dawn.', pic: ['fig', 'house'] },
  { id: 'candle', n: 'It Was Only a Candle', d: 'Be wearing the candle stub when you finish it.', pic: ['item', 'A Candle Stub'], hid: 1 },
  { id: 'ashen', n: 'Twice Down', d: 'Finish the campaign on Ashen or deeper.', pic: ['boss', 'count'] },
  { id: 'marrow', n: 'Marrow’s End', d: 'Finish the campaign on the deepest difficulty there is.', pic: ['fig', 'king'] },
  { id: 'spire', n: 'Up for a Change', d: 'Reach the tenth floor of the Crowspire.', pic: ['fig', 'tower'] },
  { id: 'garden', n: 'What the Garden Grows', d: 'Find the Hollow Garden.', pic: ['fig', 'flower'], hid: 1 },
  /* the fighting */
  { id: 'clean', n: 'Not a Scratch', d: 'Beat a boss without losing any life.', pic: ['fig', 'shield'] },
  { id: 'finish', n: 'Headsman', d: 'Finish 150 broken foes.', goal: 150, pic: ['foe', 'taker'] },
  { id: 'chain', n: 'In One Breath', d: 'Finish six in a row, one leap into the next.', pic: ['art', 'iai'] },
  { id: 'massacre', n: 'Massacre', d: 'Put down 25 before they can stop you.', pic: ['fig', 'skulls'] },
  { id: 'through', n: 'Nothing There', d: 'Roll through 100 blows.', goal: 100, pic: ['item', 'Shadow Treads'] },
  { id: 'parry', n: 'Not Today', d: 'Turn 25 blows aside.', goal: 25, pic: ['item', 'Buckler'] },
  { id: 'burst', n: 'Red Weather', d: 'Kill five with one Hemorrhage.', pic: ['art', 'hem'] },
  { id: 'crater', n: 'Six Feet Up', d: 'Throw six into the air with one Grave Slam.', pic: ['art', 'slam'] },
  { id: 'toll', n: 'Did You Hear That?', d: 'Stun eight with one Funeral Bell.', pic: ['art', 'bell'] },
  { id: 'hound', n: 'It Wears You', d: 'Stay the Hound for fifteen seconds.', pic: ['art', 'hound'] },
  { id: 'cart', n: 'Delivery', d: 'Run down five men with one hay cart.', pic: ['foe', 'footman'] },
  { id: 'harvest', n: 'Harvest', d: 'Set fire to a field with five people in it.', pic: ['foe', 'scarecrow'] },
  { id: 'floor', n: 'The Floor Did It', d: 'Throw a foe onto spikes.', pic: ['fig', 'spikes'] },
  { id: 'kills', n: 'Someone’s Sons', d: 'Put down 2,000.', goal: 2000, pic: ['foe', 'ghoul'] },
  /* what you carry */
  { id: 'legend', n: 'Worth Dying For', d: 'Find something legendary.', pic: ['item', 'Zweihander', 3] },
  { id: 'unique', n: 'It Has a Name', d: 'Find a unique.', pic: ['item', "Widow's Promise", 4] },
  { id: 'abyss', n: 'It Looked Back', d: 'Find something from the Abyss.', pic: ['item', 'Mujō', 5] },
  { id: 'dressed', n: 'Dressed for a Funeral', d: 'Wear a legendary or better in every slot that takes one.', pic: ['foe', 'handknight'] },
  { id: 'chests', n: 'One More', d: 'Open 100 chests.', goal: 100, pic: ['fig', 'chest'] },
  { id: 'rich', n: 'You Can Afford Exactly This', d: 'Carry 10,000 crowns.', pic: ['foe', 'debtor'] },
  { id: 'roots', n: 'To the Bone', d: 'Take 40 nodes of the Marrow.', pic: ['fig', 'roots'] },
  { id: 'codex', n: 'I Read the Stones', d: 'Open 40 pages of the Codex.', pic: ['fig', 'book'] },
  /* the others */
  { id: 'friend', n: 'With You, Brother', d: 'Beat a boss with a friend.', pic: ['fig', 'two'] },
  { id: 'raise', n: 'Get Up', d: 'Bring a friend back to their feet.', pic: ['fig', 'up'] },
  { id: 'duel', n: 'Nothing Personal', d: 'Win a duel against a friend.', pic: ['fig', 'swords'] },
];
const Deeds = (() => {
  const KEY = 'marrowdeep.deeds',
    by = Object.fromEntries(DEEDS.map(d => [d.id, d]));
  let st = null,
    q = [],
    up = null /* the card on the screen, and the seconds it still has */,
    was = 0,
    dirty = 0;
  const S = () => st || (st = Object.assign({ done: {}, n: {} }, store.get(KEY) || {}));
  const has_ = id => !!S().done[id],
    count = id => S().n[id] || 0;
  const off = () => typeof KESH !== 'undefined' && P && P.lent; /* the first night is lent, and so is what you do in it */
  function save() {
    dirty = 0;
    store.set(KEY, S());
  }
  function do_(id, quiet) {
    if (!by[id] || has_(id)) return;
    S().done[id] = Date.now();
    save();
    if (window.desk && desk.achieve) desk.achieve(id.toUpperCase());
    if (!quiet) q.push([by[id], 'A deed', by[id].n, by[id].d]);
  }
  function add(id, k = 1) {
    if (has_(id) || off()) return;
    const n = (S().n[id] = count(id) + k);
    if (n >= by[id].goal) do_(id);
    else if (!dirty) dirty = setTimeout(save, 8000);
  }
  function show(d, over, name, line) {
    const el = document.createElement('div'),
      t = document.createElement('div');
    el.className = 'deed' + (stage.querySelector('#lesson .ls') ? ' beside' : ''); /* a lesson has the right side: then it comes in on the left, and stays there */
    t.innerHTML = '<small></small><b></b><span></span>';
    [over, name, line].forEach((x, i) => (t.children[i].textContent = x));
    el.append(DeedPic.el(d), t);
    stage.appendChild(el);
    up = { el, left: 5.8 };
    AU.tone('triangle', 523, 784, 0.5, 0.08, 0.6);
    AU.tone('triangle', 659, 1047, 0.6, 0.06, 0.7, 0.12);
  }
  /* once a frame. One card at a time, and only while you play: a page or a scene has the screen to itself, and the card waits */
  function tick() {
    const now = performance.now(),
      dt = Math.min(0.5, (now - was) / 1000),
      on = mode === 'play' && !SC.on && !cut;
    was = now;
    if (window.desk && desk.steam) q = []; /* Steam shows its own */
    if (up) {
      up.el.hidden = !on;
      if (!on) return;
      up.left -= dt;
      up.el.classList.toggle('go', up.left < 0.6);
      if (up.left > 0) return;
      up.el.remove();
      up = null;
    }
    if (on && q.length) show(...q.shift());
  }
  /* what this installation did before deeds existed */
  function catchUp() {
    if (!META) return;
    const far = Math.max(0, ...Object.values(META.reach || {})),
      ends = META.cleared || [],
      due = [];
    if (META.mem && META.mem.length) due.push('remember');
    for (const d of DEEDS) {
      const i = LEVELS.findIndex(l => l.id === d.id);
      if (i >= 0 && far > i) due.push(d.id);
    }
    if (ends.length) due.push('home');
    if (ends.some(t => t >= 1)) due.push('ashen');
    if (ends.includes(TOP_TIER)) due.push('marrow');
    /* a card each would be a minute of cards: one for all of them, with the picture of the furthest */
    const got = due.filter(id => !has_(id));
    for (const id of got) do_(id, got.length > 1);
    if (got.length > 1) q.push([by[got[got.length - 1]], 'Deeds', `${got.length} already done`, 'What you did before counts. They are in the pause menu, under Journal.']);
  }
  return { do: id => (off() && id !== 'kesh' ? undefined : do_(id)), tick, add, has: has_, count, catchUp, save, get done() { return Object.keys(S().done).filter(k => by[k]).length; }, at: id => S().done[id] };
})();

/* ---------- a picture for each ---------- */
const DEED_FIG = (() => {
  const { mat, tube, ball, box, at, line, VOID } = Fig,
    iron = mat('#8b8f9c', 'metal'),
    dark = mat('#4a4048', 'metal'),
    brass = mat('#c89a3e', 'metal'),
    wood = mat('#6a4128'),
    stone = mat('#7a6f6a'),
    bone = mat('#d9ccab', 'bone'),
    red = mat('#b3221a'),
    lit = mat('#ffd27a', 'glow'),
    paper = mat('#d9c9a0');
  /* a box stands on its y; everything else is centred on its own */
  const cone = (x, y, z, h, r, m, n = 7) => tube([[x, y, z], [x, y + h, z]], [[r, r], [0.2, 0.2]], m, { n });
  const skull = (x, y, k) => {
    ball([x, y + 2 * k, 0], [8 * k, 8.4 * k, 7 * k], bone, { n: 12, m: 7 });
    box([x, y - 6.4 * k, 2.4 * k], [8 * k, 5 * k, 6 * k], bone);
    for (const s of [-1, 1]) ball([x + s * 3.3 * k, y + 0.8 * k, 6 * k], [2.2 * k, 2.6 * k, 1.6 * k], VOID, { n: 8, m: 4, ink: -1 });
    ball([x, y - 3 * k, 6.8 * k], [0.9 * k, 1.5 * k, 0.8 * k], VOID, { n: 5, m: 3, ink: -1 });
    for (const q of [-2.2, 0, 2.2]) line([x + q * k, y - 4.6 * k, 5.6 * k], [x + q * k, y - 8 * k, 5.6 * k], VOID, 0, { bias: 0.4 });
  };
  const sword = (x0, y0, x1, y1, z) => {
    const p = q => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, z],
      l = Math.hypot(x1 - x0, y1 - y0),
      nx = -(y1 - y0) / l,
      ny = (x1 - x0) / l,
      g = p(0.24);
    tube([p(0), p(0.22)], [1.5, 1.5], wood, { n: 6 });
    ball(p(0), 2.2, brass, { n: 7, m: 4 });
    tube([[g[0] - nx * 6, g[1] - ny * 6, z], [g[0] + nx * 6, g[1] + ny * 6, z]], [1.4, 1.4], brass, { n: 6 });
    tube([p(0.26), p(0.86), p(1)], [[2.5, 1], [2.1, 0.9], [0.2, 0.2]], iron, { n: 6 });
  };
  const candle = (x, y, h, on, rz = 0) =>
    at([x, y, 0], { rz }, () => {
      tube([[0, 0, 0], [0, h, 0]], [3.6, 3.4], mat('#e8dcc0', 'bone'), { n: 10 });
      ball([2.6, h - 3, 1.6], [1.2, 3.4, 1.2], mat('#e8dcc0', 'bone'), { n: 6, m: 4, ink: -1 });
      line([0, h, 0], [0, h + 2.4, 0], VOID, 0, { bias: 1 });
      if (!on) return;
      ball([0, h + 5.4, 0.4], [2.5, 4.4, 2], mat('#ff8a2e', 'glow'), { n: 9, m: 6, ink: -1 });
      ball([0, h + 4.6, 2], [1.3, 2.6, 1], mat('#fff0b8', 'glow'), { n: 7, m: 5, ink: -1 });
    });
  return {
    house: () => {
      box([0, -17, 0], [25, 16, 12], stone, { ink: 0.1 });
      box([8, 2, -4], [3.8, 14, 3.8], stone);
      for (let i = 0; i < 6; i++) box([0, -1.4 + i * 2.8, 0.5], [32 - i * 5.4, 2.9, 14], dark, { ink: 0.05 });
      box([-5, -12.6, 6.6], [7, 7.4, 0.8], lit, { ink: -1 });
      box([-5, -12.6, 7.4], [0.8, 7.4, 0.4], VOID, { ink: -1 });
      box([-5, -9.3, 7.4], [7, 0.8, 0.4], VOID, { ink: -1 });
      box([6.4, -17, 6.6], [6, 11, 0.8], wood);
    },
    tower: () => {
      tube([[0, -19, 0], [0, 4, 0]], [[8, 8], [6, 6]], stone, { n: 10 });
      tube([[0, 4, 0], [0, 8, 0]], [[8, 8], [8, 8]], stone, { n: 10 });
      cone(0, 8, 0, 11, 7, dark, 9);
      box([0, -2, 6.2], [2.6, 5, 0.6], lit, { ink: -1 });
      box([1, -11, 7], [2.4, 4.4, 0.6], lit, { ink: -1 });
      for (const x of [-13, 13]) tube([[x, 9 - Math.abs(x) * 0.1, 2], [x + 3, 11, 2], [x + 6, 9, 2]], [0.3, 1, 0.3], dark, { n: 5 });
    },
    flower: () => {
      const pet = mat('#ece6f2', 'metal');
      tube([[1, -19, 0], [-1, -8, 0], [0, 2, 0]], [1.1, 1, 0.9], mat('#3e6a58'), { n: 6 });
      for (const s of [-1, 1]) ball([s * 6, -11 + s * 2, 0], [5.6, 1.8, 1.2], mat('#3e6a58'), { n: 8, m: 4 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.2;
        ball([Math.cos(a) * 7, 6 + Math.sin(a) * 7, 1], [4.4, 4.4, 1.8], pet, { n: 9, m: 5 });
      }
      ball([0, 6, 3], [4, 4, 2.6], brass, { n: 9, m: 5 });
    },
    shield: () => {
      ball([0, 3, 0], [13, 13, 4], iron, { n: 16, m: 6 });
      tube([[0, 6, 1], [0, -8, 1], [0, -18, 0]], [[12.6, 3.6], [8, 3], [0.4, 0.4]], iron, { n: 12 });
      tube([[0, 14, 4], [0, -13, 3.4]], [1, 0.7], brass, { n: 5 });
      tube([[-11, 4, 3.2], [11, 4, 3.2]], [1, 1], brass, { n: 5 });
      ball([0, 4, 5], [3.4, 3.4, 2], brass, { n: 9, m: 4 });
    },
    skulls: () => {
      skull(-8.6, -8, 0.95);
      skull(8.6, -8, 0.95);
      skull(0, 6.5, 1.05);
    },
    king: () => {
      skull(0, -5, 1.45);
      tube([[0, 7, 0], [0, 11, 0]], [[11, 9.4], [11.6, 10]], brass, { n: 14 });
      for (let i = 0; i < 5; i++) cone(-10 + i * 5, 10.4, i % 2 ? 6 : 3, 8, 2, brass, 5);
      for (const x of [-5, 5]) ball([x, 9, 9], 1.5, mat('#ff4a2e', 'glow'), { n: 6, m: 3 });
    },
    spikes: () => {
      box([0, -17, 0], [38, 5, 12], stone, { ink: 0.1 });
      for (const [x, h] of [[-14, 17], [-7, 24], [0, 30], [7, 23], [14, 18]]) {
        cone(x, -15, 0, h, 2.7, iron);
        tube([[x, -15 + h * 0.55, 0.4], [x, -15 + h, 0]], [[1.5, 1.5], [0.2, 0.2]], red, { n: 6, ink: -1 });
      }
    },
    chest: () => {
      box([0, -9, 0], [30, 13, 14], wood, { ink: 0.1 });
      tube([[-15, 3, -4], [15, 3, -4]], [[8, 7], [8, 7]], wood, { n: 12 });
      box([0, -1.4, 3], [26, 3, 8], lit, { ink: -1 });
      for (const x of [-11, 11]) box([x, -9, 1], [3, 13.6, 14], brass);
      box([0, -6, 7.6], [6, 7, 1.6], brass);
      ball([0, -6, 8.6], 1.3, VOID, { n: 6, m: 3, ink: -1 });
    },
    roots: () => {
      tube([[0, -19, 0], [1, -8, 0], [-1, 2, 0], [0, 17, 0]], [2.6, 2.4, 2, 0.4], bone, { n: 7 });
      for (const [y, x1, y1, r] of [[-9, -14, 3, 1.5], [-6, 14, 5, 1.5], [1, -9, 15, 1.2], [3, 10, 16, 1.2]]) tube([[0, y, 0], [x1 * 0.55, y + (y1 - y) * 0.35, 1], [x1, y1, 0]], [r * 1.2, r, 0.3], bone, { n: 6 });
      for (const [x, y] of [[-14, 4], [14, 6], [-9, 16], [10, 17], [0, 18], [0, -2]]) ball([x, y, 2], 2.3, mat('#ff4a2e', 'glow'), { n: 8, m: 5 });
    },
    book: () => {
      for (const s of [-1, 1]) {
        box([s * 8.6, -12.5, -2], [17.4, 25, 2], mat('#6a1f1c'), { ink: 0.1 });
        box([s * 8.2, -10.6, 0.6], [15.4, 21.4, 2.4], paper);
        for (let i = 0; i < 6; i++) box([s * 8.2 + (i === 5 ? -2.4 : 0), 7.6 - i * 2.9, 2.2], [i === 5 ? 6 : 10.8, 0.9, 0.5], VOID, { ink: -1 });
      }
      box([0, -16, 3], [1.8, 27, 0.8], red, { ink: -1 });
    },
    swords: () => {
      sword(-15, -15, 14, 15, 0);
      sword(15, -15, -14, 15, 3);
    },
    two: () => {
      candle(-6, -17, 22, 1);
      candle(6.5, -17, 15, 1);
    },
    up: () => {
      candle(8, -18, 16, 0);
      candle(-13, -4, 13, 1, -1.05);
    },
  };
})();
const DeedPic = (() => {
  const have = {};
  /* how much of a figure to show, from the crown of the head down */
  const CROP = { odo: 0.8, rook: 0.8, choir: 1, tithe: 0.72, saint: 0.78, mother: 0.5, brann: 0.62, sisters: 0.72, scarecrow: 0.8, ghoul: 0.8, debtor: 0.95 };
  function figure(kind, boss) {
    const c = document.createElement('canvas'),
      g = c.getContext('2d', { willReadFrequently: true }),
      k = 4,
      e = { type: boss ? 'boss' : kind, kind, boss: boss ? 1 : 0, face: 1, state: boss ? 'idle' : 'chase', st: 0, phase: 1, anim: 1, walk: 1, seed: 2, vx: 0, vy: 0, x: 0, y: 0, w: 16, h: 30, hp: 1, maxhp: 1, minions: [], mounted: kind === 'odo' || kind === 'rook' ? 1 : 0, cur: 2, sis: [0, 1, 2].map(() => ({ alive: 1, x: 0 })), alpha: 1, onGround: true, name: '' };
    c.width = c.height = 760;
    g.translate(380, 600);
    g.scale(k, k);
    (boss ? BDRAW : EDRAW)[kind](g, e);
    const d = g.getImageData(0, 0, 760, 760).data;
    let y0 = 760,
      y1 = 0;
    for (let y = 0; y < 760; y += 2) for (let x = 0; x < 760; x += 2) if (d[(y * 760 + x) * 4 + 3] > 60) (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    const h = (y1 - y0) * (CROP[kind] || 0.6);
    let x0 = 760,
      x1 = 0,
      sum = 0,
      n = 0;
    for (let y = y0; y < y0 + h; y += 2)
      for (let x = 0; x < 760; x += 2)
        if (d[(y * 760 + x) * 4 + 3] > 60) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          sum += x;
          n++;
        }
    const s = clamp((x1 - x0) * 0.74, h, h * 1.25);
    return { c, x: (sum / n) * 0.7 + (x0 + x1) * 0.15 - s / 2, y: y0 - s * 0.09, s };
  }
  function paint(d, size = 96, grey) {
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      bg = g.createRadialGradient(size / 2, size * 0.42, size * 0.05, size / 2, size / 2, size * 0.72),
      [t, a, r] = d.pic;
    c.width = c.height = size;
    bg.addColorStop(0, '#6e221c');
    bg.addColorStop(0.6, '#2e0e12');
    bg.addColorStop(1, '#0e0609');
    g.fillStyle = bg;
    g.fillRect(0, 0, size, size);
    try {
      if (t === 'boss' || t === 'foe') {
        const f = figure(a, t === 'boss');
        g.drawImage(f.c, f.x, f.y, f.s, f.s, 0, 0, size, size);
      } else if (t === 'art' || t === 'fig') {
        g.imageSmoothingQuality = 'high';
        g.drawImage(t === 'art' ? ArtIcon.get(a) : ArtIcon.paint(DEED_FIG[a]), size * 0.06, size * 0.06, size * 0.88, size * 0.88);
      } else {
        const def = UNIQUES.concat(ABYSSAL).find(u => u.name === a),
          it = a === 'A Candle Stub' ? candleStub() : def ? mkFixed({ ...def }, r || (ABYSSAL.includes(def) ? 5 : 4)) : mkBase(a);
        if (r) it.rarity = r;
        g.imageSmoothingEnabled = false;
        g.shadowColor = RCOL[it.rarity] || '#fff';
        g.shadowBlur = size * 0.1;
        g.drawImage(getIcon(it), size * 0.1, size * 0.1, size * 0.8, size * 0.8);
        g.shadowBlur = 0;
      }
    } catch (e) {
      console.warn('deed picture', d.id, e);
    }
    /* the frame */
    g.lineWidth = size * 0.045;
    g.strokeStyle = grey ? '#3a3436' : '#a8843e';
    g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, size - g.lineWidth, size - g.lineWidth);
    if (grey) {
      const im = g.getImageData(0, 0, size, size),
        q = im.data;
      for (let i = 0; i < q.length; i += 4) q[i] = q[i + 1] = q[i + 2] = (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11) * 0.6;
      g.putImageData(im, 0, 0);
    }
    return c;
  }
  const el = (d, grey) => {
    const key = d.id + (grey ? '-' : ''),
      c = (have[key] = have[key] || paint(d, 96, grey)),
      i = document.createElement('canvas');
    i.width = i.height = 96;
    i.getContext('2d').drawImage(c, 0, 0);
    return i;
  };
  return { el, paint };
})();

/* ---------- when they happen ---------- */
after('frame', 'story/deeds', Deeds.tick);
let dvHurt = 0,
  dvLance = { t: -9, n: 0 };
after('bossDefeated', 'story/deeds', function (_, e) {
  if (DEEDS.some(d => d.id === e.kind)) Deeds.do(e.kind);
  if (!dvHurt) Deeds.do('clean');
  if (COOP && NET.seats.length > 1) Deeds.do('friend');
});
before('bossIntro', 'story/deeds', () => (dvHurt = 0));
around('hurtPlayer', 'story/deeds', o => function (d, src) {
  const l = P.life,
    r = o(d, src);
  if (P.life < l) dvHurt += l - P.life;
  return r;
});
after('unmake', 'story/deeds', () => Deeds.do('kesh'));
after('takeMemory', 'story/deeds', () => Deeds.do('remember'));
before('campaignCleared', 'story/deeds', () => {
  Deeds.do('home');
  if (Object.values(P.equip).some(it => it && it.name === 'A Candle Stub')) Deeds.do('candle');
  if (tierNow() >= 1) Deeds.do('ashen');
  if (tierNow() >= TOP_TIER) Deeds.do('marrow');
});
after('execute', 'story/deeds', () => {
  Deeds.add('finish');
  if ((P.execN || 0) >= 6) Deeds.do('chain');
});
after('killEnemy', 'story/deeds', function (_, e) {
  if (!e || !e.dead || e._dv) return;
  e._dv = 1;
  Deeds.add('kills');
  if ((P.streak || 0) >= 25) Deeds.do('massacre');
  if (e.spiked) Deeds.do('floor');
  if (e.lastHit && e.lastHit.cls === 'lance' && !e.boss) {
    if (time - dvLance.t > 1.4) dvLance.n = 0;
    dvLance.t = time;
    if (++dvLance.n >= 5) Deeds.do('burst');
  }
});
after('rolledThrough', 'story/deeds', () => Deeds.add('through'));
after('parry', 'story/deeds', () => Deeds.add('parry'));
after('castArt', 'story/deeds', function (ok, id) {
  if (!ok) return;
  if (id === 'bell') setTimeout(() => enemies.filter(e => !e.dead && e.stun > 1.2 && Math.abs(e.x - P.x) < 160).length >= 8 && Deeds.do('toll'), 700);
  if (id === 'slam') setTimeout(() => enemies.filter(e => !e.onGround && !e.fly && (e.launchT > 0 || e.toss) && Math.abs(e.x - P.x) < 170).length >= 6 && Deeds.do('crater'), 760);
});
after('noteBest', 'story/deeds', function (_, it) {
  if (!it) return;
  if (it.rarity === 3) Deeds.do('legend');
  if (it.rarity === 4) Deeds.do('unique');
  if (it.rarity === 5) Deeds.do('abyss');
});
after('openChest', 'story/deeds', () => !COOP && Deeds.add('chests'));
after('showCoopChest', 'story/deeds', () => Deeds.add('chests'));
after('unlockCodex', 'story/deeds', () => CODEX_OPEN.size >= 40 && Deeds.do('codex'));
after('duelEnd', 'story/deeds', (_, won, draw) => won && !draw && Deeds.do('duel'));
/* things worth a look now and then rather than a hook each */
let dvT = 0,
  dvHound = 0;
after('update', 'story/deeds', function (_, dt) {
  dvHound = P && P.houndT > 0 ? dvHound + dt : 0;
  if (dvHound >= 15) Deeds.do('hound');
  if ((dvT -= dt) > 0 || !P || !L || P.lent) return;
  dvT = 1.5;
  for (const t of L.toys || []) if (t.k === 'cart' && t.hits && t.hits.size >= 5) Deeds.do('cart');
  for (const g of L.grass || []) if (g.fire && !g.fire.out && enemies.filter(e => !e.dead && (e.panicT > 0 || (e.sts && e.sts.burn)) && e.x > g.x0 - 40 && e.x < g.x1 + 40).length >= 5) Deeds.do('harvest');
  if (P.gold >= 10000) Deeds.do('rich');
  const worn = ['weapon', 'armor', 'helm', 'gloves', 'boots', 'amulet', 'ring', 'ring2'];
  if (worn.every(s => P.equip[s] && P.equip[s].rarity >= 3)) Deeds.do('dressed');
  if (META && META.tree && META.tree.a.length >= 40) Deeds.do('roots');
  if (typeof SPT !== 'undefined' && L.def.id === 'crowspire' && SPT.floor >= 10) Deeds.do('spire');
  if (L.def.id === 'hollow') Deeds.do('garden');
});
after('continueGame', 'story/deeds', () => setTimeout(() => Deeds.catchUp(), 1500));
addEventListener('pagehide', () => Deeds.save());

/* ---------- the page: in the journal, and on the title ---------- */
function openDeeds(from) {
  Page.open({
    id: 'deeds',
    title: 'Deeds',
    sub: `${Deeds.done} of ${DEEDS.length}`,
    from,
    build: box => {
      for (const d of DEEDS) {
        const ok = Deeds.has(d.id),
          c = document.createElement('div'),
          t = document.createElement('div');
        c.className = 'dC' + (ok ? ' ok' : '');
        c.tabIndex = 0;
        t.innerHTML = '<b></b><span></span>' + (d.goal && !ok ? '<i></i>' : '');
        t.children[0].textContent = d.hid && !ok ? 'Not yet' : d.n;
        t.children[1].textContent = d.hid && !ok ? 'You will know it when you do it.' : d.d;
        if (d.goal && !ok) {
          const n = Deeds.count(d.id);
          t.children[2].style.setProperty('--k', (n / d.goal).toFixed(3));
          t.children[2].textContent = `${n.toLocaleString('en-GB')} / ${d.goal.toLocaleString('en-GB')}`;
        }
        c.append(DeedPic.el(d, !ok), t);
        box.append(c);
      }
    },
  });
}
{
  const b = document.createElement('button');
  b.className = 'btn ghost';
  b.id = 'pDeeds';
  b.textContent = 'Deeds';
  b.onclick = () => openDeeds('pause:journal');
  $('#pause .col').appendChild(b);
  PV.journal.push('pDeeds');
}
titleLink('tDeeds', 'Deeds', () => openDeeds('title'));
titleLink('tCredits', 'Credits', () => openCredits('title'));
if (window.desk && desk.quit) setTimeout(() => titleLink('tQuit', 'Quit', () => (Saves.flush(), desk.quit())), 0); /* last in the row */
