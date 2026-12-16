
/* =====================================================================
   v3.2 – mega menu „Produkty“ podľa prototypu. Dáta berie z menu Shoptetu
   (Kompletná ponuka → kategórie → podkategórie, menu Značky → logá).
   Náhľad kategórie: obrázok kategórie zo Shoptetu; ak je to biely zástupný
   banner-biela*.png, fotka prvého produktu (cache m2sc:<adresa>, spoločná s v2).
   Propagačná dlaždica je zatiaľ zástupná (obsah sa doplní v administrácii).
   ===================================================================== */
(function () {
  'use strict';
  /* Shoptet má obrázky kategórií v dvoch veľkostiach: thumb je vždy 140x100,
     orig je to, čo sa nahralo. Karty ich zväčšujú, preto berieme orig. */
  function ostry(u) { return (u || '').replace('/user/categories/thumb/', '/user/categories/orig/'); }

  if (window.matchMedia && !window.matchMedia('(min-width: 992px)').matches) return;
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  var SALE = /akci|zľav|zlav/i, SKIP = /výpredaj|vypredaj/i;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cacheGet(href) { try { return (localStorage.getItem('m2sc:' + href) || '').trim(); } catch (e) { return ''; } }
  function cacheSet(href, v) { try { localStorage.setItem('m2sc:' + href, v); } catch (e) {} }

  function firstProductImage(href, img) {
    fetch(href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var m = html.match(/class="[^"]*\bproducts\b[\s\S]*?<img[^>]+(?:data-src|src)="([^"]+)"/);
      if (m) { cacheSet(href, m[1]); img.src = m[1]; img.classList.remove('is-ph'); }
    }).catch(function () {});
  }

  function build() {
    var li = document.querySelector('#navigation .menu-level-1 > li.ext:not(.nav-manufacturers)');
    var ul2 = li && li.querySelector('ul.menu-level-2');
    var header = document.getElementById('header');
    if (!li || !ul2 || !header || document.getElementById('m3-mega')) return;
    var allHref = li.querySelector('a').getAttribute('href');

    var cats = [], sale = null;
    [].forEach.call(ul2.children, function (it) {
      var a = it.querySelector('a:not(.menu-image)') || it.querySelector('a');
      if (!a) return;
      var name = a.textContent.replace(/\s+/g, ' ').trim(), href = a.getAttribute('href');
      if (/\/znacky\/$/.test(href)) return;
      if (SALE.test(name)) { if (!sale) sale = { name: name, href: href }; return; }
      if (SKIP.test(name)) return;
      var img = it.querySelector('img');
      var src = ostry(img && (img.getAttribute('data-src') || img.getAttribute('src')) || '');
      var subs = [].map.call(it.querySelectorAll('ul.menu-level-3 > li > a'), function (s) {
        return { name: s.textContent.replace(/\s+/g, ' ').trim(), href: s.getAttribute('href') };
      });
      cats.push({ name: name, href: href, img: /banner-biela/.test(src) ? '' : src, subs: subs });
    });
    if (!cats.length) return;

    /* značky, ktoré nemajú v Shoptete nahraté logo – berieme ho z našich assets */
    var NASE_LOGA = { '/znacka/gefu/': 'brands-gefu.png', '/znacka/omada/': 'brands-omada.png' };
    var LOGA_URL = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@ea9c6441f95b3d412539f6c09c9945121c39c4ac/assets/';
    var brands = [].map.call(document.querySelectorAll('#navigation li.nav-manufacturers ul > li > a'), function (a) {
      var img = a.querySelector('img');
      var name = (a.getAttribute('title') || a.textContent).replace(/\s+/g, ' ').trim();
      name = name.replace(/^(.+)\1$/, '$1');
      var href = a.getAttribute('href') || '';
      var cesta = href.replace(/^https?:\/\/[^/]+/, '');
      var logo = img ? ostry(img.getAttribute('data-src') || img.getAttribute('src')) : '';
      if (!logo && NASE_LOGA[cesta]) logo = LOGA_URL + NASE_LOGA[cesta];
      return { name: name, href: href, logo: logo };
    }).filter(function (b) { return !/\/znacka\/?$/.test(b.href); });

    var h = '<div class="m3m-in"><ul class="m3m-cats">';
    cats.forEach(function (c, i) {
      h += '<li><a href="' + esc(c.href) + '" data-i="' + i + '"' + (i === 0 ? ' class="is-on"' : '') + '><span class="mc-l">' +
        '<img class="mc-img' + (c.img || cacheGet(c.href) ? '' : ' is-ph') + '" src="' + esc(c.img || cacheGet(c.href) || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=') + '" alt="" loading="lazy">' +
        esc(c.name) + '</span>' + CHEV + '</a></li>';
    });
    if (sale) h += '<li class="m3m-sep"><a class="m3m-sale" href="' + esc(sale.href) + '">Akcie a zľavy</a></li>';
    h += '<li' + (sale ? '' : ' class="m3m-sep"') + '><a class="m3m-allp" href="' + esc(allHref) + '">Všetky produkty</a></li></ul><div class="m3m-subs">';
    cats.forEach(function (c, i) {
      h += '<div class="m3m-sub" data-i="' + i + '"' + (i ? ' hidden' : '') + '><p class="m3m-h">' + esc(c.name) + '</p><ul>';
      c.subs.forEach(function (s) { h += '<li><a href="' + esc(s.href) + '">' + esc(s.name) + '</a></li>'; });
      h += '</ul><a class="m3m-all" href="' + esc(c.href) + '">Všetko z kategórie ' + esc(c.name) + ' <span aria-hidden="true">→</span></a></div>';
    });
    if (brands.length) {
      h += '<div class="m3m-brands"><p class="m3m-h">Značky</p><div>';
      brands.forEach(function (b) {
        h += b.logo ? '<a class="has-logo" href="' + esc(b.href) + '" aria-label="' + esc(b.name) + '"><img src="' + esc(b.logo) + '" alt="' + esc(b.name) + '" loading="lazy"></a>'
          : '<a href="' + esc(b.href) + '">' + esc(b.name) + '</a>';
      });
      h += '</div></div>';
    }
    // obrázok pri Rituáloch si vyberá Daniel (16. 12. 2026); keď ho bude chcieť
    // zmeniť, stačí prepísať túto adresu
    var promoImg = '/user/documents/upload/Amuse/Desiatnik-RIKKO-azurovy-web-3.jpg';
    h += '</div><a class="m3m-promo" href="' + esc(allHref) + '">' + (promoImg ? '<img src="' + esc(promoImg) + '" alt="" loading="lazy">' : '') +
      '<span><small>Rituály Moje</small><b>Malé rituály, ktoré robia deň krajším</b><em>Objaviť rituály →</em></span></a></div>';

    var panel = document.createElement('div');
    panel.id = 'm3-mega';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Produkty');
    panel.hidden = true;
    panel.innerHTML = h;
    header.appendChild(panel);
    li.classList.add('m3-has-mega');

    var imgsLoaded = false;
    function loadImgs() {
      if (imgsLoaded) return; imgsLoaded = true;
      [].forEach.call(panel.querySelectorAll('.mc-img.is-ph'), function (img) {
        firstProductImage(img.closest('a').getAttribute('href'), img);
      });
    }
    var timer;
    function open() { clearTimeout(timer); if (panel.hidden) { panel.hidden = false; li.classList.add('exp'); li.querySelector('a').setAttribute('aria-expanded', 'true'); loadImgs(); } }
    function close() { timer = setTimeout(function () { panel.hidden = true; li.classList.remove('exp'); li.querySelector('a').setAttribute('aria-expanded', 'false'); }, 150); }
    [li, panel].forEach(function (el) { el.addEventListener('mouseenter', open); el.addEventListener('mouseleave', close); });
    li.querySelector('a').addEventListener('focus', open);
    panel.addEventListener('focusout', function (e) { if (!panel.contains(e.relatedTarget) && !li.contains(e.relatedTarget)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { clearTimeout(timer); panel.hidden = true; li.classList.remove('exp'); } });

    var links = panel.querySelectorAll('.m3m-cats a[data-i]'), subs = panel.querySelectorAll('.m3m-sub');
    function show(i) {
      [].forEach.call(links, function (a) { a.classList.toggle('is-on', a.getAttribute('data-i') === i); });
      [].forEach.call(subs, function (s) { s.hidden = s.getAttribute('data-i') !== i; });
    }
    [].forEach.call(links, function (a) {
      a.addEventListener('mouseenter', function () { show(a.getAttribute('data-i')); });
      a.addEventListener('focus', function () { show(a.getAttribute('data-i')); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
