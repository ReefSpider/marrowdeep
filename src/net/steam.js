'use strict';
/* ===== playing together over Steam =====
   Only in the desktop game while Steam is running (window.desk.coop, desktop/steam-coop.js); on the web page none of this
   does anything. It is one more line for net.js to talk over, with the same shape as PeerTr, plus what Steam adds: an
   Invite friends button, and "Join game" from the friends list, which can come at any moment. */
class SteamTr {
  constructor(h) {
    this.h = h;
    SteamTr.now = this;
  }
  async host() {
    const r = await desk.coop.host(NET_V);
    if (r.err) throw { type: 'steam' };
    this.code = r.ok;
  }
  async join(code) {
    this.h.stage && this.h.stage('Asking Steam for them…');
    const r = await desk.coop.join(code);
    if (r.err) throw { type: r.err === 'peer-unavailable' ? r.err : 'steam', timeout: r.err === 'timeout' };
  }
  send(id, m) {
    desk.coop.send(id, JSON.stringify(m));
  }
  close() {
    if (SteamTr.now === this) SteamTr.now = null;
    desk.coop.leave();
  }
}
SteamTr.now = null;
const onSteam = () => !!(window.desk && desk.coop);
/* six letters on the web, seven (now and then fourteen) over Steam */
const codeOk = c => (onSteam() ? c.length === 7 || c.length === 14 : c.length === 6);
/* the second button beside a code: a link makes no sense in the desktop game */
const inviteBtn = id => (window.desk ? (onSteam() ? `<button class="btn ghost" id="${id}">Invite friends</button>` : '') : `<button class="btn ghost" id="${id}">Copy link</button>`);
const inviteDo = btn => (onSteam() ? desk.coop.invite() : copyTo(btn, joinLink(NET.code)));

if (onSteam()) {
  desk.coop.on((what, who, text) => {
    if (what === 'asked') return steamAsked(who);
    const t = SteamTr.now;
    if (!t) return;
    if (what === 'open') t.h.open(who);
    else if (what === 'drop') t.h.drop(who);
    else if (what === 'msg') {
      let m = null;
      try {
        m = JSON.parse(text);
      } catch (e) {
        console.warn('co-op message lost', e);
      }
      if (m) t.h.msg(who, m);
    }
  });
  /* what people call you there is what the others see, until you change it */
  if (!store.get('marrowdeep.coopname') && desk.coop.name) store.set('marrowdeep.coopname', desk.coop.name.replace(/[<>&"]/g, '').trim().slice(0, 16));
  /* started from a friend's list */
  if (desk.coop.boot) {
    const wait = setInterval(() => {
      if (mode !== 'title') return;
      clearInterval(wait);
      steamJoin(desk.coop.boot);
    }, 300);
  }
}
function steamJoin(code) {
  coopFromTitle(code);
  setTimeout(() => netJoin(code), 250);
}
/* a friend asked you in, or you pressed "Join game" on them */
function steamAsked(code) {
  if (NET.conn && NET.code === code) return;
  if (mode === 'title') return steamJoin(code);
  const back = mode;
  closeMenus();
  mode = 'card';
  hud.hidden = true;
  showCard({
    title: 'A friend is waiting',
    jp: '招待',
    story: false,
    body: NET.conn ? 'You are already in a descent with others. Leave it and go to your friend?' : 'Leave this descent and go to your friend? Your hero and everything you carry come with you.',
    buttons: [
      {
        label: 'Go to them',
        fn: () => {
          hideCard();
          if (NET.conn) netLeave();
          if (P && !P.lent) saveGame();
          toTitle();
          setTimeout(() => steamJoin(code), 300);
        },
      },
      {
        label: 'Stay here',
        ghost: 1,
        fn: () => {
          hideCard();
          mode = back === 'card' ? 'play' : back;
          if (mode !== 'play') mode = 'play';
          hud.hidden = false;
        },
      },
    ],
  });
}
