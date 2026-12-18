
/* =====================================================================
   v3.6 – karty produktov podľa prototypu (spoločné pre kategóriu, značky, vyhľadávanie)
   Kartu zoznamu Shoptetu (.product) prekreslí na kartu prototypu (.m3-card, štýly v3-uvod-proto.css).
   Pôvodný obsah karty Shoptetu (.p) ostáva v stránke skrytý.
   Pôvodnú cenu zoznam Shoptetu neposiela: pri produktoch so štítkom Akcia sa načíta z detailu
   (rovnako ako v2, rovnaká vyrovnávacia pamäť m2old: v localStorage) a karta sa doplní.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var nb = function (t) { return String(t).replace(/(\d)\s+(?=(ml|l|cl|dl|cm|mm|g|kg|ks|×)(?![a-záäčďéíĺľňóôŕšťúýž]))/gi, '$1 ').replace(/×\s+(?=\d)/g, '× '); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var num = function (s) { var m = String(s || '').replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  var CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/></svg>';

  function fromCard(p) {
    var a = $('a.name', p) || $('a.image', p); if (!a) return null;
    var nm = $('[data-testid=productCardName]', p) || a, app = $('.product-appendix', nm);
    var name = txt(nm), variant = app ? txt(app) : '';
    if (variant && name.slice(-variant.length) === variant) name = name.slice(0, -variant.length).trim();
    var img = $('a.image img', p), offer = $('[data-micro=offer]', p), av = $('.availability span, .availability', p);
    var price = offer ? num(offer.getAttribute('data-micro-price')) : num(txt($('.price-final', p)));
    var old = num(txt($('.price-standard', p) || $('.m-price-old', p)));
    if (old && price && old <= price) old = null;
    var pid = $('input[name=priceId]', p);
    return {
      url: a.getAttribute('href'), name: name, variant: variant,
      img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '').trim() : '',
      price: price, old: old, isNew: !!$('.flag-new', p), isAction: !!$('.flag-action, .flag-discount', p), fl: window.M3F ? M3F.read(p) : null,
      stock: txt(av), stockColor: av && av.style ? av.style.color : '', priceId: pid ? pid.value : null
    };
  }
  var disc = function (p) { return p.old ? Math.round((1 - p.price / p.old) * 100) : 0; };
  var addBtn = function (p) {
    return p.priceId
      ? '<button type="button" class="m3-add" data-add="' + p.priceId + '" aria-label="Do košíka">' + CART + '</button>'
      : '<a class="m3-add" href="' + esc(p.url) + '" aria-label="Vybrať variant">' + CART + '</a>';
  };
  var saleTag = function (p) {
    return '<button type="button" class="m3-ptag"' + (p.priceId ? ' data-add="' + p.priceId + '"' : ' data-href="' + esc(p.url) + '"') + ' aria-label="Pridať do košíka za ' + eur(p.price) + '"><b>' + eur(p.price) +
      '</b><small><i class="m3-pt-w">Ušetríte </i><i class="m3-pt-m" aria-hidden="true">−</i>' + eur(p.old - p.price) + '</small></button>';
  };
  var foot = function (p) {
    return (p.old ? '<s class="m3-foot-old">' + eur(p.old) + '</s>' + saleTag(p) : '<div><span class="m3-price">' + eur(p.price) + '</span></div>') + addBtn(p);
  };
  var badges = function (p) {
    if (window.M3F) return M3F.html(p, { max: 2, cls: 'm3-badge' });
    return (p.old ? '<span class="m3-badge m3-badge--sale">−' + disc(p) + ' %</span>' : '') + (p.isNew ? '<span class="m3-badge m3-badge--new">Novinka</span>' : '');
  };
  function card(p) {
    return '<article class="m3-card"' + (p.isAction && !p.old ? ' data-m3old="' + esc(p.url) + '"' : '') + '><a href="' + esc(p.url) + '" class="m3-card-media"><div class="m3-badges">' + badges(p) +
      '</div><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy"></a><div class="m3-card-body">' +
      '<a href="' + esc(p.url) + '" class="m3-card-name">' + esc(nb(p.name)) + '</a>' + (p.variant ? '<span class="m3-card-var">' + esc(p.variant) + '</span>' : '') +
      (p.stock ? '<span class="m3-stock" data-av="' + (window.M3F ? M3F.av(p.stock) : 'in') + '"' + (/skladom|na sklade/i.test(p.stock) ? '' : ' data-out') + '>' + esc(p.stock) + '</span>' : '') +
      '<div class="m3-card-foot">' + foot(p) + '</div></div></article>';
  }

  /* ---------- pôvodná cena z detailu (len produkty so štítkom Akcia) ---------- */
  var busy = {};
  function oldPrice(url) {
    try { var c = JSON.parse(localStorage.getItem('m2old:' + url) || 'null'); if (c && Date.now() - c.t < 432e5) return Promise.resolve(num(c.v)); } catch (e) {}
    if (busy[url]) return busy[url];
    busy[url] = fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
      var m = t.match(/class="price-standard"[^>]*>\s*<span[^>]*>([^<]+)</), v = m ? m[1].replace(/\s+/g, ' ').trim() : '';
      try { localStorage.setItem('m2old:' + url, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
      return num(v);
    }).catch(function () { return null; });
    return busy[url];
  }
  var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); upgrade(e.target); } });
  }, { rootMargin: '300px 0px' }) : null;
  function upgrade(c) {
    var url = c.getAttribute('data-m3old'); c.removeAttribute('data-m3old');
    oldPrice(url).then(function (old) {
      var d = c._m3; if (!d || !old || !(old > d.price)) return;
      d.old = old;
      var f = $('.m3-card-foot, .m3-ad-foot', c); if (f) f.innerHTML = foot(d);
      var b = $('.m3-badges', c); if (b) b.innerHTML = badges(d);
      var ab = $('.m3-ad-badge', c);
      if (ab && window.M3F) { var nb2 = M3F.html(d, { max: 1, cls: 'm3-ad-badge', prednost: d.isNew && !d.fl ? 'new' : null }); if (nb2) ab.outerHTML = nb2; }
      else if (ab && !d.isNew) ab.innerHTML = 'Výpredaj <b>−' + disc(d) + ' %</b>';
    });
  }
  function watchOld(root, data) {
    $$('[data-m3old]', root).forEach(function (c, i) {
      if (data) c._m3 = data[i] || c._m3;
      if (!c._m3) return;
      if (io) io.observe(c); else upgrade(c);
    });
  }

  /* ---------- prekreslenie kariet Shoptetu ---------- */
  function render(root) {
    $$('.products-block .product', root).forEach(function (pr) {
      if (pr.querySelector(':scope > .m3-card')) return;
      var p = $('.p[data-micro=product]', pr); if (!p) return;
      var d = fromCard(p); if (!d || d.price == null) return;
      pr.insertAdjacentHTML('afterbegin', card(d));
      var c = pr.firstElementChild; c._m3 = d;
      pr.classList.add('m3-product');
      if (c.hasAttribute('data-m3old')) { if (io) io.observe(c); else upgrade(c); }
    });
  }
  // do košíka cez Shoptet (karty mimo úvodu; úvod má vlastnú obsluhu v .m3-main)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.m3-product [data-add], .m3-product [data-href]');
    if (!b) return;
    e.preventDefault();
    if (b.hasAttribute('data-href')) { location.href = b.getAttribute('data-href'); return; }
    if (window.shoptet && shoptet.cartShared && shoptet.cartShared.addToCart) {
      shoptet.cartShared.addToCart({ priceId: b.getAttribute('data-add'), amount: 1 });
      var add = b.classList.contains('m3-add') ? b : b.parentNode.querySelector('.m3-add');
    }
  });
  window.M3K = { fromCard: fromCard, card: card, eur: eur, nb: nb, esc: esc, txt: txt, num: num, watchOld: watchOld, render: render };

  var t;
  var run = function () { render(document); };
  var start = function () {
    run();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 40); }).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
