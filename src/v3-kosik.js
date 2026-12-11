
/* =====================================================================
   v3.8 – košík podľa prototypu (kosik.html)
   Prvky Shoptetu sa iba presúvajú a preštylizujú: riadky tabuľky na karty,
   dostupnosť a cena za kus do stĺpca s názvom, zľavový kupón a tlačidlá do zhrnutia.
   Ceny, množstvá, kupóny a objednávku rieši Shoptet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var word = function (n) { return n === 1 ? 'produkt' : (n >= 2 && n <= 4 ? 'produkty' : 'produktov'); };
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  // dostupnosť a cena za kus patria k názvu produktu
  function rows() {
    $$('.cart-table tbody tr').forEach(function (tr) {
      if (tr.classList.contains('m3-row')) return;
      tr.classList.add('m3-row');
      var name = $('.p-name', tr); if (!name) return;
      var av = $('.p-availability .availability-label', tr);
      if (av) { var w = el('span', 'm3-line-stock'); w.appendChild(av); name.appendChild(w); }
      var price = $('.p-price', tr);
      if (price) {
        var u = el('span', 'm3-line-unit');
        $$(':scope > span:not(.p-label)', price).forEach(function (s) { u.appendChild(s); });
        name.appendChild(u);
      }
      var rm = $('.p-total form.inline, .p-total form', tr);
      if (rm) { var cell = el('td', 'm3-acts'); cell.appendChild(rm); tr.appendChild(cell); }
    });
  }

  function head() {
    var table = $('.cart-table'); if (!table || $('.m3-sh-head')) return;
    var n = $$('.cart-table tbody tr').length;
    var total = txt($('.summary-wrapper .price.price-primary'));
    var h = el('header', 'm3-sh-head', '<h1>Košík</h1><p class="m3-sh-sub">' + n + ' ' + word(n) + (total ? ' · spolu ' + total : '') + '</p>');
    table.parentNode.insertBefore(h, table);
    // doprava zdarma nad zoznamom
    var ex = $('.extra.delivery');
    if (ex) { ex.classList.add('m3-cart-free'); table.parentNode.insertBefore(ex, table); }
  }

  // odkaz „Späť do obchodu“ pod zoznam, ako v prototype
  function under() {
    var table = $('.cart-table'), back = $('.next-step-back');
    if (!table || !back || $('.m3-sh-under')) return;
    var u = el('div', 'm3-sh-under');
    back.classList.add('m3-sh-back');
    back.innerHTML = BACK + '<span>' + (txt(back) || 'Pokračovať v nákupe') + '</span>';
    u.appendChild(back);
    var sum = $('.cart-summary');
    (sum || table).parentNode.insertBefore(u, (sum || table).nextSibling);
  }

  // zhrnutie: nadpis, kupón a poznámka k doprave
  function summary() {
    var box = $('.summary-wrapper .box'); if (!box || $('.m3-sum-head')) return;
    box.insertBefore(el('h2', 'm3-sum-head', 'Zhrnutie'), box.firstChild);
    var coupon = $('.discount-coupon');
    if (coupon) {
      var wrap = el('div', 'm3-sh-code', '<label for="discountCouponCode">Zľavový kód alebo poukážka</label>');
      wrap.appendChild(coupon);
      box.insertBefore(wrap, box.children[1] || null);
      var gifts = $('.cart-summary h2, .cart-summary .h4');
      var ec = $('.extras-col .discount-coupon') ? null : $('.extras-col');
      if (gifts && !$('.extras-col .extra')) gifts.classList.add('m3-moved');
    }
    var cta = $('#continue-order-button', box) || $('.next-step-forward', box);
    if (cta) box.appendChild(el('p', 'm3-sh-note', 'Cenu dopravy vyberiete v ďalšom kroku. Ceny sú s DPH.'));
  }

  // pokladňa (kroky 2 a 3): rovnaké kroky nákupu a nadpis podľa aktívneho kroku
  function checkout() {
    document.body.classList.add('m3-cart', 'm3-co');
    var steps = $('.cart-header'); if (!steps || $('.m3-sh-head')) return;
    var act = $('.step.active span, .step.active strong');
    var form = $('#order-form') || $('#checkoutContent form') || steps.nextElementSibling;
    if (!form) return;
    form.parentNode.insertBefore(el('header', 'm3-sh-head', '<h1>' + (txt(act) || 'Objednávka') + '</h1>'), form);
  }

  function start() {
    if (document.body.classList.contains('ordering-process') && !$('#cart-wrapper')) { checkout(); return; }
    if (!$('#cart-wrapper')) return;
    document.body.classList.add('m3-cart');
    rows(); head(); under(); summary();
  }
  var t;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 60); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
