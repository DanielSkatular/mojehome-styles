
/* =====================================================================
   v3.7 – detail produktu podľa prototypu (produkt.html)
   Prvky Shoptetu sa presúvajú do rozloženia prototypu, nič sa nenahrádza:
   – nákupný box (krémový): cena, DPH, množstvo a tlačidlo, dostupnosť a doručenie
   – farebné varianty: súvisiace produkty s rovnakým názvom pred lomkou (napr. „… / béžová“)
   – akcie pod boxom a pásik značky zo Shoptetu, výhody z benefit bannera
   Ceny, dostupnosť aj košík ostávajú Shoptetu.
   ===================================================================== */
(function () {
  'use strict';
  var A = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@1cc2d9a2fad7b45fc2144d8372ea98b8f80d5955/assets/p-';
  var BRAND_LOGO = { koziol: 'brands-koziol.svg', tupperware: 'brands-tupperware.svg', amuse: 'brands-amuse.svg', dopper: 'figma-dopper-logo.png', 'day-to-day': 'brands-day-to-day.svg' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var num = function (s) { var m = String(s || '').replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var TRUCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function buybox() {
    var info = $('.p-info-wrapper'); if (!info || $('.m3-buybox')) return;
    var price = $('.p-final-price-wrapper', info), cart = $('.add-to-cart', info);
    if (!price || !cart) return;
    var box = el('div', 'm3-buybox');
    info.insertBefore(box, price);
    box.appendChild(price);

    // zľava: cena v „cenovke“ s pásikom Ušetríte (ako v prototype)
    var std = $('.price-standard', price), fin = $('.price-final', price);
    var o = num(txt(std)), p = num(txt(fin));
    if (std && fin && o && p && o > p) {
      var tag = el('div', 'm3-ptag');
      fin.parentNode.insertBefore(tag, fin);
      tag.appendChild(fin);
      tag.appendChild(el('small', 'm3-save', 'Ušetríte ' + eur(o - p)));
      price.classList.add('m3-has-sale');
    }
    box.appendChild(el('div', 'm3-vat', 'Cena s DPH'));
    box.appendChild(cart);

    // dostupnosť a doručenie pod tlačidlom
    var del = el('div', 'm3-delivery');
    var av = $('.availability-value', info), dt = $('.delivery-time', info), dl = $('.delivery-time-label', info);
    var row = el('div', 'm3-avail');
    if (av) { av.classList.add('m3-stock', 'm3-stock--big'); row.appendChild(av); }
    if (dt) row.appendChild(el('span', 'm3-eta', esc((dl ? txt(dl) : 'Doručíme do:') + ' ' + txt(dt))));
    if (row.children.length) del.appendChild(row);
    del.appendChild(el('div', 'm3-free-ship-line', TRUCK + '<span>Doprava zadarmo pri nákupe nad 50 € · <a href="/doprava-a-platba/">Doprava a platba</a></span>'));
    box.appendChild(del);
    var tbl = $('.detail-parameters', info); if (tbl && !txt(tbl).replace(/Môžeme doručiť do:|\d|\.|\s/g, '')) tbl.classList.add('m3-moved');
  }

  // farebné varianty = súvisiace produkty s rovnakým názvom pred lomkou
  function colors() {
    var info = $('.p-info-wrapper'), head = $('.m-pdp-head') || info; if (!info || $('.m3-opt', info)) return;
    var h1 = $('h1', info) || $('.p-detail-inner-header h1');
    var base = function (s) { return s.split('/')[0].trim(); };
    var variant = function (s) { var i = s.indexOf('/'); return i < 0 ? '' : s.slice(i + 1).trim(); };
    var app = $('.product-appendix', h1), full = txt(h1);
    if (app) full = full.replace(txt(app), '').trim();
    var mine = base(full), items = [];
    $$('.products-related .product, .products-additional .product').forEach(function (pr) {
      var a = $('a.name', pr) || $('a.image', pr); if (!a) return;
      var nm = $('[data-testid=productCardName]', pr) || a, ap = $('.product-appendix', nm);
      var n = txt(nm); if (ap) n = n.replace(txt(ap), '').trim();
      if (base(n) !== mine || !variant(n)) return;
      var img = $('a.image img', pr);
      items.push({ url: a.getAttribute('href'), v: variant(n), img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '').trim() : '', box: pr });
      pr.classList.add('m3-is-variant');
    });
    if (!items.length) return;
    var me = { url: location.pathname, v: variant(full) || 'základná', img: ($('.p-image img') || {}).src || '' };
    items.unshift(me);
    var html = '<div class="m3-opt"><div class="m3-opt-label">Farba: <span class="m3-cname">' + esc(me.v) + '</span></div><div class="m3-colors m3-color-thumbs">' +
      items.map(function (x) {
        return '<a class="m3-cthumb' + (x === me ? ' m3-is-on' : '') + '" href="' + esc(x.url) + '" data-n="' + esc(x.v) + '" aria-label="Farba ' + esc(x.v) + '"' + (x === me ? ' aria-current="true"' : '') + '><img src="' + esc(x.img) + '" alt=""></a>';
      }).join('') + '</div></div>';
    var short = $('.p-short-description', info), box = $('.m3-buybox', info);
    (box || info).insertAdjacentHTML('beforebegin', html);
    var nameEl = $('.m3-cname', info);
    $$('.m3-cthumb', info).forEach(function (t) {
      t.addEventListener('mouseenter', function () { nameEl.textContent = t.getAttribute('data-n'); });
      t.addEventListener('mouseleave', function () { nameEl.textContent = me.v; });
    });
    // súvisiace produkty, ktoré sú len farby, sa pod popisom neopakujú
    var rel = $('.products-related');
    if (rel && !$$('.product:not(.m3-is-variant)', rel).length) {
      rel.classList.add('m3-moved');
      var rh = $('.products-related-header'); if (rh) rh.classList.add('m3-moved');
      var br = $('.browse-p'); if (br) br.classList.add('m3-moved');
    }
    if (short && box) info.insertBefore(short, box.nextSibling);
  }

  // akcie (tlač, otázka, strážny pes, zdieľať) a pásik značky
  function extras() {
    var info = $('.p-info-wrapper'); if (!info || $('.m3-brand-mini', info)) return;
    var sb = $('.social-buttons-wrapper', info); if (sb) sb.classList.add('m3-pd-actions');
    var b = $('.m-pdp-brand');
    if (b) {
      var slug = (b.getAttribute('href') || '').replace(/.*\/znacka\/|\/$/g, '');
      var logo = BRAND_LOGO[slug];
      var mini = el('div', 'm3-brand-mini',
        (logo ? '<img class="m3-bm-logo" src="' + A + logo + '" alt="' + esc(txt(b)) + '">' : '<b>' + esc(txt(b)) + '</b>') +
        '<small>Oficiálny predajca</small><a class="m3-link-arrow" href="' + esc(b.getAttribute('href')) + '">Viac od značky ' + ARROW + '</a>');
      info.appendChild(mini);
    }
    // výhody (benefit banner) hneď pod detailom, ako v prototype
    var ben = $('.benefitBanner.position--benefitProduct');
    if (ben) ben.classList.add('m3-usp-band');
  }

  function start() {
    if (!document.body.classList.contains('type-detail')) return;
    document.body.classList.add('m3-pd');
    buybox(); colors(); extras();
  }
  // v2 stavia .m-pdp-head pri DOMContentLoaded – v3 až po ňom
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
