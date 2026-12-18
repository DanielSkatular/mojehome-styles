/* =====================================================================
   „Zobraziť ďalšie produkty" na prázdnej šablóne
   Tlačidlo dopĺňa produkty Shoptetovým skriptom, ktorý tam nie je.
   Načítame teda ďalšiu stranu (strana-2, strana-3 …) a pripojíme ju.
   ===================================================================== */
(function () {
  'use strict';
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  function dalsiaAdresa(strana) {
    var u = new URL(location.href);
    var cesta = u.pathname.replace(/strana-\d+\/?$/, '');
    if (cesta.slice(-1) !== '/') cesta += '/';
    u.pathname = cesta + 'strana-' + strana + '/';
    return u.pathname + u.search;
  }

  /* zoradenie: Shoptet ho robí skriptom, na prázdnej šablóne stačí adresa ?order= */
  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var s = e.target.closest && e.target.closest('.listSorting__control[data-sort]');
    if (!s) return;
    e.preventDefault();
    e.stopPropagation();
    var u = new URL(location.href);
    u.pathname = u.pathname.replace(/strana-\d+\/?$/, '');
    u.searchParams.set('order', s.getAttribute('data-sort'));
    location.href = u.pathname + u.search;
  }, true);

  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var b = e.target.closest && e.target.closest('.loadMore__button, .js-loadMore__button');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    if (b.getAttribute('data-m3busy')) return;
    var grid = document.querySelector('#products .products, .products.products-block, #products');
    if (!grid) return;
    var strana = parseInt(b.getAttribute('data-m3strana') || '1', 10) + 1;
    b.setAttribute('data-m3busy', '1');
    var text = b.textContent;
    b.textContent = 'Na\u010d\u00edtavam\u2026';
    fetch(dalsiaAdresa(strana), { credentials: 'same-origin' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var d = new DOMParser().parseFromString(html, 'text/html');
        var nove = [].slice.call(d.querySelectorAll('.products .product'));
        if (!nove.length) { b.remove(); return; }
        var ciel = grid.querySelector('.products') || grid;
        nove.forEach(function (p) { ciel.appendChild(document.importNode(p, true)); });
        b.setAttribute('data-m3strana', strana);
        b.removeAttribute('data-m3busy');
        b.textContent = text;
        // posledná strana – ďalej už niet čo načítať
        if (nove.length < 24 || !d.querySelector('.loadMore__button, .pagination')) b.remove();
      })
      .catch(function () {
        b.removeAttribute('data-m3busy');
        b.textContent = text;
      });
  }, true);
})();
