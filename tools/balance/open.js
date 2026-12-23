/* Opens the game in a headless Chrome straight from this folder, under http://game.local. Needs playwright: npm i -g playwright */
const chromium = (() => {
  for (const p of ['playwright', '/home/claude/.npm-global/lib/node_modules/playwright']) try { return require(p).chromium; } catch (e) {}
  throw new Error('npm i playwright');
})();
const fs = require('fs'), path = require('path');
const MIME = { js:'application/javascript', mjs:'application/javascript', html:'text/html', css:'text/css', png:'image/png', jpg:'image/jpeg', webp:'image/webp', json:'application/json', ogg:'audio/ogg', svg:'image/svg+xml', woff2:'font/woff2', webmanifest:'application/manifest+json' };
async function open(q='', opt={}) {
  const ROOT = opt.root || process.env.GAME || require('path').resolve(__dirname, '../..');
  const browser = opt.browser || await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=IntensiveWakeUpThrottling','--no-first-run','--disable-component-update','--disable-sync','--disable-background-networking'] });
  const ctx = await browser.newContext(Object.assign({ viewport: opt.vp || { width:960, height:540 }, deviceScaleFactor: opt.dpr||1 }, opt.ctx||{}));
  const errs = [], missing = [];
  /* another tab of the same browser: with ?net=local two of them can play together */
  const more = async (q2 = q) => {
    const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(String(e && e.stack || e)));
    page.on('console', m => { if (m.type()==='error'||m.type()==='warning') errs.push(m.type()+': '+m.text()); });
    await page.route('**/*', async r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      let p = path.join(ROOT, decodeURIComponent(u.pathname)); if (p.endsWith('/')) p += 'index.html';
      if (!fs.existsSync(p)) { missing.push(u.pathname); return r.fulfill({ status:404, body:'' }); }
      return r.fulfill({ body: fs.readFileSync(p), contentType: MIME[p.split('.').pop()] || 'application/octet-stream' });
    });
    await page.goto('http://game.local/index.html'+q2);
    if(opt.wait!==false) await page.waitForFunction(() => typeof mode!=='undefined' && mode==='title', null, { timeout:60000 });
    return page;
  };
  const page = await more();
  return { browser, ctx, page, errs, missing, more };
}
module.exports = { open };
