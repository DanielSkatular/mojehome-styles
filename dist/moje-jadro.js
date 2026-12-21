/* MOJE WEB 2.0 (v1.1) — loader + doplnky DOM pre Shoptet šablónu 11
   Odporúčané vloženie do Záhlavia (fonty a CSS hneď v HTML, JS s defer):
   <style id="m2-fonts">…@font-face DokoSans + DokoSans Fallback…</style>
   <link rel="preload" href="/user/documents/upload/Fonts/DokoSans/DokoSans-Regular.woff2" as="font" type="font/woff2" crossorigin>
   <link rel="preload" href="/user/documents/upload/Fonts/DokoSans/DokoSans-Bold.woff2" as="font" type="font/woff2" crossorigin>
   <link rel="stylesheet" href="/user/documents/upload/Fonts/moje-neulis.css">
   <link id="m2-css" rel="stylesheet" href="https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@VERZIA/dist/moje-v2.min.css">
   <script src="https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@VERZIA/dist/moje-v2.js" defer></script>
   Ak #m2-fonts / #m2-css na stránke chýbajú, skript ich doplní sám (záložné správanie).
   Zdrojové CSS je dist/moje-v2.css, na web ide minifikované dist/moje-v2.min.css. */
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var ASSETS = BASE.replace(/dist\/$/, '') + 'assets/';
  var FONTS = '/user/documents/upload/Fonts/';
  var BRANDS = 'https://cdn.myshoptet.com/usr/www.mojehome.sk/user/categories/thumb/';
  var head = document.head;

  /* ---------- fonty: z vlastnej domény e-shopu (licencia, CORS) ---------- */
  if (!document.getElementById('m2-fonts')) {
    var ff = function (w, file) {
      return '@font-face{font-family:"DokoSans";src:url(' + FONTS + 'DokoSans/' + file + '.woff2) format("woff2");font-weight:' + w + ';font-display:swap}';
    };
    var st = document.createElement('style');
    st.id = 'm2-fonts';
    /* 17. 12.: Light a Medium preč – nepoužíval ich žiadny prvok, 136 kB navyše.
       Ubuntu zo šablóny Shoptetu prepisujeme na už stiahnutý Doko Sans, aby sa jeho dva
       súbory (204 kB) nesťahovali vôbec. Všetko musí byť tu, nie v CSS z jsDelivr –
       adresy /user/documents/… sa vyhodnocujú voči stránke, ktorá blok vkladá. */
    var ffU = function (w, file) {
      return '@font-face{font-family:"Ubuntu";src:url(' + FONTS + 'DokoSans/' + file + '.woff2) format("woff2");font-weight:' + w + ';font-display:swap}';
    };
    st.textContent = ff(400, 'DokoSans-Regular') + ff('600 700', 'DokoSans-Bold') + ff(900, 'DokoSans-Black') +
      ffU(400, 'DokoSans-Regular') + ffU('500 900', 'DokoSans-Bold') +
      '@font-face{font-family:"DokoSans Fallback";src:local("Arial"),local("ArialMT");font-weight:100 500;size-adjust:91.7%;ascent-override:104.7%;descent-override:26.2%;line-gap-override:0%}' +
      '@font-face{font-family:"DokoSans Fallback";src:local("Arial Bold"),local("Arial-BoldMT");font-weight:600 900;size-adjust:88.5%;ascent-override:109.6%;descent-override:26%;line-gap-override:0%}';
    head.appendChild(st);
    if (!document.querySelector('link[href*="neulis" i]')) {
      var neulis = document.createElement('link');
      neulis.rel = 'stylesheet';
      neulis.href = FONTS + 'moje-neulis.css';
      head.appendChild(neulis);
    }
  }

  /* ---------- hlavné CSS z rovnakej verzie ---------- */
  if (BASE && !document.getElementById('m2-css')) {
    /* počas parsovania hlavičky blokujúco (Shoptet potom meria menu a záložky už s našimi štýlmi) */
    if (document.readyState === 'loading') {
      document.write('<link id="m2-css" rel="stylesheet" href="' + BASE + 'moje-v2.min.css">');
    }
    if (!document.getElementById('m2-css')) {
      var link = document.createElement('link');
      link.id = 'm2-css';
      link.rel = 'stylesheet';
      link.href = BASE + 'moje-v2.min.css';
      head.appendChild(link);
    }
  }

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
  function footer() {
    var f = document.getElementById('footer');
    if (!f || f.querySelector('.m-footer')) return;
    var col = function (title, links) {
      return '<div class="m-footer__col"><h4>' + title + '</h4>' +
        links.map(function (l) { return '<a href="' + l[1] + '">' + l[0] + '</a>'; }).join('') + '</div>';
    };
    var html =
      '<div class="m-footer">' +
        col('Informácie pre vás', [['Doprava a platba', '/doprava-a-platba/'], ['Obchodné podmienky', '/obchodne-podmienky/'], ['Ochrana osobných údajov', '/podmienky-ochrany-osobnych-udajov/']]) +
        col('O nás', [['Katalógy', '/katalogy/'], ['Blog', '/blog/'], ['Kontakty', '/kontakty/']]) +
        col('Kategórie', [['Kompletná ponuka', '/e-shop/'], ['Značky', '/znacky/'], ['Akcia', '/akciova-ponuka/']]) +
        '<div class="m-footer__col"><h4>Kontakt</h4>' +
          '<a href="mailto:ahoj@mojehome.sk">ahoj@mojehome.sk</a>' +
          '<a href="tel:+421911449187">+421 911 449 187</a>' +
          '<div class="m-footer__social"><span>Follow us</span>' +
            '<a href="https://www.youtube.com/@mojehome" target="_blank" rel="noopener" aria-label="YouTube">' + ICONS.yt + '</a>' +
            '<a href="https://www.facebook.com/mojehome.sk" target="_blank" rel="noopener" aria-label="Facebook">' + ICONS.fb + '</a>' +
            '<a href="https://www.instagram.com/mojehome.sk/" target="_blank" rel="noopener" aria-label="Instagram">' + ICONS.ig + '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="m-footer__secure">Bezpečný nákup – možnosť vrátenia do 14 dní.</p>';
    (f.querySelector('.footer-rows') || f).insertAdjacentHTML('afterbegin', html);
    var mark = el('div', 'm-footer-mark', '<img src="' + ASSETS + 'logo-bordova.svg" alt="" onerror="this.parentNode.remove()">');
    f.appendChild(mark);
  }

  /* ---------- newsletter nad pätičkou ---------- */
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
  function sortDrop() {
    Array.prototype.forEach.call(document.querySelectorAll('.listSorting__controls'), function (ul) {
      if (ul.getAttribute('data-m2s')) return;
      ul.setAttribute('data-m2s', '1');
      ul.classList.add('m-sort');
      var t, at = 0;
      var mark = function () {
        var items = Array.prototype.filter.call(ul.children, function (li) { return !li.querySelector('.listSorting__control--current'); });
        Array.prototype.forEach.call(ul.children, function (li) { li.classList.remove('m-first', 'm-last'); });
        if (items.length) { items[0].classList.add('m-first'); items[items.length - 1].classList.add('m-last'); }
      };
      var open = function () { clearTimeout(t); mark(); if (!ul.classList.contains('m-open')) at = Date.now(); ul.classList.add('m-open'); };
      mark();
      ul.addEventListener('mouseenter', open);
      ul.addEventListener('mouseleave', function () { t = setTimeout(function () { ul.classList.remove('m-open'); }, 350); });
      ul.addEventListener('click', function (e) {
        /* aktuálne radenie má v Shoptete pointer-events: none – klik príde na li */
        var li = e.target.closest('li');
        if (li && li.querySelector('.listSorting__control--current')) {
          e.preventDefault();
          /* na dotyku príde mouseenter tesne pred klikom – vtedy panel nechaj otvorený */
          if (ul.classList.contains('m-open') && Date.now() - at > 400) ul.classList.remove('m-open'); else open();
        } else if (e.target.closest('.listSorting__control')) ul.classList.remove('m-open');
      });
    });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.listSorting__controls')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.m-sort.m-open'), function (u) { u.classList.remove('m-open'); });
  });

  /* ---------- v0.9.1: stránka 404 – moderný layout (text a zľavu spravuje Shoptet, JS ich len preusporiada) ---------- */
  function page404() {
    var art = document.querySelector('body.id-404 .pageArticleDetail');
    if (!art || art.querySelector('.m-404')) return;
    var head = art.querySelector('header');
    var ab = art.querySelector('[itemprop="about"]');
    if (!ab) return;
    var box = el('div', 'm-404');
    var pic = el('div', 'm-404__art', '<span class="m-404__label">Chyba 404</span><span class="m-404__num">4<i></i>4</span>');
    var body = el('div', 'm-404__body');
    if (head) body.appendChild(head);
    body.appendChild(ab);
    /* zľavový kód z textu Shoptetu ako „lístok“ s kopírovaním */
    var strong = Array.prototype.filter.call(ab.querySelectorAll('strong'), function (s) { return /k[oó]d/i.test(s.textContent); })[0];
    if (strong) {
      var t = strong.textContent.replace(/\s+/g, ' ');
      var code = (t.match(/k[oó]d\s*:?\s*([A-Za-z0-9\-_]+)/i) || [])[1];
      var pct = (t.match(/(\d+\s*%)/) || [])[1];
      if (code) {
        var p = strong.closest('p');
        if (p) p.classList.add('m-404__lead');
        var ticket = el('div', 'm-404__ticket',
          '<div class="m-404__pct">' + (pct ? pct.replace(/\s+/g, ' ') : '') + '<small>zľava na nákup</small></div>' +
          '<div class="m-404__code"><small>Zľavový kód</small><strong>' + code + '</strong></div>' +
          '<button type="button" class="m-404__copy">Kopírovať</button>');
        ticket.querySelector('.m-404__copy').addEventListener('click', function () {
          var b = this;
          var done = function () { b.textContent = 'Skopírované ✓'; setTimeout(function () { b.textContent = 'Kopírovať'; }, 2000); };
          if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, done); else done();
        });
        (p && p.nextSibling ? p.parentNode.insertBefore(ticket, p.nextSibling) : ab.appendChild(ticket));
      }
    }
    var links = [['Kompletná ponuka', '/e-shop/'], ['Skladovanie', '/skladovanie-potravin/'], ['Varenie', '/kuchynske-pomocky/'], ['Na cesty', '/na-cesty/'], ['Pre deti', '/pre-deti/'], ['Akcia', '/akciova-ponuka/']];
    ab.appendChild(el('div', 'm-404-cats', '<span>Alebo rovno do kategórie:</span>' + links.map(function (x) { return '<a href="' + x[1] + '">' + x[0] + '</a>'; }).join('')));
    box.appendChild(pic);
    box.appendChild(body);
    art.insertBefore(box, art.firstChild);
  }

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
  function pdp() {
    if (!document.body.classList.contains('type-detail')) return;
    var info = document.querySelector('.p-info-wrapper');
    var h1 = document.querySelector('.p-detail-inner-header h1');
    if (!info || !h1 || info.querySelector('.m-pdp-head')) return;
    var head = el('div', 'm-pdp-head');
    var flags = Array.prototype.filter.call(document.querySelectorAll('.p-detail .p-image-wrapper .flags .flag, .p-detail .p-detail-info .flags .flag'), function (f) { return f.style.display !== 'none'; });
    /* v0.8.3: príznaky (Akcia, Novinka…) modré na hlavnej fotke; zľavu v % ukazuje cena */
    var seen = {}, html = '';
    flags.forEach(function (f) {
      if (f.classList.contains('flag-discount')) return;
      var c = f.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('.m-save, .price-save'), function (x) { x.parentNode.removeChild(x); });
      var t = txt(c);
      if (!t || seen[t]) return;
      seen[t] = 1;
      var cls = Array.prototype.filter.call(f.classList, function (k) { return /^flag-/.test(k); }).join(' ');
      html += '<span class="flag ' + cls + '">' + t + '</span>';
    });
    var pimg = document.querySelector('.p-detail .p-image-wrapper .p-image');
    if (html && pimg && !pimg.querySelector('.m-img-flags')) pimg.appendChild(el('div', 'flags m-img-flags', html));
    var br = document.querySelector('.p-detail-info a[href*="/znacka/"]');
    if (br) {
      var bn = txt(br.querySelector('span')) || txt(br).replace(/^Značka:\s*/, '');
      var ba = el('a', 'm-pdp-brand', bn);
      ba.href = br.getAttribute('href');
      head.appendChild(ba);
      br.parentNode.style.display = 'none';
    }
    head.appendChild(h1);
    info.insertBefore(head, info.firstChild);
    careTab();
    paramsTab();
    tabsFix();
    /* v0.8.3: súvisiace produkty až za záložky s popisom */
    var tw = document.querySelector('.p-detail > .p-detail-tabs-wrapper');
    var rp = document.querySelector('.p-detail > .products-related');
    var rh = document.querySelector('.p-detail > .products-related-header');
    if (tw && rp) {
      tw.parentNode.insertBefore(rp, tw.nextSibling);
      if (rh) tw.parentNode.insertBefore(rh, rp);
    }
  }

  /* ---------- v0.7: časť „Starostlivosť“ z popisu ako samostatná záložka ---------- */
  function careTab() {
    var desc = document.getElementById('description');
    var tabs = document.getElementById('p-detail-tabs');
    if (!desc || !tabs || document.getElementById('m-care')) return;
    var re = /^\s*starostlivos/i, sec = null, nodes = [];
    Array.prototype.some.call(desc.querySelectorAll('.jj-section'), function (s) {
      var h = s.querySelector('h2, h3');
      if (s.querySelector('.jj-care-list') || (h && re.test(h.textContent))) { sec = s; return true; }
      return false;
    });
    if (sec) {
      nodes = [sec];
    } else {
      var h = Array.prototype.filter.call(desc.querySelectorAll('h2, h3, h4'), function (x) { return re.test(x.textContent); })[0];
      if (!h) return;
      var lvl = +h.tagName.charAt(1);
      nodes = [h];
      for (var n = h.nextElementSibling; n; n = n.nextElementSibling) {
        if (/^H[1-4]$/.test(n.tagName) && +n.tagName.charAt(1) <= lvl) break;
        nodes.push(n);
      }
    }
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm-care';
    pane.setAttribute('role', 'tabpanel');
    var inner = el('div', 'description-inner m-care-inner');
    var wrap = el('div', sec && sec.closest('.jj-wrap') ? 'jj-wrap' : '');
    inner.appendChild(wrap);
    pane.appendChild(inner);
    nodes.forEach(function (x) { wrap.appendChild(x); });
    desc.parentNode.insertBefore(pane, desc.nextSibling);
    var li = el('li', 'shp-tab', '<a href="#m-care" class="shp-tab-link" role="tab" data-toggle="tab">Starostlivosť</a>');
    li.setAttribute('role', 'none');
    var first = tabs.querySelector('li');
    tabs.insertBefore(li, first ? first.nextSibling : null);
  }

  /* ---------- v0.7.6: záložka „Dodatočné parametre“ (z pravého stĺpca popisu) ---------- */
  function paramsTab() {
    var desc = document.getElementById('description');
    var tabs = document.getElementById('p-detail-tabs');
    if (!desc || !tabs || document.getElementById('m-params')) return;
    var ext = desc.querySelector('.extended-description');
    if (!ext || !ext.querySelector('.detail-parameters tr')) return;
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm-params';
    pane.setAttribute('role', 'tabpanel');
    var inner = el('div', 'description-inner m-params-inner');
    inner.appendChild(ext);
    pane.appendChild(inner);
    var care = document.getElementById('m-care');
    var after = care || desc;
    after.parentNode.insertBefore(pane, after.nextSibling);
    var li = el('li', 'shp-tab', '<a href="#m-params" class="shp-tab-link" role="tab" data-toggle="tab">Dodatočné parametre</a>');
    li.setAttribute('role', 'none');
    var ref = tabs.querySelector('a[href="#m-care"]');
    ref = ref ? ref.parentNode : tabs.querySelector('li');
    tabs.insertBefore(li, ref ? ref.nextSibling : null);
  }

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
    sortDrop();
    page404();
    menuImagesInit();
    brandMenu();
    sliderLabels();
    subcatCounts();
    window.addEventListener('load', subcatImages);
    pdp();
    newsletter();
    footer();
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

  function run() { newsletter(); footer(); envelope(); signature(); nastavenia(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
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

  // pokladňu a košík si strážime vlastným kódom
  function naseVlastne(f) {
    return !!(f.closest('#checkout') || document.body.classList.contains('m3-co') || f.id === 'formCart');
  }

  function polia(f) {
    return $$('input, select, textarea', f).filter(function (i) {
      if (i.type === 'hidden' || i.disabled || i.closest('.sr-only') || i.closest('[inert]')) return false;
      return i.required || i.classList.contains('js-validate-required') ||
        (i.type === 'checkbox' && /consent|suhlas|terms/i.test(i.name || ''));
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
   Robíme to teda sami – pri priblížení k oknu (IntersectionObserver),
   aj pre obsah, ktorý dorazí neskôr.
   ===================================================================== */
(function () {
  'use strict';
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  function nacitaj(e) {
    var s = e.getAttribute('data-src'), ss = e.getAttribute('data-srcset');
    if (ss) { e.setAttribute('srcset', ss); e.removeAttribute('data-srcset'); }
    if (s) { e.setAttribute('src', s); e.removeAttribute('data-src'); }
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (z) {
    z.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); nacitaj(x.target); } });
  }, { rootMargin: '800px 0px' }) : null;

  function prejdi(root) {
    if (!blank()) return;
    var uzly = [].slice.call((root || document).querySelectorAll('img[data-src], img[data-srcset], source[data-srcset]'));
    uzly.forEach(function (e) {
      if (io && e.tagName === 'IMG') io.observe(e); else nacitaj(e);
    });
  }

  function start() {
    if (!blank()) return;
    prejdi(document);
    // obsah pribúda aj neskôr (naša vrstva, vysúvací košík, filtre)
    new MutationObserver(function (zmeny) {
      zmeny.forEach(function (z) {
        [].slice.call(z.addedNodes).forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches && n.matches('img[data-src], img[data-srcset], source[data-srcset]')) {
            if (io && n.tagName === 'IMG') io.observe(n); else nacitaj(n);
          } else if (n.querySelectorAll) prejdi(n);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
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
    box.innerHTML = '<span class="m3-range2-fill"></span>' +
      '<input class="m3-range m3-range--od" type="range" min="' + min + '" max="' + max + '" step="1" value="' + od + '" aria-label="Najnižšia cena">' +
      '<input class="m3-range m3-range--do" type="range" min="' + min + '" max="' + max + '" step="1" value="' + dod + '" aria-label="Najvyššia cena">';
    slider.appendChild(box);

    var a = $('.m3-range--od', box), b = $('.m3-range--do', box), fill = $('.m3-range2-fill', box);
    var popisOd = $('#min', wrap), popisDo = $('#max', wrap);

    function kresli() {
      var x = Math.min(+a.value, +b.value), y = Math.max(+a.value, +b.value);
      var p = function (v) { return ((v - min) / (max - min)) * 100; };
      fill.style.left = p(x) + '%';
      fill.style.width = (p(y) - p(x)) + '%';
      if (popisOd) popisOd.textContent = x;
      if (popisDo) popisDo.textContent = y;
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

  function slovo(n) { return n === 1 ? 'výsledok' : (n >= 2 && n <= 4 ? 'výsledky' : 'výsledkov'); }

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
      'Zobrazi\u0165 v\u0161etky v\u00fdsledky' + (data.pocet ? ' (' + data.pocet + ')' : '') + ' \u2192</a>';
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
      var tot = $('.listItemsTotal strong', d);
      var pocet = tot ? parseInt(tot.textContent.replace(/\D+/g, ''), 10) : polozky.length;
      vykresli(form, q, { polozky: polozky, pocet: isNaN(pocet) ? null : pocet });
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
