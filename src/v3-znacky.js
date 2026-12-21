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
