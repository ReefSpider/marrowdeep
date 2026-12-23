'use strict';
/* ===== the wardrobe: what every piece of gear looks like on you =====
   BT (24 Dec): "not sure if items are showing on the character anymore". They were, as three shades of brown under the same
   pale hood and the same pale cloak. Now a piece can be told from across the screen:
     the base     gives it a cut, a colour, a cloak of its own (ARMOUR, HELM, GLOVES, BOOTS)
     the rarity   dyes it (blue, gold, ember, rose, black) and adds to it: trim, then a hem that glows, fins on the
                  shoulders, a crown, horns
     a unique     has its own colours and one thing nothing else has (SPECIAL)
   Slots you leave empty look empty: plate on the legs comes with the boots, plate on the arms with the gloves.
     Wardrobe.kit(P)     everything drawHero needs, from what P wears
     metalOf(rarity)     [dark, blade, edge] for weapons, on him and in the satchel
   Shapes are in the figure's own units (he is 30 tall, two pixels a unit in play), so nothing finer than half a unit shows. */

const RARE_TRIM = ['#a88848', '#8db0ff', '#ffd65c', '#ff9636', '#ff78c8', '#ff3824'];
function metalOf(r) {
  return [
    ['#303b45', '#74858b', '#c8d5ca'],
    ['#26345c', '#7189b4', '#cfe0ff'],
    ['#4c3a18', '#a8956a', '#ffe79a'],
    ['#4c2210', '#a87048', '#ffb468'],
    ['#432640', '#927a90', '#ff9edb'],
    ['#120a0e', '#33232a', '#ff6248'],
  ][r || 0];
}

/* a weapon that carries a damage type wears its colour along the edge */
function bladeOf(it) {
  const M = metalOf(it.rarity),
    k = artElement(it);
  return k ? [mixc(M[0], ART_ECOL[k][0], 0.3), mixc(M[1], ART_ECOL[k][0], it.rarity > 2 ? 0.34 : 0.2), ART_ECOL[k][1]] : M;
}

