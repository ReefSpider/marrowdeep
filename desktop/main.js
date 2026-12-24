'use strict';
/* ===== Marrowdeep in its own window =====
   The game itself is the same files the web page serves (copied into game/ by build.js). This adds what a page can't have:
     - it runs with no connection: everything is read from disk through its own address, app://marrowdeep/
     - a window that goes to full screen and remembers how you left it
     - the save as a file (see SAVE), which Steam's cloud keeps
     - Steam: achievements (the game's deeds), the overlay, playing with friends (steam-coop.js), its own App ID (steam.json)
   The page talks to it only through preload.js (window.desk). Nothing else on the computer is reachable from the page. */
const { app, BrowserWindow, protocol, net, ipcMain, dialog, shell, powerSaveBlocker, screen } = require('electron');
const path = require('path'),
  fs = require('fs'),
  { pathToFileURL } = require('url');

if (!app.isPackaged && process.env.MARROWDEEP_DATA) app.setPath('userData', process.env.MARROWDEEP_DATA); /* two copies side by side, for testing */
const GAME = path.join(__dirname, 'game'),
  HOME = 'app://marrowdeep/index.html',
  DATA = app.getPath('userData'),
  SAVE = path.join(DATA, 'save', 'marrowdeep.save.json'),
  WINDOW = path.join(DATA, 'window.json'),
  LOG = path.join(DATA, 'log.txt'),
  DEV = !app.isPackaged;

const log = (...a) => {
  const l = `${new Date().toISOString()} ${a.map(x => (x && x.stack) || String(x)).join(' ')}\n`;
  if (DEV) process.stdout.write(l);
  try {
    if (fs.existsSync(LOG) && fs.statSync(LOG).size > 512e3) fs.renameSync(LOG, LOG + '.old');
    fs.appendFileSync(LOG, l);
  } catch (e) {}
};
const readJson = (f, or) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    return or;
  }
};
/* written beside itself first, then moved over: a crash or a power cut never leaves half a save.
   On Windows a virus scanner or Steam's cloud can hold the old file for a moment: then it is tried again, for half a second */
const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function writeSafe(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const t = file + '.new';
  const h = fs.openSync(t, 'w');
  fs.writeSync(h, text);
  fs.fsyncSync(h);
  fs.closeSync(h);
  for (let i = 1; ; i++)
    try {
      return fs.renameSync(t, file);
    } catch (e) {
      if (i > 8 || !/^(EPERM|EACCES|EBUSY)$/.test(e.code)) throw e;
      nap(15 * i);
    }
}

/* ---------- Steam ---------- */
let steam = null,
  coop = null;
(function () {
  const id = Number(process.env.STEAM_APP_ID || readJson(path.join(__dirname, 'steam.json'), {}).appId || 0);
  if (!id) return log('no Steam App ID: running without Steam');
  try {
    const sw = require((DEV && process.env.MARROWDEEP_FAKE_STEAM) || 'steamworks.js');
    /* started from the desktop instead of from Steam: hand over to Steam, which starts it again properly */
    if (app.isPackaged && id !== 480 && sw.restartAppIfNecessary && sw.restartAppIfNecessary(id)) return app.exit(0);
    steam = sw.init(id);
    sw.electronEnableSteamOverlay();
    log('Steam is on, App ID', id);
    coop = require('./steam-coop.js').steamCoop(steam, (...a) => win && !win.isDestroyed() && win.webContents.send('desk:coop', ...a), log);
  } catch (e) {
    log('Steam did not start:', e);
    steam = null;
  }
})();

