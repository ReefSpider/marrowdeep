/* Writes what Steam needs to know about the deeds, from the game's own list (src/story/deeds.js):
     node steam/achievements.js            → steam/out/achievements/
   Steamworks → your app → Stats & Achievements → Achievements → Bulk Import/Export: upload everything in that folder at once,
   look at Pending Changes, and press "Save imported data". */
const fs = require('fs'),
  path = require('path'),
  { open } = require('../../tools/balance/open.js');
const OUT = path.join(__dirname, 'out/achievements');
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const { browser, page } = await open('', { vp: { width: 640, height: 360 } });
  const list = await page.evaluate(() => DEEDS.map(d => ({ id: d.id.toUpperCase(), n: d.n, d: d.d, hid: !!d.hid, on: DeedPic.paint(d, 256).toDataURL('image/png'), off: DeedPic.paint(d, 256, true).toDataURL('image/png') })));
  await browser.close();
  const q = s => `"${String(s).replace(/"/g, '""')}"`,
    png = u => Buffer.from(u.split(',')[1], 'base64');
  fs.writeFileSync(path.join(OUT, 'achievements-definitions.csv'), ['api_name,setid,permission,spoiler,archived,progress_stat_name,progress_stat_min,progress_stat_max', ...list.map(a => [a.id, '', 'Client', a.hid, false, '', '', ''].join(','))].join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, 'achievements-localization.csv'), ['api_name,field,english', ...list.flatMap(a => [`${a.id},name,${q(a.n)}`, `${a.id},description,${q(a.d)}`])].join('\n') + '\n');
  for (const a of list) {
    fs.writeFileSync(path.join(OUT, a.id + '_ACHIEVED.png'), png(a.on));
    fs.writeFileSync(path.join(OUT, a.id + '_UNACHIEVED.png'), png(a.off));
  }
  console.log(list.length, 'achievements in', OUT);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
