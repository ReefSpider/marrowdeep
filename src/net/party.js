'use strict';
/* ===== the party: nothing that takes over every screen happens until everyone is ready (v56) =====
   BT's friends found that whoever pressed first skipped the scene for the rest, and that chests opened while people were
   still watching or reading. So:
     Scenes and reels      a hold of the skip key is one vote. They end early only when everyone watching has held.
                           A scene plays for the whole party if it is new to any of them.
     Chests, the way out   one player asks, and it happens when everyone has said they're ready (E, Y, or a tap on the
                           banner). After PARTY.force seconds the ones who are ready may go without the rest.
     Bosses                come in when everyone has walked in with their hands free, and wake when everyone has seen them.
   Each machine says what it is busy with in its hero state, 20 times a second:
     sc  the scene, cut or reel on its screen     sv  voted to skip it     sd  the last few it finished     bz  menus, cards
   Nobody waits for a game that has gone quiet for PARTY.gone seconds (a closed laptop, a hidden tab). */
const PARTY = { gone: 8, force: 30, gate: 45, wake: 25, done: [], knows: {} };

/* the others, as far as they can be waited for */
const partyRest = () => (COOP ? NET.seats.filter(x => x.s !== NET.me && NET.heroes[x.s]).map(x => NET.heroes[x.s]) : []).filter(h => time - Math.max(h.seenT, h.born) < PARTY.gone);

/* ---------- what each of us is busy with ---------- */
function watching() {
  const n = NET.cc ? '#' + NET.cc.rid : '';
  if (SC.on) return SC.id + n;
  if (mode === 'cut' && cut) return 'cut' + cut.i;
  if (mode === 'case' && caseState && !caseState.landed) return 'reel' + n;
  return '';
}
const wantsOn = () => (SC.on ? SC.want : mode === 'cut' ? cut && cut.want : caseState && caseState.want);
filter('heroSt', 'net/party', function (st) {
  const k = watching();
  if (k) {
    st.sc = k;
    if (wantsOn()) st.sv = 1;
  } else if (mode !== 'play') st.bz = 1;
  if (PARTY.done.length) st.sd = PARTY.done;
  return st;
});
function partyDone() {
  const k = watching();
  if (k && PARTY.done[0] !== k) PARTY.done = [k, ...PARTY.done].slice(0, 3);
}
before('sceneClose', 'net/party', partyDone);
before('nextCutStep', 'net/party', partyDone);
before('land', 'net/party', partyDone);

/* ---------- skipping: everyone who is watching has to want it ---------- */
const alone = () => !COOP || NET.betweenLevels || NET.ending || NET.seats.length < 2;
function votedOn(h, k) {
  return !!h.st && h.st.ep === NET.epoch && (h.st.sc === k ? !!h.st.sv : (h.st.sd || []).includes(k));
}
around('skipAgreed', 'net/party', o => function () {
  if (alone()) return o();
  const k = watching();
  return partyRest().every(h => votedOn(h, k));
});
around('skipVoters', 'net/party', o => function () {
  if (alone()) return o();
  const k = watching(),
    here = new Set(partyRest());
  return NET.seats
    .filter(x => x.s === NET.me || here.has(NET.heroes[x.s]))
    .map(x => ({ n: x.name, c: SEAT_C[x.s], v: x.s === NET.me ? !!wantsOn() : votedOn(NET.heroes[x.s], k) }));
});

/* ---------- a scene plays for everyone if it is new to anyone ---------- */
const everyoneKnows = k => !COOP || NET.seats.every(x => x.s === NET.me || !PARTY.knows[x.s] || PARTY.knows[x.s].has(k));
const nowKnown = k => {
  for (const s in PARTY.knows) PARTY.knows[s].add(k);
};
around('sceneSeen', 'net/party', o => id => o(id) && everyoneKnows('mg:' + id));
around('bossMet', 'net/party', o => kind => o(kind) && everyoneKnows(kind));
before('sceneClose', 'net/party', function () {
  if (SC.on && SC.id) nowKnown('mg:' + SC.id);
});
after('bossIntro', 'net/party', function (r, e) {
  nowKnown(e.kind);
});
before('toHost', 'net/party', function (m) {
  if (m && m.t === 'hello') m.sn = Object.keys(seenIntro);
});
function tellKnown() {
  if (!NET.host) return;
  PARTY.knows[0] = new Set(Object.keys(seenIntro));
  bcast({ t: 'seen', a: Object.fromEntries(NET.seats.map(x => [x.s, [...(PARTY.knows[x.s] || [])]])) });
}
after('hostHello', 'net/party', function (r, id, m) {
  const s = NET.links[id];
  if (s == null) return;
  PARTY.knows[s] = new Set(m.sn || []);
  tellKnown();
});
before('hostStart', 'net/party', tellKnown);