let win = null;
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling');
app.commandLine.appendSwitch('disable-component-update'); /* the game asks nothing of the network by itself; only co-op does */
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_, argv) => {
    if (!win) return;
    /* a friend's "Join game" while it is already running */
    const code = coop && coop.boot(argv);
    if (code) win.webContents.send('desk:coop', 'asked', code);
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  function open() {
    const last = readJson(WINDOW, { full: true }),
      area = screen.getPrimaryDisplay().workAreaSize,
      w = Math.min(last.w || 1280, area.width),
      h = Math.min(last.h || 720, area.height);
    win = new BrowserWindow({
      width: w,
      height: h,
      minWidth: 800,
      minHeight: 450,
      useContentSize: true,
      fullscreen: last.full !== false,
      show: false,
      backgroundColor: '#050304',
      title: 'Marrowdeep',
      icon: path.join(__dirname, 'icon.png'),
      autoHideMenuBar: true,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, nodeIntegration: false, backgroundThrottling: false, spellcheck: false, devTools: DEV },
    });
    win.removeMenu();
    win.once('ready-to-show', () => win.show());
    const remember = () => {
      const b = win.getContentBounds();
      try {
        writeSafe(WINDOW, JSON.stringify(win.isFullScreen() ? { ...readJson(WINDOW, {}), full: true } : { w: b.width, h: b.height, full: false }));
      } catch (e) {}
    };
    win.on('close', remember);
    win.on('enter-full-screen', remember);
    win.on('leave-full-screen', remember);
    win.webContents.on('before-input-event', (ev, k) => {
      if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) {
        win.setFullScreen(!win.isFullScreen());
        ev.preventDefault();
      }
      if (DEV && k.type === 'keyDown' && k.key === 'F12') win.webContents.openDevTools({ mode: 'detach' });
    });
    /* the page never leaves the game; a link opens in the player's own browser */
    win.webContents.on('will-navigate', (ev, url) => !url.startsWith('app://marrowdeep/') && ev.preventDefault());
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https:\/\//.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    win.webContents.session.setPermissionRequestHandler((_, what, ok) => ok(['fullscreen', 'pointerLock', 'clipboard-sanitized-write'].includes(what)));
    win.webContents.setVisualZoomLevelLimits(1, 1);
    win.webContents.on('render-process-gone', (_, d) => {
      log('the page stopped:', d.reason, d.exitCode);
      if (d.reason === 'clean-exit') return;
      const go = dialog.showMessageBoxSync(win, { type: 'error', title: 'Marrowdeep', message: 'The game stopped unexpectedly.', detail: 'Your characters are saved up to a moment ago.', buttons: ['Start again', 'Quit'], defaultId: 0, cancelId: 1 });
      if (go === 0) win.loadURL(HOME);
      else app.quit();
    });
    win.webContents.on('console-message', (_, level, text, line, src) => level >= 3 && log('page:', text, src + ':' + line));
    win.loadURL(HOME);
  }

  /* ---------- what the page may ask for ---------- */
  ipcMain.on('desk:steam', e => (e.returnValue = !!steam));
  ipcMain.on('desk:isFull', e => (e.returnValue = !!(win && win.isFullScreen())));
  ipcMain.on('desk:full', (_, on) => win && win.setFullScreen(!!on));
  ipcMain.on('desk:quit', () => app.quit());
  ipcMain.on('desk:readSave', e => {
    try {
      e.returnValue = fs.existsSync(SAVE) ? fs.readFileSync(SAVE, 'utf8') : null;
    } catch (x) {
      log('the save could not be read:', x);
      e.returnValue = null;
    }
  });
  ipcMain.on('desk:writeSave', (_, text) => {
    if (typeof text !== 'string' || text.length > 32e6) return;
    try {
      writeSafe(SAVE, text);
    } catch (x) {
      log('the save could not be written:', x);
    }
  });
  ipcMain.handle('desk:saveAs', async (_, name, text) => {
    const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), path.basename(String(name))), filters: [{ name: 'Marrowdeep save', extensions: ['json'] }] });
    if (r.canceled || !r.filePath) return false;
    fs.writeFileSync(r.filePath, String(text));
    return true;
  });
  ipcMain.on('desk:achieve', (_, id) => {
    if (!steam || !/^[A-Z0-9_]{2,40}$/.test(String(id))) return;
    try {
      if (!steam.achievement.isActivated(id)) steam.achievement.activate(id);
    } catch (x) {
      log('achievement', id, x);
    }
  });

  /* playing together over Steam */
  ipcMain.on('desk:coopInfo', e => (e.returnValue = coop ? { name: coop.name, boot: coop.boot(process.argv) } : null));
  const asked = f => async (_, ...a) => {
    try {
      return { ok: await f(...a) };
    } catch (x) {
      log('co-op:', x);
      return { err: x.message };
    }
  };
  ipcMain.handle('desk:coopHost', asked(v => coop.host(String(v).slice(0, 40))));
  ipcMain.handle('desk:coopJoin', asked(c => coop.join(String(c).slice(0, 14))));
  ipcMain.on('desk:coopSend', (_, who, text) => coop && typeof text === 'string' && text.length < 1e6 && coop.send(String(who), text));
  ipcMain.on('desk:coopInvite', () => coop && coop.invite());
  ipcMain.on('desk:coopLeave', () => coop && coop.leave());
  app.on('before-quit', () => coop && coop.leave());

  app.whenReady().then(() => {
    protocol.handle('app', async req => {
      const u = new URL(req.url),
        f = path.normalize(path.join(GAME, decodeURIComponent(u.pathname)));
      if (u.host !== 'marrowdeep' || !f.startsWith(GAME + path.sep)) return new Response('', { status: 403 });
      if (!fs.existsSync(f)) return new Response('', { status: 404 });
      return net.fetch(pathToFileURL(f).toString());
    });
    powerSaveBlocker.start('prevent-display-sleep');
    open();
  });
  app.on('window-all-closed', () => app.quit());
}
process.on('uncaughtException', e => log('main:', e));
