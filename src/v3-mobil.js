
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
