/* =====================================================================
   v3.18 – značky podľa prototypu (znacky.html, znacka.html).
   Zoznam značiek dáva Shoptet, logá sú z menu značiek; krátke popisy sú
   zatiaľ z prototypu (POPISY) – doplnia sa pri plnení obsahu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var GO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var word = function (n) { return n === 1 ? 'produkt' : (n >= 2 && n <= 4 ? 'produkty' : 'produktov'); };

  var POPISY = {
    'koziol': 'Nemecký dizajn z recyklovateľných materiálov',
    'tupperware': 'Dózy a pomocníci do kuchyne',
    'amuse': 'Obedáre a misy na každý deň',
    'day to day': 'Boxy na jedlo z Belgicka a Švédska',
    'dopper': 'Fľaše na vodu bez jednorazového plastu',
    '82 book': 'Ilustrované knihy pre deti aj dospelých',
    'barebones': 'Outdoor a varenie na ohni'
  };
  var FARBY = {
    'koziol': '#ffe3ea', 'tupperware': '#dbe9ff', 'amuse': '#e7e0ff', 'day to day': '#e3f1e4',
    'dopper': '#dff0f6', '82 book': '#fdeccd', 'barebones': '#eae4dc'
  };

  // logá značiek sú v menu Shoptetu
  function logos() {
    var map = {};
    $$('#navigation .nav-manufacturers a').forEach(function (a) {
      var img = $('img', a), href = a.getAttribute('href') || '';
      if (!img || !href) return;
      map[href.replace(/^https?:\/\/[^/]+/, '')] = (img.getAttribute('data-src') || img.getAttribute('src') || '').trim();
    });
    return map;
  }

  // počet produktov a tri náhľady z karty značky
  function peek(href, cb) {
    var k = 'm3br:' + href, c = null;
    try { c = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
    if (c && Date.now() - c.t < 432e5) return cb(c);
    fetch(href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var d = new DOMParser().parseFromString(h, 'text/html');
      var imgs = $$('#products .product img', d).slice(0, 3).map(function (i) { return (i.getAttribute('data-src') || i.getAttribute('src') || '').trim(); }).filter(Boolean);
      var tot = txt($('.listItemsTotal, .itemsTotal', d)).match(/\d+/);
      var n = tot ? parseInt(tot[0], 10) : $$('#products .product', d).length;
      var v = { n: n, imgs: imgs, t: Date.now() };
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
      cb(v);
    }).catch(function () {});
  }

  // zoznam značiek
  function listing() {
    var list = $('ul.manufacturers'); if (!list || $('.m3-br-grid')) return;
    document.body.classList.add('m3-br');
    var main = $('#content');
    var h1 = $('h1', main);
    var head = el('header', 'm3-br-head', '<h1>Značky</h1>' +
      '<p class="m3-br-lead">Značky v e-shope Moje pokrývajú kuchyňu, stolovanie, cesty aj voľný čas. Vyberáme iba tie, ktorým sami dôverujeme. Každá má vlastnú stránku so všetkými produktmi.</p>'.replace('Vyberáme', 'Vyberáme'));
    if (h1) h1.classList.add('m3-hid6');
    var lg = logos();
    var grid = el('div', 'm3-br-grid');
    $$('a[data-testid="brandLink"], ul.manufacturers a', list).forEach(function (a) {
      var name = txt(a), href = (a.getAttribute('href') || '').replace(/^https?:\/\/[^/]+/, '');
      if (!name || !href) return;
      var key = name.toLowerCase();
      var card = el('a', 'm3-br-card',
        '<span class="m3-br-logo">' + (lg[href] ? '<img src="' + esc(lg[href]) + '" alt="' + esc(name) + '" loading="lazy">' : '<b>' + esc(name) + '</b>') + '</span>' +
        '<span class="m3-br-pics" aria-hidden="true"></span>' +
        '<span class="m3-br-body"><b>' + esc(name) + '</b><span>' + esc(POPISY[key] || '') + '</span><small></small></span>' +
        '<span class="m3-br-go" aria-hidden="true">' + GO + '</span>');
      card.href = href;
      if (FARBY[key]) card.style.setProperty('--m3-br-bg', FARBY[key]);
      grid.appendChild(card);
      peek(href, function (v) {
        $('.m3-br-body small', card).textContent = v.n ? v.n + ' ' + word(v.n) : 'Čoskoro v ponuke';
        $('.m3-br-pics', card).innerHTML = v.imgs.map(function (s) { return '<img src="' + esc(s) + '" alt="" loading="lazy">'; }).join('');
      });
    });
    list.classList.add('m3-hid6');
    main.insertBefore(head, main.firstChild);
    main.insertBefore(grid, list);
  }

  // detail značky: logo nad názov v páse
  function detail() {
    var hero = $('.m3-cat-band .m3-cat-hero'); if (!hero || $('.m3-bd-logo', hero)) return;
    document.body.classList.add('m3-bd');
    var h1 = $('h1', hero), name = txt(h1);
    var key = name.toLowerCase();
    var lg = logos(), src = lg[location.pathname];
    if (src) hero.insertBefore(el('span', 'm3-bd-logo', '<img src="' + esc(src) + '" alt="' + esc(name) + '">'), h1);
    if (!$('.category-perex', hero) && POPISY[key]) hero.appendChild(el('p', 'm3-bd-text', POPISY[key]));
    var band = $('.m3-cat-band');
    if (FARBY[key] && band) band.style.setProperty('--m3-band-bg', FARBY[key]);
    others();
    zBlogu();
  }

  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function host() {
    return $('#content .content-inner') || $('#content') || $('.content-inner') || document.querySelector('main') || document.body;
  }

  // "Ďalšie značky" – ostatné značky z menu
  function others() {
    if ($('.m3-bd-others')) return;
    var lg = logos();
    var items = $$('#navigation .nav-manufacturers a').filter(function (a) {
      var h = a.getAttribute('href') || '';
      return /\/znacka\/[^/]+\/?$/.test(h) && h.replace(/\/+$/, '') !== location.pathname.replace(/\/+$/, '');
    });
    var seen = {}, out = [];
    items.forEach(function (a) {
      var h = (a.getAttribute('href') || '').replace(/\/+$/, '') + '/';
      if (seen[h]) return; seen[h] = 1;
      var sp = a.querySelectorAll('span');
      var nm = txt(sp.length ? sp[sp.length - 1] : a);
      out.push({ href: h, name: nm, img: lg[h] || lg[h.replace(/\/$/, '')] });
    });
    if (out.length < 2) return;
    var sec = el('section', 'm3-bd-others');
    var inn = el('div', 'm3-bd-others-in');
    inn.appendChild(el('div', 'm3-bd-others-head', '<h2>Ďalšie značky</h2><a class="m3-ar-more-all" href="/znacka/">Všetky značky ' + ARROW + '</a>'));
    var row = el('div', 'm3-bd-others-row');
    out.forEach(function (b) {
      var a = el('a', 'm3-bd-pill', b.img
        ? '<img src="' + esc(b.img) + '" alt="' + esc(b.name) + '" loading="lazy">'
        : '<span>' + esc(b.name) + '</span>');
      a.setAttribute('href', b.href);
      a.setAttribute('title', b.name);
      row.appendChild(a);
    });
    inn.appendChild(row); sec.appendChild(inn);
    host().appendChild(sec);
  }

  // "Z blogu" – 3 najnovšie články
  function zBlogu() {
    if ($('.m3-ar-more')) return;
    fetch('/blog/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var items = $$('.news-item', doc).slice(0, 3);
      if (!items.length) return;
      var sec = el('section', 'm3-ar-more');
      var inn = el('div', 'm3-ar-more-in');
      inn.appendChild(el('div', 'm3-ar-more-head', '<h2>Z blogu</h2><a class="m3-ar-more-all" href="/blog/">Celý blog ' + ARROW + '</a>'));
      var grid = el('div', 'm3-ar-more-grid');
      items.forEach(function (it) {
        var c = it.cloneNode(true);
        c.removeAttribute('data-m3'); c.classList.remove('m3-feat');
        $$('img', c).forEach(function (im) {
          var src = im.getAttribute('data-src') || im.getAttribute('data-original');
          if (src) { im.setAttribute('src', src); im.removeAttribute('data-src'); }
          im.removeAttribute('loading');
        });
        var a = $('a.title', c), t2 = $('.text', c);
        if (t2 && !$('.m3-more', c)) t2.appendChild(el('span', 'm3-more', 'Čítať článok ' + ARROW));
        if (a) c.addEventListener('click', function (e) { if (e.target.closest('a')) return; location.href = a.getAttribute('href'); });
        grid.appendChild(c);
      });
      inn.appendChild(grid); sec.appendChild(inn);
      var o = $('.m3-bd-others');
      if (o && o.parentNode) o.parentNode.insertBefore(sec, o); else host().appendChild(sec);
    }).catch(function () {});
  }

  function start() {
    var c = document.body.classList;
    if (c.contains('type-manufacturers-listing')) listing();
    if (c.contains('type-manufacturer-detail')) detail();
  }
  var t;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
