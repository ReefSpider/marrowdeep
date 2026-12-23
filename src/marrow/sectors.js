'use strict';
/* ===== the Marrow, stage 4 (v56): what the notables and keystones of the three attribute sectors do, and Paradox =====
   Might      Siegebreaker, Iron Grip, Undertow of Iron, Bloodletter's Due, Colossus
   Finesse    Flowing Steel, Deadeye, Twin Fangs, Second Wind, Cutpurse, Featherfall, Paper Tiger
   Fortitude  Shieldwall, Stone Skin, Long Watch, Pilgrim's Draught, Martyr
   Three of them are read where they belong because they only change a number there: the beat (combat/tactics.js), a bolt's
   flight and a tank's lock (combat/roles.js), and what the five combinations do (combat/elements.js, through paradox()).
   Shieldwall, Martyr and Pilgrim's Draught also reach friends: every player's client is told which nodes the others hold
   (P.skills carries them, see syncTree) and works out its own hero's hurt. All numbers are in SK4. */
const SK4 = {
  siege: 1.25,
  gripAs: 8,
  giant: 0.925 / 0.85 /* Giant's Grip swings at 85%; half of that back */,
  pullR: 96,
  pullT: 0.3,
  due: 0.15,
  dueMig: 0.001,
  colossus: 1.4,
  colossusOne: 0.7,
  fangs: 10,
  fangsCrit: 5,
  purse: 20,
  purseChest: 2,
  fall: 0.34,
  airGrit: 5,
  tigerCrit: 5,
  tigerD: 30 /* percent more than a plain critical */,
  tigerLife: 0.7,
  tigerHeal: 0.8,
  wall: 0.9,
  wallAlly: 0.85,
  wallR: 90,
  stone: 0.5,
  watch: 0.9,
  watchN: 3,
  watchR: 70,
  draughtR: 80,
  draught: 0.5,
  martyr: 0.8,
  martyrDmg: 0.88,
  martyrShare: 0.3,
  martyrR: 260,
};
const sMine = () => !!P && !P._remote && P === TREE.owner && !P.lent;
const isRanked = e => !!(e.boss || e.unique || e.rare || e.champ || e.officer || e.chief || e.type === 'debtor');
const hasShield = () => offActive() && !!P.equip.off && P.equip.off.base.cls === 'shield';

/* ---------- on the sheet ---------- */
around(
  'offActive',
  'marrow/sectors',
  o =>
    function () {
      const r = o();
      return r && sMine() && tHas('colossus') && P.equip.off && P.equip.off.base.cls !== 'shield' ? false : r;
    }
);
after('calcStats', 'marrow/sectors', function () {
  if (!sMine() || !P.stats) return;
  const s = P.stats,
    m = P.equip.weapon,
    two = m && m.base.h === 2;
  if (tHas('iron-grip') && two) {
    s.as += SK4.gripAs;
    if (P.way === 'giant' && offActive() && P.equip.off && P.equip.off.base.h === 2) {
      s.spd *= SK4.giant;
      s.ospd *= SK4.giant;
    }
  }
  if (tHas('colossus') && m && s.max > 0) {
    const k = two ? SK4.colossus : SK4.colossusOne;
    s.min = Math.max(1, Math.round(s.min * k));
    s.max = Math.max(s.min + 1, Math.round(s.max * k));
    for (const el in s.elm.main) s.elm.main[el] = Math.max(1, Math.round(s.elm.main[el] * k));
  }
  if (tHas('twin-fangs') && dualMelee() && m.base.cls !== 'xbow') {
    s.dmgP = (s.dmgP || 0) + SK4.fangs;
    s.ocrit = SK4.fangsCrit;
  }
  if (tHas('second-wind')) s.rollMore = (s.rollMore || 0) + 1;
  if (tHas('cutpurse')) s.mf += SK4.purse;
  if (tHas('paper-tiger')) {
    s.crit = Math.round((s.crit + SK4.tigerCrit) * 10) / 10;
    s.critD = SK4.tigerD;
    s.life = Math.max(1, Math.round(s.life * SK4.tigerLife));
    s.healMul = (s.healMul || 1) * SK4.tigerHeal;
    if (P.life > s.life) P.life = s.life;
  }
});

