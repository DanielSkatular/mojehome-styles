/* =====================================================================
   Filtre kategórie na prázdnej šablóne
   Shoptet tam neposiela svoje skripty, takže posuvník ceny sa nevykreslí
   (prázdny #slider) a zaškrtnutie filtra nikam nevedie. Posuvník teda
   postavíme sami (dva body ako v prototype) a pri zmene filtra odošleme
   formulár skupiny, ktorý Shoptet na serveri už spracuje.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }
  function cislo(s) { var n = parseFloat(String(s).replace(/[^\d.,-]/g, '').replace(',', '.')); return isNaN(n) ? null : n; }

  function cena() {
    var wrap = $('.slider-wrapper'); if (!wrap || wrap.getAttribute('data-m3')) return;
    var slider = $('#slider', wrap); if (!slider || slider.children.length) return;
    var f = $('#price-filter-form'); if (!f) return;
    wrap.setAttribute('data-m3', '1');

    var min = cislo($('#categoryMinValue', wrap) && $('#categoryMinValue', wrap).textContent);
    var max = cislo($('#categoryMaxValue', wrap) && $('#categoryMaxValue', wrap).textContent);
    if (min == null || max == null || max <= min) return;
    var hMin = $('#price-value-min', f), hMax = $('#price-value-max', f);
    var odH = cislo(hMin && hMin.value), doH = cislo(hMax && hMax.value);
    var od = odH == null ? min : Math.max(min, odH);
    var dod = doH == null ? max : Math.min(max, doH);

    var box = document.createElement('div');
    box.className = 'm3-range2';
    box.innerHTML = '<span class="m3-range2-lab m3-range2-lab--od"></span><span class="m3-range2-lab m3-range2-lab--do"></span>' +
      '<span class="m3-range2-fill"></span>' +
      '<input class="m3-range m3-range--od" type="range" min="' + min + '" max="' + max + '" step="1" value="' + od + '" aria-label="Najnižšia cena">' +
      '<input class="m3-range m3-range--do" type="range" min="' + min + '" max="' + max + '" step="1" value="' + dod + '" aria-label="Najvyššia cena">';
    slider.appendChild(box);

    var a = $('.m3-range--od', box), b = $('.m3-range--do', box), fill = $('.m3-range2-fill', box);
    var popisOd = $('#min', wrap), popisDo = $('#max', wrap);
    var labOd = $('.m3-range2-lab--od', box), labDo = $('.m3-range2-lab--do', box);
    // ako na ostrom webe: hodnoty sú nad bodmi a idú s nimi, nie pod posuvníkom
    var hlavicka = $('.slider-header', wrap);
    if (hlavicka) hlavicka.classList.add('m3-range2-off');

    function kresli() {
      var x = Math.min(+a.value, +b.value), y = Math.max(+a.value, +b.value);
      var p = function (v) { return ((v - min) / (max - min)) * 100; };
      fill.style.left = p(x) + '%';
      fill.style.width = (p(y) - p(x)) + '%';
      if (popisOd) popisOd.textContent = x;
      if (popisDo) popisDo.textContent = y;
      if (labOd) { labOd.textContent = x + ' \u20ac'; labOd.style.left = 'calc(11px + ' + p(x) + '% - ' + (p(x) * 0.22) + 'px)'; }
      if (labDo) { labDo.textContent = y + ' \u20ac'; labDo.style.left = 'calc(11px + ' + p(y) + '% - ' + (p(y) * 0.22) + 'px)'; }
    }
    function posli() {
      var x = Math.min(+a.value, +b.value), y = Math.max(+a.value, +b.value);
      if (x === min && y === max) return;
      if (hMin) hMin.value = x;
      if (hMax) hMax.value = y;
      f.submit();
    }
    a.addEventListener('input', kresli);
    b.addEventListener('input', kresli);
    a.addEventListener('change', posli);
    b.addEventListener('change', posli);
    kresli();
  }

  /* zaškrtnutie filtra: odošleme formulár skupiny (Shoptet ho má pri každej
     skupine, len ho normálne odosiela svojím skriptom) */
  function zaskrtavadla() {
    var box = $('#filters'); if (!box || box.getAttribute('data-m3f')) return;
    box.setAttribute('data-m3f', '1');
    box.addEventListener('change', function (e) {
      var i = e.target;
      if (!i || (i.type !== 'checkbox' && i.type !== 'radio')) return;
      var f = i.closest('form');
      if (f && /ProductsListing|productsListing/.test(f.getAttribute('action') || '')) {
        setTimeout(function () { f.submit(); }, 0);
        return;
      }
      var url = i.getAttribute('data-url');
      if (url && i.checked) location.href = url;
    });
  }

  function start() {
    if (!blank()) return;
    cena();
    zaskrtavadla();
  }
  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
