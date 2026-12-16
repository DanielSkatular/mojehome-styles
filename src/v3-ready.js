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
  // vrstva stránky (moje-uvod, moje-kategoria, ...) sa pridáva skriptom, takže
  // nezdržuje DOMContentLoaded – bez čakania by sme stránku odkryli skôr, než ju
  // dostavia, a návštevník by videli preblik Shoptetovej podoby.
  function mameVsetko() { return (window.M3HOTOVE || 0) >= (window.M3POTREBA || 0); }
  function skus(pokus) {
    // ostatné moduly bežia na DOMContentLoaded cez setTimeout(0); pustíme sa až po nich
    setTimeout(function () {
      if (!mameVsetko() && (pokus || 0) < 60) { setTimeout(function () { skus((pokus || 0) + 1); }, 25); return; }
      setTimeout(odkry, 0);
      if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(odkry); });
    }, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { skus(0); }); else skus(0);
  // poistky: keby sa vrstva stránky nenačítala vôbec, stránku aj tak odkryjeme
  window.addEventListener('load', odkry);
  setTimeout(odkry, 1500);
})();
