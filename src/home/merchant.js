'use strict';
/* ===== shop (v23): the Pale Merchant walks the Pit with you =====
   - Between levels there is no shop page any more: only Ilse's letter (when a crow brings one) and Continue.
   - The Pale Merchant stands near the start of every level of the descent (not the prologue wall, not the Rope-House).
     He carries a few boxes and a couple of draughts, and he doesn't restock: what he has on this level is what there is.
   - v56: never on a boss's ground (you walked up to him and woke the boss). When a boss is next he waits by the way out
     instead, with fresh stock, once the last chamber has fallen silent.
   - Every box bought on a descent makes the next one dearer (×1.6), on top of the price rising with depth. The count
     resets when you go home.
   - He buys anything in your satchel. Legendary and better ask twice. */

/* ---------- between levels: just Continue ---------- */
function merchantCard(next) {
  const hol = typeof SECRET !== 'undefined' && SECRET.on && typeof HOLLOW !== 'undefined';
  const def = hol ? HOLLOW : LEVELS[lvlIdx];
  const letter = LETTERS[def.id];
  const go = [
    {
      label: 'Continue',
      fn: () => {
        hideCard();
        next();
      },
    },
  ];
  if (letter) showCard({ sal: 'A crow found you in the dark. A letter on its leg.', body: letter, sig: '— Ilse', buttons: go });
  else showCard({ title: def.name, jp: '登', body: 'Behind you now. Up.', buttons: go });
}
function merchantCardSilent(next) {
  merchantCard(next);
  if (typing) {
    clearInterval(typing);
    typing = null;
  }
  $('#ledger').classList.add('on');
  $('#cardBtns').hidden = false;
}

/* ---------- stock and prices ---------- */
const SHOP = { sell: false, ask: null, back: null, at: null /* the stall you are standing at */ };
function shopRun() {
  if (!META.shop || META.shop.run !== META.runs) META.shop = { run: META.runs, stock: {}, bought: 0 };
  return META.shop;
}
function shopStock() {
  const r = shopRun();
  const k = lvlIdx + (typeof SECRET !== 'undefined' && SECRET.on ? 'h' : '') + (SHOP.at && SHOP.at.gate ? 'g' : '');
  return r.stock[k] || (r.stock[k] = { box: L && L.omen === 'gilded' ? 3 : 2, pot: 2 });
}
const boxBase = () => Math.round(70 + 35 * dep());
const boxPrice = n => Math.round(boxBase() * Math.pow(1.6, n == null ? shopRun().bought : n));
const potPrice = () => Math.round(20 + dep() * 6);
function sellPrice(it) {
  if (!it) return 0;
  const v = [4, 12, 35, 80, 120, 300][it.rarity] || 4;
  return Math.max(1, Math.round(v * (1 + (it.ilvl || 1) * 0.12)));
}
before('goCabin', 'home/merchant', function () {
  if (typeof META !== 'undefined') META.shop = null;
});

/* ---------- where he stands ---------- */
/* the nearest bit of floor to (sx, sy) with room for him, between dx a and b tiles away and closest to `want` */
function stallSpot(sx, sy, a, b, want, dyMax) {
  let best = null,
    bs = 1e9;
  for (let dx = a; dx <= b; dx++) {
    const tx = sx + dx;
    if (Math.abs(dx) < 2 || tx < 1 || tx >= L.w - 1) continue;
    for (let ty = sy - dyMax; ty <= sy + dyMax; ty++) {
      const v = tileAt(tx, ty);
      if (!(v === 1 || v === 2) || tileAt(tx, ty - 1) !== 0 || tileAt(tx, ty - 2) !== 0 || tileAt(tx, ty - 3) !== 0) continue;
      const sc = Math.abs(dx - want) + Math.abs(ty - sy) * 2;
      if (sc < bs) {
        bs = sc;
        best = { x: tx * T + 8, y: ty * T };
      }
    }
  }
  return best;
}
/* L.stalls: { x, y, gate: 1 by the way out, a: how much of him is there (he is not, until the chamber is clear) } */
function placeMerchant() {
  L.stalls = [];
  const d = L.def,
    next = LEVELS[lvlIdx + 1];
  if (!d || d.kind !== 'dungeon') return;
  const at = stallSpot(Math.floor(L.spawn.x / T), Math.floor(L.spawn.y / T), -6, 8, 3, 3);
  if (at) L.stalls.push(Object.assign(at, { gate: 0, a: 1 }));
  if (next && next.kind === 'boss' && L.exit && !(typeof SECRET !== 'undefined' && SECRET.on)) {
    const out = stallSpot(L.exit.x, L.exit.y, -9, 5, -4, 3);
    if (out) L.stalls.push(Object.assign(out, { gate: 1, a: 0 }));
  }
}
after('loadLevel', 'home/merchant', function (r, idx, opt) {
  try {
    placeMerchant();
  } catch (e) {
    L.stalls = [];
  }
});
const stallOpen = m => !m.gate || !L.locked;
after('update', 'home/merchant', function (_, dt) {
  for (const m of L.stalls || [])
    if (stallOpen(m) && m.a < 1) {
      if (!m.a) ash(m.x, m.y - 16, 22);
      m.a = Math.min(1, m.a + dt * 1.2);
    }
});
filter('findInteract', 'home/merchant', function (b) {
  if (!P || !L || !L.stalls) return b;
  for (const m of L.stalls) {
    const dx = Math.abs(m.x - P.x);
    if (m.a >= 1 && dx < 22 && Math.abs(m.y - P.y) < 24 && (!b || dx < 6))
      return { o: m, txt: `<kbd>E</kbd> The Pale Merchant · trade (${P.gold} crowns)`, act: () => openMerchant(m) };
  }
  return b;
});
after('drawPlats', 'home/merchant', function (_) {
  for (const m of (L && L.stalls) || []) {
    if (!m.a) continue;
    const face = P && P.x < m.x ? -1 : 1;
    blit(c => drawMerchantFig(c, face), m.x, m.y, face, { alpha: m.a });
    if (m.a > 0.5) figGlow(personOf('merchant'), m.x, m.y);
  }
});

