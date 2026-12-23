'use strict';
/* A stand-in for Steam, for trying co-op without Steam, an App ID or two computers. It offers the few calls that main.js
   and steam-coop.js make, with the shapes of steamworks.js 0.4.0 (client.d.ts), and keeps Steam's rules that matter here:
   a stranger's packets wait until you accept them, a lobby lives while somebody is in it, news of it comes as callbacks.
   Copies of the game find each other through a hub that the test starts (steam-coop.js). */
const net = require('net');
const HUB = process.env.FAKE_STEAM_HUB,
  NAME = process.env.FAKE_STEAM_NAME || 'Someone',
  ME = BigInt(process.env.FAKE_STEAM_ID || '76561198000000001');
const person = id => ({ steamId64: BigInt(id), steamId32: 'STEAM_1:' + id, accountId: Number(BigInt(id) & 0xffffffffn) });

exports.restartAppIfNecessary = () => false;
exports.electronEnableSteamOverlay = () => {};
exports.init = () => {
  const sock = net.connect(HUB),
    say = o => sock.write(JSON.stringify(o) + '\n'),
    lobbies = {},
    cbs = {},
    waits = {},
    friends = new Set() /* whoever I accepted or wrote to */,
    held = {},
    box = [];
  let n = 0,
    rest = '';
  const call = (kind, v) => setTimeout(() => (cbs[kind] || []).forEach(f => f(v)), 20);
  const ask = o =>
    new Promise((ok, no) => {
      waits[++n] = [ok, no];
      say({ ...o, n });
    });
  sock.on('data', d => {
    rest += d;
    const lines = rest.split('\n');
    rest = lines.pop();
    for (const l of lines) {
      const m = JSON.parse(l);
      if (m.t === 'lobby') lobbies[m.id] = m;
      else if (m.t === 'ok') waits[m.n][0](m);
      else if (m.t === 'no') waits[m.n][1](new Error('no such lobby'));
      else if (m.t === 'chat') call(5, { lobby: BigInt(m.id), user_changed: BigInt(m.who), making_change: BigInt(m.who), member_state_change: m.how });
      else if (m.t === 'asked') call(8, { lobby_steam_id: BigInt(m.id), friend_steam_id: BigInt(m.by) });
      else if (m.t === 'fail') {
        friends.delete(m.who);
        call(7, { remote: BigInt(m.who), error: 4 });
      } else if (m.t === 'packet') {
        const p = { data: Buffer.from(m.d, 'base64'), from: m.from };
        if (friends.has(m.from)) box.push(p);
        else {
          if (!held[m.from]) call(6, { remote: BigInt(m.from) });
          (held[m.from] = held[m.from] || []).push(p);
        }
      }
    }
  });
  say({ t: 'hello', id: String(ME), name: NAME });
  const lobby = id => ({
    id: BigInt(id),
    leave: () => {
      say({ t: 'leave', id });
      delete lobbies[id];
    },
    openInviteDialog: () => say({ t: 'invited', id }),
    getMembers: () => (lobbies[id] ? lobbies[id].members.map(person) : []),
    getOwner: () => person(lobbies[id].owner),
    setData: () => true,
    getData: () => null,
  });
  return {
    achievement: { isActivated: () => false, activate: id => say({ t: 'achieved', id }) || true },
    localplayer: { getSteamId: () => person(ME), getName: () => NAME, setRichPresence: (key, value) => say({ t: 'presence', key, value }) },
    callback: { register: (kind, f) => ((cbs[kind] = cbs[kind] || []).push(f), { disconnect() {} }) },
    matchmaking: {
      createLobby: async (type, max) => lobby((await ask({ t: 'create', max })).id),
      joinLobby: async id => lobby((await ask({ t: 'join', id: String(id) })).id),
    },
    networking: {
      sendP2PPacket(id, type, data) {
        id = String(id);
        if (!Buffer.isBuffer(data) || data.length > 1048576) return false;
        friends.add(id);
        if (held[id]) {
          box.push(...held[id]);
          delete held[id];
        }
        say({ t: 'packet', to: id, d: data.toString('base64') });
        return true;
      },
      isP2PPacketAvailable: () => (box.length ? box[0].data.length : 0),
      readP2PPacket(size) {
        const p = box.shift(),
          data = Buffer.alloc(size);
        p.data.copy(data);
        return { data, size: p.data.length, steamId: person(p.from) };
      },
      acceptP2PSession(id) {
        id = String(id);
        friends.add(id);
        if (held[id]) box.push(...held[id]);
        delete held[id];
      },
    },
  };
};
