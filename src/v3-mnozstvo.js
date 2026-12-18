/* =====================================================================
   Množstvo na prázdnej šablóne
   Tlačidlá + a − obsluhuje na bežnej šablóne Shoptet. Na prázdnej ich
   musíme obslúžiť sami: v detaile produktu stačí prepísať pole,
   v košíku treba odoslať formulár riadku (setCartItemAmount).
   ===================================================================== */
(function () {
  'use strict';
  function blank() { return document.documentElement.classList.contains('m3-blank'); }
  var cakanie = null;

  function pole(b) {
    var box = b.closest('.quantity, .add-to-cart, .quantity-form, td, .cart-item, .m3-qty');
    return box ? box.querySelector('input[name=amount], input.amount') : null;
  }

  function uloz(i) {
    var f = i.closest('form.quantity-form, form[action*="setCartItemAmount"]');
    if (!f) return;
    clearTimeout(cakanie);
    cakanie = setTimeout(function () { f.submit(); }, 600);
  }

  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var b = e.target.closest && e.target.closest('button.increase, button.decrease, a.increase, a.decrease');
    if (!b) return;
    var i = pole(b); if (!i) return;
    e.preventDefault();
    var krok = parseFloat(i.getAttribute('step')) || 1;
    var min = i.hasAttribute('min') ? parseFloat(i.getAttribute('min')) : 1;
    var max = i.hasAttribute('max') ? parseFloat(i.getAttribute('max')) : Infinity;
    var v = parseFloat(String(i.value).replace(',', '.'));
    if (isNaN(v)) v = min;
    v = b.classList.contains('increase') ? v + krok : v - krok;
    v = Math.max(min, Math.min(max, v));
    i.value = Math.round(v * 1000) / 1000;
    i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new Event('change', { bubbles: true }));
    uloz(i);
  });

  // ručne prepísané množstvo v košíku
  document.addEventListener('change', function (e) {
    if (!blank()) return;
    var i = e.target;
    if (!i || !i.matches || !i.matches('input[name=amount], input.amount')) return;
    uloz(i);
  });
})();
