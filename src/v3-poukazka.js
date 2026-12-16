/* =====================================================================
   Darčeková poukážka – detail (4 produkty: 20/30/50/100)
   Od 16. 12. 2026 klasický detail produktu ako pri ostatnom tovare,
   len bez strážneho psa, bez štítkov dopravy zadarmo, s doručením
   „ihneď e-mailom“ a s riadkom „Doprava zadarmo“ bez podmienky 50 €.
   ===================================================================== */
(function () {
  'use strict';
  var ETA = 'Doručíme ihneď e-mailom';

  function jePoukazka() {
    return /\/darcekova-poukazka-\d+\/?$/.test(location.pathname) &&
      document.body && document.body.classList.contains('type-detail');
  }

  function uprav() {
    [].forEach.call(document.querySelectorAll('.m3-free-ship-line > span'), function (e) {
      if (e.textContent !== 'Doprava zadarmo') e.textContent = 'Doprava zadarmo';
    });
    [].forEach.call(document.querySelectorAll('.m3-eta'), function (e) {
      if (e.textContent !== ETA) e.textContent = ETA;
    });
    [].forEach.call(document.querySelectorAll('.delivery-time-label'), function (e) {
      if (e.textContent !== 'Doručíme:') e.textContent = 'Doručíme:';
    });
    [].forEach.call(document.querySelectorAll('.delivery-time'), function (e) {
      if (e.textContent !== 'ihneď e-mailom') e.textContent = 'ihneď e-mailom';
    });
  }

  function boot() {
    if (!jePoukazka()) return;
    document.body.classList.add('m3-gv-page');
    try { sessionStorage.removeItem('m3-gv-venovanie'); } catch (e) {}
    uprav();
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { mo.takeRecords(); uprav(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 8000);
    }
    [300, 1200, 3000].forEach(function (ms) { setTimeout(uprav, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  else setTimeout(boot, 60);
})();