const Wardrobe = (() => {
  const { mat, tube, ball, box, poly, sheet, line, dot, at, VOID } = Fig,
    B = Body,
    { add, mix, unit, sub, dim } = B;

  /* ---------- what a rarity does to cloth and to metal ---------- */
  const CLOTH = [null, ['#3450c4', 0.42], ['#c8941a', 0.44], ['#b8430a', 0.5], ['#7c1a5c', 0.58], ['#16060a', 0.86]],
    METAL = [null, ['#4a74ff', 0.32], ['#f2bc38', 0.42], ['#d85e18', 0.46], ['#8c3670', 0.46], ['#160b10', 0.85]],
    dye = (h, r, t) => (t[r] ? mixc(h, t[r][0], t[r][1]) : h),
    cloth = (h, r = 0, k = 'cloth') => mat(dye(h, r, CLOTH), k),
    metal = (h, r = 0) => mat(dye(h, r, METAL), 'metal'),
    /* trim is enamel or gold up to rare, and gives its own light from legendary on */
    trim = (r, plain) => (r ? mat(RARE_TRIM[r], r > 2 ? 'glow' : 'metal') : mat(plain || '#a88848', 'metal'));

  const SKIN = mat('#b98f70', 'skin'),
    WRAP = mat('#c0ae8c', 'bone'),
    STRAP = mat('#3d2a1c'),
    LEATHER = mat('#5b4230'),
    BONE = mat('#d8caa4', 'bone'),
    ROPE = mat('#b09a66');

  /* ---------- light that comes off him: remembered as it is drawn, laid on the glow layer by gearFX ---------- */
  let glows = null;
  function glow(a, b, col, w = 0.5, al = 0.8) {
    if (!glows) return;
    const p = Fig.mark(a);
    if (p) glows.push([p, b ? Fig.mark(b) : p, col, w, al]);
  }

  /* =============================================== armour =============================================== */
  /* k the cut · c its main colour · t trim · s sleeves · l what the legs wear · cloak: [colour, kind] */
  const ARMOUR = {
    '': { k: 'rags', c: '#4f443a', t: '#a88848', s: '#4f443a', l: '#352e33', cloak: ['#a39379', 'long'], lining: '#6d1a1c' },
    'Quilted Gambeson': { k: 'quilt', c: '#c2a468', t: '#8a6c38', s: '#c2a468', l: '#4a3c30', cloak: ['#7e7258', 'long'] },
    'Leather Jerkin': { k: 'jerkin', c: '#96582c', t: '#d8b070', s: '#cfc2a2', l: '#3e3428', cloak: ['#4e5a36', 'long'] },
    'Studded Leathers': { k: 'studs', c: '#5a3222', t: '#dfe2e0', s: '#3c2a22', l: '#2e2622', cloak: ['#6e2c20', 'long'] },
    "Hunter's Coat": { k: 'coat', c: '#456a3a', t: '#b89a62', s: '#456a3a', l: '#4a3a28', cloak: ['#2c4226', 'half'], fur: '#a98c5e' },
    'Shadow Leathers': { k: 'shadow', c: '#352c4c', t: '#9a78e0', s: '#2a2338', l: '#1e1a28', cloak: ['#281f3c', 'torn'] },
    'Ring Mail': { k: 'mail', c: '#93a0ae', t: '#c8a850', s: '#93a0ae', l: '#3a3436', cloak: ['#46586e', 'half'], tabard: '#47688f' },
    Brigandine: { k: 'brig', c: '#a03228', t: '#e0b458', s: '#8a939c', l: '#38302c', cloak: ['#54221e', 'half'] },
    'Scale Hauberk': { k: 'scale', c: '#c08a42', t: '#58a08a', s: '#4e7a6a', l: '#2c3c38', cloak: ['#2e5a4c', 'half'] },
    'Black Brigandine': { k: 'brig', c: '#2c2a34', t: '#e8b848', s: '#4c4a56', l: '#201d24', cloak: ['#1c1a22', 'half'], sash: '#c02a22' },
    'Iron Breastplate': { k: 'breast', c: '#8c939c', t: '#6a5238', s: '#9a7c4c', l: '#4a3c30', cloak: ['#6a5a44', 'cape'] },
    'Half Plate': { k: 'half', c: '#aeb9c6', t: '#6f86a8', s: '#7f8a96', l: '#33343e', cloak: ['#33508a', 'cape'], sash: '#3f66b4' },
    'Plate Cuirass': { k: 'plate', c: '#d6dee8', t: '#dcb04c', s: '#c6cfda', l: '#2c2a34', cloak: ['#d6cdb8', 'cape'], lining: '#8a2420' },
    'Blackened Plate': { k: 'black', c: '#34323e', t: '#d03024', s: '#2c2a34', l: '#17151b', cloak: ['#4a1012', 'torn'], lining: '#1a0a0c' },
  };
  /* how each kind of cloak hangs: share of its length, width at the neck and the hem, fan, how ragged */
  const HANG = {
    long: { l: 1, w0: 3.0, w1: 4.6, fan: 2.3, rag: 3.2 },
    half: { l: 0.78, w0: 2.5, w1: 3.4, fan: 1.5, rag: 1.6 },
    cape: { l: 0.7, w0: 3.3, w1: 5.0, fan: 2.2, rag: 0.8 },
    torn: { l: 1, w0: 3.1, w1: 4.4, fan: 2.8, rag: 6.4 },
  };
  /* a cloth hung down the front, with a device on it */
  function tabard(S, m, tr, o = {}) {
    const kx = ((S.kn[0][0] + S.kn[1][0]) / 2 - S.P[0]) * 0.55,
      rows = [0.94, 0.7, 0.44, 0.16].map(t => [-0.42, 0, 0.62].map(a => B.onChest(S, t, a, 0.42)));
    for (const q of [0.45, 1]) rows.push([-0.42, 0, 0.62].map((a, i) => add(add(rows[3][i], [0, -(o.l || 5.6) * q, 0]), [kx * q + 0.5 * q, 0, 0])));
    sheet(rows, m, { rag: o.rag == null ? 0.4 : o.rag, seed: 4, ink: 0.3, back: dim(m, 0.4) });
    line(B.onChest(S, 0.86, 0.12, 0.8), B.onChest(S, 0.3, 0.12, 0.8), tr, 4, { bias: 0.9 });
    line(B.onChest(S, 0.68, -0.3, 0.8), B.onChest(S, 0.68, 0.5, 0.8), tr, 4, { bias: 0.9 });
    line(rows[5][0], rows[5][2], tr, 4, { bias: 0.6 });
  }
  const sash = (S, m) => {
    line(B.onChest(S, 0.95, -0.7, 0.4), B.onChest(S, 0.22, 0.86, 0.45), m, 3, { w: 3, bias: 1.1 });
    const h = add(S.P, S.axP.r, 2.2);
    tube([add(h, [0.2, 1, 0.4]), add(h, [-0.4, -2.2, 0.8]), add(h, [-1.3, -5.4, 0.6])], [[0.5, 0.9], [0.4, 1.1], [0.2, 0.9]], m, { n: 5, ink: 0.2 });
  };
  /* scales, row over row */
  function scales(S, m, n = 5) {
    for (let y = 0; y < n; y++)
      for (let x = -2; x <= 2; x++) {
        const a = x * 0.4 + (y % 2) * 0.2;
        if (Math.abs(a) < 0.98) ball(B.onChest(S, 0.14 + y * 0.165, a, 0.12), [0.95, 0.85, 0.72], m, { n: 6, m: 3, ink: 0.55 });
      }
  }
  /* the trunk, by cut. K: c main, t trim, e second colour, s sleeve, r rarity, A the table's row */
  const CUT = {
    rags(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 5.2, { flare: 1.28, rag: 1.4, seed: 3, wave: 1 });
      line(B.onChest(S, 0.95, -0.75, 0.25), B.onChest(S, 0.24, 0.85, 0.3), STRAP, 2, { w: 2, bias: 0.8 });
      line(B.onChest(S, 0.95, -0.12, 0.2), B.onChest(S, 0.72, -0.05, 0.2), K.c, 0);
    },
    quilt(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 6.4, { flare: 1.34, wave: 0.8 });
      for (const a of [-0.55, -0.1, 0.35, 0.75]) line(B.onChest(S, 0.92, a, 0.15), B.onChest(S, 0.16, a * 0.9, 0.15), K.c, 1, { bias: 0.4 });
      B.mantle(S, K.c, { l: 0.9, w: 2.3, dp: 1.9 });
    },
    jerkin(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 4.6, { flare: 1.32, rag: 0.4 });
      for (let i = -2; i < 3; i++) {
        const p = B.onChest(S, 0.02, i * 0.4, 0.5);
        line(p, add(p, [0.4 + i * 0.1, -4, 0]), K.c, 0, { bias: 0.7 });
      }
      line(B.onChest(S, 0.96, -0.3, 0.3), B.onChest(S, 0.5, 0.06, 0.4), K.s, 4, { w: 2, bias: 0.8 });
      line(B.onChest(S, 0.96, 0.4, 0.3), B.onChest(S, 0.5, 0.06, 0.4), K.s, 4, { w: 2, bias: 0.8 });
      for (const t of [0.42, 0.32, 0.22]) line(B.onChest(S, t, -0.08, 0.4), B.onChest(S, t + 0.03, 0.2, 0.4), K.t, 4, { bias: 0.9 });
    },
    studs(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 5.0, { flare: 1.3, wave: 0.3 });
      for (let y = 0; y < 5; y++) for (let x = -2; x < 3; x++) dot(B.onChest(S, 0.14 + y * 0.18, x * 0.38 + (y % 2) * 0.18, 0.24), K.t, 5, { bias: 0.6 });
      for (let x = -2; x < 4; x++) dot(add(B.onChest(S, 0, x * 0.36, 0.9), [0.3, -3.2, 0]), K.t, 5, { bias: 0.9 });
      line(B.onChest(S, 0.95, -0.75, 0.25), B.onChest(S, 0.24, 0.85, 0.3), STRAP, 2, { w: 2, bias: 0.8 });
    },
    coat(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 10.2, { flare: 1.62, wave: 0.9, kick: 0.75, seed: 2, rows: 4 });
      line(B.onChest(S, 0.92, 0.05, 0.3), B.onChest(S, 0.06, 0.05, 0.3), K.c, 0, { bias: 0.6 });
      for (const t of [0.8, 0.62, 0.44, 0.26]) dot(B.onChest(S, t, 0.24, 0.3), K.t, 5, { bias: 0.8 });
      line(B.onChest(S, 0.95, -0.7, 0.35), B.onChest(S, 0.2, 0.9, 0.4), LEATHER, 3, { w: 2, bias: 1 });
      for (const t of [0.75, 0.55, 0.36]) dot(B.onChest(S, t, -0.72 + (0.95 - t) * 2.1, 0.7), K.t, 5, { w: 2, bias: 1.1 });
    },
    shadow(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 8.2, { flare: 1.4, rag: 4, seed: 8, kick: 0.7 });
      line(B.onChest(S, 0.95, -0.6, 0.3), B.onChest(S, 0.3, 0.8, 0.35), K.t, 3, { bias: 0.9 });
      line(B.onChest(S, 0.95, 0.6, 0.3), B.onChest(S, 0.3, -0.7, 0.35), K.t, 3, { bias: 0.9 });
      for (const t of [0.52, 0.4, 0.28]) line(B.onChest(S, t, -0.8, 0.3), B.onChest(S, t - 0.04, 0.85, 0.3), K.c, 0, { bias: 0.6 });
    },
    mail(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 6.4, { flare: 1.26, rag: 0.6 });
      tabard(S, K.tab, K.t);
    },
    brig(S, K) {
      B.torso(S, K.c);
      B.skirt(S, K.c, 5.4, { flare: 1.3, wave: 0.4 });
      for (let y = 0; y < 5; y++) for (let x = -2; x < 3; x++) dot(B.onChest(S, 0.14 + y * 0.18, x * 0.36 + (y % 2) * 0.16, 0.24), K.t, y < 1 ? 4 : 5, { bias: 0.6 });
      for (let x = -2; x < 4; x++) dot(add(B.onChest(S, 0, x * 0.36, 0.8), [0.2, -2.6, 0]), K.t, 5, { bias: 0.9 });
      line(B.onChest(S, 0.96, 0.02, 0.25), B.onChest(S, 0.1, 0.02, 0.25), K.c, 0, { bias: 0.5 });
      if (K.sash != null) sash(S, K.sash);
    },
    scale(S, K) {
      B.torso(S, K.e);
      B.skirt(S, K.e, 6.2, { flare: 1.3, rag: 0.5 });
      scales(S, K.c);
      B.fauld(S, K.c, 2);
      line(B.onChest(S, 0.97, -0.6, 0.4), B.onChest(S, 0.97, 0.6, 0.4), K.t, 4, { w: 2, bias: 0.9 });
    },
    breast(S, K) {
      B.torso(S, K.s);
      B.skirt(S, K.s, 5.4, { flare: 1.28, wave: 0.6 });
      B.cuirass(S, K.c, {});
      line(B.onChest(S, 1, -0.5, 0.5), B.onChest(S, 0.86, -0.5, 0.55), K.t, 3, { w: 2, bias: 1 });
      line(B.onChest(S, 1, 0.55, 0.5), B.onChest(S, 0.86, 0.6, 0.55), K.t, 3, { w: 2, bias: 1 });
    },
    half(S, K) {
      B.torso(S, K.s);
      B.skirt(S, K.s, 5.6, { flare: 1.2, rag: 0.4 });
      B.fauld(S, K.c, 2);
      B.cuirass(S, K.c, { trim: K.r ? K.t : null });
      sash(S, K.sash);
    },
    plate(S, K) {
      B.fauld(S, K.c, 3, { tasset: 1 });
      B.cuirass(S, K.c, { trim: K.t });
      line(B.onChest(S, 0.62, -0.5, 0.6), B.onChest(S, 0.5, 0.1, 0.75), K.t, 4, { bias: 1 });
      line(B.onChest(S, 0.62, 0.7, 0.6), B.onChest(S, 0.5, 0.1, 0.75), K.t, 4, { bias: 1 });
      B.mantle(S, K.c, { l: 1.1, w: 2.5, dp: 2.1 });
    },
    black(S, K) {
      B.fauld(S, K.c, 3, { tasset: 1 });
      B.cuirass(S, K.c, { trim: null });
      for (const t of [0.55, 0.72]) line(B.onChest(S, t + 0.06, -0.7, 0.5), B.onChest(S, t - 0.02, 0.05, 0.6), K.t, 3, { bias: 0.9 });
      line(B.onChest(S, 0.06, -0.8, 0.9), B.onChest(S, 0.06, 0.8, 0.9), K.t, 4, { bias: 0.9 });
      B.mantle(S, K.c, { l: 1.3, w: 2.7, dp: 2.2 });
    },
  };
  /* the shoulder nearest you is the biggest piece of armour on the screen */
  const SHOULDER = {
    quilt: (S, i, K) => B.pauldron(S, i, K.c, { k: 0.82 }),
    jerkin: (S, i, K) => B.pauldron(S, i, K.c, { k: 0.88, trim: K.t }),
    studs(S, i, K) {
      B.pauldron(S, i, K.c, { k: 1.0, lames: 1 });
      const s = S.sh[i];
      if (!i) for (const [x, y] of [[-0.9, 0.5], [0.1, 1.1], [1, 0.5]]) dot(add(s, [x, y, 1.8]), K.t, 5, { bias: 1.2 });
    },
    shadow: (S, i, K) => B.pauldron(S, i, K.c, { k: 0.8, trim: K.t }),
    mail: (S, i, K) => B.pauldron(S, i, K.c, { k: 0.98, trim: K.t }),
    brig: (S, i, K) => B.pauldron(S, i, K.s, { k: 1.06, lames: 1, trim: K.t }),
    scale: (S, i, K) => B.pauldron(S, i, K.c, { k: 1.12, lames: 2, trim: K.t }),
    breast: (S, i, K) => B.pauldron(S, i, K.s, { k: 0.86 }),
    half: (S, i, K) => B.pauldron(S, i, K.c, { k: 1.12, lames: 1, trim: K.r ? K.t : null }),
    plate: (S, i, K) => B.pauldron(S, i, K.c, { k: 1.32, lames: 2, trim: K.t }),
    black: (S, i, K) => B.pauldron(S, i, K.c, { k: 1.3, lames: 2, trim: K.r ? K.t : null, spike: K.spike }),
  };
  /* what a rarity adds to the shoulders: fins of light on a legendary, a rosette and a wing on a unique, horns on an abyssal */
  function crest(S, i, K) {
    if (K.r < 3 || K.plain) return;
    const s = add(S.sh[i], S.axC.r, (i ? -1 : 1) * 0.6),
      m = i ? dim(K.t) : K.t,
      body = i ? dim(K.c) : K.c;
    if (K.r === 5)
      for (const [x, y, l] of [[-1.1, 1.1, 1], [0.3, 1.5, 1.25]]) {
        const tip = add(s, [x - 2.6 * l, y + 3.6 * l, (i ? -1 : 1) * 1.2]);
        tube([add(s, [x, y - 0.6, 0]), add(s, [x - 0.3 * l, y + 1.7 * l, (i ? -1 : 1) * 1.1]), tip], [0.72, 0.46, 0.04], body, { n: 5, ink: 0.15 });
        if (!i) glow(tip, null, RARE_TRIM[5], 1, 0.9);
      }
    else {
      const n = K.r === 4 ? 4 : 3;
      for (let q = 0; q < n; q++) {
        const a = 0.55 + q * 0.42,
          l = (K.r === 4 ? 4.6 : 3.7) - q * 0.55,
          p = add(s, [-Math.cos(a) * 1.2, Math.sin(a) * 1.3 + 0.2, 0]),
          e = add(s, [-Math.cos(a) * (1.2 + l), Math.sin(a) * (1.2 + l) + 0.5, 0]);
        poly([add(p, [0.7, 0.3, 0.2]), e, add(p, [-0.6, -0.6, 0.2])], q % 2 ? m : body, { ink: 0.2 });
        if (!i && q < 2) glow(p, e, RARE_TRIM[K.r], 0.5, 0.55);
      }
    }
  }

  /* =============================================== helms =============================================== */
  const { H } = B;
  /* a feather swept back from the side */
  const feather = (m, l = 3.4) => {
    tube([[0.2, 0.7, 0.95], [-0.9, 1.7, 1.25], [-1 - l * 0.5, 1.9, 1.1], [-0.8 - l, 1.1, 0.9]], [[0.05, 0.1], [0.12, 0.42], [0.12, 0.5], [0.02, 0.06]], m, { n: 5, flat: 1, ink: 0.2 });
  };
  const flaps = m => {
    for (const z of [0.86, -0.86]) ball([-0.06, -0.3, z], [0.42, 0.72, 0.18], z > 0 ? m : dim(m), { n: 6, m: 3 });
  };
  const HELM = {
    '': { cloth: '#cbbb98', draw: K => H.hood(K.c, { eye: K.eye, point: 0.7 }), hood: 1 },
    Hood: { cloth: '#7a5634', draw: K => H.hood(K.c, { eye: K.eye, point: 0.5 }), hood: 1 },
    'Leather Cap': {
      cloth: '#80502a',
      draw(K) {
        H.face(SKIN, { brow: mat('#241a16') });
        ball([-0.06, 0.24, 0], [1.18, 1.18, 1.05], K.c, { n: 10, m: 4, lat0: 0.02 });
        flaps(K.c);
        line([1.12, 0.32, -0.2], [0.5, 0.34, 1.02], K.t, 5, { bias: 0.4 });
      },
      bare: 1,
    },
    "Ranger's Cowl": {
      cloth: '#44683a', hood: 1, collar: 4.8,
      draw(K) {
        H.hood(K.c, { eye: K.eye, point: 1.25 });
        feather(K.r > 1 ? K.t : mat('#d9cdb0', 'bone'));
      },
    },
    'Shadow Cowl': {
      cloth: '#33294c', hood: 1, collar: 3.4,
      draw(K) {
        H.hood(K.c, { eye: K.r ? K.t : mat('#b89aff', 'glow'), point: 0.2, deep: 1.08 });
        ball([0.5, -0.62, 0], [0.62, 0.62, 0.84], K.t2, { n: 8, m: 4, ink: 0.2 });
      },
    },
    'Wraith Hood': {
      cloth: '#9db4ac', hood: 1, collar: 5.4, rag: 3,
      draw(K) {
        H.hood(K.c, { eye: K.r > 2 ? K.t : mat('#a8f0ff', 'glow'), point: 2.1, deep: 1.05 });
      },
    },
    'Kettle Hat': {
      metal: '#8b98a0', bare: 1,
      draw(K) {
        H.face(SKIN, { brow: mat('#241a16') });
        at([0, 0.02, 0], { s: 1.12 }, () => H.kettle(K.c, { strap: LEATHER }));
        if (K.r) line([1.2, 0.86, -0.4], [0.3, 0.86, 1.3], K.t, 5, { bias: 0.6 });
      },
    },
    Barbute: {
      metal: '#9aa6ae',
      draw(K) {
        H.barbute(K.c, { eye: K.eye });
        if (K.r) line([1.0, 0.62, -0.5], [0.4, 0.62, 1.1], K.t, 5, { bias: 0.5 });
      },
    },
    Bascinet: {
      metal: '#b4bfc8', mail: 1,
      draw(K) {
        H.bascinet(K.c, { eye: K.eye, mail: mat('#6a6f78', 'mail') });
        if (K.r) line([0.9, 0.52, -0.4], [0.2, 0.52, 1.1], K.t, 5, { bias: 0.6 });
      },
    },
    Sallet: {
      metal: '#8fa0b2',
      draw(K) {
        ball([0.5, -0.66, 0], [0.7, 0.6, 0.86], K.t2, { n: 8, m: 4, ink: 0.2 });
        H.sallet(K.c, { eye: K.eye });
        if (K.r) line([1.24, 0.36, -0.4], [0.3, 0.42, 1.16], K.t, 5, { bias: 0.6 });
      },
    },
    'Visored Sallet': {
      metal: '#6a7484',
      draw(K) {
        tube([[0.05, -1.1, 0], [0.1, -0.5, 0]], [[0.92, 1.0], [1.08, 1.16]], K.c, { n: 11, ink: 0.1 });
        H.sallet(K.c, { eye: K.eye });
        for (const y of [-0.3, -0.52, -0.74]) line([1.18, y, -0.3], [0.86, y, 0.8], VOID, 0, { bias: 0.4 });
        H.plume(K.r ? K.plume : mat('#3a5a9a'), { l: 2.8 });
      },
    },
    'Iron Pot': {
      metal: '#6e6a68',
      draw(K) {
        tube([[0.05, -1.24, 0], [0.04, -0.7, 0], [0, 0.4, 0], [-0.02, 1.0, 0], [-0.04, 1.28, 0]], [[1.0, 1.1], [1.18, 1.28], [1.24, 1.34], [1.02, 1.12], [0.5, 0.56]], K.c, { n: 11, ink: 0.15 });
        for (const y of [0.06, 0.16]) line([1.3, y, -0.5], [0.94, y, 0.96], VOID, 0, { bias: 0.4 });
        line([1.3, 0.52, -0.5], [0.8, 0.52, 1.16], K.r ? K.t : K.c, K.r ? 5 : 1, { bias: 0.5 });
        for (const z of [-0.2, 0.3, 0.75]) dot([1.24 - Math.abs(z) * 0.3, 0.74, z], K.c, 5, { bias: 0.6 });
      },
    },
    'Closed Helm': {
      metal: '#a4aeba',
      draw(K) {
        tube([[0.06, -1.16, 0], [0.04, -0.6, 0], [0, 0.2, 0], [-0.04, 0.82, 0], [-0.08, 1.26, 0]], [[0.9, 1.0], [1.06, 1.16], [1.14, 1.24], [0.94, 1.02], [0.3, 0.4]], K.c, { n: 12, ink: 0.15 });
        tube([[0.7, -0.86, 0], [0.95, -0.2, 0], [0.86, 0.3, 0]], [[0.5, 0.7], [0.5, 0.86], [0.34, 0.8]], K.c, { n: 9, ink: 0.15 });
        line([1.4, 0.12, -0.3], [0.94, 0.12, 0.94], VOID, 0, { bias: 0.45 });
        for (const z of [0.1, 0.4]) dot([1.4, -0.42, z], VOID, 0, { bias: 0.5 });
        /* a steel comb front to back */
        poly([[1.0, 0.8, 0.02], [0.5, 1.5, 0.02], [-0.3, 1.72, 0.02], [-1.0, 1.2, 0.02], [-1.18, 0.4, 0.02], [-0.6, 0.9, 0.02], [0.4, 1.0, 0.02]], K.r ? K.t : K.c, { ink: 0.2, v: 0.8 });
        if (K.eye != null) dot([1.3, 0.12, 0.4], K.eye, 4, { bias: 0.7 });
      },
    },
    'Great Helm': {
      metal: '#c2ccd4', drape: 1,
      draw(K) {
        at([0, 0.04, 0], { s: 1.08 }, () => H.great(K.c, { trim: K.t, eye: K.eye }));
      },
    },
    'Hound Visor': {
      metal: '#3a3a46',
      draw(K) {
        at([0, 0, 0], { s: 1.1 }, () => {
          H.hound(K.c, { eye: K.r ? K.t : mat('#ff7a4a', 'glow') });
          H.plume(K.plume, { sway: K.sway, l: 3.4 });
        });
      },
    },
  };
  /* what a rarity adds to a head */
  function crownOf(K) {
    if (K.plain) return;
    if (K.r === 3) {
      if (K.hood) line([0.98, 1.24, -0.4], [0.6, 1.34, 1.0], K.t, 5, { bias: 0.8 });
      else if (!K.noPlume) at([0, 0.05, 0], {}, () => H.plume(K.t, { sway: K.sway, l: 2.9 }));
      glow([0.9, 1.2, 0.6], [-0.9, 1.5, 0.4], RARE_TRIM[3], 0.5, 0.45);
    } else if (K.r === 4) {
      H.crown(K.t, { y: K.hood ? 1.1 : 0.98, r: K.hood ? 1.2 : 1.14, h: 0.95 });
      glow([1.0, 1.7, 0.5], [-0.9, 1.7, 0.6], RARE_TRIM[4], 0.5, 0.55);
    } else if (K.r === 5) {
      H.horns(K.hood ? mat('#1a1014', 'bone') : K.c, { l: 1.7 });
      glow([1.06, 0.12, 0.4], [1.0, 0.12, 0.1], RARE_TRIM[5], 0.5, 1);
    }
  }

  /* =============================================== hands and feet =============================================== */
  /* k: wrap bare hands in bandage · soft · bracer · mail · scale · iron · plate */
  const GLOVES = {
    '': { k: 'wrap' },
    'Leather Gloves': { k: 'soft', c: '#8a5a30' },
    "Archer's Bracers": { k: 'bracer', c: '#a8783c' },
    'Shadow Grips': { k: 'soft', c: '#33294c', t: '#9a78e0' },
    'Mail Mitts': { k: 'mail', c: '#93a0ae' },
    'Scale Gauntlets': { k: 'scale', c: '#c08a42' },
    'Iron Gauntlets': { k: 'iron', c: '#8c939c' },
    'Plate Gauntlets': { k: 'plate', c: '#d6dee8' },
  };
  const BOOTS = {
    '': { k: 'wrap', c: '#33261f' },
    'Soft Boots': { k: 'soft', c: '#8a6238' },
    'Running Boots': { k: 'tall', c: '#b0713a' },
    'Shadow Treads': { k: 'tall', c: '#33294c', t: '#9a78e0' },
    'Mail Chausses': { k: 'mail', c: '#93a0ae' },
    'Scale Boots': { k: 'scale', c: '#c08a42' },
    Sabatons: { k: 'iron', c: '#8c939c' },
    'Plate Sabatons': { k: 'plate', c: '#d6dee8' },
  };
  const hardK = k => k === 'iron' || k === 'plate' || k === 'mail' || k === 'scale';
  /* forearm, cuff and fist. back: only what lies behind the weapon (the far hand of a two-hander is drawn again in front) */
  function glove(S, i, K, fistOnly) {
    const g = K.glove;
    if (!S.ha[i]) return;
    const d = unit(sub(S.ha[i], S.el[i])),
      m = i ? dim(g.c) : g.c,
      t = i ? dim(g.t) : g.t,
      big = g.k === 'plate' ? 1.22 : g.k === 'iron' ? 1.12 : g.k === 'claw' ? 1.05 : 1;
    B.hand(S, i, g.c, { k: big });
    if (fistOnly) return;
    if (g.k === 'wrap') {
      if (!i)
        for (const q of [0.3, 0.55, 0.8]) {
          const a = mix(S.el[0], S.ha[0], q);
          line(add(a, [-d[1] * 0.8, d[0] * 0.8, 0.7]), add(a, [d[1] * 0.8, -d[0] * 0.8, 0.7]), WRAP, 1, { bias: 0.5 });
        }
      return;
    }
    const lo = g.k === 'soft' ? -1.7 : g.k === 'bracer' ? -3.7 : -2.9,
      r = g.k === 'plate' ? 1.95 : g.k === 'iron' ? 1.7 : g.k === 'soft' ? 1.32 : 1.42;
    tube([add(S.ha[i], d, lo), add(S.ha[i], d, lo * 0.45), add(S.ha[i], d, 0.1)], [r, r * 0.8, 1.0], m, { n: 8, ink: 0.15 });
    if (g.r || g.k === 'plate' || g.t0) tube([add(S.ha[i], d, lo - 0.22), add(S.ha[i], d, lo + 0.36)], [r * 1.08, r * 1.04], t, { n: 8, ink: -1, cap: 0 });
    if (g.k === 'bracer') for (const q of [0.25, 0.5, 0.75]) line(add(add(S.ha[i], d, lo * q), [0.7, 0.3, 0.9]), add(add(S.ha[i], d, lo * q - 0.4), [-0.5, -0.2, 1.2]), STRAP, 1, { bias: 0.8 });
    if (g.k === 'claw' || g.r === 5) for (const q of [-0.5, 0.15, 0.8]) tube([add(S.ha[i], d, 1.0), add(add(S.ha[i], d, 2.9), [0.2, -0.7 - q * 0.5, q * 0.8])], [0.34, 0.03], i ? dim(BONE) : BONE, { n: 4 });
    if (!i && g.r > 2) glow(add(add(S.ha[i], d, lo), [0, 0, 1.4]), add(add(S.ha[i], d, 0.4), [0, 0, 1]), RARE_TRIM[g.r], 0.5, 0.6);
  }
  function boot(S, i, K) {
    const b = K.boot,
      A = K.A;
    const m = b.c;
    if (b.k === 'plate' || b.k === 'iron') {
      B.boot(S, i, m, { hi: 0.62, toe: b.k === 'plate' ? 3.7 : 3.1, k: 1.08 });
      B.greaves(S, i, m, { trim: b.r || b.k === 'plate' ? b.t : null, thigh: b.k === 'plate' ? 1 : 0 });
    } else if (b.k === 'mail' || b.k === 'scale') {
      B.leg(S, i, m, [1.72, 1.3, 1.02]);
      B.boot(S, i, b.k === 'mail' ? LEATHER : m, { hi: 0.3 });
      if (b.k === 'scale') for (const q of [0.2, 0.42, 0.64, 0.86]) ball(add(mix(S.kn[i], S.an[i], q), [0.4, 0, 0.3]), [1.2, 0.75, 1.1], i ? dim(m) : m, { n: 7, m: 3, ink: 0.4 });
      if (b.r) dot(add(S.kn[i], [1.3, 0, 0.5]), b.t, 5, { w: 2, bias: 0.8 });
    } else {
      const hi = b.k === 'tall' ? 0.8 : b.k === 'soft' ? 0.56 : 0.5;
      B.boot(S, i, m, { hi, cuff: b.k === 'wrap' ? undefined : b.cuff });
      if (b.k === 'wrap')
        for (const q of [0.34, 0.5, 0.66]) {
          const a = mix(S.kn[i], S.an[i], q);
          line(add(a, [-0.9, 0.25, 0.8]), add(a, [0.95, -0.2, 0.75]), i ? dim(WRAP) : WRAP, 3, { bias: 0.4 });
        }
      if (b.k === 'tall') for (const q of [0.45, 0.75]) line(add(mix(S.kn[i], S.an[i], q), [-1, 0.2, 0.9]), add(mix(S.kn[i], S.an[i], q), [1.1, 0, 0.8]), b.t, 3, { bias: 0.6 });
    }
    if (A.k === 'plate' || A.k === 'black') {
      /* the harness covers the thighs whatever is on your feet */
      const M = i ? dim(K.c) : K.c;
      if (b.k !== 'plate') tube([mix(S.hp[i], S.kn[i], 0.3), mix(S.hp[i], S.kn[i], 0.94)], [1.74, 1.4], M, { n: 8, ink: 0.1 });
    }
    if (!i && b.r > 2) glow(add(S.an[i], [-1.4, 0.4, 0.6]), add(S.an[i], [1.8, -0.6, 0.8]), RARE_TRIM[b.r], 0.5, 0.6);
  }

  /* =============================================== the ones with names =============================================== */
  const tower = (S, m) => {
    /* the city's crest: a gate tower */
    const p = (t, a) => B.onChest(S, t, a, 0.95);
    line(p(0.36, -0.1), p(0.36, 0.4), m, 5, { bias: 1.4 });
    line(p(0.36, 0), p(0.72, 0), m, 5, { bias: 1.4 });
    line(p(0.36, 0.3), p(0.72, 0.3), m, 5, { bias: 1.4 });
    for (const a of [-0.12, 0.15, 0.42]) dot(p(0.78, a), m, 5, { bias: 1.4 });
  };
  const SPECIAL = {
    /* armour */
    Ironheart: {
      c: '#4e545e', t: '#ffae4a', cloak: ['#3a2a24', 'cape'], lining: '#c8541c',
      on(S, K) {
        const h = B.onChest(S, 0.66, 0.12, 0.7);
        ball(h, [0.6, 1.0, 1.0], mat('#ffb050', 'glow'), { n: 8, m: 4, ink: 0.4 });
        for (const [t, a] of [[0.92, -0.3], [0.86, 0.62], [0.42, -0.4], [0.36, 0.5]]) line(h, B.onChest(S, t, a, 0.6), mat('#ff7a2a', 'glow'), 4, { bias: 1.2 });
        glow(h, null, '#ffb050', 3, 0.5 + 0.35 * Math.sin(time * 5));
      },
    },
    'Mantle of the Last Hunt': {
      c: '#3e4a2c', t: '#d8ccb0', cloak: ['#8f877a', 'torn'], lining: '#3a2c22', fur: '#cfc6b6', furL: 5.4, furW: 5.8,
      on(S) {
        /* the wolf's head hangs over the shoulder */
        const s = add(S.sh[0], [0.5, 0.6, 1.4]);
        ball(s, [1.7, 1.3, 1.4], mat('#cfc6b6', 'fur'), { n: 8, m: 4 });
        tube([add(s, [1, -0.2, 0.2]), add(s, [2.9, -1.2, 0.3])], [0.95, 0.5], mat('#b3a894', 'fur'), { n: 6 });
        for (const q of [-0.5, 0.5]) tube([add(s, [-0.5, 0.9, q]), add(s, [-1.0, 2.4, q])], [0.5, 0.04], mat('#a59a86', 'fur'), { n: 4 });
        dot(add(s, [1.2, 0.35, 1]), mat('#ff78c8', 'glow'), 5, { bias: 1.4 });
      },
    },
    'Hollowmere Colours': {
      c: '#2f58a8', t: '#f0ead8', cloak: ['#2c50a0', 'cape'], lining: '#e4dcc6', tabard: '#2f58a8',
      on(S, K) {
        tabard(S, K.c, K.t, { l: 7 });
        tower(S, mat('#f0ead8', 'bone'));
      },
    },
    "Rope's End": {
      c: '#1c171c', t: '#ff3824', cloak: ['#170c0e', 'torn'], lining: '#7a1410',
      on(S) {
        const n = add(S.nk, [0, 0.2, 0]);
        tube([add(n, [0, -0.5, 0]), add(n, [0, 0.1, 0]), add(n, [0, 0.7, 0])], [[2.5, 2.1], [2.7, 2.3], [2.4, 2.0]], ROPE, { n: 11, side: S.axC.r, cap: 0, ink: 0.3 });
        const p = B.onChest(S, 0.86, 0.25, 0.9);
        tube([p, add(p, [0.3, -3, 0.2]), add(p, [0.1, -7.4, 0.3])], [0.5, 0.46, 0.4], ROPE, { n: 6 });
        ball(add(p, [0.1, -3.2, 0.3]), [0.8, 1.4, 0.8], ROPE, { n: 7, m: 3 });
      },
    },
    'Skin of the Fox': {
      c: '#8a3c14', t: '#ffb04a', s: '#3a2018', cloak: ['#d0601c', 'torn'], lining: '#f0dcc0', fur: '#e07424', furL: 4.4, furW: 4.8,
      on() {},
      tail: ['#e07424', '#f4ead6'],
    },
    /* helms */
    'Hollow Crown': {
      metal: '#7c7888', t: '#ffcf5a', plain: 1,
      on() {
        H.crown(mat('#ffcf5a', 'metal'), { y: 1.12, r: 1.24, h: 1.3 });
        dot([1.2, 1.12, 0.5], mat('#ff78c8', 'glow'), 5, { w: 2, bias: 0.9 });
        glow([1.2, 1.12, 0.5], null, '#ff78c8', 1, 0.9);
      },
    },
    'The Quiet Hood': { cloth: '#1f2c2a', t: '#9fd8c0', plain: 1, collar: 6, rag: 2, on() { ball([0.52, -0.4, 0], [0.56, 0.86, 0.82], mat('#0e1514'), { n: 8, m: 4 }); } },
    "The Hound's Jaw": {
      metal: '#241418', t: '#ff3824', plain: 1,
      on() {
        for (let i = 0; i < 6; i++) tube([[1.0 + i * 0.32, -0.3, 0.7 - i * 0.09], [1.05 + i * 0.34, -0.95, 0.8 - i * 0.09]], [0.17, 0.02], BONE, { n: 4 });
        glow([1.1, 0.4, 0.6], [2.0, 0.1, 0.4], '#ff3824', 0.5, 1);
        glow([0.8, -0.4, 0.6], [2.2, -0.5, 0.3], '#ff5a2a', 0.5, 0.6);
      },
    },
    /* gloves */
    "Hangman's Grip": { c: '#4a4038', t: '#b09a66', t0: 1 },
    "The Penitent's Wraps": { k: 'bracer', c: '#e4dac2', t: '#c02a22', t0: 1 },
    "Ferryman's Palms": { c: '#3f8a86', t: '#ffd65c', t0: 1 },
    'Hands of the Hanged': { k: 'claw', c: '#a3abb4', t: '#ff3824', t0: 1 },
    /* boots */
    "Ilse's Errand": { c: '#e0cfa4', t: '#ffc45a' },
    'Sabatons of the Last Wall': { c: '#7ea0d8', t: '#f0ead8' },
    "Pilgrim's Last Mile": { c: '#8a7a5e', t: '#e4dac2' },
    'The Walk Home': { c: '#1c161c', t: '#ffd27a' },
  };
  const special = it => (it && it.rarity >= 4 && SPECIAL[it.name]) || null;

  /* =============================================== all of it together =============================================== */
  function armourOf(it) {
    const r = it ? it.rarity : 0,
      A = ARMOUR[it ? it.base.name : ''] || ARMOUR[''],
      Z = special(it) || {},
      own = !!Z.c, /* its own colours, not the rarity's */
      q = own ? 0 : r,
      hard = ['breast', 'half', 'plate', 'black', 'scale'].includes(A.k),
      cl = Z.cloak || A.cloak,
      K = { r, A, plain: 0 };
    K.c = hard ? metal(Z.c || A.c, q) : A.k === 'mail' ? mat(dye(Z.c || A.c, q, METAL), 'mail') : cloth(Z.c || A.c, q, A.k === 'quilt' ? 'quilt' : 'cloth');
    K.t = r > 2 ? mat(Z.t || RARE_TRIM[r], own && r < 5 ? 'metal' : 'glow') : trim(r, A.t);
    K.e = cloth(A.s, q);
    K.s = A.k === 'mail' ? K.c : A.k === 'half' ? mat(dye(A.s, q, METAL), 'mail') : ['plate', 'black', 'brig'].includes(A.k) ? metal(Z.s || A.s, q) : cloth(Z.s || A.s, q);
    K.tab = cloth(Z.tabard || A.tabard || '#47688f', q);
    K.sash = A.sash ? cloth(A.sash, q) : null;
    K.spike = r ? K.t : metal('#5a5866');
    K.legs = cloth(A.l, 0);
    K.fur = Z.fur || A.fur ? mat(dye(Z.fur || A.fur, q ? Math.min(q, 5) : 0, CLOTH), 'fur') : null;
    K.furL = Z.furL || 3.0;
    K.furW = Z.furW || 4.6;
    K.cloak = cloth(cl[0], q);
    K.hang = HANG[cl[1]];
    /* the lining says how rare the armour is, and the hem lights up from legendary on */
    K.lining = Z.lining ? mat(Z.lining) : r ? mat(mixc(RARE_TRIM[r], '#1a0a10', r === 5 ? 0.35 : 0.3)) : mat(A.lining || mixc(cl[0], '#1a1014', 0.55));
    K.hem = r > 1 && !Z.tail ? mat(r > 2 ? Z.t || RARE_TRIM[r] : mixc(RARE_TRIM[2], '#5a3a10', 0.3), r > 2 ? 'glow' : 'cloth') : r === 1 ? mat('#4c68d8') : Z.tail ? mat(Z.tail[1]) : null;
    K.on = Z.on;
    K.tail = Z.tail ? Z.tail.map(h => mat(h, 'fur')) : null;
    return K;
  }
  function helmOf(it) {
    const r = it ? it.rarity : 0,
      A = HELM[it ? it.base.name : ''] || HELM[''],
      Z = special(it) || {},
      q = Z.cloth || Z.metal ? 0 : r,
      K = { r, A, hood: A.hood, plain: Z.plain, noPlume: /Visored|Hound/.test(it ? it.base.name : '') };
    K.c = A.metal ? metal(Z.metal || A.metal, q) : cloth(Z.cloth || A.cloth, q);
    K.t = Z.t ? mat(Z.t, 'glow') : trim(r, '#c8a850');
    K.t2 = A.metal ? mat('#3a3038') : dim(K.c, 0.5);
    K.plume = r > 1 ? K.t : mat(r ? '#4c68d8' : '#a3211f');
    K.eye = mat(r === 5 ? '#ff4a30' : r === 4 ? '#ff9ad8' : r === 3 ? '#ffb870' : '#e9ddbd', 'glow');
    K.collar = Z.collar || A.collar;
    K.rag = Z.rag || A.rag;
    K.on = Z.on;
    return K;
  }
  function limbOf(it, table) {
    const r = it ? it.rarity : 0,
      A = table[it ? it.base.name : ''] || table[''],
      Z = special(it) || {},
      k = Z.k || A.k,
      q = Z.c ? 0 : r,
      hex_ = Z.c || A.c;
    return {
      k, r,
      c: hex_ ? (k === 'mail' ? mat(dye(hex_, q, METAL), 'mail') : k === 'claw' ? mat(hex_, 'skin') : hardK(k) ? metal(hex_, q) : cloth(hex_, q)) : SKIN,
      t: r > 2 ? mat(Z.t || RARE_TRIM[r], 'glow') : trim(r, A.t || '#c8a850'),
      t0: Z.t0,
      cuff: r ? trim(r) : hex_ ? mat(mixc(hex_, '#1a1010', 0.35)) : null,
    };
  }
  const HOUND = { armor: { rarity: 5, name: '', base: { name: 'Blackened Plate' } }, helm: { rarity: 5, name: "The Hound's Jaw", base: { name: 'Hound Visor' } }, gloves: { rarity: 5, name: '', base: { name: 'Plate Gauntlets' } }, boots: { rarity: 5, name: '', base: { name: 'Plate Sabatons' } } };
  function kit(p) {
    const hound = p.houndT > 0,
      E = p.equip,
      W = hound ? HOUND : E,
      K = armourOf(W.armor);
    K.E = E;
    K.hound = hound;
    K.helm = helmOf(W.helm);
    K.glove = limbOf(W.gloves, GLOVES);
    K.boot = limbOf(W.boots, BOOTS);
    K.scarf = mat(hound ? '#8a1612' : '#a3211f');
    K.brass = trim(K.r, '#a88848');
    return K;
  }

  /* ---------- the parts drawHero asks for, in its order ---------- */
  function cloak(S, rel, root, K) {
    const h = K.hang,
      ch = rel.map(r => [root[0] + r[0] * h.l, root[1] + r[1] * h.l, root[2]]);
    const rows = B.cloak(S, ch, K.cloak, { lining: K.lining, hem: K.hem, rag: h.rag, w0: h.w0, w1: h.w1, fan: h.fan, t: time * 1.4, seed: 7 });
    if (K.r > 2) {
      const R = rows[rows.length - 1];
      for (let j = 1; j < R.length - 1; j += 2) glow(R[j], R[j + 1], RARE_TRIM[K.r], 0.5, 0.3 + 0.25 * Math.sin(time * 4 + j));
    }
    if (K.tail) {
      const q = add(S.P, S.axP.f, -1.6);
      tube(rel.slice(0, 5).map((r, i) => [q[0] + r[0] * 0.8, q[1] + r[1] * 0.42 + Math.sin(time * 3 + i) * 0.3, q[2] - 0.4]), [0.8, 1.7, 2.1, 1.7, 0.3], K.tail[0], { n: 7 });
      const e = rel[4];
      ball([q[0] + e[0] * 0.8, q[1] + e[1] * 0.42 + Math.sin(time * 3 + 4) * 0.3, q[2] - 0.3], [1.1, 0.9, 0.9], K.tail[1], { n: 7, m: 3 });
    }
  }
  function trunk(S, K) {
    CUT[K.A.k](S, K);
    if (K.fur != null) B.mantle(S, K.fur, { l: K.furL, w: K.furW, dp: 3.0, rag: 1.4, seed: 6 });
    if (K.on) K.on(S, K);
    if (K.r === 2 && !K.on) line(B.onChest(S, 0.9, -0.62, 0.6), B.onChest(S, 0.78, 0.6, 0.6), K.t, 5, { bias: 1.2 });
    if (K.r > 2 && !K.on) {
      /* a line of writing down the breastbone */
      const c = RARE_TRIM[K.r];
      for (const [t0, a0, t1, a1] of [[0.88, 0.1, 0.4, 0.1], [0.78, -0.2, 0.66, 0.4], [0.58, 0.36, 0.5, -0.16]]) {
        line(B.onChest(S, t0, a0, 0.75), B.onChest(S, t1, a1, 0.75), K.t, 4, { bias: 1.3 });
        glow(B.onChest(S, t0, a0, 0.75), B.onChest(S, t1, a1, 0.75), c, 0.5, 0.35 + 0.3 * Math.sin(time * 3.4 + t0 * 9));
      }
    }
  }
  function shoulder(S, i, K) {
    const f = SHOULDER[K.A.k];
    if (f) f(S, i, K);
    crest(S, i, K);
  }
  function neck(S, K) {
    const h = K.helm;
    if (h.hood) {
      B.mantle(S, h.c, { l: h.collar || 4.0, w: 4.1, dp: 2.8, rag: h.rag == null ? 1.6 : h.rag, seed: 4 });
      B.mantle(S, K.scarf, { l: 1.5, w: 2.35, dp: 1.95, seed: 2 });
    } else if (['plate', 'black'].includes(K.A.k)) B.mantle(S, K.c, { l: 0.9, w: 2.3, dp: 1.9 });
    else B.mantle(S, K.scarf, { l: 2.1, w: 3.1, dp: 2.4, rag: 0.4 });
  }
  function head(S, K, sway) {
    const h = K.helm;
    h.sway = sway;
    if (h.A.drape) {
      /* cloth over the back of a great helm, against the sun it never sees */
      const r = [];
      for (let i = 0; i < 4; i++) {
        const row = [];
        for (let j = 0; j <= 6; j++) {
          const a = Math.PI * (0.55 + (j / 6) * 0.9),
            k = 1.24 + i * 0.12;
          row.push([Math.cos(a) * k - i * 0.16 + sway * i * 0.5, 1.0 - i * 0.86, Math.sin(a) * k * 0 + (j / 3 - 1) * k]);
        }
        r.push(row);
      }
      B.inHead(S, () => sheet(r, h.r ? h.plume : K.scarf, { rag: 1, seed: 3, back: dim(K.scarf, 0.4), ink: 0.3 }));
    }
    B.inHead(S, () => {
      at([0, 0, 0], { s: h.hood ? 1 : 1.06 }, () => {
        h.A.draw(h);
        crownOf(h);
        if (h.on) h.on(h);
      });
    });
  }
  /* call around a drawing to collect its lights: { … } or null when nobody asks */
  const lights = {
    open: () => (glows = []),
    close() {
      const g = glows;
      glows = null;
      return g;
    },
  };
  return { kit, cloak, trunk, shoulder, neck, head, glove, boot, trim, metal, cloth, glow, lights, SKIN, ARMOUR, HELM, GLOVES, BOOTS, SPECIAL };
})();
