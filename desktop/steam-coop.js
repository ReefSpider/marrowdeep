'use strict';
/* ===== co-op over Steam =====
   The game has one way for players to talk (src/net/net.js) and several lines it can talk over: PeerJS on the web, two tabs
   of one browser for testing, and this one whenever Steam is running. A descent is a Steam lobby. What the players say goes
   from one machine to the other over Steam's own network, which finds a way between them; no server of ours is involved.
     the page asks       host() · join(code) · send(who, text) · invite() · leave()
     the page is told    open who · msg who text · drop who · asked code (a friend chose "Join game", or an invitation)
   The invite code is the lobby's number written in seven letters. Player numbers cross to the page as text.
   desktop/test/steam-coop.js runs two copies of the game against a stand-in for Steam. */
const HI = 0,
  OK = 1,
  BYE = 2,
  MSG = 3,
  RELIABLE = 2,
  PUBLIC = 2,
  CB = { chat: 5, request: 6, fail: 7, asked: 8 };

/* the top half of a lobby's number is always the same; the bottom half is 32 bits: seven letters of thirty-one */
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  TOP = 0x01860000n;
function toCode(id) {
  let n = id >> 32n === TOP ? id & 0xffffffffn : id,
    s = '';
  for (let i = id >> 32n === TOP ? 7 : 14; i > 0; i--) {
    s = LETTERS[Number(n % 31n)] + s;
    n /= 31n;
  }
  return s;
}
function fromCode(code) {
  let n = 0n;
  for (const c of code) {
    const i = LETTERS.indexOf(c);
    if (i < 0) return null;
    n = n * 31n + BigInt(i);
  }
  return code.length === 7 ? (n > 0xffffffffn ? null : (TOP << 32n) | n) : code.length === 14 ? n : null;
}

function steamCoop(steam, tell, log) {
  const { matchmaking: M, networking: N, callback: C, localplayer: ME } = steam;
  let lobby = null,
    host = null /* who the host is, for a guest */,
    knocking = null,
    pump = null;
  const guests = new Set(),
    key = id => String(id),
    say = (id, kind, text) => N.sendP2PPacket(BigInt(id), RELIABLE, Buffer.concat([Buffer.from([kind]), Buffer.from(text || '', 'utf8')])),
    inLobby = id => !!lobby && lobby.getMembers().some(m => m.steamId64 === BigInt(id)),
    /* the line under the player's name. "Join game" comes from the lobby by itself; never set 'connect' here, because then
       Steam would answer with a message that steamworks.js does not pass on */
    presence = on => {
      try {
        ME.setRichPresence('status', on ? 'In a descent with friends' : null);
      } catch (e) {}
    };
  function gone(id) {
    id = key(id);
    if (host === id) {
      host = null;
      tell('drop', 'host');
    } else if (guests.delete(id)) tell('drop', id);
  }
  function read() {
    for (let i = 0, n; i < 400 && (n = N.isP2PPacketAvailable()) > 0; i++) {
      const p = N.readP2PPacket(n),
        id = key(p.steamId.steamId64),
        d = Buffer.from(p.data).subarray(0, p.size || undefined),
        kind = d[0];
      if (!lobby) continue;
      if (kind === MSG) {
        if (id === host) tell('msg', 'host', d.toString('utf8', 1));
        else if (guests.has(id)) tell('msg', id, d.toString('utf8', 1));
      } else if (kind === HI) {
        /* only somebody who is in the lobby gets in */
        if (host || knocking || !inLobby(id)) continue;
        say(id, OK);
        if (!guests.has(id)) {
          guests.add(id);
          tell('open', id);
        }
      } else if (kind === OK) {
        if (knocking && knocking.id === id) {
          host = id;
          knocking.done();
        }
      } else if (kind === BYE) gone(id);
    }
  }
  function leave() {
    if (knocking) knocking.done('left');
    if (!lobby) return;
    for (const id of host ? [host] : guests)
      try {
        say(id, BYE);
      } catch (e) {}
    presence(false);
    try {
      lobby.leave();
    } catch (e) {
      log('leaving the lobby', e);
    }
    lobby = host = null;
    guests.clear();
  }
  const start = () => (pump = pump || setInterval(read, 8));
  C.register(CB.request, v => inLobby(v.remote) && N.acceptP2PSession(BigInt(v.remote)));
  C.register(CB.fail, v => gone(v.remote));
  C.register(CB.chat, v => {
    if (lobby && BigInt(v.lobby) === lobby.id && v.member_state_change !== 0 && v.member_state_change !== 'Entered') gone(v.user_changed);
  });
  C.register(CB.asked, v => tell('asked', toCode(BigInt(v.lobby_steam_id))));

  return {
    name: ME.getName(),
    /* started from a friend's list with nobody in the game yet: Steam puts the lobby on the command line */
    boot(argv) {
      const i = argv.indexOf('+connect_lobby');
      return i >= 0 && /^\d+$/.test(argv[i + 1] || '') ? toCode(BigInt(argv[i + 1])) : null;
    },
    async host(version) {
      leave();
      lobby = await M.createLobby(PUBLIC, 4);
      lobby.setData('v', String(version));
      presence(true);
      start();
      return toCode(lobby.id);
    },
    async join(code) {
      leave();
      const id = fromCode(code);
      if (id == null) throw new Error('peer-unavailable');
      let l;
      try {
        l = await M.joinLobby(id);
      } catch (e) {
        log('no such lobby', code, e);
        throw new Error('peer-unavailable');
      }
      lobby = l;
      const who = lobby.getOwner().steamId64;
      if (who === ME.getSteamId().steamId64) {
        leave();
        throw new Error('peer-unavailable');
      }
      start();
      await new Promise((ok, no) => {
        const t = setTimeout(() => knocking && knocking.done('timeout'), 15000),
          again = setInterval(() => say(who, HI), 1500);
        knocking = {
          id: key(who),
          done(err) {
            clearTimeout(t);
            clearInterval(again);
            knocking = null;
            err ? no(new Error(err)) : ok();
          },
        };
        say(who, HI);
      }).catch(e => {
        if (e.message !== 'left') leave();
        throw e;
      });
      presence(true);
    },
    send(who, text) {
      const id = who === 'host' ? host : guests.has(who) ? who : null;
      if (!id) return;
      if (!say(id, MSG, text)) log('a message to', id, 'was not taken:', text.length, 'letters');
    },
    invite: () => lobby && lobby.openInviteDialog(),
    leave,
  };
}
module.exports = { steamCoop, toCode, fromCode };
