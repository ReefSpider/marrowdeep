'use strict';
/* ===== the guide: every part of the game, said once, plainly, with a moving picture =====
   Two ways in:
     openGuide(from, id)   the whole book: H (or the pad's pause menu), Pause → Guide, and the title.
     Lesson.meet(id)       the first time you meet a thing, a small card at the edge of the screen says what it is. Nothing
                           stops for it. Once per installation (marrowdeep.taught, 'g:<id>'); the page is marked new in the
                           book until you have looked at it.
   A topic: { id, n: title, pic: [clips], k: [controls it uses], x: [lines], hid: () => still a secret }
   pic      names from art/clips (filmed by tools/clips/film.js), or 'deed:<id>' for one of the deeds' pictures.
   In a line, {dash} is whatever key or button that action is on right now, and {#3} the third number on the picture. The first
   line is what the card says. */
const GUIDE = [
  ['Fighting', [
    { id: 'screen', n: 'What is on the screen', pic: [window.MOBILE ? 'ui-hud-touch' : 'ui-hud'], k: [], x: window.MOBILE ? [
      'Red is your life. Blue is grit, and grit pays for your arts.',
      '{#1} Your life. {#2} Drinks a draught. Rising again fills the belt, the merchant sells them, and the dead sometimes drop one.',
      '{#3} Candles: how many times you may still get up. {#4} Your arts. A bright ring is ready.',
      '{#5} The crowns you carry. {#6} Your two rolls. {#7} Grit. {#8} The way to your next level.'] : [
      'Red is your life. Blue is grit, and grit pays for your arts.',
      '{#1} Your life. {#2} Draughts: {potion} drinks one. Rising again fills the belt, the merchant sells them, and the dead sometimes drop one.',
      '{#3} Candles: how many times you may still get up. {#4} Your arts, on {s1} to {s4}, and what each costs. A red frame is ready.',
      '{#5} The crowns you carry. {#6} Your two rolls. {#7} Grit. {#8} The line along the bottom is the way to your next level.'] },
    { id: 'flow', n: 'Strike, spend, finish', pic: ['pair'], k: ['atk', 's1'], x: [
      'Blows that land fill your grit, the blue orb. Arts spend it. Whoever is left broken, you finish.',
      'Hold {atk} to keep swinging. Press again at the very end of a swing and the next one carries on 20% harder.',
      'Left alone, grit creeps back to 40 and stops there. Fighting is how you fill it.'] },
    { id: 'finish', n: 'The red mark', pic: ['finish'], k: ['atk'], x: [
      'A red mark means broken. Strike, and you are on him before he falls.',
      'A foe breaks when he is nearly dead, thrown in the air, or stunned hard. The big ones and the ones with names only break when they are nearly dead.',
      'Each one you finish gives back life, grit and a roll, so you can go from one to the next to the next.'] },
    { id: 'glint', n: 'White glint, red glint', pic: ['white', 'red'], k: ['atk', 'dash'], x: [
      'A blade glints before it falls. White: hit him, and the blow never comes. Red: he has set himself, and a light blow will not stop him.',
      'Stopping a white one does 40% more and fills your grit.',
      'For a red one, roll through it, turn it on a shield, or hit him with something heavy: the last blow of a combo, an art, another man.',
      'Small foes never set themselves. Soldiers do halfway through the swing. Big men do from the start.'] },
    { id: 'roll', n: 'Rolling', pic: ['red'], k: ['dash'], x: [
      'Nothing touches you in the middle of a roll. Roll through a blow and that roll comes straight back, with grit.',
      'You carry two, the small diamonds beside your grit. A spent one is back in about a second. They never cost grit.'] },
    { id: 'parry', n: 'Turning a blow aside', pic: ['parry'], k: ['off'], x: [
      'With a shield in your off hand, raise it in the last moment and the blow is turned. He reels, and you may finish him.',
      'A boss whose blow is turned stands open for two seconds.'] },
    { id: 'plunge', n: 'From above', pic: ['plunge'], k: ['down', 'atk', 'jump'], x: [
      'In the air, {down} and {atk} drops you blade first on whoever is below.',
      '{down} and {jump} lets you through a plank floor.'] },
    { id: 'weapons', n: 'What you swing', pic: ['toss', 'pair'], k: ['atk', 'off'], x: [
      'A heavy blow throws a man, and whoever he lands on goes down with him.',
      'Daggers, rapiers and katanas are quick. Axes, scythes and greatswords cut through a crowd. Hammers land late and throw everyone. Maces stun. Spears keep them away from you.',
      'Two one-handed weapons swing by turns. A shield or a crossbow in the off hand answers to {off}.'] },
    { id: 'types', n: 'Fire, water and the rest', pic: ['at-shrine'], k: [], x: [
      'There are ten damage types. Uniques, abyssals and shrines carry them, and each leaves its own mark on a foe.',
      'When a second type lands on the mark of another, the two combine. Water, then lightning, is the one to try first.',
      'What a foe is made of matters: scarecrows burn, wet things conduct, crows fall out of the air in a wind. The level tells you what its people are weak to.',
      'Every combination you find is written down in the Codex, under damage types.'] },
    { id: 'ground', n: 'The ground you fight on', pic: ['wheat', 'cart'], k: ['atk'], x: [
      'Strike a lamp and it falls the way you hit it. Dry wheat burns. Carts roll downhill. Powder needs a second.',
      'None of it hurts you. All of it hurts them.',
      'Spikes are different: they kill whoever is thrown on them, and cost you a good part of your life.'] },
    { id: 'officers', n: 'Officers', pic: ['officer'], k: [], x: [
      'The one with the banner makes everyone in his ring harder to hurt and harder to stop. Kill him first.',
      'The one with the horn needs two seconds to blow it. Hit him, or more of them come.'] },
  ]],
  ['Arts', [
    { id: 'hem', n: 'Hemorrhage', pic: ['hem'], art: 'hem' },
    { id: 'slam', n: 'Grave Slam', pic: ['slam'], art: 'slam' },
    { id: 'iai', n: 'Iaidō', pic: ['iai'], art: 'iai' },
    { id: 'bell', n: 'Funeral Bell', pic: ['bell'], art: 'bell' },
    { id: 'teth', n: 'Red Tether', pic: ['teth'], art: 'teth' },
    { id: 'hound', n: 'The Hound', pic: ['hound'], art: 'hound' },
  ]],
  ['Bosses', [
    { id: 'guard', n: 'Guard, and openings', pic: ['guard'], k: ['atk', 'dash'], x: [
      'A boss on his guard takes a tenth of your blow. When his attack is over he stands open: the mark above him lights, and you do 125%.',
      'So watch him, be somewhere else when it lands, and then make him pay for it.',
      'What you do to him also fills the bar under his life. When it is full he breaks, and for a few seconds everything does 150%.'] },
    { id: 'stake', n: 'The stake', pic: ['deed:clean'], k: ['use'], x: [
      'Every opening you punish raises the stake, up to five. Every hit you take lowers it. It rides on the chest he leaves.',
      'When he changes, you may double it with {use}. Then he hits a quarter harder for the rest of the fight.'] },
    { id: 'kneel', n: 'On his knees', pic: ['kneel'], k: ['fin'], x: [
      'At the very end a boss kneels for five seconds. Go to him and press {fin}.',
      'One ended by hand is twice as likely to leave you a Kintsugi Seal.'] },
  ]],
  ['What you carry', [
    { id: 'satchel', n: 'The satchel', pic: ['ui-bag'], k: ['inv', 'wear'], x: [
      'Whatever you pick up goes in the satchel. Point at a thing to see what it would change, in green and red.',
      'On the ground, {use} takes it and {wear} puts it straight on.',
      'A thing six levels above you gives nothing until you have caught up with it. It says so.'] },
    { id: 'colours', n: 'Colours', pic: ['deed:legend'], k: [], x: [
      'White is plain, blue is magic, yellow is rare, orange is legendary, pink is unique, red comes from the Abyss.',
      'Uniques and abyssals have a name, a damage type and something only they do.',
      'Each number on an item also rolls low or high. The word beside it says how lucky you were.'] },
    { id: 'attr', n: 'Might, Finesse, Fortitude', pic: ['deed:dressed'], k: [], x: [
      'All three come from what you wear. Might is for heavy weapons, Finesse for quick ones, Fortitude for staying alive.',
      'A weapon’s two letters say how much it gains from Might and from Finesse. S is best.',
      'Heavy armour needs Might to carry. Too much of it and you slow down.',
      'At 25, 50 and 100 points each of them gives you something new.'] },
    { id: 'sets', n: 'Light, medium, heavy', pic: ['deed:cart'], k: [], x: [
      'Two pieces of one weight, of the four you wear, give a bonus. All four give a better one.',
      'Light is for rolling and striking first. Medium is for damage and draughts. Heavy is for not falling over.'] },
    { id: 'chests', n: 'Chests', pic: ['at-chest', 'ui-chest'], k: ['use'], x: [
      'The sign on a chest says what is in it: weapons, armour or jewellery. A boss’s hoard can hold anything.',
      'Whatever you have worn too long comes up more often.'] },
    { id: 'merchant', n: 'The Pale Merchant', pic: ['at-shop'], k: ['use'], x: [
      'He stands near the start of a level. What he has is what there is. Every box you buy makes the next one dearer, until you go home.',
      'He buys anything. Before a boss he waits by the way out instead.'] },
  ]],
  ['Growing', [
    { id: 'marrow', n: 'The Marrow', pic: ['ui-tree'], k: ['tree'], x: [
      'A point a level, spent on the tree with {tree}. The nine Brands round the Heart change how you fight.',
      'Each Brand splits in two. You may take one side.',
      'Further out are small steady gains, and keystones that give a great deal and take something away.',
      'Points can be taken back in the Rope-House.'] },
    { id: 'memory', n: 'What your hands remember', pic: ['shade', 'still'], k: [], x: [
      'Four times on the way home a Brand comes back to you for nothing. You are shown three and keep one.'] },
    { id: 'gifts', n: 'What they leave you', pic: ['wing', 'claw'], k: ['jump'], x: [
      'Some bosses leave you a way of moving. From Ser Odo, a second jump in the air.',
      'From the Three Sisters, walls: jump at one and climb it.',
      'From the Lantern Preacher, the Red Tether.'] },
    { id: 'ways', n: 'The four Ways', pic: ['iai'], k: ['pause'], x: [
      'From the third level you may choose a Way: two crossbows, two great weapons, the drawn blade or the counter.',
      'It is in the pause menu, under Journal. Once chosen, it is changed only in the Rope-House.'] },
    { id: 'stones', n: 'Remembrance stones', pic: ['at-stone', 'ui-boon'], k: ['use'], x: [
      'There is one in every dungeon. Answer its question and it lends you a power until you go home.',
      'Most are small. Some are miracles. Some are bargains, and those you may refuse.'] },
  ]],
  ['The descent', [
    { id: 'road', n: 'Dungeon, boss, dungeon', pic: ['deed:spire'], k: ['map'], x: [
      'Find the way up. The last chamber is barred until everything in it is dead.',
      'Some rooms lock behind you and send three waves. There is a chest in it.',
      '{map} opens the map.'] },
    { id: 'dying', n: 'Dying', pic: ['last'], k: [], x: [
      'You may get up three times. The first is free. The second costs half your crowns, the third three quarters. After that you wake in the Rope-House.',
      'Each death also breaks one thing you wear, unless you carry a Kintsugi Seal. Then the seal breaks instead.'] },
    { id: 'tiers', n: 'Further down', pic: ['deed:marrow'], k: [], x: [
      'Finish it once and three harder descents open on the map table. There are eleven, down to level 100.',
      'Down there foes carry damage types and travel with champions, and the chests are better.'] },
    { id: 'garden', n: 'The Hollow Garden', pic: ['deed:garden'], k: [], hid: () => !Deeds.has('garden'), x: [
      'After any level, one time in a hundred, a door opens that is not on the map.',
      'Everything in it is twice as hard. What stands in its last chamber is never worse than unique.'] },
  ]],
  ['The Rope-House', [
    { id: 'house', n: 'Home', pic: ['at-stash', 'at-map'], k: ['use'], x: [
      'Sleep to save. The stash is shared by every character you have. The rack keeps three sets of clothes ready.',
      'The map table chooses how hard the next descent is.'] },
    { id: 'spire', n: 'The Crowspire', pic: ['at-spire'], k: ['use'], x: [
      'Up the rope ladder there is a tower with no top. One sealed room a floor, and better hoards the higher you go.',
      'Every fifth floor has a Keeper, and you can start from there next time. Climb down whenever you like and keep what you have.'] },
    { id: 'altar', n: 'The Hungry Altar', pic: ['at-altar'], k: ['use'], x: [
      'Offer it a thing you own. The gods may bless it, strip it, or eat it. Crowns and offerings sweeten them.',
      'It opens after you have finished the campaign once, and so do the two beside it.'] },
    { id: 'tengu', n: 'Kurohana', pic: ['at-tengu'], k: ['use'], x: [
      'He insures one thing against the altar. It can still be stripped, but not eaten. Good for one offering.'] },
    { id: 'wheel', n: 'The Gallows Wheel', pic: ['at-wheel'], k: ['use'], x: [
      'Three reels, for the crowns you have left over. Ilse says don’t.'] },
  ]],
  ['Together', [
    { id: 'coop', n: 'Friends', pic: ['at-bell', 'deed:friend'], k: ['use'], x: [
      'Up to four of you. Ring the bell in the Rope-House or choose Co-op on the title, and send the code.',
      'Nothing that takes over the screen happens until everyone is ready: scenes, boss chests, the way out.',
      'Stand over a fallen friend for a moment to bring them back. If all of you are down at once, it costs everyone a life.'] },
    { id: 'duel', n: 'Duels', pic: ['deed:duel'], k: ['duel'], x: [
      'Stand near a friend and press {duel}. If they do the same, you fight. Nobody dies of it and nothing breaks.'] },
  ]],
];
const GT = {};
for (const [g, l] of GUIDE) for (const t of l) GT[t.id] = Object.assign(t, { g });
/* the six arts say what the art bar says */
const guideLines = t => (t.art ? ART_TXT[t.art].concat(`Costs ${artPrice(t.art)}.${has(t.art) ? '' : ' Not yours yet: it is on the Marrow.'}`) : t.x);
const guideKeys = t => (t.art ? (P && P.arts && P.arts.includes(t.art) ? ['s' + (P.arts.indexOf(t.art) + 1)] : []) : t.k || []);
/* on a phone there are no keys: the buttons by name */
const TOUCH_WORD = { atk: 'Strike', dash: 'Roll', jump: 'Jump', potion: 'Drink', off: 'Off hand', down: 'the stick down', use: 'the gold button', fin: 'the gold button', wear: 'Wear', tree: 'the button at the top', map: 'The map button', duel: 'the gold button' };
const keyWord = id => (window.MOBILE ? `<b class="tw">${TOUCH_WORD[id] || ''}</b>` : keyCap(id));
/* {dash} → the key it is on */
const guideText = s => s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]).replace(/\{#(\d)\}/g, '<i class="nb">$1</i>').replace(/\{(\w+)\}/g, (_, id, at) => (at ? keyWord(id) : keyWord(id).replace(/(^|>)[a-z]/, c => c.toUpperCase())));
function guidePic(p) {
  if (p.startsWith('deed:')) {
    const s = document.createElement('span');
    s.className = 'clip fig';
    s.append(DeedPic.el(DEEDS.find(d => d.id === p.slice(5))));
    return s;
  }
  return ArtClip.el(p);
}

/* ---------- the book ---------- */
const GuideBook = { at: 'screen', unread: () => Object.keys(GT).filter(id => Coach.learned('g:' + id) && !Coach.learned('r:' + id)) };
function openGuide(from, id) {
  if (id && GT[id]) GuideBook.at = id;
  else if (!id && GuideBook.unread().length) GuideBook.at = GuideBook.unread()[0];
  Page.open({
    id: 'guide',
    title: 'Guide',
    from,
    build: box => {
      const l = document.createElement('div'),
        r = document.createElement('div');
      l.className = 'gdL';
      r.className = 'gdR';
      const pick_ = (t, b) => {
        GuideBook.at = t.id;
        Coach.learn('g:' + t.id);
        Coach.learn('r:' + t.id);
        l.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        b.classList.remove('new');
        const pics = document.createElement('div');
        pics.className = 'gdP' + (t.pic.length > 1 ? ' two' : ArtClip.wide(t.pic[0]) ? ' wide' : '');
        for (const p of t.pic) pics.append(guidePic(p));
        const tx = document.createElement('div');
        tx.className = 'gdT';
        tx.innerHTML = `<h3></h3>${guideLines(t).map((s, i) => `<p${i ? '' : ' class="f"'}>${guideText(s)}</p>`).join('')}`;
        tx.firstChild.textContent = t.n;
        const ks = guideKeys(t);
        if (ks.length) {
          const k = document.createElement('div');
          k.className = 'gdK';
          k.innerHTML = ks.map(id => `<span>${keyCap(id)}${CTRL.find(a => a.id === id).n}</span>`).join('');
          tx.append(k);
        }
        r.replaceChildren(pics, tx);
        AU.tick && AU.tick();
      };
      let first = null;
      for (const [g, list] of GUIDE) {
        const h = document.createElement('div');
        h.className = 'gdG';
        h.textContent = g;
        l.append(h);
        for (const t of list) {
          if (t.hid && t.hid()) continue;
          const b = document.createElement('button');
          b.className = 'gdI' + (Coach.learned('g:' + t.id) && !Coach.learned('r:' + t.id) ? ' new' : '');
          b.textContent = t.n;
          b.onclick = () => pick_(t, b);
          b.onfocus = () => Controls.dev === 'pad' && pick_(t, b);
          l.append(b);
          if (t.id === GuideBook.at) first = [t, b];
        }
      }
      box.append(l, r);
      if (!first) first = [GT.screen, l.querySelector('.gdI')];
      pick_(...first);
      setTimeout(() => {
        first[1].scrollIntoView({ block: 'center' });
        first[1].focus({ preventScroll: true });
      }, 0);
    },
    keys: e => {
      const l = [...document.querySelectorAll('.gdL .gdI')],
        i = l.findIndex(b => b.classList.contains('on')),
        d = e.key === 'ArrowDown' || e.key === 's' ? 1 : e.key === 'ArrowUp' || e.key === 'w' ? -1 : 0;
      if (!d || !l[i + d]) return false;
      l[i + d].click();
      l[i + d].focus({ preventScroll: true });
      l[i + d].scrollIntoView({ block: 'nearest' });
      return true;
    },
  });
}
{
  const b = document.createElement('button');
  b.className = 'btn ghost';
  b.id = 'pGuide';
  b.onclick = () => openGuide('pause');
  $('#pause .col').appendChild(b);
  PV.main.splice(PV.main.indexOf('_journal'), 0, 'pGuide');
}
after('openPause', 'ui/guide', function () {
  const n = GuideBook.unread().length;
  $('#pGuide').innerHTML = `Guide${n ? ` <em class="nw">${n} new</em>` : ''}${Controls.dev === 'pad' ? '' : ' ' + keyCap('guide')}`;
});
titleLink('tGuide', 'Guide', () => openGuide('title'));

/* ---------- the first time ---------- */
const Lesson = (() => {
  const el = document.createElement('div');
  el.id = 'lesson';
  el.className = 'layer';
  el.setAttribute('role', 'status');
  stage.appendChild(el);
  const HOLD = 11,
    GAP = 12 /* room to breathe: whatever waits too long comes again the next time you meet it */,
    FIRST = ['finish', 'glint', 'guard', 'kneel', 'roll', 'marrow'] /* what you need to know to fight goes before the rest */;
  let q = [],
    cur = null,
    free = 0;
  /* `wait` seconds from now, if you have not met it. `need` keeps it back until it makes sense to say */
  function meet(id, wait = 0, need) {
    if (!GT[id] || Coach.learned('g:' + id) || (P && P.lent) || q.some(x => x.id === id) || (cur && cur.id === id)) return;
    q.push({ id, at: time + wait, till: time + wait + 40, need });
  }
  function show(id) {
    const t = GT[id],
      d = document.createElement('div');
    d.className = 'ls';
    d.append(guidePic(t.pic[0]));
    const x = document.createElement('div');
    x.innerHTML = `<b></b><p>${guideText(guideLines(t)[0])}</p><small>${Controls.dev === 'pad' ? keyCap('pause') + ' then Guide' : keyCap('guide') + ' more'}</small>`;
    x.firstChild.textContent = t.n;
    d.append(x);
    el.replaceChildren(d);
    Coach.learn('g:' + id);
    cur = { id, el: d, t: time };
    GuideBook.at = id;
    AU.tone('triangle', 523, 784, 0.18, 0.05, 0.35);
  }
  function tick() {
    const on = mode === 'play' && P && !P.dead && !SC.on && !cut;
    el.hidden = !on;
    if (!on) return;
    if (cur) {
      if (time - cur.t > HOLD) {
        const d = cur.el;
        d.classList.add('go');
        setTimeout(() => d.remove(), 500);
        cur = null;
        free = time + GAP;
      }
      return;
    }
    q = q.filter(x => x.till > time);
    if (time < free || performance.now() < epiTill) return; /* the place says its name first */
    const ready = q.filter(x => x.at <= time && (!x.need || x.need())),
      x = FIRST.map(id => ready.find(r => r.id === id)).find(Boolean) || ready[0];
    if (x && (window.MOBILE || !stage.querySelector('.deed:not(.beside)'))) {
      /* a deed on the right side has it for six seconds */
      q.splice(q.indexOf(x), 1);
      show(x.id);
    }
  }
  return { meet, tick, clear: () => ((q = []), (cur = null), el.replaceChildren()), get on() { return cur && cur.id; } };
})();
after('frame', 'ui/guide', Lesson.tick);
after('loadLevel', 'ui/guide', Lesson.clear);

/* what is met by doing */
after('rolledThrough', 'ui/guide', () => Lesson.meet('roll', 0.8));
after('execute', 'ui/guide', () => Lesson.meet('finish', 0.8));
after('parry', 'ui/guide', () => Lesson.meet('parry', 0.8));
after('popCombo', 'ui/guide', () => Lesson.meet('types', 0.6));
after('closeCase', 'ui/guide', () => Lesson.meet('chests', 1));
after('noteBest', 'ui/guide', () => Lesson.meet('satchel', 2.5));
after('gainXP', 'ui/guide', () => P && P.lvl >= 2 && treeFree() > 0 && Lesson.meet('marrow', 3, () => !bossUp()));
after('bossSetOpen', 'ui/guide', () => Lesson.meet('guard', 0.4));
after('kneel', 'ui/guide', () => Lesson.meet('kneel'));
after('respawn', 'ui/guide', () => Lesson.meet('dying', 3));
after('duelBegin', 'ui/guide', () => Lesson.meet('duel'));
const bossUp = () => enemies.some(e => e.boss && !e.dead);
/* what is met by walking up to it */
let lsT = 0;
after('update', 'ui/guide', function (_, dt) {
  if ((lsT -= dt) > 0 || !P || !L || P.lent || P.dead) return;
  lsT = 0.4;
  const near = (o, d = 90) => o && Math.abs(o.x - P.x) < d && Math.abs(o.y - P.y) < 60;
  if (L.def.kind === 'cabin') {
    Lesson.meet('house', 14);
    for (const [k, id] of [['altar', 'altar'], ['slots', 'wheel'], ['tengu', 'tengu'], ['spire', 'spire']]) if ((!cabOpen || cabOpen(k)) && Math.abs(CAB[k] * T + 8 - P.x) < 30) Lesson.meet(id);
  } else {
    for (const e of enemies) {
      if (e.dead || !near(e, 130)) continue;
      if (isSet(e)) Lesson.meet('glint', 0.2);
      if (e.officer) Lesson.meet('officers');
    }
    if ((L.stalls || []).some(m => stallOpen(m) && near(m))) Lesson.meet('merchant');
    if ((L.stones || []).some(s => near(s))) Lesson.meet('stones');
    if ((L.shrines || []).some(s => near(s))) Lesson.meet('types');
    if ((L.toys || []).some(t => near(t, 70)) && L.def.id === 'meadow') Lesson.meet('ground', 1, () => enemies.some(e => !e.dead && near(e, 220)));
    if ((L.arenas || []).some(a => a.state === 1)) Lesson.meet('road', 2);
    if (L.wg && L.wg.n > 0) Lesson.meet('stake', 1);
  }
  if (P.skills && (P.skills.has('wing') || P.skills.has('claw'))) Lesson.meet('gifts', 2);
  if (COOP && NET.seats.length > 1) Lesson.meet('coop', 4);
  if (P.lvl >= 3 && !P.way) Lesson.meet('ways', 8, () => !bossUp());
  if (META && META.cleared && META.cleared.length && L.def.kind === 'cabin') Lesson.meet('tiers', 6);
  const w = ['armor', 'helm', 'gloves', 'boots'].map(s => P.equip[s] && P.equip[s].base.fam).filter(Boolean);
  if (w.some((f, i) => w.indexOf(f) !== i)) Lesson.meet('sets', 3, () => !bossUp());
});
/* the key */
addEventListener('keydown', e => {
  if (mode !== 'play' && mode !== 'page') return;
  if (e.key !== 'h' && e.key !== 'F1') return;
  if (mode === 'page') {
    if (Page.id === 'guide') Page.close();
  } else if (P && !P.dead && !SC.on && !cut) openGuide('play', Lesson.on || undefined);
  e.preventDefault();
});
