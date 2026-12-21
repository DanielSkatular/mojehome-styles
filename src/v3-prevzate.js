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