/* ---------- asking the party: a chest, the way out ---------- */
const ASK = { id: '', by: 0, who: new Set(), t0: 0, mf: 0, go: false, sent: 0 };
const askChest = id => (id.startsWith('chest:') ? chests[+id.slice(6)] : null);
function askOpen(id) {
  if (!COOP || !id || !L || NET.betweenLevels) return false;
  if (id === 'exit') return !L.locked && !L.noExit;
  const c = askChest(id);
  return !!c && !c.open;
}
/* "I want this", or "I'm ready for it". Asked again when the rest have kept you waiting: "go without them" */
function partyAsk(id, mf) {
  if (!askOpen(id)) return;
  const again = ASK.id === id && ASK.who.has(NET.me);
  if (again && time - ASK.t0 < PARTY.force) return;
  const m = { t: 'ask', ep: NET.epoch, id, mf: mf | 0, f: again ? 1 : 0 };
  AU.tone('triangle', 440, 560, 0.1, 0.08, 0.2);
  if (NET.host) askIn(0, m);
  else toHost(m);
}
/* the host keeps the count */
function askIn(s, m) {
  if (m.ep !== NET.epoch || !askOpen(m.id)) return;
  if (ASK.id !== m.id) Object.assign(ASK, { id: m.id, by: s, who: new Set(), t0: time, mf: m.mf, go: false });
  ASK.who.add(s);
  if (m.f && time - ASK.t0 > PARTY.force - 1) ASK.go = true;
  askSend();
}
function askSend() {
  ASK.sent = time;
  bcast({ t: 'asks', ep: NET.epoch, id: ASK.id, by: ASK.by, who: [...ASK.who], el: +(time - ASK.t0).toFixed(1) });
}
function askClear() {
  if (!ASK.id) return;
  ASK.id = '';
  ASK.who = new Set();
  if (NET.host) askSend();
}
function askTick() {
  if (!ASK.id) return;
  if (!askOpen(ASK.id) || time - ASK.t0 > 120) {
    askClear();
    return;
  }
  if (!NET.host) return;
  if (!NET.roll && (ASK.go || (ASK.who.has(0) && partyRest().every(h => ASK.who.has(h.s))))) {
    const { id, by, mf } = ASK;
    askClear();
    if (id === 'exit') hostFinish();
    else hostChest(+id.slice(6), by, mf);
  } else if (time - ASK.sent > 1) askSend();
}
around('finishLevel', 'net/party', o => function () {
  if (!COOP || (L && L.def.kind === 'cabin')) return o();
  partyAsk('exit');
});