/* ---------- what you deal ---------- */
around(
  'strike',
  'marrow/sectors',
  o =>
    function (e, mv, id, hand, dir, mult) {
      if (!sMine()) return o(e, mv, id, hand, dir, mult);
      let k = mult == null ? 1 : mult;
      const s = P.stats,
        fresh = e.hitId !== id;
      if (mv.dm >= 1.5 && tHas('siegebreaker') && isRanked(e)) k *= SK4.siege;
      const c0 = s.crit;
      if (hand === 'off' && s.ocrit) s.crit += s.ocrit;
      let r;
      try {
        r = o(e, mv, id, hand, dir, k);
      } finally {
        s.crit = c0;
      }
      if (r && fresh && lastCrit === id && !P.onGround && tHas('featherfall') && P._airGrit !== id) {
        P._airGrit = id;
        feedGrit(SK4.airGrit);
      }
      return r;
    }
);
/* the swing whose last blow was a critical one */
let lastCrit = 0;
around(
  'dmgEnemy',
  'marrow/sectors',
  o =>
    function (e, d, crit, ...a) {
      if (!sMine() || !e || e.dead) return o(e, d, crit, ...a);
      if (crit) {
        lastCrit = e.hitId;
        if (P.stats.critD) d *= 1 + P.stats.critD / 100;
      }
      if (tHas('bloodletter-s-due') && P.life < P.stats.life / 2) d *= 1 + SK4.due + (P.stats.mig || 0) * SK4.dueMig;
      if (tHas('martyr')) d *= SK4.martyrDmg;
      return o(e, Math.round(d), crit, ...a);
    }
);
/* Undertow of Iron: a two-handed slam drags everyone near to where it lands, the way the Red Tether reels them in */
around(
  'runAttack',
  'marrow/sectors',
  o =>
    function (dt) {
      const a = P.attack,
        was = a && a.slammed;
      o(dt);
      if (!a || was || !a.slammed || !sMine() || !P.onGround || !tHas('undertow-of-iron')) return;
      const it = a.hand === 'off' ? P.equip.off : P.equip.weapon;
      if (!it || it.base.h !== 2) return;
      const x = P.x + P.face * (it.base.len + 8);
      let n = 0;
      for (const e of enemies) {
        if (e.dead || e.boss || e.friendly || e.intro || e.unique || e.type === 'brute' || e.type === 'knight') continue;
        if (Math.abs(e.x - x) > SK4.pullR || Math.abs(e.y - P.y) > 40) continue;
        e.toss = null;
        e.reelT = SK4.pullT;
        e.reelTo = { x: x + (n++ % 2 ? -1 : 1) * 5 * Math.ceil(n / 2), y: P.y - 4 };
        e.stun = Math.max(e.stun || 0, SK4.pullT + 0.2);
        shoveSend(e);
      }
      AU.noise(0.25, 900, 160, 1.4, 0.3, 'lowpass', 0.2);
      const sd = Brush.seed(),
        y = P.y;
      bFx(0.32, (c, t) => {
        /* the floor runs in toward it from both sides */
        const k = t / 0.32;
        for (let i = 0; i < 16; i++) {
          const s = i & 1 ? 1 : -1,
            d = s * SK4.pullR * (0.25 + 0.75 * Brush.H(sd, i)) * (1 - k),
            l = (10 + 14 * Brush.H(sd, i + 30)) * (1 - k),
            h = 1 + 13 * Brush.H(sd, i + 60);
          Brush.seg(c, Brush.inks('bare')[i % 3 ? 2 : 1], bSX(x) + d, bSY(y) - h * (1 - k * 0.5), bSX(x) + d + s * l, bSY(y) - h, 1);
        }
      });
    }
);
/* Cutpurse: what an elite carries */
around(
  'killEnemy',
  'marrow/sectors',
  o =>
    function (e, dir, crit) {
      if (!e || e.dead || e.boss || !sMine() || !tHas('cutpurse')) return o(e, dir, crit);
      const kept = { ...CHEST_DROP };
      for (const k in CHEST_DROP) CHEST_DROP[k] *= SK4.purseChest;
      try {
        return o(e, dir, crit);
      } finally {
        Object.assign(CHEST_DROP, kept);
      }
    }
);

/* ---------- what you take ---------- */
filter('fallHurt', 'marrow/sectors', v => (sMine() && tHas('featherfall') ? Math.round(v * SK4.fall) : v));
/* friends of mine who hold a node, and are alive */
const friendsWith = id =>
  typeof COOP === 'undefined' || !COOP || typeof NET === 'undefined'
    ? []
    : Object.entries(NET.heroes)
        .filter(([, h]) => heroLive(h) && h.p && !h.p.dead && h.p.skills && h.p.skills.has(id))
        .map(([s, h]) => ({ s: +s, p: h.p }));
