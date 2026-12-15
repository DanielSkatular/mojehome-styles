/* =====================================================================
   Pridanie do košíka ako v prototype: žiadne veľké okno Shoptetu a ani
   otváranie vysúvacieho košíka – len malé okienko pod ikonou košíka
   s fotkou, názvom a odkazom do košíka.
   ===================================================================== */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function txt(e) { return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var FAJKA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  var posledny = null;   // údaje o naposledy pridanom produkte
  var skryt = null;
  var ticho = null;

  /* z prvku, na ktorý sa kliklo, vytiahni názov a fotku */
  function udaje(ciel) {
    var vlastne = ciel.getAttribute && ciel.getAttribute('data-m3-name');
    if (vlastne) {
      var io = $('.m3-gv-card img') || $('.p-image img');
      return { name: vlastne, img: io ? io.getAttribute('src') : '' };
    }
    var karta = ciel.closest('.m3-ad-card, .product, .p, .m3-pd-rel article');
    if (karta) {
      var a = $('.m3-ad-name, a.name', karta), im = $('img', karta);
      var nm = txt(a), vr = txt($('.m3-ad-variant, .product-appendix', karta));
      if (nm) return { name: nm + (vr && nm.indexOf(vr) < 0 ? ' ' + vr : ''), img: im ? (im.getAttribute('src') || im.getAttribute('data-src')) : '' };
    }
    if (document.body.classList.contains('type-detail')) {
      var h = $('h1'), app = h && $('.product-appendix', h);
      var nazov = txt(h);
      var img = $('.p-image img, .p-main-image img, .p-detail .image img');
      if (app && txt(app) && nazov.indexOf(txt(app)) < 0) nazov += ' ' + txt(app);
      if (nazov) return { name: nazov, img: img ? img.getAttribute('src') : '' };
    }
    return null;
  }

  function pocet() {
    var el = $('a.cart-count .count, a.cart-count i, a.cart-count');
    var m = txt(el).match(/(\d+)\s*$/);
    return m ? m[1] : '';
  }

  function okno() {
    var o = document.getElementById('m3-addpop');
    if (o) return o;
    o = document.createElement('div');
    o.id = 'm3-addpop';
    o.className = 'm3-addpop';
    o.setAttribute('role', 'status');
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target.closest('a')) zavri(); });
    return o;
  }

  function umiestni(o) {
    var ik = $('a.cart-count');
    if (!ik) return;
    var r = ik.getBoundingClientRect();
    o.style.top = Math.round(r.bottom + 12) + 'px';
    var right = Math.max(12, Math.round(window.innerWidth - r.right - 6));
    if (window.innerWidth < 560) { o.style.right = '12px'; o.style.left = '12px'; }
    else { o.style.right = right + 'px'; o.style.left = 'auto'; }
  }

  function zavri() {
    var o = document.getElementById('m3-addpop');
    if (o) o.classList.remove('is-on');
    clearTimeout(skryt);
  }

  function ukaz() {
    var p = posledny;
    if (!p) return;
    var o = okno();
    o.innerHTML = (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') +
      '<div><small>' + FAJKA + ' Pridané do košíka</small><b>' + esc(p.name) + '</b>' +
      '<a href="/kosik/">Zobraziť košík' + (pocet() ? ' (' + esc(pocet()) + ')' : '') + ' →</a></div>';
    umiestni(o);
    o.classList.add('is-on');
    clearTimeout(skryt);
    skryt = setTimeout(zavri, 6000);
  }

  /* okno „Pridané do košíka“ spoznáme podľa .advanced-order; iné okná
     (prihlásenie, výber variantu, tabuľka veľkostí) necháme tak */
  function nahrad() {
    var cb = document.getElementById('colorbox');
    if (!cb || !cb.querySelector('.advanced-order')) return;
    if (document.body.classList.contains('ordering-process')) return;
    try {
      if (window.jQuery && window.jQuery.colorbox) window.jQuery.colorbox.close();
      else { var x = document.getElementById('cboxClose'); if (x) x.click(); }
    } catch (e) {}
    [120, 600, 1400].forEach(function (ms) { setTimeout(ukaz, ms); });
  }

  function boot() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.add-to-cart-button, .btn-cart, .m3-add');
      if (!b) {
        if (!e.target.closest || !e.target.closest('#m3-addpop')) zavri();
        return;
      }
      var u = udaje(b);
      if (u) posledny = u;
      document.body.classList.add('m3-adding');
      clearTimeout(ticho);
      ticho = setTimeout(function () { document.body.classList.remove('m3-adding'); }, 3000);
      [400, 900, 1800].forEach(function (ms) { setTimeout(nahrad, ms); });
    }, true);

    if (window.MutationObserver) {
      new MutationObserver(function (zmeny) {
        for (var i = 0; i < zmeny.length; i++) {
          var pr = zmeny[i].addedNodes;
          for (var j = 0; j < pr.length; j++) {
            var n = pr[j];
            if (n.nodeType !== 1) continue;
            if (n.id === 'colorbox' || (n.querySelector && n.querySelector('.advanced-order'))) { setTimeout(nahrad, 90); return; }
          }
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
    addEventListener('scroll', function () { if (document.getElementById('m3-addpop')) umiestni(document.getElementById('m3-addpop')); }, { passive: true });
    addEventListener('resize', function () { var o = document.getElementById('m3-addpop'); if (o) umiestni(o); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
