/* Paints the store's pictures from the title screen itself: the same ink stage, a camera set for each shape, the game's own
   lettering over it.
     node steam/art.js [name …]            → steam/out/art/<name>.png
   The ink is printed on a grid 480 across, so each picture is shot at a whole number of screen pixels to one of ink and cut
   to size: nothing is ever stretched. Sizes are Valve's (partner.steamgames.com/doc/store/assets, checked December 2026). */
const fs = require('fs'),
  path = require('path'),
  { open } = require('../../tools/balance/open.js');
const OUT = path.join(__dirname, 'out/art');
/* k screen pixels to one of ink · size [w, h] · at: where on the 16:9 picture the cut starts (0–1 of what is left over)
   cam [x y z, looking at x y z, lens, roll] · rider / eye moved from where the title has them · logo [size in % of the width, x, y (0–1), align] */
const ART = {
  header: { k: 2, size: [920, 430], at: [0.5, 0.5], cam: [-20, 40, 196, 6, 72, -220, 34, 0], rider: { x: 52 }, eye: { x: 880, y: 415, h: 300 }, logo: [15.2, 0.045, 0.36] },
  small: { k: 1, size: [462, 174], at: [0.5, 0.5], cam: [-20, 40, 196, 6, 72, -220, 34, 0], rider: { x: 400 }, eye: { x: 860, y: 395, h: 300 }, logo: [20.6, 0.03, 0.33] },
  main: { k: 3, size: [1232, 706], at: [0.5, 0.5], cam: [-24, 38, 200, 6, 74, -220, 36, 0], rider: { x: 56 }, eye: { x: 560, y: 640, h: 360 }, logo: [15, 0.05, 0.12] },
  vertical: { k: 4, size: [748, 896], at: [0.5, 0.5], cam: [22, 34, 200, 26, 70, -220, 36, 0], rider: { x: 21, h: 74 }, eye: { x: 90, y: 330, h: 330 }, logo: [19.4, 0.5, 0.05, 'c'] },
  'library-capsule': { k: 4, size: [600, 900], at: [0.5, 0.5], cam: [22, 34, 200, 26, 70, -220, 36, 0], rider: { x: 21, h: 66 }, eye: { x: 90, y: 350, h: 270 }, logo: [19.4, 0.5, 0.05, 'c'] },
  'library-header': { same: 'header' },
  'library-hero': { k: 8, size: [3840, 1240], at: [0.5, 0.5], cam: [-34, 36, 214, 6, 70, -220, 37, 0], rider: { x: 52 }, eye: { x: 900, y: 380, h: 280 } },
  'library-logo': { only: 'logo', size: [1280, 360], logo: [21, 0.5, 0.1, 'c'] },
  'page-background': { k: 3, size: [1438, 810], at: [0.5, 0.5], cam: [-34, 33, 214, 6, 66, -220, 37, 0], rider: { x: 90 }, eye: { x: 830, y: 560, h: 330 }, dim: 0.62 },
  'app-icon': { icon: 184 },
  'shortcut-icon': { icon: 512 },
};
const CSS = `
  html, body { overflow: hidden; margin: 0; background: #050304; }
  #title, #labels, #hud, #loading, .keyhint, .ver { display: none !important; }
  #stage { box-shadow: none !important; border: 0 !important; outline: 0 !important; }
  #stage::after, #stage::before { display: none !important; }
  .stlogo { position: fixed; z-index: 99; font-family: 'Pirata One'; line-height: 0.85; color: #ece6d7; white-space: nowrap; paint-order: stroke fill; }
`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const want = process.argv.slice(2);
  for (const [name, A0] of Object.entries(ART)) {
    if (want.length && !want.includes(name)) continue;
    const file = path.join(OUT, name + '.png'),
      A = A0.same ? ART[A0.same] : A0;
    if (A.icon) {
      const { browser, page } = await open('', { vp: { width: 640, height: 360 } });
      const src = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../../art/icon-512.png')).toString('base64');
      const u = await page.evaluate(async ([src, n]) => {
        const i = new Image();
        i.src = src;
        await i.decode();
        const c = document.createElement('canvas');
        c.width = c.height = n;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(i, 0, 0, n, n);
        return c.toDataURL(n === 184 ? 'image/jpeg' : 'image/png', 0.95);
      }, [src, A.icon]);
      fs.writeFileSync(A.icon === 184 ? file.replace('.png', '.jpg') : file, Buffer.from(u.split(',')[1], 'base64'));
      await browser.close();
      console.log(name, A.icon + '×' + A.icon);
      continue;
    }
    const [w, h] = A.size,
      vp = A.only ? { width: w, height: h } : { width: 480 * A.k, height: 270 * A.k },
      { browser, page, errs } = await open('', { vp });
    if (!A.only) await page.waitForFunction(() => TitleStage.on && !!Cine.S.set, null, { timeout: 40000 });
    await page.addStyleTag({ content: CSS });
    await page.evaluate(async A => {
      await document.fonts.load("40px 'Pirata One'");
      window.requestAnimationFrame = () => 1;
      if (A.only) {
        document.querySelector('#stage').style.display = 'none';
        document.documentElement.style.background = document.body.style.background = 'transparent';
        return;
      }
      const S = Cine.S;
      S.shot.cam = () => A.cam;
      for (const a of S.cast) {
        const o = a.o || a,
          set = o.c === 'rider-back' ? A.rider : o.c === 'eye-veins' ? A.eye : null;
        if (!set) continue;
        const { h, ...rest } = set,
          act = o.act;
        o.act = a.act = (q, t, k) => {
          if (act) act(q, t, k);
          Object.assign(q, rest);
          q.sx = q.sy = h ? h / o.h : 1;
        };
      }
      S.fade = 1;
      S.t = S.clock = 9.3;
      Cine.draw();
      Cine.draw();
    }, A);
    const x0 = Math.round((vp.width - w) * (A.at ? A.at[0] : 0)),
      y0 = Math.round((vp.height - h) * (A.at ? A.at[1] : 0));
    if (A.dim) await page.addStyleTag({ content: `body::after { content: ''; position: fixed; inset: 0; z-index: 98; background: rgba(5, 3, 4, ${A.dim}); }` });
    if (A.logo)
      await page.evaluate(([[size, x, y, al], x0, y0, w, h]) => {
        const f = (size / 100) * w * 1.0,
          d = document.createElement('div');
        d.className = 'stlogo';
        d.textContent = 'Marrowdeep';
        Object.assign(d.style, { fontSize: f + 'px', top: y0 + y * h + 'px', webkitTextStroke: f * 0.054 + 'px #0d090a', filter: `drop-shadow(${f * 0.04}px ${f * 0.04}px 0 #a01216)` });
        if (al === 'c') Object.assign(d.style, { left: x0 + x * w + 'px', transform: 'translateX(-50%)' });
        else d.style.left = x0 + x * w + 'px';
        document.body.append(d);
      }, [A.logo, x0, y0, w, h]);
    await page.waitForTimeout(120);
    await page.screenshot({ path: file, clip: { x: x0, y: y0, width: w, height: h }, omitBackground: !!A.only });
    console.log(name, w + '×' + h, errs.filter(e => !/GL Driver|ERR_FAILED|willRead|readback|preload/.test(e)).slice(0, 1).join('').slice(0, 200));
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