/* ---------- trading ---------- */
const MERCH_LINES = [
  'He has no face. The lantern looks at you instead.',
  '"You can afford exactly this."',
  'He holds out a box. It is warmer than it should be.',
  '"Down here everything is for sale. Up there too, but they lie about it."',
  'He waits. He is good at it.',
];
function backToPlay() {
  hideCard();
  mode = 'play';
  hud.hidden = false;
}
function openMerchant(m) {
  if (P.dead) return;
  SHOP.at = m;
  mode = 'card';
  AU.coin();
  merchantTrade(true);
}

function buyBox() {
  const st = shopStock(),
    r = shopRun(),
    bc = boxPrice();
  if (!st.box || P.gold < bc) return;
  P.gold -= bc;
  st.box--;
  r.bought++;
  saveGame();
  hideCard();
  const ilvl = ilvlNow() + 1;
  const win = genItem(ilvl, CW[3], P.stats.mf);
  playChestCine(3, win.rarity, () =>
    showCase(3, ilvl, win, () => {
      mode = 'card';
      merchantTrade(false);
    })
  );
}

/* ---------- selling: the satchel opens and a click sells ---------- */
function openSell() {
  hideCard();
  SHOP.sell = true;
  SHOP.ask = null;
  toggleInv(true, 'bag');
  sellBar();
}

function sellAt(i, force) {
  const it = P.bag[i];
  if (!it) return;
  const v = sellPrice(it);
  if (it.rarity >= 3 && !force && SHOP.ask !== it) {
    SHOP.ask = it;
    invMsg(`Sell ${it.name} for ${v} crowns? Click it again.`);
    AU.tone('triangle', 500, 400, 0.08, 0.06, 0.1);
    return;
  }
  P.bag.splice(i, 1);
  P.gold += v;
  SHOP.ask = null;
  AU.coin();
  hideTip();
  invMsg(`Sold ${it.name} for ${v} crowns.`);
  renderInv();
  sellBar();
  saveGame();
}
around(
  'equipFromBag',
  'home/merchant',
  o =>
    function (i, wantOff) {
      if (SHOP.sell) {
        sellAt(i, false);
        return;
      }
      return o(i, wantOff);
    }
);
around(
  'dropFromBag',
  'home/merchant',
  o =>
    function (i) {
      if (SHOP.sell) {
        sellAt(i, true);
        return;
      }
      return o(i);
    }
);
after('toggleInv', 'home/merchant', function (r, open, tab) {
  if (!open && SHOP.sell) {
    SHOP.sell = false;
    sellBar();
    mode = 'card';
    merchantTrade(false);
  } else if (open) sellBar();
});
after('renderInv', 'home/merchant', function (_) {
  if (SHOP.sell) sellBar();
});
filter('tipHTML', 'home/merchant', function (h, it) {
  return SHOP.sell && P && P.bag.includes(it)
    ? h + `<div class="g" style="margin-top:.35em;color:#e8c25a">Sells for ${sellPrice(it)} crowns</div>`
    : h;
});
(function () {
  const st = document.createElement('style');
  st.textContent = `#sellBar{display:flex;align-items:center;justify-content:space-between;gap:calc(var(--u)*1);padding:calc(var(--u)*.5) calc(var(--u)*1);margin-bottom:calc(var(--u)*.6);border:1px solid #6a5020;background:rgba(40,28,8,.6);font-family:var(--fs);font-size:max(10px,calc(var(--u)*1.2));color:#e8c25a}
#sellBar b{color:#ffe9a0}#sellBar .btn{padding:calc(var(--u)*.3) calc(var(--u)*1.2)}`;
  document.head.appendChild(st);
})();
