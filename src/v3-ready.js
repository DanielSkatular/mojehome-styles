/* odkrytie stránky, keď majú ostatné moduly v3 hotovo */
(function () {
  'use strict';
  var hotovo = false;
  function odkry() {
    if (hotovo) return;
    hotovo = true;
    document.documentElement.classList.add('m3-ready');
    try { window.M3readyAt = Math.round(performance.now()); } catch (e) {}
  }
  function skus() {
    // ostatné moduly bežia na DOMContentLoaded cez setTimeout(0); pustíme sa až po nich
    setTimeout(function () {
      setTimeout(odkry, 0);
      if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(odkry); });
    }, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', skus); else skus();
  window.addEventListener('load', odkry);
  setTimeout(odkry, 1200);
})();
