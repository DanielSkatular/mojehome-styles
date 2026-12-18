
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
