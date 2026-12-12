/* =====================================================================
   v3.11 – pokladňa: zhrnutie objednávky podľa prototypu (pokladna.html)
   Prepisujú sa len popisky a usporiadanie súhrnu, ceny a výber rieši Shoptet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>'
  };

  // náhľady produktov do súhrnu – Shoptet ich v rekapitulácii nemá
  function img(a) {
    var key = 'm3img:' + a.pathname, c;
    try { c = localStorage.getItem(key); } catch (e) {}
    var put = function (src) {
      if (!src || $('.m3-mini-img', a.closest('.cart-item'))) return;
      var w = el('span', 'm3-mini-img', '<img src="' + src + '" alt="" loading="lazy">');
      a.closest('.cart-item').insertBefore(w, a.closest('.cart-item').firstChild);
    };
    if (c) { put(c); return; }
    fetch(a.href).then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      var m = d.querySelector('meta[property="og:image"]');
      var src = m ? m.content : (d.querySelector('.p-image img') || {}).src;
      if (!src) return;
      try { localStorage.setItem(key, src); } catch (e) {}
      put(src);
    }).catch(function () {});
  }

  // súhrn: medzisúčet, doprava a platba, spolu s DPH
  function recap() {
    var box = $('#summary-box, .order-summary-inner'); if (!box) return;
    var h = $('h2', box); if (h && txt(h) !== 'Vaša objednávka') h.textContent = 'Vaša objednávka';
    $$('.cart-item .cart-item-name a', box).forEach(img);
    var price = $('.order-summary-item.price', box); if (!price || price.getAttribute('data-m3')) return;
    var total = txt($('[data-testid="recapFullPrice"]', price)); if (!total) return;
    price.setAttribute('data-m3', '1');
    var qty = 0;
    $$('.cart-item-amount', box).forEach(function (a) { qty += parseInt(txt(a), 10) || 0; });
    var dl = el('dl', 'm3-sum');
    var row = function (dt, dd, cls) { var d = el('div', cls || ''); d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d); };
    var goods = txt($('[data-testid="recapItemTotalPrice"]', box));
    if (goods) row('Medzisúčet (' + qty + ' ' + ks(qty) + ')', goods);
    // riadky dopravy a platby, ktoré Shoptet pridá po výbere
    $$('.order-summary-item', box).forEach(function (r) {
      if (r.classList.contains('price') || r.classList.contains('helper')) return;
      var c = r.children, dt = txt(c[0]).replace(/:$/, ''), dd = txt(c[1]);
      if (dt && dd) { row(dt, dd); r.classList.add('m3-hid'); }
    });
    var helper = $('.order-summary-item.helper', box); if (helper) helper.classList.add('m3-hid');
    row('Spolu s DPH', total, 'm3-total');
    var pw = $('.price-wrapper', price);
    if (pw) { pw.innerHTML = ''; pw.appendChild(dl); } else { price.innerHTML = ''; price.appendChild(dl); }
  }

  // pod tlačidlom: ubezpečenie podľa zvolenej platby (iba to, čo e-shop vie zaručiť)
  function payNote() {
    var box = $('#checkoutSidebar, .order-summary') || $('#summary-box'); if (!box) return;
    var btn = $('.next-step-forward, #submit-order', box); if (!btn) return;
    var on = $$('.radio-wrapper').filter(function (w) { var i = $('input[name=billingId]', w); return i && i.checked; })[0];
    var name = on ? txt($('.shipping-billing-name', on)) : '';
    var note = /dobierk/i.test(name) ? 'Zaplatíte až pri prevzatí balíka.'
      : /prevod|účet|ucet|banko/i.test(name) ? 'Objednávku odošleme, keď platba príde na účet.'
        : /kart|online|google|apple|pay/i.test(name) ? 'Platbu spracuje zabezpečená platobná brána.' : '';
    var p = $('.m3-pay-note', box.parentNode || box);
    if (!note) { if (p) p.remove(); return; }
    if (!p) { p = el('p', 'm3-pay-note'); (btn.closest('.next-step') || btn).appendChild(p); }
    if (txt(p) !== note) p.textContent = note;
  }

  function trust() {
    var box = $('#summary-box, .order-summary-inner'); if (!box || $('.m3-trust')) return;
    var ul = el('ul', 'm3-trust',
      '<li>' + ICO.ret + '<span><b>30 dní na vrátenie</b> bez udania dôvodu</span></li>' +
      '<li>' + ICO.box + '<span><b>Balíme čo najskôr</b> a dáme vám vedieť e-mailom</span></li>');
    var host = box.closest('#checkoutSidebar') || box.parentNode;
    host.appendChild(ul);
  }

  function start() {
    if (!document.body.classList.contains('ordering-process')) return;
    if ($('#cart-wrapper')) return;
    recap(); payNote(); trust();
  }
  var t;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
