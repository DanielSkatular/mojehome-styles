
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

;window.M3HOTOVE = (window.M3HOTOVE || 0) + 1;
