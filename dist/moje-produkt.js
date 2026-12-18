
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

;window.M3HOTOVE = (window.M3HOTOVE || 0) + 1;
