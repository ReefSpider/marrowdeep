'use strict';
/* Two copies of the desktop game, side by side, playing together through a stand-in for Steam (fake-steam.js).
     node build.js --stage && xvfb-run -a node test/steam-coop.js [folder for pictures]
   Needs playwright: npm i -g playwright */
const { _electron } = (() => {
  for (const p of ['playwright', '/home/claude/.npm-global/lib/node_modules/playwright']) try { return require(p); } catch (e) {}
  throw new Error('npm i -g playwright');
})();
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { hub } = require('./hub.js');
const APP = path.resolve(__dirname, '../app'),
  BIN = require('electron'),
  TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'marrow-')),
  PIC = process.argv[2];
let bad = 0;
const check = (what, ok, more = '') => {
  if (!ok) bad++;
  console.log(ok ? ' ok ' : 'BAD ', what, more);
};
async function start(name, id, args = [], fresh = true) {
  const home = path.join(TMP, name);
  fs.mkdirSync(home, { recursive: true });
  const e = await _electron.launch({
    executablePath: BIN,
    args: [APP, '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args],
    env: { ...process.env, HOME: home, XDG_CONFIG_HOME: home, MARROWDEEP_DATA: path.join(home, 'data'), MARROWDEEP_FAKE_STEAM: path.join(__dirname, 'fake-steam.js'), STEAM_APP_ID: '480', FAKE_STEAM_HUB: path.join(TMP, 'hub'), FAKE_STEAM_NAME: name, FAKE_STEAM_ID: id },
  });
  const p = await e.firstWindow(),
    errs = [];
  p.on('pageerror', x => errs.push(String(x && x.stack || x)));
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.waitForFunction(() => typeof mode !== 'undefined' && mode === 'title', null, { timeout: 90000 });
  return { e, p, errs, name, id };
}
const until = (g, f, ms = 40000, arg) => g.p.waitForFunction(f, arg, { timeout: ms, polling: 200 }).then(() => true).catch(() => false);
(async () => {
  const H = await hub(path.join(TMP, 'hub'));
  let A = await start('Ada', '76561198000000001'),
    B = await start('Bram', '76561198000000002');
  check('the game sees Steam', (await A.p.evaluate(() => [desk.steam, onSteam(), myName()].join())) === 'true,true,Ada');

  /* a lobby and its code */
  await A.p.evaluate(() => coopFromTitle());
  await A.p.waitForTimeout(600);
  await A.p.evaluate(() => netHost());
  await until(A, () => NET.conn);
  const code = await A.p.evaluate(() => NET.code);
  check('hosting gives a seven-letter code', /^[A-Z2-9]{7}$/.test(code), code);
  if (PIC) await A.p.screenshot({ path: path.join(PIC, 'steam-lobby.png') });
  await A.p.evaluate(() => document.querySelector('#cpLink').click());
  await A.p.waitForTimeout(200);
  check('Invite friends opens the overlay', H.seen.some(x => x.t === 'invited'));

  /* in by code */
  await B.p.evaluate(() => coopFromTitle());
  await B.p.waitForTimeout(600);
  await B.p.evaluate(() => netJoin('AAAAAAC'));
  await until(B, () => /No game/.test(coopStatus));
  check('a wrong code says so', (await B.p.evaluate(() => coopStatus)) === 'No game with that code.');
  await B.p.evaluate(c => netJoin(c), code);
  check('joining by code', (await until(B, () => NET.welcomed)) && (await until(A, () => NET.seats.length === 2)), await A.p.evaluate(() => NET.seats.map(s => s.name).join('+')));

  /* a descent together */
  await A.p.evaluate(() => hostStart());
  check('both are in the level', (await until(A, () => NET.running && mode !== 'coop')) && (await until(B, () => NET.running && mode !== 'coop')));
  await A.p.waitForTimeout(4000);
  for (const g of [A, B]) await g.p.evaluate(() => mode === 'card' && hideCard());
  const at = await A.p.evaluate(() => { P.x = L.spawn.x + 60; return P.x; });
  check('they see each other move', await until(B, x => Object.values(NET.heroes).some(h => Math.abs((h.p ? h.p.x : h.x) - x) < 40), 15000, at), await B.p.evaluate(() => Object.values(NET.heroes).map(h => Math.round(h.p ? h.p.x : h.x)).join()));
  if (PIC) await B.p.screenshot({ path: path.join(PIC, 'steam-together.png') });

  /* the line breaks and mends */
  H.cut.add(B.id);
  H.fail(A.id, B.id);
  check('a broken line is noticed', await until(B, () => !!RECON || !NET.conn, 30000));
  await B.p.waitForTimeout(1500);
  H.cut.delete(B.id);
  check('and mends by itself', await until(B, () => NET.running && !RECON, 60000), await B.p.evaluate(() => [mode, NET.running, NET.seats.length].join()));

  /* leaving */
  await B.p.evaluate(() => netLeave());
  check('the host hears that a friend left', await until(A, () => NET.seats.length === 1, 20000));

  /* "Join game" while playing alone */
  await B.p.evaluate(() => { toTitle(); });
  await B.p.waitForTimeout(500);
  await B.p.evaluate(() => { coopFromTitle(); });
  await B.p.waitForTimeout(700);
  await B.p.evaluate(() => { closeCoop(); loadLevel(1); mode = 'play'; });
  await B.p.waitForTimeout(800);
  const lobby = Object.keys(H.lobbies)[0];
  H.ask(B.id, A.id, lobby);
  check('Join game asks first in the middle of a run', await until(B, () => mode === 'card' && /friend is waiting/.test(document.querySelector('#card').textContent)));
  if (PIC) await B.p.screenshot({ path: path.join(PIC, 'steam-asked.png') });
  await B.p.evaluate(() => [...document.querySelectorAll('#card button')].find(b => /Go to them/.test(b.textContent)).click());
  check('and takes you there', await until(B, () => NET.welcomed, 40000), await B.p.evaluate(() => [mode, coopStatus].join()));
  console.log('errors', [...A.errs, ...B.errs].slice(0, 5).join('\n') || 'none');
  await B.e.close();
  check('closing the game leaves the lobby', await until(A, () => NET.seats.length === 1, 20000));

  /* started from the friends list */
  B = await start('Bram', '76561198000000002', ['+connect_lobby', lobby]);
  check('Join game with the game closed', await until(B, () => NET.welcomed, 60000), await B.p.evaluate(() => [mode, coopStatus].join()));
  console.log('errors', [...A.errs, ...B.errs].slice(0, 5).join('\n') || 'none');
  await A.e.close();
  await B.e.close();
  H.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(bad ? bad + ' things are wrong' : 'all is well');
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
