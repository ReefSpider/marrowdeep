'use strict';
/* ===== builds the desktop game =====
     cd desktop && npm install
     node build.js win32            → dist/Marrowdeep-win32-x64/      (Marrowdeep.exe and everything it needs)
     node build.js linux            → dist/Marrowdeep-linux-x64/
     node build.js --run            starts it from here, without packing
     node build.js --stage          only gathers the files into app/
   Copies only what the game loads. Notes, tools and the raw story panels stay behind. */
const fs = require('fs'),
  path = require('path'),
  { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'),
  STAGE = path.join(__dirname, 'app'),
  DIST = path.join(__dirname, 'dist'),
  SHIP = ['index.html', 'src', 'styles', 'lib', 'fonts', 'audio', 'art/cut', 'art/clips', 'art/icon-180.png', 'art/icon-192.png', 'art/icon-512.png', 'manifest.webmanifest'];

const version = /version: '([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'src/manifest.js'), 'utf8'))[1];
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(path.join(STAGE, 'game'), { recursive: true });
for (const f of SHIP) fs.cpSync(path.join(ROOT, f), path.join(STAGE, 'game', f), { recursive: true, filter: s => !/\.(md|psd|log)$/i.test(s) });
for (const f of ['main.js', 'steam-coop.js', 'preload.js', 'steam.json']) fs.copyFileSync(path.join(__dirname, f), path.join(STAGE, f));
fs.copyFileSync(path.join(ROOT, 'art/icon-512.png'), path.join(STAGE, 'icon.png'));
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
pkg.version = `0.${version}.0`;
delete pkg.devDependencies;
delete pkg.scripts;
fs.writeFileSync(path.join(STAGE, 'package.json'), JSON.stringify(pkg, null, 2));
fs.mkdirSync(path.join(STAGE, 'node_modules'));
fs.cpSync(path.join(__dirname, 'node_modules/steamworks.js'), path.join(STAGE, 'node_modules/steamworks.js'), { recursive: true });
fs.writeFileSync(
  path.join(STAGE, 'LICENSES.txt'),
  ['Marrowdeep uses the following, with thanks.\n', '=== fonts ===', fs.readFileSync(path.join(ROOT, 'fonts/LICENSE.txt'), 'utf8'), '=== three.js ===', fs.readFileSync(path.join(ROOT, 'lib/three.LICENSE'), 'utf8'), '=== PeerJS ===', fs.readFileSync(path.join(ROOT, 'lib/peerjs.LICENSE'), 'utf8'), '=== steamworks.js ===', fs.readFileSync(path.join(__dirname, 'node_modules/steamworks.js/LICENSE'), 'utf8')].join('\n')
);
console.log('staged version', version);

if (process.argv.includes('--stage')) process.exit(0);
if (process.argv.includes('--run')) {
  const r = spawnSync(require('electron'), [STAGE, ...process.argv.slice(3)], { stdio: 'inherit' });
  process.exit(r.status || 0);
}
(async () => {
  const { packager } = await import('@electron/packager');
  for (const platform of process.argv.slice(2).filter(a => /^(win32|linux|darwin)$/.test(a))) {
    const other = { win32: /steamworks\.js\/dist\/(linux64|osx)/, linux: /steamworks\.js\/dist\/(win64|osx)/, darwin: /steamworks\.js\/dist\/(win64|linux64)/ }[platform];
    const [out] = await packager({
      dir: STAGE,
      out: DIST,
      name: 'Marrowdeep',
      executableName: 'Marrowdeep',
      platform,
      arch: 'x64',
      overwrite: true,
      prune: false,
      icon: path.join(__dirname, 'icon'),
      ignore: [other],
      asar: { unpack: '**/*.{node,dll,so,dylib}' },
      appCopyright: 'BT',
      win32metadata: { CompanyName: 'BT', FileDescription: 'Marrowdeep', ProductName: 'Marrowdeep', InternalName: 'Marrowdeep', OriginalFilename: 'Marrowdeep.exe' },
    });
    fs.copyFileSync(path.join(STAGE, 'LICENSES.txt'), path.join(out, 'LICENSES-Marrowdeep.txt'));
    /* the browser's own menus in fifty languages, which nobody will ever see */
    const loc = path.join(out, 'locales');
    if (fs.existsSync(loc)) for (const f of fs.readdirSync(loc)) if (!/^en-US/.test(f)) fs.rmSync(path.join(loc, f));
    let n = 0;
    (function walk(d) {
      for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(path.join(d, f.name)) : (n += fs.statSync(path.join(d, f.name)).size);
    })(out);
    console.log(out, Math.round(n / 1e6) + ' MB');
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
