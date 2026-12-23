'use strict';
/* ===== the prologue (v24): the walls of Kesh =====
   The same hand-built lesson walk (teach.js), now the last war: you and your brother Cassian storm Kesh side by side.
   Cassian fights beside you (he can't die here, and the lessons are still yours to learn). The defenders are men of
   Kesh, not the dead. At the end the King's rider brings an order: burn the granaries. You refuse. Cassian does it
   without a word. Then the betrayal, in pages (story2.js), and the road home. */
const inKesh = () => L && L.def && L.def.id === 'wall';
const KESH_NAME = { ghoul: 'Kesh Spearman', archer: 'Kesh Archer', hound: 'Kesh War-Dog', husk: 'Kesh Shieldman' };
after('mkEnemy', 'world/kesh', function (e, s) {
  if (inKesh() && KESH_NAME[e.type]) {
    e.name = (e.champ ? pick(['Grim', 'Scarred', 'Veteran']) + ' ' : '') + KESH_NAME[e.type];
    e.kesh = 1;
  }
});
/* ---------- Cassian, at your shoulder ---------- */
let CAS = null;
const CAS_LINES = [
  'Left! On your left!',
  'With you, brother.',
  "Keep going. I've got your back.",
  "That's the gate. Through it!",
  "Father's watching from the hill. Show him.",
  "Don't wait for me.",
];
after('loadLevel', 'world/kesh', function (r, idx, opt) {
  CAS = inKesh() ? { x: P.x - 30, y: P.y, vx: 0, vy: 0, face: 1, on: true, atk: 0, atkT: 0, lineT: 6, walk: 0, onGround: false, w: 10, h: 28 } : null;
});
function casBox() {
  return { x: CAS.x - 5, y: CAS.y - 28, w: 10, h: 28 };
}
function updCas(dt) {
  if (!CAS || !inKesh() || mode !== 'play') return;
  const c = CAS;
  c.atkT -= dt;
  c.lineT -= dt;
  const foe = enemies
    .filter(e => !e.dead && !e.intro && !e.boss && Math.abs(e.x - c.x) < 150 && Math.abs(e.y - c.y) < 50)
    .sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0];
  let tx = P.x - P.face * 26;
  if (foe && Math.abs(foe.x - P.x) < 200) tx = foe.x - Math.sign(foe.x - c.x || 1) * 16;
  const dx = tx - c.x;
  c.face = foe ? Math.sign(foe.x - c.x) || c.face : Math.sign(P.x - c.x) || c.face;
  c.vx = approach(c.vx, Math.abs(dx) > 6 ? Math.sign(dx) * Math.min(150, Math.abs(dx) * 3) : 0, 700 * dt);
  if (c.onGround && (c.hitWall || (P.y < c.y - 40 && Math.abs(P.x - c.x) < 60))) c.vy = -360;
  if (Math.hypot(P.x - c.x, P.y - c.y) > 320 || c.y > L.h * T) {
    c.x = P.x - P.face * 30;
    c.y = P.y;
    c.vx = c.vy = 0;
    ash(c.x, c.y - 14, 10);
  }
  c.vy += 900 * dt;
  moveBody(c, dt);
  c.walk += dt * Math.abs(c.vx) * 0.15;
  if (foe && Math.abs(foe.x - c.x) < 28 && Math.abs(foe.y - c.y) < 30 && c.atkT <= 0) {
    c.atkT = 0.75;
    c.atk = 0.25;
    AU.swing(false);
    dmgEnemy(foe, Math.round(foe.maxhp * 0.18 + 3), false, c.face, 90, false);
  }
  if (c.atk > 0) c.atk -= dt;
  if (c.lineT <= 0 && foe) {
    c.lineT = rnd(9, 15);
    caption(pick(CAS_LINES), 'カシアン');
    setTimeout(() => caption(''), 1800);
  }
}
after('update', 'world/kesh', function (_, dt) {
  updCas(dt);
});
after('drawEnemies', 'world/kesh', function (_) {
  if (CAS && inKesh()) {
    blit(g => drawCas(g), CAS.x, CAS.y, CAS.face);
  }
});

/* ---------- the opening card, and the order at the end ---------- */
function openingCut() {
  L.redHour = 0;
  const card = () => {
    mode = 'card';
    showCard({
      title: 'Prologue — The Walls of Kesh',
      jp: '序章　ケシュの城壁',
      body: "The last war. Your sword broke on the first gate. A Kesh captain lies ahead who won't need his. Cassian is already on the wall.",
      buttons: [
        {
          label: 'Go',
          fn: () => {
            hideCard();
            mode = 'play';
            hud.hidden = false;
            bark('bare', true);
          },
        },
      ],
    });
  };
  if (!storyPlay('opening', card)) card();
}
function redHourCut() {
  L.redDone = true;
  L.noExit = true;
  P.vx = 0;
  P.attack = null;
  for (const e of enemies) if (!e.dead) e.stun = 99;
  const fire = () => {
    for (let i = 0; i < 40; i++)
      part({
        x: camR.x + rnd(W * 0.4, W),
        y: camR.y + rnd(H * 0.3, H * 0.8),
        vx: rnd(-20, 20),
        vy: rnd(-80, -20),
        g: -30,
        life: rnd(0.8, 1.6),
        em: true,
        col: pick(['#ffd27a', '#ff8a3a', '#ff4a2a']),
      });
  };
  /* the granaries go up behind you; the prologue says who did it, and grows out of this picture */
  playCut(
    [
      {
        dur: 1.7,
        cam: { x: P.x + 110, y: P.y - 56 },
        zoom: 1.06,
        fn: () => {
          AU.setTension(0.5);
          AU.boom(0.9);
          spawnBG('fireball');
          spawnBG('fireball');
        },
        tick: dt => {
          fire();
          shake(1);
        },
      },
    ],
    () => {
      const go = () => {
        lvlIdx = 0;
        goLevel(1);
      };
      if (!storyPlay('prologue', go, { from: 'game', to: 'black' })) go();
    }
  );
}

/* Kesh's defenders are men, not the Host: their deaths don't fill the Codex with the dead, and the Count's old stone stays out */
around(
  'unlockCodex',
  'world/kesh',
  o =>
    function (id) {
      if (inKesh()) return false;
      return o(id);
    }
);
if (typeof STONES !== 'undefined') STONES.wall = [];
