'use strict';
/* the other half of fake-steam.js: keeps the lobbies and carries packets between the copies */
const net = require('net');
exports.hub = path =>
  new Promise(ready => {
    const people = {},
      lobbies = {},
      seen = [];
    let next = 109775240958814371n;
    const say = (id, o) => people[id] && people[id].write(JSON.stringify(o) + '\n');
    const tellAll = l => l.members.forEach(m => say(m, { t: 'lobby', ...l }));
    function out(l, who, how) {
      if (!l || !l.members.includes(who)) return;
      l.members = l.members.filter(m => m !== who);
      if (l.owner === who) l.owner = l.members[0];
      tellAll(l);
      l.members.forEach(m => say(m, { t: 'chat', id: l.id, who, how }));
      if (!l.members.length) delete lobbies[l.id];
    }
    const srv = net.createServer(s => {
      let me = null,
        rest = '';
      s.on('error', () => {});
      s.on('close', () => {
        delete people[me];
        for (const l of Object.values(lobbies)) out(l, me, 'Disconnected');
      });
      s.on('data', d => {
        rest += d;
        const lines = rest.split('\n');
        rest = lines.pop();
        for (const line of lines) {
          const m = JSON.parse(line);
          if (m.t === 'hello') people[(me = m.id)] = s;
          else if (m.t === 'packet') setTimeout(() => (people[m.to] && !cut.has(me) && !cut.has(m.to) ? say(m.to, { t: 'packet', from: me, d: m.d }) : say(me, { t: 'fail', who: m.to })), 15);
          else if (m.t === 'create') {
            const l = (lobbies[String(next)] = { id: String(next), owner: me, members: [me], max: m.max });
            next += 1n;
            tellAll(l);
            say(me, { t: 'ok', n: m.n, id: l.id });
          } else if (m.t === 'join') {
            const l = lobbies[m.id];
            if (!l || l.members.length >= l.max) say(me, { t: 'no', n: m.n });
            else {
              if (!l.members.includes(me)) l.members.push(me);
              tellAll(l);
              l.members.forEach(x => x !== me && say(x, { t: 'chat', id: l.id, who: me, how: 'Entered' }));
              say(me, { t: 'ok', n: m.n, id: l.id });
            }
          } else if (m.t === 'leave') out(lobbies[m.id], me, 'Left');
          else seen.push({ me, ...m });
        }
      });
    });
    const cut = new Set();
    srv.listen(path, () =>
      ready({
        lobbies,
        seen,
        cut,
        ask: (who, by, id) => say(who, { t: 'asked', id, by }),
        /* the line to somebody breaks, as when a router restarts */
        fail: (a, b) => (say(a, { t: 'fail', who: b }), say(b, { t: 'fail', who: a })),
        close: () => srv.close(),
      })
    );
  });