around(
  'hurtPlayer',
  'marrow/sectors',
  o =>
    function (d, src) {
      if (!P || P._remote || P.dead || P.lent || mode !== 'play' || P.dash > 0 || P.inv > 0) return o(d, src);
      const foe = src && enemies.includes(src);
      if (sMine()) {
        if (tHas('martyr')) d *= SK4.martyr;
        if (tHas('shieldwall') && hasShield()) d *= SK4.wall;
        if (tHas('long-watch')) {
          let n = 0;
          for (const e of enemies) if (!e.dead && !e.friendly && Math.abs(e.x - P.x) < SK4.watchR && Math.abs(e.y - P.y) < 50) n++;
          if (n >= SK4.watchN) d *= SK4.watch;
        }
        if (foe && tHas('stone-skin') && !src._stone) {
          src._stone = 1;
          d *= SK4.stone;
          sparks(P.x, P.y - 16, 6, '#cfc6b4');
        }
      }
      /* behind a friend's wall: they stand between you and whoever struck */
      if (src && src.x != null)
        for (const { p } of friendsWith('shieldwall'))
          if (Math.abs(p.x - P.x) < SK4.wallR && Math.abs(p.y - P.y) < 50 && Math.sign(p.x - P.x) === Math.sign(src.x - P.x)) {
            d *= SK4.wallAlly;
            break;
          }
      /* a martyr among you takes his share */
      if (foe && !(sMine() && tHas('martyr'))) {
        const m = friendsWith('martyr').find(({ p }) => Math.hypot(p.x - P.x, p.y - P.y) < SK4.martyrR);
        if (m) {
          everyone({ t: 'mt', s: NET.me, to: m.s, d: Math.round(d * SK4.martyrShare), ep: NET.epoch });
          d *= 1 - SK4.martyrShare;
        }
      }
      return o(d, src);
    }
);
/* Pilgrim's Draught: it washes off whatever is on you, and friends near you drink too */
let drank = false;
after('updPlayer', 'marrow/sectors', function () {
  if (!sMine() || P.dead) return;
  const now = P.healT > 0;
  if (now && !drank && tHas('pilgrim-s-draught')) {
    P.burn = P.poison = P.bleedS = null;
    P.chillT = P.soakT = P.shadowT = P.brittleT = 0;
    Brush.ring(ectx, Brush.inks('holy'), bSX(P.x), bSY(P.y - 14), 6, 26, 1, 4, 3);
    if (typeof COOP !== 'undefined' && COOP && typeof everyone === 'function') everyone({ t: 'pd', s: NET.me, x: Math.round(P.x), y: Math.round(P.y), ep: NET.epoch });
  }
  drank = now;
});
/* both messages speak only for the seat that sent them, and no more often than a hero can drink or be hit */
if (typeof onMsg === 'function')
  around('onMsg', 'marrow/sectors', o => {
    const last = {};
    return function (s, m) {
      if (!m || (m.t !== 'pd' && m.t !== 'mt')) return o(s, m);
      if (typeof NET === 'undefined' || !NET.running || !Number.isInteger(m.s)) return;
      if (NET.host) {
        const k = m.t + m.s;
        if (s !== m.s || last[k] > time) return;
        last[k] = time + (m.t === 'pd' ? 0.9 : 0.1);
        bcast(m);
      }
      if (m.s === NET.me || m.ep !== NET.epoch || !P || P.dead) return;
      if (m.t === 'pd') {
        if (!Number.isFinite(m.x) || !Number.isFinite(m.y) || Math.hypot(P.x - m.x, P.y - m.y) > SK4.draughtR) return;
        P.life = Math.min(P.stats.life, P.life + P.stats.life * 0.45 * SK4.draught);
        sparks(P.x, P.y - 14, 10, '#ffe6a8');
        AU.ting();
      } else if (m.to === NET.me && tHas('martyr') && Number.isFinite(m.d)) {
        /* it hurts, but it never kills you */
        const d = clamp(m.d, 0, P.stats.life * 0.25) * SK4.martyr;
        P.life = Math.max(1, P.life - d);
        num(P.x, P.y - 34, Math.round(d), '#ff8a6a');
      }
    };
  });

/* ---------- Paradox ---------- the five that work against you, working for you. Called by combat/elements.js */
function paradox(id, e, v, ctx) {
  if (!TW('paradox')) return false;
  const s = stOf(e),
    [cx, cy] = ctr(e);
  if (id === 'quench') {
    /* fire on ice: the shock of it stuns */
    clearEl(e, 'fire');
    clearEl(e, 'cold');
    for (const o of [e].concat(live(cx, cy, 40, e)))
      if (o.boss) bossStagAdd(o, wAvg() * 2, true, false);
      else o.stun = Math.max(o.stun || 0, 1.5);
    AU.clang();
    steamPuff(e, 22);
  } else if (id === 'steam') {
    /* it blinds them, not you */
    clearEl(e, 'fire');
    clearEl(e, 'water');
    for (const o of [e].concat(live(cx, cy, 70, e))) {
      if (o.boss) continue;
      o.stun = Math.max(o.stun || 0, 0.9);
      o.atkCd = Math.max(o.atkCd || 0, 2.2);
    }
    steamPuff(e, 60, 1.2);
  } else if (id === 'eclipse') {
    clearEl(e, 'holy');
    clearEl(e, 'shadow');
    P.life = Math.min(P.stats.life, P.life + P.stats.life * 0.04);
    burst(P.x, P.y - 14, 10, '#d8c8ff', 60, -30);
  } else if (id === 'purify') {
    /* the rot goes up as light */
    const r = s.rot,
      left = r ? r.dps * r.t * 1.5 : 0;
    clearEl(e, 'poison');
    burst(cx, cy, 16, '#fff8d0', 90, -40);
    if (left) hurt(e, left, P.face, 60);
  } else if (id === 'wash') {
    /* everything it still had to bleed, at once */
    const b = s.bleed,
      left = b ? b.dps * b.t : 0;
    clearEl(e, 'blood');
    burst(cx, cy, 16, '#c06070', 120, 40);
    if (left) hurt(e, left, P.face, 60);
  } else return false;
  return true;
}
