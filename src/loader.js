'use strict';
/* ===== loader: puts the modules on the page in order and shows how far along they are ===== */
(function () {
  const bar = document.getElementById('loadBar'),
    box = document.getElementById('loading');
  const files = ['lib/three.min.js', ...MODULES.map(m => 'src/' + m + '.js')];
  let done = 0,
    failed = false;
  const step = () => {
    done++;
    if (bar) bar.style.transform = `scaleX(${done / files.length})`;
    if (done === files.length && box && !failed) box.classList.add('off');
  };
  const fail = f => {
    if (failed) return;
    failed = true;
    if (box) box.querySelector('p').textContent = `Couldn't load ${f}. Check your connection and reload the page.`;
  };
  for (const f of files) {
    const s = document.createElement('script');
    s.src = f + '?v=' + GAME.version;
    s.async = false; /* fetched together, run in order */
    s.onload = step;
    s.onerror = () => fail(f);
    document.body.appendChild(s);
  }
})();
