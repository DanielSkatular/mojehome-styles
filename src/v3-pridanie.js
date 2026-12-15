/* =====================================================================
   Pridanie do košíka ako v prototype: namiesto veľkého okna Shoptetu
   sa otvorí vysúvací košík (#cart-widget), ktorý už máme nastýlovaný.
   Veľké okno sa zavrie hneď po otvorení; ak by sa vysúvací košík
   nepodarilo otvoriť, okno sa nezatvára, aby zákazník nezostal
   bez spätnej väzby.
   ===================================================================== */
(function () {
  'use strict';
  function widget() { return document.getElementById('cart-widget'); }
  function jeOtvoreny() { var w = widget(); return !!w && w.getAttribute('aria-hidden') === 'false'; }

  function otvor() {
    var a = document.querySelector('a.cart-count');
    if (!a || !widget()) return false;
    try { a.click(); } catch (e) { return false; }
    return true;
  }

  // okno „Pridané do košíka“ spoznáme podľa .advanced-order; iné okná
  // (prihlásenie, výber variantu, tabuľka veľkostí) necháme tak
  function jePridanie(cb) {
    return !!cb && !!cb.querySelector('.advanced-order');
  }

  function nahrad() {
    var cb = document.getElementById('colorbox');
    if (!jePridanie(cb)) return;
    if (!widget()) return;                       // bez vysúvacieho košíka nechaj okno
    if (document.body.classList.contains('ordering-process')) return;
    if (!otvor()) return;                        // nepodarilo sa otvoriť – okno nechaj
    setTimeout(function () {
      if (!jeOtvoreny()) return;                 // košík sa neotvoril – okno nechaj
      try {
        if (window.jQuery && window.jQuery.colorbox) window.jQuery.colorbox.close();
        else { var x = document.getElementById('cboxClose'); if (x) x.click(); }
      } catch (e) {}
    }, 60);
  }

  function boot() {
    if (!window.MutationObserver) return;
    new MutationObserver(function (zmeny) {
      for (var i = 0; i < zmeny.length; i++) {
        var pridane = zmeny[i].addedNodes;
        for (var j = 0; j < pridane.length; j++) {
          var n = pridane[j];
          if (n.nodeType !== 1) continue;
          if (n.id === 'colorbox' || (n.querySelector && n.querySelector('.advanced-order'))) {
            setTimeout(nahrad, 90);
            return;
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
    // okno sa niekedy len znovu naplní bez vloženia nového uzla
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.add-to-cart-button, .btn-cart, .m3-add')) {
        [400, 900, 1600].forEach(function (ms) { setTimeout(nahrad, ms); });
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
