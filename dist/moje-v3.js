/* =====================================================================
   Prevzaté z vrstvy v2 (dist/moje-v2.js) – časti, ktoré v3 ešte nemá:
   počty a zbaľovanie filtrov, tlačidlo filtrov na mobile, guľôčky farieb,
   menu značiek s logami, fotky a počty podkategórií, pôvodná cena v kartách,
   zlúčený štítok zľavy, hlavička tabuľky v košíku, ostrosť loga.
   Pôvodná hlavička súboru a časti, ktoré v3 nahradil (pätička, newsletter,
   detail produktu, záložky, 404, triedenie, úvodná stránka), sú vynechané.
   ===================================================================== */
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var ASSETS = BASE.replace(/dist\/$/, '') + 'assets/';
  var BRANDS = 'https://cdn.myshoptet.com/usr/www.mojehome.sk/user/categories/thumb/';
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }

  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" fill="#000"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8zM9.7 15V9l5.8 3-5.8 3z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="#000"><path d="M14 8V6c0-.9.6-1.1 1-1.1h2.7V1h-3.8C9.8 1 9 3.9 9 5.8V8H6.5v4H9v11h5V12h3.3l.4-4H14z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#000"/></svg>'
  };

  /* ---------- logo ---------- */
  function headerLogo() {
    var img = document.querySelector('#header .site-name img');
    if (!img || img.dataset.m2) return;
    var probe = new Image();
    probe.onload = function () { img.src = probe.src; img.dataset.m2 = '1'; };
    probe.src = ASSETS + 'logo-bordova.svg';
  }

  /* ---------- pätička ---------- */


  /* ---------- newsletter nad pätičkou ---------- */


  /* ---------- homepage: pásy, dekorácie, značky ---------- */
  var DECO = [
    { file: 'cmaranica-bordova-01.svg', side: 'left' },
    { file: 'cmaranica-zelena-10.svg', side: 'right' },
    { file: 'cmaranica-bordova-13.svg', side: 'left' }
  ];

  /* ---------- v0.3: homepage hero, kategórie, príbeh, značka, blog ---------- */
  var SHOP = 'https://cdn.myshoptet.com/usr/www.mojehome.sk/user/';
  var CATS = [
    ['Skladovanie', '/skladovanie-potravin/', SHOP + 'shop/orig/1654-4_storage-jar-set-web.jpg'],
    ['Varenie', '/kuchynske-pomocky/', SHOP + 'shop/orig/3562_dizajn-bez-nazvu--4.png'],
    ['Na cesty', '/na-cesty/', SHOP + 'shop/orig/4127-5_dopper-termoflasa-580-ml-hneda.jpg'],
    ['Pre deti', '/pre-deti/', SHOP + 'categories/orig/1723_desiatnik-rikko-ruzovy-web_background_removed.png'],
    ['Značky', '/znacky/', ASSETS + 'logo-bordova.svg']
  ];
  function txt(node) { return node ? node.textContent.replace(/\s+/g, ' ').trim() : ''; }
  /* 17. 12. 2026: stavače starej úvodnej stránky (hero z karuselu, kategórie,
     príbeh, pás značky Barebones, nadpis blogu) zmazané – vrstva v3 má vlastnú
     úvodnú stránku a tieto bloky boli na webe neviditeľné. */

  /* ---------- v0.3: kategória ---------- */
  function category() {
    var sb = document.querySelector('.type-category .sidebar-left');
    if (sb) sb.style.setProperty('--m-deco-sidebar', 'url("' + ASSETS + 'cmaranica-bordova-01.svg")');
  }

  /* ---------- v0.3.4: tlačidlo filtrov na mobile ---------- */
  function filtersBtn() {
    if (!document.body.classList.contains('type-category') || document.querySelector('.m-filter-btn')) return;
    var h = document.getElementById('category-header');
    if (!h || !document.querySelector('.filters-wrapper')) return;
    var b = el('button', 'm-filter-btn', 'Filtrovať produkty');
    b.type = 'button';
    var n = document.querySelectorAll('#filters input:checked').length;
    if (n) b.insertAdjacentHTML('beforeend', ' <span>' + n + '</span>');
    b.addEventListener('click', function () { document.body.classList.toggle('m-filters-open'); });
    h.parentNode.insertBefore(b, h.nextSibling);
  }
  document.addEventListener('ShoptetDOMPageContentLoaded', function () { filtersBtn(); mergeFlags(); filtersFigma(); listTotal(); });

  /* ---------- v0.6: filtre podľa Figmy – súčet v nadpise, zbaliť, „Zobraziť viac“ ---------- */
  function filtersFigma() {
    var f = document.getElementById('filters');
    if (!f) return;
    Array.prototype.forEach.call(f.querySelectorAll('.filter-section'), function (sec) {
      if (sec.classList.contains('filter-section-boolean') || sec.classList.contains('filter-section-count')) return;
      var h = sec.querySelector('h4');
      if (!h || h.querySelector('.m-ftoggle')) return;
      var sum = 0;
      Array.prototype.forEach.call(sec.querySelectorAll('.filter-count'), function (c) { sum += parseInt(c.textContent.replace(/\D/g, ''), 10) || 0; });
      if (sum) h.insertAdjacentHTML('beforeend', ' <span class="m-count">(' + sum + ')</span>');
      var tg = el('button', 'm-ftoggle');
      tg.type = 'button';
      tg.setAttribute('aria-label', 'Zbaliť / rozbaliť');
      h.appendChild(tg);
      h.addEventListener('click', function () { sec.classList.toggle('m-closed'); });
      var fs = sec.querySelector('fieldset');
      var items = fs ? fs.querySelectorAll(':scope > div:not(.advanced-filters-wrapper)') : [];
      if (items.length > 5) {
        sec.classList.add('m-short');
        var more = el('button', 'm-more', 'Zobraziť viac');
        more.type = 'button';
        more.addEventListener('click', function () {
          var short = sec.classList.toggle('m-short');
          more.textContent = short ? 'Zobraziť viac' : 'Zobraziť menej';
        });
        fs.appendChild(more);
      }
    });
  }

  /* Shoptet po filtrovaní/triedení prekreslí filtre – doplnky pridáme znova */
  if (window.MutationObserver) {
    var m2Timer;
    new MutationObserver(function () {
      clearTimeout(m2Timer);
      m2Timer = setTimeout(function () { filtersFigma(); listTotal(); filtersBtn(); mergeFlags(); subcatImages(); sortDrop(); sliderLabels(); cardOldPrice(); colorDots(); cartHead(); }, 60);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  /* ---------- v0.9: triedenie ako rozbaľovací panel (otvorí sa hoverom aj klikom, zatvára sa s oneskorením) ---------- */

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.listSorting__controls')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.m-sort.m-open'), function (u) { u.classList.remove('m-open'); });
  });

  /* ---------- v0.9.1: stránka 404 – moderný layout (text a zľavu spravuje Shoptet, JS ich len preusporiada) ---------- */


  /* ---------- v0.9.4: fotky kategórií v mega menu (Shoptet má len biele zástupné obrázky; rovnaká cache ako podkategórie) ---------- */
  function menuImages() {
    Array.prototype.forEach.call(document.querySelectorAll('#header .menu-level-2 > li > a.menu-image img'), function (img) {
      var a = img.closest('a');
      if (a.getAttribute('data-m2i')) return;
      a.setAttribute('data-m2i', '1');
      var src = img.getAttribute('data-src') || img.getAttribute('src') || '';
      if (!/banner-biela/.test(src)) return;
      var key = 'm2sc:' + a.getAttribute('href');
      var set = function (u) { img.removeAttribute('srcset'); img.setAttribute('data-src', u); img.src = u; };
      var c = null;
      try { c = localStorage.getItem(key); } catch (e) {}
      if (c) { set(c); return; }
      if (!window.fetch || !window.DOMParser) return;
      fetch(a.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
        var d = new DOMParser().parseFromString(t, 'text/html');
        var p = d.querySelector('#products .product img') || d.querySelector('.products-page .product img') || d.querySelector('.products .product img');
        if (!p) return;
        var u = p.getAttribute('data-src') || p.getAttribute('src');
        if (!u || /^data:/.test(u)) return;
        try { localStorage.setItem(key, u); } catch (e) {}
        set(u);
      }).catch(function () {});
    });
  }
  /* fotky sa načítajú až pri prvom otvorení menu (z cache hneď) */
  function menuImagesInit() {
    var once = function () { menuImages(); };
    Array.prototype.forEach.call(document.querySelectorAll('#header .menu-level-1 > li.ext'), function (li) {
      li.addEventListener('mouseenter', once);
      li.addEventListener('focusin', once);
    });
  }

  /* ---------- v0.9.5: menu Značky ako dlaždice s logami (logá z kategórií mojehome.sk ako v páse značiek) ---------- */
  function brandMenu() {
    var logos = { amuse: 'logo-amuse-eps-black.png', barebones: 'barebones_logo_web.png', 'day-to-day': 'day-to-day-logo.png', dopper: 'dopper-logo.png', koziol: 'koziol-logo.png', tupperware: 'tupperware-logo.png' };
    var ul = document.querySelector('#header .menu-level-1 > li.nav-manufacturers > .menu-level-2');
    if (!ul || ul.classList.contains('m-brand-menu')) return;
    ul.classList.add('m-brand-menu');
    Array.prototype.forEach.call(ul.children, function (li) {
      var a = li.querySelector('a');
      if (!a) return;
      var m = (a.getAttribute('href') || '').match(/\/znacka\/([^/]+)\//);
      var f = m && logos[m[1]];
      a.insertAdjacentHTML('afterbegin', f ? '<span class="m-bm-logo"><img src="' + BRANDS + f + '" alt="" loading="lazy"></span>' : '<span class="m-bm-logo m-bm-logo--text">' + txt(a) + '</span>');
    });
  }

  /* ---------- v0.9.6: ceny posuvníka nad úchytmi (Figma) – Shoptet ich mení podľa id, presun nevadí ---------- */
  function sliderLabels() {
    Array.prototype.forEach.call(document.querySelectorAll('#filters .slider-wrapper'), function (w) {
      var hs = w.querySelectorAll('.ui-slider-handle');
      var from = w.querySelector('.slider-header .from'), to = w.querySelector('.slider-header .to');
      if (hs.length < 2 || !from || !to) return;
      w.classList.add('m-slider');
      hs[0].appendChild(from);
      hs[1].appendChild(to);
    });
  }

  /* ---------- v0.9.6: počet produktov v dlaždiciach podkategórií (z „Počet položiek“ na stránke kategórie, cache 12 h) ---------- */
  function subcatCounts() {
    var word = function (n) { return n === 1 ? 'produkt' : (n >= 2 && n <= 4 ? 'produkty' : 'produktov'); };
    Array.prototype.forEach.call(document.querySelectorAll('.type-category .subcategories.with-image > li > a'), function (a) {
      if (a.querySelector('.m-sc-count')) return;
      var span = el('span', 'm-sc-count');
      a.appendChild(span);
      var show = function (n) { n = parseInt(n, 10); if (!isNaN(n)) span.textContent = n + ' ' + word(n); };
      var key = 'm2cnt:' + a.getAttribute('href'), c = null;
      try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
      if (c && Date.now() - c.t < 12 * 3600e3) { show(c.n); return; }
      if (!window.fetch || !window.DOMParser) return;
      fetch(a.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
        var d = new DOMParser().parseFromString(t, 'text/html');
        var s = d.querySelector('.listItemsTotal strong');
        var n = s ? parseInt(s.textContent.replace(/\D/g, ''), 10) : NaN;
        if (isNaN(n)) return;
        try { localStorage.setItem(key, JSON.stringify({ n: n, t: Date.now() })); } catch (e) {}
        show(n);
      }).catch(function () {});
    });
  }

  /* „Počet položiek: 147“ */
  function listTotal() {
    Array.prototype.forEach.call(document.querySelectorAll('.listItemsTotal'), function (t) {
      if (t.getAttribute('data-m2')) return;
      var n = t.querySelector('strong');
      if (!n) return;
      t.innerHTML = 'Počet položiek: <strong>' + txt(n) + '</strong>';
      t.setAttribute('data-m2', '1');
    });
  }

  /* ---------- v0.5.3: zľava v jednom štítku s príznakom „Akcia“ ---------- */
  function mergeFlags() {
    Array.prototype.forEach.call(document.querySelectorAll('.flags-extra .flag-discount'), function (d) {
      if (d.getAttribute('data-m2')) return;
      d.setAttribute('data-m2', '1');
      var box = d.closest('.image, .p-image-wrapper, .p-image, .product');
      if (!box) return;
      var act = box.querySelector('.flags-default .flag-action, .flags:not(.flags-extra) .flag-action');
      if (!act && box.classList.contains('p-image-wrapper')) act = document.querySelector('.p-detail-info .flag-action');
      var def = box.querySelector('.flags-default');
      if (act) {
        var s = d.querySelector('.price-save') || d;
        act.insertAdjacentHTML('beforeend', ' <span class="m-save">' + txt(s) + '</span>');
        d.style.display = 'none';
      } else if (def) {
        def.insertBefore(d, def.firstChild);
      }
      var ex = box.querySelector('.flags-extra');
      if (ex && !Array.prototype.some.call(ex.querySelectorAll('.flag'), function (f) { return f.style.display !== 'none'; })) ex.classList.add('m-empty');
    });
  }

  /* ---------- v0.3: detail produktu ---------- */


  /* ---------- v0.7: časť „Starostlivosť“ z popisu ako samostatná záložka ---------- */


  /* ---------- v0.7.6: záložka „Dodatočné parametre“ (z pravého stĺpca popisu) ---------- */


  /* ---------- v0.5: všetky záložky na detaile (Shoptet skrýva „Značka“ do menu) ---------- */
  function tabsFix() {
    var vis = document.getElementById('p-detail-tabs');
    var hid = document.querySelector('.shp-tabs-row .hidden-links');
    if (!vis || !hid) return;
    while (hid.firstElementChild) vis.appendChild(hid.firstElementChild);
  }
  var tabsTimer;
  window.addEventListener('resize', function () { clearTimeout(tabsTimer); tabsTimer = setTimeout(tabsFix, 400); });
  window.addEventListener('load', function () { setTimeout(tabsFix, 300); });

  /* ---------- v0.5: obrázky podkategórií (v Shoptete sú len biele zástupné obrázky) ---------- */
  function subcatImages() {
    var links = document.querySelectorAll('.subcategories li a');
    Array.prototype.forEach.call(links, function (a) {
      var img = a.querySelector('.image img');
      if (!img || !/banner-biela/.test((img.getAttribute('src') || '') + ' ' + (img.getAttribute('data-src') || ''))) return;
      var key = 'm2sc:' + a.getAttribute('href');
      var set = function (u) {
        img.removeAttribute('srcset');
        img.removeAttribute('data-src');
        img.src = u;
        a.classList.add('m-sc-photo');
      };
      var c = null;
      try { c = localStorage.getItem(key); } catch (e) {}
      if (c) { set(c); return; }
      if (!window.fetch || !window.DOMParser) return;
      fetch(a.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
        var d = new DOMParser().parseFromString(t, 'text/html');
        var p = d.querySelector('#products .product img') || d.querySelector('.products-page .product img');
        if (!p) return;
        var u = p.getAttribute('data-src') || p.getAttribute('src');
        if (!u || /^data:/.test(u)) return;
        try { localStorage.setItem(key, u); } catch (e) {}
        set(u);
      }).catch(function () {});
    });
  }

  /* ---------- v1.0: pôvodná cena v kartách – Shoptet ju vo výpise neposiela, berie sa z detailu
     (len akciové karty, až keď sú blízko obrazovky, čítanie HTML sa zastaví hneď za cenou, cache 12 h) ---------- */
  var oldQ = [], oldRun = 0, oldIO = null, oldSeen = window.WeakSet ? new WeakSet() : null, oldBusy = {};
  function oldNum(s) { return parseFloat(String(s).replace(/[^\d,.]/g, '').replace(',', '.')); }
  function oldFetch(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (r) {
      if (!r.body || !window.TextDecoder) return r.text();
      var rd = r.body.getReader(), dec = new TextDecoder(), buf = '';
      function pump() {
        return rd.read().then(function (x) {
          if (x.done) return buf;
          buf += dec.decode(x.value, { stream: true });
          var w = buf.indexOf('p-final-price-wrapper');
          if (w > -1 && buf.length - w > 2500) { rd.cancel(); return buf; }
          return pump();
        });
      }
      return pump();
    }).then(function (t) {
      var m = t.match(/class="price-standard"[^>]*>\s*<span[^>]*>([^<]+)</);
      return m ? m[1].replace(/\s+/g, ' ').trim() : '';
    });
  }
  function oldSet(url, v) {
    if (!v) return;
    Array.prototype.forEach.call(document.querySelectorAll('.products-block .product .p'), function (p) {
      var a = p.querySelector('a.name') || p.querySelector('a.image');
      if (!a || a.getAttribute('href') !== url || p.querySelector('.m-price-old')) return;
      var fin = p.querySelector('.price-final'), pr = p.querySelector('.prices');
      if (!fin || !pr || !(oldNum(v) > oldNum(fin.textContent))) return;
      var s = el('span', 'm-price-old');
      s.textContent = v;
      pr.insertBefore(s, pr.firstChild);
    });
  }
  function oldNext() {
    while (oldRun < 3 && oldQ.length) {
      (function (job) {
        oldRun++;
        oldFetch(job.url).then(function (v) {
          try { localStorage.setItem('m2old:' + job.url, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
          oldSet(job.url, v);
        }).catch(function () {}).then(function () { oldRun--; delete oldBusy[job.url]; oldNext(); });
      })(oldQ.shift());
    }
  }
  function oldQueue(p) {
    var a = p.querySelector('a.name') || p.querySelector('a.image');
    if (!a || !window.fetch) return;
    var url = a.getAttribute('href'), c = null;
    try { c = JSON.parse(localStorage.getItem('m2old:' + url) || 'null'); } catch (e) {}
    if (c && Date.now() - c.t < 432e5) { oldSet(url, c.v); return; }
    if (oldBusy[url]) return;
    oldBusy[url] = 1;
    oldQ.push({ url: url });
    oldNext();
  }
  function cardOldPrice() {
    var cards = document.querySelectorAll('.products-block .product .p');
    if (!cards.length || !oldSeen) return;
    if (!oldIO && window.IntersectionObserver) {
      oldIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { oldIO.unobserve(e.target); oldQueue(e.target); } });
      }, { rootMargin: '400px 0px' });
    }
    Array.prototype.forEach.call(cards, function (p) {
      if (oldSeen.has(p) || !p.querySelector('.prices')) return;
      oldSeen.add(p);
      if (!p.querySelector('.flag-action, .flag-discount') || p.querySelector('.m-price-old')) return;
      if (oldIO) oldIO.observe(p); else oldQueue(p);
    });
  }

  /* ---------- v1.0.2: farby vo filtri ako guľôčky (názov ostáva v title) ---------- */
  var COLORS = {
    'bezova': '#d8c3a0', 'biela': '#ffffff', 'cierna': '#111111', 'modra': '#3a6fd8', 'zelena': '#4f9a5c', 'hneda': '#7a4f2a',
    'ruzova': '#f2a7c3', 'strieborna': 'linear-gradient(135deg, #f4f4f4, #a9a9a9)', 'tyrkysova': '#26b3b0', 'cervena': '#d7262e',
    'koralova': '#f47a63', 'zlata': 'linear-gradient(135deg, #f6dc8a, #b8892b)', 'mentolova': '#a6e3c9', 'bordova': '#81003b',
    'oranzova': '#f28c28', 'seda': '#9b9b9b', 'zlta': '#f5d33a', 'fialova': '#8a5bc4', 'svetlomodra': '#8fc3f2', 'tmavomodra': '#1f3a73',
    'olivova': '#7d8b3a', 'kremova': '#f6efd9', 'transparentna': 'linear-gradient(135deg, #ffffff 45%, #dfe7ec 55%)',
    'vzorovana': 'conic-gradient(#d7262e, #f5d33a, #4f9a5c, #3a6fd8, #8a5bc4, #d7262e)',
    'viacfarebna': 'conic-gradient(#d7262e, #f5d33a, #4f9a5c, #3a6fd8, #8a5bc4, #d7262e)'
  };
  function colorKey(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  }
  function colorDots() {
    Array.prototype.forEach.call(document.querySelectorAll('#filters .filter-section-parametric'), function (sec) {
      var h = sec.querySelector('h4 span') || sec.querySelector('h4');
      if (!h || !/^farb/i.test(h.textContent.trim())) return;
      sec.classList.add('m-colors');
      Array.prototype.forEach.call(sec.querySelectorAll('input[type=checkbox]'), function (inp) {
        var lab = sec.querySelector('label[for="' + inp.id.replace(/"/g, '\\"') + '"]');
        if (!lab || lab.getAttribute('data-m2c')) return;
        var name = inp.value || lab.textContent;
        var c = COLORS[colorKey(name)];
        lab.setAttribute('data-m2c', '1');
        var cnt = lab.querySelector('.filter-count');
        lab.setAttribute('data-tip', name);
        lab.setAttribute('aria-label', name + (cnt ? ' (' + cnt.textContent.trim() + ')' : ''));
        if (c) lab.style.setProperty('--c', c);
      });
    });
  }

  /* ---------- v1.0.7: logo na celé pixely (SVG na polovičnom pixeli sa vykreslí rozmazane) ---------- */
  function logoSnap() {
    var img = document.querySelector('#header .site-name img');
    if (!img || !img.getBoundingClientRect) return;
    img.style.transform = '';
    var r = img.getBoundingClientRect();
    var dx = Math.round(r.left) - r.left, dy = Math.round(r.top) - r.top;
    if (Math.abs(dx) > .01 || Math.abs(dy) > .01) img.style.transform = 'translate(' + dx.toFixed(3) + 'px, ' + dy.toFixed(3) + 'px)';
  }
  var logoTimer;
  window.addEventListener('resize', function () { clearTimeout(logoTimer); logoTimer = setTimeout(logoSnap, 150); });
  window.addEventListener('load', logoSnap);

  /* ---------- v1.1: názvy stĺpcov v košíku (Shoptet tabuľka nemá hlavičku; na mobile sú popisky priamo v bunkách) ---------- */
  function cartHead() {
    Array.prototype.forEach.call(document.querySelectorAll('table.cart-table'), function (t) {
      if (t.querySelector('thead.m-cart-head') || !t.querySelector('tbody tr .p-total')) return;
      var th = el('thead', 'm-cart-head', '<tr><th colspan="2" class="m-ch-name">Produkt</th><th class="m-ch-av">Dostupnosť</th>' +
        '<th class="m-ch-qty">Množstvo</th><th class="m-ch-price">Cena za kus</th><th class="m-ch-total">Spolu</th></tr>');
      t.insertBefore(th, t.firstChild);
    });
  }

  ready(function () {
    document.documentElement.classList.add('m2');
    headerLogo();
    /* 17. 12. 2026: homepage() a homepage2() stavali na úvodnej stránke celú starú
       podobu webu (pásy .m-band, .m-brands, .m-cats, .m-story, .m-spot, hero
       z karuselu, nadpis blogu). Vrstva v3 má vlastnú úvodnú stránku a pôvodný
       obsah Shoptetu je skrytý, takže sa to celé stavalo zbytočne – overené na
       živom webe: .m-band ×3, .m-cats, .m-story, .m-brands mali nulovú veľkosť.
       Funkcie zatiaľ ostávajú v súbore, maže sa až po kontrole. */
    category();
    filtersBtn();
    filtersFigma();
    listTotal();
    subcatImages();
    mergeFlags();
    menuImagesInit();
    brandMenu();
    sliderLabels();
    subcatCounts();
    window.addEventListener('load', subcatImages);
    cardOldPrice();
    colorDots();
    logoSnap();
    cartHead();
    document.documentElement.classList.add('m2-ready');
  });
})();
/* M3F – príznaky, dostupnosť a stavy objednávok podľa návrhu z 18. 12. 2026
   (plátno „Moje – príznaky, dostupnosť a stavy objednávok“).
   Príznaky Shoptetu prichádzajú ako .flag.flag-<kód>: new, tip, action, custom1 (Výpredaj),
   black-friday, discount (percento), poslednych-10-kusov; Darček spoznáme podľa kódu aj názvu. */
window.M3F = window.M3F || (function () {
  var svg = function (d) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var I = {
    star: svg('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'),
    bulb: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
    tag: svg('<path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-8.5 8.5z"/><circle cx="8" cy="8" r="1.5"/>'),
    pct: svg('<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>'),
    bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    gift: svg('<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S10.5 3 8 3.5 7.5 7 12 7zm0 0s1.5-4 4-3.5S16.5 7 12 7z"/>'),
    box: svg('<path d="M21 8l-9-5-9 5 9 5zM3 8v8l9 5 9-5V8M12 13v8"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    card: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>')
  };
  var DRUH = { bf: ['Black Friday', 'bolt'], sale: ['V\u00fdpredaj', 'tag'], action: ['Akcia', 'pct'], 'new': ['Novinka', 'star'], gift: ['Dar\u010dek', 'gift'], tip: ['Tip', 'bulb'], last: ['', 'box'], other: ['', 'tag'] };
  var PORADIE = ['bf', 'sale', 'action', 'new', 'gift', 'tip', 'last', 'other'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var t = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function druh(f) {
    var c = ' ' + (f.className || '') + ' ', s = t(f);
    if (/ flag-discount /.test(c)) return 'disc';
    if (/ flag-freeshipping /.test(c)) return null;
    if (/ flag-black-friday /.test(c) || /black\s*friday/i.test(s)) return 'bf';
    if (/ flag-custom1 /.test(c) || /v\u00fdpredaj/i.test(s)) return 'sale';
    if (/ flag-action /.test(c)) return 'action';
    if (/ flag-new /.test(c)) return 'new';
    if (/ flag-[^ ]*darc/i.test(c) || /dar\u010dek/i.test(s)) return 'gift';
    if (/ flag-tip /.test(c)) return 'tip';
    if (/ flag-poslednych/.test(c)) return 'last';
    return 'other';
  }
  // z kontajnera (karta zoznamu, obrázok detailu) -> { k: [druhy], pct, txt: {druh: text} }
  function read(root) {
    var out = { k: [], pct: 0, txt: {} };
    if (!root) return out;
    [].forEach.call(root.querySelectorAll('.flag'), function (f) {
      var d = druh(f); if (!d) return;
      if (d === 'disc') { var m = t(f).match(/(\d+(?:[.,]\d+)?)\s*%/); if (m) out.pct = Math.round(parseFloat(m[1].replace(',', '.'))); return; }
      if (out.k.indexOf(d) < 0) { out.k.push(d); out.txt[d] = t(f); }
    });
    return out;
  }
  function pill(d, pct, cls, text) {
    var D = DRUH[d] || DRUH.other, label = D[0] || text || '';
    if (!label) return '';
    var p = pct && (d === 'sale' || d === 'action') ? ' <b>\u2212' + pct + ' %</b>' : '';
    return '<span class="' + (cls ? cls + ' ' : '') + 'm3-flag m3-flag--' + d + '">' + I[D[1]] + esc(label) + p + '</span>';
  }
  /* p = dáta karty (p.fl z read(), p.isNew, p.isAction, p.old/p.price, p.pct), o = { max, cls, prednost } */
  function html(p, o) {
    o = o || {};
    var fl = p.fl || { k: [], pct: 0, txt: {} }, k = fl.k.slice();
    if (!p.fl) { if (p.isNew) k.push('new'); if (p.isAction) k.push('action'); }
    var pct = p.old && p.price ? Math.round((1 - p.price / p.old) * 100) : (fl.pct || p.pct || 0);
    if (pct && k.indexOf('sale') < 0 && k.indexOf('action') < 0) k.push('action');
    k.sort(function (a, b) {
      if (o.prednost && a === o.prednost) return -1; if (o.prednost && b === o.prednost) return 1;
      return PORADIE.indexOf(a) - PORADIE.indexOf(b);
    });
    return k.slice(0, o.max || 2).map(function (d) { return pill(d, pct, o.cls, fl.txt[d]); }).join('');
  }
  // príznak Shoptetu na mieste (detail produktu): trieda a ikona
  function ozdob(f) {
    if (f.getAttribute('data-m3f')) return;
    var d = druh(f); f.setAttribute('data-m3f', d || '-');
    if (!d || d === 'disc') return;
    f.classList.add('m3-flag', 'm3-flag--' + d);
    f.insertAdjacentHTML('afterbegin', I[(DRUH[d] || DRUH.other)[1]]);
  }
  // dostupnosť podľa textu: in | supplier | sold | na
  function av(s) {
    s = String(s || '');
    if (/dod\u00e1vate/i.test(s)) return 'supplier';
    if (/vypredan/i.test(s)) return 'sold';
    if (/nedostupn|na dotaz/i.test(s)) return 'na';
    if (/skladom|na sklade|objednan/i.test(s)) return 'in';
    return 'other';
  }
  // stav objednávky podľa textu
  var STAV = { wait: 'clock', paid: 'card', proc: 'box', done: 'check', cancel: 'x' };
  function st(s) {
    s = String(s || '');
    if (/storno/i.test(s)) return 'cancel';
    if (/nevybaven/i.test(s)) return 'wait';
    if (/vybavuje/i.test(s)) return 'proc';
    if (/zaplaten/i.test(s)) return 'paid';
    if (/vybaven|odoslan|doru\u010den/i.test(s)) return 'done';
    return 'wait';
  }
  function ozdobStav(n) {
    if (!n || n.getAttribute('data-st')) return;
    var k = st(t(n)); n.setAttribute('data-st', k);
    n.insertAdjacentHTML('afterbegin', I[STAV[k]]);
  }
  return { read: read, html: html, pill: pill, ozdob: ozdob, av: av, st: st, ozdobStav: ozdobStav, I: I };
})();

/* M3home(cb): zavolá cb(MojeHome), keď sú k dispozícii pomocníci z v3-uvod.js
   (detail, adCard, listing, carousels). v3-uvod.js je vo vrstve stránky, ktorá
   sa môže načítať až po spustení modulov z jadra – preto čakáme (najviac ~8 s). */
window.M3home = window.M3home || function (cb) {
  var n = 0;
  (function skus() {
    var M = window.MojeHome;
    if (M && M.detail && M.adCard) { cb(M); return; }
    if (n++ < 80) setTimeout(skus, 100);
  })();
};

/* =====================================================================
   v3.42 – obsah úvodnej stránky z administrácie
   Dáta sa berú z textu úvodnej stránky (Vzhľad a obsah → Úvodná stránka),
   kde sú tabuľky pod nadpismi Hero, Rituály, Prečo Moje. Keď tabuľka chýba
   alebo je prázdna, použijú sa predvolené hodnoty z kódu (v3-uvod.js).
   Text úvodnej stránky sa na webe nezobrazuje, slúži len ako obsah.
   ===================================================================== */
(function () {
  'use strict';
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var key = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''); };

  // z bunky vezmeme obrázok, odkaz alebo text
  function cell(td) {
    if (!td) return '';
    var img = td.querySelector('img');
    if (img) return (img.getAttribute('data-src') || img.getAttribute('src') || '').trim();
    var a = td.querySelector('a');
    if (a && !txt(td)) return a.getAttribute('href') || '';
    return txt(td);
  }
  // viac hodnôt v jednej bunke (odkazy na produkty)
  function list(td) {
    if (!td) return [];
    var as = $$('a', td);
    if (as.length) return as.map(function (a) { return [a.getAttribute('href'), txt(a)]; });
    return txt(td).split(/[;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return [s, '']; });
  }

  function table(host, name) {
    var want = key(name);
    var heads = $$('h1, h2, h3, h4, p > strong, strong', host);
    for (var i = 0; i < heads.length; i++) {
      if (key(txt(heads[i])) !== want) continue;
      var n = heads[i].closest('p') || heads[i];
      while (n && n !== host) {
        var sib = n.nextElementSibling;
        while (sib) { if (sib.tagName === 'TABLE') return sib; if (/^H[1-4]$/.test(sib.tagName)) break; sib = sib.nextElementSibling; }
        n = n.parentNode;
      }
    }
    return null;
  }

  function rows(tb) {
    if (!tb) return [];
    var trs = $$('tr', tb); if (trs.length < 2) return [];
    var cols = $$('th, td', trs[0]).map(function (c) { return key(txt(c)); });
    return trs.slice(1).map(function (tr) {
      var tds = $$('td, th', tr), o = { _td: {} };
      cols.forEach(function (c, i) { if (c) { o[c] = cell(tds[i]); o._td[c] = tds[i]; } });
      return o;
    }).filter(function (o) { return Object.keys(o).some(function (k) { return k !== '_td' && o[k]; }); });
  }

  function hero(host) {
    return rows(table(host, 'Hero')).map(function (r) {
      var p = list(r._td['produkt'])[0];
      var cislo = function (v) { var n = parseFloat(String(v || '').replace(',', '.')); return isNaN(n) ? null : n; };
      var s = {
        img: r['obrazok'] || '', url: r['obrazok'] || '',
        photo: key(r['typ']) === 'foto',
        chip: r['stitok'] || '', title: r['nadpis'] || '', text: r['text'] || '',
        cta: r['tlacidlo'] || 'Pozrieť produkt', href: r['odkaz'] || '',
        bg: r['farba'] || '', ritual: key(r['ritual'] || '') || null
      };
      var zob = key(r['zobrazit'] || r['zobrazit'] || '');
      s._skryt = zob === 'nie' || zob === '0' || zob === 'skryt' || zob === 'skryte' || zob === 'vypnute';
      var vyrez = r['vyrezproduktu'] || r['vyrez'] || '';
      var logo = r['logo'] || '';
      var vel = cislo(r['velkost']), nak = cislo(r['naklonenie']);
      if (!s.img && vyrez) { s.img = vyrez; s.url = vyrez; }
      if (vel !== null) s.scale = vel;
      if (nak !== null) s.tilt = nak;
      if (p && p[0]) {
        if (s.photo || vyrez) s.product = { p: p, img: vyrez, brand: logo };
        else s.p = p;
      }
      if (logo && !(p && p[0] && (s.photo || vyrez))) s.brand = logo;
      return s;
    }).filter(function (s) { return (s.title || s.img) && !s._skryt; });
  }

  function ritualy(host) {
    return rows(table(host, 'Rituály')).map(function (r) {
      return {
        key: key(r['kratkynazov'] || r['nazov']), name: r['nazov'] || '', short: r['kratkynazov'] || r['nazov'] || '',
        photo: r['obrazok'] || '', pos: r['vyrez'] || 'center', bg: r['farba'] || '#f8cfae',
        text: r['text'] || '', products: list(r._td['produkty'])
      };
    }).filter(function (r) { return r.name; });
  }

  function preco(host) {
    return rows(table(host, 'Prečo Moje')).map(function (r) {
      return [r['ikona'] || '', r['nadpis'] || '', r['text'] || ''];
    }).filter(function (r) { return r[1]; });
  }

  function start() {
    var host = document.querySelector('.welcome, .welcome-wrapper');
    var o = { hero: [], ritualy: [], preco: [] };
    if (host) {
      try { o.hero = hero(host); } catch (e) {}
      try { o.ritualy = ritualy(host); } catch (e) {}
      try { o.preco = preco(host); } catch (e) {}
    }
    window.MojeObsah = o;
  }
  start();
})();

/* =====================================================================
   v3.1 – horná lišta a hlavička podľa prototypu (fintula/mojehome-web)
   Texty hornej lišty ostávajú v administrácii Shoptetu (.top-info-bar);
   skript len odstráni emoji, doplní ikony prototypu a odkazy na stránky, ktoré existujú.
   ===================================================================== */
(function () {
  'use strict';
  var SVG = {
    truck: '<svg class="m3-ti-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    back: '<svg class="m3-ti-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    eu: '<svg class="m3-ti-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="20" cy="12" r="1.25"/><circle cx="18.93" cy="16" r="1.25"/><circle cx="16" cy="18.93" r="1.25"/><circle cx="12" cy="20" r="1.25"/><circle cx="8" cy="18.93" r="1.25"/><circle cx="5.07" cy="16" r="1.25"/><circle cx="4" cy="12" r="1.25"/><circle cx="5.07" cy="8" r="1.25"/><circle cx="8" cy="5.07" r="1.25"/><circle cx="12" cy="4" r="1.25"/><circle cx="16" cy="5.07" r="1.25"/><circle cx="18.93" cy="8" r="1.25"/></svg>',
    check: '<svg class="m3-ti-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    srdce: '<svg class="m3-ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/></svg>',
    cart: '<svg class="m3-ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/></svg>'
  };

  function findHref(re) {
    var links = document.querySelectorAll('footer a[href], .top-navigation-bar a[href], #footer a[href]');
    for (var i = 0; i < links.length; i++) if (re.test(links[i].textContent)) return links[i].getAttribute('href');
    return null;
  }

  function topBar() {
    var bar = document.querySelector('.top-info-bar');
    if (!bar || bar.getAttribute('data-m3')) return;
    bar.setAttribute('data-m3', '1');
    /* Dočasný oznam (napr. termín doručenia do Vianoc) sa po svojom termíne sám
       vráti na pôvodný text – aby na webe neostala neplatná informácia.
       V Záhlaví: <span data-m3-do="2026-12-21T12:00" data-m3-potom="…">…</span>
       Čas bez zóny berieme ako stredoeurópsky zimný (+01:00). */
    [].slice.call(bar.querySelectorAll('[data-m3-do]')).forEach(function (el) {
      var kedy = el.getAttribute('data-m3-do'), potom = el.getAttribute('data-m3-potom');
      if (!kedy || !potom) return;
      if (!/[+-]\d\d:?\d\d$|Z$/.test(kedy)) kedy += (/:\d\d:\d\d$/.test(kedy) ? '' : ':00') + '+01:00';
      var t = new Date(kedy);
      if (isNaN(t.getTime())) return;
      if (Date.now() > t.getTime()) el.textContent = potom;
    });
    var items = [].slice.call(bar.children);
    items.forEach(function (el) {
      var text = el.textContent.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}️‍]/gu, '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      var ico = /doprav|doruč|packet|vianoc/i.test(text) ? SVG.truck : /vráten|vraten|vrátenie/i.test(text) ? SVG.back : /európ|europ|\bEU\b/i.test(text) ? SVG.eu : SVG.check;
      var href = el.tagName === 'A' ? el.getAttribute('href')
        : /doprav/i.test(text) ? findHref(/doprava/i)
        : /vráten/i.test(text) ? findHref(/vrátenie|vrátenie tovaru/i) : null;
      var node = document.createElement(href ? 'a' : 'span');
      if (href) node.href = href;
      node.innerHTML = ico;
      node.appendChild(document.createTextNode(' ' + text));
      bar.replaceChild(node, el);
    });
  }

  /* Shoptet nemá na tele triedu pre prihláseného zákazníka. Spoľahlivý príznak:
     prihlásenému nevykresľuje prihlasovací formulár v hlavičke a window.shoptet.customer
     má údaje. Pozor: admin-logged je prihlásenie do administrácie, nie zákazník. */
  function prihlaseny() {
    try {
      var c = window.shoptet && window.shoptet.customer;
      if (c && (c.email || c.guid || c.customerId || c.id)) return true;
    } catch (e) {}
    if (document.querySelector('a[data-testid="headerSignout"], a[href="/logout/"]')) return true;
    if (document.querySelector('#login form.login-form, .user-action-login form')) return false;
    return document.body.classList.contains('logged-in') || document.body.classList.contains('user-logged');
  }
  window.MojeHome = window.MojeHome || {};
  window.MojeHome.prihlaseny = prihlaseny;

  function headerTools() {
    var box = document.querySelector('#header .navigation-buttons');
    if (!box) return;
    var cart = box.querySelector('a.cart-count');
    if (!box.querySelector('.m3-acc')) {
      var acc = document.createElement('a');
      acc.className = 'm3-ico m3-acc';
      acc.href = prihlaseny() ? '/klient/' : '/login/';
      acc.setAttribute('aria-label', 'Účet');
      acc.title = 'Účet';
      acc.innerHTML = SVG.user + '<span class="m3-chev">' + SVG.chev + '</span>';
      box.insertBefore(acc, cart || null);
    }
    if (cart && !cart.querySelector('.m3-ico-svg')) cart.insertAdjacentHTML('afterbegin', SVG.cart);
    oblubene(box);
  }

  /* Obľúbené: doplnok dkLab si do .navigation-buttons vloží vlastný odkaz bez ikony.
     Necháme jeho prvok aj jeho obsluhu, len mu dáme vzhľad ostatných ikon hlavičky
     a počítadlo ako v prototype. Poradie: obľúbené → účet → košík. */
  function oblubene(box) {
    var a = box.querySelector('#dkLabFavHeaderIconBtn, .dkLabFavHeaderIconBtn');
    if (!a) return;
    if (!a.querySelector('.m3-ico-svg')) {
      var pocet = a.textContent.trim();
      a.innerHTML = SVG.srdce + '<span class="m3-fav-pocet" data-n="' + (pocet || '0') + '">' + (pocet || '0') + '</span>';
    }
    a.classList.add('m3-ico', 'm3-fav');
    a.title = 'Obľúbené';
    var wrap = a.closest('.dkLabFavHeaderWrapper') || a;
    var acc = box.querySelector('.m3-acc');
    if (acc && wrap.nextElementSibling !== acc) box.insertBefore(wrap, acc);
  }

  /* doplnok prepisuje počet do odkazu ako holý text – prepíšeme ho späť do bublinky */
  function pocetObnov() {
    var a = document.querySelector('#dkLabFavHeaderIconBtn');
    if (!a) return;
    var b = a.querySelector('.m3-fav-pocet');
    if (!b) return;
    var holy = '';
    [].forEach.call(a.childNodes, function (n) { if (n.nodeType === 3) { holy += n.nodeValue.trim(); n.nodeValue = ''; } });
    if (holy) { b.textContent = holy; b.setAttribute('data-n', holy); }
    a.classList.toggle('is-on', (b.textContent || '0').trim() !== '0');
  }

  // marketingové písmo Neulis Alt Bold (data URI CSS v Správcovi súborov, nie vo verejnom repozitári – licencia)
  // 17. 12.: Záhlavie už načítava /Fonts/Neulis/moje-neulis-alt.css, takže sme ten istý
  // súbor sťahovali dvakrát (2× 23 kB na každej stránke). Dopĺňame ho len vtedy, keď chýba.
  (function () {
    if (document.getElementById('m3-neulis-alt')) return;
    if (document.querySelector('link[href*="neulis-alt" i]')) return;
    var l = document.createElement('link');
    l.id = 'm3-neulis-alt'; l.rel = 'stylesheet'; l.href = '/user/documents/upload/Fonts/moje-neulis-alt.css';
    (document.head || document.documentElement).appendChild(l);
  })();

  /* Pri užšej obrazovke sa do riadku nezmestia všetky položky menu.
     Shoptetovo „Viac“ nepoužívame (skryté v CSS) – položky, ktoré sa
     nezmestia, skryjeme; celá ponuka je v megamenu. */
  var poslednyBeh = 0;
  function viac() {
    var riadok = document.querySelector('#header nav#navigation .menu-level-1');
    if (!riadok || window.innerWidth < 992) return;

    [].forEach.call(riadok.children, function (li) { li.classList.remove('m3-row-skryt'); });

    var strop = 10;
    while (riadok.scrollWidth > riadok.clientWidth + 1 && strop--) {
      var vidne = [].filter.call(riadok.children, function (li) { return !li.classList.contains('m3-row-skryt'); });
      if (vidne.length <= 1) break;
      vidne[vidne.length - 1].classList.add('m3-row-skryt');
    }
    poslednyBeh = Date.now();
  }

  function run() {
    topBar(); headerTools(); viac();
    var box = document.querySelector('#header .navigation-buttons');
    // Shoptet po zmene košíka prekreslí odkaz košíka – ikonu a účet doplniť znova
    if (box && window.MutationObserver) new MutationObserver(function () { headerTools(); pocetObnov(); }).observe(box, { childList: true, subtree: true });
    [300, 1200, 3000].forEach(function (ms) { setTimeout(function () { headerTools(); pocetObnov(); viac(); }, ms); });
    var nav = document.querySelector('#header nav#navigation .menu-level-1');
    if (nav && window.MutationObserver) new MutationObserver(function () { if (Date.now() - poslednyBeh > 300) viac(); }).observe(nav, { attributes: true, attributeFilter: ['class'], subtree: true });
    var cas = null;
    window.addEventListener('resize', function () {
      clearTimeout(cas);
      cas = setTimeout(function () { viac(); setTimeout(viac, 400); }, 150);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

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

/* =====================================================================
   v3.3 – menu Značky a menu účtu podľa prototypu.
   Značky: z menu Shoptetu (li.nav-manufacturers); krátke popisy sú zatiaľ z prototypu
   (POPISY), „Značka mesiaca“ je zástupná – obsah sa doplní v administrácii.
   ===================================================================== */
(function () {
  'use strict';
  /* Shoptet má obrázky kategórií v dvoch veľkostiach: thumb je vždy 140x100,
     orig je to, čo sa nahralo. Karty ich zväčšujú, preto berieme orig. */
  function ostry(u) { return (u || '').replace('/user/categories/thumb/', '/user/categories/orig/'); }

  if (window.matchMedia && !window.matchMedia('(min-width: 992px)').matches) return;
  var POPISY = {
    'koziol': 'Nemecký dizajn z recyklovateľných materiálov',
    'tupperware': 'Dózy a pomocníci do kuchyne',
    'amuse': 'Obedáre a misy na každý deň',
    'day to day': 'Belgické dózy do chladničky a mrazničky',
    'dopper': 'Fľaše na vodu bez jednorazového plastu',
    '82 book': 'Ilustrované knihy pre deti aj dospelých',
    'barebones': 'Outdoor a varenie na ohni',
    'gefu': 'Nemecké kuchynské pomôcky z nerezu',
    'omada': 'Talianske dózy a riad z biokompozitu'
  };
  var PORADIE = ['koziol', 'tupperware', 'amuse', 'day to day', 'dopper', '82 book', 'barebones', 'gefu', 'omada'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cacheGet(href) { try { return (localStorage.getItem('m2sc:' + href) || '').trim(); } catch (e) { return ''; } }
  function cacheSet(href, v) { try { localStorage.setItem('m2sc:' + href, v); } catch (e) {} }
  function firstImage(href, cb) {
    var c = cacheGet(href); if (c) return cb(c);
    fetch(href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var m = html.match(/class="[^"]*\bproducts\b[\s\S]*?<img[^>]+(?:data-src|src)="([^"]+)"/);
      if (m) { cacheSet(href, m[1]); cb(m[1]); }
    }).catch(function () {});
  }

  function hover(trigger, panel, onOpen) {
    var timer;
    function open() { clearTimeout(timer); if (panel.hidden) { panel.hidden = false; trigger.classList.add('exp', 'is-open'); if (onOpen) onOpen(); } }
    function close() { timer = setTimeout(function () { panel.hidden = true; trigger.classList.remove('exp', 'is-open'); }, 150); }
    [trigger, panel].forEach(function (el) { el.addEventListener('mouseenter', open); el.addEventListener('mouseleave', close); });
    var a = trigger.tagName === 'A' ? trigger : trigger.querySelector('a');
    if (a) a.addEventListener('focus', open);
    panel.addEventListener('focusout', function (e) { if (!panel.contains(e.relatedTarget) && !trigger.contains(e.relatedTarget)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { clearTimeout(timer); panel.hidden = true; trigger.classList.remove('exp', 'is-open'); } });
  }

  function brands(header) {
    var li = document.querySelector('#navigation .menu-level-1 > li.nav-manufacturers');
    if (!li || document.getElementById('m3-brands')) return;
    var list = [].map.call(li.querySelectorAll('ul > li > a'), function (a) {
      var img = a.querySelector('img');
      var name = a.textContent.replace(/\s+/g, ' ').trim().replace(/^(.+)\1$/, '$1');
      return { name: name, key: name.toLowerCase(), href: a.getAttribute('href'), logo: img ? ostry(img.getAttribute('src')) : '' };
    }).filter(function (b) { return !/\/znacka\/?$/.test(b.href); });
    if (!list.length) return;
    list.sort(function (a, b) {
      var ia = PORADIE.indexOf(a.key), ib = PORADIE.indexOf(b.key);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    var month = list.filter(function (b) { return b.key === 'dopper'; })[0] || list[0];
    var h = '<div class="m3b-in"><div class="m3b-list"><p class="m3m-h">Všetky značky</p><ul>';
    list.forEach(function (b) {
      h += '<li><a href="' + esc(b.href) + '"><span class="mb-logo">' +
        (b.logo ? '<img src="' + esc(b.logo) + '" alt="' + esc(b.name) + '" loading="lazy">' : '<b>' + esc(b.name) + '</b>') +
        '</span>' + (POPISY[b.key] ? '<small>' + esc(POPISY[b.key]) + '</small>' : '') + '</a></li>';
    });
    h += '</ul></div><a class="m3m-promo" href="' + esc(month.href) + '"><span><small>Značka mesiaca</small><b>' +
      esc(month.key === 'dopper' ? 'Dopper: fľaše, ktoré vydržia roky' : month.name) + '</b><em>Pozrieť produkty →</em></span></a></div>';
    var panel = document.createElement('div');
    panel.id = 'm3-brands'; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Značky'); panel.hidden = true;
    panel.innerHTML = h;
    header.appendChild(panel);
    li.classList.add('m3-has-brands');
    /* Fotka dlaždice „Značka mesiaca“ je daná (Daniel, 16. 12. 2026). Predtým sa
       brala prvá fotka produktu z kategórie, čo vyzeralo náhodne. Keď sa značka
       mesiaca zmení, stačí prepísať PROMO_FOTO (alebo ju nastaviť cez banner,
       ktorý to vie prepísať – pozri v3-bannery.js). */
    var PROMO_FOTO = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@10ed3757d16ec6544e4baa949f34c51964c2926d/assets/mega-dopper.jpg';
    var loaded = false;
    hover(li, panel, function () {
      if (loaded) return; loaded = true;
      var promo = panel.querySelector('.m3m-promo');
      if (!promo || promo.querySelector('img')) return;
      if (month.key === 'dopper') {
        promo.insertAdjacentHTML('afterbegin', '<img src="' + esc(PROMO_FOTO) + '" alt="" loading="lazy" decoding="async">');
        return;
      }
      firstImage(month.href, function (src) {
        if (!promo.querySelector('img')) promo.insertAdjacentHTML('afterbegin', '<img src="' + esc(src) + '" alt="" loading="lazy">');
      });
    });
  }

  function account(header) {
    var trg = document.querySelector('#header .m3-acc');
    if (!trg || document.getElementById('m3-acc')) return;
    var logged = window.MojeHome && window.MojeHome.prihlaseny ? window.MojeHome.prihlaseny() : false;
    var h = '<div class="acc-in">' + (logged
      ? '<p class="acc-h">Môj účet</p><a class="acc-btn" href="/klient/">Prehľad účtu</a>'
      : '<p class="acc-h">Vitajte v Moje</p><p class="acc-p">Prihláste sa a majte prehľad o objednávkach, obľúbených produktoch a vrátení tovaru.</p>' +
        '<a class="acc-btn" href="/login/">Prihlásiť sa</a><p class="acc-reg">Ešte nemáte účet? <a href="/registracia/">Zaregistrujte sa</a></p>') +
      '<ul class="acc-links"><li><a href="/klient/objednavky/">Moje objednávky</a></li><li><a href="/klient/">Adresy a osobné údaje</a></li>' +
      '<li><a href="/oblubene/">Obľúbené</a></li>' + (logged ? '<li><a href="/logout/" rel="nofollow">Odhlásiť sa</a></li>' : '') + '</ul></div>';
    var panel = document.createElement('div');
    panel.id = 'm3-acc'; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Môj účet'); panel.hidden = true;
    panel.innerHTML = h;
    header.appendChild(panel);
    trg.setAttribute('aria-haspopup', 'true');
    hover(trg, panel);
  }

  function run() {
    var header = document.getElementById('header');
    if (!header) return;
    brands(header);
    account(header);
  }
  // ikonu účtu vkladá v3-hlavicka.js – spustiť až po nej
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
})();

/* =====================================================================
   v3.3 – mobilná hlavička a bočné menu podľa prototypu (#menu.drawer v prototype)
   Tlačidlá lupa a menu sa vkladajú do hlavičky (na desktope skryté cez CSS).
   Bočné menu sa skladá z menu Shoptetu – kategórie, podkategórie a značky sa menia v administrácii.
   ===================================================================== */
(function () {
  'use strict';
  var I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };
  var SALE = /akci|zľav|zlav/i, SKIP = /výpredaj|vypredaj/i;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cacheGet(href) { try { return (localStorage.getItem('m2sc:' + href) || '').trim(); } catch (e) { return ''; } }
  function txt(a) { return a.textContent.replace(/\s+/g, ' ').trim(); }

  function data() {
    var li = document.querySelector('#navigation .menu-level-1 > li.ext:not(.nav-manufacturers)');
    var ul2 = li && li.querySelector('ul.menu-level-2');
    var d = { all: li ? li.querySelector('a').getAttribute('href') : '/', cats: [], sale: null, brands: [] };
    if (ul2) [].forEach.call(ul2.children, function (it) {
      var a = it.querySelector('a:not(.menu-image)') || it.querySelector('a');
      if (!a) return;
      var name = txt(a), href = a.getAttribute('href');
      if (/\/znacky\/$/.test(href)) return;
      if (SALE.test(name)) { if (!d.sale) d.sale = href; return; }
      if (SKIP.test(name)) return;
      d.cats.push({ name: name, href: href, subs: [].map.call(it.querySelectorAll('ul.menu-level-3 > li > a'), function (s) { return { name: txt(s), href: s.getAttribute('href') }; }) });
    });
    d.brands = [].map.call(document.querySelectorAll('#navigation li.nav-manufacturers ul > li > a'), function (a) {
      var img = a.querySelector('img');
      return { name: txt(a).replace(/^(.+)\1$/, '$1'), href: a.getAttribute('href'), logo: img ? img.getAttribute('src') : '' };
    }).filter(function (b) { return !/\/znacka\/?$/.test(b.href); });
    return d;
  }

  function linkFrom(re) {
    var links = document.querySelectorAll('footer a[href], .top-navigation-bar a[href], #footer a[href]');
    for (var i = 0; i < links.length; i++) if (re.test(links[i].textContent)) return links[i].getAttribute('href');
    return null;
  }

  function buildMenu() {
    if (document.getElementById('m3-menu')) return;
    var d = data();
    var logo = document.querySelector('#header .site-name img');
    var back = function (to) { return '<button type="button" class="mp-back" data-back="' + to + '">' + I.chev + '<span>Späť</span></button>'; };
    var h = '<div class="m3d-head"><a href="/" aria-label="Moje – domov">' + (logo ? '<img src="' + esc(logo.getAttribute('src')) + '" alt="Moje">' : 'Moje') +
      '</a><button type="button" class="m3d-close" aria-label="Zavrieť menu">' + I.close + '</button></div><div class="m3d-body">';
    // prvá obrazovka
    h += '<section class="mp is-on" data-panel="root" aria-label="Menu"><nav class="mp-list">' +
      '<a href="' + esc(d.all) + '" data-go="products"><span>Produkty</span>' + I.chev + '</a>' +
      (d.brands.length ? '<a href="/znacka/" data-go="brands"><span>Značky</span>' + I.chev + '</a>' : '') +
      (d.sale ? '<a href="' + esc(d.sale) + '" class="mp-sale"><span>Akcie a zľavy</span></a>' : '') + '</nav><ul class="mp-small">' +
      '<li><a href="/login/" data-go="account">Môj účet</a></li>';
    var doprava = linkFrom(/doprava/i), kontakt = linkFrom(/kontakt/i);
    if (doprava) h += '<li><a href="' + esc(doprava) + '">Doprava a platba</a></li>';
    h += '<li><a href="/obchodne-podmienky/">Vrátenie tovaru</a></li>';
    if (kontakt) h += '<li><a href="' + esc(kontakt) + '">Kontakt</a></li>';
    var promoImg = '';
    for (var k = 0; k < d.cats.length && !promoImg; k++) promoImg = cacheGet(d.cats[k].href);
    h += '</ul><a class="mp-promo" href="' + esc(d.all) + '">' + (promoImg ? '<img src="' + esc(promoImg) + '" alt="" loading="lazy">' : '') +
      '<span><small>Rituály Moje</small><b>Malé rituály, ktoré robia deň krajším</b><em>Objaviť rituály →</em></span></a></section>';
    // Produkty
    h += '<section class="mp" data-panel="products" aria-label="Produkty">' + back('root') + '<p class="mp-title">Produkty</p><nav class="mp-list">';
    d.cats.forEach(function (c, i) {
      h += '<a href="' + esc(c.href) + '"' + (c.subs.length ? ' data-go="cat-' + i + '"' : '') + '><span>' + esc(c.name) + '</span>' + (c.subs.length ? I.chev : '') + '</a>';
    });
    h += '<a href="' + esc(d.all) + '" class="mp-all"><span>Všetky produkty</span></a></nav></section>';
    d.cats.forEach(function (c, i) {
      if (!c.subs.length) return;
      h += '<section class="mp" data-panel="cat-' + i + '" aria-label="' + esc(c.name) + '">' + back('products') + '<p class="mp-title">' + esc(c.name) + '</p><nav class="mp-list">' +
        '<a href="' + esc(c.href) + '" class="mp-all"><span>Všetko z kategórie ' + esc(c.name) + '</span></a>';
      c.subs.forEach(function (s) { h += '<a href="' + esc(s.href) + '"><span>' + esc(s.name) + '</span></a>'; });
      h += '</nav></section>';
    });
    // Značky
    if (d.brands.length) {
      h += '<section class="mp" data-panel="brands" aria-label="Značky">' + back('root') + '<p class="mp-title">Značky</p><div class="mp-brands">';
      d.brands.forEach(function (b) {
        h += '<a href="' + esc(b.href) + '" aria-label="' + esc(b.name) + '">' + (b.logo ? '<img src="' + esc(b.logo) + '" alt="' + esc(b.name) + '" loading="lazy">' : '<b>' + esc(b.name) + '</b>') + '</a>';
      });
      h += '</div></section>';
    }
    // Môj účet
    var logged = document.body.classList.contains('logged-in');
    h += '<section class="mp" data-panel="account" aria-label="Môj účet">' + back('root') + '<p class="mp-title">Môj účet</p><div class="acc-in">' +
      (logged ? '<a class="acc-btn" href="/klient/">Prehľad účtu</a>'
        : '<p class="acc-p">Prihláste sa a majte prehľad o objednávkach, obľúbených produktoch a vrátení tovaru.</p><a class="acc-btn" href="/login/">Prihlásiť sa</a>' +
          '<p class="acc-reg">Ešte nemáte účet? <a href="/registracia/">Zaregistrujte sa</a></p>') +
      '<ul class="acc-links"><li><a href="/klient/objednavky/">Moje objednávky</a></li><li><a href="/klient/">Adresy a osobné údaje</a></li><li><a href="/obchodne-podmienky/">Vrátenie a reklamácie</a></li>' +
      (logged ? '<li><a href="/logout/">Odhlásiť sa</a></li>' : '') + '</ul></div></section></div>';

    var menu = document.createElement('aside');
    menu.id = 'm3-menu'; menu.setAttribute('aria-label', 'Menu'); menu.setAttribute('aria-hidden', 'true');
    menu.innerHTML = h;
    var bg = document.createElement('div'); bg.id = 'm3-menu-bg';
    document.body.appendChild(menu); document.body.appendChild(bg);

    function go(name) {
      [].forEach.call(menu.querySelectorAll('.mp'), function (p) { p.classList.toggle('is-on', p.getAttribute('data-panel') === name); });
      menu.querySelector('.m3d-body').scrollTop = 0;
    }
    menu.addEventListener('click', function (e) {
      var t = e.target.closest('[data-go],[data-back],.m3d-close');
      if (!t) return;
      if (t.classList.contains('m3d-close')) { close(); return; }
      e.preventDefault();
      go(t.getAttribute('data-go') || t.getAttribute('data-back'));
    });
    bg.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) close(); });
    function close() {
      menu.classList.remove('is-open'); bg.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('m3-menu-open');
      setTimeout(function () { go('root'); }, 300);
    }
    window.m3OpenMenu = function () {
      menu.classList.add('is-open'); bg.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('m3-menu-open');
      var c = menu.querySelector('.m3d-close'); if (c) c.focus();
    };
  }

  function buttons() {
    var box = document.querySelector('#header .navigation-buttons');
    var header = document.getElementById('header');
    if (!box || box.querySelector('.m3-burger')) return;
    var cart = box.querySelector('a.cart-count');
    var s = document.createElement('button');
    s.type = 'button'; s.className = 'm3-ico m3-mob m3-stoggle'; s.setAttribute('aria-label', 'Hľadať'); s.setAttribute('aria-expanded', 'false');
    s.innerHTML = I.search;
    s.addEventListener('click', function () {
      var open = header.classList.toggle('m3-search-open');
      s.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var inp = header.querySelector('.search input.query-input'); if (inp) inp.focus(); }
    });
    box.insertBefore(s, cart || null);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'm3-ico m3-mob m3-burger'; b.setAttribute('aria-label', 'Menu');
    b.innerHTML = I.burger;
    b.addEventListener('click', function () { buildMenu(); window.m3OpenMenu(); });
    box.appendChild(b);
  }

  function run() { buttons(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
})();

/* =====================================================================
   v3.4 – pätička a newsletter podľa prototypu.
   Kategórie berie z hlavného menu Shoptetu, e-mail, telefón a siete z kontaktného boxu Shoptetu.
   Text „o nás“, otváracie hodiny a odkazy stĺpcov Nákup a O nás sú zatiaľ z prototypu (obsah neskôr).
   ===================================================================== */
(function () {
  'use strict';
  var ASSETS = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@8c3741d0a769a6b585fffe7903ee02e9076ea482/assets/';
  var SOC = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v6h4v-6h3l1-4h-4V8.6c0-.4.3-.6 1-.6Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3z"/></svg>'
  };
  var PAY = [
    ['Visa', '<svg viewBox="0 0 80 26"><text x="40" y="21" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic" font-size="23" fill="#1a1f71">VISA</text></svg>'],
    ['Mastercard', '<svg viewBox="0 0 80 50"><circle cx="31" cy="20" r="15" fill="#eb001b"/><circle cx="49" cy="20" r="15" fill="#f79e1b" fill-opacity=".9"/><path d="M40 8a15 15 0 0 1 0 24a15 15 0 0 1 0-24z" fill="#ff5f00"/><text x="40" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#222">mastercard</text></svg>'],
    ['Maestro', '<svg viewBox="0 0 80 50"><circle cx="31" cy="20" r="15" fill="#eb001b"/><circle cx="49" cy="20" r="15" fill="#0099df" fill-opacity=".9"/><path d="M40 8a15 15 0 0 1 0 24a15 15 0 0 1 0-24z" fill="#7375cf"/><text x="40" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#222">maestro</text></svg>'],
    ['Google Pay', '<svg viewBox="0 0 80 32"><text x="4" y="25" font-family="Arial, sans-serif" font-weight="700" font-size="25"><tspan fill="#4285f4">G</tspan></text><text x="27" y="25" font-family="Arial, sans-serif" font-size="25" fill="#3c4043">Pay</text></svg>'],
    ['Apple Pay', '<svg viewBox="0 0 80 32"><path fill="#000" d="M17.6 9.4c-1 1.2-2.6 2.1-4.1 2-.2-1.6.6-3.3 1.5-4.3 1-1.2 2.7-2 4-2.1.2 1.7-.5 3.3-1.4 4.4zm1.4 2.2c-2.3-.1-4.2 1.3-5.3 1.3-1.1 0-2.7-1.3-4.5-1.2-2.3 0-4.5 1.4-5.7 3.5-2.4 4.2-.6 10.4 1.7 13.8 1.1 1.7 2.5 3.5 4.3 3.4 1.7-.1 2.4-1.1 4.4-1.1 2.1 0 2.6 1.1 4.5 1.1 1.9 0 3-1.7 4.1-3.4 1.3-1.9 1.8-3.7 1.8-3.8 0 0-3.6-1.4-3.6-5.5 0-3.4 2.8-5.1 3-5.2-1.6-2.4-4.1-2.7-4.7-2.9z" transform="scale(.82) translate(0 2)"/><text x="25" y="24" font-family="-apple-system, Helvetica, Arial, sans-serif" font-weight="500" font-size="22" fill="#000">Pay</text></svg>'],
  ];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(a) { return a.textContent.replace(/\s+/g, ' ').trim(); }
  function li(name, href) { return '<li><a href="' + esc(href) + '">' + esc(name) + '</a></li>'; }

  // malé logo v spodnom riadku pätičky (Shoptet mu vnucuje inline štýl, CSS naň nestačí)
  function signature() {
    var sig = document.querySelector('#footer #signature');
    if (sig) sig.remove();
  }

  function footer() {
    var f = document.getElementById('footer');
    /* Košík a pokladňa: Shoptet v procese objednávky pätičku vôbec neposiela.
       Postavíme prázdnu kostru s rovnakými triedami a naplníme ju tým istým kódom. */
    if (!f && document.body.classList.contains('ordering-process')) {
      var ow = document.querySelector('.overall-wrapper');
      if (ow) {
        f = document.createElement('footer');
        f.id = 'footer'; f.className = 'footer m3-footer-own';
        f.innerHTML = '<div class="container footer-rows"></div>';
        ow.appendChild(f);
      }
    }
    var rows = f && f.querySelector('.footer-rows');
    if (!rows || rows.querySelector('.m3-fgrid')) return;
    var box = f.querySelector('.contact-box');
    var pick = function (sel) { var a = (box && box.querySelector(sel)) || f.querySelector(sel) || document.querySelector(sel); return a ? a.getAttribute('href') : null; };
    var mail = (box && box.querySelector('a[href^="mailto:"]')) || f.querySelector('a[href^="mailto:"]');
    var tel = (box && box.querySelector('a[href^="tel:"]')) || f.querySelector('a[href^="tel:"]');
    var socials = [['instagram', pick('[data-testid=contactboxInstagram]') || pick('a[href*="instagram.com"]'), 'Instagram'],
      ['facebook', pick('[data-testid=contactboxFacebook]') || pick('a[href*="facebook.com"]'), 'Facebook'],
      ['youtube', pick('[data-testid=contactboxYoutube]') || pick('a[href*="youtube.com"]'), 'YouTube']].map(function (s) {
      // v košíku a pokladni Shoptet kontaktný box neposiela
      var DEF = { instagram: 'https://www.instagram.com/mojehome.sk/', facebook: 'https://www.facebook.com/mojehome.sk', youtube: 'https://www.youtube.com/@mojehome' };
      if (!s[1] && f.classList.contains('m3-footer-own')) s[1] = DEF[s[0]];
      return s;
    }).filter(function (s) { return s[1]; });
    var cats = [].map.call(document.querySelectorAll('#navigation .menu-level-1 > li:not(.ext) > a'), function (a) {
      return [txt(a), a.getAttribute('href')];
    }).filter(function (c) { return c[0] && !/akci|zľav|výpredaj/i.test(c[0]); });
    if (!mail) { mail = document.createElement('a'); mail.href = 'mailto:ahoj@mojehome.sk'; }
    if (!tel) { tel = document.createElement('a'); tel.href = 'tel:+421911449187'; tel.textContent = '+421 911 449 187'; }

    var h = '<div class="m3-fgrid"><div><p class="m3-about">Veríme, že k dobrému životu netreba veľa. Stačí pár vecí, ktoré sú kvalitné, krásne a vydržia roky.</p>' +
      (socials.length ? '<div class="m3-socials">' + socials.map(function (s) {
        return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener" aria-label="' + s[2] + '">' + SOC[s[0]] + '</a>';
      }).join('') + '</div>' : '') + '</div>' +
      '<div><h4>Nákup</h4><ul>' + li('Darčekové poukážky', '/darcekove-poukazky/') + li('Doprava a platba', '/doprava-a-platba/') + li('Vrátenie tovaru', '/vratenie-tovaru/') +
        li('Reklamácie', '/reklamacie/') + li('Obchodné podmienky', '/obchodne-podmienky/') + li('Ochrana údajov', '/podmienky-ochrany-osobnych-udajov/') + '<li><button type="button" class="m3-cookies">Nastavenia cookies</button></li>' + '</ul></div>' +
      '<div><h4>Kategórie</h4><ul>' + cats.map(function (c) { return li(c[0], c[1]); }).join('') + '</ul></div>' +
      '<div><h4>O nás</h4><ul>' + li('Náš príbeh', '/o-znacke-moje/') + li('Značky', '/znacka/') + li('Blog a recepty', '/blog/') + li('Katalógy', '/katalogy/') + li('Kontakty', '/kontakty/') + '</ul></div>' +
      '<div><h4>Kontakt</h4><ul>' +
        (mail ? '<li><a href="' + esc(mail.getAttribute('href')) + '">' + esc(mail.getAttribute('href').replace(/^mailto:/, '')) + '</a></li>' : '') +
        (tel ? '<li>' + esc(txt(tel)) + '</li>' : '') + '<li class="m3-hours">Po–Pi 10:00–17:00</li></ul></div></div>' +
      '<div class="m3-fpay"><ul class="m3-pay" aria-label="Spôsoby platby">' + PAY.map(function (p) { return '<li title="' + p[0] + '">' + p[1] + '</li>'; }).join('') +
      '</ul><p>Bezpečný nákup – možnosť vrátenia do 30 dní.</p></div>';
    rows.insertAdjacentHTML('afterbegin', h);
  }

  function envelope() {
    var nl = document.querySelector('.m-newsletter');
    if (!nl || nl.querySelector('.m3-env')) return;
    var img = document.createElement('img');
    img.className = 'm3-env'; img.alt = ''; img.width = 140; img.loading = 'lazy';
    img.src = ASSETS + 'obalka-newsletter.webp';
    var form = nl.querySelector('form');
    nl.insertBefore(img, form || null);
  }

  /* Texty pätičky z administrácie – skrytá stránka /nastavenia-paticky/
     (tabuľka Položka | Hodnota). Výsledok sa drží 12 h v localStorage. */
  var FKEY = 'm3f:v2';
  function kkey(s) {
    return String(s || '').normalize ? String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()
      : String(s || '').toLowerCase().trim();
  }
  // limit dopravy zdarma z nastavení prepíše číslo v našich textoch
  function limit(hod) {
    var n = String(hod || '').replace(/\s+/g, ' ').trim();
    if (!n) return;
    if (!/[€]/.test(n)) n = n + ' \u20ac';
    var miesta = '.m3-free-ship-line, .m3-ship-limit, .m3-usp p, .m3-usp small, .m3-why-copy p, .m3-values span, .m3-tb-item, .top-info-bar span, .m3-topbar span';
    var prepis = function () {
      [].slice.call(document.querySelectorAll(miesta)).forEach(function (e) {
        if (!/\d+\s*\u20ac/.test(e.textContent)) return;
        var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null, false), t;
        while ((t = w.nextNode())) {
          if (/\d+\s*\u20ac/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/\d+(?:[.,]\d+)?\s*\u20ac/g, n);
        }
      });
    };
    prepis();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(prepis, 200); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(prepis, 1500); setTimeout(prepis, 4000);
  }

  // texty hornej lišty z nastavení (Lišta 1 – Lišta 3), s ikonami ako v prototype
  var IKONY = [
    [/doprav|doru\u010d|packet|z\u00e1silkov|vianoc/i, 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7.5 18a1.6 1.6 0 1 0 0-.1M17.5 18a1.6 1.6 0 1 0 0-.1', '/doprava-a-platba/'],
    [/vr\u00e1ten|vr\u00e1ti|reklam/i, 'M4 10a8 8 0 1 1 1.5 6M4 5v5h5', '/vratenie-tovaru/'],
    [/eur\u00f3p|dizajn|v\u00fdrob/i, 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z', ''],
    [/kvalit|trv\u00e1c|udr\u017eate/i, 'M20 7l-9 9-5-5', '']
  ];
  function ikona(text) {
    for (var i = 0; i < IKONY.length; i++) if (IKONY[i][0].test(text)) return IKONY[i];
    return null;
  }
  /* V texte lišty môže byť značka {do: 2026-12-21 12:00} alebo {od: …}.
     Dočasný oznam (termín doručenia do Vianoc) sa po svojom čase prestane
     zobrazovať sám a text so značkou {od:} sa naopak objaví až po ňom – aby na
     webe neostala neplatná informácia. Čas bez zóny berieme ako SEČ (+01:00). */
  var ODKAZ = /\{\s*odkaz\s*:\s*([^}\s]+)\s*\}/i;
  var ZNACKA = /\{\s*(od|do)\s*:\s*(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)\s*\}/gi;
  function cas(s) {
    var d = new Date(String(s).replace(' ', 'T') + (/[ T]\d{2}:\d{2}/.test(s) ? ':00+01:00' : 'T00:00:00+01:00'));
    return isNaN(d.getTime()) ? null : d.getTime();
  }
  function platne(x) {
    var teraz = Date.now(), ok = true;
    String(x).replace(ZNACKA, function (_, typ, kedy) {
      var t = cas(kedy);
      if (t === null) return '';
      if (typ.toLowerCase() === 'do' && teraz > t) ok = false;
      if (typ.toLowerCase() === 'od' && teraz < t) ok = false;
      return '';
    });
    return ok;
  }
  function lista(v) {
    var t = [v['lista 1'], v['lista 2'], v['lista 3']]
      .filter(function (x) { return x && x.trim() && platne(x); })
      .map(function (x) { return x.replace(ZNACKA, '').replace(/\s+/g, ' ').trim(); })
      .filter(Boolean);
    if (!t.length) return;
    var podpis = t.length + ':' + t.join('|');
    var uprav = function () {
      var bar = document.querySelector('.top-info-bar, .m3-topbar');
      if (!bar || bar.getAttribute('data-m3t') === podpis) return;
      bar.setAttribute('data-m3t', podpis);
      bar.innerHTML = t.map(function (x) {
        var m = x.match(ODKAZ);                       // {odkaz: /blog/…} prebije predvolený odkaz ikony
        var vlastny = m ? m[1] : '';
        var cisty = x.replace(ODKAZ, '').replace(/[&<>]/g, '').replace(/^[\s\u2000-\u3300\uD83C-\uDBFF\uDC00-\uDFFF\u2700-\u27bf\ufe0f]+/, '').replace(/\s+/g, ' ').trim();
        var ik = ikona(cisty);
        var svg = ik ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ik[1] + '"/></svg>' : '';
        var vnutro = svg + '<span>' + cisty + '</span>';
        var kam = vlastny || (ik ? ik[2] : '');
        return kam ? '<a href="' + kam.replace(/"/g, '') + '">' + vnutro + '</a>' : '<span class="m3-tb-item">' + vnutro + '</span>';
      }).join('');
    };
    uprav();
    var k; new MutationObserver(function () { clearTimeout(k); k = setTimeout(uprav, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function pouzi(v) {
    if (!v) return;
    window.MojeNastavenia = v;
    lista(v);
    limit(v['doprava zdarma od'] || v['limit dopravy zdarma'] || '');
    var a = document.querySelector('#footer .m3-about');
    if (a && v['text o nas']) a.textContent = v['text o nas'];
    var h = document.querySelector('#footer .m3-hours');
    if (h && v['otvaracie hodiny']) h.textContent = v['otvaracie hodiny'];
    var p = document.querySelector('#footer .m3-fpay p');
    if (p && v['poznamka pri platbach']) p.textContent = v['poznamka pri platbach'];
  }
  function nastavenia() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(FKEY) || 'null'); } catch (e) {}
    if (c && c.v) pouzi(c.v);                       // hneď z pamäte
    if (c && c.t && (Date.now() - c.t) < 600000) return; // a najviac raz za 10 minút nanovo
    fetch('/nastavenia-paticky/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html');
      var v = {};
      [].slice.call(d.querySelectorAll('table tr')).forEach(function (tr) {
        var td = tr.querySelectorAll('td');
        if (td.length < 2) return;
        var k = kkey(td[0].textContent), val = (td[1].textContent || '').replace(/\s+/g, ' ').trim();
        if (k && val) v[k] = val;
      });
      try { localStorage.setItem(FKEY, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
      pouzi(v);
    }).catch(function () {});
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // newsletter nad pätičkou (prenesené z vrstvy v2)
  function newsletter() {
    var form = document.getElementById('formNewsletterWidget');
    var f = document.getElementById('footer');
    if (!form || !f || document.querySelector('.m-newsletter')) return;
    var wrap = el('div', 'm-newsletter-wrap',
      '<div class="m-newsletter"><div class="m-newsletter__copy">' +
        '<p class="m-newsletter__title">Prihláste sa na odber newslettera</p>' +
        '<p class="m-newsletter__text">Vložením e-mailu súhlasíte s podmienkami <a href="/podmienky-ochrany-osobnych-udajov/">ochrany osobných údajov</a>.</p>' +
      '</div></div>');
    var box = wrap.firstChild;
    box.appendChild(form);
    var input = form.querySelector('input[type=email], input[name=email]');
    var btn = form.querySelector('button[type=submit]');
    if (input) {
      if (!input.placeholder) input.placeholder = 'Vaša e-mailová adresa';
      var w = input.parentNode;
      w.classList.add('m-newsletter__field');
      if (btn) w.appendChild(btn);
      var on = function () { box.classList.add('is-active'); };
      input.addEventListener('focus', on);
      input.addEventListener('input', on);
    }
    f.parentNode.insertBefore(wrap, f);
  }

  /* Vodoznak loga v rohu pätičky. Doteraz ho staval starý skript v2; aby sa
     dal v2 vypnúť, stavia ho teraz vrstva v3. */
  function znacka() {
    var f = document.getElementById('footer');
    if (!f || f.querySelector('.m-footer-mark')) return;
    var m = el('div', 'm-footer-mark',
      '<img src="' + ASSETS + 'logo-bordova.svg" alt="" onerror="this.parentNode.remove()">');
    f.appendChild(m);
  }

  function run() { newsletter(); footer(); envelope(); signature(); nastavenia(); znacka(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
})();

/* =====================================================================
   v3.5 – úvodná stránka 1:1 podľa prototypu (index.html, js/hero.js, js/ritualy.js, js/app.js).
   Značky HTML s predponou m3- (štýly v src/v3-uvod-proto*.css), dáta zo Shoptetu:
   – Odporúčame: blok produktov Shoptetu na úvode (Tipy, inak Akciová ponuka)
   – Výhody: benefit banner Shoptetu, Kategórie: hlavné menu, Blog: stredné bannery Shoptetu
   – Akciová ponuka, Dopper: zoznamy produktov kategórie /akciova-ponuka/ a značky /znacka/dopper/
   – Novinky: blok Novinky Shoptetu, doplnený produktmi so štítkom Novinka
   Texty hero, Prečo Moje, Rituálov a Značky mesiaca sú zatiaľ z prototypu (obsah neskôr).
   Ceny, zľavy a dostupnosť sa berú vždy zo Shoptetu, nikdy z prototypu.
   ===================================================================== */
(function () {
  'use strict';
  // trieda in-index sa číta až v build(): Záhlavie Shoptetu beží skôr, než má <body> svoje triedy
  var A = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@dcf70584cbbf9e2b418f2a16d21a2102be414f66/assets/p-';
  // fotky dlaždíc kategórií pribudli neskôr, preto vlastný pripnutý odkaz
  var AK = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@b45b4f3918f3a30aca5865961974f6303fbcdd96/assets/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var nb = function (t) { return String(t).replace(/(\d)\s+(?=(ml|l|cl|dl|cm|mm|g|kg|ks|×)(?![a-záäčďéíĺľňóôŕšťúýž]))/gi, '$1 ').replace(/×\s+(?=\d)/g, '× '); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var num = function (s) { var m = String(s || '').replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };

  var I = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    go: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zm5-5.5A1.5 1.5 0 1 0 8 9.5a1.5 1.5 0 0 0 0-3Z"/></svg>',
    fact: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };
  // obrázok z administrácie má celú adresu, obrázok z kódu je názov súboru v assets
  var asset = function (v) { v = String(v || ''); return /^(https?:)?\/\//.test(v) || v.charAt(0) === '/' ? v : A + v; };
  var deco = function (cls, shape, color) {
    return '<span class="' + cls + ' m3-deco" style="--src:url(' + A + 'loops-' + shape + '.svg)' + (color ? ';--deco-c:' + color : '') + '" aria-hidden="true"></span>';
  };
  var loop = function (color, v) { return deco('m3-loop', ['loop', 'curl', 'swoosh'][(v || 0) % 3], color); };

  /* ---------- produkty zo Shoptetu ---------- */
  // karta zoznamu Shoptetu (z načítanej stránky alebo z úvodu) -> dáta pre kartu
  function fromCard(p, cat) {
    var a = $('a.name', p) || $('a.image', p); if (!a) return null;
    var nm = $('[data-testid=productCardName]', p) || a, app = $('.product-appendix', nm);
    var name = txt(nm), variant = app ? txt(app) : '';
    if (variant && name.slice(-variant.length) === variant) name = name.slice(0, -variant.length).trim();
    var img = $('a.image img', p), offer = $('[data-micro=offer]', p);
    var price = offer ? num(offer.getAttribute('data-micro-price')) : num(txt($('.price-final', p)));
    var old = num(txt($('.price-standard', p) || $('.m-price-old', p)));
    if (old && price && old <= price) old = null;
    var fd = $('.flag-discount', p), pct = 0;
    if (fd) { var mp = txt(fd).match(/(\d+(?:[.,]\d+)?)\s*%/); if (mp) pct = Math.round(parseFloat(mp[1].replace(',', '.'))); }
    var pid = $('input[name=priceId]', p);
    return {
      url: a.getAttribute('href'), name: name, variant: variant,
      img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '').trim() : '',
      price: price, old: old, pct: pct, isNew: !!$('.flag-new', p), isAction: !!$('.flag-action', p) || !!$('.flag-discount', p), fl: window.M3F ? M3F.read(p) : null,
      stock: txt($('.availability', p)), priceId: pid ? pid.value : null, cat: cat || null
    };
  }
  /* Karty si doťahujeme z HTML stránok e-shopu. Aby to nebrzdilo prvé vykreslenie,
     sťahovanie čaká na dokreslenie stránky a beží najviac po troch naraz.
     Čo je nad ohybom (produkt v hero), si vyžiada prednosť cez hned = true. */
  var pageCache = {};
  var fronta = [], bezi = 0, LIMIT = 3, otvorene = false;
  function spusti() {
    while (otvorene && bezi < LIMIT && fronta.length) { bezi++; fronta.shift()(); }
  }
  function otvor() { if (otvorene) return; otvorene = true; spusti(); }
  if (document.readyState === 'complete') setTimeout(otvor, 0);
  else addEventListener('load', function () { setTimeout(otvor, 0); });
  setTimeout(otvor, 2500);   // poistka, keby sa load nedočkal

  function getDoc(url, hned) {
    if (!pageCache[url]) {
      pageCache[url] = new Promise(function (hotovo) {
        var prazdny = function () { return new DOMParser().parseFromString('', 'text/html'); };
        var job = function () {
          fetch(url, { credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.text() : ''; })
            .then(function (t) { hotovo(new DOMParser().parseFromString(t, 'text/html')); })
            .catch(function () { hotovo(prazdny()); })
            .then(function () { bezi--; spusti(); });
        };
        if (hned) { bezi++; job(); } else { fronta.push(job); spusti(); }
      });
    }
    return pageCache[url];
  }

  var SL = 'm3l2:';
  function listing(url, cat) {
    var kluc = SL + url + '|' + (cat || '');
    try { var c = JSON.parse(sessionStorage.getItem(kluc) || 'null'); if (c && c.length) return Promise.resolve(c); } catch (e) {}
    return getDoc(url).then(function (d) {
      var l = $$('.product .p[data-micro=product]', d)
        .filter(function (p) { return !p.closest('.products-top'); })
        .map(function (p) { return fromCard(p, cat); }).filter(Boolean);
      if (l.length) { try { sessionStorage.setItem(kluc, JSON.stringify(l)); } catch (e) {} }
      return l;
    }).catch(function () { return []; });
  }
  // detail produktu podľa adresy; keď adresa neexistuje, hľadá sa podľa názvu
  var SS = 'm3p2:';
  function detail(path, name, hned) {
    try { var c = JSON.parse(sessionStorage.getItem(SS + path) || 'null'); if (c) return Promise.resolve(c); } catch (e) {}
    var parse = function (d) {
      if (!d.body || !d.body.classList.contains('type-detail')) return null;
      var offer = $('[data-micro=offer]', d), pid = $('input[name=priceId]', d);
      var h = $('h1', d), app = h && $('.product-appendix', h), crumbs = $$('.breadcrumbs a, #navigation-in .breadcrumbs a, .breadcrumbs-wrapper a', d);
      // pozor: [data-micro=offer] je na tejto šablóne len pri produktoch v zoznamoch
      // (podobné, súvisiace), hlavný produkt ho nemá – cenu preto berieme z detailu
      var mimoZoznam = function (e) { return e && !e.closest('.product'); };
      var offMain = $$('[data-micro=offer]', d).filter(mimoZoznam)[0];
      var cenaEl = $('.p-final-price-wrapper .price-final', d) || $$('.price-final', d).filter(mimoZoznam)[0];
      var starEl = $('.p-final-price-wrapper .price-standard', d) || $$('.price-standard', d).filter(mimoZoznam)[0];
      var old = num(txt(starEl)), price = offMain ? num(offMain.getAttribute('data-micro-price')) : num(txt(cenaEl));
      var img = $('.p-image img, .p-main-image img', d);
      var cc = crumbs.filter(function (x, k) { return k > 0 && !/\/e-shop\/$/.test(x.getAttribute('href') || ''); })[0];
      var nameT = txt(h), variant = app ? txt(app) : '';
      if (variant && nameT.slice(-variant.length) === variant) nameT = nameT.slice(0, -variant.length).trim();
      return {
        url: d.querySelector('link[rel=canonical]') ? new URL(d.querySelector('link[rel=canonical]').href).pathname : path,
        name: nameT, variant: variant, img: img ? img.getAttribute('src') : '', price: price,
        old: old && price && old > price ? old : null, isNew: !!$('.p-detail .flag-new, .p-image-wrapper .flag-new', d),
        isAction: !!$('.p-image-wrapper .flag-action', d), fl: window.M3F ? M3F.read($('.p-image-wrapper', d)) : null, stock: txt($('.availability-label, .availability-value', d)),
        priceId: pid ? pid.value : null, cat: cc ? txt(cc) : null, catUrl: cc ? cc.getAttribute('href') : null
      };
    };
    return getDoc(path, hned).then(function (d) {
      var p = parse(d); if (p || !name) return p;
      return getDoc('/vyhladavanie/?string=' + encodeURIComponent(name)).then(function (s) {
        var a = $('.product a.name', s); return a ? getDoc(a.getAttribute('href')).then(parse) : null;
      });
    }).then(function (p) { if (p) try { sessionStorage.setItem(SS + path, JSON.stringify(p)); } catch (e) {} return p; })
      .catch(function () { return null; });
  }
  var disc = function (p) { return p.old ? Math.round((1 - p.price / p.old) * 100) : 0; };
  var addBtn = function (p, cls) {
    return p.priceId
      ? '<button type="button" class="' + cls + '" data-add="' + p.priceId + '" aria-label="Do košíka">' + I.cart + '</button>'
      : '<a class="' + cls + '" href="' + esc(p.url) + '" aria-label="Vybrať variant">' + I.cart + '</a>';
  };
  var saleTag = function (p) {
    return '<button type="button" class="m3-ptag"' + (p.priceId ? ' data-add="' + p.priceId + '"' : ' data-href="' + esc(p.url) + '"') + ' aria-label="Pridať do košíka za ' + eur(p.price) + '"><b>' + eur(p.price) +
      '</b><small><i class="m3-pt-w">Ušetríte </i><i class="m3-pt-m" aria-hidden="true">−</i>' + eur(p.old - p.price) + '</small></button>';
  };
  // karta podľa návrhu reklamky (Odporúčame, Novinky, Rituály)
  function adCard(p, mode) {
    // príznak podľa návrhu z 18. 12.: jeden na karte, v sekcii Novinky má prednosť Novinka
    var badge = window.M3F ? M3F.html(p, { max: 1, cls: 'm3-ad-badge', prednost: mode === 'new' ? 'new' : null })
      : p.old ? '<span class="m3-ad-badge">Výpredaj <b>−' + disc(p) + ' %</b></span>' : '';
    return '<article class="m3-ad-card"' + (p.isAction && !p.old ? ' data-m3old="' + esc(p.url) + '"' : '') + '><a href="' + esc(p.url) + '" class="m3-ad-media">' + badge + '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy"></a>' +
      '<div class="m3-ad-body"><a class="m3-ad-cat" href="' + esc(p.catUrl || '#') + '">' + esc(p.cat || '') + '</a>' +
      '<a href="' + esc(p.url) + '" class="m3-ad-name">' + esc(nb(p.name)) + (p.variant ? ' ' + esc(p.variant) : '') + '</a>' +
      '<div class="m3-ad-foot">' + (p.old ? '<s class="m3-foot-old">' + eur(p.old) + '</s>' + saleTag(p) : '<div class="m3-ad-price"><b>' + eur(p.price) + '</b></div>') +
      addBtn(p, 'm3-add') + '</div></div></article>';
  }
  // bežná karta (Akciová ponuka, Dopper)
  function card(p) {
    return '<article class="m3-card"' + (p.isAction && !p.old ? ' data-m3old="' + esc(p.url) + '"' : '') + '><a href="' + esc(p.url) + '" class="m3-card-media"><div class="m3-badges">' +
      (window.M3F ? M3F.html(p, { max: 2, cls: 'm3-badge' }) : '') +
      '</div>' + (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy">' : '') + '</a><div class="m3-card-body">' +
      '<a href="' + esc(p.url) + '" class="m3-card-name">' + esc(nb(p.name)) + '</a>' + (p.variant ? '<span class="m3-card-var">' + esc(p.variant) + '</span>' : '') +
      (p.stock ? '<span class="m3-stock" data-av="' + (window.M3F ? M3F.av(p.stock) : 'in') + '">' + esc(p.stock) + '</span>' : '') +
      '<div class="m3-card-foot">' + (p.old ? '<s class="m3-foot-old">' + eur(p.old) + '</s>' + saleTag(p) : '<div><span class="m3-price">' + eur(p.price) + '</span></div>') +
      addBtn(p, 'm3-add') + '</div></div></article>';
  }
  // do košíka cez Shoptet
  document.addEventListener('click', function (e) {
    // 17. 12.: aj karty mimo úvodu (súvisiace na detaile, obľúbené, košík)
    var b = e.target.closest && e.target.closest(':is(.m3-main, .m3-ad-section, .m3-fav-grid) .m3-ad-card :is([data-add], [data-href]), .m3-main [data-add], .m3-main [data-href]');
    if (!b) return;
    e.preventDefault();
    if (b.hasAttribute('data-href')) { location.href = b.getAttribute('data-href'); return; }
    if (window.shoptet && shoptet.cartShared && shoptet.cartShared.addToCart) {
      shoptet.cartShared.addToCart({ priceId: b.getAttribute('data-add'), amount: 1 });
      // v košíku musí Shoptet prepočítať tabuľku aj zhrnutie – najistejšie je načítať stránku znova
      if (document.getElementById('cart-wrapper')) { b.disabled = true; setTimeout(function () { location.reload(); }, 1400); }
      var add = b.classList.contains('m3-add') ? b : b.parentNode.querySelector('.m3-add');
    }
  });

  // pôvodná cena produktov so štítkom Akcia (zoznamy Shoptetu ju neposielajú) – doplní v3-karty.js
  function old(box, list) {
    [].forEach.call(box.children, function (c, i) { if (list[i]) c._m3 = list[i]; });
    if (window.M3K) M3K.watchOld(box); else setTimeout(function () { if (window.M3K) M3K.watchOld(box); }, 500);
  }

  /* ---------- karusel (port initCarousels z app.js) ---------- */
  function carousels(root) {
    $$('[data-carousel]', root).forEach(function (track) {
      if (track.getAttribute('data-ready') || !track.children.length) return;
      track.setAttribute('data-ready', '1');
      var wrap = document.createElement('div'); wrap.className = 'm3-carousel';
      var view = document.createElement('div'); view.className = 'm3-car-view';
      track.parentNode.insertBefore(wrap, track); wrap.appendChild(view); view.appendChild(track);
      wrap.insertAdjacentHTML('beforeend', '<button type="button" class="m3-car-btn m3-car-prev" aria-label="Späť">' + I.left + '</button><button type="button" class="m3-car-btn m3-car-next" aria-label="Ďalej">' + I.right + '</button>');
      var step = function () { var c = track.children[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 300; };
      var fits = function () { return track.scrollWidth <= view.clientWidth + 4; };
      var busy = false, queued = 0, DUR = 380;
      var slide = function (dx, done) {
        track.style.transition = 'transform ' + DUR + 'ms cubic-bezier(.22,.61,.36,1)'; track.style.transform = 'translateX(' + dx + 'px)';
        setTimeout(function () { track.style.transition = 'none'; if (done) done(); busy = false; if (queued) { var q = queued; queued = 0; (q > 0 ? next : prev)(); } }, DUR + 10);
      };
      var next = function () { if (fits()) return; if (busy) { queued = 1; return; } busy = true; slide(-step(), function () { track.appendChild(track.firstElementChild); track.style.transform = 'translateX(0)'; }); };
      var prev = function () {
        if (fits()) return; if (busy) { queued = -1; return; } busy = true;
        track.style.transition = 'none'; track.insertBefore(track.lastElementChild, track.firstElementChild);
        track.style.transform = 'translateX(' + (-step()) + 'px)'; void track.offsetWidth; slide(0);
      };
      $('.m3-car-next', wrap).onclick = next; $('.m3-car-prev', wrap).onclick = prev;
      var timer, resume;
      var play = function () { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) next(); }, 3500); };
      var stop = function () { clearInterval(timer); clearTimeout(resume); };
      wrap.addEventListener('mouseenter', stop); wrap.addEventListener('mouseleave', play);
      wrap.addEventListener('focusin', stop); wrap.addEventListener('focusout', play);
      var x0 = null, y0 = null;
      view.addEventListener('touchstart', function (e) { stop(); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      view.addEventListener('touchend', function (e) {
        if (x0 !== null) { var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)(); }
        x0 = null; clearTimeout(resume); resume = setTimeout(play, 4000);
      }, { passive: true });
      var acc = 0, wheelT;
      view.addEventListener('wheel', function (e) {
        var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
        if (!dx || fits()) return; e.preventDefault(); acc += dx;
        clearTimeout(wheelT); wheelT = setTimeout(function () { acc = 0; }, 250);
        if (busy) return; if (acc > 40) { acc = 0; next(); } else if (acc < -40) { acc = 0; prev(); }
      }, { passive: false });
      var upd = function () { wrap.classList.toggle('m3-no-scroll', fits()); };
      addEventListener('resize', upd); upd();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    });
  }

  /* ---------- obsah z prototypu (zatiaľ v kóde) ---------- */
  var BRAND_LOGO = { Koziol: 'brands-koziol.svg', Tupperware: 'brands-tupperware.svg', Amuse: 'brands-amuse.svg', Dopper: 'figma-dopper-logo.png', 'Day To Day': 'brands-day-to-day.svg' };
  var BRAND_URL = { Koziol: '/znacka/koziol/', Tupperware: '/znacka/tupperware/', Amuse: '/znacka/amuse/', Dopper: '/znacka/dopper/', 'Day To Day': '/znacka/day-to-day/', '82 Book': '/znacka/82-book/' };
  // hero: poradie a texty z prototypu; produkt = adresa v Shoptete (+ názov na dohľadanie)
  // obsah z administrácie (v3-obsah.js) má prednosť pred predvolenými hodnotami nižšie
  var ADMIN = (window.MojeObsah || {});
  var SLIDES = [
    { brand: 'Amuse', img: 'hero-tylla-700.webp', alt: 'Amuse Tylla misa 700 ml', bg: '#c4b4f1', loop: '#f6b6d3', loopRot: 0,
      chip: 'Amuse Tylla', title: 'Viac miesta pre obľúbené jedlá', text: 'Misy Amuse Tylla s viečkom. Z chladničky rovno na stôl aj do tašky.',
      cta: 'Pozrieť produkt', p: ['/misa-tylla-700-ml-oranzova/', 'Amuse Tylla misa 700 ml oranžová'], tagT: 'na Tyllu', scale: 1, tilt: -6 },
    { img: 'hero-foto-hory.webp', photo: true, pos: '38% center', alt: 'Skupina turistov s nerezovými fľašami na vrchole hory', bg: '#a3c3f5', loop: '#ffffff', loopRot: 16,
      chip: 'Rituály Moje', title: 'Bez mojej fľaše na výpravu neodchádzam', text: 'Vrchol, výhľad a doúšok vody, ktorý ostal studený celý výstup. Termofľaša Dopper vydrží batoh, kamene aj roky výprav.',
      cta: 'Pozrieť produkt', product: { tall: true, brand: 'Dopper', img: 'hero-dopper-thermo-silver.webp', p: ['/dopper-termo-flasa-580-ml-2/', 'Dopper termofľaša 580 ml strieborná'] }, scale: 1.12, tilt: -3 },
    { img: 'hero-foto-vylet.webp', photo: true, pos: 'center 92%', alt: 'Darčekový set na výlet: termofľaša s pútkom, obedár a smaltovaný hrnček', bg: '#f8cfae', loop: '#a3c3f5', loopRot: -10,
      chip: 'Darčekové sety', title: 'Darček pre toho, kto rád chodí von', text: 'Fľaša s pútkom, obedár a hrnček na kávu pod holým nebom. Zostavili sme sety, ktoré potešia na výlete aj pod stromčekom.',
      cta: 'Pozrieť ponuku', href: '/tipy-na-vianocne-darceky/', tag: ['Tip', 'na darček'], scale: 1.12, tilt: -3 },
    { off: true, brand: 'Koziol', img: 'hero-eggs.webp', alt: 'Koziol EGGS TO GO box na vajíčka', bg: '#f6b6d3', loop: '#a3c3f5', loopRot: 24,
      chip: 'Koziol · Made in Germany', title: 'Raňajky, ktoré prežijú cestu', text: 'Box na vajíčka EGGS TO GO. Žiadne rozbité škrupiny v batohu.',
      cta: 'Pozrieť produkt', p: ['/koziol-box-na-vajicka/', 'Koziol EGGS TO GO box na vajíčka'], tagT: 'len teraz', scale: .95, tilt: -8 },
    { off: true, brand: 'Koziol', img: 'hero-aroma-blue.webp', alt: 'Koziol AROMA TO GO hrnček', bg: '#a3c3f5', loop: '#fdf0f6', loopRot: -18,
      chip: 'Na cesty', title: 'Káva so sebou. Bez kelímkov.', text: 'Termo hrnček AROMA TO GO udrží kávu teplú celou cestou do práce.',
      cta: 'Pozrieť produkt', p: ['/koziol-aroma-to-go-2-0-termo-hrncek-400-ml/', 'Koziol AROMA TO GO 2.0 hrnček 400 ml modrá'], scale: .92, tilt: -5 },
    { brand: 'Koziol', img: 'hero-bibo.webp', alt: 'Koziol BIBO nádoba na bioodpad', bg: '#f8cfae', loop: '#c4b4f1', loopRot: 40,
      chip: 'Nová kategória', title: 'Upratovanie, ktoré vyzerá dobre', text: 'Nádoba na bioodpad BIBO a ďalšie dizajnové pomocníky na upratovanie.',
      cta: 'Pozrieť produkt', p: ['/koziol-bibo-nadoba-na-bioodpad-3/', 'Koziol BIBO nádoba na bioodpad'], scale: .92, tilt: -4 },
    { off: true, brand: 'Amuse', img: 'hero-tylla-3x200.webp', alt: 'Amuse Tylla misky 3 × 200 ml', bg: '#f5e39a', loop: '#ffffff', loopRot: -30,
      chip: 'Amuse Tylla', title: 'Malé porcie, veľká radosť', text: 'Sada troch misiek po 200 ml na desiaty, dipy aj zvyšky z večere.',
      cta: 'Pozrieť produkt', p: ['/misa-tylla-set-3-x-200-ml-fialova/', 'Amuse Tylla misky 3 × 200 ml'], tagT: 'sada 3 ks', scale: .95, tilt: -4 },
    { img: 'hero-foto-pecenie.webp', photo: true, alt: 'Rituál pečenia – cesto v mise Tupperware', bg: '#f8cfae', loop: '#81003b', loopRot: 12,
      chip: 'Rituály Moje', title: 'Rituál pečenia', text: 'Piatok doma a niečo dobré z rúry. Cesto vykysne samo v mise Tupperware, vy si zatiaľ oddýchnete.',
      cta: 'Pozrieť produkty', ritual: 'pecenie', product: { brand: 'Tupperware', img: 'hero-kysnutie.webp', p: ['/vyhladavanie/?string=kysnutie', 'Tupperware misa na rýchle kysnutie'] }, scale: 1.12, tilt: -3 },
    { off: true, img: 'hero-foto-dopper.webp', photo: true, alt: 'Žena s fľašou Dopper na lavičke', bg: '#a3c3f5', loop: '#fdf0f6', loopRot: -12,
      chip: 'Rituály Moje', title: 'Rituál prechádzky', text: 'Pár minút vonku a doúšok čerstvej vody. Nerezový Dopper s karabínou ide všade s vami.',
      cta: 'Pozrieť produkt', product: { tall: true, brand: 'Dopper', img: 'hero-dopper-steel-blue.webp', p: ['/dopper-nerezova-flasa-490-ml-modra/', 'Dopper nerezová fľaša 490 ml modrá'] }, scale: 1.12, tilt: -3 },
    { off: true, img: 'ritualy-upratovanie.webp', photo: true, pos: '60% center', alt: 'Rituál upratovania', bg: '#a3c3f5', loop: '#ffffff', loopRot: 20,
      chip: 'Rituály Moje', title: 'Rituál upratovania', text: 'Pár minút denne a doma je hneď ľahšie. Pomocníci, ktorí vyzerajú dobre aj na linke.',
      cta: 'Pozrieť produkty', ritual: 'upratovanie', product: { brand: 'Koziol', img: 'hero-bibo.webp', p: ['/koziol-bibo-nadoba-na-bioodpad-3/', 'Koziol BIBO nádoba na bioodpad'] }, scale: 1.12, tilt: -3 },
    { off: true, img: 'brands-82-book-shop.webp', photo: true, pos: 'center 45%', alt: 'Rituál čítania – police plné kníh', bg: '#f6b6d3', loop: '#c4b4f1', loopRot: -12,
      chip: 'Rituály Moje', title: 'Rituál čítania', text: 'Šálka čaju, deka a pár strán dobrej knihy. Ilustrované knihy 82 Book pre deti aj dospelých.',
      cta: 'Pozrieť knihy', href: '/znacka/82-book/', product: { brand: '82 Book', img: 'hero-kniha-navzdy.webp', p: ['/navzdy/', 'Navždy Christian Demilly'] }, scale: 1.05, tilt: 4 },
    { img: 'ritualy-chladnicka.webp', photo: true, pos: 'center 40%', alt: 'Rituál čistej chladničky – jedlo v priehľadných dózach', bg: '#f8cfae', loop: '#a3c3f5', loopRot: 8,
      chip: 'Rituály Moje', title: 'Rituál čistej chladničky', text: 'Raz týždenne prejsť chladničku a jedlo mať v priehľadných dózach. Menej vyhodeného jedla aj peňazí.',
      cta: 'Pozrieť produkty', ritual: 'chladnicka', product: { brand: 'Tupperware', img: 'hero-kocka.webp', p: ['/tupperware-nadoba-kocka-1-l/', 'Tupperware nádoba Kocka 1 L'] }, scale: 1.05, tilt: -3 },
    { img: 'ritualy-kava.webp', photo: true, pos: 'center 55%', alt: 'Rituál rannej kávy', bg: '#c4b4f1', loop: '#f6b6d3', loopRot: -20,
      chip: 'Rituály Moje', title: 'Rituál rannej kávy', text: 'Kávu si pripravte doma a vychutnajte cestou. O pár minút spánku navyše a bez jednorazových kelímkov.',
      cta: 'Pozrieť produkty', ritual: 'kava', product: { tall: true, brand: 'Dopper', img: 'hero-dopper-mug-hneda.webp', p: ['/dopper-cestovny-hrncek-300-ml-2/', 'Dopper cestovný hrnček 300 ml hnedá'] }, scale: 1.12, tilt: -3 },
    { off: true, img: 'ritualy-desiata.webp', photo: true, pos: 'center', alt: 'Rituál desiaty – obedáre Amuse', bg: '#f5e39a', loop: '#81003b', loopRot: 8,
      chip: 'Rituály Moje', title: 'Rituál desiaty', text: 'Meal prep na celý týždeň za jedno popoludnie. Farebné obedáre, ktoré sa tešia na každú prestávku.',
      cta: 'Pozrieť produkty', ritual: 'desiata', product: { size: 1.35, origin: '90% 100%', brand: 'Day To Day', img: 'hero-obedar.webp', p: ['/day-to-day-obedar-750-ml-bledomodra/', 'Day To Day obedár 750 ml'] }, scale: 1.12, tilt: -3 }
  ];
  var RITUALS = [
    { key: 'pecenie', name: 'Rituál pečenia', short: 'Pečenie', photo: 'ritualy-pecenie.webp', pos: 'center 40%', bg: '#f8cfae',
      text: 'Cesto, ktoré vykysne samo, a čas, ktorý patrí len vám. Nedeľné pečenie bez stresu a neporiadku.',
      products: [['/vyhladavanie/?string=kysnutie', 'Tupperware misa na rýchle kysnutie'], ['/kuchtik-10l/', 'Kuchtík 10L'], ['/day-to-day-odmerka-500-ml/', 'Day To Day odmerka 500 ml'], ['/optimum-obracacka/', 'Tupperware Optimum kuchynská obracačka']] },
    { key: 'upratovanie', name: 'Rituál upratovania', short: 'Upratovanie', photo: 'ritualy-upratovanie.webp', pos: '60% center', bg: '#a3c3f5',
      text: 'Pár minút denne a doma je hneď ľahšie. Pomocníci, ktorí vyzerajú dobre aj na linke.',
      products: [['/koziol-bibo-nadoba-na-bioodpad-3/', 'Koziol BIBO nádoba na bioodpad'], ['/tupperware-nadoba-kocka-1-l/', 'Tupperware nádoba Kocka 1 L'], ['/dozy-do-chladnicky-soft-seal-2-x-800-ml/', 'Day To Day Soft Seal dózy do chladničky'], ['/sada-3-mis-stockholm/', 'Koziol STOCKHOLM sada mís']] },
    { key: 'kava', name: 'Rituál rannej kávy', short: 'Ranná káva', photo: 'ritualy-kava.webp', pos: 'center 55%', bg: '#c4b4f1',
      text: 'Kávu si pripravte doma a vychutnajte cestou. O pár minút spánku navyše a bez jednorazových kelímkov.',
      products: [['/koziol-aroma-to-go-2-0-termo-hrncek-400-ml/', 'Koziol AROMA TO GO 2.0 hrnček 400 ml modrá'], ['/koziol-aroma-to-go-2-0-termo-hrncek-400-ml-2/', 'Koziol AROMA TO GO 2.0 hrnček 400 ml zelená'], ['/dopper-cestovny-hrncek-300-ml/', 'Dopper cestovný hrnček 300 ml'], ['/koziol-nora-cup-l-velky-pohar-450-ml-6/', 'Koziol NORA CUP L veľký pohár 450 ml']] },
    { key: 'desiata', name: 'Rituál desiaty', short: 'Desiata', photo: 'ritualy-desiata.webp', pos: 'center', bg: '#f5e39a',
      text: 'Meal prep na celý týždeň za jedno popoludnie. Farebné obedáre, ktoré sa tešia na každú prestávku.',
      products: [['/day-to-day-obedar-750-ml-bledomodra/', 'Day To Day obedár 750 ml'], ['/to-go-tylla-duo-fialova/', 'Amuse Tylla Duo'], ['/koziol-box-na-vajicka/', 'Koziol EGGS TO GO box na vajíčka'], ['/misa-tylla-set-3-x-200-ml-fialova/', 'Amuse Tylla misky 3 × 200 ml']] },
    { key: 'citanie', name: 'Rituál čítania', short: 'Čítanie', photo: 'brands-82-book-shop.webp', pos: 'center 40%', bg: '#c4b4f1',
      text: 'Šálka čaju, deka a pár strán dobrej knihy. Večerná chvíľa len pre vás.',
      products: [['/na-vsetko-je-cas/', 'Na všetko je čas'], ['/navzdy/', 'Navždy Christian Demilly'], ['/kto-si/', 'Kto si? Joanna Olech'], ['/koziol-aroma-to-go-2-0-termo-hrncek-400-ml/', 'Koziol AROMA TO GO 2.0 hrnček 400 ml modrá']] },
    { key: 'chladnicka', name: 'Rituál čistej chladničky', short: 'Chladnička', photo: 'ritualy-chladnicka.webp', pos: 'center 40%', bg: '#a3c3f5',
      text: 'Raz týždenne prejsť chladničku a jedlo mať v priehľadných dózach. Menej vyhodeného jedla aj peňazí.',
      products: [['/dozy-do-chladnicky-soft-seal-2-x-800-ml/', 'Day To Day Soft Seal dózy do chladničky'], ['/nadoba-na-udeniny/', 'Day To Day nádoba na údeniny'], ['/koziol-box-na-vajicka/', 'Koziol EGGS TO GO box na vajíčka'], ['/tupperware-nadoba-kocka-1-l/', 'Tupperware nádoba Kocka 1 L']] },
    { key: 'prechadzka', name: 'Rituál prechádzky', short: 'Prechádzka', photo: 'hero-foto-dopper.webp', pos: 'center 30%', bg: '#f6b6d3',
      text: 'Pár minút vonku a doúšok čerstvej vody. Fľaše, ktoré idú všade s vami a vydržia roky.',
      products: [['/dopper-nerezova-flasa-490-ml-modra/', 'Dopper nerezová fľaša 490 ml modrá'], ['/dopper-termo-flasa-580-ml-pelican-pink/', 'Dopper termofľaša 580 ml ružová'], ['/flasa-na-vodu-tylla-500-ml-oranzova/', 'Amuse Tylla fľaša na vodu 500 ml'], ['/day-to-day-flasa-na-vodu-500-ml-bezova/', 'Day To Day fľaša na vodu 500 ml']] }
  ];
  var WHY = [
    ['figma-ico-miska.png', 'Vyberáme to, čo sami používame', 'Každý produkt sme vyskúšali doma, v kuchyni aj na cestách.'],
    ['figma-ico-skladom.png', 'Skladom, odosielame ihneď', 'Objednávky balíme ešte v ten deň, doprava nad 50 € zdarma.'],
    ['figma-ico-chat.svg', 'Radi poradíme', 'Napíšte nám do chatu alebo zavolajte, pomôžeme vybrať to pravé.'],
    ['figma-ico-siete.svg', 'Inšpirácie na sieťach', 'Recepty a tipy nájdete na Instagrame, Facebooku aj YouTube.']
  ];
  // obsah z administrácie prepíše texty a obrázky, zvyšok (farby, slučky, naklonenie,
  // značka a malá produktová kartička) ostáva z predvoleného slidu na rovnakom mieste
  var BG = ['#c4b4f1', '#a3c3f5', '#f8cfae', '#f6b6d3', '#f5e39a'];
  function merge(def, row, i) {
    var out = {}, k;
    for (k in def) if (Object.prototype.hasOwnProperty.call(def, k)) out[k] = def[k];
    for (k in row) if (Object.prototype.hasOwnProperty.call(row, k) && row[k] !== '' && row[k] != null) out[k] = row[k];
    if (!out.bg) out.bg = BG[i % BG.length];
    if (!out.alt) out.alt = out.title || out.name || '';
    if (row.product) {
      out.product = {};
      var dp = def.product || {};
      for (k in dp) out.product[k] = dp[k];
      if (row.product.p) out.product.p = row.product.p;
      if (row.product.img) out.product.img = row.product.img;
      if (row.product.brand) out.product.brand = row.product.brand;
      if (!out.product.p && !out.product.img) delete out.product;
    }
    if (!row.photo) delete out.photo;
    return out;
  }
  function overlay(defs, rows) {
    return rows.map(function (r, i) { return merge(defs[i] || {}, r, i); });
  }
  if (ADMIN.hero && ADMIN.hero.length) SLIDES = overlay(SLIDES, ADMIN.hero);
  /* Hero ukazuje len snímky bez off: true (rozhodnutie Daniela 17. 12. – max 7).
     Definície ostatných sme nechali, zapnutie je otázka jedného slova. */
  SLIDES = SLIDES.filter(function (s) { return !s.off; });
  if (ADMIN.ritualy && ADMIN.ritualy.length) RITUALS = overlay(RITUALS, ADMIN.ritualy);
  if (ADMIN.preco && ADMIN.preco.length) WHY = ADMIN.preco;
  var USP_ICO = [
    '<svg class="m3-usp-ico" viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 10h18v18H16zM34 16h6l5 6v6H34"/><circle cx="21" cy="30" r="3" fill="#fff"/><circle cx="39" cy="30" r="3" fill="#fff"/><path d="M3 14h9M6 19h7M2 24h11"/></svg>',
    '<svg class="m3-usp-ico" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 12A15 15 0 1 1 5 20"/><path d="M4 7v6h6"/><text x="20" y="24.5" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" stroke="none" font-family="DokoSans, sans-serif">30</text></svg>',
    '<svg class="m3-usp-ico" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 3l3.2 2.4 4-.3 1.6 3.7 3.7 1.6-.3 4L34.6 18l-2.4 3.2.3 4-3.7 1.6-1.6 3.7-4-.3L20 32.6l-3.2-2.4-4 .3-1.6-3.7-3.7-1.6.3-4L5.4 18l2.4-3.2-.3-4 3.7-1.6 1.6-3.7 4 .3z"/><path d="M13 31l-3 7 4-1.5 2 3.5 2.5-6M27 31l3 7-4-1.5-2 3.5-2.5-6"/><text x="20" y="22" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" stroke="none" font-family="DokoSans, sans-serif">25</text></svg>',
    '<svg class="m3-usp-ico" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><circle cx="33" cy="20" r="1.3"/><circle cx="31.26" cy="26.5" r="1.3"/><circle cx="26.5" cy="31.26" r="1.3"/><circle cx="20" cy="33" r="1.3"/><circle cx="13.5" cy="31.26" r="1.3"/><circle cx="8.74" cy="26.5" r="1.3"/><circle cx="7" cy="20" r="1.3"/><circle cx="8.74" cy="13.5" r="1.3"/><circle cx="13.5" cy="8.74" r="1.3"/><circle cx="20" cy="7" r="1.3"/><circle cx="26.5" cy="8.74" r="1.3"/><circle cx="31.26" cy="13.5" r="1.3"/></svg>'
  ];

  /* ---------- zostavenie stránky ---------- */
  function post(b) {
    var d = b.d.length > 120 ? b.d.slice(0, 117).replace(/\s+\S*$/, '') + '…' : b.d;
    // bez fotky nevkladáme prázdny <img> (ťahal by rozbitý obrázok)
    var obr = b.img ? '<img src="' + esc(b.img) + '" alt="" loading="lazy" decoding="async">' : '';
    return '<a class="m3-post" href="' + esc(b.url) + '"><div class="m3-post-img' + (obr ? '' : ' m3-is-empty') + '">' + obr + '</div><span class="m3-eyebrow">Blog</span><h3>' + esc(b.t) + '</h3>' + (d ? '<p>' + esc(d) + '</p>' : '') + '<span class="m3-link-arrow">Čítať viac →</span></a>';
  }
  function navCats() {
    return $$('#navigation .menu-level-1 > li:not(.ext) > a').map(function (a) { return { name: txt(a), url: a.getAttribute('href') }; })
      .filter(function (c) { return c.name; });
  }
  function homeBlock(re) {
    var t = $$('.homepage-group-title, h4').filter(function (h) { return re.test(txt(h)); })[0];
    var list = t && (t.nextElementSibling && t.nextElementSibling.classList.contains('products-block') ? t.nextElementSibling : t.parentNode.querySelector('.products-block'));
    return list ? $$('.product .p[data-micro=product]', list)
      .filter(function (p) { return !p.closest('.products-top'); })
      .map(function (p) { return fromCard(p); }).filter(Boolean) : [];
  }
  function heroHTML() {
    var vals = ['Kvalitné', 'Praktické', 'Udržateľné', 'Vizuálne čisté', 'Premyslené', 'Dlhotrvácne'];
    return '<section class="m3-hero" id="m3-hero" aria-roledescription="carousel" aria-label="Hlavné ponuky">' + deco('m3-hero-loop m3-hero-loop--edge', 'curl') +
      '<div class="m3-wrap m3-hero-inner"><div class="m3-hero-copy" aria-live="polite"><span class="m3-chip m3-chip--plum" data-f="chip"></span><h1 class="m3-display" data-f="title"></h1><p data-f="text"></p>' +
      '<a class="m3-btn m3-btn--primary" data-f="cta" href="#"></a><div class="m3-hero-controls"><button type="button" class="m3-hero-arrow" data-dir="-1" aria-label="Predchádzajúci produkt">' + I.left + '</button>' +
      '<div class="m3-hero-progress"></div><button type="button" class="m3-hero-arrow" data-dir="1" aria-label="Ďalší produkt">' + I.right + '</button><span class="m3-hero-count"></span></div></div>' +
      '<div class="m3-hero-stage"><div class="m3-wheel"></div><span class="m3-price-tag" hidden><span><b></b><small></small></span></span></div></div>' +
      '<div class="m3-wrap m3-hero-values"><div class="m3-values m3-values--hero">' + vals.map(function (v) { return '<span>' + I.check + v + '</span>'; }).join('') + '</div></div></section>';
  }
  /* 15. 12.: dlaždice „Vyhľadajte podľa kategórie“ sú pevné a majú vlastné fotky
     (predtým sa brali z menu a fotka z prvého produktu kategórie). */
  var DLAZDICE = [
    { name: 'Skladovanie', url: '/skladovanie-potravin/', img: 'kat-skladovanie.webp' },
    { name: 'Pečenie', url: '/pomocnici-na-pecenie/', img: 'kat-pecenie.webp' },
    { name: 'Servírovanie', url: '/servirovanie/', img: 'kat-servirovanie.webp' },
    { name: 'Pre deti', url: '/pre-deti/', img: 'kat-pre-deti.webp' },
    { name: 'Na cesty', url: '/na-cesty/', img: 'kat-na-cesty.webp' }
  ];

  function build() {
    if (!document.body.classList.contains('in-index')) return;
    var host = $('.overall-wrapper > .content-wrapper'); if (!host || $('.m3-main')) return;
    var cats = navCats();
    var akcia = cats.filter(function (c) { return /akci|výpred|zľav/i.test(c.name); })[0];
    var mainCats = cats.filter(function (c) { return c !== akcia; });
    // výhody z benefit bannera Shoptetu
    var USP_DEF = [
      { t: 'Doprava zdarma nad 50 \u20ac', d: '\u017diadne skryt\u00e9 poplatky. Nakupujte v\u00fdhodne.' },
      { t: '30 dn\u00ed na vr\u00e1tenie tovaru', d: 'Tovar m\u00f4\u017eete jednoducho vr\u00e1ti\u0165 alebo vymeni\u0165.' },
      { t: '25 rokov sk\u00fasenost\u00ed', d: 'D\u00f4vera budovan\u00e1 rokmi a spokojnos\u0165ou z\u00e1kazn\u00edkov.' },
      { t: 'Overen\u00e9 a kvalitn\u00e9 zna\u010dky', d: 'Vyber\u00e1me iba produkty, ktor\u00fdm sami d\u00f4verujeme.' }
    ];
    /* 15. 12.: Daniel rozhodol, že sa vždy ukazujú len tieto štyri dohodnuté výhody,
       benefit banner Shoptetu sa na úvode neberie. */
    var usp = USP_DEF;
    var blog = $$('.middle-banners-wrapper .banner-wrapper a').map(function (a) {
      var img = $('img', a);
      return { url: a.getAttribute('href'), img: img ? (img.getAttribute('data-src') || img.getAttribute('src')) : '', t: txt($('.extended-banner-title', a)) || (img && img.alt) || '', d: txt($('.extended-banner-text', a)) };
    }).slice(0, 4);
    var brandLinks = ['Amuse', 'Koziol', 'Tupperware'];

    var h = heroHTML() +
      '<section class="m3-brand-band" aria-label="Oficiálny predajca značiek"><div class="m3-wrap"><span>Oficiálny predajca značiek</span><ul>' +
      brandLinks.map(function (b) { return '<li><a href="' + BRAND_URL[b] + '" aria-label="Produkty značky ' + b + '"><img' + (b === 'Koziol' ? ' class="m3-bb-koziol"' : b === 'Tupperware' ? ' class="m3-bb-tupp"' : '') + ' src="' + A + BRAND_LOGO[b] + '" alt="' + b + '" loading="lazy" decoding="async"></a></li>'; }).join('') +
      '</ul></div></section>' +
      '<section class="m3-ad-section" id="m3-odporucame">' + deco('m3-ad-deco m3-ad-deco--s', 'curl') + '<div class="m3-wrap"><h2 class="m3-ad-title">Odporúčame priamo pre vás</h2><div class="m3-ad-grid" data-carousel></div></div></section>' +
      '<section class="m3-section--tight" style="padding-top:0"><div class="m3-wrap"><div class="m3-usp">' +
      usp.slice(0, 4).map(function (u, i) { return '<div class="m3-usp-item">' + USP_ICO[i % 4] + '<h3 class="m3-display">' + esc(u.t) + '</h3><p>' + esc(u.d) + '</p></div>'; }).join('') +
      '</div></div></section>' +
      '<section class="m3-ad-section">' + deco('m3-ad-deco m3-ad-deco--right', 'swoosh') + '<div class="m3-wrap"><h2 class="m3-ad-title">Vyhľadajte podľa kategórie</h2><div class="m3-ad-grid m3-ad-grid--cats" data-carousel>' +
      DLAZDICE.map(function (c) {
        return '<a class="m3-ad-cat-card" href="' + esc(c.url) + '"><div class="m3-ad-media"><img src="' + AK + c.img + '" data-cat="' + esc(c.url) + '" data-m3fix="1" alt="' + esc(c.name) + '" loading="lazy"></div><div class="m3-ad-cat-foot"><div><b>' + esc(c.name) + '</b><small></small></div><span class="m3-go">' + I.go + '</span></div></a>';
      }).join('') + '</div></div></section>' +
      (akcia ? '<section class="m3-section" id="m3-akcie"><div class="m3-wrap"><div class="m3-section-head"><div><h2 class="m3-h-section">Akciová ponuka</h2></div><a class="m3-link-arrow" href="' + esc(akcia.url) + '">Všetky akcie ' + I.arrow + '</a></div><div class="m3-products"></div></div></section>' : '') +
      '<section class="m3-section"><div class="m3-wrap"><div class="m3-why"><div class="m3-why-art" data-loop="#ffffff|0"><img class="m3-why-p m3-why-p1" src="' + A + 'hero-aroma-blue.webp" alt="" loading="lazy" decoding="async"><img class="m3-why-p m3-why-p2" src="' + A + 'hero-tylla-3x200.webp" alt="" loading="lazy" decoding="async"><img class="m3-why-p m3-why-p3" src="' + A + 'hero-tylla-700.webp" alt="" loading="lazy" decoding="async">' +
      '<span class="m3-why-stamp"><b>25</b>rokov<br>skúseností</span></div><div class="m3-why-copy"><span class="m3-eyebrow">Prečo Moje</span><h2 class="m3-display">Moje vám pomáha vyberať si lepšie</h2>' +
      '<p class="m3-lead">Každý deň môže byť jednoduchší s poctivými a premyslenými vecami, ktoré dobre slúžia.</p><ul class="m3-why-list">' +
      WHY.map(function (w) { return '<li><img class="m3-why-3d" src="' + asset(w[0]) + '" alt="" loading="lazy" decoding="async"><div><b>' + w[1] + '</b><small>' + w[2] + '</small></div></li>'; }).join('') +
      '</ul><a class="m3-btn m3-btn--primary" href="/kontakty/">Kontaktujte nás <span aria-hidden="true">→</span></a></div></div></div></section>' +
      '<section class="m3-ad-section m3-rs-ad" id="m3-ritualy">' + deco('m3-ad-deco m3-ad-deco--arrow', 'arrow') + '<div class="m3-wrap"><h2 class="m3-ad-title">Rituály, ktoré robia deň krajším</h2><div class="m3-rs-tabs" role="tablist" aria-label="Rituály">' +
      RITUALS.map(function (r) { return '<button type="button" data-k="' + r.key + '">' + r.short + '</button>'; }).join('') + '</div><div class="m3-rs-grid"></div></div></section>' +
      '<section class="m3-section" style="padding-top:0"><div class="m3-wrap"><div class="m3-brand-feature"><div class="m3-brand-card" data-loop="#a3c3f5|2"><span class="m3-eyebrow">Značka mesiaca</span>' +
      '<img class="m3-brand-logo" src="' + A + 'figma-dopper-logo.png" alt="Dopper" width="300" height="125" loading="lazy" decoding="async"><p>Prvá kolekcia fliaš na svete s certifikáciou Cradle to Cradle Certified® Gold. Od návrhu po koniec životnosti.</p>' +
      '<ul class="m3-facts"><li>' + I.fact + 'Bez BPA, umývateľné v umývačke</li><li>' + I.fact + 'Termo verzie udržia nápoj 12 h</li><li>' + I.fact + 'Náhradné viečka a diely</li></ul>' +
      '<a class="m3-btn m3-btn--primary" href="' + BRAND_URL.Dopper + '">Celá ponuka Dopper <span aria-hidden="true">→</span></a><img class="m3-brand-photo" src="' + A + 'brand-dopper-neon.webp" alt="Farebné fľaše Dopper Original" loading="lazy"></div>' +
      '<div class="m3-products m3-products--3" id="m3-dopper"></div></div></div></section>' +
      '<section class="m3-ad-section" id="m3-novinky">' + deco('m3-ad-deco m3-ad-deco--slash', 'zigzag') + '<div class="m3-wrap"><h2 class="m3-ad-title">Novinky</h2><div class="m3-ad-grid" data-carousel></div></div></section>' +
      ('<section class="m3-section"><div class="m3-wrap"><div class="m3-section-head"><div><h2 class="m3-h-section">Tipy, príbehy a inšpirácie</h2></div><a class="m3-link-arrow" href="/blog/">Celý blog ' + I.arrow + '</a></div><div class="m3-posts">' +
        blog.map(post).join('') +
        '</div></div></section>');

    var main = document.createElement('main'); main.className = 'm3-main'; main.innerHTML = h;
    host.parentNode.insertBefore(main, host);
    document.body.classList.add('m3-home');
    $$('[data-loop]', main).forEach(function (el) { var v = el.getAttribute('data-loop').split('|'); el.insertAdjacentHTML('afterbegin', loop(v[0], +v[1] || 0)); });

    // Odporúčame: Tipy, inak Akciová ponuka zo Shoptetu
    var rec = homeBlock(/^tipy|odporúča/i); if (!rec.length) rec = homeBlock(/akciov/i);
    // Novinky: blok Novinky; ak je ich málo, doplnia sa produkty so štítkom Novinka z akciovej ponuky
    var nov = homeBlock(/novink/i);
    var catOf = {};
    var fill = function () {
      var label = function (p) { var c = catOf[p.url]; if (c) { p.cat = c.name; p.catUrl = c.url; } return p; };
      var r = $('#m3-odporucame .m3-ad-grid', main); r.innerHTML = rec.slice(0, 10).map(label).map(function (p) { return adCard(p); }).join(''); old(r, rec.slice(0, 10));
      var n = $('#m3-novinky .m3-ad-grid', main); n.innerHTML = nov.slice(0, 10).map(label).map(function (p) { return adCard(p, 'new'); }).join(''); old(n, nov.slice(0, 10));
      carousels(main);
      doplnKategorie(r, rec.slice(0, 10)); doplnKategorie(n, nov.slice(0, 10));
    };
    /* Kategóriu poznáme len pri produktoch z 1. strany hlavných kategórií, ostatné
       karty ju nemali (17. 12.). Chýbajúcu doplníme z omrviniek detailu produktu –
       detail() je v sessionStorage, takže sa každý produkt sťahuje najviac raz. */
    var doplnKategorie = function (grid, list) {
      if (!grid) return;
      list.forEach(function (p) {
        if (p.cat) return;
        detail(p.url).then(function (d) {
          if (!d) return;
          // produkt zaradený len v Kompletnej ponuke – nech karta nie je bez riadku kategórie
          if (!d.cat) d = { cat: 'Kompletn\u00e1 ponuka', catUrl: '/e-shop/' };
          p.cat = d.cat; p.catUrl = d.catUrl;
          $$('.m3-ad-card', grid).forEach(function (c) {
            var a = $('.m3-ad-name', c), k = $('.m3-ad-cat', c);
            if (a && k && a.getAttribute('href') === p.url && !txt(k)) { k.textContent = d.cat; if (d.catUrl) k.setAttribute('href', d.catUrl); }
          });
        });
      });
    };
    fill();
    // kategórie produktov kariet a obrázky dlaždíc kategórií (1. strana zoznamu každej kategórie)
    Promise.all(mainCats.concat([{ name: '', url: '/e-shop/' }]).map(function (c) {
      return listing(c.url, c.name).then(function (list) {
        if (c.name) list.forEach(function (p) { if (!catOf[p.url]) catOf[p.url] = c; });
        var img = $('img[data-cat="' + c.url + '"]', main); if (img && !img.getAttribute('data-m3fix') && list[0]) img.src = list[0].img;
        return list;
      });
    })).then(function (all) {
      if (nov.length < 5) {
        var seen = {}; nov.forEach(function (p) { seen[p.url] = 1; });
        [].concat.apply([], all).forEach(function (p) { if (p.isNew && !seen[p.url] && nov.length < 10) { seen[p.url] = 1; nov.push(p); } });
      }
      ['#m3-odporucame', '#m3-novinky'].forEach(function (s) { var g = $(s + ' [data-carousel]', main), w = g && g.closest('.m3-carousel'); if (w) { w.parentNode.insertBefore(g, w); w.parentNode.removeChild(w); g.removeAttribute('data-ready'); g.style.transform = ''; } });
      fill();
    });
    if (akcia) {
      /* Shoptet má na úvodnej stránke vlastný blok „Akciová ponuka“ – berieme
         z neho len produkty, ktoré naozaj majú zľavu (vlajka –X %). Keď blok
         nič nedá, padáme späť na výpis kategórie. */
      var zBloku = homeBlock(/akciov|akcia|v\u00fdpred|z\u013eav/i).filter(function (x) { return x.isAction; });
      var vykresli = function (l) {
        var el = $('#m3-akcie .m3-products', main);
        if (el) { el.innerHTML = l.slice(0, 10).map(card).join(''); old(el, l.slice(0, 10)); }
        var img = $('img[data-cat="' + akcia.url + '"]', main);
        if (img && !img.getAttribute('data-m3fix') && l[0] && l[0].img) img.src = l[0].img;
      };
      if (zBloku.length) vykresli(zBloku);
      else listing(akcia.url, akcia.name).then(vykresli);
    }
    $$('img[data-cat]', main).forEach(function (img) {
      var u = img.getAttribute('data-cat'); if (!img.getAttribute('data-m3fix') && /\/znacka\//.test(u)) img.src = A + 'brand-dopper-neon.webp';
    });
    listing(BRAND_URL.Dopper, 'Dopper').then(function (l) { var dp = $('#m3-dopper', main); dp.innerHTML = l.slice(0, 6).map(card).join(''); old(dp, l.slice(0, 6)); });

    // blog: posledné 4 články zo Shoptetu (/blog/); bez nich stredné bannery úvodu
    getDoc('/blog/').then(function (d) {
      var posts = $$('.news-item', d).slice(0, 4).map(function (it) {
        var a = $('a.title', it), img = $('.image img', it);
        // Shoptet obrázky v zozname odkladá: v src má prázdne SVG a skutočnú
        // adresu v data-src. Bez toho zostali karty bez fotky.
        var src = '';
        if (img) {
          src = img.getAttribute('data-src') || img.getAttribute('data-original') || img.getAttribute('src') || '';
          if (/^data:/.test(src)) src = img.getAttribute('data-src') || img.getAttribute('data-original') || '';
          var ss = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
          if (!src && ss) src = ss.split(',')[0].trim().split(' ')[0];
        }
        // odkazy v zozname bývajú relatívne voči /blog/
        var href = a ? a.getAttribute('href') || '' : '';
        if (href && !/^(https?:)?\/\//.test(href) && href.charAt(0) !== '/') href = '/blog/' + href.replace(/^\.?\//, '');
        return a ? { url: href, img: src, t: txt(a), d: txt($('.description', it)) } : null;
      }).filter(Boolean);
      var box = $('.m3-posts', main); if (!posts.length || !box) return;
      box.innerHTML = posts.map(post).join('');
    });
    rituals(main);
    hero(main);
    headerOnHero();
  }

  /* ---------- Rituály ---------- */
  function rituals(main) {
    var sec = $('#m3-ritualy', main);
    var render = function (key) {
      var r = RITUALS.filter(function (x) { return x.key === key; })[0] || RITUALS[0];
      $$('.m3-rs-tabs button', sec).forEach(function (b) { b.classList.toggle('m3-is-on', b.getAttribute('data-k') === r.key); });
      var grid = $('.m3-rs-grid', sec);
      grid.innerHTML = '<div class="m3-rs-photo" style="--rs-bg:' + r.bg + '"><img src="' + asset(r.photo) + '" alt="' + esc(r.name) + '" style="object-position:' + r.pos + '" loading="lazy">' +
        '<span class="m3-rs-cap"><b class="m3-display">' + esc(r.name) + '</b><small>' + esc(r.text) + '</small></span></div>';
      grid.classList.add('m3-is-loading');
      Promise.all(r.products.map(function (x) { return detail(x[0], x[1]); })).then(function (ps) {
        if (!$('.m3-rs-tabs .m3-is-on', sec) || $('.m3-rs-tabs .m3-is-on', sec).getAttribute('data-k') !== r.key) return;
        var seen = {};
        grid.insertAdjacentHTML('beforeend', ps.filter(function (p) { if (!p || seen[p.url]) return false; seen[p.url] = 1; return true; }).map(function (p) { return adCard(p); }).join(''));
        grid.classList.remove('m3-is-loading');
      });
    };
    $('.m3-rs-tabs', sec).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) render(b.getAttribute('data-k')); });
    render(RITUALS[0].key);
  }

  /* ---------- hero (port js/hero.js) ---------- */
  function hero(main) {
    var heroEl = $('#m3-hero', main), root = document.documentElement;
    var copy = $('.m3-hero-copy', heroEl), wheel = $('.m3-wheel', heroEl), tag = $('.m3-price-tag', heroEl), lp = $('.m3-hero-loop', heroEl);
    var prog = $('.m3-hero-progress', heroEl), count = $('.m3-hero-count', heroEl);
    var TIME = 8000, STEP = 42, n = SLIDES.length;
    heroEl.style.setProperty('--hero-time', TIME + 'ms');
    var logo = function (b, cls, i) {
      var lz = i === 0 ? '' : ' loading="lazy" decoding="async"';
      if (/^(https?:)?\/\//.test(b) || String(b).charAt(0) === '/') return '<img class="' + cls + '" src="' + esc(b) + '" alt=""' + lz + '>';
      return BRAND_LOGO[b] ? '<img class="' + cls + '" src="' + A + BRAND_LOGO[b] + '" alt="' + esc(b) + '"' + lz + '>' : '<b class="' + cls + ' m3-is-text">' + esc(b) + '</b>';
    };
    /* Hero má 14 snímok. Načítavať všetky fotky hneď je zbytočné – vidno len prvú,
       ostatné dostanú loading="lazy" a prehliadač si ich vypýta, keď na ne príde rad. */
    var lazy = function (i) { return i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'; };
    /* loading="lazy" tu nestačí – všetky snímky sú blízko obrazovky, takže si ich
       prehliadač vypýta hneď (7 fotiek, ~320 kB). Zdroj dáme len prvej snímke,
       ostatné do data-m3src a doťahujeme ich až keď na ne príde rad. */
    var zdroj = function (u, i) { return (i === 0 ? ' src="' : ' data-m3src="') + esc(u) + '"'; };
    var corner = function (s, i) {
      if (s.product && s.product.p) {
        var p = s.product;
        return '<a class="m3-wi-corner m3-wi-prod' + (p.tall ? ' m3-is-tall' : '') + '" href="' + esc(p.p[0]) + '"' + (p.size ? ' style="--ps:' + p.size + (p.origin ? ';--po:' + p.origin : '') + '"' : '') +
          '><img' + zdroj(asset(p.img), i) + ' alt=""' + lazy(i) + '><span class="m3-wi-pcard"><span></span><b></b></span></a>';
      }
      if (s.brand) return '<a class="m3-wi-corner m3-wi-brand" href="' + esc(BRAND_URL[s.brand] || s.href || '/znacky/') + '" title="Všetky produkty značky ' + esc(s.brand) + '" aria-label="Všetky produkty značky ' + esc(s.brand) + '"><span class="m3-wi-badge">' + logo(s.brand, 'm3-wi-blogo', i) + '</span></a>';
      return '';
    };
    wheel.innerHTML = SLIDES.map(function (s, i) {
      return '<div class="m3-wheel-item' + (s.photo ? ' m3-is-photo' : '') + (s.product || s.brand ? ' m3-has-corner' : '') + '"><div class="m3-float"><img' + zdroj(asset(s.img), i) + ' alt="' + esc(s.alt) + '"' + (s.pos ? ' style="object-position:' + s.pos + '"' : '') + lazy(i) + '></div>' + corner(s, i) + '</div>';
    }).join('');
    var items = [].slice.call(wheel.children);
    prog.innerHTML = SLIDES.map(function (_, i) { return '<button type="button" aria-label="Produkt ' + (i + 1) + '"><i></i></button>'; }).join('');
    var dots = [].slice.call(prog.children);
    // prázdne rožné kartičky (bez názvu produktu alebo bez loga) nemajú čo ukázať
    var upratRohy = function () {
      [].slice.call(wheel.querySelectorAll('.m3-wi-corner')).forEach(function (a) {
        var ok;
        if (a.classList.contains('m3-wi-prod')) {
          var c = a.querySelector('.m3-wi-pcard');
          ok = !!(c && c.textContent.replace(/\s+/g, '').length);
        } else {
          var im = a.querySelector('img'), b = a.querySelector('b');
          ok = im ? (!im.complete || im.naturalWidth > 0) : !!(b && b.textContent.trim().length);
        }
        a.classList.toggle('m3-wi-off', !ok);
      });
    };
    wheel.addEventListener('error', upratRohy, true);
    wheel.addEventListener('load', upratRohy, true);
    setTimeout(upratRohy, 1200);
    setTimeout(upratRohy, 4000);

    // odkaz a živé údaje produktu slidu
    var linkOf = function (s) { return s.href || (s.p && s.p[0]) || (s.ritual ? '#m3-ritualy' : (s.product && s.product.p[0])) || '/e-shop/'; };
    var live = function (i) {
      var s = SLIDES[i], ref = s.p || (s.product && s.product.p); if (!ref || s._live) return;
      s._live = 1;
      // hero je nad ohybom – jeho produkt má prednosť pred ostatnými sekciami
      detail(ref[0], ref[1], true).then(function (p) {
        if (!p) return;
        if (s.p) s.href = p.url;
        if (!s.img && p.img) {
          s.img = p.img;
          var ii = $('.m3-float img', items[i]);
          if (ii) { ii.src = p.img; ii.alt = p.name || ''; }
        }
        if (s.product) { var a = $('.m3-wi-prod', items[i]); if (a) { a.href = p.url; $('.m3-wi-pcard span', a).textContent = nb(p.name + (p.variant ? ' ' + p.variant : '')); $('.m3-wi-pcard b', a).textContent = eur(p.price); upratRohy(); } if (!s.href && !s.ritual) s.href = p.url; }
        s.disc = disc(p);
        if (i === cur()) { var c = $('[data-f=cta]', copy); c.href = linkOf(s); showTag(s); }
      });
    };
    var showTag = function (s) {
      var t = s.tag || (s.tagT && s.disc ? ['−' + s.disc + ' %', s.tagT] : null);
      if (t) { tag.hidden = false; $('b', tag).textContent = t[0]; $('small', tag).textContent = t[1]; } else tag.hidden = true;
    };
    var pos = 0, timer, first = true, lastA = [];
    var cur = function () { return ((pos % n) + n) % n; };
    var place = function () {
      items.forEach(function (el, i) {
        var off = ((i - pos) % n + n) % n; if (off > n / 2) off -= n;
        var a = off * STEP, s = SLIDES[i];
        var set = function () {
          el.style.setProperty('--a', a + 'deg'); el.style.setProperty('--s', off === 0 ? s.scale : .62); el.style.setProperty('--o', off === 0 ? 1 : 0);
          el.style.setProperty('--tilt', (off === 0 ? (s.photo ? -Math.abs(s.tilt) : 0) : -Math.abs(off) * 10) + 'deg');
        };
        if (lastA[i] == null || Math.abs(a - lastA[i]) > STEP * 1.5) { el.classList.add('m3-no-anim'); set(); void el.offsetWidth; el.classList.remove('m3-no-anim'); } else set();
        lastA[i] = a; el.classList.toggle('m3-is-current', off === 0); el.setAttribute('aria-hidden', off !== 0);
      });
    };
    var fillCopy = function (s) {
      $('[data-f=chip]', copy).textContent = s.chip; $('[data-f=title]', copy).textContent = s.title; $('[data-f=text]', copy).textContent = s.text;
      var c = $('[data-f=cta]', copy); c.innerHTML = esc(s.cta) + ' <span aria-hidden="true">→</span>'; c.href = linkOf(s);
      showTag(s);
    };
    var doplnFotky = function (i) {
      var it = items[i]; if (!it) return;
      [].slice.call(it.querySelectorAll('img[data-m3src]')).forEach(function (im) {
        var u = im.getAttribute('data-m3src'); im.removeAttribute('data-m3src');
        if (u) im.src = u;
      });
    };
    var go = function (target) {
      pos = target; var i = cur(), s = SLIDES[i];
      root.style.setProperty('--hero-bg', s.bg); root.style.setProperty('--hero-loop', s.loop);
      lp.style.setProperty('--loop-rot', s.loopRot + 'deg'); lp.style.setProperty('--loop-s', [1, 1.06, .96, 1.08, 1.02, .98, 1.05][i % 7]);
      if (!first) { lp.classList.remove('m3-orbit'); void lp.offsetWidth; lp.classList.add('m3-orbit'); }
      place(); live(i); live((i + 1) % n);
      doplnFotky(i); doplnFotky((i + 1) % n); doplnFotky((i + 2) % n); doplnFotky((i + n - 1) % n);
      if (first) { fillCopy(s); first = false; }
      else {
        copy.classList.add('m3-is-out'); tag.classList.add('m3-is-out');
        setTimeout(function () { fillCopy(SLIDES[cur()]); copy.classList.remove('m3-is-out'); tag.classList.remove('m3-is-out'); }, 420);
      }
      dots.forEach(function (d, k) { d.classList.toggle('m3-is-done', k < i); d.classList.remove('m3-is-active'); void d.offsetWidth; d.classList.toggle('m3-is-active', k === i); });
      count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      restart();
    };
    var restart = function () { clearTimeout(timer); if (!heroEl.classList.contains('m3-is-paused')) timer = setTimeout(function () { go(pos + 1); }, TIME); };
    wheel.addEventListener('click', function (e) {
      if (!e.target.closest('.m3-wheel-item.m3-is-current') || e.target.closest('.m3-wi-corner')) return;
      location.href = linkOf(SLIDES[cur()]);
    });
    heroEl.addEventListener('click', function (e) {
      var b = e.target.closest('.m3-hero-arrow'); if (b) go(pos + +b.getAttribute('data-dir'));
      var d = e.target.closest('.m3-hero-progress button'); if (d) go(pos + (dots.indexOf(d) - cur()));
      var c = e.target.closest('[data-f=cta]'), s = SLIDES[cur()];
      if (c && s.ritual) { e.preventDefault(); var bt = $('#m3-ritualy [data-k="' + s.ritual + '"]'); if (bt) bt.click(); $('#m3-ritualy').scrollIntoView({ behavior: 'smooth' }); }
    });
    document.addEventListener('visibilitychange', function () { heroEl.classList.toggle('m3-is-paused', document.hidden); restart(); });
    var x0 = null;
    heroEl.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(pos + (dx < 0 ? 1 : -1)); x0 = null; });
    go(0);
    // karta s názvom a cenou nad produktom (desktop)
    if (matchMedia('(hover: hover) and (min-width: 861px)').matches) {
      var placeCard = function (a) {
        var img = $('img', a), cardEl = $('.m3-wi-pcard', a); if (!img || !cardEl || !img.naturalWidth) return;
        var r = img.getBoundingClientRect(), ar = img.naturalWidth / img.naturalHeight, w = r.width, hh = r.height;
        if (w / hh > ar) w = hh * ar; else hh = w / ar;
        var ab = a.getBoundingClientRect(), sc = ab.height / (a.offsetHeight || ab.height) || 1;
        var top = r.top + (r.height - hh) / 2, cx = r.left + r.width / 2;
        cardEl.style.top = 'auto'; cardEl.style.right = 'auto';
        cardEl.style.bottom = ((ab.bottom - top) / sc + 8) + 'px'; cardEl.style.left = ((cx - ab.left) / sc - cardEl.offsetWidth / 2) + 'px';
      };
      document.addEventListener('mouseover', function (e) { var a = e.target.closest && e.target.closest('.m3-wi-prod'); if (a) placeCard(a); });
    }
  }

  /* ---------- hlavička vo farbe hero ---------- */
  function headerOnHero() {
    var hd = $('#header'), he = $('#m3-hero'); if (!hd || !he) return;
    var on = function () { hd.classList.toggle('m3-solid', he.getBoundingClientRect().bottom < hd.offsetHeight + 10); };
    addEventListener('scroll', on, { passive: true }); on();
  }

  // pomocníci pre ďalšie vrstvy (stránky rituálov)
  // pozor: objekt dopĺňame, nie prepisujeme – iné moduly si doň vešajú vlastné funkcie
  window.MojeHome = Object.assign(window.MojeHome || {}, { detail: detail, adCard: adCard, listing: listing, nb: nb, eur: eur, carousels: carousels });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(build, 0); }); else setTimeout(build, 0);
})();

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

/* =====================================================================
   v3.6 – stránka kategórie podľa prototypu (kategoria.html)
   Farebný pás pod hlavičkou: omrvinky, nadpis a popis kategórie (presunuté prvky Shoptetu)
   a podkategórie ako štítky s obrázkom a počtom. Filtre, radenie a stránkovanie ostávajú
   Shoptetu (AJAX), menia sa štýlom; karty produktov prekresľuje v3-karty.js.
   ===================================================================== */
(function () {
  'use strict';
  var A = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@1cc2d9a2fad7b45fc2144d8372ea98b8f80d5955/assets/p-';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var word = function (n) { return n === 1 ? 'produkt' : (n >= 2 && n <= 4 ? 'produkty' : 'produktov'); };

  function band() {
    if ($('.m3-cat-band')) return;
    var h1 = $('#content .category-title, #content h1'); if (!h1) return;
    var top = $('#content .category-top');
    var crumbs = $$('.breadcrumbs [itemprop=itemListElement]').map(function (it, i, all) {
      var a = $('a', it), name = txt($('[itemprop=name]', it)) || (i === 0 ? 'Domov' : '');
      if (i === 0) name = 'Domov';
      return i === all.length - 1 || !a ? '<span aria-current="page">' + esc(name || txt(h1)) + '</span>' : '<a href="' + esc(a.getAttribute('href')) + '">' + esc(name) + '</a>';
    });
    var subs = $$('#content ul.subcategories > li > a').map(function (a) {
      var img = $('img', a), cnt = $('.m-sc-count', a), n = cnt ? parseInt(txt(cnt), 10) : NaN;
      return '<a class="m3-subcat m3-subcat--text m3-subcat--img" href="' + esc(a.getAttribute('href')) + '">' +
        (img ? '<img src="' + esc((img.getAttribute('data-src') || img.getAttribute('src') || '').trim()) + '" alt="" loading="lazy" decoding="async">' : '') +
        esc(txt($('.text', a)) || txt(a)) + (isNaN(n) ? '' : '<small>' + n + '</small>') + '</a>';
    });
    var b = document.createElement('div');
    b.className = 'm3-cat-band';
    b.innerHTML = '<span class="m3-loop m3-deco" style="--src:url(' + A + 'loops-swoosh.svg);--deco-c:#c4b4f1" aria-hidden="true"></span>' +
      '<div class="m3-wrap"><nav class="m3-crumbs" aria-label="Omrvinky">' + crumbs.join('<span>/</span>') + '</nav><header class="m3-cat-hero"></header></div>';
    var hero = $('.m3-cat-hero', b);
    hero.appendChild(h1);
    var perex = $('#content .category-perex'); if (perex) hero.appendChild(perex);
    if (subs.length) hero.insertAdjacentHTML('beforeend', '<div class="m3-subcats">' + subs.join('') + '</div>');
    var cw = $('#content-wrapper'); cw.parentNode.insertBefore(b, cw);
    if (top) top.classList.add('m3-moved');
    document.body.classList.add('m3-cat');
    // počty v štítkoch dopĺňa v2 (m-sc-count) neskôr – prepísať, keď prídu
    if ($$('#content ul.subcategories .m-sc-count').length < subs.length) {
      var mo = new MutationObserver(function () {
        $$('#content ul.subcategories > li > a').forEach(function (a, i) {
          var c = $('.m-sc-count', a), s = $$('.m3-subcat', b)[i]; if (!c || !s || $('small', s)) return;
          var n = parseInt(txt(c), 10); if (!isNaN(n)) s.insertAdjacentHTML('beforeend', '<small>' + n + '</small>');
        });
      });
      if (top) mo.observe(top, { childList: true, subtree: true });
    }
  }

  // hlavička vo farbe pásu, kým je pás pod ňou
  function header() {
    var hd = $('#header'), bd = $('.m3-cat-band'); if (!hd || !bd) return;
    var on = function () { hd.classList.toggle('m3-solid', bd.getBoundingClientRect().bottom < hd.offsetHeight + 10); };
    addEventListener('scroll', on, { passive: true }); on();
  }

  // filtre: nadpis „Dostupnosť“, tlačidlo Filtre a výber radenia (mobil), počet produktov
  // vo filtri ukáž najviac päť možností, zvyšok pod tlačidlom
  function limitFilters() {
    $$('#filters .filter-section').forEach(function (sec) {
      if (sec.getAttribute('data-m3f') || sec.classList.contains('m3-vol')) return;
      // farby majú vlastnú mriežku a ukazujú sa všetky – tlačidlo sem nepatrí
      if (sec.classList.contains('m3-fcolors')) {
        sec.setAttribute('data-m3f', '1');
        var st = $('.m3-fmore', sec); if (st) st.remove();
        $$('.m3-fhide', sec).forEach(function (x) { x.classList.remove('m3-fhide'); });
        sec.classList.remove('m-short');
        return;
      }
      var fs = $('fieldset', sec); if (!fs) return;
      var items = [].slice.call(fs.children).filter(function (n) { return n.nodeType === 1 && $('input', n); });
      sec.setAttribute('data-m3f', '1');
      var cap = sec.classList.contains('m3-fcolors') ? 12 : 5;
      if (items.length <= cap) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm3-fmore';
      var set = function (open) {
        var shown = 0;
        items.forEach(function (d) {
          var i = $('input', d), on = i && i.checked;
          var vis = open || on || shown < cap;
          if (vis && !open) shown++;
          d.classList.toggle('m3-fhide', !vis);
        });
        btn.textContent = open ? 'Zobrazi\u0165 menej' : 'Zobrazi\u0165 v\u0161etko (' + items.length + ')';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      set(false);
      btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
      fs.parentNode.insertBefore(btn, fs.nextSibling);
    });
  }

  /* Poradie filtrov: cena, značka, farba, objem, materiál, vhodnosť, zvyšok.
     Sekcie sa nedajú vybrať v CSS podľa názvu, tak ich zoradíme tu. */
  function poradieFiltrov() {
    var wrap = $('#filters'); if (!wrap) return;
    var PORADIE = [/^farb/i, /^objem/i, /^materi/i, /^vhodn/i];
    var sl = $('.slider-wrapper:not(.filter-section-count)', wrap);
    if (sl) sl.style.order = '1';
    var vyr = $('.filter-section-manufacturer', wrap);
    if (vyr) vyr.style.order = '2';
    var i = 0;
    $$('.filter-section-parametric', wrap).forEach(function (sec) {
      var nazov = txt($('h4', sec)) || '';
      var k = -1;
      PORADIE.forEach(function (re, j) { if (k < 0 && re.test(nazov)) k = j; });
      sec.style.order = k >= 0 ? String(3 + k) : String(20 + (i++));
    });
    // dostupnosť hore (rozhodnutie Daniela 16. 12.), ostatné áno/nie filtre dole
    $$('.filter-section-boolean, .filter-section', wrap).forEach(function (sec) {
      var nazov = txt($('h4', sec)) || '';
      if (/dostupn/i.test(nazov)) sec.style.order = '0';
      else if (sec.classList.contains('filter-section-boolean')) sec.style.order = '80';
    });
  }

  // vo filtri ukáž najviac desať skupín, zvyšok pod tlačidlom
  // vsetky skupiny filtrov su vidiet stale (rozhodnutie Daniela 16. 12.)
  function limitGroups() {
    var wrap = $('#filters'); if (!wrap) return;
    $$('.filter-section', wrap).forEach(function (x) { x.classList.remove('m3-fhide'); });
    var btn = $('.m3-fgroups', wrap); if (btn) btn.remove();
  }

  // hodnoty cenového posuvníka patria pod lištu, nie na jazdce
  function sliderVals() {
    $$('#filters .slider-wrapper').forEach(function (w) {
      var head = $('.slider-header', w); if (!head) return;
      ['.from', '.to'].forEach(function (sel) {
        var v = $(sel, w);
        if (v && v.parentNode !== head) head.appendChild(v);
      });
    });
  }

  // farby ako krúžky, ako v prototype
  var COLORS = {
    'biela': '#ffffff', 'cierna': '#241820', 'siva': '#9a9a9a', 'bezova': '#e8dcc8', 'hneda': '#8b5a2b',
    'cervena': '#d6453c', 'oranzova': '#f0883c', 'zlta': '#f2c744', 'zelena': '#5aa469', 'svetlozelena': '#9ccc8f',
    'tmavozelena': '#2f6b43', 'modra': '#4a6fd4', 'svetlomodra': '#a8c4ee', 'tmavomodra': '#27408b',
    'fialova': '#8a6fd4', 'ruzova': '#e58bb0', 'zlata': '#c9a227', 'strieborna': '#c0c0c0', 'medena': '#b87333',
    'tyrkysova': '#49b6b0', 'kremova': '#f3ead7', 'piskova': '#e3d2b0', 'antracitova': '#3b3b3b',
    'seda': '#9a9a9a', 'koralova': '#f47a63', 'bordova': '#81003b', 'bledomodra': '#a8c4ee',
    'mentolova': '#a6e3c9', 'tmavosiva': '#5a5a5a', 'tmavoseda': '#5a5a5a', 'okrova': '#c9a227',
    'transparentna': 'linear-gradient(135deg, #ffffff 45%, #dfe7ec 55%)',
    'priehladna': 'linear-gradient(135deg, #ffffff 45%, #dfe7ec 55%)'
  };
  function key(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  }
  function colorFilter() {
    $$('#filters .filter-section-parametric').forEach(function (sec) {
      if (!/^farba/i.test(txt($('h4', sec)))) return;
      sec.classList.add('m3-fcolors');
      var fs = $('fieldset', sec);
      var grid = fs && $('.m3-fsw-grid', fs);
      if (fs && !grid) { grid = document.createElement('div'); grid.className = 'm3-fsw-grid'; fs.appendChild(grid); }
      $$('fieldset > div', sec).forEach(function (row) {
        var lab = $('.filter-label', row); if (!lab || lab.getAttribute('data-m3c')) return;
        lab.setAttribute('data-m3c', '1');
        var full = txt(lab);
        var name = full.replace(/\s*\d+\s*$/, '').trim();
        var c = COLORS[key(name)];
        row.classList.add('m3-fsw');
        lab.setAttribute('title', full);
        lab.setAttribute('aria-label', full);
        if (c) lab.style.setProperty('--sw', c); else lab.classList.add('m3-fsw-mix');
        var t = document.createElement('span');
        t.className = 'm3-fsw-name';
        t.textContent = name;
        lab.appendChild(t);
        if (grid && row.parentNode !== grid) grid.appendChild(row);
      });
    });
  }

  // objem ako posuvník namiesto zoznamu políčok
  function toL(v) {
    var t = String(v).toLowerCase().replace(/\s/g, '').replace(',', '.');
    var m = t.match(/-?\d+(\.\d+)?/); if (!m) return null;
    var n = parseFloat(m[0]);
    if (/ml\b|ml$/.test(t)) return n / 1000;
    if (/\bdl\b|dl$/.test(t)) return n / 10;
    return n;
  }
  function volumeSlider() {
    var sec = $$('#filters .filter-section-parametric').filter(function (x) { return /^objem/i.test(txt($('h4', x))); })[0];
    if (!sec || sec.getAttribute('data-m3v')) return;
    var items = $$('input[name="pv[]"]', sec).map(function (i) {
      return { i: i, n: toL(i.value), label: String(i.value).trim(), row: i.closest('div') };
    }).filter(function (x) { return x.n != null && x.row; });
    if (items.length < 3) return;
    items.sort(function (a, b) { return a.n - b.n; });
    sec.setAttribute('data-m3v', '1');
    sec.classList.add('m3-vol');

    var last = items.length - 1;
    var lo = 0, hi = last;
    var on = items.map(function (x, k) { return x.i.checked ? k : -1; }).filter(function (k) { return k >= 0; });
    if (on.length) { lo = on[0]; hi = on[on.length - 1]; }

    var box = document.createElement('div');
    box.className = 'm3-rng';
    box.innerHTML = '<div class="m3-rng-track"><i class="m3-rng-fill"></i>' +
      '<button type="button" class="m3-rng-h" data-h="0" aria-label="Najmen\u0161\u00ed objem"></button>' +
      '<button type="button" class="m3-rng-h" data-h="1" aria-label="Najv\u00e4\u010d\u0161\u00ed objem"></button></div>' +
      '<div class="m3-rng-vals"><span class="m3-rng-from"></span><span class="m3-rng-to"></span></div>';
    var fs = $('fieldset', sec) || $('.param-filter-top', sec);
    (fs ? fs.parentNode : sec).insertBefore(box, fs || null);

    var track = $('.m3-rng-track', box), fill = $('.m3-rng-fill', box);
    var hs = $$('.m3-rng-h', box), vFrom = $('.m3-rng-from', box), vTo = $('.m3-rng-to', box);
    function pct(k) { return last ? (k / last) * 100 : 0; }
    function draw() {
      hs[0].style.left = pct(lo) + '%';
      hs[1].style.left = pct(hi) + '%';
      fill.style.left = pct(lo) + '%';
      fill.style.width = (pct(hi) - pct(lo)) + '%';
      vFrom.textContent = items[lo].label;
      vTo.textContent = items[hi].label;
      hs[0].setAttribute('aria-valuetext', items[lo].label);
      hs[1].setAttribute('aria-valuetext', items[hi].label);
    }
    // Shoptet filtruje cez adresu: ?pv<id filtra>=<id hodnoty>,<id hodnoty>
    var fid = items[0].i.getAttribute('data-filter-id') || '';
    var key = 'pv' + fid;
    function apply() {
      var all = lo === 0 && hi === last;
      var ids = all ? [] : items.slice(lo, hi + 1).map(function (x) {
        return String(x.i.id || '').replace(/^pv\[\]/, '');
      }).filter(Boolean);
      var qs = location.search.replace(/^\?/, '').split('&').filter(function (p) {
        return p && p.split('=')[0] !== key;
      });
      if (ids.length) qs.push(key + '=' + ids.join(','));
      location.href = location.pathname + (qs.length ? '?' + qs.join('&') : '');
    }
    function idxFromX(x) {
      var r = track.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (x - r.left) / (r.width || 1)));
      return Math.round(p * last);
    }
    var drag = null;
    function move(e) {
      if (drag === null) return;
      var k = idxFromX(e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX));
      if (drag === 0) lo = Math.min(k, hi); else hi = Math.max(k, lo);
      draw();
    }
    function up() {
      if (drag === null) return;
      drag = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      apply();
    }
    hs.forEach(function (h, k) {
      h.addEventListener('pointerdown', function (e) {
        e.preventDefault(); drag = k;
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
      });
      h.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        if (!d) return;
        e.preventDefault();
        if (k === 0) lo = Math.min(Math.max(0, lo + d), hi); else hi = Math.max(Math.min(last, hi + d), lo);
        draw(); apply();
      });
    });
    draw();
  }

  function tools() {
    colorFilter(); volumeSlider(); limitFilters(); poradieFiltrov(); limitGroups(); sliderVals();
    var bool = $('#filters .filter-section-boolean');
    if (bool && !$('h4', bool)) bool.insertAdjacentHTML('afterbegin', '<h4><span>Dostupnosť</span></h4>');
    var head = $('#category-header'); if (!head) return;
    if (!$('.m3-filter-toggle', head) && $('#filters')) {
      head.insertAdjacentHTML('afterbegin', '<button type="button" class="m3-filter-toggle">Filtre</button>');
      $('.m3-filter-toggle', head).addEventListener('click', function () { document.body.classList.toggle('m3-filters-open'); });
    }
    var ul = $('.listSorting__controls', head);
    if (ul) {
      var sel = $('.m3-sort-sel select', head);
      if (!sel) {
        head.insertAdjacentHTML('beforeend', '<label class="m3-sort-sel"><span>Zoradiť</span><select aria-label="Zoradiť produkty"></select></label>');
        sel = $('.m3-sort-sel select', head);
        sel.addEventListener('change', function () { var b = $('.listSorting__control[data-sort="' + sel.value + '"]', head); if (b) b.click(); });
      }
      var opts = $$('.listSorting__control', ul).map(function (b) {
        return '<option value="' + esc(b.getAttribute('data-sort')) + '"' + (b.classList.contains('listSorting__control--current') ? ' selected' : '') + '>' + esc(txt(b)) + '</option>';
      }).join('');
      // porovnávať s vlastným podpisom, nie s innerHTML: prehliadač vráti selected="", takže
      // porovnanie nikdy nesedelo a select sa prepisoval každých 50 ms dookola
      if (sel.getAttribute('data-m3sig') !== opts) { sel.innerHTML = opts; sel.setAttribute('data-m3sig', opts); }
    }
    var tot = $('.listItemsTotal', head), n = tot && parseInt(txt($('strong', tot)), 10);
    if (tot && !isNaN(n)) { var s = n + ' ' + word(n); if (txt(tot) !== s) tot.textContent = s; }
    var more = $('.loadMore__button');
    if (more && txt(more) !== 'Zobraziť ďalšie produkty') more.textContent = 'Zobraziť ďalšie produkty';
  }

  /* Spodný text kategórie môže mať FAQ (h2 „Časté otázky…“ + h3/p alebo p+strong).
     Prerobíme ho na rozbaľovačku v samostatnej sekcii ako na stránke Kontakt. */
  function faq() {
    var box = $('.category__secondDescription, .category-description');
    if (!box) return;
    var h = $$('h2, h3', box).filter(function (x) { return /\u010dast\u00e9 ot\u00e1zky|faq/i.test(txt(x)); })[0];
    if (!h || h.getAttribute('data-m3faq')) return;
    h.setAttribute('data-m3faq', '1');
    var sek = document.createElement('section');
    sek.className = 'm3-cat-faq';
    var in_ = document.createElement('div');
    in_.className = 'm3-cat-faq-in';
    var nadpis = document.createElement('h2');
    nadpis.textContent = txt(h);
    in_.appendChild(nadpis);
    var n = h.nextElementSibling, made = 0;
    while (n) {
      var next = n.nextElementSibling;
      var q = '';
      if (/^H[34]$/.test(n.tagName)) q = txt(n);
      else if (n.tagName === 'P') { var b2 = $('strong, b', n); if (b2 && txt(b2) && txt(n) === txt(b2)) q = txt(b2); }
      if (!q) { if (n.tagName === 'H2') break; n = next; continue; }
      var odp = next && next.tagName === 'P' ? next : null;
      if (!odp) { n = next; continue; }
      var d = document.createElement('details');
      d.className = 'm3-faq-item';
      d.innerHTML = '<summary>' + esc(q) + '</summary><div>' + odp.innerHTML + '</div>';
      in_.appendChild(d);
      next = odp.nextElementSibling;
      odp.remove(); n.remove(); made++;
      n = next;
    }
    if (!made) return;
    sek.appendChild(in_);
    h.parentNode.insertBefore(sek, h.nextSibling);
    h.remove();
    document.body.classList.add('m3-cat-hasfaq');
  }

  function start() {
    var b = document.body.classList;
    if (!b.contains('type-category') && !b.contains('type-manufacturer-detail')) return;
    band(); header(); tools(); faq();
    var t;
    var mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(tools, 50); });
    mo.observe($('#content') || document.body, { childList: true, subtree: true });
    // filtre Shoptet prekresľuje mimo #content
    var fw = $('#filters-wrapper') || $('aside.sidebar');
    if (fw) mo.observe(fw, { childList: true, subtree: true });
    // posuvník ceny stavia Shoptet neskôr, preto sa ešte pár ráz vrátime
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(tools, ms); });
    [400, 1500].forEach(function (ms) { setTimeout(faq, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();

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
    /* cena nemusí byť priamym dieťaťom .p-info-wrapper – doplnok ju môže zabaliť;
       nájdeme teda toho predka, ktorý priamym dieťaťom je */
    var kotva = price;
    while (kotva.parentNode && kotva.parentNode !== info) kotva = kotva.parentNode;
    if (!kotva.parentNode) return;
    info.insertBefore(box, kotva);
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
    nedostupne(box, info);
  }

  /* nedostupný produkt: v prototype je priamo pod cenou formulár
     „Dajte mi vedieť, keď bude skladom" (prihlásenie na Strážneho psa) */
  function nedostupne(box, info) {
    if ($('.m3-pd-out', box)) return;
    var kup = $('.add-to-cart button[type=submit], .add-to-cart .btn-cart, .add-to-cart .add-to-cart-button', info);
    var nedost = !kup || kup.disabled || /nedostup|vypred|nie je skladom/i.test(txt($('.availability-value', info)) || '');
    if (!nedost) return;
    var pid = $('input[name=productId]'), prid = $('input[name=priceId]');
    if (!pid) return;
    var out = el('div', 'm3-pd-out',
      '<form class="m3-pd-watch" novalidate>' +
      '<label for="m3-watch-mail"><b>Dajte mi vedie\u0165, ke\u010f bude skladom</b>' +
      '<small>Po\u0161leme v\u00e1m jeden e-mail, hne\u010f ako produkt naskladn\u00edme. Ni\u010d in\u00e9.</small></label>' +
      '<div class="m3-pd-watch-row"><input id="m3-watch-mail" type="email" autocomplete="email" placeholder="V\u00e1\u0161 e-mail" required>' +
      '<button class="m3-btn m3-btn--p" type="submit">Upozorni\u0165 ma</button></div></form>');
    var cart = $('.add-to-cart', info);
    box.insertBefore(out, cart && cart.parentNode === box ? cart.nextSibling : null);
    $('form', out).addEventListener('submit', function (e) {
      e.preventDefault();
      var i = $('input[type=email]', out), v = (i.value || '').trim();
      if (!/^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(v)) {
        var st = $('.m3-pd-watch-err', out) || out.appendChild(el('p', 'm3-pd-watch-err'));
        st.textContent = 'Zadajte e-mail v tvare meno@domena.sk.';
        i.focus(); return;
      }
      var fd = new FormData();
      fd.append('productId', pid.value);
      if (prid) fd.append('priceId', prid.value);
      fd.append('onStock', '1');
      fd.append('email', v);
      if (window.shoptet && shoptet.csrf && shoptet.csrf.token) fd.append('__csrf__', shoptet.csrf.token);
      var tl = $('button[type=submit]', out); tl.disabled = true;
      fetch('/action/ProductDetail/watchdogSetup', { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function (r) { return r.text(); })
        .then(function () {
          out.innerHTML = '<p class="m3-pd-watch-ok"><span aria-hidden="true">\u2713</span><span><b>Hotovo, d\u00e1me v\u00e1m vedie\u0165.</b>' +
            '<small>Ke\u010f bude produkt skladom, po\u0161leme e-mail na ' + esc(v) + '.</small></span></p>';
        })
        .catch(function () {
          tl.disabled = false;
          var st2 = $('.m3-pd-watch-err', out) || out.appendChild(el('p', 'm3-pd-watch-err'));
          st2.textContent = 'Nepodarilo sa to odosla\u0165, sk\u00faste to pros\u00edm znova.';
        });
    });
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
  }

  // akcie (tlač, otázka, strážny pes, zdieľať) a pásik značky
  function extras() {
    var info = $('.p-info-wrapper'); if (!info || $('.m3-brand-mini', info)) return;
    var sb = $('.social-buttons-wrapper', info); if (sb) sb.classList.add('m3-pd-actions');
    var b = $('.m-pdp-brand');
    if (b) {
      var slug = (b.getAttribute('href') || '').replace(/.*\/znacka\/|\/$/g, '');
      // prednosť má logo značky zo Shoptetu (dá sa vymeniť v administrácii), inak kreslené z prototypu
      var shop = document.querySelector('#navigation .nav-manufacturers a[href*="/' + slug + '/"] img');
      var src = shop && (shop.getAttribute('data-src') || shop.getAttribute('src'));
      var logo = BRAND_LOGO[slug];
      var mini = el('div', 'm3-brand-mini',
        (logo ? '<img class="m3-bm-logo" src="' + A + logo + '" alt="' + esc(txt(b)) + '" loading="lazy" decoding="async">'
              : (src ? '<img class="m3-bm-logo m3-bm-shop" src="' + esc(src) + '" alt="' + esc(txt(b)) + '" loading="lazy" decoding="async">' : '<b>' + esc(txt(b)) + '</b>')) +
        '<small>Oficiálny predajca</small><a class="m3-link-arrow" href="' + esc(b.getAttribute('href')) + '">Viac od značky ' + ARROW + '</a>');
      info.appendChild(mini);
    }
    // výhody (benefit banner) hneď pod detailom, ako v prototype
    var ben = $('.benefitBanner.position--benefitProduct');
    if (ben) ben.classList.add('m3-usp-band');
  }

  // názov produktu patrí do pravého stĺpca nad krátky popis (ako v prototype)
  function nazov() {
    var info = $('.p-info-wrapper'); if (!info || $('.m3-pd-name', info)) return;
    var h1 = $('.p-detail-inner-header h1') || $('h1');
    if (!h1 || info.contains(h1)) return;
    h1.classList.add('m3-pd-name');
    var hlava = h1.closest('.p-detail-inner-header');
    info.insertBefore(h1, info.firstChild);
    if (hlava && !hlava.querySelector('h1, h2')) hlava.classList.add('m3-moved');
  }

  // krátky popis skrátime a doplníme odkaz na celý popis, ako v prototype
  function lead() {
    var sd = $('.p-short-description'); if (!sd || sd.getAttribute('data-m3')) return;
    var tabs = $('#p-detail-tabs'); if (!tabs) return;
    sd.setAttribute('data-m3', '1');
    sd.classList.add('m3-lead');
    // krátky popis patrí hneď pod názov, nad výber variantu a cenu (ako v prototype)
    var info = $('.p-info-wrapper');
    var before = info && ($('.m3-opt', info) || $('.m3-buybox', info));
    if (before && before.parentNode === info) info.insertBefore(sd, before);
    var a = el('a', 'm3-lead-more', 'Cel\u00fd popis ' + ARROW);
    a.href = '#description';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var first = $('#p-detail-tabs a'); if (first) first.click();
      tabs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    sd.parentNode.insertBefore(a, sd.nextSibling);
  }

  // názvy záložiek a záložka so súvisiacimi produktmi
  // názvy záložiek prepisujeme pri každom prekreslení (Shoptet ich na mobile preskladá)
  function tabNames() {
    $$('#p-detail-tabs a, .shp-tabs a').forEach(function (a) {
      var t = txt(a);
      if (t === 'Dodato\u010dn\u00e9 parametre') a.textContent = 'Parametre';
      else if (/^Zna\u010dka\b/.test(t)) a.textContent = 'O zna\u010dke';
    });
  }

  function tabs() {
    var ul = $('#p-detail-tabs'); if (!ul) return;
    tabNames();
    blogTab();
  }

  // záložka „Z blogu“ s článkami, ako v prototype
  function blogTab() {
    var ul = $('#p-detail-tabs'); if (!ul || $('#m3-blog') || ul.getAttribute('data-m3blog')) return;
    var cont = $('.tab-content'); if (!cont) return;
    ul.setAttribute('data-m3blog', '1');
    fetch('/blog/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var items = $$('.news-item', doc).slice(0, 2);
      if (!items.length) return;
      var pane = el('div', 'tab-pane m3-blog-pane');
      pane.id = 'm3-blog';
      var grid = el('div', 'm3-blog-posts');
      items.forEach(function (it) {
        var a = $('a.title', it), img = $('img', it), per = $('.text p, .text', it);
        if (!a) return;
        var src = img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
        grid.appendChild(el('a', 'm3-blog-post',
          (src ? '<span class="m3-blog-img"><img src="' + esc(src.trim()) + '" alt="" loading="lazy"></span>' : '') +
          '<h3>' + esc(txt(a)) + '</h3>' +
          (per ? '<p>' + esc(txt(per).slice(0, 110)) + '</p>' : '') +
          '<span class="m3-blog-more">\u010c\u00edta\u0165 viac ' + ARROW + '</span>'));
        grid.lastChild.href = a.getAttribute('href');
      });
      pane.appendChild(grid);
      cont.appendChild(pane);
      var li = el('li', 'shp-tab');
      li.setAttribute('role', 'none');
      li.innerHTML = '<a href="#m3-blog" class="shp-tab-link" role="tab" data-toggle="tab">Z blogu</a>';
      ul.appendChild(li);
      tabyH2();
    }).catch(function () {});
  }

  // šírka bez posuvníka pre pás cez celú stránku
  function vw() { document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px'); }

  // odkazy na produkty z bloku Shoptetu
  function odkazy(box) {
    if (!box) return [];
    var refs = $$('.product a.name, .product a.image', box).map(function (a) { return [a.getAttribute('href'), txt(a)]; })
      .filter(function (r) { return r[0] && /^\//.test(r[0]); });
    var videl = {};
    return refs.filter(function (r) { var k = r[0].replace(/\/+$/, ''); if (videl[k]) return false; videl[k] = 1; return true; });
  }

  // Shoptet má dva zoznamy: Súvisiaci tovar (.products-related) a Podobné produkty (.products-alternative).
  // Podobné idú dolu do pásu ako v prototype, Súvisiace do záložky.
  function related() {
    if ($('.m3-pd-rel')) return;
    var wrap = $('.p-detail-tabs-wrapper') || $('.shp-tabs-wrapper'); if (!wrap) return;
    var M = window.MojeHome; if (!M || !M.detail) return;

    var alt = $('.products-alternative'), rel = $('.products-related');
    var refAlt = odkazy(alt), refRel = odkazy(rel);
    var dole = refAlt.length ? { box: alt, refs: refAlt, nazov: 'Podobn\u00e9 produkty' }
      : (refRel.length ? { box: rel, refs: refRel, nazov: 'S\u00favisiace produkty' } : null);
    if (!dole) return;

    var DECO = '<span class="m3-ad-deco m3-ad-deco--slash m3-deco" style="--src:url(' + ASSET + 'loops-zigzag.svg)" aria-hidden="true"></span>';
    var sec = el('section', 'm3-ad-section m3-pd-rel',
      DECO + '<div class="m3-wrap"><h2 class="m3-ad-title">' + dole.nazov + '</h2><div class="m3-ad-grid" data-carousel></div></div>');
    wrap.parentNode.insertBefore(sec, wrap.nextSibling);
    var grid = $('[data-carousel]', sec);

    // pôvodný zoznam schováme – aj so záložkou, ak v nej bol
    dole.box.classList.add('m3-rel-orig');
    var head = $('.products-related-header');
    if (dole.box === rel && head) head.classList.add('m3-rel-orig');
    var pane = dole.box.closest ? dole.box.closest('.tab-pane') : null;
    if (pane) {
      pane.classList.add('m3-rel-orig');
      var liA = $('#p-detail-tabs a[href="#' + pane.id + '"], .shp-tabs a[href="#' + pane.id + '"]');
      if (liA && liA.parentNode) liA.parentNode.classList.add('m3-rel-orig');
    }

    Promise.all(dole.refs.map(function (r) { return M.detail(r[0], r[1]); })).then(function (ps) {
      var videl = {};
      var ok = ps.filter(function (p) { if (!p || videl[p.url]) return false; videl[p.url] = 1; return true; });
      if (!ok.length) { sec.remove(); $$('.m3-rel-orig').forEach(function (e) { e.classList.remove('m3-rel-orig'); }); return; }
      grid.innerHTML = ok.map(function (p) { return M.adCard(p); }).join('');
      if (M.carousels) M.carousels(sec);
    }).catch(function () { sec.remove(); $$('.m3-rel-orig').forEach(function (e) { e.classList.remove('m3-rel-orig'); }); });

    // súvisiaci tovar ako záložka, keď dole idú podobné
    if (dole.box !== rel && refRel.length) suvisiaceTab(rel, refRel, M);
  }

  function suvisiaceTab(rel, refs, M) {
    var ul = $('#p-detail-tabs') || $('.shp-tabs'); var cont = $('.tab-content');
    if (!ul || !cont || $('#m3-suvisiace')) return;
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm3-suvisiace';
    pane.innerHTML = '<h2 class="m3-tab-h2">S\u00favisiace</h2><div class="m3-ad-grid m3-rel-tabgrid"></div>';
    cont.appendChild(pane);
    var li = el('li', 'shp-tab');
    li.setAttribute('role', 'none');
    li.innerHTML = '<a href="#m3-suvisiace" class="shp-tab-link" role="tab" data-toggle="tab">S\u00favisiace</a>';
    ul.appendChild(li);
    li.querySelector('a').addEventListener('click', function (e) {
      e.preventDefault();
      $$('#p-detail-tabs li, .shp-tabs li').forEach(function (x) { x.classList.remove('active'); });
      $$('.tab-content > .tab-pane').forEach(function (x) { x.classList.remove('active', 'in'); });
      li.classList.add('active'); pane.classList.add('active', 'in');
    });
    rel.classList.add('m3-rel-orig');
    var head = $('.products-related-header'); if (head) head.classList.add('m3-rel-orig');
    Promise.all(refs.map(function (r) { return M.detail(r[0], r[1]); })).then(function (ps) {
      var videl = {};
      var ok = ps.filter(function (p) { if (!p || videl[p.url]) return false; videl[p.url] = 1; return true; });
      if (!ok.length) { pane.remove(); li.remove(); rel.classList.remove('m3-rel-orig'); if (head) head.classList.remove('m3-rel-orig'); return; }
      $('.m3-ad-grid', pane).innerHTML = ok.map(function (p) { return M.adCard(p); }).join('');
    }).catch(function () { pane.remove(); li.remove(); rel.classList.remove('m3-rel-orig'); if (head) head.classList.remove('m3-rel-orig'); });
  }

  var IKO_SRD = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/></svg>';
  var IKO_ZVON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M10.5 19a2 2 0 0 0 3 0"/></svg>';
  var IKO_CHAT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a7.5 7.5 0 0 1-7.5 7.5c-1.3 0-2.6-.3-3.7-.9L4 20l1.4-4.2A7.5 7.5 0 1 1 21 12Z"/></svg>';

  // Obľúbené z doplnku dkLab presunieme do nášho riadku akcií a dáme mu náš vzhľad
  function favDoRiadku(row) {
    row = row || $('.m3-pd-acts');
    var favDiv = document.getElementById('dkLabFavouriteDiv');
    if (!row || !favDiv) return false;
    favDiv.classList.add('m3-pd-act', 'm3-pd-fav');
    var favSpan = favDiv.querySelector('span.dkLabFavDetailSpan') || favDiv;
    var ikonu = function () {
      var lab = favSpan.querySelector('span');
      if (lab && /Pridať k obľúbeným/i.test(lab.textContent)) lab.textContent = 'Do obľúbených';
      if (!favSpan.querySelector('svg')) favSpan.insertAdjacentHTML('afterbegin', IKO_SRD);
    };
    ikonu();
    if (!favDiv.getAttribute('data-m3fav')) {
      favDiv.setAttribute('data-m3fav', '1');
      if (window.MutationObserver) {
        var mo = new MutationObserver(function () { mo.takeRecords(); ikonu(); });
        mo.observe(favSpan, { childList: true, subtree: true, characterData: true });
      }
      favDiv.addEventListener('click', function () { [120, 400, 900, 1800].forEach(function (ms) { setTimeout(ikonu, ms); }); });
    }
    if (favDiv.parentNode !== row || row.firstElementChild !== favDiv) row.insertBefore(favDiv, row.firstChild);
    return true;
  }

  // obľúbené (zatiaľ len vzhľad), strážny pes a opýtať sa pod cenovkou
  function actions() {
    var sb = $('.social-buttons-wrapper'); if (!sb || sb.getAttribute('data-m3a')) return;
    var icons = $('.link-icons', sb); if (!icons) return;
    sb.setAttribute('data-m3a', '1');
    var row = el('div', 'm3-pd-acts');

    // Obľúbené rieši doplnok dkLab. Prihlásenému zákazníkovi vkladá svoj prvok
    // neskôr, takže ho nestihneme zachytiť a zostane mimo nášho riadku – preto
    // ho dopĺňame opakovane aj cez pozorovateľa (pozri favDoRiadku nižšie).
    favDoRiadku(row);

    // triedy Shoptetu nechávame (visí na nich otvorenie okna), len pridáme svoje
    var watch = $('a.link-icon.watchdog', icons);
    if (watch) { watch.classList.add('m3-pd-act', 'm3-pd-watch'); watch.innerHTML = IKO_ZVON + '<span>Strážny pes</span>'; row.appendChild(watch); }
    var chat = $('a.link-icon.chat', icons);
    if (chat) { chat.classList.add('m3-pd-act', 'm3-pd-chat'); chat.innerHTML = IKO_CHAT + '<span>Opýtať sa</span>'; row.appendChild(chat); }

    if (!icons.children.length) icons.remove(); else icons.style.display = 'none';
    sb.appendChild(row);
    var brand = $('.m3-brand-mini');
    if (brand && brand.parentNode && sb.nextElementSibling !== brand) brand.parentNode.insertBefore(sb, brand);
  }

  // náhľady: ukáž, že sa dá posúvať (gradient vpravo)
  var ASSET = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@1cc2d9a2fad7b45fc2144d8372ea98b8f80d5955/assets/p-';

  function thumbs() {
    var inner = $('.p-thumbnails-inner'); if (!inner) return;
    var wrap = inner.closest('.p-thumbnails-wrapper') || inner.closest('.p-thumbnails');
    if (!wrap || wrap.getAttribute('data-m3t')) return;
    wrap.setAttribute('data-m3t', '1');
    wrap.classList.add('m3-thumbs');
    var sip = function (smer, cls) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'm3-th-arr ' + cls;
      b.setAttribute('aria-label', smer < 0 ? 'Predchádzajúce fotky' : 'Ďalšie fotky');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        (smer < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6') + '"/></svg>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var krok = (inner.clientWidth * 0.8) * smer;
        inner.scrollLeft += krok;
      });
      wrap.appendChild(b);
      return b;
    };
    var vlavo = sip(-1, 'm3-th-prev'), vpravo = sip(1, 'm3-th-next');
    var upd = function () {
      var max = inner.scrollWidth - inner.clientWidth;
      wrap.classList.toggle('m3-thumbs-scroll', max > 8);
      wrap.classList.toggle('m3-thumbs-more', max > 8 && inner.scrollLeft < max - 8);
      vlavo.disabled = inner.scrollLeft <= 4;
      vpravo.disabled = inner.scrollLeft >= max - 4;
    };
    inner.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    setTimeout(upd, 60); setTimeout(upd, 900);

    // dá sa chytiť myšou a potiahnuť, koliesko posúva do strán
    var sx = 0, sl = 0, dx = 0, drag = false;
    var pripravene = false;
    inner.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button) return;
      if (inner.scrollWidth <= inner.clientWidth + 2) return;
      pripravene = true; drag = false; dx = 0; sx = e.clientX; sl = inner.scrollLeft;
    });
    inner.addEventListener('pointermove', function (e) {
      if (!pripravene) return;
      dx = e.clientX - sx;
      // ukazovateľ zachytíme až keď ide o ťahanie – inak by sa stratil klik na náhľad
      if (!drag && Math.abs(dx) > 4) {
        drag = true;
        try { inner.setPointerCapture(e.pointerId); } catch (x) {}
        inner.classList.add('m3-drag');
      }
      if (drag) inner.scrollLeft = sl - dx;
    });
    var koniec = function () {
      pripravene = false;
      if (!drag) return;
      drag = false; inner.classList.remove('m3-drag');
      if (Math.abs(dx) > 6) {
        inner.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true });
      }
    };
    inner.addEventListener('pointerup', koniec);
    inner.addEventListener('pointercancel', koniec);
    inner.addEventListener('wheel', function (e) {
      if (inner.scrollWidth <= inner.clientWidth + 2) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault(); inner.scrollLeft += e.deltaY;
    }, { passive: false });
  }

  // každý tab má nadpis s rovnakým názvom ako tab (ako v prototype)
  var DUPL = /^(podrobn\u00fd popis|popis|starostlivos\u0165|dodato\u010dn\u00e9 parametre|parametre|o zna\u010dke)$/i;
  function tabyH2() {
    $$('.p-detail-tabs a[href^="#"], ul.nav-tabs a[href^="#"]').forEach(function (a) {
      var id = (a.getAttribute('href') || '').slice(1); if (!id) return;
      var pane = document.getElementById(id); if (!pane || $('.m3-tab-h2', pane)) return;
      var nazov = txt(a).replace(/\s*\(\d+\)\s*$/, '').trim(); if (!nazov) return;
      var h = el('h2', 'm3-tab-h2'); h.textContent = nazov;
      pane.insertBefore(h, pane.firstChild);
      // pôvodný Shoptet nadpis, ktorý hovorí to isté, necháme preč
      var prvy = $('h3, h2:not(.m3-tab-h2)', pane);
      if (prvy && DUPL.test(txt(prvy).trim())) prvy.classList.add('m3-tab-dupl');
    });
  }


  // štítky nad fotkou patria do jedného radu, nie na seba
  function badges() {
    var img = $('.p-image'); if (!img) return;
    var host = $('.m3-badges', img);
    if (!host) { host = el('div', 'm3-badges'); img.insertBefore(host, img.firstChild); }
    $$(':scope > .flags', img).forEach(function (g) {
      if (g === host) return;
      $$('.flag', g).forEach(function (f) { host.appendChild(f); });
      g.remove();
    });
    if (window.M3F) $$('.flag', host).forEach(M3F.ozdob);
    // dostupnosť: farba a bodka podľa návrhu
    if (window.M3F) $$('.availability-label').forEach(function (a) {
      var w = a.closest('.m3-stock') || a;
      if (!w.getAttribute('data-av')) w.setAttribute('data-av', M3F.av(a.textContent));
    });
  }


  /* prepojenie variantov (doplnok webotvurci): patrí nad cenu, nie pod ňu.
     Doplnok dokresľuje blok až po načítaní, preto sa skúša aj neskôr. */
  function varianty() {
    var info = $('.p-info-wrapper'); if (!info) return;
    var box = $('.m3-buybox', info); if (!box) return;
    var zoznam = $$('.c-product-interconnection-detail-params', info);
    if (!zoznam.length) return false;
    zoznam.forEach(function (w) {
      w.classList.add('m3-varianty');
      if (w.nextElementSibling !== box && !box.contains(w)) info.insertBefore(w, box);
      /* doplnok si farbí textové pilulky priamo v atribúte style – preč s tým.
         Fotky variantov majú v style obrázok na pozadí, tie sa nesmú čistiť. */
      $$('.item-type-numbers, .item-type-text', w).forEach(function (i) { i.removeAttribute('style'); });
    });
    return true;
  }

  function start() {
    if (!document.body.classList.contains('type-detail')) return;
    document.body.classList.add('m3-pd');
    nazov(); buybox(); colors(); extras(); lead(); tabs(); related(); badges(); actions(); thumbs(); tabyH2();
    if (!varianty()) [400, 1000, 2000, 3500].forEach(function (ms) { setTimeout(varianty, ms); });
    // doplnok dkLab vkladá Obľúbené neskôr (najmä prihlásenému zákazníkovi)
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(function () { favDoRiadku(); }, ms); });
    if (window.MutationObserver) {
      var tf;
      new MutationObserver(function () { clearTimeout(tf); tf = setTimeout(function () { favDoRiadku(); }, 80); })
        .observe(document.body, { childList: true, subtree: true });
    }
    try {
      var host = $('.p-detail-tabs-wrapper') || $('#p-detail-tabs');
      if (host && !host.getAttribute('data-m3obs')) {
        host.setAttribute('data-m3obs', '1');
        var t2;
        new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(function () { tabNames(); tabs(); }, 60); })
          .observe(host.parentNode || host, { childList: true, subtree: true });
      }
    } catch (e) {}
  }
  // v2 stavia .m-pdp-head pri DOMContentLoaded – v3 až po ňom
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();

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
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var num = function (s) { var m = String(s || '').replace(/\s|&nbsp;/g, '').match(/-?[\d.,]+/); return m ? parseFloat(m[0].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) : 0; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' \u20ac'; };
  var ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };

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
        $$(':scope > *:not(.p-label)', price).forEach(function (s) { u.appendChild(s); });
        name.appendChild(u);
      }
      // pôvodná cena a úspora – Shoptet ich drží v tooltipe pri cene za kus
      var disc = $('[data-testid="cartItemDiscount"]', tr);
      var hint = disc ? (disc.getAttribute('data-original-title') || disc.getAttribute('title') || '') : '';
      var m = hint.match(/([\d\s.,]+)\s*\u20ac\s*$/);
      if (m) {
        var oldP = num(m[1]), newP = num(txt($('.price-final', disc)));
        var qty = +(($('input.amount', tr) || {}).value || 1);
        if (oldP > newP) {
          var u2 = $('.m3-line-unit', tr);
          if (u2 && !$('s', u2)) u2.appendChild(el('s', '', eur(oldP)));
          var tot = $('.p-total', tr);
          if (tot && !$('.m3-line-save', tot)) tot.appendChild(el('small', 'm3-line-save', 'U\u0161etr\u00edte ' + eur((oldP - newP) * qty)));
        }
      }
      /* pri percente zľavy nechceme bublinu s otáznikom – atribúty tooltipu
         čítame vyššie, tu ich odstránime, aby ju Shoptet nemal z čoho postaviť */
      if (disc) {
        disc.removeAttribute('data-original-title');
        disc.removeAttribute('title');
        disc.removeAttribute('data-toggle');
        disc.classList.remove('show-tooltip', 'acronym');
      }
      var rm = $('.p-total form.inline, .p-total form', tr);
      if (rm) { var cell = el('td', 'm3-acts'); cell.appendChild(rm); tr.appendChild(cell); }
    });
  }

  // pás dopravy zdarma prepíšeme do znenia z prototypu, ukazovateľ Shoptetu necháme
  function freeText(ex) {
    var sp = $('span', ex); if (!sp || sp.getAttribute('data-m3')) return;
    sp.setAttribute('data-m3', '1');
    var bar = $('.price-range', ex);
    var m = txt(sp).match(/([\d\s.,]+)\s*\u20ac/);
    sp.innerHTML = m ? 'Do dopravy zdarma v\u00e1m ch\u00fdba <b>' + m[1].trim() + ' \u20ac</b>' : 'M\u00e1te dopravu zdarma \uD83C\uDF89';
    if (bar) sp.appendChild(bar);
    var nas = ex.querySelector('.m3-free-bar');
    if (bar) { if (nas) nas.remove(); }
    // doprava zdarma už platí: Shoptet ukazovateľ nepošle, ukážeme plný ako v prototype
    else if (!m && !nas) ex.appendChild(el('div', 'm3-free-bar', '<i style="width:100%"></i>'));
  }

  // ukazovateľ do dopravy zdarma ako v prototype
  function ukazovatel(ex, chyba) {
    var n = ex.querySelector('.m3-free-bar');
    if (!n) { n = el('div', 'm3-free-bar', '<i></i>'); ex.appendChild(n); }
    if (!n.firstChild) n.innerHTML = '<i></i>';
    var limit = 0, nas = window.MojeNastavenia || {};
    var l = (nas['doprava zdarma od'] || '').match(/[\d.,]+/);
    if (l) limit = parseFloat(l[0].replace(',', '.'));
    var pct = 100;
    if (chyba && limit > 0) {
      var ch = parseFloat(String(chyba).replace(/\s/g, '').replace(',', '.'));
      if (!isNaN(ch)) pct = Math.max(4, Math.min(100, Math.round((1 - ch / limit) * 100)));
    }
    if (n.firstChild.style.width !== pct + '%') n.firstChild.style.width = pct + '%';
    n.setAttribute('aria-hidden', 'true');
  }

  function head() {
    var table = $('.cart-table'); if (!table || $('.m3-sh-head')) return;
    var n = 0;
    $$('.cart-table tbody tr.removeable').forEach(function (tr) { n += +(($('input.amount', tr) || {}).value || 1); });
    var total = txt($('.summary-wrapper [data-testid="recapFullPrice"]')) || txt($('.m3-sum .m3-total dd'));
    var h = el('header', 'm3-sh-head', '<h1>Košík</h1><p class="m3-sh-sub">' + n + ' ' + word(n) + (total ? ' · spolu ' + total : '') + '</p>');
    table.parentNode.insertBefore(h, table);
    // doprava zdarma nad zoznamom
    var ex = $('.extra.delivery');
    if (ex) { ex.classList.add('m3-cart-free'); freeText(ex); table.parentNode.insertBefore(ex, table); }
  }

  // odkaz „Späť do obchodu“ pod zoznam, ako v prototype
  function under() {
    var table = $('.cart-table'), back = $('.next-step-back');
    if (!table || !back || $('.m3-sh-under')) return;
    var u = el('div', 'm3-sh-under');
    back.classList.add('m3-sh-back');
    back.innerHTML = BACK + '<span>Pokra\u010dova\u0165 v n\u00e1kupe</span>';
    u.appendChild(back);
    u.appendChild(clearBtn());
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
      var applied = $('.applied-coupon', coupon);
      if (applied) {
        /* kupón je už vložený: Shoptet tu má text a tlačidlo na odstránenie,
           nie pole na zadanie – náš vlastný popis preč a tlačidlo pomenovať pravdivo */
        wrap.classList.add('m3-sh-code--vlozeny');
        var lb = $('label', wrap); if (lb) lb.remove();
        var rb = $('button[type=submit], input[type=submit]', applied);
        if (rb) { if (rb.tagName === 'INPUT') rb.value = 'Odstr\u00e1ni\u0165'; else rb.textContent = 'Odstr\u00e1ni\u0165'; }
      } else {
        var inp = $('#discountCouponCode', coupon) || $('input[type=text]', coupon);
        if (inp) inp.placeholder = 'Napr. VITAJ10';
        var cb = $('button[type=submit], input[type=submit]', coupon);
        if (cb) { if (cb.tagName === 'INPUT') cb.value = 'Pou\u017ei\u0165'; else cb.textContent = 'Pou\u017ei\u0165'; }
      }
      var gifts = $('.cart-summary h2, .cart-summary .h4');
      var ec = $('.extras-col .discount-coupon') ? null : $('.extras-col');
      if (gifts && !$('.extras-col .extra')) gifts.classList.add('m3-moved');
    }
    var cta = $('#continue-order-button', box) || $('.next-step-forward', box);
    if (cta) {
      var lab = $('.order-button-text', cta) || cta;
      lab.textContent = 'Pokra\u010dova\u0165 k pokladni';
      box.appendChild(el('p', 'm3-sh-note', 'Cenu dopravy vyberiete v \u010fal\u0161om kroku. Ceny s\u00fa s DPH.'));
    }
  }

  // „Vyprázdniť košík“ – postupne odošle odoberacie formuláre Shoptetu
  function clearBtn() {
    var b = el('button', 'm3-sh-clear', 'Vypr\u00e1zdni\u0165 ko\u0161\u00edk');
    b.type = 'button';
    b.onclick = function () {
      if (!window.confirm('Naozaj chcete vypr\u00e1zdni\u0165 ko\u0161\u00edk?')) return;
      b.disabled = true;
      var forms = $$('.cart-table tbody tr.removeable form[action*="deleteCartItem"]'), i = 0;
      (function next() {
        if (i >= forms.length) { location.reload(); return; }
        var f = forms[i++], d = new FormData(f);
        try { if (window.shoptet && window.shoptet.csrf && window.shoptet.csrf.token) d.append('__csrf__', window.shoptet.csrf.token); } catch (e) {}
        fetch(f.action, { method: 'POST', body: d, headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(next, next);
      })();
    };
    return b;
  }

  // kroky nákupu nad celú šírku, ako v prototype
  function stepsTop() {
    var st = $('.cart-header'), row = $('.cart-row');
    if (st && row && st.parentNode !== row.parentNode) row.parentNode.insertBefore(st, row);
  }

  // názvy krokov podľa prototypu
  function steps() {
    var map = { 'N\u00e1kupn\u00fd ko\u0161\u00edk': 'Ko\u0161\u00edk', 'Doprava & platba': 'Doprava a platba', 'Inform\u00e1cie o V\u00e1s': '\u00dadaje o v\u00e1s' };
    $$('.cart-header .step span').forEach(function (s2) { var t2 = txt(s2); if (map[t2]) s2.textContent = map[t2]; });
  }

  // rozpis v zhrnutí: medzisúčet, doprava, spolu, úspora
  function sums() {
    var pw = $('.summary-wrapper .price-wrapper'); if (!pw || pw.getAttribute('data-m3')) return;
    var total = txt($('[data-testid="recapFullPrice"]', pw)); if (!total) return;
    pw.setAttribute('data-m3', '1');
    var qty = 0, saved = 0, pred = 0, po = 0;
    $$('.cart-table tbody tr.removeable').forEach(function (tr) {
      var n = +(($('input.amount', tr) || {}).value || 1);
      qty += n;
      var sv = $('.m3-line-save', tr); if (sv) saved += num(txt(sv));
      /* cena za kus pred riadkovou zľavou (kupón, množstevná, vernostná)
         a súčet riadku po nej – rozdiel je zľava, ktorú Shoptet v zhrnutí
         vôbec nevypisuje */
      var jedn = num(txt($('[data-testid="cartItemDiscount"] .price-final', tr)) || txt($('.m3-line-unit', tr)));
      var bunka = $('.p-total', tr), sucet = 0;
      if (bunka) {
        var k = bunka.cloneNode(true);
        $$('.m3-line-save, .p-label', k).forEach(function (x) { x.remove(); });
        sucet = num(txt(k));
      }
      if (jedn && sucet) { pred += jedn * n; po += sucet; }
    });
    /* kupón s pevnou sumou (napr. 30 €) Shoptet neodpočíta z riadkov, ale až
       z celkovej sumy – aj ten patrí do riadku so zľavou */
    var celkom = num(total);
    if (pred > 0 && po - celkom > 0.005) po = celkom;
    var zlava = Math.round((pred - po) * 100) / 100;
    var kod = '';
    var kupon = $('.applied-coupon strong');
    if (kupon) { var mk = txt(kupon).match(/\u010d\u00edslo\s+(\S+)/i); kod = mk ? mk[1] : ''; }
    // pozor: aj „Do dopravy zdarma vám chýba …“ obsahuje slovo zdarma
    var tf = txt($('.m3-cart-free'));
    var free = /zadarmo|zdarma/i.test(tf) && !/ch\u00fdba/i.test(tf);
    var dl = el('dl', 'm3-sum');
    var row = function (dt, dd, cls) {
      var d = el('div', cls || '');
      d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d);
    };
    row('Medzis\u00fa\u010det (' + qty + ' ' + ks(qty) + ')', eur(zlava > 0.005 ? pred : num(total)));
    if (zlava > 0.005) row(kod ? 'Z\u013eavov\u00fd k\u00f3d ' + kod : 'Z\u013eava', '\u2212' + eur(zlava), 'm3-disc');
    row('Doprava', free ? 'zdarma' : 'vypo\u010d\u00edtame v \u010fal\u0161om kroku');
    row('Spolu s DPH', total, 'm3-total');
    if (saved > 0) row('U\u0161etrili ste na akci\u00e1ch', eur(saved), 'm3-save');
    try {
      sessionStorage.setItem('m3-free', txt($('.m3-cart-free')));
      var pb = $('.m3-cart-free .price-range > div');
      sessionStorage.setItem('m3-free-pct', pb ? (pb.style.width || '') : (free ? '100%' : ''));
      sessionStorage.setItem('m3-saved', saved > 0 ? eur(saved) : '');
      /* zľavu z riadkov (kupón, množstevná, vernostná) si odovzdáme do pokladne –
         Shoptet ju tam nevypisuje vôbec */
      sessionStorage.setItem('m3-zlava', zlava > 0.005 ? String(zlava) : '');
      sessionStorage.setItem('m3-zlava-kod', zlava > 0.005 ? kod : '');
      sessionStorage.setItem('m3-pred', zlava > 0.005 ? String(pred) : '');
    } catch (e) {}
    pw.innerHTML = '';
    pw.appendChild(dl);
  }

  // istoty pod zhrnutím
  function trust() {
    var box = $('.summary-wrapper .box'); if (!box || $('.m3-trust')) return;
    var dt = txt($('.delivery-time')).replace(/^Doru\u010denie mo\u017en\u00e9 do:?\s*/i, '');
    var items = [[ICO.ret, '<b>30 dn\u00ed na vr\u00e1tenie</b> bez udania d\u00f4vodu']];
    if (dt) items.push([ICO.box, '<b>Doru\u010denie mo\u017en\u00e9 do ' + dt + '</b>']);
    items.push([ICO.check, '<b>Bezpe\u010dn\u00fd n\u00e1kup</b> cez \u0161ifrovan\u00e9 pripojenie']);
    var ul = el('ul', 'm3-trust', items.map(function (it) { return '<li>' + it[0] + '<span>' + it[1] + '</span></li>'; }).join(''));
    box.parentNode.insertBefore(ul, box.nextSibling);
  }

  // pokladňa (kroky 2 a 3): rovnaké kroky nákupu a nadpis podľa aktívneho kroku
  function checkout() {
    document.body.classList.add('m3-cart', 'm3-co');
    var st = $('.cart-header'); if (!st) return;
    stepsTop();
    if ($('.m3-sh-head')) return;
    var act = $('.step.active span, .step.active strong');
    var host = $('#checkoutContent .cart-content') || $('#checkoutContent');
    if (!host) return;
    host.insertBefore(el('header', 'm3-sh-head', '<h1>' + (txt(act) || 'Objedn\u00e1vka') + '</h1>'), host.firstChild);
  }

  // prázdny košík podľa prototypu
  var CART_ICO = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/></svg>';
  function shopHref() {
    var a = $('#navigation a[href^="/"], .menu-level-1 a[href^="/"], .navigation-in a[href^="/"]');
    var h = a && a.getAttribute('href');
    return h && h.length > 2 ? h : '/';
  }
  function emptyState() {
    if ($('.cart-table') || $('.m3-sh-empty')) return;
    var wrap = $('#content-wrapper .content-inner') || $('main#content') || $('#content-wrapper');
    if (!wrap) return;
    document.body.classList.add('m3-cart-empty');
    wrap.classList.add('m3-empty-host');
    var box = el('div', 'm3-sh-empty',
      '<span class="m3-sh-empty-ico">' + CART_ICO + '</span>' +
      '<h1>Ko\u0161\u00edk je zatia\u013e pr\u00e1zdny</h1>' +
      '<p>Vyberte si nie\u010do pekn\u00e9 do kuchyne, na cesty alebo pre deti.</p>');
    var btns = el('div', 'm3-sh-empty-btns');
    var a = document.createElement('a');
    a.className = 'm3-sh-empty-btn';
    a.href = shopHref();
    a.innerHTML = 'Pozrie\u0165 produkty ' + ARROW;
    btns.appendChild(a);
    box.appendChild(btns);
    wrap.insertBefore(box, wrap.firstChild);
  }

  // mínus sa nedá použiť pri jednom kuse – zošedne, ako v prototype
  function minus() {
    $$('.cart-table tbody tr.removeable').forEach(function (tr) {
      var i = $('input.amount', tr), d = $('.decrease', tr);
      if (!i || !d) return;
      var min = +(i.getAttribute('min') || 1) || 1;
      d.classList.toggle('m3-off', (+i.value || 1) <= min);
    });
  }

  // vysúvací panel košíka sprava (ako v prototype)
  function panel() {
    var w = document.getElementById('cart-widget'); if (!w) return;
    document.body.classList.add('m3-cartbox');
    if (!$('.m3-cart-head', w)) {
      var h = el('div', 'm3-cart-head');
      h.innerHTML = '<span>Ko\u0161\u00edk</span><button type="button" class="m3-cart-x" aria-label="Zavrie\u0165">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
      w.insertBefore(h, w.firstChild);
      $('.m3-cart-x', h).addEventListener('click', function () {
        w.m3klik = false;
        w.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('m3-cart-open');
      });
    }
    if (!w.getAttribute('data-m3obs')) {
      w.setAttribute('data-m3obs', '1');
      var otvor = function (ano) {
        w.m3klik = ano;
        w.setAttribute('aria-hidden', ano ? 'false' : 'true');
        document.body.classList.toggle('m3-cart-open', ano);
      };
      // panel sa otvára kliknutím na ikonu, nie prejdením myšou
      var syn = function () {
        var vidno = w.getAttribute('aria-hidden') === 'false' && !w.classList.contains('m3-cart-off');
        if (vidno && !w.m3klik) { w.setAttribute('aria-hidden', 'true'); return; }
        document.body.classList.toggle('m3-cart-open', vidno);
      };
      new MutationObserver(syn).observe(w, { attributes: true, attributeFilter: ['aria-hidden', 'class'] });
      syn();
      document.addEventListener('click', function (e) {
        var ikona = e.target.closest && e.target.closest('.cart-widget a.toggle-window, a.toggle-window.cart-count');
        if (ikona) { e.preventDefault(); otvor(!w.m3klik); return; }
        if (!w.m3klik) return;
        if (e.target.closest && (e.target.closest('#cart-widget') || e.target.closest('.m3-cart-x'))) return;
        otvor(false);
      }, true);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.m3klik) otvor(false); });
      w.addEventListener('click', function (e) { if (e.target.closest('.m3-cart-x')) otvor(false); });
    }

    var vnutro = $('.cart-widget-inner', w);
    var doprava = vnutro && $('.cart-free-shipping', vnutro);
    if (doprava && vnutro.firstElementChild !== doprava) vnutro.insertBefore(doprava, vnutro.firstChild);
    if (doprava) panelFree(doprava);

    /* Prázdny košík: Shoptet obsah panelu pri prázdnom košíku nenačíta vôbec
       a ostane v ňom iba točiaci sa loader. Ukážeme prázdny stav ako na /kosik/. */
    var prazdny = /pr\u00e1zdn/i.test(txt($('.cart-price')));
    w.classList.toggle('m3-cart-nic', prazdny);
    if (vnutro) {
      var pr = $('.m3-cart-empty', vnutro);
      if (prazdny && !pr) {
        vnutro.appendChild(el('div', 'm3-cart-empty',
          '<span class="m3-sh-empty-ico">' + CART_ICO + '</span><b>Ko\u0161\u00edk je zatia\u013e pr\u00e1zdny</b>' +
          '<span>Vyberte si nie\u010do pekn\u00e9 do kuchyne, na cesty alebo pre deti.</span>' +
          '<a class="m3-sh-empty-btn" href="' + shopHref() + '">Pozrie\u0165 produkty ' + ARROW + '</a>'));
      } else if (!prazdny && pr) pr.remove();
    }

    var box = $('.cart-widget-button', w); if (!box) return;
    var cena = txt($('.cart-price')) || '';
    var sum = $('.m3-cart-sum', box);
    if (cena) {
      if (!sum) { sum = el('div', 'm3-cart-sum'); box.insertBefore(sum, box.firstChild); }
      // len pri zmene – inak pozorovateľ košíka spúšťa panel() dookola každých ~60 ms
      if (sum.getAttribute('data-t') !== cena) { sum.innerHTML = '<span>Spolu</span><b>' + cena + '</b>'; sum.setAttribute('data-t', cena); }
    } else if (sum) { sum.remove(); }
    if (!$('.m3-cart-all', box)) {
      var a = el('a', 'm3-cart-all', 'Zobrazi\u0165 ko\u0161\u00edk');
      a.href = '/kosik/';
      box.appendChild(a);
    }
  }

  // vysúvací košík: znenie a ukazovateľ ako v prototype
  function panelFree(ex) {
    var t = txt(ex);
    var m = t.match(/([\d\s.,]+)\s*\u20ac/);
    var nove = m ? 'Do dopravy zdarma v\u00e1m ch\u00fdba <b>' + m[1].trim() + ' \u20ac</b>' : 'M\u00e1te dopravu zdarma \uD83C\uDF89';
    var hl = ex.querySelector('.m3-free-txt');
    if (!hl) {
      ex.innerHTML = '';
      hl = el('div', 'm3-free-txt');
      ex.appendChild(hl);
    }
    if (hl.getAttribute('data-t') !== nove) { hl.innerHTML = nove; hl.setAttribute('data-t', nove); }
    ukazovatel(ex, m ? m[1] : null);
  }

  // okno „Pridané do košíka“: pás dopravy zdarma ako v košíku
  function popupFree() {
    var ex = $('#colorbox .advanced-order .extra.delivery'); if (!ex) return;
    ex.classList.add('m3-cart-free');
    freeText(ex);
  }

  /* „Často kupované spolu“ pod košíkom (upsell, 17. 12.): súvisiace a podobné
     produkty z detailov položiek v košíku, bez toho, čo už v košíku je.
     Keď nič nenájdeme, ponúkneme produkty z akciovej ponuky. */
  function spolu() {
    if ($('#m3-spolu') || !$('.cart-table tbody tr.removeable')) return;
    var row = $('.cart-row') || $('#cart-wrapper'); if (!row) return;
    var sec = el('section', 'm3-ad-section m3-spolu');
    sec.id = 'm3-spolu';
    sec.innerHTML = '<div class="m3-wrap"><h2 class="m3-ad-title">\u010casto kupovan\u00e9 spolu</h2><div class="m3-ad-grid" data-carousel></div></div>';
    sec.hidden = true;
    var host = $('#cart-wrapper') || row.parentNode;
    host.parentNode.insertBefore(sec, host.nextSibling);
    var cesta = function (h) { try { return new URL(h, location.origin).pathname.replace(/\/+$/, '/'); } catch (e) { return h || ''; } };
    var vKosiku = {};
    var urls = $$('.cart-table tbody tr.removeable .p-name a[href]').map(function (a) { var u = cesta(a.getAttribute('href')); vKosiku[u] = 1; return u; });
    window.M3home(function (M) {
      Promise.all(urls.slice(0, 6).map(function (u) { return M.listing(u, '').catch(function () { return []; }); })).then(function (zoz) {
        var videl = {}, out = [];
        // striedavo z každej položky, aby nebol upsell len k jednému produktu
        for (var i = 0; out.length < 10 && i < 12; i++) {
          zoz.forEach(function (l) {
            var p = l[i]; if (!p || out.length >= 10) return;
            var u = cesta(p.url);
            if (vKosiku[u] || videl[u]) return;
            videl[u] = 1; out.push(p);
          });
        }
        if (out.length >= 3) return out;
        return M.listing('/akciova-ponuka/', 'Akcia').then(function (l) {
          (l || []).forEach(function (p) { var u = cesta(p.url); if (!vKosiku[u] && !videl[u] && out.length < 10) { videl[u] = 1; p.catUrl = '/akciova-ponuka/'; out.push(p); } });
          return out;
        });
      }).then(function (out) {
        if (!out || !out.length) { sec.remove(); return; }
        $('.m3-ad-grid', sec).innerHTML = out.map(function (p) { return M.adCard(p); }).join('');
        sec.hidden = false;
        if (M.carousels) M.carousels(sec);
      }).catch(function () { sec.remove(); });
    });
  }

  /* odstup bočného panelu zhora: 104 px pod hlavičkou, ale keď je panel vyšší ako
     okno, posunieme ho vyššie, aby bolo tlačidlo dole vždy vidieť */
  function bokTop() {
    var s = $('.sidebar-in-cart, #checkoutSidebar'); if (!s) return;
    var v = Math.min(104, window.innerHeight - s.offsetHeight - 16);
    var h = document.documentElement, nove = v + 'px';
    if (h.style.getPropertyValue('--m3-side-top') !== nove) h.style.setProperty('--m3-side-top', nove);
  }
  window.addEventListener('resize', function () { bokTop(); });

  function start() {
    bokTop();
    panel();
    popupFree();
    if (document.body.classList.contains('ordering-process') && !$('#cart-wrapper')) { steps(); checkout(); return; }
    if (!$('#cart-wrapper')) return;
    document.body.classList.add('m3-cart');
    emptyState();
    rows(); head(); under(); summary(); sums(); trust(); steps(); stepsTop(); minus(); spolu();
  }
  var t;
  function boot() {
    start();
    ['input', 'change', 'click'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (e.target.closest && e.target.closest('.cart-table')) setTimeout(minus, 40);
      }, true);
    });
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 60); }).observe(document.body, { childList: true, subtree: true });
    // vysúvací košík sa prestavuje sám – sledujeme ho zvlášť, aby to nezávisel na odklade start()
    var w0 = document.getElementById('cart-widget');
    if (w0) { var tp; new MutationObserver(function () { clearTimeout(tp); tp = setTimeout(panel, 80); }).observe(w0, { childList: true, subtree: true }); }
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.cart-widget a.toggle-window, a.toggle-window.cart-count')) setTimeout(panel, 150);
    }, true);

    // okno „Pridané do košíka“ sa do stránky vkladá až po kliknutí – sledujeme ho zvlášť
    new MutationObserver(function (zmeny) {
      for (var i = 0; i < zmeny.length; i++) {
        var pridane = zmeny[i].addedNodes;
        for (var j = 0; j < pridane.length; j++) {
          var n = pridane[j];
          if (n.nodeType !== 1) continue;
          if (n.id === 'colorbox' || (n.querySelector && n.querySelector('.advanced-order'))) { setTimeout(popupFree, 40); return; }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.add-to-cart-button, .btn-cart')) {
        [300, 900, 1800].forEach(function (ms) { setTimeout(popupFree, ms); });
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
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
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>'
  };

  // logo alebo ikonka pri každej možnosti (keď logo chýba alebo sa nenačíta)
  var SVG = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var PIC = {
    truck: SVG('<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    home: SVG('<path d="M3 10 12 4l9 6v10H3z"/><path d="M9 20v-6h6v6"/>'),
    card: SVG('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>'),
    bank: SVG('<path d="M3 9 12 4l9 5M4 9v9M20 9v9M9 9v9M15 9v9M3 20h18"/>'),
    cash: SVG('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>')
  };
  function icon(name, pay) {
    if (/dobierk/i.test(name)) return PIC.cash;
    if (/prevod|\u00fa\u010det|ucet|banko|faktur/i.test(name)) return PIC.bank;
    if (/kart|online|google|apple|pay|br\u00e1n/i.test(name)) return PIC.card;
    if (/osobn|odber|predajn|vyzdvi/i.test(name)) return PIC.home;
    return pay ? PIC.card : PIC.truck;
  }
  function logos() {
    $$('.radio-wrapper').forEach(function (w) {
      var lab = $('label', w); if (!lab) return;
      var name = txt($('.shipping-billing-name', w));
      var pay = !!$('input[name=billingId]', w);
      var box = $('.payment-logo, .shipping-billing-logo', lab);
      var im = box && $('img', box);
      var bad = !im || (im.complete && !im.naturalWidth);
      if (im && !im.complete) { im.addEventListener('error', function () { logos(); }); return; }
      if (!bad) return;
      if (!box) { box = el('span', 'payment-logo'); lab.insertBefore(box, lab.firstChild); }
      if (box.getAttribute('data-m3')) return;
      box.setAttribute('data-m3', '1');
      box.innerHTML = '<span class="m3-ico">' + icon(name, pay) + '</span>';
    });
  }

  // Firemné údaje si Shoptet prepína sám cez data-unveil="company-info".
  // Keď sme polia vyberali do vlastného bloku, prepínač sa správal nespoľahlivo,
  // tak ho necháme tak a iba ho presunieme na správne miesto (pozri krok3).
  function company() { return; }
  function companyStary() {
    var ids = ['companyId', 'vatId', 'billCompany'], gs = [];
    ids.forEach(function (id) { var f = $('#' + id); if (f) { var g = f.closest('.form-group'); if (g) gs.push([f, g]); } });
    if (gs.length < 2 || $('.m3-firm')) return;
    var host = gs[0][1].parentNode;
    var box = el('div', 'm3-firm');
    var filled = gs.some(function (x) { return (x[0].value || '').trim(); });
    gs.forEach(function (x) { box.appendChild(x[1]); });
    // za adresu (pred prepínač doručovacej adresy alebo na koniec sekcie)
    host.appendChild(box);
    var wrap = el('div', 'form-group m3-firm-switch');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'm3-firm-cb'; cb.checked = filled;
    var lb = document.createElement('label'); lb.className = 'whole-width'; lb.htmlFor = 'm3-firm-cb'; lb.textContent = 'Nakupujem na firmu';
    wrap.appendChild(cb); wrap.appendChild(lb);
    host.insertBefore(wrap, box);
    box.hidden = !filled;
    cb.addEventListener('change', function () { box.hidden = !cb.checked; });
  }

  // vysvetlivky pod poľami, ako v prototype
  var HINT = {
    email: 'Sem po\u0161leme potvrdenie a inform\u00e1cie o doru\u010den\u00ed.',
    phone: 'Kuri\u00e9r v\u00e1m zavol\u00e1 alebo po\u0161le SMS pred doru\u010den\u00edm.'
  };
  function hints() {
    Object.keys(HINT).forEach(function (id) {
      var f = $('#' + id); if (!f) return;
      var g = f.closest('.form-group'); if (!g || $('.m3-hint', g)) return;
      g.appendChild(el('small', 'm3-hint', HINT[id]));
    });
  }

  // mesto a PSČ vedľa seba, ako v prototype
  function pairs() {
    [['billCity', 'billZip'], ['deliveryCity', 'deliveryZip']].forEach(function (p2) {
      var a = $('#' + p2[0]), b = $('#' + p2[1]);
      if (!a || !b) return;
      var ga = a.closest('.form-group'), gb = b.closest('.form-group');
      if (!ga || !gb || ga.parentNode !== gb.parentNode || ga.parentNode.classList.contains('m3-pair')) return;
      if (ga.nextElementSibling !== gb) return;
      var w = el('div', 'm3-pair');
      ga.parentNode.insertBefore(w, ga);
      w.appendChild(ga); w.appendChild(gb);
    });
  }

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

  // nadpisy sekcií a spätný odkaz podľa prototypu
  function heads() {
    $$('#order-form h2, .co-box h2').forEach(function (h) {
      var t = txt(h);
      if (t === 'Zvo\u013ete sp\u00f4sob dopravy') h.textContent = 'Sp\u00f4sob dopravy';
      if (t === 'Zvo\u013ete sp\u00f4sob platby') h.textContent = 'Sp\u00f4sob platby';
      if (t === 'Osobn\u00e9 \u00fadaje') h.textContent = 'Kontakt';
    });
    var b = $('.next-step-back');
    if (b && txt(b) === 'Sp\u00e4\u0165') {
      var k2 = document.body.className.indexOf('in-krok-2') > -1;
      b.innerHTML = '<span>' + (k2 ? 'Sp\u00e4\u0165 na dopravu' : 'Sp\u00e4\u0165 do ko\u0161\u00edka') + '</span>';
    }
  }

  // pás „doprava zdarma“ – text si prenesieme z košíka, Shoptet ho v pokladni nemá
  function freeBar() {
    var h = $('.m3-sh-head'); if (!h || $('.m3-co-free')) return;
    var t2 = ''; try { t2 = sessionStorage.getItem('m3-free') || ''; } catch (e) {}
    if (!t2) return;
    var pct = ''; try { pct = sessionStorage.getItem('m3-free-pct') || ''; } catch (e) {}
    var bar = pct ? '<div class="m3-co-bar"><i style="width:' + pct + '"></i></div>' : '';
    var mm = t2.match(/([\d\s.,]+)\s*\u20ac/);
    var tx = mm && /ch\u00fdba/i.test(t2) ? 'Do dopravy zdarma v\u00e1m ch\u00fdba <b>' + mm[1].trim() + ' \u20ac</b>' : '<b>' + t2 + '</b>';
    h.parentNode.insertBefore(el('div', 'm3-co-free', '<span>' + tx + '</span>' + bar), h.nextSibling);
  }

  // súhrn: medzisúčet, doprava a platba, spolu s DPH
  function recap() {
    var box = $('#summary-box, .order-summary-inner'); if (!box) return;
    var h = $('h2', box); if (h && txt(h) !== 'Vaša objednávka') h.textContent = 'Vaša objednávka';
    $$('.cart-item .cart-item-name a', box).forEach(img);
    $$('.cart-item', box).forEach(function (it) {
      if (it.getAttribute('data-m3')) return;
      var am = $('.cart-item-amount', it), pr = $('.cart-item-price', it), nm = $('.cart-item-name', it);
      if (!am || !pr || !nm) return;
      it.setAttribute('data-m3', '1');
      var n = parseInt(txt(am), 10) || 1;
      var sum = parseFloat(txt(pr).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) || 0;
      var unit = n ? (sum / n).toFixed(2).replace('.', ',') + ' \u20ac' : '';
      nm.appendChild(el('span', 'm3-mini-q', n + ' ks \u00d7 ' + unit));
      am.classList.add('m3-hid');
    });
    var price = $('.order-summary-item.price', box); if (!price || price.getAttribute('data-m3')) return;
    var total = txt($('[data-testid="recapFullPrice"]', price)); if (!total) return;
    price.setAttribute('data-m3', '1');
    var qty = 0;
    $$('.cart-item-amount', box).forEach(function (a) { qty += parseInt(txt(a), 10) || 0; });
    var dl = el('dl', 'm3-sum');
    var row = function (dt, dd, cls) { var d = el('div', cls || ''); d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d); };
    var goods = txt($('[data-testid="recapItemTotalPrice"]', box));
    /* zľava z košíka (kupón, množstevná, vernostná) – Shoptet ju v pokladni
       nevypisuje, berieme ju z košíka a ukazujeme, len ak sedí na haliere */
    var zl = 0, zlKod = '', zlPred = 0;
    try {
      zl = parseFloat(sessionStorage.getItem('m3-zlava') || '0') || 0;
      zlKod = sessionStorage.getItem('m3-zlava-kod') || '';
      zlPred = parseFloat(sessionStorage.getItem('m3-pred') || '0') || 0;
    } catch (e) {}
    var cisto = function (x) { return parseFloat(String(x || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) || 0; };
    var sedi = zl > 0.005 && zlPred > 0 && Math.abs(cisto(goods) - (zlPred - zl)) < 0.02;
    var ciastka = function (n) { return n.toFixed(2).replace('.', ',') + ' \u20ac'; };
    /* Kupón s pevnou sumou (napr. „Zľavový kupón číslo 123 – Zľava 30 €“) dáva
       Shoptet ako samostatný riadok rekapitulácie a odpočíta ho už v medzisúčte.
       Riadky dopravy, platby a kupónu si preto najprv pozbierame. */
    var KUP = /z\u013eav|kup[\u00f3o]n|pouk[\u00e1a][\u017ez]/i;
    var single = [], kupSuma = 0, kupKod = '';
    $$('.recapitulation-single').forEach(function (r) {
      var info = $('.recapitulation-shipping-billing-info', r) || $('strong', r); if (!info) return;
      var pr = $('[data-testid="recapItemPrice"]', info), dd = txt(pr);
      var name = txt(info); if (pr) name = name.replace(dd, '').trim();
      if (!name || !dd) return;
      r.classList.add('m3-hid');
      if (KUP.test(name)) {
        kupSuma += Math.abs(cisto(dd));
        var mk = name.match(/\u010d\u00edslo\s+(\S+)/i); if (mk && !kupKod) kupKod = mk[1];
        return;
      }
      var zero = !parseFloat(dd.replace(/[^\d,.]/g, '').replace(',', '.'));
      single.push([name, (/zadarmo|zdarma/i.test(dd) || zero) ? 'zdarma' : dd]);
    });
    if (goods) {
      if (sedi) row('Medzisúčet (' + qty + ' ' + ks(qty) + ')', ciastka(zlPred));
      else row('Medzisúčet (' + qty + ' ' + ks(qty) + ')', kupSuma > 0.005 ? ciastka(cisto(goods) + kupSuma) : goods);
    }
    if (sedi) row(zlKod ? 'Z\u013eavov\u00fd k\u00f3d ' + zlKod : 'Z\u013eava', '\u2212' + ciastka(zl), 'm3-disc');
    else if (kupSuma > 0.005) row(kupKod ? 'Z\u013eavov\u00fd k\u00f3d ' + kupKod : 'Z\u013eavov\u00fd k\u00f3d', '\u2212' + ciastka(kupSuma), 'm3-disc');
    single.forEach(function (x) { row(x[0], x[1]); });
    var rec = $('.order-recapitulation'); if (rec) rec.classList.add('m3-hid');
    $$('.order-summary-item', box).forEach(function (r) {
      if (r.classList.contains('price') || r.classList.contains('helper')) return;
      var c = r.children, dt = txt(c[0]).replace(/:$/, ''), dd = txt(c[1]);
      if (dt && dd) { row(dt, dd, /z\u013eav|kup[\u00f3o]n|pouk[\u00e1a][\u017ez]/i.test(dt) ? 'm3-disc' : ''); r.classList.add('m3-hid'); }
    });
    var helper = $('.order-summary-item.helper', box); if (helper) helper.classList.add('m3-hid');
    row('Spolu s DPH', total, 'm3-total');
    var sv = ''; try { sv = sessionStorage.getItem('m3-saved') || ''; } catch (e) {}
    if (sv) row('U\u0161etrili ste na akci\u00e1ch', sv, 'm3-save');
    var pw = $('.price-wrapper', price);
    if (pw) { pw.innerHTML = ''; pw.appendChild(dl); } else { price.innerHTML = ''; price.appendChild(dl); }
  }

  /* Na prázdnej šablóne Shoptet do zhrnutia nedopĺňa riadky zvolenej dopravy
     a platby (robí to jeho skript). Doplníme ich z označených možností. */
  function blankSumar() {
    if (!document.documentElement.classList.contains('m3-blank')) return;
    var dl = $('.m3-sum'); if (!dl) return;
    var total = $('.m3-total', dl);
    var mame = {};
    $$('dt', dl).forEach(function (d) { mame[txt(d).toLowerCase()] = 1; });

    var info = function (name) {
      var inp = $('input[name=' + name + ']:checked'); if (!inp) return null;
      var w = inp.closest('.radio-wrapper'); if (!w) return null;
      var cena = txt($('[data-testid=billingMethodPrice], .price', w));
      var lab = $('label', w); if (!lab) return null;
      // bez poznámok a cien, ktoré sú v popiske skryté
      var kop = lab.cloneNode(true);
      $$('.not-possible-info, .price, [data-testid=billingMethodPrice], .shipping-individual-description, script', kop).forEach(function (x) { x.remove(); });
      var nazov = txt(kop);
      if (cena) nazov = nazov.replace(cena, '');
      nazov = nazov.replace(/\s*\?\s*/g, ' ').replace(/\s+/g, ' ').trim();
      if (!nazov) return null;
      return { nazov: nazov.slice(0, 70), cena: (!cena || /zdarma|zadarmo/i.test(cena) || !parseFloat(cena.replace(/[^\d,.]/g, '').replace(',', '.'))) ? 'zdarma' : cena };
    };

    [['shippingId', 'm3-bl-ship'], ['billingId', 'm3-bl-pay']].forEach(function (par) {
      var d = info(par[0]); if (!d) return;
      var r = $('.' + par[1], dl);
      if (!r) {
        if (mame[d.nazov.toLowerCase()]) return;
        r = el('div', par[1]);
        r.appendChild(el('dt'));
        r.appendChild(el('dd'));
        if (total) dl.insertBefore(r, total); else dl.appendChild(r);
      }
      r.children[0].textContent = d.nazov;
      r.children[1].textContent = d.cena;
    });

    /* Shoptet prepočíta sumu až pri prechode na ďalší krok, takže kým si
       zákazník prepína dopravu a platbu, dopočítame ju z riadkov sami. */
    if (!total) return;
    var suma = 0, viem = true;
    $$(':scope > div', dl).forEach(function (r) {
      if (r === total || r.classList.contains('m3-save')) return;
      var dd = txt(r.children[1]);
      if (/zdarma|zadarmo/i.test(dd)) return;
      var n = parseFloat(dd.replace(/\s|\u00a0/g, '').replace(/[^\d,.\-\u2212]/g, '').replace('\u2212', '-').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
      if (isNaN(n)) { viem = false; return; }
      suma += n;
    });
    if (viem && suma > 0) {
      var nova = suma.toFixed(2).replace('.', ',') + ' \u20ac';
      if (txt(total.children[1]) !== nova) total.children[1].textContent = nova;
      var btn = $('.m3-co-sum'); // suma v tlačidle objednávky
      if (btn) btn.textContent = nova;
    }
  }

  // pod tlačidlom: ubezpečenie podľa zvolenej platby (iba to, čo e-shop vie zaručiť)
  function payNote() {
    var box = $('#checkoutSidebar, .order-summary') || $('#summary-box'); if (!box) return;
    var btn = $('.next-step-forward, #submit-order', box); if (!btn) return;
    var on = $$('.radio-wrapper').filter(function (w) { var i = $('input[name=billingId]', w); return i && i.checked; })[0];
    var name = on ? txt($('.shipping-billing-name', on)) : '';
    if (!name) {
      var rp = $('[data-testid="recapPaymentMethod"]');
      if (rp) { var pr2 = $('[data-testid="recapItemPrice"]', rp); name = txt(rp); if (pr2) name = name.replace(txt(pr2), '').trim(); }
    }
    var note = /dobierk/i.test(name) ? 'Zaplatíte až pri prevzatí balíka.'
      : /prevod|účet|ucet|banko/i.test(name) ? 'Objednávku odošleme, keď platba príde na účet.'
        : /kart|online|google|apple|pay/i.test(name) ? 'Platbu spracuje zabezpečená platobná brána.' : '';
    var p = $('.m3-pay-note', box.parentNode || box);
    if (!note) { if (p) p.remove(); return; }
    if (!p) { p = el('p', 'm3-pay-note'); (btn.closest('.next-step') || btn).appendChild(p); }
    if (txt(p) !== note) p.textContent = note;
  }

  // hlavné tlačidlo patrí do boxu so súhrnom, späť do košíka pod možnosti vľavo
  function ctaInBox() {
    var box = $('#summary-box, .order-summary-inner'); if (!box) return;
    var step = $('.next-step'); if (!step) return;
    var btn = $('.next-step-forward, #submit-order, #orderFormButton', step);
    if (btn) {
      var k2 = /krok-2|krok-3/.test(location.pathname) || document.body.classList.contains('in-krok-2');
      var lab = $('.order-button-text', btn) || btn;
      var want = k2 ? txt(lab) : 'Pokra\u010dova\u0165 na \u00fadaje o v\u00e1s';
      if (!k2 && txt(lab) !== want) lab.textContent = want;
    }
    var back = $('.next-step-back', step);
    if (back) {
      var left = $('.cart-content .co-nav') || null;
      if (!left) {
        var host = $('#checkoutContent .cart-content') || $('#checkoutContent');
        if (host) { left = el('div', 'co-nav'); host.appendChild(left); }
      }
      if (left && back.parentNode !== left) left.appendChild(back);
    }
    if (step.parentNode !== box) box.appendChild(step);
  }

  // „ZADARMO“ píšeme ako v prototype
  function zeroText() {
    $$('.payment-shipping-price.for-free, .shipping-price.for-free, .payment-price.for-free').forEach(function (e) {
      if (/^\s*zadarmo\s*$/i.test(e.textContent)) e.textContent = 'zdarma';
    });
  }

  function trust() {
    var box = $('#summary-box, .order-summary-inner'); if (!box || $('.m3-trust')) return;
    var ul = el('ul', 'm3-trust',
      '<li>' + ICO.ret + '<span><b>30 dní na vrátenie</b> bez udania dôvodu</span></li>' +
      '<li>' + ICO.box + '<span><b>Balíme čo najskôr</b> a dáme vám vedieť e-mailom</span></li>');
    var host = box.closest('#checkoutSidebar') || box.parentNode;
    host.appendChild(ul);
  }


  /* ---------- 3. krok: Údaje o vás podľa prototypu ---------- */
  function krok3() {
    if (!$('#order-form') || !$('#billFullName')) return;

    // e-mail ako prvé pole kontaktu
    var em = $('#email'), nm = $('#billFullName');
    if (em && nm) {
      var ge = em.closest('.form-group'), gn = nm.closest('.form-group');
      if (ge && gn && ge.parentNode === gn.parentNode && gn.previousElementSibling !== ge) ge.parentNode.insertBefore(ge, gn);
    }

    // prepínač „Objednávam na firmu“ necháme celý na Shoptete
    var moj = $('#m3-firm-cb');
    if (moj) { var gm = moj.closest('.form-group'); if (gm) gm.remove(); }

    // 16. 12.: nákup na firmu je dočasne skrytý (Daniel). Keď sa bude vracať,
    // stačí zmazať tento blok a pravidlá v CSS; polia ostávajú v DOM prázdne.
    var firmSw = $('#company-shopping');
    if (firmSw) {
      if (firmSw.checked) { firmSw.checked = false; firmSw.dispatchEvent(new Event('change', { bubbles: true })); }
      var gfs = firmSw.closest('.form-group');
      if (gfs) gfs.style.setProperty('display', 'none', 'important');
      var cinfo = $('#company-info');
      if (cinfo) cinfo.style.setProperty('display', 'none', 'important');
    }

    // krajina: vysvetlivka ako v prototype
    var kraj = $('#billCountryId');
    if (kraj) {
      var gk = kraj.closest('.form-group');
      if (gk) {
        var st = $('.m3-hint', gk); if (st) st.remove();
        gk.classList.add('m3-country');
        var pk = gk.querySelector('p.label.js-location');
        if (pk && !/Krajina/.test(pk.textContent)) pk.textContent = 'Krajina';
        var dupl = gk.querySelectorAll('label.js-location--hidden, .form-control-wrapper.js-location--hidden');
        for (var di = 0; di < dupl.length; di++) dupl[di].style.setProperty('display', 'none', 'important');
        $$('.form-control-wrapper .js-location-change, .form-control-wrapper a, .form-control-wrapper em, .form-control-wrapper i', gk)
          .forEach(function (x) { x.style.setProperty('display', 'none', 'important'); });
      }
    }

    // poznámka k objednávke je rovno otvorená
    var ad = $('#add-note'), nb = $('#note');
    if (ad && nb) {
      var gad = ad.closest('.form-group');
      if (!ad.checked) { ad.checked = true; ad.dispatchEvent(new Event('change', { bubbles: true })); }
      nb.classList.remove('js-hidden');
      nb.hidden = false;
      if (gad) gad.classList.add('m3-hid');
      var lr = $('label[for="remark"]', nb);
      if (lr && !/Pozn\u00e1mka k objedn\u00e1vke/.test(txt(lr))) lr.innerHTML = 'Pozn\u00e1mka k objedn\u00e1vke <span>(nepovinn\u00e9)</span>';
    }

    // newsletter: prihlásenie namiesto odhlásenia
    var nl = $('#sendNewsletter');
    if (nl && !$('.m3-nl')) {
      var gnl = nl.closest('.form-group');
      if (gnl) {
        var w = el('div', 'form-group m3-nl');
        var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'm3-nl-cb'; cb.checked = !nl.checked;
        var l2 = document.createElement('label'); l2.className = 'whole-width'; l2.htmlFor = 'm3-nl-cb';
        l2.textContent = 'Chcem dost\u00e1va\u0165 tipy, recepty a akcie e-mailom';
        w.appendChild(cb); w.appendChild(l2);
        w.appendChild(el('small', 'm3-hint', 'Odhl\u00e1si\u0165 sa d\u00e1 kedyko\u013evek.'));
        gnl.parentNode.insertBefore(w, gnl);
        gnl.classList.add('m3-hid');
        cb.addEventListener('change', function () {
          nl.checked = !cb.checked;
          nl.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
    }

    // podnadpis s prihlásením ako v prototype – len pre neprihláseného zákazníka.
    // Shoptet vykresľuje svoje tlačidlo „Prihlásiť sa do môjho účtu“ iba vtedy,
    // keď zákazník prihlásený nie je, a jeho odkaz už vracia späť na 3. krok.
    var hl = $('.m3-sh-head h1');
    var lb = $('#order-form a.login-button') || $('a.login-button');
    var stary = $('.m3-co-login');
    if (!lb) {
      if (stary) stary.remove();
    } else if (stary) {
      var sa = $('a', stary); if (sa) sa.setAttribute('href', lb.getAttribute('href') || '/login/');
    } else if (hl) {
      var pl = el('p', 'm3-co-login');
      pl.innerHTML = 'M\u00e1te \u00fa\u010det? <a href="' + esc(lb.getAttribute('href') || '/login/') + '">Prihl\u00e1ste sa</a> a \u00fadaje vypln\u00edme za v\u00e1s.';
      hl.parentNode.insertBefore(pl, hl.nextSibling);
    }

    // poznámka "* Povinné polia" preč
    $$('#order-form .form-legend').forEach(function (e) {
      if (/Povinn\u00e9 polia/i.test(txt(e))) e.style.setProperty('display', 'none', 'important');
    });

    // poradie za adresou: firma → firemné polia → registrácia → poznámka
    var firmG = $('#company-shopping') && $('#company-shopping').closest('.form-group');
    var kraG = $('#billCountryId') && $('#billCountryId').closest('.form-group');
    var firmW = $('#company-info');
    var regG = $('#set-registration') && $('#set-registration').closest('.form-group');
    var noteW = $('#note');
    if (kraG && kraG.parentNode) {
      var hm = $('.m3-co-more'); if (hm) hm.remove();
      var po = kraG;
      [firmG, firmW, regG, noteW].forEach(function (e) {
        if (!e || !e.parentNode) return;
        // presúvame len keď to treba – presun v DOM zruší fokus, takže by sa
        // v poznámke nedalo písať a prepínače by „nereagovali“
        var naMieste = e.previousElementSibling === po && e.parentNode === po.parentNode;
        if (!naMieste && !e.contains(document.activeElement)) {
          po.parentNode.insertBefore(e, po.nextSibling);
        }
        po = e;
      });
    }


    // súhlasy do vlastnej sekcie v ľavom stĺpci
    if (!$('.m3-consents')) {
      var veta = null;
      $$('#order-form p.label, #order-form .form-group > p').forEach(function (e) {
        if (!veta && /Odoslan\u00edm objedn\u00e1vky s\u00fahlas/i.test(txt(e))) veta = e;
      });
      var cons = $('.consents');
      if (veta || cons) {
        var sc = el('section', 'm3-consents');
        sc.appendChild(el('h2', '', 'S\u00fahlasy'));
        if (veta) sc.appendChild(veta.closest('.form-group') || veta);
        if (cons) sc.appendChild(cons);
        var kde = $('.m3-check');
        if (kde && kde.parentNode) kde.parentNode.insertBefore(sc, kde);
        else {
          var bx = $$('.cart-content .co-box');
          var pb = bx[bx.length - 1];
          if (pb && pb.parentNode) pb.parentNode.insertBefore(sc, pb.nextSibling);
        }
      }
    }

    // Shoptet niekedy zruší kliknutie priamo na štvorček (funguje len klik na text) – doklikneme to sami
  function checkboxKlik() {
    var h = document.documentElement;
    if (h.getAttribute('data-m3cb')) return;
    h.setAttribute('data-m3cb', '1');
    var pred = null, cbPred = null;
    document.addEventListener('mousedown', function (e) {
      var cb = e.target.closest && e.target.closest('#order-form input[type=checkbox]');
      cbPred = cb; pred = cb ? cb.checked : null;
    }, true);
    document.addEventListener('click', function (e) {
      var cb = e.target.closest && e.target.closest('#order-form input[type=checkbox]');
      if (!cb || cb !== cbPred || pred === null) return;
      var bolo = pred;
      setTimeout(function () {
        if (cb.checked === bolo) {
          cb.checked = !bolo;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
          cb.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, 0);
    }, true);
  }

  // súhlasy: na desktope do súhrnu nad tlačidlo, na úzkom späť do ľavého stĺpca
  function consentsSide() {
    var sc = $('.m3-consents'); if (!sc) return;
    var step = $('#summary-box .next-step, .order-summary-inner .next-step');
    var siroko = window.matchMedia('(min-width: 981px)').matches;
    if (siroko && step) {
      if (sc.nextElementSibling !== step || sc.parentNode !== step.parentNode) step.parentNode.insertBefore(sc, step);
      sc.classList.add('m3-consents-side');
    } else {
      sc.classList.remove('m3-consents-side');
      var ciel = $('.m3-check');
      if (ciel && ciel.parentNode && sc.nextElementSibling !== ciel) ciel.parentNode.insertBefore(sc, ciel);
    }
  }

  // kontrola objednávky v 3. kroku sme odstránili – súhrn je v pravom stĺpci

    checkboxKlik();
    consentsSide();

    // tlačidlo so sumou na jednom riadku
    var btn = $('#submit-order');
    if (btn) {
      var sum = txt($('.order-summary-item.price .price-wrapper strong')) || txt($('.price-wrapper .price'));
      var t1 = $('.order-button-text', btn), t2 = $('.order-button-suffix', btn);
      if (t1 && t2) {
        var cena2 = '';
        $$('.order-summary-item.price dt').forEach(function (d) {
          if (/Spolu/i.test(txt(d)) && d.nextElementSibling) cena2 = txt(d.nextElementSibling);
        });
        t1.textContent = 'Objedna\u0165 s povinnos\u0165ou platby' + (cena2 ? ' \u00b7 ' + cena2.replace(/\s+/g, ' ').trim() : '');
        t2.classList.add('m3-hid');
      }
    }
  }

  // hlavička pokladne: len logo a košík (dizajnové pravidlá)
  function hlavicka() {
    var hd = $('#header') || document.querySelector('header'); if (!hd) return;
    $$('.m3-ico.m3-acc, .m3-ico.m3-sea, .m3-chev, .m3-burger, .search, .js-search-main', hd).forEach(function (e) {
      e.style.setProperty('display', 'none', 'important');
    });
    var box = $('.navigation-buttons', hd) || $('.site-name-wrapper', hd);
    if (box && !$('.m3-co-cart', hd)) {
      var a = document.createElement('a');
      a.className = 'm3-ico m3-co-cart';
      a.href = '/kosik/';
      a.setAttribute('aria-label', 'Ko\u0161\u00edk');
      a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h2l2.2 10.2a2 2 0 0 0 2 1.6h7a2 2 0 0 0 2-1.6L21 8H7"/><circle cx="10.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>';
      box.appendChild(a);
    }
  }

  /* Doprava alebo platba, ktorá sa so zvolenou kombináciou nedá použiť:
     Shoptet pri nej odkryje poznámku .not-possible-info, ale možnosť vyzerá
     rovnako ako ostatné. Zašedíme ju. */
  function nedostupne() {
    /* Na prázdnej šablóne Shoptet poznámku neskrýva – je vypísaná pri každej
       možnosti, takže by sme zašedili všetko. Dostupnosť kombinácie si overí
       server pri prechode na ďalší krok. */
    if (document.documentElement.classList.contains('m3-blank')) {
      $$('.radio-wrapper').forEach(function (w) { w.classList.remove('m3-nedostupne'); });
      return;
    }
    $$('.radio-wrapper').forEach(function (w) {
      var nota = w.querySelector('.not-possible-info');
      var inp = w.querySelector('input');
      var zle = !!(nota && getComputedStyle(nota).display !== 'none') || !!(inp && inp.disabled);
      w.classList.toggle('m3-nedostupne', zle);
    });
  }

  function start() {
    if (document.body.classList.contains('in-krok-2')) krok3();
    if (!document.body.classList.contains('ordering-process')) return;
    if ($('#cart-wrapper')) return;
    hlavicka();
    heads(); logos(); pairs(); company(); hints(); freeBar(); recap(); ctaInBox(); zeroText(); payNote(); trust(); nedostupne(); blankSumar();
  }
  var t, t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
    /* Shoptet odkrýva poznámku o nemožnej kombinácii cez inline štýl –
       to je zmena atribútu, ktorú pozorovateľ vyššie nezachytí */
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(nedostupne, 60); })
      .observe(document.body, { attributes: true, attributeFilter: ['style', 'class', 'disabled'], subtree: true });
    document.addEventListener('change', function () { setTimeout(nedostupne, 120); setTimeout(nedostupne, 900); setTimeout(blankSumar, 60); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();

/* =====================================================================
   v3.10 – prihlásenie, zabudnuté heslo a registrácia podľa prototypu (prihlasenie.html)
   Formuláre Shoptetu sa iba zabalia do karty a doplní sa panel s výhodami účtu.
   Prihlasovanie, registráciu aj obnovu hesla rieši Shoptet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  // výhody účtu: zatiaľ z prototypu, len body, ktoré e-shop vie splniť (obsah sa potvrdí neskôr)
  var PERKS = ['prehľad objednávok a ich stavu na jednom mieste', 'rýchlejší nákup bez vypĺňania adresy',
    'obľúbené produkty na každom zariadení', 'tipy, recepty a akcie, ak o ne stojíte'];
  // úvodný text podľa toho, ktorý formulár Shoptet vykreslil (prihlasenie.html)
  var LEAD = {
    login: 'Vitajte späť. Prihláste sa a majte prehľad o objednávkach a obľúbených produktoch.',
    forgot: 'Zadajte e-mail, ktorý používate v Moje. Pošleme vám odkaz na nastavenie nového hesla.',
    reset: 'Zvoľte si nové heslo. Po uložení sa ním rovno prihlásite.'
  };

  // zobraziť / skryť heslo – v prototype tlačidlo vedľa poľa
  function oko(box) {
    $$('input[type=password]', box).forEach(function (i) {
      if (i.getAttribute('data-m3-oko')) return;
      i.setAttribute('data-m3-oko', '1');
      if (i.parentNode) i.parentNode.classList.add('m3-au-pass');
      var b = el('button', 'm3-au-eye', 'Zobraziť');
      b.type = 'button';
      b.setAttribute('aria-label', 'Zobraziť heslo');
      b.addEventListener('click', function () {
        var skryte = i.type === 'password';
        i.type = skryte ? 'text' : 'password';
        b.textContent = skryte ? 'Skryť' : 'Zobraziť';
        b.setAttribute('aria-label', (skryte ? 'Skryť' : 'Zobraziť') + ' heslo');
      });
      i.parentNode.insertBefore(b, i.nextSibling);
    });
  }

  // odkazy pod formulárom rozdelíme ako v prototype: zabudnuté heslo nad tlačidlo,
  // registrácia / návrat na prihlásenie ako veta pod tlačidlom
  function odkazy(box) {
    var p = $('.alternative-links', box); if (!p) return;
    var sub = $('.submit-wrapper', box);
    var vsetky = $$('a', p);
    var kam = function (a) { return (a.getAttribute('href') || '') + ' ' + txt(a); };
    var zab = vsetky.filter(function (a) { return /zabudnut|forgotten/i.test(kam(a)); })[0];
    var reg = vsetky.filter(function (a) { return /registrac|register/i.test(kam(a)); })[0];
    var pri = vsetky.filter(function (a) { return /(^|\/)(login|prihlasenie)|prihlás/i.test(kam(a)); })[0];
    if (zab && sub) {
      var row = el('div', 'm3-au-row');
      zab.textContent = 'Zabudli ste heslo?';
      row.appendChild(zab);
      sub.parentNode.insertBefore(row, sub);
    }
    if (reg) {
      var s1 = el('p', 'm3-au-switch', 'Ešte nemáte účet? ');
      reg.textContent = 'Zaregistrujte sa';
      s1.appendChild(reg);
      box.appendChild(s1);
    }
    if (pri) {
      var s2 = el('p', 'm3-au-switch');
      pri.textContent = '← Späť na prihlásenie';
      s2.appendChild(pri);
      box.appendChild(s2);
    }
    if (!$('a', p)) p.remove();
  }

  function card() {
    var inner = $('.content-inner'); if (!inner || $('.m3-au-card')) return false;
    var form = $('#formLogin, form.login-form, #formForgottenPassword, form.forgotten-password-form, form.password-recovery-form, form.new-password-form, form.reset-password-form', inner);
    if (!form) return false;
    document.body.classList.add('m3-au');
    var grid = el('div', 'm3-au-grid');
    var box = el('div', 'm3-au-card');
    inner.insertBefore(grid, inner.firstChild);
    grid.appendChild(box);
    var h1 = $('h1', inner); if (h1) box.appendChild(h1);
    var druh = form.matches('#formLogin, form.login-form') ? 'login'
      : form.matches('#formForgottenPassword, form.forgotten-password-form, form.password-recovery-form') ? 'forgot' : 'reset';
    box.appendChild(el('p', 'm3-au-lead', LEAD[druh]));
    box.appendChild(form);
    $$('.alternative-links, .login-info', inner).forEach(function (n) { if (!box.contains(n)) box.appendChild(n); });
    oko(box);
    odkazy(box);
    // panel s výhodami je v prototype len pri prihlásení a registrácii
    if (druh === 'login') grid.appendChild(side());
    else document.body.classList.add('m3-au-sam');
    return true;
  }

  function side(extra) {
    return el('aside', 'm3-au-side',
      '<h2>Výhody účtu Moje</h2><ul class="m3-au-perks">' + PERKS.map(function (p) { return '<li>' + p + '</li>'; }).join('') +
      '</ul><p class="m3-au-note">Nakupovať môžete aj bez registrácie.</p>' + (extra || ''));
  }

  function registration() {
    // v klientskom centre je rovnaký formulár na úpravu údajov – ten patrí do účtu
    if (document.querySelector('.client-center-box a[href*="logout"]')) return false;
    var form = $('#register-form'); if (!form) return false;
    document.body.classList.add('m3-au', 'm3-reg');
    var inner = $('.content-inner'); if (!inner || $('.m3-au-card')) return true;
    var grid = el('div', 'm3-au-grid');
    var box = el('div', 'm3-au-card');
    inner.insertBefore(grid, inner.firstChild);
    grid.appendChild(box);
    var h1 = $('h1', inner); if (h1) box.appendChild(h1);
    box.appendChild(el('p', 'm3-au-lead', 'Účet si založíte za minútu. Nabudúce nakúpite rýchlejšie a uvidíte všetky svoje objednávky.'));
    box.appendChild(form);
    box.appendChild(el('p', 'm3-au-switch', 'Už máte účet? <a href="/login/">Prihláste sa</a>'));
    oko(box);
    // Shoptet za názov typu zákazníka dopisuje rovnaký názov skupiny v zátvorke
    $$('#register-form .form-group > label.whole-width', box).forEach(function (l) {
      var st = l.querySelector('strong'); if (!st) return;
      var rest = txt(l).replace(txt(st), '').trim();
      if (rest && rest === '(' + txt(st) + ')') {
        [].slice.call(l.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.indexOf(txt(st)) > -1) n.nodeValue = ''; });
      }
    });
    grid.appendChild(side());
    return true;
  }

  function start() {
    if (registration()) return;
    card();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* =====================================================================
   v3.12 – klientske centrum: zoznam objednávok ako karty, detail objednávky
   podľa prototypu (objednavky.html, objednavka.html). Dáta sú Shoptetu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var GO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  // zoznam objednávok: z tabuľky karty, ako v prototype
  function orders() {
    var t = $('table.customer-orders'); if (!t || $('.m3-olist')) return;
    var list = el('div', 'm3-olist');
    $$('tbody tr', t).forEach(function (tr) {
      var tds = $$('td', tr);
      var link = $('a[href*="code="]', tr); if (!link) return;
      var code = txt(link), date = txt($('[data-testid="dateTime"]', tr));
      var st = $('.status', tr);
      var total = txt(tds[3] ? $('strong', tds[3]) : null);
      var track = tds[6] ? txt(tds[6]).replace(/^Sledovanie zásielky\s*/i, '') : '';
      var c = el('article', 'm3-ocard');
      var head = el('header', '', '<span><b>Objednávka ' + code + '</b><small>' + date + '</small></span>');
      if (st) head.appendChild(st.cloneNode(true));
      c.appendChild(head);
      c.appendChild(el('div', 'm3-ocard-body',
        '<span><small>Sledovanie zásielky</small>' + (track || '—') + '</span>' +
        '<span class="m3-ocard-info"><small>Cena s DPH</small><b>' + total + '</b></span>'));
      c.appendChild(el('footer', '',
        '<a class="m3-btn m3-btn--p" href="' + link.getAttribute('href') + '">Detail objednávky</a>' +
        '<a class="m3-btn" href="/action/Cart/addItemsFromOrderForLoggedCustomer/?code=' + code + '">Kúpiť znova</a>'));
      list.appendChild(c);
    });
    if (!list.children.length) return;
    t.parentNode.insertBefore(list, t);
    t.style.display = 'none';
  }

  // priebeh objednávky – 4 kroky ako v prototype
  var STEPS = ['Prijat\u00e1', 'Bal\u00edme', 'Odoslan\u00e1', 'Doru\u010den\u00e1'];
  function stepOf(s) {
    if (/storn|zru\u0161/i.test(s)) return -1;
    // pozor na poradie: „Nevybavená“ obsahuje „vybavená“
    if (/nevybaven|neprijat|nov\u00e1|prijat|\u010dak|zaplaten|uhraden/i.test(s)) return 0;
    if (/bal\u00edm|pripravuj|vybavuje|spracov|rezerv/i.test(s)) return 1;
    if (/doru\u010den|dodan|prevzat/i.test(s)) return 3;
    if (/expedov|odoslan|odosiel|na ceste|preprav|vyzdvih|vybaven|dokon\u010den|uzavret/i.test(s)) return 2;
    return 0;
  }
  function timeline(stat) {
    var n = stepOf(stat);
    if (n < 0) return el('p', 'm3-ac-cancel', 'Objedn\u00e1vka bola stornovan\u00e1. Ak to nesed\u00ed, nap\u00ed\u0161te n\u00e1m.');
    var ol = el('ol', 'm3-ty-next m3-ac-tl');
    STEPS.forEach(function (s, i) {
      var cls = i < n ? 'is-done' : (i === n ? 'is-done is-on' : '');
      ol.appendChild(el('li', cls, '<i>' + (i + 1) + '</i><b>' + s + '</b><span></span>'));
    });
    return ol;
  }

  // detail objednávky: hlavička so stavom, údaje do kariet, položky bez stĺpcov navyše
  /* nadpis a perex podľa stránky (prototyp ucet/objednavky/objednavka/adresy) */
  function kod() {
    var m = location.search.match(/[?&]code=([^&]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function nadpis() {
    var inner = $('.content-inner'); if (!inner) return '';
    var h1 = $('h1', inner); if (!h1) return '';
    var path = location.pathname.replace(/\/+$/, '/') ;
    var t = '', lead = '';
    if (/^\/klient\/?$/.test(location.pathname)) {
      var meno = txt($('.client-center-box li:first-child strong'));
      if (!meno) return '';
      t = 'Dobrý deň, ' + meno;
      lead = 'Tu nájdete svoje objednávky, doklady a osobné údaje.';
    } else if (/\/klient\/objednavky\//.test(location.pathname)) {
      var c = kod();
      if (c) { t = 'Objednávka ' + c; }
      else { t = 'Moje objednávky'; lead = 'Všetky vaše objednávky, ich stav a faktúry.'; }
    } else if (location.pathname.indexOf(DOM_HOST) === 0) {
      t = 'Moje doklady';
      lead = 'Faktúry, dobropisy, dodacie listy a doklady k platbe na jednom mieste.';
    } else if (/\/klient\/nastavenie\//.test(location.pathname)) {
      t = 'Adresy a osobné údaje';
      lead = 'Údaje, ktoré použijeme pri vašich objednávkach.';
    } else {
      return '';
    }
    if (t && txt(h1) !== t) h1.textContent = t;
    if (lead && !$('.m3-lead', inner)) h1.insertAdjacentElement('afterend', el('p', 'm3-lead', lead));
    return t;
  }

  /* ---- Moje doklady: 5 Shoptet stránok na jednej ---- */
  var DOKLADY = [
    ['/klient/klient-doklady/', 'Daňové doklady', 'doklad'],
    ['/klient/klientske-proforma-faktury/', 'Zálohové faktúry', 'faktura'],
    ['/klient/klientske-dobropisy/', 'Dobropisy', 'dobropis'],
    ['/klient/dodacie-listy-klienta/', 'Dodacie listy', 'auto'],
    ['/klient/danove-doklady-platba/', 'Doklady k prijatej platbe', 'karta']
  ];
  var DOM_HOST = DOKLADY[0][0];

  function sekcia(nazov, obsah, href, viac) {
    var sec = el('section', 'm3-doc-sec', '<h2>' + nazov + '</h2>');
    if (obsah) sec.appendChild(obsah);
    if (viac) sec.insertAdjacentHTML('beforeend', '<p class="m3-doc-viac"><a href="' + href + '">Zobraziť všetky ' + GO + '</a></p>');
    return sec;
  }

  function doklady() {
    if (location.pathname.indexOf(DOM_HOST) !== 0) return;
    var inner = $('.content-inner'); if (!inner || $('.m3-doc-sec', inner)) return;
    document.body.classList.add('m3-doc-page');
    // drobček a titulka stránky nech sedia s novým názvom
    var br = $$('.breadcrumbs span[itemprop=name], .breadcrumbs .breadcrumb-last, nav.breadcrumbs > *:last-child').pop();
    if (br && /daňové doklady/i.test(txt(br))) br.textContent = 'Moje doklady';
    if (/Daňové doklady/i.test(document.title)) document.title = document.title.replace(/Daňové doklady/i, 'Moje doklady');

    // 1. sekcia: tabuľka, ktorá je na tejto stránke
    var tab = $('table.table', inner), pag = $('.pagination-wrapper', inner), h4 = $('h4', inner);
    var prvy;
    if (tab) {
      var obal = el('div', 'm3-doc-tab');
      obal.appendChild(tab);
      prvy = sekcia(DOKLADY[0][1], obal, DOKLADY[0][0], viacStran(pag));
    } else {
      prvy = sekcia(DOKLADY[0][1], el('p', 'm3-doc-prazdne', txt(h4) || 'Zatiaľ tu nič nie je.'), DOKLADY[0][0], false);
      if (h4) h4.remove();
    }
    if (pag) pag.remove();
    inner.appendChild(prvy);

    // ďalšie štyri sa dotiahnu na pozadí
    DOKLADY.slice(1).forEach(function (d) {
      var miesto = sekcia(d[1], el('p', 'm3-doc-prazdne', 'Načítavam…'), d[0], false);
      inner.appendChild(miesto);
      fetch(d[0], { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var ci = doc.querySelector('.content-inner');
        var t2 = ci && ci.querySelector('table.table');
        var p2 = ci && ci.querySelector('.pagination-wrapper');
        var telo;
        if (t2) { telo = el('div', 'm3-doc-tab'); telo.appendChild(t2); }
        else { telo = el('p', 'm3-doc-prazdne', txt(ci && ci.querySelector('h4')) || 'Zatiaľ tu nič nie je.'); }
        var nova = sekcia(d[1], telo, d[0], viacStran(p2));
        miesto.parentNode.replaceChild(nova, miesto);
      }).catch(function () {
        var chyba = sekcia(d[1], el('p', 'm3-doc-prazdne', 'Doklady sa nepodarilo načítať. Otvorte ich na samostatnej stránke.'), d[0], true);
        if (miesto.parentNode) miesto.parentNode.replaceChild(chyba, miesto);
      });
    });
  }

  function viacStran(pag) {
    if (!pag) return false;
    var t = txt(pag).match(/z\s*(\d+)/);
    return !!(t && parseInt(t[1], 10) > 1);
  }

  /* ---- bočné menu účtu podľa prototypu: avatar, ikony, poradie ---- */
  var IKO = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    vratit: '<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5 4 9l4 4"/>',
    doklad: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
    faktura: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    dobropis: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 11h6"/>',
    auto: '<path d="M3 16V7h11v9"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    karta: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
    zlava: '<path d="M20.5 12.5 12 21l-8.5-8.5V4h8.5z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
    hviezda: '<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.7l5.4-.8z"/>',
    chat: '<path d="M21 12a7.5 7.5 0 0 1-7.5 7.5c-1.3 0-2.6-.3-3.7-.9L4 20l1.4-4.2A7.5 7.5 0 1 1 21 12Z"/>',
    srdce: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/>',
    odhlasit: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>'
  };
  var MAPA = [
    ['/klient/objednavky/', 'box'],
    ['/klient/nastavenie/', 'pin'],
    ['/klient/klient-doklady/', 'doklad'],
    ['/klient/klientske-proforma-faktury/', 'faktura'],
    ['/klient/klientske-dobropisy/', 'dobropis'],
    ['/klient/dodacie-listy-klienta/', 'auto'],
    ['/klient/danove-doklady-platba/', 'karta'],
    ['/klient/klient-zlavy/', 'zlava'],
    ['/klient/klient-hodnotenie/', 'hviezda'],
    ['/klient/klient-diskusia/', 'chat'],
    ['/vratenie-tovaru/', 'vratit']
  ];
  var ARR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function svg(k) {
    return '<svg class="m3-ac-i" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IKO[k] || '') + '</svg>';
  }
  function email() {
    var i = $('input[name=email]');
    if (i && i.value) { try { sessionStorage.setItem('m3:mail', i.value); } catch (e) {} return i.value; }
    try { return sessionStorage.getItem('m3:mail') || ''; } catch (e) { return ''; }
  }
  function dotiahniEmail(hlav) {
    fetch('/klient/nastavenie/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html');
      var i = d.querySelector('input[name=email]');
      var v = i && i.getAttribute('value');
      if (!v) return;
      try { sessionStorage.setItem('m3:mail', v); } catch (e) {}
      var s2 = hlav && hlav.querySelector('small');
      if (s2) s2.textContent = v;
    }).catch(function () {});
  }

  function iniciala(meno) {
    var c = String(meno || '').trim().split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('');
    return c ? c.toUpperCase() : '?';
  }
  function bok() {
    var box = $('.client-center-box'); if (!box || box.getAttribute('data-m3')) return;
    var ul = $('ul', box); if (!ul) return;
    box.setAttribute('data-m3', '1');

    var prvy = ul.firstElementChild;
    var meno = txt($('strong', prvy)) || txt(prvy);
    var mail = email();

    // hlavička s avatarom
    var hlav = el('div', 'm3-ac-user',
      '<span class="m3-ac-av">' + iniciala(meno) + '</span>' +
      '<span class="m3-ac-who"><b>' + (meno || 'Môj účet') + '</b><small>' + (mail || '') + '</small></span>');
    box.insertBefore(hlav, ul);
    if (!mail) dotiahniEmail(hlav);

    // prvá položka (meno) sa zmení na Prehľad
    var aPrvy = $('a', prvy);
    if (aPrvy) {
      aPrvy.setAttribute('href', '/klient/');
      aPrvy.innerHTML = svg('home') + '<span>Prehľad</span>';
      prvy.className = (prvy.className || '') + ' m3-ac-prehlad';
      if (/^\/klient\/?$/.test(location.pathname)) prvy.classList.add('active');
    }

    // odhlásenie na koniec
    var out = $('li.logout', ul);

    // ikony a premenovanie
    $$('li', ul).forEach(function (li) {
      var a = $('a', li); if (!a) return;
      var href = a.getAttribute('href') || '';
      if (li === prvy) return;
      if (li === out) {
        a.classList.remove('btn', 'btn-xs', 'btn-sm', 'btn-primary', 'btn-secondary', 'btn-default');
        a.innerHTML = svg('odhlasit') + '<span>Odhlásiť sa</span>';
        return;
      }
      var t = txt(a);
      if (/\/klient\/nastavenie\//.test(href)) t = 'Adresy a osobné údaje';
      var k = '';
      for (var i = 0; i < MAPA.length; i++) if (href.indexOf(MAPA[i][0]) === 0) { k = MAPA[i][1]; break; }
      a.innerHTML = (k ? svg(k) : svg('doklad')) + '<span>' + t + '</span>';
    });

    // poradie: Prehľad, objednávky, obľúbené, adresy, zvyšok, vrátenie, odhlásiť
    var obj = $('a[href^="/klient/objednavky/"]', ul), nas = $('a[href^="/klient/nastavenie/"]', ul);
    if (obj) ul.insertBefore(obj.closest('li'), prvy.nextSibling);
    var fav = $('a[href="/oblubene/"]', ul);
    if (!fav) {
      var liF = el('li', 'm3-ac-extra', '<a href="/oblubene/">' + svg('srdce') + '<span>Obľúbené produkty</span></a>');
      ul.insertBefore(liF, (obj ? obj.closest('li') : prvy).nextSibling);
      if (/^\/oblubene\/?$/.test(location.pathname)) liF.classList.add('active');
      fav = $('a[href="/oblubene/"]', ul);
    }
    if (nas) ul.insertBefore(nas.closest('li'), (fav ? fav.closest('li') : (obj ? obj.closest('li') : prvy)).nextSibling);

    // 5 stránok s dokladmi -> jedna položka Moje doklady
    var spolu = 0, prvaLi = null;
    DOKLADY.forEach(function (d) {
      var a = $('a[href^="' + d[0] + '"]', ul);
      var li2 = a && a.closest('li');
      if (!li2) return;
      var m = txt(a).match(/\((\d+)\)/);
      if (m) spolu += parseInt(m[1], 10);
      if (!prvaLi) { prvaLi = li2; } else { li2.remove(); }
    });
    if (prvaLi) {
      var aa = $('a', prvaLi);
      aa.setAttribute('href', DOM_HOST);
      aa.innerHTML = svg('doklad') + '<span>Moje doklady' + (spolu ? ' (' + spolu + ')' : '') + '</span>';
      if (DOKLADY.some(function (d) { return location.pathname.indexOf(d[0]) === 0; })) prvaLi.classList.add('active');
    }

    // vrátenie a reklamácie (stránka e-shopu, prototyp ju má v menu účtu)
    if (!$('a[href="/vratenie-tovaru/"]', ul)) {
      var li = el('li', 'm3-ac-extra', '<a href="/vratenie-tovaru/">' + svg('vratit') + '<span>Vrátenie a reklamácie</span></a>');
      ul.appendChild(li);
    }
    if (out) ul.appendChild(out);

    sipky(box, ul);
  }

  // vodorovné menu na mobile: šípky, aby bolo jasné, že sa dá posúvať
  function sipky(box, ul) {
    if ($('.m3-ac-navwrap', box)) return;
    var wrap = el('div', 'm3-ac-navwrap');
    ul.parentNode.insertBefore(wrap, ul);
    wrap.appendChild(ul);
    var prev = el('button', 'm3-ac-arr m3-ac-arr--prev', ARR);
    var next = el('button', 'm3-ac-arr m3-ac-arr--next', ARR);
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Posunúť menu doľava');
    next.setAttribute('aria-label', 'Posunúť menu doprava');
    wrap.appendChild(prev); wrap.appendChild(next);

    function posun(smer) {
      ul.scrollBy({ left: smer * Math.max(160, ul.clientWidth * 0.7), behavior: 'smooth' });
    }
    prev.addEventListener('click', function () { posun(-1); });
    next.addEventListener('click', function () { posun(1); });

    function stav() {
      var max = ul.scrollWidth - ul.clientWidth;
      var je = max > 8;
      wrap.classList.toggle('m3-ac-navwrap--scroll', je);
      prev.classList.toggle('is-off', !je || ul.scrollLeft <= 4);
      next.classList.toggle('is-off', !je || ul.scrollLeft >= max - 4);
    }
    ul.addEventListener('scroll', stav, { passive: true });
    window.addEventListener('resize', stav);
    setTimeout(stav, 60);
    setTimeout(stav, 600);

    // na mobile posuň na aktívnu položku
    setTimeout(function () {
      var akt = $('li.active', ul);
      if (akt && ul.scrollWidth > ul.clientWidth + 8) {
        var l = akt.offsetLeft - 16;
        if (l > 0) ul.scrollTo({ left: l, behavior: 'auto' });
        stav();
      }
    }, 120);
  }

  function detail() {
    var tab = $('.table-order-details'); if (!tab) return;
    if (!$('.m3-od-head')) {
      var hs = $$('.content-inner h2').filter(function (h) { return /Objednávka č\./i.test(txt(h)); });
      var h2 = hs[0];
      if (h2) {
        var info = h2.nextElementSibling;
        var p = info && $('p', info);
        var date = '', stat = '';
        if (p) {
          var m = txt(p).match(/Dátum objednávky:\s*([^S]+?)\s*Stav nákupu:\s*(.+)$/);
          if (m) { date = m[1].trim(); stat = m[2].trim(); }
          p.classList.add('m3-hid2');
        }
        var hlavny = txt($('.content-inner h1'));
        var dvakrat = /^Objednávka\b/i.test(hlavny);
        var head = el('div', 'm3-od-head',
          '<div>' + (dvakrat ? '' : '<h2>' + txt(h2) + '</h2>') + (date ? '<small>Vytvorená ' + date + '</small>' : '') + '</div>' +
          (stat ? '<span class="m3-st">' + stat + '</span>' : ''));
        h2.parentNode.insertBefore(head, h2);
        h2.remove();
        head.insertAdjacentElement('afterend', timeline(stat));
      }
    }
    // údaje o zákazníkovi do kariet
    var row = $('.content-inner .row');
    if (row && !row.classList.contains('m3-rc')) {
      row.classList.add('m3-rc');
      [].slice.call(row.children).forEach(function (col) {
        var h4 = $('h4', col);
        if (h4) { var lab = el('span', 'm3-rc-l', txt(h4)); h4.parentNode.replaceChild(lab, h4); }
        if (!$('p', col)) {
          var pp = el('p');
          while (col.firstChild && col.firstChild !== col.querySelector('.m3-rc-l')) break;
          var nodes = [].slice.call(col.childNodes).filter(function (n) { return !(n.nodeType === 1 && n.classList && n.classList.contains('m3-rc-l')); });
          nodes.forEach(function (n) { pp.appendChild(n); });
          col.appendChild(pp);
        }
      });
    }
    // položky: nechaj názov, množstvo a cenu s DPH
    $$('.table-order-details tbody tr').forEach(function (tr) {
      if (tr.getAttribute('data-m3') || tr.classList.contains('row-summary')) return;
      tr.setAttribute('data-m3', '1');
      var tds = $$('td', tr);
      if (tds[1] && txt(tds[1])) { tds[1].classList.add('m3-keep', 'm3-qty'); tds[1].innerHTML = txt(tds[1]).replace(/^Množstvo\s*/i, ''); }
      var last = tds[tds.length - 1];
      if (last) { last.classList.add('m3-keep', 'm3-price'); last.innerHTML = txt(last).replace(/^Celková cena\s*/i, ''); }
    });
  }

  // počet obľúbených berieme z ikony v hlavičke (doplnok dkLab ju plní)
  function pocetOblubenych() {
    var b = document.querySelector('#dkLabFavHeaderIconBtn');
    var n = b ? parseInt((txt(b) || '').replace(/\D+/g, ''), 10) : 0;
    return isNaN(n) ? 0 : n;
  }
  function kusy(n, j, d, m) { return n === 1 ? n + ' ' + j : n < 5 ? n + ' ' + d : n + ' ' + m; }

  function DLAZDICE() {
    var obj = 0;
    $$('.client-center-box a[href*="/klient/objednavky/"]').forEach(function (a) {
      var m = txt(a).match(/\((\d+)\)/); if (m) obj = parseInt(m[1], 10);
    });
    var fav = pocetOblubenych();
    return [
      ['/klient/objednavky/', 'Moje objedn\u00e1vky', obj ? kusy(obj, 'objedn\u00e1vka', 'objedn\u00e1vky', 'objedn\u00e1vok') : 'Zobrazi\u0165'],
      ['/oblubene/', 'Ob\u013e\u00faben\u00e9 produkty', fav ? kusy(fav, 'produkt', 'produkty', 'produktov') : 'Zatia\u013e pr\u00e1zdne'],
      ['/klient/nastavenie/', 'Adresy a osobn\u00e9 \u00fadaje', 'Zobrazi\u0165'],
      ['/vratenie-tovaru/', 'Vr\u00e1tenie a reklam\u00e1cie', 'Postup a formul\u00e1r']
    ];
  }

  // prehľad účtu (/klient/) podľa prototypu: pozdrav, posledná objednávka, dlaždice, zoznam
  function overview() {
    var inner = $('.content-inner'); if (!inner || $('.m3-ac-tiles')) return;
    if (!/^\/klient\/?$/.test(location.pathname)) return;
    var tab = $('table.table', inner); if (!tab || !$('a[href*="code="]', tab)) return;
    var h1 = $('h1', inner);
    if (h1 && !$('.m3-ac-lead')) h1.insertAdjacentElement('afterend', el('p', 'm3-ac-lead', 'Tu n\u00e1jdete svoje objedn\u00e1vky, adresy a ob\u013e\u00faben\u00e9 produkty.'));

    var rows = $$('tbody tr', tab).map(function (tr) {
      var a = $('a[href*="code="]', tr), tds = $$('td', tr);
      if (!a) return null;
      return {
        code: txt(a), href: a.getAttribute('href'), date: txt(tds[1]).replace(/^D\u00e1tum\s*/i, ''),
        total: txt($('strong', tds[3])), st: $('.status', tr)
      };
    }).filter(Boolean);

    // posledná objednávka
    if (rows[0]) {
      var o = rows[0];
      var box = el('section', 'm3-ac-box m3-ac-last',
        '<div class="m3-ac-box-h"><h2>Objedn\u00e1vka ' + o.code + '</h2></div>');
      if (o.st) $('.m3-ac-box-h', box).appendChild(o.st.cloneNode(true));
      box.appendChild(timeline(o.st ? txt(o.st) : ''));
      var foot = el('div', 'm3-ac-last-foot',
        '<span class="m3-ac-last-txt">Vytvoren\u00e1 ' + o.date + '<br><small>Spolu ' + o.total + '</small></span>');
      var btn = el('a', 'm3-btn m3-btn--p', 'Detail objedn\u00e1vky'); btn.href = o.href;
      foot.appendChild(btn);
      box.appendChild(foot);
      tab.parentNode.insertBefore(box, tab);
    }

    // dlaždice ako v prototype: objednávky, obľúbené, adresy, vrátenie a reklamácie
    var tiles = el('div', 'm3-ac-tiles');
    DLAZDICE().forEach(function (d) {
      var tile = el('a', 'm3-ac-tile', '<b>' + d[1] + '</b><small>' + d[2] + '</small><span class="m3-ac-go">' + GO + '</span>');
      tile.href = d[0];
      tiles.appendChild(tile);
    });
    tab.parentNode.insertBefore(tiles, tab);
    // doplnok Obľúbené dopĺňa počet až po načítaní – popis dlaždice dorovnáme
    [400, 1200, 2500].forEach(function (ms) {
      setTimeout(function () {
        var tile = $('.m3-ac-tile[href="/oblubene/"] small', tiles);
        if (!tile) return;
        var n = pocetOblubenych();
        tile.textContent = n ? kusy(n, 'produkt', 'produkty', 'produktov') : 'Zatia\u013e pr\u00e1zdne';
      }, ms);
    });

    // posledné objednávky
    var list = el('section', 'm3-ac-box',
      '<div class="m3-ac-box-h"><h2>Posledn\u00e9 objedn\u00e1vky</h2><a class="m3-ac-all" href="/klient/objednavky/">V\u0161etky objedn\u00e1vky ' + GO + '</a></div>');
    rows.slice(0, 3).forEach(function (o) {
      var r = el('a', 'm3-ac-orow', '<span><b>' + o.code + '</b><small>' + o.date + '</small></span>');
      r.href = o.href;
      if (o.st) r.appendChild(o.st.cloneNode(true));
      r.appendChild(el('b', 'm3-ac-sum', o.total));
      $('.m3-ac-box-h', list).insertAdjacentElement('afterend', r);
    });
    tab.parentNode.insertBefore(list, tab);
    var h2 = [].slice.call(inner.querySelectorAll('h2')).filter(function (h) { return /posledn/i.test(txt(h)) && !h.closest('.m3-ac-box'); })[0];
    if (h2) h2.classList.add('m3-hid2');
    tab.classList.add('m3-hid2');
  }


  /* ---- /klient/nastavenie/: samostatná karta na zmenu hesla a potvrdenie ---- */
  function udaje() {
    var f = $('form.registration-form'); if (!f || f.getAttribute('data-m3')) return;
    var osobne = $('fieldset.box', f); if (!osobne) return;
    f.setAttribute('data-m3', '1');

    var sk = function (n) { var i = $('[name="' + n + '"]', f); return i ? (i.closest('.form-group') || i.parentElement) : null; };

    // newsletter patrí k osobným údajom
    var news = $('fieldset.stay-in-touch', f);
    var newsGrp = news && $('.form-group', news);
    if (news) {
      // nadpis „Odoberať newsletter“ patrí k tomuto bloku – ide preč s ním
      var pred = news.previousElementSibling;
      if (pred && /^H[1-4]$/.test(pred.tagName) && /newsletter/i.test(txt(pred))) pred.remove();
    }
    if (newsGrp) {
      osobne.appendChild(newsGrp);
      var lab = $('label', newsGrp);
      if (lab) lab.insertAdjacentHTML('afterend', '<small class="m3-ac-hint">Odhlásiť sa dá kedykoľvek.</small>');
      news.remove();
    }

    // zmena hesla ako samostatná karta
    var nove1 = sk('password'), nove2 = sk('passwordAgain');
    if (nove1 || nove2) {
      var karta = el('fieldset', 'box m3-ac-pass',
        '<h2>Zmena hesla</h2><p class="m3-ac-hint m3-ac-hint--blok">Vyplňte, len ak si chcete nastaviť nové heslo. Inak polia nechajte prázdne.</p>');
      osobne.insertAdjacentElement('afterend', karta);
      if (nove1) karta.appendChild(nove1);
      if (nove2) karta.appendChild(nove2);
    }

    // súčasné heslo potvrdzuje každú zmenu – patrí k tlačidlu Uložiť
    var sucasne = sk('currentPassword');
    var btn = $('button[type=submit], .btn-primary', f);
    if (sucasne && btn) {
      var pas = el('div', 'm3-ac-confirm', '<p class="m3-ac-hint m3-ac-hint--blok">Zmeny uložíme až po zadaní vášho súčasného hesla.</p>');
      btn.parentNode.insertBefore(pas, btn);
      pas.appendChild(sucasne);
      pas.appendChild(btn);
    }

    // doručovacie adresy ako karta
    var sa = $('.shipping-addresses');
    if (sa) sa.classList.add('m3-ac-box');
  }

  function start() {
    if (!$('.client-center-box a[href*="logout"]') && !$('table.customer-orders') && !$('.table-order-details')) return;
    document.body.classList.add('m3-ac');
    nadpis(); bok(); doklady(); orders(); detail(); overview(); udaje();
    if (window.M3F) $$('.status, .m3-st').forEach(M3F.ozdobStav);
  }
  var t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
/* =====================================================================
   v3.13 – ďakovacia stránka podľa prototypu (potvrdenie.html).
   Čísla, platobné údaje a položky sú Shoptetu, mení sa len usporiadanie.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var num = function (s) { var m = String(s || '').replace(/\s|&nbsp;/g, '').match(/-?[\d.,]+/); return m ? parseFloat(m[0].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) : 0; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  var CHECK = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

  /* Platba a doručenie: Shoptet má údaje rozhádzané vo vnorených stĺpcoch
     (pri prevode z účtu ešte druhý stĺpec s IBAN a QR), ktoré v úzkom bočnom
     paneli pretekali von. Páry popiska–hodnota pozbierame v poradí, v akom sú,
     a vypíšeme ako jeden zoznam pod sebou; QR kód ide pod neho. Originál ostáva
     v stránke skrytý. */
  function payRows(box) {
    if ($('.m3-ty-pay', box)) return;
    var BLOK = 'div,p,tr,td,th,dt,dd,li,table,ul,ol,dl,section,img';
    var leaf = function (n) { return !n.querySelector(BLOK) && txt(n); };
    var pary = [];
    $$('*', box).forEach(function (n) {
      if (n.tagName === 'H4' || n.closest('h4')) return;
      var deti = [].filter.call(n.children, function (c) { return !/^(BR|SCRIPT|STYLE)$/.test(c.tagName) && txt(c); });
      if (deti.length !== 2 || !leaf(deti[0]) || !leaf(deti[1])) return;
      if (pary.some(function (p) { return p.n.contains(n) || n.contains(p.n); })) return;
      pary.push({ n: n, dt: txt(deti[0]).replace(/:\s*$/, ''), dd: deti[1].innerHTML });
    });
    // len keď sme naozaj našli údaje o doprave a platbe – inak nechávame Shoptetov box tak
    if (pary.length < 2 || !pary.some(function (p) { return /doprav|platb|\u00fa\u010det|iban|\u010diastk/i.test(p.dt); })) return;
    var dl = el('dl', 'm3-ty-pay');
    pary.forEach(function (p) {
      var d = el('div', /iban|účet|ucet|symbol|swift|bic/i.test(p.dt) ? 'm3-ty-bank' : '');
      d.appendChild(el('dt', '', p.dt)); d.appendChild(el('dd', '', p.dd)); dl.appendChild(d);
    });
    var qr = $('img.qrcode, .qrcode img, img[src*="qr"]', box);
    var h = $('h4', box);
    [].forEach.call(box.children, function (c) { if (c !== h) c.classList.add('m3-hid3'); });
    box.appendChild(dl);
    if (qr) {
      var q = el('div', 'm3-ty-qr', '<small>Zaplaťte QR kódom v aplikácii banky</small>');
      var img = qr.cloneNode(true); img.removeAttribute('style'); img.removeAttribute('width'); img.removeAttribute('height');
      q.insertBefore(img, q.firstChild); box.appendChild(q);
    }
  }

  function start() {
    if (!/\/objednavka\/dakujeme/.test(location.pathname)) return;
    var inner = $('.content-inner'); if (!inner || $('.m3-ty-hero')) return;
    document.body.classList.add('m3-ty');

    var no = txt($('[data-testid="orderNumber"]'));
    var ship = txt($('[data-testid="recapDeliveryMethod"]'));
    var pay = txt($('[data-testid="recapPaymentMethod"]'));
    var total = txt($('[data-testid="orderTotalPrice"]'));

    // hlavička s poďakovaním
    var hero = el('section', 'm3-ty-hero',
      '<div class="m3-ty-in"><span class="m3-ty-check">' + CHECK + '</span>' +
      '<h1>Ďakujeme, objednávku máme!</h1>' +
      '<p class="m3-ty-lead">Potvrdenie sme poslali na váš e-mail. Ak ho nevidíte, pozrite sa aj do priečinka Reklama alebo Spam.</p>' +
      (no ? '<p class="m3-ty-no">Číslo objednávky <b>' + no + '</b></p>' : '') + '</div>');
    inner.parentNode.insertBefore(hero, inner);
    var h1 = $('.order-summary-heading'); if (h1) h1.classList.add('m3-hid3');
    var rn = $('.reca-number'); if (rn) rn.classList.add('m3-hid3');

    // čo bude nasledovať
    var waiting = /prevod|účet|banko/i.test(pay);
    var s3h = /osobn|odber/i.test(ship) ? 'Osobný odber' : /zásielkov|packeta|box|výdajn/i.test(ship) ? 'Vyzdvihnutie' : 'Doručenie';
    var s3 = /osobn|odber/i.test(ship) ? 'Keď bude objednávka pripravená, ozveme sa vám e-mailom.'
      : /zásielkov|packeta|box|výdajn/i.test(ship) ? 'Keď bude balík na výdajnom mieste, dáme vám vedieť.'
        : 'Dopravca vás pred doručením kontaktuje.';
    var next = el('ol', 'm3-ty-next',
      '<li class="is-done"><i>1</i><b>Objednávka prijatá</b><span>Potvrdenie nájdete vo svojom e-maile.</span></li>' +
      '<li><i>2</i><b>Balíme</b><span>' + (waiting ? 'Objednávku začneme baliť, keď platba príde na účet.' : 'Keď balík odide, pošleme vám e-mail.') + '</span></li>' +
      '<li><i>3</i><b>' + s3h + '</b><span>' + s3 + '</span></li>');
    inner.insertBefore(next, inner.firstChild);

    // položky a súhrn vedľa seba
    var items = $('.co-order'); var payBox = $('.co-payment-method');
    if (payBox) { var ph = $('h4', payBox); if (ph) ph.textContent = 'Platba a doručenie'; }
    if (items) {
      var ih = $('h4', items); if (ih) ih.textContent = 'Čo ste si objednali';
      var grid = el('div', 'm3-ty-grid');
      items.parentNode.insertBefore(grid, items);
      grid.appendChild(items);
      var sub = 0, n = 0;
      $$('.co-order .cart-table tbody tr').forEach(function (tr) {
        var q = parseInt(txt($('.p-quantity', tr)), 10) || 1;
        n += q; sub += num(txt($('[data-testid="recapItemPrice"]', tr)));
      });
      var t = num(total);
      var dl = el('dl', 'm3-sum');
      var row = function (dt, dd, cls) { var d = el('div', cls || ''); d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d); };
      if (n) row('Medzisúčet (' + n + ' ' + ks(n) + ')', eur(sub));
      // rozdiel môže byť doprava (+) alebo zľavový kupón (−); kupón ukážeme modrou ako v košíku
      var kod = ''; try { kod = sessionStorage.getItem('m3-zlava-kod') || ''; } catch (e) {}
      if (t && t - sub > 0.004) row('Doprava a platba', eur(t - sub));
      else if (t && sub - t > 0.004) row(kod ? 'Zľavový kód ' + kod : 'Zľava', '−' + eur(sub - t), 'm3-disc');
      if (total) row('Spolu s DPH', total, 'm3-total');
      var side = el('aside', 'm3-ty-side');
      var box = el('div', 'm3-ty-box', '<h2>Súhrn platby</h2>');
      box.appendChild(dl);
      side.appendChild(box);
      grid.appendChild(side);
      if (payBox) { side.appendChild(payBox); payRows(payBox); }
    }

    // spodok podľa prototypu (potvrdenie.html): kontakt, hlavné tlačidlo a pod ním
    // drobné odkazy do účtu. Shoptetove „Rekapituláciu…“ a „Ďakujeme!“ sú duplicitné
    // s našou hlavičkou, tak ich skryjeme.
    $$('.order-summary-item, .summary-thx').forEach(function (e) { e.classList.add('m3-hid3'); });
    var links = $('.order-complete-links');
    if (links && !$('.m3-ty-help', links)) {
      links.classList.add('m3-ty-links');
      // Shoptet dáva medzi odkazy zvislú čiaru priamo v texte, aj vo vnorených uzloch
      var w = document.createTreeWalker(links, NodeFilter.SHOW_TEXT, null);
      var uzly = [];
      while (w.nextNode()) uzly.push(w.currentNode);
      uzly.forEach(function (n) { if (n.nodeValue.indexOf('|') > -1) n.nodeValue = n.nodeValue.replace(/\|/g, ' '); });
      var a = $('a.btn-primary', links) || $('a.btn', links);
      var hrefUcet = a ? (a.getAttribute('href') || '') : '';
      $$('a', links).forEach(function (x) { if (/sp[äa]ť do obchodu/i.test(txt(x))) x.classList.add('m3-hid3'); });
      if (a) {
        a.classList.add('m3-ty-btn');
        a.innerHTML = 'Pokra\u010dova\u0165 v n\u00e1kupe <span aria-hidden="true">\u2192</span>';
        a.setAttribute('href', '/');
        if (hrefUcet && hrefUcet !== '/' && !$('.m3-ty-acc', links)) {
          var mo = el('a', 'm3-ty-acc', 'Moje objedn\u00e1vky');
          mo.setAttribute('href', hrefUcet);
          // k ostatným odkazom do účtu, nie na samostatný riadok
          var iny = $$('a', links).filter(function (x) { return x !== a && !x.classList.contains('m3-hid3'); })[0];
          if (iny && iny.parentNode) iny.parentNode.insertBefore(mo, iny);
          else links.appendChild(mo);
          if (iny) mo.insertAdjacentText('afterend', ' \u00b7 ');
        }
      }
      var back = el('p', 'm3-ty-help',
        'M\u00e1te ot\u00e1zku k objedn\u00e1vke? Nap\u00edšte n\u00e1m na <a href="mailto:ahoj@mojehome.sk">ahoj@mojehome.sk</a>' +
        ' alebo volajte <a href="tel:+421911449187">+421 911 449 187</a> (Po\u2013Pi 10:00\u201317:00).');
      links.insertBefore(back, links.firstChild);
    }
  }
  var t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
/* =====================================================================
   v3.14 – blog a článok podľa prototypu (blog.html, clanok.html).
   Texty a obrázky sú zo Shoptetu, mení sa len usporiadanie a vzhľad.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  // Shoptet skladá ukážku z celého textu, takže sa v nej zopakuje nadnadpis aj názov článku
  function orez(box, nazov) {
    if (!box || !nazov) return;
    var d = box.querySelector('.description') || box;
    var w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), uzol = null;
    while (w.nextNode()) { if (w.currentNode.nodeValue.trim().length > 20) { uzol = w.currentNode; break; } }
    if (!uzol) return;
    var v = uzol.nodeValue, i = v.indexOf(nazov);
    if (i > -1 && i < 160) uzol.nodeValue = v.slice(i + nazov.length).replace(/^[\s:·.,–-]+/, '');
  }

  // výpis článkov
  function listing() {
    var wrap = $('#newsWrapper, .news-wrapper'); if (!wrap) return;
    document.body.classList.add('m3-bl');
    // nadpis a úvodný text podľa prototypu (blog.html)
    var h1 = $('.content-inner h1, #content h1');
    if (h1 && !$('.m3-bl-lead')) {
      if (/^blog$/i.test(txt(h1))) h1.textContent = 'Tipy, pr\u00edbehy a in\u0161pir\u00e1cie';
      h1.insertAdjacentElement('afterend', el('p', 'm3-bl-lead',
        'Recepty od kuch\u00e1rov a priate\u013eov Moje, tipy na materi\u00e1ly a pr\u00edbehy z kuchyne aj z ciest.'));
    }
    var items = $$('.news-item', wrap);
    items.forEach(function (it, i) {
      if (it.getAttribute('data-m3')) return;
      it.setAttribute('data-m3', '1');
      if (i === 0) it.classList.add('m3-feat');
      var a = $('a.title', it); if (!a) return;
      var t = $('.text', it);
      orez(t, txt(a));
      var more = el('span', 'm3-more', (i === 0 ? 'Čítať článok ' : 'Čítať článok ') + ARROW);
      t.appendChild(more);
      // celá karta je odkaz, ako v prototype
      it.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        location.href = a.getAttribute('href');
      });
    });
  }

  // detail článku
  function detail() {
    var d = $('.news-item-detail'); if (!d) return;
    document.body.classList.add('m3-ar');
    if ($('.moje-blog-wrap', d)) document.body.classList.add('m3-ar-own');
    hlavicka(d);
    recept(d);
    produkty(d);
    sipky(d);
    more(d);
  }

  /* hlavička podľa prototypu (clanok.html): nadradená sekcia s dátumom, nadpis,
     perex a hlavná fotka článku (berieme ju z og:image, Shoptet ju v detaile nevypisuje) */
  function hlavicka(d) {
    var text = $('.text', d); if (!text || $('.m3-ar-head')) return;
    var h1 = $('h1', d); if (!h1) return;
    var cas = $('time', d);
    var sek = $$('.breadcrumbs a, .breadcrumbs-wrapper a').map(txt).filter(function (t) { return t && !/^domov$/i.test(t); })[0] || 'Blog';
    var datum = txt(cas);
    var head = el('header', 'm3-ar-head', '<span class="m3-ar-eyebrow">' + sek + (datum ? ' \u00b7 ' + datum : '') + '</span>');
    h1.parentNode.insertBefore(head, h1);
    head.appendChild(h1);
    if (cas) cas.classList.add('m3-hid2');
    // perex = prvý dlhší odstavec článku
    var prvy = $$('p', text).filter(function (p) { return txt(p).length > 60 && !$('img', p); })[0];
    if (prvy) { prvy.classList.add('m3-ar-perex'); head.appendChild(prvy); }
    // hlavná fotka
    var og = document.querySelector('meta[property="og:image"]');
    var url = og && og.getAttribute('content');
    if (url && !$('.m3-ar-hero')) {
      var prvyObr = $('img', text);
      var rovnaka = prvyObr && (prvyObr.getAttribute('src') || '').split('/').pop() === url.split('/').pop();
      if (rovnaka) prvyObr.closest('p, figure, div') && prvyObr.closest('p, figure, div').classList.add('m3-hid2');
      var fig = el('figure', 'm3-ar-hero', '<img src="' + url + '" alt="" loading="eager">');
      head.parentNode.insertBefore(fig, head.nextSibling);
    }
  }

  /* recept: ingrediencie do bočnej karty, postup vedľa (prototyp má dva stĺpce) */
  function recept(d) {
    var text = $('.text', d); if (!text || $('.m3-ar-body')) return;
    var hi = $$('h2', text).filter(function (h) { return /ingredien|suroviny|budete potrebova/i.test(txt(h)); })[0];
    var hp = $$('h2', text).filter(function (h) { return /^postup|pr\u00edprava|ako na to/i.test(txt(h)); })[0];
    if (!hi || !hp) return;
    var body = el('div', 'm3-ar-body');
    var aside = el('aside', 'm3-ar-ingr');
    var kroky = el('div', 'm3-ar-steps');
    text.insertBefore(body, hi);
    body.appendChild(aside);
    body.appendChild(kroky);
    // ingrediencie: nadpis a všetko až po nadpis Postup
    var n = hi;
    while (n && n !== hp) { var d2 = n; n = n.nextElementSibling; aside.appendChild(d2); }
    var tlac = el('button', 'm3-btn m3-btn--g m3-ar-print', 'Vytla\u010di\u0165 recept');
    tlac.type = 'button';
    tlac.addEventListener('click', function () { window.print(); });
    aside.appendChild(tlac);
    // postup: nadpis a kroky až po ďalší H2
    n = hp;
    while (n) {
      var dalsi = n.nextElementSibling;
      kroky.appendChild(n);
      if (dalsi && dalsi.tagName === 'H2') break;
      n = dalsi;
    }
    // číslované kroky ako v prototype: číslo vľavo, text vpravo
    var ol = el('ol', 'm3-ar-ol');
    $$('h3', kroky).forEach(function (h3) {
      var t = txt(h3), m = t.match(/^(\d+)[.)]\s*(.*)$/);
      var li = el('li', null, '<span class="m3-ar-num">' + (m ? m[1] : '•') + '</span>');
      var box = el('div', 'm3-ar-krok', '');
      var nad = el('h3', null, m ? m[2] : t);
      box.appendChild(nad);
      var x = h3.nextElementSibling;
      while (x && x.tagName !== 'H3' && x.tagName !== 'H2') { var y = x; x = x.nextElementSibling; box.appendChild(y); }
      li.appendChild(box);
      ol.appendChild(li);
      h3.remove();
    });
    if (ol.children.length) kroky.appendChild(ol);
  }

  /* produkty k receptu: článok odkazuje na kategóriu, z nej vyskladáme karty
     ako v prototype ("Pomocníci k receptu") */
  function produkty(d) {
    var text = $('.text', d); if (!text || $('.m3-ar-prod')) return;
    var h2 = $$('h2', text).filter(function (h) { return /odpor\u00fa\u010dan\u00e9 produkty|produkty z receptu|pom\u00f4cky k/i.test(txt(h)); })[0];
    if (!h2) return;
    var blok = [], n = h2;
    while (n) { blok.push(n); n = n.nextElementSibling; }
    var odkazy = [];
    blok.forEach(function (x) {
      $$('a[href^="/"]', x).forEach(function (a) {
        var h = a.getAttribute('href') || '';
        if (!/\/blog\/|\/klient\/|\.(jpg|png|webp)$/i.test(h) && odkazy.indexOf(h) < 0) odkazy.push(h);
      });
    });
    if (!odkazy.length) return;
    var sec = el('section', 'm3-ad-section m3-ar-prod');
    sec.innerHTML = '<div class="m3-wrap"><div class="m3-ad-head"><h2 class="m3-ad-title">Pomocn\u00edci k receptu</h2>' +
      '<p class="m3-ad-lead">S t\u00fdmito vecami sa recept pripravuje naj\u013eah\u0161ie.</p></div>' +
      '<div class="m3-ad-grid" data-carousel></div></div>';
    sec.hidden = true;
    d.parentNode.insertBefore(sec, d.nextSibling);
    window.M3home(function (M) {
      // odkazov býva viac (starý banner, odkaz v texte) – berieme prvý, ktorý naozaj vráti produkty
      var skus = function (i) {
        if (i >= odkazy.length) return Promise.resolve([]);
        return M.listing(odkazy[i], '').then(function (l) { return (l && l.length >= 3) ? l : skus(i + 1); });
      };
      skus(0).then(function (l) {
        var out = (l || []).slice(0, 8);
        if (!out.length) { sec.remove(); return; }
        blok.forEach(function (x) { x.classList.add('m3-hid2'); });
        $('.m3-ad-grid', sec).innerHTML = out.map(function (p) { return M.adCard(p); }).join('');
        sec.hidden = false;
        if (M.carousels) M.carousels(sec);
      }).catch(function () { sec.remove(); });
    });
  }

  // predchádzajúci / ďalší článok: šípka podľa smeru, nie podľa poradia
  function sipky(d) {
    var np = $('.next-prev', d); if (!np) return;
    [].slice.call(np.querySelectorAll('a')).forEach(function (a) {
      var t = (a.textContent || '').trim().toLowerCase();
      a.classList.remove('m3-np-prev', 'm3-np-next');
      if (/predch/.test(t)) a.classList.add('m3-np-prev');
      else if (/\u010fal\u0161/.test(t) || /nasleduj/.test(t)) a.classList.add('m3-np-next');
    });
  }

  // "Ďalšie články a tipy" – 3 iné články z výpisu /blog/
  function more(d) {
    if ($('.m3-ar-more')) return;
    var here = location.pathname.replace(/\/+$/, '');
    fetch('/blog/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var items = $$('.news-item', doc).filter(function (it) {
        var a = $('a.title', it) || $('a[href]', it);
        if (!a) return false;
        var h = (a.getAttribute('href') || '').replace(/\/+$/, '');
        return h && h !== here;
      }).slice(0, 3);
      if (!items.length) return;
      var sec = el('section', 'm3-ar-more');
      var inn = el('div', 'm3-ar-more-in');
      var head = el('div', 'm3-ar-more-head',
        '<h2>Ďalšie články a tipy</h2><a class="m3-ar-more-all" href="/blog/">Celý blog ' + ARROW + '</a>');
      var grid = el('div', 'm3-ar-more-grid');
      items.forEach(function (it) {
        var c = it.cloneNode(true);
        c.removeAttribute('data-m3');
        c.classList.remove('m3-feat');
        // lazy-load placeholder -> skutočný obrázok
        $$('img', c).forEach(function (im) {
          var src = im.getAttribute('data-src') || im.getAttribute('data-original');
          if (src) { im.setAttribute('src', src); im.removeAttribute('data-src'); }
          var ss = im.getAttribute('data-srcset');
          if (ss) { im.setAttribute('srcset', ss); im.removeAttribute('data-srcset'); }
          im.removeAttribute('loading');
        });
        var a = $('a.title', c);
        var t = $('.text', c);
        if (t && !$('.m3-more', c)) t.appendChild(el('span', 'm3-more', 'Čítať článok ' + ARROW));
        if (a) c.addEventListener('click', function (e) {
          if (e.target.closest('a')) return;
          location.href = a.getAttribute('href');
        });
        grid.appendChild(c);
      });
      inn.appendChild(head); inn.appendChild(grid); sec.appendChild(inn);
      var host = d.closest('.content-inner') || d.parentNode;
      host.appendChild(sec);
    }).catch(function () {});
  }

  function start() {
    if (document.body.classList.contains('type-posts-listing')) listing();
    if (document.body.classList.contains('type-post')) detail();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* =====================================================================
   v3.20 – obsahové a informačné stránky podľa prototypu
   (doprava-a-platba.html, obchodne-podmienky.html, ochrana-udajov.html).
   Texty ostávajú zo Shoptetu, mení sa rozloženie, nadpisy a doplnky.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICO = {
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10 12 4l9 6v10H3z"/><path d="M9 20v-6h6v6"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9 12 4l9 5M4 9v9M20 9v9M9 9v9M15 9v9M3 20h18"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>'
  };
  function icon(name) {
    if (/dobierk/i.test(name)) return ICO.cash;
    if (/prevod|účet|ucet|banko|faktur/i.test(name)) return ICO.bank;
    if (/kart|online|google|apple|pay|brán/i.test(name)) return ICO.card;
    if (/osobn|odber|predajn|vyzdvi/i.test(name)) return ICO.home;
    if (/packeta|zásielkov|box|výdajn|odbern/i.test(name)) return ICO.box;
    return ICO.truck;
  }

  // logá prepravcov a platobných metód, ktoré má Shoptet na doméne e-shopu
  var LOGA = [
    [/dpd/i, '/user/system/885a9cf0_dpd_logo.png', 'DPD'],
    [/packeta|z\u00e1sielkov/i, '/user/system/packeta.svg', 'Packeta'],
    [/apple\s*pay/i, '/cms/img/common/payment_logos/shoptetpay-applepay-logo.svg', 'Apple Pay'],
    [/google\s*pay/i, '/cms/img/common/payment_logos/shoptetpay-googlepay-logo.svg', 'Google Pay'],
    [/online\s*platba|platba\s*kartou|kartou/i, '/cms/img/common/payment_logos/shoptetpay-cards-logo.svg', 'Platobné karty']
  ];
  function logo(name) {
    for (var i = 0; i < LOGA.length; i++) {
      if (LOGA[i][0].test(name)) return '<img src="' + LOGA[i][1] + '" alt="' + LOGA[i][2] + '" loading="lazy">';
    }
    return '';
  }

  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'cast';
  }

  // krátky odstavec, ktorý uvádza ďalší text, je v skutočnosti nadpis
  function promote(body) {
    $$('p', body).forEach(function (p) {
      if (p.getAttribute('data-m3h')) return;
      var t = txt(p);
      if (!t || t.length > 90) return;
      if (p.querySelector('a, img, br')) return;
      var b = $('strong, b', p);
      var bold = b && txt(b) === t;
      if (!bold) {
        // bez tučného: krátky riadok bez koncovej interpunkcie, po ktorom nasleduje text
        if (t.length > 60 || /[.,:;!?]$/.test(t)) return;
        if (!/^[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/.test(t)) return;
        var n = p.nextElementSibling;
        if (!n || !/^(P|UL|OL)$/.test(n.tagName)) return;
        var w = parseInt(getComputedStyle(p).fontWeight, 10) || 400;
        var prev = p.previousElementSibling;
        if (w < 600 && prev && /^(P|UL|OL)$/.test(prev.tagName) === false) return;
      }
      var h = el('h2', 'm3-pg-h2', esc(t));
      h.setAttribute('data-m3h', '1');
      p.parentNode.replaceChild(h, p);
    });
  }

  function promoteHeads() {}

  // nadpisy pre obsah dokumentu (h2 alebo tučné začiatky bodov hlavného zoznamu)
  function headings(body) {
    var hs = $$('h2', body).filter(function (h) { return txt(h).length > 1; });
    if (hs.length < 4) {
      $$('ol', body).forEach(function (o) {
        if (o.parentElement && o.parentElement.closest('ol')) return;
        [].slice.call(o.children).forEach(function (li) {
          if (li.tagName !== 'LI') return;
          var b = li.firstElementChild;
          if (!b || !/^(STRONG|B)$/.test(b.tagName)) return;
          var t = txt(b);
          if (t.length > 2 && t.length < 90) hs.push(b);
        });
      });
    }
    return hs.sort(function (a, b) {
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
  }

  function lead(head) {
    if ($('.m3-pg-lead', head)) return;
    // vlastný úvodný text v obsahu má prednosť pred meta popisom (ten je pre vyhľadávače)
    var vl = $('.m3-pg-lead-src');
    var d = vl ? txt(vl) : '';
    if (vl) vl.remove();
    if (!d) {
      var m = $('meta[name="description"]');
      d = m ? m.content.trim() : '';
    }
    if (!d || d.length > 240) return;
    head.appendChild(el('p', 'm3-pg-lead', esc(d)));
  }

  function metaRow(head) {
    if ($('.m3-pg-meta', head)) return;
    var row = el('div', 'm3-pg-meta');
    var pr = el('button', 'm3-ck-link', 'Vytlačiť');
    pr.type = 'button';
    pr.addEventListener('click', function () { window.print(); });
    row.appendChild(pr);
    head.appendChild(row);
  }

  // odkazy na ostatné informačné stránky berieme z pätičky
  function infoLinks() {
    var here = location.pathname;
    var cols = $$('.m3-fgrid > div, .m-footer__col, .footer .footer-item, footer .footer-item');
    var best = null;
    cols.forEach(function (c) {
      var as = $$('a[href^="/"]', c);
      if (as.some(function (a) { return a.getAttribute('href') === here; })) best = best || c;
    });
    if (!best) return [];
    return $$('a[href^="/"]', best).map(function (a) {
      return { href: a.getAttribute('href'), name: txt(a) };
    }).filter(function (x) { return x.name; }).slice(0, 8);
  }

  // ikony v obsahu podľa data-ico (obsah v administrácii nemusí obsahovať SVG)
  function icons(root) {
    var ICO = {
      box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
      mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
      phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
    };
    $$('[data-ico]', root).forEach(function (n) { if (!$('svg', n)) n.innerHTML = ICO[n.getAttribute('data-ico')] || ''; });
  }

  function sideBox() {
    var side = el('aside', 'm3-sh-side');
    var mail = $('a[href^="mailto:"]'), tel = $('a[href^="tel:"]');
    if (mail || tel) {
      var help = el('div', 'm3-sh-box m3-inf-help', '<h2>Potrebujete poradiť?</h2>');
      if (mail) help.insertAdjacentHTML('beforeend', '<a class="m3-inf-contact" href="' + esc(mail.getAttribute('href')) + '">' + esc(txt(mail)) + '</a>');
      if (tel) help.insertAdjacentHTML('beforeend', '<a class="m3-inf-contact" href="' + esc(tel.getAttribute('href')) + '">' + esc(txt(tel)) + '</a>');
      side.appendChild(help);
    }
    var links = infoLinks();
    if (links.length > 1) {
      var nav = el('nav', 'm3-sh-box m3-inf-nav', '<h2>Informácie</h2>');
      nav.setAttribute('aria-label', 'Informácie pre zákazníkov');
      links.forEach(function (l) {
        nav.insertAdjacentHTML('beforeend', '<a href="' + esc(l.href) + '"' + (l.href === location.pathname ? ' aria-current="page"' : '') + '>' + esc(l.name) + '</a>');
      });
      side.appendChild(nav);
    }
    return side.children.length ? side : null;
  }

  // doprava a platba: z odstavcov „Názov – cena“ spravíme karty
  function cards(body) {
    $$('h2', body).forEach(function (h) {
      var list = el('div', 'm3-inf-cards'), n = h.nextElementSibling, made = 0;
      while (n && n.tagName !== 'H2') {
        var next = n.nextElementSibling;
        if (n.tagName === 'P') {
          var b = $('strong, b', n), t = txt(b);
          if (b && t && txt(n) === t && t.length < 90) {
            var m = t.match(/^(.*?)[\u2013\u2014-]\s*([\d.,]+\s*\u20ac|zadarmo|zdarma)\s*$/i);
            var name = m ? m[1].replace(/[\s\u2013\u2014-]+$/, '').trim() : t;
            var price = m ? m[2].trim() : '';
            var dp = next && next.tagName === 'P' && !$('strong, b', next) && txt(next) ? next : null;
            var desc = dp ? txt(dp) : '';
            list.appendChild(el('div', 'm3-inf-card',
              '<span class="m3-inf-ico' + (logo(name) ? ' m3-inf-ico--logo' : '') + '">' + (logo(name) || icon(name)) + '</span>' +
              '<span><b>' + esc(name) + '</b>' + (desc ? '<p>' + esc(desc) + '</p>' : '') + '</span>' +
              (price ? '<b class="m3-inf-price">' + esc(price.replace(/^zdarma$/i, 'zadarmo')) + '</b>' : '')));
            if (dp) { next = dp.nextElementSibling; dp.remove(); }
            n.remove();
            made++;
          }
        }
        n = next;
      }
      if (made) h.insertAdjacentElement('afterend', list);
    });
    $$('p', body).forEach(function (p) { if (!txt(p) && !$('img', p)) p.remove(); });
  }

  /* pod kartami platieb rad log, ktoré e-shop naozaj prijíma */
  function prijimame(body) {
    if ($('.m3-inf-accept', body)) return;
    var h = $$('h2', body).filter(function (x) { return /platb/i.test(txt(x)); })[0];
    if (!h) return;
    var list = h.nextElementSibling;
    if (!list || !list.classList.contains('m3-inf-cards')) return;
    var row = el('div', 'm3-inf-accept', '<span>Prijímame</span>' +
      ['shoptetpay-cards-logo.svg', 'shoptetpay-googlepay-logo.svg', 'shoptetpay-applepay-logo.svg']
        .map(function (f) { return '<i><img src="/cms/img/common/payment_logos/' + f + '" alt="" loading="lazy"></i>'; }).join(''));
    list.insertAdjacentElement('afterend', row);
  }

  /* Časté otázky: dvojice odstavcov otázka/odpoveď na rozbaľovací zoznam */
  function faq(body) {
    var h = $$('h2', body).filter(function (x) { return /\u010dast\u00e9 ot\u00e1zky|faq/i.test(txt(x)); })[0];
    if (!h || h.getAttribute('data-m3faq')) return;
    h.setAttribute('data-m3faq', '1');
    var box = el('div', 'm3-faq'), n = h.nextElementSibling, made = 0;
    while (n && n.tagName !== 'H2') {
      var next = n.nextElementSibling;
      if (n.tagName === 'P') {
        var b = $('strong, b', n), q = txt(b);
        if (b && q && txt(n) === q) {
          var ap = next && next.tagName === 'P' && !$('strong, b', next) && txt(next) ? next : null;
          if (ap) {
            var d = el('details', 'm3-faq-item', '<summary>' + esc(q) + '</summary><div>' + esc(txt(ap)) + '</div>');
            box.appendChild(d);
            next = ap.nextElementSibling; ap.remove(); n.remove(); made++;
          }
        }
      }
      n = next;
    }
    if (made) h.insertAdjacentElement('afterend', box);
  }

  function freeBar(body) {
    if ($('.m3-inf-free')) return;
    var bar = $$('.top-info-bar, .top-info-bar *, .m3-top li, .top-navigation-bar li')
      .map(txt).filter(function (t) { return t && t.length < 60 && /doprava\s+(zdarma|zadarmo)/i.test(t); })
      .sort(function (a, b) { return a.length - b.length; })[0];
    if (!bar) return;
    body.parentNode.insertBefore(el('div', 'm3-inf-free',
      '<span class="m3-inf-free-ico">' + ICO.truck + '</span><div><b>' + esc(bar) + '</b><span>Prepočíta sa automaticky v košíku.</span></div>'), body);
  }

  function start() {
    var art = $('article.pageArticleDetail'); if (!art || art.getAttribute('data-m3')) return;
    art.setAttribute('data-m3', '1');
    document.body.classList.add('m3-pg');
    var head = $('header', art); if (head) head.classList.add('m3-pg-head');
    var body = $('[itemprop="about"]', art) || art;
    body.classList.add('m3-pg-body');
    var isShip = /doprava|platb/i.test(location.pathname);
    // pripravený text (kapitoly a číslované body) nadpisy hádať netreba
    var ready = !!body.querySelector('h2[data-num], .m3-lg-pt, .m3-ret, .m3-ab, .m3-ct, .m3-rt, .m3-rd');
    if (!isShip && !ready) promote(body);
    if (head) lead(head);
    // stránky s vlastným rozložením (v3-onas.js, v3-kontakt.js) sa ďalej neupravujú
    if (body.querySelector('.m3-ab, .m3-ct, .m3-rt, .m3-rd')) return;

    // informačná stránka s vlastnou štruktúrou (vrátenie tovaru, reklamácie): obsah vľavo, pomoc vpravo
    if (body.querySelector('.m3-ret')) {
      document.body.classList.add('m3-inf');
      icons(body);
      var sideR = sideBox();
      if (sideR) {
        var gridR = el('div', 'm3-inf-grid');
        body.parentNode.insertBefore(gridR, body);
        gridR.appendChild(body);
        gridR.appendChild(sideR);
      }
      return;
    }

    var hs = headings(body);
    var isDoc = !isShip && (hs.length >= 4 || body.textContent.length > 6000);

    if (isShip) {
      document.body.classList.add('m3-inf');
      promoteHeads(body);
      freeBar(body);
      faq(body);        // skôr než cards(), inak by otázky skončili ako karty
      cards(body);
      prijimame(body);
      promote(body);
      var side = sideBox();
      if (side) {
        var grid = el('div', 'm3-inf-grid');
        body.parentNode.insertBefore(grid, body);
        grid.appendChild(body);
        grid.appendChild(side);
      }
      return;
    }

    if (!isDoc) return;
    document.body.classList.add('m3-doc');
    // právny dokument v podobe vnoreného zoznamu (VOP): číslovanie 1, 1.1 … robí CSS
    var prvy = $$('ol', body).filter(function (o) {
      return $$(':scope > li', o).filter(function (li) {
        return li.firstElementChild && /^(STRONG|B)$/.test(li.firstElementChild.tagName) && $(':scope > ol', li);
      }).length >= 3;
    })[0];
    if (prvy) { prvy.classList.add('m3-lg-ol'); document.body.classList.add('m3-lg-doc'); }
    if (head) metaRow(head);
    var grid2 = el('div', 'm3-lg-grid');
    body.parentNode.insertBefore(grid2, body);
    var toc = el('nav', 'm3-toc', '<b>Obsah</b>');
    toc.setAttribute('aria-label', 'Obsah dokumentu');
    grid2.appendChild(toc);
    grid2.appendChild(body);
    // úvodné odstavce pred prvou kapitolou majú v obsahu vlastnú položku
    if (ready && hs.length && hs[0].previousElementSibling) {
      var top = el('span', 'm3-doc-top');
      top.id = 'uvod';
      body.insertBefore(top, body.firstChild);
      var a0 = document.createElement('a');
      a0.href = '#uvod';
      a0.innerHTML = 'Úvod';
      toc.appendChild(a0);
    }
    var used = {};
    hs.forEach(function (h, i) {
      var id = h.id;
      if (!id) { id = slug(txt(h)); if (used[id]) id += '-' + i; used[id] = 1; h.id = id; }
      h.classList.add('m3-doc-h');
      var a = document.createElement('a');
      a.href = '#' + id;
      var label = txt(h), n = h.getAttribute('data-num');
      if (ready) {
        var c = h.cloneNode(true), num = c.querySelector('.m3-ar-num');
        if (num) num.remove();
        label = txt(c);
      } else {
        n = String(i + 1);
      }
      // v obsahu veľké začiatočné písmeno; pri VOP sa zhoduje s nadpisom v texte,
      // ktorý CSS zobrazuje malými písmenami s veľkým prvým
      if (document.body.classList.contains('m3-lg-doc')) label = label.toLowerCase();
      label = label.charAt(0).toUpperCase() + label.slice(1);
      a.innerHTML = (n ? '<span>' + esc(n) + '.</span>' : '') + esc(label);
      toc.appendChild(a);
    });
    // dokument členený nadpismi (ochrana osobných údajov): rovnaké číslovanie ako VOP
    if (!document.body.classList.contains('m3-lg-doc') && hs.length >= 4) {
      document.body.classList.add('m3-lg-head');
      hs.forEach(function (h, i) {
        h.setAttribute('data-lgn', String(i + 1));
        var n = h.nextElementSibling, k = 0;
        while (n && !n.classList.contains('m3-doc-h')) {
          if (n.tagName === 'P' && txt(n)) { k++; n.classList.add('m3-lg-p'); n.setAttribute('data-lgn', (i + 1) + '.' + k); }
          n = n.nextElementSibling;
        }
      });
    }

    try {
      var links = $$('a', toc);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-90px 0px -70% 0px' });
      hs.forEach(function (h) { io.observe(h); });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* =====================================================================
   v3.16 – výsledky vyhľadávania podľa prototypu (hladat.html).
   Výsledky dodáva Shoptet, mení sa hlavička, návrhy a prázdny stav.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var vysl = function (n) { return n === 1 ? 'výsledok' : (n >= 2 && n <= 4 ? 'výsledky' : 'výsledkov'); };

  function start() {
    if (!document.body.classList.contains('type-search')) return;
    var main = $('#content'); if (!main || $('.m3-sr-head')) return;
    document.body.classList.add('m3-sr');
    var q = '';
    try { q = new URLSearchParams(location.search).get('string') || ''; } catch (e) {}
    var n = $$('#products .product').length;
    var total = txt($('.loadMore__button')) ? null : n;

    // vyhľadávacie pole hore
    var form = el('form', 'm3-sr-form');
    form.setAttribute('role', 'search');
    form.action = location.pathname;
    form.innerHTML =
      '<label class="m3-sr-field">' + LUPA + '<input type="search" name="string" value="' + esc(q) + '" placeholder="Hľadať produkty, značky a kategórie" enterkeyhint="search"></label>' +
      '<button class="m3-sr-go" type="submit">Hľadať</button>';

    var head = el('header', 'm3-sr-head',
      '<h1>Vyhľadávanie</h1>' +
      (q ? '<p class="m3-sr-sub">' + (n ? n + (total === null ? '+ ' : ' ') + vysl(n) + ' pre „' + esc(q) + '“' : 'Pre „' + esc(q) + '“ sme nič nenašli.') + '</p>' : ''));

    var h2 = $('#content > h2'); if (h2) h2.classList.add('m3-hid4');
    main.insertBefore(head, main.firstChild);
    main.insertBefore(form, main.firstChild);

    // „Načítať 24 ďalších“ → rovnaké znenie ako v kategórii; Shoptet text po každom načítaní prepíše
    var premenuj = function () {
      var b = $('.loadMore__button');
      if (b && txt(b) !== 'Zobrazi\u0165 \u010fal\u0161ie produkty') b.textContent = 'Zobrazi\u0165 \u010fal\u0161ie produkty';
    };
    premenuj();
    var lc = $('.listingControls') || main;
    new MutationObserver(function () { premenuj(); }).observe(lc, { childList: true, subtree: true, characterData: true });

    // návrhy (kategórie, značky, články)
    var g = $('.search-results-groups');
    if (g && $('.search-results-group', g)) g.classList.add('m3-sr-also');
    // „Zobraziť všetko (15)“ bolo nalepené pod pilulkami – dáme ho ako poslednú pilulku do riadku
    $$('.search-results-group').forEach(function (sk) {
      var a = $(':scope > .display-results-group', sk), ul = $('ul', sk);
      if (!a || !ul) return;
      // pôvodný odkaz necháme na mieste (Shoptet ho hľadá vedľa zoznamu), len skrytý;
      // naša pilulka naň preklikne
      a.classList.add('m3-sr-all-orig');
      var li = el('li', 'm3-sr-all'), b = el('button', 'display-results-group', txt(a));
      b.type = 'button';
      b.addEventListener('click', function () {
        a.click();
        setTimeout(function () { if (!$('li.no-display', ul)) li.remove(); }, 150);
      });
      li.appendChild(b); ul.appendChild(li);
    });

    // prázdny výsledok
    if (!n) {
      var box = el('div', 'm3-sr-none',
        '<span class="m3-sr-ico">' + LUPA + '</span>' +
        '<div><h2>Nič sme nenašli</h2>' +
        '<ul><li>Skontrolujte, či je slovo napísané správne.</li>' +
        '<li>Skúste všeobecnejšie slovo, napríklad „fľaša“ namiesto „termofľaša 580 ml“.</li>' +
        '<li>Hľadajte podľa značky alebo kategórie.</li></ul></div>');
      var pf = $('#products-found') || main;
      pf.appendChild(box);
      var msg = $('.search-products-heading'); if (msg) msg.classList.add('m3-hid4');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* =====================================================================
   v3.17 – stránka 404 podľa prototypu (404.html).
   Pôvodný obsah stránky ostáva v kóde, len sa skryje.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var GO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function is404() {
    if (document.body.classList.contains('id-404')) return true;
    try { var n = performance.getEntriesByType('navigation')[0]; return !!n && n.responseStatus === 404; } catch (e) { return false; }
  }

  // Pevné cesty s vlastnými fotkami (17. 12.): predtým sa brala malá fotka prvého
  // produktu kategórie, ktorá bola po roztiahnutí rozmazaná a dve kategórie mali
  // rovnaký prvý produkt.
  var F = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@5705923c7f7dc27783333f510f7027c46a535d62/assets/';
  function dests() {
    return [
      { name: 'Domovská stránka', sub: 'Novinky, akcie a inšpirácia', href: '/', img: F + 'p-hero-foto-dopper.webp', pos: '50% 30%' },
      { name: 'Kompletná ponuka', sub: 'Všetky produkty na jednom mieste', href: '/e-shop/', img: F + 'p-hero-foto-vypredaj-tupperware.jpg' },
      { name: 'Pečenie', sub: 'Misy, formy a pomocníci', href: '/pomocnici-na-pecenie/', img: F + 'p-hero-foto-pecenie.webp', pos: '50% 25%' },
      { name: 'Na cesty', sub: 'Fľaše, hrnčeky a obedáre', href: '/na-cesty/', img: F + 'p-hero-foto-vylet.webp', pos: '50% 60%' }
    ];
  }

  function start() {
    if (!is404() || $('.m3-nf')) return;
    document.body.classList.add('m3-nf-page');
    var main = $('#content'); if (!main) return;
    var old = $('.pageArticleDetail', main); if (old) old.classList.add('m3-hid5');

    var sec = el('section', 'm3-nf');
    var inner = el('div', 'm3-nf-in',
      '<p class="m3-nf-code" aria-hidden="true">404</p>' +
      '<h1>Táto stránka sa niekam zatúlala</h1>' +
      '<p class="m3-nf-lead">Možno sa zmenila adresa alebo produkt už nepredávame. Skúste ho vyhľadať, alebo pokračujte jednou z ciest nižšie.</p>');

    var form = el('form', 'm3-sr-form m3-nf-search');
    form.setAttribute('role', 'search');
    form.action = '/vyhladavanie/';
    form.innerHTML =
      '<label class="m3-sr-field">' + LUPA + '<input type="search" name="string" placeholder="Hľadať produkty, značky a kategórie" enterkeyhint="search"></label>' +
      '<button class="m3-sr-go" type="submit">Hľadať</button>';
    inner.appendChild(form);

    var nav = el('nav', 'm3-nf-dest');
    nav.setAttribute('aria-label', 'Kam ďalej');
    dests().forEach(function (d) {
      var a = el('a', 'm3-nf-card',
        '<span class="m3-nf-media"><img src="' + d.img + '" alt="" loading="lazy" width="400" height="300"' + (d.pos ? ' style="object-position:' + d.pos + '"' : '') + '></span>' +
        '<span class="m3-nf-foot"><span><b>' + esc(d.name) + '</b>' + (d.sub ? '<small>' + esc(d.sub) + '</small>' : '') + '</span><span class="m3-nf-go">' + GO + '</span></span>');
      a.href = d.href;
      nav.appendChild(a);
    });
    inner.appendChild(nav);

    var mail = $('a[href^="mailto:"]'), tel = $('a[href^="tel:"]');
    if (mail || tel) {
      inner.appendChild(el('p', 'm3-nf-help', 'Potrebujete pomoc? ' +
        (mail ? 'Napíšte nám na <a href="' + mail.getAttribute('href') + '">' + mail.textContent.trim() + '</a>' : '') +
        (mail && tel ? ' alebo volajte ' : (tel ? 'Volajte ' : '')) +
        (tel ? '<a href="' + tel.getAttribute('href') + '">' + tel.textContent.trim() + '</a>' : '') + '.'));
    }
    sec.appendChild(inner);
    main.insertBefore(sec, main.firstChild);
    odporucame(sec);
  }

  /* "Možno hľadáte práve toto" – akciová ponuka, ako v prototype */
  function odporucame(sec) {
    if ($('.m3-nf-ad')) return;
    var ad = el('section', 'm3-ad-section m3-nf-ad');
    ad.innerHTML = '<div class="m3-wrap"><h2 class="m3-ad-title">Mo\u017eno h\u013ead\u00e1te pr\u00e1ve toto</h2><div class="m3-ad-grid" data-carousel></div></div>';
    ad.hidden = true;
    sec.parentNode.insertBefore(ad, sec.nextSibling);
    window.M3home(function (M) {
      M.listing('/akciova-ponuka/', 'Akcia').then(function (l) {
        var out = (l || []).slice(0, 10);
        if (!out.length) { ad.remove(); return; }
        $('.m3-ad-grid', ad).innerHTML = out.map(function (p) { return M.adCard(p); }).join('');
        ad.hidden = false;
        if (M.carousels) M.carousels(ad);
      }).catch(function () { ad.remove(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* =====================================================================
   v3.18 – značky podľa prototypu (znacky.html, znacka.html).
   Zoznam značiek dáva Shoptet, logá sú z menu značiek; krátke popisy sú
   zatiaľ z prototypu (POPISY) – doplnia sa pri plnení obsahu.
   ===================================================================== */
(function () {
  'use strict';
  /* Shoptet má obrázky kategórií v dvoch veľkostiach: thumb je vždy 140x100,
     orig je to, čo sa nahralo. Karty ich zväčšujú, preto berieme orig. */
  function ostry(u) { return (u || '').replace('/user/categories/thumb/', '/user/categories/orig/'); }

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
    'day to day': 'Belgické dózy do chladničky a mrazničky',
    'dopper': 'Fľaše na vodu bez jednorazového plastu',
    '82 book': 'Ilustrované knihy pre deti aj dospelých',
    'barebones': 'Outdoor a varenie na ohni',
    'gefu': 'Nemeck\u00e9 kuchynsk\u00e9 pom\u00f4cky z nerezu',
    'omada': 'Talianske d\u00f3zy a riad z biokompozitu'
  };
  var FARBY = {
    'koziol': '#ffe3ea', 'tupperware': '#dbe9ff', 'amuse': '#e7e0ff', 'day to day': '#e3f1e4',
    'dopper': '#dff0f6', '82 book': '#fdeccd', 'barebones': '#eae4dc',
    'gefu': '#eef1f4', 'omada': '#f4ece4'
  };

  // farba pásu z popisu značky v administrácii: riadok „Farba: #ffe3ea“
  function farbaZObsahu(host) {
    var h = host || document;
    var uzly = [].slice.call(h.querySelectorAll('p, li, span, div'));
    for (var i = 0; i < uzly.length; i++) {
      var e = uzly[i];
      if (e.children.length) continue;
      var m = (e.textContent || '').match(/farba\s*[:\-]?\s*(#[0-9a-fA-F]{3,8})/i);
      if (m) { e.style.display = 'none'; return m[1]; }
    }
    return '';
  }

  // logá značiek sú v menu Shoptetu
  /* Logá značiek, ktoré Shoptet v menu nemá (nemajú nahratý obrázok). Držíme
     ich pri sebe v assets, rovnako ako logá Koziol, Tupperware či Amuse. */
  var NASE_LOGA = {
    '/znacka/gefu/': 'brands-gefu.png',
    '/gefu/': 'brands-gefu.png',
    '/znacka/omada/': 'brands-omada.png',
    '/omada/': 'brands-omada.png'
  };
  var LOGA_URL = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@ea9c6441f95b3d412539f6c09c9945121c39c4ac/assets/';

  /* Fotka do úvodného pásu pre značky, ktoré ju nemajú v popise v administrácii.
     Len záloha – akonáhle sa do popisu značky vloží obrázok, použije sa ten. */
  var FOTO_URL = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@83ab5c2d2c97ab1b6fbcaff55fc7b464505bcc38/assets/';
  var NASE_FOTO = {
    '/znacka/amuse/': FOTO_URL + 'brand-amuse.jpg',
    '/znacka/dopper/': FOTO_URL + 'brand-dopper.jpg',
    '/znacka/day-to-day/': FOTO_URL + 'brand-day-to-day.jpg',
    '/znacka/gefu/': FOTO_URL + 'brand-gefu.jpg',
    '/znacka/omada/': FOTO_URL + 'brand-omada.jpg',
    '/znacka/82-book/': FOTO_URL + 'p-brands-82-book-shop.jpg'
  };

  function logos() {
    var map = {};
    $$('#navigation .nav-manufacturers a').forEach(function (a) {
      var img = $('img', a), href = a.getAttribute('href') || '';
      if (!img || !href) return;
      map[href.replace(/^https?:\/\/[^/]+/, '')] = ostry((img.getAttribute('data-src') || img.getAttribute('src') || '').trim());
    });
    Object.keys(NASE_LOGA).forEach(function (k) { if (!map[k]) map[k] = LOGA_URL + NASE_LOGA[k]; });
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

  // farba pásu: najprv z obsahu v administrácii, inak z predvolenej mapy
  function farbaPas(key) {
    var band = $('.m3-cat-band'); if (!band) return;
    var farba = farbaZObsahu($('.jj-brand-page') || $('#content') || document) || FARBY[key];
    if (farba) band.style.setProperty('--m3-band-bg', farba);
  }

  // detail značky: logo nad názov v páse
  function detail() {
    var hero = $('.m3-cat-band .m3-cat-hero'); if (!hero || $('.m3-bd-logo', hero)) return;
    document.body.classList.add('m3-bd');
    var h1 = $('h1', hero), name = txt(h1);
    var key = name.toLowerCase();
    // logá berieme z menu značiek, ktoré sa môže doplniť až po nás – skúsime viackrát
    var vlozLogo = function () {
      if ($('.m3-bd-logo', hero)) return true;
      var src = logos()[location.pathname];
      if (!src) return false;
      hero.insertBefore(el('span', 'm3-bd-logo', '<img src="' + esc(src) + '" alt="' + esc(name) + '" decoding="async">'), h1);
      return true;
    };
    if (!vlozLogo()) {
      [400, 1200, 2600].forEach(function (ms) { setTimeout(vlozLogo, ms); });
    }
    if (!$('.category-perex', hero) && POPISY[key]) hero.appendChild(el('p', 'm3-bd-text', POPISY[key]));
    farbaPas(key);
    setTimeout(function () { farbaPas(key); }, 900);
    setTimeout(function () { farbaPas(key); }, 2600);
    pribeh();
    vyber(name);
    others();
    zBlogu();
  }

  // na detaile značky nechceme filtre – len 8 najpredávanejších a odkaz na celý výpis
  function vyber(name) {
    document.body.classList.add('m3-bd-vyber');
    if ($('.m3-bd-all')) return;
    var zoznam = $('#products'); if (!zoznam) return;
    var ciel = null;
    $$('#navigation a').forEach(function (a) {
      var h = a.getAttribute('href') || '';
      if (ciel || /\/znacka\//.test(h) || !/^\//.test(h)) return;
      if (txt(a).toLowerCase() === String(name || '').toLowerCase()) ciel = h;
    });
    if (!ciel) return;
    var wrap = el('div', 'm3-bd-all');
    var a2 = el('a', 'm3-bd-all-btn', 'Zobrazi\u0165 v\u0161etky produkty zna\u010dky');
    a2.href = ciel;
    wrap.appendChild(a2);
    zoznam.parentNode.insertBefore(wrap, zoznam.nextSibling);
  }

  // obsah stránky značky z administrácie (.jj-brand-page) do dizajnu prototypu
  function pribeh() {
    var box = $('.jj-brand-page'); if (!box || $('.m3-bd-story')) return;
    var band = $('.m3-cat-band .m3-cat-hero');
    var name = txt($('h1', band) || $('h1')) || '';
    var hero = $('.hero', box);

    // 1) úvod do pása s nadpisom
    if (band && hero) {
      var h1 = $('h1', band);
      var ey = $('.eyebrow', hero);
      if (ey && h1 && !$('.m3-bd-eyebrow', band)) band.insertBefore(el('span', 'm3-bd-eyebrow', esc(txt(ey))), h1);
      var hd = $('h2', hero);
      if (hd && h1 && !$('.m3-bd-head', band)) h1.insertAdjacentElement('afterend', el('p', 'm3-bd-head', esc(txt(hd))));
      var lead = $('p.lead', hero);
      var intro = $('.pills strong', hero);
      if (lead) {
        var html = lead.innerHTML + (intro ? ' <b>' + intro.innerHTML + '</b>' : '');
        var star = $('.m3-bd-text', band);
        if (star) star.innerHTML = html; else band.appendChild(el('p', 'm3-bd-text', html));
      }
      var pil = $$('.pills .pill', hero);
      if (pil.length && !$('.m3-bd-tags', band)) {
        var ul = el('ul', 'm3-bd-tags');
        pil.forEach(function (x) { ul.appendChild(el('li', '', esc(txt(x)))); });
        band.appendChild(ul);
      }
      var pocet = txt($('.listItemsTotal')) || '';
      var m = pocet.match(/\d+/);
      if (m && !$('.m3-bd-facts', band)) band.appendChild(el('ul', 'm3-bd-facts', '<li><b>' + m[0] + '</b> produktov</li>'));
    }

    // 2) príbeh značky pod výpisom produktov
    var sec = el('section', 'm3-bd-story');
    var inn = el('div', 'm3-bd-story-in');
    inn.appendChild(el('h2', 'm3-bd-st-title', 'Pr\u00edbeh zna\u010dky ' + esc(name)));

    // prvý veľký obrázok patrí do úvodného pásu vpravo
    var bannerHotovy = false;
    if (band && !$('.m3-bd-photo', band)) {
      var prvyObr = $('.hero img', box) || $(':scope > .hover-media img', box) || $('img', box);
      var fotoSrc = NASE_FOTO[location.pathname] || (prvyObr ? (prvyObr.getAttribute('src') || '') : '');
      var fotoAlt = (prvyObr && prvyObr.getAttribute('alt')) || name;
      if (fotoSrc) {
        var copy = $('.m3-bd-copy', band);
        if (!copy) {
          copy = el('div', 'm3-bd-copy');
          while (band.firstChild) copy.appendChild(band.firstChild);
          band.appendChild(copy);
        }
        band.appendChild(el('div', 'm3-bd-photo', '<img src="' + esc(fotoSrc) +
          '" alt="' + esc(fotoAlt) + '" loading="lazy" decoding="async">'));
        bannerHotovy = !!prvyObr;
      }
    }

    var prvy = true;
    $$(':scope > *', box).forEach(function (uzol) {
      if (uzol === hero) return;
      if (uzol.classList.contains('hover-media') || uzol.tagName === 'FIGURE' || uzol.tagName === 'IMG') {
        if (bannerHotovy && prvy) { prvy = false; return; }
        var f = obrazok(uzol, name, prvy && !$('.m3-bd-st-sec', inn));
        if (f) inn.appendChild(f);
        return;
      }
      if (uzol.classList.contains('section')) { sekcia(uzol, inn, name); prvy = false; return; }
      if (uzol.classList.contains('quote')) {
        var hl = $('.quote-main', uzol), sub = $('.quote-sub', uzol);
        if (hl) inn.appendChild(el('blockquote', 'm3-bd-st-quote',
          '<p class="m3-display">' + hl.innerHTML + '</p>' + (sub ? '<p class="m3-bd-st-quote-sub">' + sub.innerHTML + '</p>' : '')));
      }
    });

    if (!$('.m3-bd-st-sec', inn) && !$('.m3-bd-st-quote', inn)) return;
    sec.appendChild(inn);
    var pred = $('.m3-ar-more') || $('.m3-bd-others');
    if (pred) pred.parentNode.insertBefore(sec, pred); else host().appendChild(sec);

    var hold = box.closest('.manufacturerDetail') || box;
    hold.classList.add('m3-bd-orig');
  }

  function obrazok(uzol, name, prvy) {
    var im = uzol.tagName === 'IMG' ? uzol : $('img', uzol); if (!im) return null;
    var pop = $('strong', uzol);
    var f = el('figure', 'm3-bd-st-img' + (prvy ? ' m3-bd-st-img--first' : ''),
      '<img src="' + esc(im.getAttribute('src') || im.getAttribute('data-src') || '') + '" alt="' + esc(im.getAttribute('alt') || name) + '" loading="lazy">' +
      (pop ? '<figcaption>' + esc(txt(pop)) + '</figcaption>' : ''));
    var i2 = $('img', f);
    var vyska = function () { f.classList.toggle('is-tall', i2.naturalHeight > i2.naturalWidth); };
    if (i2.complete) vyska(); else i2.addEventListener('load', vyska);
    return f;
  }

  function sekcia(src, inn, name) {
    var i = $$('.m3-bd-st-sec', inn).length + 1;
    var h = $('.section-title', src) || $('h3', src);
    var txtP = $('p.text', src) || $('p', src);
    var ben = $$('.benefit-list li', src);
    var pil = $$('.pills .pill', src);
    var fakty = $$('.fact', src);
    var telo = (txtP ? '<p class="m3-bd-st-text">' + txtP.innerHTML + '</p>' : '') +
      (ben.length ? '<ul class="m3-bd-st-benefits">' + ben.map(function (l) { return '<li>' + l.innerHTML + '</li>'; }).join('') + '</ul>' : '') +
      (pil.length ? '<ul class="m3-bd-st-pills">' + pil.map(function (x) { return '<li>' + esc(txt(x)) + '</li>'; }).join('') + '</ul>' : '');
    var fh = fakty.length ? '<div class="m3-bd-st-facts">' + fakty.map(function (f) {
      var fh2 = $('h3, h4, strong, b', f), fp = $('p', f);
      return '<div class="m3-bd-st-fact">' + (fh2 ? '<h3>' + esc(txt(fh2)) + '</h3>' : '') + (fp ? '<p>' + fp.innerHTML + '</p>' : '') + '</div>';
    }).join('') + '</div>' : '';
    var s = el('section', 'm3-bd-st-sec' + (ben.length ? ' m3-bd-st-sec--list' : ''),
      '<div class="m3-bd-st-head"><span class="m3-ar-num">' + (i < 10 ? '0' : '') + i + '</span><h2>' + esc(txt(h)) + '</h2></div>' +
      '<div class="m3-bd-st-body">' + telo + '</div>' + fh);
    inn.appendChild(s);
    var media = $('.center-media, .hover-media, img', src);
    if (media) { var f2 = obrazok(media, name, false); if (f2) inn.appendChild(f2); }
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

/* =====================================================================
   v3.34 – stránka O nás podľa prototypu (o-nas.html)
   Obsah (texty a fotky) je v administrácii, tu je len poskladanie:
   omrvinky a nadpis do hero, značky zo Shoptetu, ikona Instagramu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var IG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>';

  // šírka bez posuvníka pre celošírkové pásy
  function vw() {
    document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px');
  }

  function hero(root) {
    var sec = $('.m3-ab-hero', root);
    var h = $('.m3-ab-hero .m3-ab-wrap', root) || sec;
    if (!h) return;
    if (sec && !$('.m3-ab-loop', sec)) {
      var lo = document.createElement('span');
      lo.className = 'm3-ab-loop';
      lo.setAttribute('aria-hidden', 'true');
      sec.insertBefore(lo, sec.firstChild);
    }
    var crumbs = $('.breadcrumbs-wrapper') || $('.breadcrumbs');
    if (crumbs && !h.contains(crumbs)) h.insertBefore(crumbs, h.firstChild);
    // nadpis stránky zo Shoptetu dostane titulok z obsahu, aby bol na stránke jeden h1
    var ph = $('.m3-ab-h1', root), h1 = $('.m3-pg-head h1') || $('article.pageArticleDetail h1');
    if (ph && h1) {
      h1.innerHTML = ph.innerHTML;
      h1.className = 'm3-ab-h1';
      ph.parentNode.replaceChild(h1, ph);
    }
  }

  function brands(root) {
    var box = $('#m3-ab-brands', root); if (!box || box.children.length) return;
    var seen = {}, html = '';
    $$('#navigation li.nav-manufacturers ul > li > a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var last = a.querySelector('span:last-child');
      var name = ((last ? last.textContent : a.textContent) || '').replace(/\s+/g, ' ').trim();
      if (!href || /\/znacka\/?$/.test(href) || seen[href]) return;
      seen[href] = 1;
      var img = $('img', a), src = img && (img.getAttribute('data-src') || img.getAttribute('src'));
      html += '<a href="' + esc(href) + '">' + (src ? '<img src="' + esc(src) + '" alt="' + esc(name) + '" loading="lazy" decoding="async">' : '<b>' + esc(name) + '</b>') + '</a>';
    });
    if (html) box.innerHTML = html; else box.remove();
  }

  function start() {
    var root = $('.m3-ab'); if (!root || root.getAttribute('data-m3')) return;
    root.setAttribute('data-m3', '1');
    document.body.classList.add('m3-about');
    vw();
    window.addEventListener('resize', vw);
    hero(root);
    brands(root);
    var cta = $('.m3-ab-cta', root);
    if (cta && !$('.m3-ab-swoosh', cta)) {
      var sw = document.createElement('span');
      sw.className = 'm3-ab-swoosh';
      sw.setAttribute('aria-hidden', 'true');
      cta.insertBefore(sw, cta.firstChild);
    }
    $$('.m3-ab-ig', root).forEach(function (a) { if (!$('svg', a)) a.insertAdjacentHTML('afterbegin', IG); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();

/* =====================================================================
   v3.36 – stránka Kontakt podľa prototypu (kontakt.html)
   Obsah je v administrácii; tu sa dopĺňajú ikony kariet a do formulára
   Shoptetu polia Téma a Číslo objednávky (pri odoslaní sa pridajú do správy).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var S = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    phone: S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    box: S('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>')
  };
  var TEMY = ['Otázka k produktu', 'Moja objednávka', 'Vrátenie alebo reklamácia', 'Spolupráca', 'Iné'];

  function group(cls, labelHtml, controlHtml) {
    var d = document.createElement('div');
    d.className = 'form-group m3-ct-full ' + cls;
    d.innerHTML = '<span class="m3-ct-lbl">' + labelHtml + '</span>' + controlHtml;
    return d;
  }

  function fields(form) {
    if ($('.m3-ct-tema', form)) return;
    var email = $$('.form-group', form)[1];
    if (!email) return;
    var sel = group('m3-ct-tema', 'Téma',
      '<select class="m3-ct-sel">' + TEMY.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select>');
    var ord = group('m3-ct-order', 'Číslo objednávky <span class="m3-ct-opt">(nepovinné)</span>',
      '<input class="m3-ct-in" type="text" inputmode="numeric" autocomplete="off">');
    email.parentNode.insertBefore(sel, email.nextSibling);
    sel.parentNode.insertBefore(ord, sel.nextSibling);

    // téma a číslo objednávky sa pri odoslaní pridajú na začiatok správy
    var merged = false;
    var merge = function () {
      if (merged) return;
      var msg = $('#message', form); if (!msg) return;
      var t = $('.m3-ct-tema select', form), o = $('.m3-ct-order input', form);
      var head = 'Téma: ' + (t ? t.value : '') + (o && o.value.trim() ? '\nČíslo objednávky: ' + o.value.trim() : '');
      if (msg.value.indexOf('Téma: ') !== 0) { msg.value = head + '\n\n' + msg.value; merged = true; }
    };
    form.addEventListener('submit', merge, true);
    var btn = $('.submit-wrapper .btn', form);
    if (btn) btn.addEventListener('click', merge, true);
  }

  function start() {
    var root = $('.m3-ct'); if (!root || root.getAttribute('data-m3')) return;
    root.setAttribute('data-m3', '1');
    document.body.classList.add('m3-ctp');
    $$('.m3-ct-ico', root).forEach(function (n) { if (!$('svg', n)) n.innerHTML = ICO[n.getAttribute('data-ico')] || ''; });
    var form = $('#formContact');
    if (form) {
      var host = $('.m3-ct-main', root);
      if (host && !host.contains(form)) host.appendChild(form);
      // skratka #FORM# nechá za sebou prázdne odseky a úvodný text Shoptetu
      if (host) $$(':scope > p', host).forEach(function (p) { p.remove(); });
      fields(form);
      var btn = $('.submit-wrapper .btn', form);
      if (btn && /^\s*Odoslať\s*$/.test(btn.textContent)) btn.textContent = 'Odoslať správu';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();

/* =====================================================================
   v3.44 – stránky Rituály (prehľad) a detail rituálu
   Obsah je v administrácii: prehľad má karty rituálov, detail má fotku,
   text a odkazy na produkty. Produktové karty (ceny, dostupnosť, do košíka)
   dopĺňa živými údajmi zo Shoptetu window.MojeHome.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function products(host) {
    var M = window.MojeHome;
    if (!M || !M.detail) { if (!host.m3cakam) { host.m3cakam = 1; window.M3home(function () { products(host); }); } return; }
    var links = $$('a[href]', host).filter(function (a) { return /^\//.test(a.getAttribute('href') || ''); });
    if (!links.length) return;
    var refs = links.map(function (a) { return [a.getAttribute('href'), txt(a)]; });
    var grid = document.createElement('div');
    grid.className = 'm3-rd-grid m3-products m3-products--4';
    host.parentNode.insertBefore(grid, host.nextSibling);
    host.style.display = 'none';
    Promise.all(refs.map(function (r) { return M.detail(r[0], r[1]); })).then(function (ps) {
      var seen = {};
      var ok = ps.filter(function (p) { if (!p || seen[p.url]) return false; seen[p.url] = 1; return true; });
      if (!ok.length) { host.style.display = ''; grid.remove(); return; }
      grid.innerHTML = ok.map(function (p) { return M.adCard(p); }).join('');
    });
  }

  function vw() { document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px'); }

  function hero(root) {
    var h = $('.m3-rt-hero .m3-rt-wrap', root) || $('.m3-rt-hero', root);
    if (!h) return;
    var crumbs = $('.breadcrumbs-wrapper') || $('.breadcrumbs');
    if (crumbs && !h.contains(crumbs)) h.insertBefore(crumbs, h.firstChild);
    var ph = $('.m3-rt-h1', root), h1 = $('.m3-pg-head h1') || $('article.pageArticleDetail h1');
    if (ph && h1) { h1.innerHTML = ph.innerHTML; h1.className = 'm3-rt-h1'; ph.parentNode.replaceChild(h1, ph); }
    otazkaACta(root);
    vw();
    window.addEventListener('resize', vw);
  }

  // prehľad rituálov: otázka na vlastnom riadku + tlačidlo ako v prototype
  function otazkaACta(root) {
    var copy = $('.m3-rt-copy', root); if (!copy || $('.m3-rt-q', copy)) return;
    var p = [].slice.call(copy.querySelectorAll('p')).filter(function (x) { return !x.classList.contains('m3-rt-h1'); }).pop();
    if (p) {
      var st = p.querySelector('strong');
      if (st && !st.previousElementSibling && p.lastElementChild === st) {
        var q = document.createElement('p');
        q.className = 'm3-rt-q';
        q.innerHTML = st.innerHTML;
        st.remove();
        p.innerHTML = p.innerHTML.replace(/\s+$/, '');
        p.parentNode.insertBefore(q, p.nextSibling);
      }
    }
    if (!$('.m3-rt-cta', copy)) {
      var a = document.createElement('a');
      a.className = 'm3-rt-cta m3-btn m3-btn--primary';
      a.href = '#m3-rt-karty';
      a.innerHTML = 'Objavi\u0165 ritu\u00e1ly <span aria-hidden="true">\u2193</span>';
      a.addEventListener('click', function (e) {
        var ciel = document.querySelector('.m3-rt-cards, .m3-rt-grid, .m3-rt-list') || document.querySelectorAll('.m3-rt a[href*="ritual"]')[0];
        if (ciel) { e.preventDefault(); ciel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      copy.appendChild(a);
    }
  }

  function start() {
    var rt = $('.m3-rt'), rd = $('.m3-rd');
    if (rt || rd) hero(rt || rd);
    if (rt) document.body.classList.add('m3-rtp');
    if (rd) document.body.classList.add('m3-rdp');
    if (rd) $$('.m3-rd-prods', rd).forEach(products);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* =====================================================================
   v3.50 – Katalógy na stiahnutie (prototyp katalogy.html).
   Obsah ostáva v administrácii (nadpis + obrázok s odkazom na PDF),
   skript z neho poskladá mriežku kariet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var PDF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  var ZNACKY = ['Amuse', 'Koziol', 'KOZIOL', 'Dopper', 'Day To Day', 'Day to day', 'Barebones', 'Tupperware', '82 Book'];
  var NAVOD = /^kliknite na obr/i;

  function znacka(t) {
    for (var i = 0; i < ZNACKY.length; i++) {
      if (t.toLowerCase().indexOf(ZNACKY[i].toLowerCase()) === 0) {
        var zn = ZNACKY[i], zvysok = t.slice(zn.length).replace(/^[\s–-]+/, '');
        return [zn.charAt(0) + zn.slice(1).toLowerCase() === 'Koziol' ? 'Koziol' : zn, zvysok || 'Katalóg'];
      }
    }
    return ['', t];
  }

  function start() {
    if (!/katalog/i.test(location.pathname)) return;
    var art = $('.pageArticleDetail') || $('.content-inner');
    if (!art || $('.m3-kat-grid', art)) return;

    var odkazy = $$('a[href*=".pdf"]', art).filter(function (a) { return $('img', a); });
    if (odkazy.length < 2) return;

    var karty = [], spotreba = [];
    odkazy.forEach(function (a) {
      var blok = a.closest('p') || a.parentElement;
      var h = blok, nadpis = null;
      while (h && !nadpis) {
        h = h.previousElementSibling;
        if (!h) break;
        if (/^H[1-4]$/.test(h.tagName)) { if (!NAVOD.test(txt(h))) nadpis = h; else spotreba.push(h); }
        else if (/^P$/.test(h.tagName) && NAVOD.test(txt(h))) spotreba.push(h);
        else if (/^(P|DIV)$/.test(h.tagName) && !txt(h) && !$('img', h) && !$('a', h)) spotreba.push(h);
        else break;
      }
      var t = nadpis ? txt(nadpis) : txt($('img', a).getAttribute('alt') || 'Katalóg');
      var zn = znacka(t);
      var img = $('img', a);
      var popis = '';
      var dd = blok.nextElementSibling;
      if (dd && /^P$/.test(dd.tagName) && !NAVOD.test(txt(dd)) && !$('a', dd) && !$('img', dd) && txt(dd)) { popis = txt(dd); spotreba.push(dd); }
      karty.push({ href: a.getAttribute('href'), img: img.getAttribute('data-src') || img.getAttribute('src'), znacka: zn[0], nazov: zn[1], popis: popis });
      spotreba.push(blok);
      if (nadpis) spotreba.push(nadpis);
      // „Kliknite na obrázok…“ hneď za blokom
      var d = blok.nextElementSibling;
      if (d && NAVOD.test(txt(d))) spotreba.push(d);
    });

    // leták mesiaca ide ako veľká karta nad mriežku
    var letak = null;
    karty = karty.filter(function (k) {
      if (!letak && /^let\u00e1k/i.test(k.nazov + ' ' + k.znacka)) { letak = k; return false; }
      return true;
    });

    var grid = el('div', 'm3-kat-grid');
    karty.forEach(function (k) {
      var a = el('a', 'm3-kat-card',
        '<span class="m3-kat-cover"><img src="' + esc(k.img) + '" alt="Obálka katalógu ' + esc(k.znacka + ' ' + k.nazov) + '" loading="lazy"></span>' +
        '<span class="m3-kat-info">' + (k.znacka ? '<small>' + esc(k.znacka) + '</small>' : '') +
        '<b>' + esc(k.nazov) + '</b><span class="m3-kat-dl">' + PDF + ' Stiahnuť PDF</span></span>');
      a.setAttribute('href', k.href);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
      grid.appendChild(a);
    });

    var sec = el('section', 'm3-kat');
    if (letak) {
      var lead = el('a', 'm3-kat-lead',
        '<span class="m3-kat-cover"><img src="' + esc(letak.img) + '" alt="' + esc(letak.nazov) + '" loading="lazy" decoding="async"></span>' +
        '<span class="m3-kat-lead-copy"><span class="m3-chip">Aktu\u00e1lna ponuka</span>' +
        '<b class="m3-display">' + esc(letak.nazov) + '</b>' +
        '<span>' + esc(letak.popis || 'Najlep\u0161ie ponuky mesiaca na jednom mieste. Stiahnite si let\u00e1k v PDF.') + '</span>' +
        '<span class="m3-btn m3-btn--primary">' + PDF + ' Stiahnu\u0165 let\u00e1k</span></span>');
      lead.setAttribute('href', letak.href);
      lead.setAttribute('target', '_blank');
      lead.setAttribute('rel', 'noopener');
      sec.appendChild(lead);
    }
    sec.appendChild(el('h2', 'm3-kat-h', 'Katalógy značiek'));
    sec.appendChild(grid);

    var kotva = spotreba[0];
    if (kotva && kotva.parentNode) kotva.parentNode.insertBefore(sec, kotva);
    else art.appendChild(sec);
    spotreba.forEach(function (n) { if (n && n.parentNode && !sec.contains(n)) n.remove(); });

    // obsah (TOC) tu nedáva zmysel – nadpisy sme nahradili kartami
    var toc = $('.m3-toc');
    if (toc) toc.remove();
    document.body.classList.add('m3-kat-page');
  }

  function boot() {
    start();
    var t;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
/* =====================================================================
   v3.87 – bannery z administrácie (Vzhľad a obsah → Bannery)
   Banner sa nasmeruje podľa svojho názvu (alt):
     „Kategória: /akcia/“  → kampaňový pás v danej kategórii
     „Menu: Rituály“       → propagačná dlaždica v mega menu
   Zoznam bannerov sa načíta z úvodnej stránky a drží 12 h v localStorage.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'm3b:v1';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function zoznam(html) {
    var d = new DOMParser().parseFromString(html, 'text/html');
    return $$('.banner-wrapper', d).map(function (b) {
      var a = $('a', b), img = $('img', b);
      return {
        nazov: (img && img.getAttribute('alt') || '').trim(),
        href: a ? a.getAttribute('href') || '' : '',
        img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : ''
      };
    }).filter(function (b) { return b.nazov && b.img && b.img.indexOf('data:') !== 0; });
  }

  function nacitaj(hotovo) {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (c && c.v) hotovo(c.v);
    if (c && c.t && (Date.now() - c.t) < 600000) return;
    fetch('/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var v = zoznam(html);
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
      hotovo(v);
    }).catch(function () { hotovo([]); });
  }

  function hodnota(b, klic) {
    var m = b.nazov.match(new RegExp('^\\s*' + klic + '\\s*[:\\-]\\s*(.+)$', 'i'));
    return m ? m[1].trim() : '';
  }

  // kampaňový pás v kategórii
  function kategoria(bannery) {
    if (!/^\/[^/]+\/?$/.test(location.pathname) && !document.body.classList.contains('type-category')) return;
    if (!document.body.classList.contains('type-category')) return;
    if ($('.m3-cat-banner')) return;
    var cesta = location.pathname.replace(/\/+$/, '');
    var nadpis = ($('h1') || {}).textContent || '';
    var b = bannery.filter(function (x) {
      var v = hodnota(x, 'kateg[oó]ria');
      if (!v) return false;
      v = v.replace(/\/+$/, '');
      return v === cesta || v.toLowerCase() === nadpis.trim().toLowerCase();
    })[0];
    if (!b) return;
    var hero = $('.m3-cat-band .m3-wrap') || $('.m3-cat-band');
    if (!hero) return;
    var a = document.createElement('a');
    a.className = 'm3-cat-banner';
    a.href = b.href || '#';
    a.innerHTML = '<img src="' + esc(b.img) + '" alt="' + esc(b.nazov.replace(/^[^:]*:\s*/, '')) + '" loading="lazy">';
    hero.appendChild(a);
  }

  // dlaždica v mega menu a v mobilnom menu
  function menu(bannery) {
    var b = bannery.filter(function (x) { return hodnota(x, 'menu'); })[0];
    if (!b) return;
    var text = hodnota(b, 'menu');
    var uprav = function () {
      $$('.m3m-promo, .mp-promo').forEach(function (p) {
        if (p.getAttribute('data-m3b')) return;
        p.setAttribute('data-m3b', '1');
        if (b.href) p.setAttribute('href', b.href);
        var img = $('img', p);
        if (img) img.src = b.img; else p.insertAdjacentHTML('afterbegin', '<img src="' + esc(b.img) + '" alt="" loading="lazy">');
        var bb = $('b', p);
        if (bb) bb.textContent = text;
      });
    };
    uprav();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(uprav, 150); }).observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    nacitaj(function (b) {
      if (!b.length) return;
      try { kategoria(b); } catch (e) {}
      try { menu(b); } catch (e) {}
      var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { try { kategoria(b); } catch (e) {} }, 200); }).observe(document.body, { childList: true, subtree: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* stránkovanie: čísla strán ako v prototype (Shoptet dáva len aktuálnu, ďalšiu a poslednú) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var SIP = {
    l: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    p: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };

  // adresa n-tej strany podľa adresy, ktorú dáva Shoptet
  function adresa(vzor, n) {
    var u = vzor.replace(/strana-\d+\/?/, n > 1 ? 'strana-' + n + '/' : '');
    return u.replace(/\/{2,}$/, '/');
  }

  function cisla(teraz, spolu) {
    var out = [], i;
    var od = Math.max(2, teraz - 1), po = Math.min(spolu - 1, teraz + 1);
    out.push(1);
    if (od > 2) out.push('…');
    for (i = od; i <= po; i++) out.push(i);
    if (po < spolu - 1) out.push('…');
    if (spolu > 1) out.push(spolu);
    return out;
  }

  function prestav(nav) {
    var zoz = $('.pagination__list', nav); if (!zoz) return;
    var cur = $('.pagination__currentPage', nav);
    var posl = $('.pagination__link--last', nav) || $('.pagination__link--next', nav);
    if (!cur || !posl) return;
    var teraz = parseInt((cur.textContent || '1').replace(/\D/g, ''), 10) || 1;
    var vzor = posl.getAttribute('href') || '';
    var m = vzor.match(/strana-(\d+)/);
    var spolu = parseInt((($('.pagination__link--last', nav) || {}).textContent || '').replace(/\D/g, ''), 10) || (m ? parseInt(m[1], 10) : teraz);
    if (spolu < teraz) spolu = teraz;
    var podpis = teraz + '/' + spolu;
    if (nav.getAttribute('data-m3') === podpis && $('.m3-pages', nav) && zoz.classList.contains('m3-hid-list')) return;
    nav.setAttribute('data-m3', podpis);

    var box = $('.m3-pages', nav);
    if (!box) { box = document.createElement('nav'); box.className = 'm3-pages'; box.setAttribute('aria-label', 'Stránkovanie'); nav.appendChild(box); }
    var html = '';
    html += teraz > 1
      ? '<a class="m3-pg-arrow" href="' + adresa(vzor, teraz - 1) + '" aria-label="Predchádzajúca strana">' + SIP.l + '</a>'
      : '<span class="m3-pg-arrow is-off" aria-hidden="true">' + SIP.l + '</span>';
    cisla(teraz, spolu).forEach(function (n) {
      if (n === '…') { html += '<span class="m3-pg-dots">…</span>'; return; }
      html += n === teraz
        ? '<strong class="is-active" aria-current="page">' + n + '</strong>'
        : '<a href="' + adresa(vzor, n) + '">' + n + '</a>';
    });
    html += teraz < spolu
      ? '<a class="m3-pg-arrow" href="' + adresa(vzor, teraz + 1) + '" aria-label="Ďalšia strana">' + SIP.p + '</a>'
      : '<span class="m3-pg-arrow is-off" aria-hidden="true">' + SIP.p + '</span>';
    box.innerHTML = html;
    zoz.classList.add('m3-hid-list');
  }

  function start() { $$('nav.pagination').forEach(prestav); }
  var t;
  function boot() {
    start();
    // nie debounce: pri neustálych zmenách DOM by sa start nespustil nikdy
    new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; start(); }, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
/* cookies lišta a nastavenia: vzhľad a texty ako v prototype (vstavaná lišta Shoptetu) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var TXT = 'Používame nevyhnutné cookies, aby web fungoval. S vaším súhlasom aj analytické a marketingové, aby sme web zlepšovali a ukazovali vám ponuky, ktoré vás zaujímajú. <a href="/podmienky-ochrany-osobnych-udajov/">Viac o cookies</a>';

  function lista() {
    var c = $('.siteCookies'); if (!c || c.getAttribute('data-m3') === '1') return;
    c.setAttribute('data-m3', '1');
    var t = $('.siteCookies__text', c);
    if (t) {
      t.innerHTML = TXT;
      var h = document.createElement('b');
      h.className = 'm3-ck-h';
      h.textContent = 'Cookies na lepší nákup';
      t.parentNode.insertBefore(h, t);
    }
    $$('.siteCookies__button', c).forEach(function (b) {
      var v = b.getAttribute('value');
      if (v === 'all') { b.textContent = 'Prijať všetky'; b.classList.add('m3-ck-all'); }
      if (v === 'reject') { b.textContent = 'Iba nevyhnutné'; b.classList.add('m3-ck-none'); }
    });
    var nas = $('.js-cookies-settings', c);
    var bw = $('.siteCookies__buttonWrap', c);
    if (nas) {
      nas.textContent = 'Nastavenia';
      nas.classList.add('m3-ck-set');
      if (bw) bw.appendChild(nas);
    }
  }

  // odkaz „Nastavenia cookies“ v pätičke otvorí dialóg aj po udelení súhlasu
  function otvor() {
    var b = $('.js-cookies-settings');
    if (b) { b.click(); return; }
    // Shoptet lištu po udelení súhlasu nevykresľuje – súhlas zmažeme a stránku načítame znova
    var host = location.hostname;
    ['/', location.pathname].forEach(function (cesta) {
      ['', host, '.' + host].forEach(function (dom) {
        document.cookie = 'CookiesConsent=; Max-Age=0; path=' + cesta + (dom ? '; domain=' + dom : '');
      });
    });
    location.hash = 'nastavenia-cookies';
    location.reload();
  }

  // po návrate otvoríme rovno nastavenia
  function hash() {
    if (location.hash !== '#nastavenia-cookies') return;
    var b = $('.js-cookies-settings'); if (!b) return;
    history.replaceState(null, '', location.pathname + location.search);
    setTimeout(function () { b.click(); }, 150);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.m3-cookies');
    if (!b) return;
    e.preventDefault();
    otvor();
  }, true);

  function start() { lista(); hash(); }
  var t;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
  window.MojeCookies = { open: otvor };
})();
/* =====================================================================
   Vyskakovacie okná na prázdnej šablóne
   Prázdna šablóna neposiela Shoptetove skripty (žiadna jQuery ani colorbox),
   takže odkazy ako „Strážny pes" alebo „Opýtať sa" (adresa s dvojbodkou,
   napr. /produkt:otazka/) by viedli na holú stránku bez dizajnu.
   Obsah takej stránky načítame a ukážeme vo vlastnom okne; formulár
   odošleme na jeho akciu a vypíšeme odpoveď e-shopu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  // formuláre, ktoré Shoptet odosiela vlastným skriptom (nemajú action)
  var AKCIE = { 'watchdog-form': '/action/ProductDetail/watchdogSetup' };
  var X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var okno = null;

  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  function zavri() {
    if (!okno) return;
    okno.remove(); okno = null;
    document.documentElement.classList.remove('m3-win-open');
    document.removeEventListener('keydown', klaves);
  }
  function klaves(e) { if (e.key === 'Escape') zavri(); }

  function otvor(html) {
    zavri();
    okno = el('div', 'm3-win');
    okno.innerHTML = '<div class="m3-win-box" role="dialog" aria-modal="true">' +
      '<button type="button" class="m3-win-x" aria-label="Zavrieť">' + X + '</button>' +
      '<div class="m3-win-in"></div></div>';
    $('.m3-win-in', okno).innerHTML = html;
    document.body.appendChild(okno);
    document.documentElement.classList.add('m3-win-open');
    okno.addEventListener('click', function (e) { if (e.target === okno) zavri(); });
    $('.m3-win-x', okno).addEventListener('click', zavri);
    document.addEventListener('keydown', klaves);
    var prve = $('input:not([type=hidden]):not([tabindex="-1"]), textarea', okno);
    if (prve) try { prve.focus(); } catch (e) {}
    formular();
    return okno;
  }

  function sprava(box, text, ok) {
    var m = $('.m3-win-msg', box) || box.insertBefore(el('p', 'm3-win-msg'), box.firstChild);
    m.className = 'm3-win-msg' + (ok ? ' is-ok' : ' is-err');
    m.textContent = text;
  }

  function formular() {
    var f = $('form', okno); if (!f) return;
    var box = $('.m3-win-in', okno);
    // pole s e-mailom predvyplníme prihlásenému zákazníkovi
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var akcia = (f.getAttribute('action') || '').trim() || AKCIE[f.id] || '';
      if (!akcia) return;
      var mail = $('input[type=email]', f);
      if (mail && !mail.value.trim()) { sprava(box, 'Zadajte e-mail, na ktorý vám máme napísať.', false); mail.focus(); return; }
      var fd = new FormData(f);
      // strážny pes posiela produkt zo stránky, nie z formulára
      if (AKCIE[f.id]) {
        var pid = $('input[name=productId]'), prid = $('input[name=priceId]');
        if (pid && !fd.get('productId')) fd.append('productId', pid.value);
        if (prid && !fd.get('priceId')) fd.append('priceId', prid.value);
      }
      if (window.shoptet && shoptet.csrf && shoptet.csrf.token && !fd.get('__csrf__')) fd.append('__csrf__', shoptet.csrf.token);
      var tl = $('button[type=submit]', f); if (tl) { tl.disabled = true; tl.classList.add('is-busy'); }
      fetch(akcia, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var d = null; try { d = JSON.parse(t); } catch (e) {}
          var hlasky = d && (d.messages || []);
          var text = (d && d.message) || (hlasky.length ? hlasky.map(function (h) { return h.content || h.message || h; }).join(' ') : '');
          var ok = !d || d.code === 200 || d.code === 0;
          if (ok) {
            box.innerHTML = '<div class="m3-win-ok"><span class="m3-win-ok-i">\u2713</span>' +
              '<b>' + (text || 'Hotovo, d\u00e1me v\u00e1m vedie\u0165.') + '</b>' +
              '<p>' + (mail && mail.value.trim() ? 'Nap\u00ed\u0161eme na ' + mail.value.trim() + '.' : 'Ozveme sa v\u00e1m e-mailom.') + '</p></div>';
          } else {
            if (tl) { tl.disabled = false; tl.classList.remove('is-busy'); }
            sprava(box, text || 'Nepodarilo sa to odosla\u0165, sk\u00faste to pros\u00edm znova.', false);
          }
        })
        .catch(function () {
          if (tl) { tl.disabled = false; tl.classList.remove('is-busy'); }
          sprava(box, 'Nepodarilo sa to odosla\u0165, sk\u00faste to pros\u00edm znova.', false);
        });
    });
  }

  function nacitaj(url) {
    otvor('<p class="m3-win-load">Na\u010d\u00edtavam\u2026</p>');
    fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      var c = d.querySelector('.content-modal') || d.body;
      $$('script', c).forEach(function (s) { s.remove(); });
      $('.m3-win-in', okno).innerHTML = c.innerHTML;
      formular();
    }).catch(function () { zavri(); location.href = url; });
  }

  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), location.origin); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    // Shoptetove okná majú v adrese dvojbodku (:otazka, :strazit-cenu, :hodnotenie)
    if (!/:[^/]+\/?$/.test(u.pathname)) return;
    e.preventDefault();
    nacitaj(u.pathname + u.search);
  });
})();
/* =====================================================================
   Kontrola formulárov na prázdnej šablóne
   Shoptet na prázdnej šablóne neposiela svoj overovač, takže formuláre
   (registrácia, kontakt, otázka, odber noviniek) by sa odoslali prázdne
   a zákazník by dostal až odpoveď zo servera. Skontrolujeme povinné polia
   rovnako, ako to robíme v pokladni.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  /* Na bežnej šablóne stráži pokladňu overovač Shoptetu; na prázdnej žiadny
     nie je, takže tam povinné polia kontrolujeme aj v objednávke. */
  function naseVlastne(f) {
    if (blank()) return f.id === 'formCart';
    return !!(f.closest('#checkout') || document.body.classList.contains('m3-co') || f.id === 'formCart');
  }

  // skryté polia (napr. firemné údaje pri vypnutom prepínači) nekontrolujeme
  function vidno(i) {
    if (i.type === 'checkbox' || i.type === 'radio') {
      var l = i.closest('.form-group, label, .checkbox, .consents') || i.parentNode;
      return !!(l && l.getClientRects().length);
    }
    return i.getClientRects().length > 0;
  }

  function polia(f) {
    return $$('input, select, textarea', f).filter(function (i) {
      if (i.type === 'hidden' || i.disabled || i.closest('.sr-only') || i.closest('[inert]')) return false;
      if (!vidno(i)) return false;
      /* Zaškrtávadlo kontrolujeme len vtedy, keď je naozaj povinné – názvy ako
         heurekaConsent alebo doNotSendNewsletter sú dobrovoľné voľby. */
      return i.required || i.classList.contains('js-validate-required');
    });
  }

  function hlaska(i) {
    var v = (i.value || '').trim();
    if (i.type === 'checkbox') return i.checked ? '' : 'Bez tohto s\u00fahlasu to bohu\u017eia\u013e nejde.';
    if (!v) return 'Toto pole je povinn\u00e9.';
    if (i.type === 'email' && !/^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(v)) return 'Zadajte e-mail v tvare meno@domena.sk.';
    if (i.type === 'tel' && v.replace(/\D+/g, '').length < 9) return 'Zadajte telefónne číslo aj s predvoľbou.';
    if (i.minLength > 0 && v.length < i.minLength) return 'Zadajte aspo\u0148 ' + i.minLength + ' znakov.';
    return '';
  }

  function oznac(i, text) {
    var box = i.closest('.form-group') || i.closest('label') || i.parentNode;
    var stara = $('.m3-chyba', box);
    if (stara) stara.remove();
    box.classList.toggle('m3-zle', !!text);
    if (text) {
      var p = document.createElement('p');
      p.className = 'm3-chyba';
      p.textContent = text;
      box.appendChild(p);
    }
  }

  function skontroluj(f) {
    var zle = null;
    polia(f).forEach(function (i) {
      var t = hlaska(i);
      oznac(i, t);
      if (t && !zle) zle = i;
    });
    return zle;
  }

  document.addEventListener('submit', function (e) {
    if (!blank()) return;
    var f = e.target;
    if (!f || f.tagName !== 'FORM' || naseVlastne(f)) return;
    if (!polia(f).length) return;
    var zle = skontroluj(f);
    if (!zle) return;
    e.preventDefault();
    try { zle.focus({ preventScroll: true }); } catch (err) { zle.focus(); }
    var y = zle.getBoundingClientRect().top + window.pageYOffset - 140;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, true);

  // po oprave poľa chybu zrušíme
  document.addEventListener('input', function (e) {
    if (!blank()) return;
    var i = e.target;
    if (!i || !i.closest) return;
    var box = i.closest('.m3-zle');
    if (box && !hlaska(i)) oznac(i, '');
  });
})();
/* =====================================================================
   Odložené obrázky na prázdnej šablóne
   Shoptet posiela obrázky s prázdnym SVG v src a skutočnou adresou
   v data-src; dopĺňa ich vlastný skript, ktorý prázdna šablóna neposiela.
   Robíme to teda sami: adresu doplníme a odloženie necháme na prehliadač
   (loading="lazy"). Platí to aj pre obsah, ktorý dorazí neskôr.
   ===================================================================== */
(function () {
  'use strict';
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  /* Adresu doplníme hneď a odloženie necháme na prehliadač (loading="lazy").
     Pôvodne to riešil IntersectionObserver, ten ale v niektorých prehliadačoch
     a v skrytých oknách nespustí spätné volanie a obrázky ostali prázdne. */
  function nacitaj(e) {
    var s = e.getAttribute('data-src'), ss = e.getAttribute('data-srcset');
    if (ss) { e.setAttribute('srcset', ss); e.removeAttribute('data-srcset'); }
    if (s) {
      if (e.tagName === 'IMG' && !e.getAttribute('loading') && e.getAttribute('fetchpriority') !== 'high') {
        e.setAttribute('loading', 'lazy');
      }
      e.setAttribute('src', s);
      e.removeAttribute('data-src');
    }
  }

  function prejdi(root) {
    if (!blank()) return;
    [].slice.call((root || document).querySelectorAll('img[data-src], img[data-srcset], source[data-srcset]')).forEach(nacitaj);
  }

  function start() {
    if (!blank()) return;
    prejdi(document);
    // obsah pribúda aj neskôr (naša vrstva, vysúvací košík, filtre)
    new MutationObserver(function (zmeny) {
      zmeny.forEach(function (z) {
        [].slice.call(z.addedNodes).forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches && n.matches('img[data-src], img[data-srcset], source[data-srcset]')) nacitaj(n);
          else if (n.querySelectorAll) prejdi(n);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
    // niektoré obrázky prestavuje naša vrstva (náhľady galérie, pásy výhod),
    // takže po nej ešte raz prejdeme stránku
    [1200, 3000, 6000].forEach(function (ms) { setTimeout(function () { prejdi(document); }, ms); });
    addEventListener('load', function () { prejdi(document); });
    // istota pri tlači – vtedy chceme všetky obrázky načítané
    addEventListener('beforeprint', function () {
      [].slice.call(document.querySelectorAll('img[data-src], img[data-srcset], source[data-srcset]')).forEach(nacitaj);
    });
  }

  // trieda m3-blank pribúda až v v3-ready.js, ktorý beží po nás – počkáme na ňu
  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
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
/* =====================================================================
   Galéria produktu na prázdnej šablóne
   Bez Shoptetových skriptov vedie klik na náhľad priamo na súbor obrázka.
   Preklikávanie náhľadov a zväčšenie teda riešime sami.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }
  function orig(u) { return String(u || '').replace('/shop/big/', '/shop/orig/'); }

  function lupa(src, alt) {
    var w = document.createElement('div');
    w.className = 'm3-win m3-win--foto';
    w.innerHTML = '<div class="m3-win-box m3-win-box--foto" role="dialog" aria-modal="true">' +
      '<button type="button" class="m3-win-x" aria-label="Zavrieť">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<img src="' + src + '" alt="' + (alt || '').replace(/"/g, '&quot;') + '">';
    document.body.appendChild(w);
    document.documentElement.classList.add('m3-win-open');
    var zavri = function () {
      w.remove();
      document.documentElement.classList.remove('m3-win-open');
      document.removeEventListener('keydown', klaves);
    };
    function klaves(e) { if (e.key === 'Escape') zavri(); }
    w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('.m3-win-x')) zavri(); });
    document.addEventListener('keydown', klaves);
  }

  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var mini = e.target.closest && e.target.closest('a.p-thumbnail');
    if (mini) {
      var velky = mini.getAttribute('href');
      var hlavnyA = $('a.p-main-image'), hlavnyImg = hlavnyA && $('img', hlavnyA);
      if (!velky || !hlavnyImg) return;
      e.preventDefault();
      hlavnyImg.setAttribute('src', velky);
      hlavnyImg.removeAttribute('srcset');
      hlavnyA.setAttribute('href', velky);
      hlavnyA.setAttribute('data-href', orig(velky));
      var alt = $('img', mini) && $('img', mini).getAttribute('alt');
      if (alt) { hlavnyImg.setAttribute('alt', alt); hlavnyA.setAttribute('data-alt', alt); }
      $$('a.p-thumbnail').forEach(function (t) { t.classList.toggle('highlighted', t === mini); });
      return;
    }
    var hlavny = e.target.closest && e.target.closest('a.p-main-image');
    if (hlavny) {
      e.preventDefault();
      lupa(hlavny.getAttribute('data-href') || hlavny.getAttribute('href'), hlavny.getAttribute('data-alt'));
    }
  });
})();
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
/* =====================================================================
   Záložky na detaile produktu
   Shoptet ich prepína svojím skriptom (bootstrap tabs) a časti „Starostlivosť"
   a „Dodatočné parametre" vyrezáva z popisu stará vrstva v2. Na prázdnej
   šablóne nie je ani jedno – takže aj rezanie aj prepínanie robíme tu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var txt = function (n) { return n ? (n.textContent || '').trim() : ''; };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  /* ---- 1. „Starostlivosť" z popisu do vlastnej záložky ---- */
  function starostlivost() {
    var desc = document.getElementById('description');
    var tabs = document.getElementById('p-detail-tabs');
    if (!desc || !tabs || document.getElementById('m-care')) return;
    var re = /^\s*starostlivos/i, sec = null, uzly = [];
    $$('.jj-section', desc).some(function (s) {
      var h = $('h2, h3', s);
      if ($('.jj-care-list', s) || (h && re.test(txt(h)))) { sec = s; return true; }
      return false;
    });
    if (sec) uzly = [sec];
    else {
      var h = $$('h2, h3, h4', desc).filter(function (x) { return re.test(txt(x)); })[0];
      if (!h) return;
      var lvl = +h.tagName.charAt(1);
      uzly = [h];
      for (var n = h.nextElementSibling; n; n = n.nextElementSibling) {
        if (/^H[1-4]$/.test(n.tagName) && +n.tagName.charAt(1) <= lvl) break;
        uzly.push(n);
      }
    }
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm-care';
    pane.setAttribute('role', 'tabpanel');
    var inner = el('div', 'description-inner m-care-inner');
    var wrap = el('div', sec && sec.closest('.jj-wrap') ? 'jj-wrap' : '');
    inner.appendChild(wrap);
    pane.appendChild(inner);
    uzly.forEach(function (x) { wrap.appendChild(x); });
    desc.parentNode.insertBefore(pane, desc.nextSibling);
    var li = el('li', 'shp-tab', '<a href="#m-care" class="shp-tab-link" role="tab" data-toggle="tab">Starostlivos\u0165</a>');
    li.setAttribute('role', 'none');
    var prvy = $('li', tabs);
    tabs.insertBefore(li, prvy ? prvy.nextSibling : null);
  }

  /* ---- 2. „Dodatočné parametre" do vlastnej záložky ---- */
  function parametre() {
    var desc = document.getElementById('description');
    var tabs = document.getElementById('p-detail-tabs');
    if (!desc || !tabs || document.getElementById('m-params')) return;
    var ext = $('.extended-description', desc);
    if (!ext || !$('.detail-parameters tr', ext)) return;
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm-params';
    pane.setAttribute('role', 'tabpanel');
    var inner = el('div', 'description-inner m-params-inner');
    inner.appendChild(ext);
    pane.appendChild(inner);
    var care = document.getElementById('m-care');
    var za = care || desc;
    za.parentNode.insertBefore(pane, za.nextSibling);
    var li = el('li', 'shp-tab', '<a href="#m-params" class="shp-tab-link" role="tab" data-toggle="tab">Parametre</a>');
    li.setAttribute('role', 'none');
    var ref = $('a[href="#m-care"]', tabs);
    ref = ref ? ref.parentNode : $('li', tabs);
    tabs.insertBefore(li, ref ? ref.nextSibling : null);
  }

  /* ---- 3. prepínanie záložiek (bez Shoptetovho skriptu) ---- */
  function panely() { return $$('.tab-content > .tab-pane'); }

  function prepni(id, skroluj) {
    var zoznam = panely(); if (!zoznam.length) return;
    var najdene = zoznam.some(function (p) { return '#' + p.id === id; });
    if (!najdene) id = '#' + zoznam[0].id;
    zoznam.forEach(function (p) {
      var on = '#' + p.id === id;
      p.classList.toggle('active', on);
      p.classList.toggle('in', on);
      p.style.display = on ? '' : 'none';
    });
    $$('#p-detail-tabs li').forEach(function (li) {
      var a = $('a', li);
      li.classList.toggle('active', !!a && a.getAttribute('href') === id);
    });
    if (skroluj) {
      var ul = document.getElementById('p-detail-tabs');
      if (ul) {
        var y = ul.getBoundingClientRect().top + window.pageYOffset - 110;
        if (window.pageYOffset > y) window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  }

  function start() {
    if (!blank()) return;
    if (!document.getElementById('p-detail-tabs')) return;
    starostlivost();
    parametre();
    var zHash = location.hash && $('#p-detail-tabs a[href="' + location.hash + '"]') ? location.hash : null;
    prepni(zHash || '#description', false);

    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('#p-detail-tabs a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      prepni(a.getAttribute('href'), true);
      try { history.replaceState(null, '', a.getAttribute('href')); } catch (err) {}
    });

    // záložky pribúdajú aj neskôr (Z blogu, Súvisiace) – nové panely skryjeme
    new MutationObserver(function (z) {
      z.forEach(function (x) {
        [].slice.call(x.addedNodes).forEach(function (n) {
          if (n.nodeType === 1 && n.classList && n.classList.contains('tab-pane') && !n.classList.contains('active')) {
            n.style.display = 'none';
          }
        });
      });
    }).observe($('.tab-content') || document.documentElement, { childList: true });
  }

  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
/* =====================================================================
   Priebežné výsledky vyhľadávania na prázdnej šablóne
   Shoptetov našepkávač je skript, ktorý prázdna šablóna neposiela.
   Pri písaní teda načítame stránku výsledkov a prvých pár produktov
   ukážeme pod poľom.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  var POCET = 6, cas = null, beziace = null, posledny = '';

  function panel(form) {
    var p = $('.m3-nav', form);
    if (!p) {
      p = el('div', 'm3-nav');
      p.setAttribute('role', 'listbox');
      form.appendChild(p);
      form.classList.add('m3-nav-host');
    }
    return p;
  }

  function zavri(form) {
    var p = $('.m3-nav', form);
    if (p) { p.classList.remove('is-open'); p.innerHTML = ''; }
  }

  function vykresli(form, q, data) {
    var p = panel(form);
    if (!data.polozky.length) {
      p.innerHTML = '<p class="m3-nav-nic">Ni\u010d sme nena\u0161li. Sk\u00faste in\u00e9 slovo.</p>';
      p.classList.add('is-open');
      return;
    }
    var riadky = data.polozky.map(function (x) {
      return '<a class="m3-nav-row" href="' + esc(x.url) + '">' +
        (x.obr ? '<img src="' + esc(x.obr) + '" alt="" loading="lazy">' : '<span class="m3-nav-noimg"></span>') +
        '<span class="m3-nav-txt"><b>' + esc(x.nazov) + '</b>' + (x.cena ? '<small>' + esc(x.cena) + '</small>' : '') + '</span></a>';
    }).join('');
    p.innerHTML = riadky +
      '<a class="m3-nav-all" href="/vyhladavanie/?string=' + encodeURIComponent(q) + '">' +
      'Zobrazi\u0165 v\u0161etky v\u00fdsledky \u2192</a>';
    p.classList.add('is-open');
  }

  function hladaj(form, q) {
    if (beziace) { try { beziace.abort(); } catch (e) {} }
    var ovladac = ('AbortController' in window) ? new AbortController() : null;
    beziace = ovladac;
    fetch('/vyhladavanie/?string=' + encodeURIComponent(q), {
      credentials: 'same-origin',
      signal: ovladac ? ovladac.signal : undefined
    }).then(function (r) { return r.text(); }).then(function (html) {
      if (q !== posledny) return;
      var d = new DOMParser().parseFromString(html, 'text/html');
      var polozky = $$('.products .product', d).slice(0, POCET).map(function (x) {
        var a = $('a.name', x) || $('a', x);
        var i = $('img', x);
        var c = $('.price-final', x) || $('.price', x);
        return {
          nazov: (a ? a.textContent : '').replace(/\s+/g, ' ').trim(),
          url: a ? a.getAttribute('href') : '#',
          obr: i ? (i.getAttribute('data-src') || i.getAttribute('src')) : '',
          cena: c ? c.textContent.replace(/\s+/g, ' ').trim() : ''
        };
      }).filter(function (x) { return x.nazov; });
      vykresli(form, q, { polozky: polozky });
    }).catch(function () {});
  }

  function start() {
    if (!blank()) return;
    document.addEventListener('input', function (e) {
      var i = e.target;
      if (!i || !i.matches || !i.matches('input[name=string]')) return;
      var form = i.closest('form'); if (!form) return;
      var q = (i.value || '').trim();
      posledny = q;
      clearTimeout(cas);
      if (q.length < 2) { zavri(form); return; }
      cas = setTimeout(function () { hladaj(form, q); }, 300);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      $$('form .m3-nav.is-open').forEach(function (p) { p.classList.remove('is-open'); p.innerHTML = ''; });
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.m3-nav')) return;
      if (e.target.closest && e.target.closest('input[name=string]')) return;
      $$('form .m3-nav.is-open').forEach(function (p) { p.classList.remove('is-open'); p.innerHTML = ''; });
    });
  }

  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
/* =====================================================================
   Stránka Obľúbené (doplnok dkLab) – rozloženie podľa prototypu.
   Doplnok vykreslí svoj zoznam do #dkLabFavPageWrapper v štandardnom
   značkovaní Shoptetu. My z neho vezmeme adresy produktov, dotiahneme
   detaily a vykreslíme naše karty; pôvodný zoznam ostáva skrytý, aby
   zostali funkčné jeho tlačidlá (mazanie, nákup).
   ===================================================================== */
(function () {
  'use strict';
  function sirkaOkna() {
    document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px');
  }
  sirkaOkna();
  addEventListener('resize', sirkaOkna);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function txt(e) { return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }

  function polozky() {
    return $$('#dkLabFavPageProductsContainer .product .p').map(function (p) {
      var a = $('a.name', p) || $('a.image', p);
      if (!a) return null;
      var u = a.getAttribute('href') || '';
      try { u = new URL(u, location.origin).pathname; } catch (e) {}
      return { url: u, zmaz: $('.dkLabFavDeleteBtn', p), kup: $('button.btn-cart', p) };
    }).filter(Boolean);
  }

  function hlavicka(pocet, suma, M) {
    var head = $('.m3-pg-head'); if (!head) return;
    head.classList.add('m3-fav-head');
    var lead = $('.m3-pg-lead', head);
    // nadpis a riadok s počtom patria k sebe vľavo, tlačidlá vpravo
    if (!$('.m3-fav-title', head)) {
      var ttl = document.createElement('div');
      ttl.className = 'm3-fav-title';
      head.insertBefore(ttl, head.firstChild);
      var h1 = $('h1', head); if (h1) ttl.appendChild(h1);
      if (lead) ttl.appendChild(lead);
    }
    var slovo = pocet === 1 ? 'produkt' : (pocet < 5 ? 'produkty' : 'produktov');
    var text = pocet ? pocet + ' ' + slovo + (suma ? ' · spolu ' + M.eur(suma) : '') : '';
    if (lead) { if (text) lead.textContent = text; else lead.remove(); }
    if (!pocet || $('.m3-fav-acts', head)) return;
    var box = document.createElement('div');
    box.className = 'm3-fav-acts';
    box.innerHTML = '<button type="button" class="m3-btn m3-btn--ghost" data-fav="zmazat">Vymazať zoznam</button>' +
      '<button type="button" class="m3-btn m3-btn--primary" data-fav="kosik">Pridať všetko do košíka</button>';
    head.appendChild(box);
  }

  var SRDCE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/></svg>';

  /* prázdny zoznam – ako v prototype */
  function prazdne(host, pred) {
    if ($('.m3-fav-empty')) return;
    var box = document.createElement('div');
    box.className = 'm3-fav-empty';
    box.innerHTML = '<span class="m3-fav-empty-ico">' + SRDCE + '</span>' +
      '<h2 class="m3-display">Zatiaľ tu nič nemáte</h2>' +
      '<p>Kliknite na srdiečko pri produkte a uložte si ho sem na neskôr.</p>' +
      '<a class="m3-btn m3-btn--primary" href="/e-shop/">Pozrieť produkty <span aria-hidden="true">→</span></a>';
    host.insertBefore(box, pred || null);
  }

  function odporucame(main, M) {
    if ($('#m3-fav-tip')) return;
    var sec = document.createElement('section');
    sec.className = 'm3-ad-section m3-fav-tip';
    sec.id = 'm3-fav-tip';
    sec.innerHTML = '<div class="m3-wrap"><h2 class="m3-ad-title">Mohlo by sa vám páčiť</h2><div class="m3-ad-grid" data-carousel></div></div>';
    main.appendChild(sec);
    M.listing('/akciova-ponuka/', 'Akcia').then(function (l) {
      var g = $('.m3-ad-grid', sec);
      if (!l || !l.length) { sec.remove(); return; }
      var zor = l.slice().sort(function (a, b) { return (b.old ? 1 : 0) - (a.old ? 1 : 0); });
      zor.forEach(function (p) { p.catUrl = '/akciova-ponuka/'; });
      g.innerHTML = zor.slice(0, 5).map(function (p) { return M.adCard(p); }).join('');
      if (M.carousels) M.carousels(sec);
    }).catch(function () { sec.remove(); });
  }

  function prestav() {
    var wrap = $('#dkLabFavPageWrapper'); if (!wrap || wrap.getAttribute('data-m3')) return;
    var M = window.MojeHome;
    if (!M || !M.detail) { if (!wrap.m3cakam) { wrap.m3cakam = 1; window.M3home(function () { wrap.m3cakam = 0; prestav(); }); } return; }
    var it = polozky();
    wrap.setAttribute('data-m3', '1');
    document.body.classList.add('m3-fav-page');

    var host = wrap.parentNode;
    var grid = document.createElement('div');
    grid.className = 'm3-products m3-fav-grid';
    host.insertBefore(grid, wrap);

    var pozn = document.createElement('p');
    pozn.className = 'm3-fav-note';
    pozn.innerHTML = 'Obľúbené sa ukladajú v tomto prehliadači. Po <a href="/login/">prihlásení</a> ich uvidíte na každom zariadení.';
    host.insertBefore(pozn, wrap.nextSibling);

    if (!it.length) {
      grid.remove();
      hlavicka(0, 0, M);
      prazdne(host, pozn);
      odporucame(host, M);
      return;
    }

    Promise.all(it.map(function (x) { return M.detail(x.url).catch(function () { return null; }); })).then(function (ps) {
      var suma = 0, ok = [];
      ps.forEach(function (p, i) { if (p) { p.m3zdroj = it[i]; suma += (p.price || 0); ok.push(p); } });
      if (!ok.length) { grid.remove(); return; }
      grid.innerHTML = ok.map(function (p) { return M.adCard(p); }).join('');
      $$('.m3-ad-card', grid).forEach(function (c, i) { c.setAttribute('data-fav-url', ok[i].url); });
      hlavicka(ok.length, suma, M);
      odporucame(host, M);
    });

    // tlačidlá hlavičky posielajú kliknutia na pôvodné prvky doplnku
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fav]'); if (!b) return;
      e.preventDefault();
      var zoz = polozky();
      if (b.getAttribute('data-fav') === 'kosik') {
        zoz.forEach(function (x, i) { if (x.kup) setTimeout(function () { x.kup.click(); }, i * 350); });
        return;
      }
      if (!confirm('Naozaj vymazať celý zoznam obľúbených?')) return;
      zoz.forEach(function (x, i) { if (x.zmaz) setTimeout(function () { x.zmaz.click(); }, i * 250); });
      setTimeout(function () { location.reload(); }, zoz.length * 250 + 1200);
    });
  }

  function start() {
    if (!/\bin-oblubene\b|\bin-oblibene\b/.test(document.body.className)) return;
    if ($('#dkLabFavPageWrapper')) { prestav(); return; }
    var mo = new MutationObserver(function () { if ($('#dkLabFavPageWrapper')) { mo.disconnect(); prestav(); } });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); prestav(); }, 8000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
/* =====================================================================
   Pridanie do košíka ako v prototype: žiadne veľké okno Shoptetu a ani
   otváranie vysúvacieho košíka – len malé okienko pod ikonou košíka
   s fotkou, názvom a odkazom do košíka.
   ===================================================================== */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function txt(e) { return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var FAJKA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  var posledny = null;   // údaje o naposledy pridanom produkte
  var skryt = null;
  var ticho = null;

  /* z prvku, na ktorý sa kliklo, vytiahni názov a fotku */
  function udaje(ciel) {
    var vlastne = ciel.getAttribute && ciel.getAttribute('data-m3-name');
    if (vlastne) {
      var io = $('.m3-gv-card img') || $('.p-image img');
      return { name: vlastne, img: io ? io.getAttribute('src') : '' };
    }
    var karta = ciel.closest('.m3-ad-card, .product, .p, .m3-pd-rel article');
    if (karta) {
      var a = $('.m3-ad-name, a.name', karta), im = $('img', karta);
      var nm = txt(a), vr = txt($('.m3-ad-variant, .product-appendix', karta));
      if (nm) return { name: nm + (vr && nm.indexOf(vr) < 0 ? ' ' + vr : ''), img: im ? (im.getAttribute('src') || im.getAttribute('data-src')) : '' };
    }
    if (document.body.classList.contains('type-detail')) {
      var h = $('h1'), app = h && $('.product-appendix', h);
      var nazov = txt(h);
      var img = $('.p-image img, .p-main-image img, .p-detail .image img');
      if (app && txt(app) && nazov.indexOf(txt(app)) < 0) nazov += ' ' + txt(app);
      if (nazov) return { name: nazov, img: img ? img.getAttribute('src') : '' };
    }
    return null;
  }

  function pocet() {
    var el = $('a.cart-count .count, a.cart-count i, a.cart-count');
    var m = txt(el).match(/(\d+)\s*$/);
    return m ? m[1] : '';
  }

  function okno() {
    var o = document.getElementById('m3-addpop');
    if (o) return o;
    o = document.createElement('div');
    o.id = 'm3-addpop';
    o.className = 'm3-addpop';
    o.setAttribute('role', 'status');
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target.closest('a')) zavri(); });
    return o;
  }

  function umiestni(o) {
    var ik = $('a.cart-count');
    if (!ik) return;
    var r = ik.getBoundingClientRect();
    o.style.top = Math.round(r.bottom + 12) + 'px';
    var right = Math.max(12, Math.round(window.innerWidth - r.right - 6));
    if (window.innerWidth < 560) { o.style.right = '12px'; o.style.left = '12px'; }
    else { o.style.right = right + 'px'; o.style.left = 'auto'; }
  }

  function zavri() {
    var o = document.getElementById('m3-addpop');
    if (o) o.classList.remove('is-on');
    clearTimeout(skryt);
  }

  function ukaz() {
    var p = posledny;
    if (!p) return;
    var o = okno();
    o.innerHTML = (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') +
      '<div><small>' + FAJKA + ' Pridané do košíka</small><b>' + esc(p.name) + '</b>' +
      '<a href="/kosik/">Zobraziť košík' + (pocet() ? ' (' + esc(pocet()) + ')' : '') + ' →</a></div>';
    umiestni(o);
    o.classList.add('is-on');
    clearTimeout(skryt);
    skryt = setTimeout(zavri, 6000);
  }

  /* okno „Pridané do košíka“ spoznáme podľa .advanced-order; iné okná
     (prihlásenie, výber variantu, tabuľka veľkostí) necháme tak */
  function nahrad() {
    var cb = document.getElementById('colorbox');
    if (!cb || !cb.querySelector('.advanced-order')) return;
    if (document.body.classList.contains('ordering-process')) return;
    try {
      if (window.jQuery && window.jQuery.colorbox) window.jQuery.colorbox.close();
      else { var x = document.getElementById('cboxClose'); if (x) x.click(); }
    } catch (e) {}
    [120, 600, 1400].forEach(function (ms) { setTimeout(ukaz, ms); });
  }

  function boot() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.add-to-cart-button, .btn-cart, .m3-add');
      if (!b) {
        if (!e.target.closest || !e.target.closest('#m3-addpop')) zavri();
        return;
      }
      var u = udaje(b);
      if (u) posledny = u;
      document.body.classList.add('m3-adding');
      clearTimeout(ticho);
      ticho = setTimeout(function () { document.body.classList.remove('m3-adding'); }, 3000);
      [400, 900, 1800].forEach(function (ms) { setTimeout(nahrad, ms); });
    }, true);

    if (window.MutationObserver) {
      new MutationObserver(function (zmeny) {
        for (var i = 0; i < zmeny.length; i++) {
          var pr = zmeny[i].addedNodes;
          for (var j = 0; j < pr.length; j++) {
            var n = pr[j];
            if (n.nodeType !== 1) continue;
            if (n.id === 'colorbox' || (n.querySelector && n.querySelector('.advanced-order'))) { setTimeout(nahrad, 90); return; }
          }
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
    addEventListener('scroll', function () { if (document.getElementById('m3-addpop')) umiestni(document.getElementById('m3-addpop')); }, { passive: true });
    addEventListener('resize', function () { var o = document.getElementById('m3-addpop'); if (o) umiestni(o); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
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
/* =====================================================================
   Darčeková poukážka – detail (4 produkty: 20/30/50/100)
   Od 16. 12. 2026 klasický detail produktu ako pri ostatnom tovare,
   len bez strážneho psa, bez štítkov dopravy zadarmo, s doručením
   „ihneď e-mailom“ a s riadkom „Doprava zadarmo“ bez podmienky 50 €.
   ===================================================================== */
(function () {
  'use strict';
  var ETA = 'Doručíme ihneď e-mailom';

  function jePoukazka() {
    return /\/darcekova-poukazka-\d+\/?$/.test(location.pathname) &&
      document.body && document.body.classList.contains('type-detail');
  }

  function uprav() {
    [].forEach.call(document.querySelectorAll('.m3-free-ship-line > span'), function (e) {
      if (e.textContent !== 'Doprava zadarmo') e.textContent = 'Doprava zadarmo';
    });
    [].forEach.call(document.querySelectorAll('.m3-eta'), function (e) {
      if (e.textContent !== ETA) e.textContent = ETA;
    });
    [].forEach.call(document.querySelectorAll('.delivery-time-label'), function (e) {
      if (e.textContent !== 'Doručíme:') e.textContent = 'Doručíme:';
    });
    [].forEach.call(document.querySelectorAll('.delivery-time'), function (e) {
      if (e.textContent !== 'ihneď e-mailom') e.textContent = 'ihneď e-mailom';
    });
  }

  function boot() {
    if (!jePoukazka()) return;
    document.body.classList.add('m3-gv-page');
    try { sessionStorage.removeItem('m3-gv-venovanie'); } catch (e) {}
    uprav();
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { mo.takeRecords(); uprav(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 8000);
    }
    [300, 1200, 3000].forEach(function (ms) { setTimeout(uprav, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  else setTimeout(boot, 60);
})();
/* odkrytie stránky, keď majú ostatné moduly v3 hotovo */
(function () {
  'use strict';
  /* Prázdna šablóna Shoptetu: nepozná vlastné CSS, takže neplatí ani .sr-only.
     Zisťujeme to meraním, nie podľa názvov súborov – sonda sa vloží, zmeria
     a hneď odstráni. Pravidlá pre tento režim sú v src/v3-blank.css. */
  (function () {
    try {
      var sonda = document.createElement('span');
      sonda.className = 'sr-only';
      sonda.textContent = 'x';
      (document.body || document.documentElement).appendChild(sonda);
      var siroka = sonda.getBoundingClientRect().width > 3;
      sonda.parentNode.removeChild(sonda);
      if (siroka) document.documentElement.classList.add('m3-blank');
    } catch (e) {}
  })();
  var hotovo = false;
  function odkry() {
    if (hotovo) return;
    hotovo = true;
    document.documentElement.classList.add('m3-ready');
    try { window.M3readyAt = Math.round(performance.now()); } catch (e) {}
  }
  // vrstva stránky (moje-uvod, moje-kategoria, ...) sa pridáva skriptom, takže
  // nezdržuje DOMContentLoaded – bez čakania by sme stránku odkryli skôr, než ju
  // dostavia, a návštevník by videli preblik Shoptetovej podoby.
  function mameVsetko() { return (window.M3HOTOVE || 0) >= (window.M3POTREBA || 0); }
  function skus(pokus) {
    // ostatné moduly bežia na DOMContentLoaded cez setTimeout(0); pustíme sa až po nich
    setTimeout(function () {
      if (!mameVsetko() && (pokus || 0) < 60) { setTimeout(function () { skus((pokus || 0) + 1); }, 25); return; }
      setTimeout(odkry, 0);
      if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(odkry); });
    }, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { skus(0); }); else skus(0);
  // poistky: keby sa vrstva stránky nenačítala vôbec, stránku aj tak odkryjeme
  window.addEventListener('load', odkry);
  setTimeout(odkry, 1500);
})();
