'use strict';
/* v33 mobile boot: decide touch play before the engine sizes itself. ?touch=1 / ?touch=0 forces it. */
(function () {
  var q = new URLSearchParams(location.search),
    f = q.get('touch');
  try {
    if (f === '1' || f === '0') localStorage.setItem('marrowdeep.touch', f);
    else f = localStorage.getItem('marrowdeep.touch');
  } catch (e) {}
  var coarse = matchMedia('(pointer: coarse)').matches && (navigator.maxTouchPoints || 0) > 0;
  var on = f === '1' || (f !== '0' && coarse);
  window.MOBILE = on;
  if (!on) return;
  document.documentElement.classList.add('mobile');
  if (navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)
    document.documentElement.classList.add('standalone');
  var vw = innerWidth,
    vh = innerHeight,
    sw = screen.width,
    sh = screen.height;
  var asp = vw > vh ? vw / vh : Math.max(sw, sh) / Math.min(sw, sh);
  window.MDW = Math.max(480, Math.min(640, Math.round((270 * asp) / 2) * 2));
  window.MUI = 1.18;
})();