const askEl = document.createElement('button');
askEl.id = 'askBanner';
askEl.type = 'button';
askEl.hidden = true;
stage.appendChild(askEl);
askEl.onclick = () => partyAsk(ASK.id);
let askHtml = '';
function askDraw() {
  const on = COOP && ASK.id && NET.seats.length > 1 && (mode === 'play' || mode === 'inv' || mode === 'pause');
  if (askEl.hidden === !!on) askEl.hidden = !on;
  if (!on) return;
  const me = ASK.who.has(NET.me),
    late = time - ASK.t0 >= PARTY.force,
    c = askChest(ASK.id),
    here = new Set(partyRest()),
    names = NET.seats.filter(x => x.s === NET.me || here.has(NET.heroes[x.s])),
    esc = t => t.replace(/</g, '&lt;'),
    wait = names.filter(x => !ASK.who.has(x.s)).map(x => esc(x.name)),
    key = t => (window.MOBILE ? `Tap here: ${t}` : `<kbd>E</kbd> ${t}`);
  const html =
    `<b>${c ? `Open the ${chestLabel(c).replace(/^the /i, '')}?` : 'Climb on?'}</b>` +
    `<span class="who">${names.map(x => `<span class="${ASK.who.has(x.s) ? 'ok' : ''}" style="--c:${SEAT_C[x.s]}">${esc(x.name)}</span>`).join('')}</span>` +
    `<small>${!me ? key("I'm ready") : late ? key(`Go without ${wait.join(' and ')}`) : `Waiting for ${wait.join(' and ')}`}</small>`;
  if (html !== askHtml) askEl.innerHTML = askHtml = html;
  askEl.classList.toggle('mine', !me);
}
/* E says yes when there is nothing else in reach; Y always does */
before('uiKey', 'net/party', function (k, e) {
  if (mode !== 'play' || !ASK.id || (e && e.repeat)) return;
  if (k === 'y' || (k === 'e' && !interact)) partyAsk(ASK.id);
});

/* ---------- bosses: in together, awake together ---------- */
let gateT = 0;
around('bossIntroReady', 'net/party', o => function (b) {
  if (!COOP) return o(b);
  if (!NET.host || NET.bossHold) return false; /* he has made his entrance; he is only waiting for everyone to have seen it */
  const team = [{ x: P.x, dead: P.dead, free: mode === 'play' }]
    .concat(partyRest().map(h => ({ x: h.st && h.st.ep === NET.epoch ? h.p.x : 0, dead: h.p.dead, free: !!h.st && !h.st.sc && !h.st.bz })))
    .filter(p => !p.dead);
  const inside = p => p.x > 9 * T;
  if (!team.some(inside)) {
    gateT = 0;
    tellNoWait();
    return false;
  }
  gateT = gateT || time;
  const n = team.filter(p => inside(p) && p.free).length,
    left = PARTY.gate - (time - gateT);
  if (n < team.length && left > 0) {
    tellWait(99, n, team.length, left, 2);
    return false;
  }
  gateT = 0;
  tellNoWait();
  bcast({ t: 'bint', ep: NET.epoch });
  return true;
});
function wakeTick() {
  if (!NET.bossHold) return;
  const w = time - NET.bossHoldT;
  if (!NET.host) {
    if (w > PARTY.wake + 15) bossGoIn(); /* the host's word never came */
    return;
  }
  const rest = partyRest(),
    busy = rest.filter(h => !h.st || h.st.sc).length;
  if ((!busy && w > 0.2) || w > PARTY.wake) {
    tellNoWait();
    bcast({ t: 'bgo', ep: NET.epoch });
    bossGoIn();
  } else if (w > 0.6) tellWait(99, rest.length + 1 - busy, rest.length + 1, 0, 3);
}

/* ---------- messages, every frame, tidying up ---------- */
around('onMsg', 'net/party', o => function (s, m) {
  if (m && m.t === 'ask') {
    if (NET.host) askIn(s, m);
    return;
  }
  if (m && m.t === 'asks') {
    if (!NET.host && m.ep === NET.epoch) Object.assign(ASK, { id: m.id, by: m.by, who: new Set(m.who), t0: time - m.el });
    return;
  }
  if (m && m.t === 'seen') {
    if (!NET.host) for (const k in m.a) PARTY.knows[k] = new Set(m.a[k]);
    return;
  }
  return o(s, m);
});
after('netTick', 'net/party', function () {
  if (!NET.running) return;
  if (mode === 'card') tellNoWait(); /* the level is over: nothing in it is waiting for anyone */
  if (SC.on && P) P.inv = Math.max(P.inv || 0, 0.5); /* the world goes on behind a scene: nothing touches you there */
  askTick();
  wakeTick();
  askDraw();
});
before('loadLevel', 'net/party', function () {
  PARTY.done = [];
  Object.assign(ASK, { id: '', who: new Set() });
  askEl.hidden = true;
  NET.bossHold = null;
  gateT = 0;
});
after('netReset', 'net/party', function () {
  PARTY.done = [];
  PARTY.knows = {};
  ASK.id = '';
  askEl.hidden = true;
});
