/* =====================================================================
   Pridávanie do košíka a vysúvací košík na prázdnej šablóne
   Shoptet na nej neposiela svoje skripty, takže formulár „Do košíka“ sa
   odošle ako celá stránka a v paneli košíka ostane len točiaci sa loader.
   Tu to robíme sami: formulár pošleme na pozadí (addCartItem vracia JSON
   s počtom a sumou), obsah panela poskladáme z GetCartContent a hlášky
   Shoptetu (napr. nesprávny zľavový kupón) presunieme nad obsah.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }
  function kosikStranka() { return /^\/(kosik|objednavka|dokoncenie-objednavky)/.test(location.pathname); }
  var CESTA = { obsah: '/action/Cart/GetCartContent/', pridat: '/action/Cart/addCartItem/' };
  var bezi = false;

  function cfg(k, zal) {
    try { return (window.shoptet && shoptet.config && shoptet.config[k]) || zal; } catch (e) { return zal; }
  }

  /* ---- panel košíka ------------------------------------------------- */

  function riadok(tr) {
    var a = $('.p-name a', tr);
    var img = $('img', tr);
    var src = img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
    var qty = $('input.amount', tr);
    var ks = qty ? (parseInt(qty.value, 10) || 1) : 1;
    var jedn = txt($('.p-price .price-final, .p-price [data-testid=cartItemPrice]', tr)) || txt($('.p-price', tr));
    var spolu = txt($('.p-total [data-testid=cartItemTotalPrice], .p-total .price-final', tr)) ||
      (txt($('.p-total', tr)).match(/[\d\s.,]+\u20ac/) || [''])[0];
    var e = document.createElement('div');
    e.className = 'm3-cw-row';
    e.innerHTML =
      '<a class="m3-cw-img" href="' + (a ? a.getAttribute('href') : '#') + '">' +
      (/^data:|^$/.test(src) ? '' : '<img src="' + src + '" alt="" loading="lazy">') + '</a>' +
      '<div class="m3-cw-txt"><a href="' + (a ? a.getAttribute('href') : '#') + '">' + (a ? txt(a) : '') + '</a>' +
      '<span>' + ks + ' \u00d7 ' + (jedn || '') + '</span></div>' +
      '<b class="m3-cw-sum">' + (spolu || '') + '</b>' +
      '<button type="button" class="m3-cw-x" aria-label="Odstr\u00e1ni\u0165 z ko\u0161\u00edka"></button>';
    var del = $('form[action*=deleteCartItem]', tr);
    if (del) {
      var udaje = {};
      $$('input', del).forEach(function (i) { if (i.name) udaje[i.name] = i.value; });
      e.m3del = { akcia: del.getAttribute('action'), udaje: udaje };
    }
    return e;
  }

  function vykresli(doc) {
    var w = document.getElementById('cart-widget'); if (!w) return;
    var vnutro = $('.cart-widget-inner', w); if (!vnutro) return;
    var riadky = $$('.cart-table tbody tr.removeable', doc);
    var zoz = $('.m3-cw-list', vnutro);
    if (!riadky.length) { if (zoz) zoz.remove(); return; }
    if (!zoz) {
      zoz = document.createElement('div');
      zoz.className = 'm3-cw-list';
      var btn = $('.cart-widget-button', vnutro.parentNode) || $('.cart-widget-button', w);
      if (btn && btn.parentNode === vnutro) vnutro.insertBefore(zoz, btn); else vnutro.appendChild(zoz);
    }
    zoz.innerHTML = '';
    riadky.forEach(function (tr) { zoz.appendChild(riadok(tr)); });
    var cena = txt($('[data-testid=recapFullPrice]', doc));
    if (cena) hlavicka(null, cena);
    $$('.loader-overlay', vnutro).forEach(function (l) { l.remove(); });
    w.classList.remove('m3-cart-nic');
    var pr = $('.m3-cart-empty', vnutro); if (pr) pr.remove();
  }

  // počet kusov a suma v hlavičke
  function hlavicka(pocet, cena) {
    if (cena) $$('.cart-price').forEach(function (e) { e.textContent = cena; });
    if (pocet != null) {
      $$('.cart-count .count, [data-testid=headerCartCount], .cart-count i + span').forEach(function (e) {
        if (/^\s*\d+\s*$/.test(e.textContent || '')) e.textContent = String(pocet);
      });
      var ico = $('.cart-count');
      if (ico) {
        var b = $('.m3-cw-pocet', ico);
        if (!b) { b = document.createElement('span'); b.className = 'm3-cw-pocet'; ico.appendChild(b); }
        b.textContent = String(pocet);
        b.hidden = !pocet;
      }
    }
  }

  function obnov(otvor) {
    if (bezi) return; bezi = true;
    fetch(cfg('cartContentUrl', CESTA.obsah), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var html = (j && j.payload && j.payload.content) || '';
        if (html) vykresli(new DOMParser().parseFromString(html, 'text/html'));
        if (otvor) otvorPanel();
      })['catch'](function () {})
      .then(function () { bezi = false; });
  }

  function otvorPanel() {
    var w = document.getElementById('cart-widget'); if (!w) return;
    w.m3klik = true;
    w.setAttribute('aria-hidden', 'false');
    document.body.classList.add('m3-cart-open');
  }

  /* ---- odoslanie „Do košíka“ ---------------------------------------- */

  // krátka hláška pri hornom okraji (napr. obmedzený počet kusov)
  function hlaska(text, zle) {
    if (!text) return;
    var t = $('.m3-cw-toast');
    if (!t) { t = document.createElement('div'); t.className = 'm3-cw-toast'; document.body.appendChild(t); }
    t.textContent = text;
    t.classList.toggle('m3-cw-toast--zle', !!zle);
    t.classList.add('m3-cw-toast--vidno');
    clearTimeout(t.m3cas);
    t.m3cas = setTimeout(function () { t.classList.remove('m3-cw-toast--vidno'); }, 6000);
  }

  function posli(f, btn) {
    var akcia = f.getAttribute('action') || CESTA.pridat;
    var fd = new FormData(f);
    if (btn && btn.name) fd.set(btn.name, btn.value || '');
    if (btn) { btn.classList.add('m3-cw-cakaj'); btn.disabled = true; }
    var koniec = function () { if (btn) { btn.classList.remove('m3-cw-cakaj'); btn.disabled = false; } };
    fetch(akcia, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        koniec();
        var p = (j && j.payload) || {};
        // obchodná hláška Shoptetu (obmedzený počet kusov, vypredané) – stránku neprenačítavame
        var ch = j && j.messages && j.messages.errors && j.messages.errors[0];
        if ((j && j.code >= 400) || ch) { hlaska(ch || j.message || 'Produkt sa nepodarilo prida\u0165 do ko\u0161\u00edka.', true); return; }
        hlavicka(p.count, p.price);
        if (kosikStranka()) { location.reload(); return; }
        obnov(true);
      })['catch'](function () { koniec(); f.submit(); });
  }

  // karty v kategórii a na úvode: naše tlačidlo volá shoptet.cartShared, ktorý
  // na prázdnej šablóne neexistuje – pridáme teda sami podľa priceId
  function karty() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-add]');
      if (!b) return;
      var pid = b.getAttribute('data-add');
      if (!pid) return;
      e.preventDefault();
      e.stopPropagation();
      var karta = b.closest('.product, .m3-ad-card, .m3-card, article');
      var f = karta && $('form[action*=addCartItem]', karta);
      if (f) { posli(f, null); return; }
      var fd = new FormData();
      fd.set('priceId', pid);
      fd.set('amount', b.getAttribute('data-amount') || '1');
      fd.set('language', cfg('language', 'sk'));
      posliUdaje(CESTA.pridat, fd, b);
    }, true);
  }

  // odstránenie položky priamo z vysúvacieho košíka
  function mazanie() {
    document.addEventListener('click', function (e) {
      var x = e.target.closest && e.target.closest('.m3-cw-x');
      if (!x) return;
      e.preventDefault();
      var riadok = x.closest('.m3-cw-row');
      var d = riadok && riadok.m3del;
      if (!d) return;
      riadok.classList.add('m3-cw-cakaj');
      var fd = new FormData();
      Object.keys(d.udaje).forEach(function (k) { fd.set(k, d.udaje[k]); });
      fetch(d.akcia, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var p = (j && j.payload) || {};
          if (kosikStranka()) { location.reload(); return; }
          hlavicka(p.count, p.price);
          obnov(false);
          if (p.count === 0) prazdnyPanel();
        })['catch'](function () { riadok.classList.remove('m3-cw-cakaj'); });
    }, true);
  }

  function prazdnyPanel() {
    var w = document.getElementById('cart-widget'); if (!w) return;
    var vnutro = $('.cart-widget-inner', w); if (!vnutro) return;
    var zoz = $('.m3-cw-list', vnutro); if (zoz) zoz.remove();
    w.classList.add('m3-cart-nic');
    $$('.cart-price').forEach(function (e) { e.textContent = '0 \u20ac'; });
  }

  function posliUdaje(akcia, fd, btn) {
    if (btn) btn.classList.add('m3-cw-cakaj');
    fetch(akcia, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (btn) btn.classList.remove('m3-cw-cakaj');
        var p = (j && j.payload) || {};
        var ch = j && j.messages && j.messages.errors && j.messages.errors[0];
        if ((j && j.code >= 400) || ch) { hlaska(ch || j.message || 'Produkt sa nepodarilo prida\u0165 do ko\u0161\u00edka.', true); return; }
        hlavicka(p.count, p.price);
        if (kosikStranka()) { location.reload(); return; }
        obnov(true);
      })['catch'](function () { if (btn) btn.classList.remove('m3-cw-cakaj'); });
  }

  function pridavanie() {
    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || !f.getAttribute) return;
      if (!/addCartItem/.test(f.getAttribute('action') || '')) return;
      e.preventDefault();
      posli(f, f.m3btn || null);
    }, true);
    // ktoré tlačidlo formulár odoslalo (kvôli jeho name/value)
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[type=submit], input[type=submit]');
      if (!b) return;
      var f = b.form || (b.closest && b.closest('form'));
      if (f) f.m3btn = b;
    }, true);
  }

  /* ---- hlášky Shoptetu ---------------------------------------------- */

  function spravy() {
    var w = $('.msg-wrapper'); if (!w || !w.children.length) return;
    if (w.getAttribute('data-m3')) return;
    var ciel = $('#content') || $('main') || $('.container');
    if (!ciel) return;
    w.setAttribute('data-m3', '1');
    w.classList.add('m3-spravy');
    ciel.insertBefore(w, ciel.firstChild);
    try { w.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
  }

  /* ---- štart --------------------------------------------------------- */

  function start() {
    if (!blank()) return;
    pridavanie();
    karty();
    mazanie();
    spravy();
    var w = document.getElementById('cart-widget');
    var prazdny = /pr\u00e1zdn/i.test(txt($('.cart-price'))) ||
      /^0+(\s|,|\.|\u20ac|$)/.test(txt($('.cart-price')));
    if (w && !prazdny) obnov(false);
    // panel sa otvorí kliknutím – obsah dočítame, ak ešte nie je
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.cart-count, .cart-widget a.toggle-window')) {
        if (!$('.m3-cw-row')) setTimeout(function () { obnov(false); }, 60);
      }
    }, true);
  }
  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
