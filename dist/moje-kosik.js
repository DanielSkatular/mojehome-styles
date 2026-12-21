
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

;window.M3HOTOVE = (window.M3HOTOVE || 0) + 1;
