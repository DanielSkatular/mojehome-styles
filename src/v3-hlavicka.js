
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
    var items = [].slice.call(bar.children);
    items.forEach(function (el) {
      var text = el.textContent.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}️‍]/gu, '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      var ico = /doprav/i.test(text) ? SVG.truck : /vráten|vraten|vrátenie/i.test(text) ? SVG.back : /európ|europ|\bEU\b/i.test(text) ? SVG.eu : SVG.check;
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
  (function () {
    if (document.getElementById('m3-neulis-alt')) return;
    var l = document.createElement('link');
    l.id = 'm3-neulis-alt'; l.rel = 'stylesheet'; l.href = '/user/documents/upload/Fonts/moje-neulis-alt.css';
    (document.head || document.documentElement).appendChild(l);
  })();

  /* Ponuka „Viac“: Shoptet do nej skopíruje celé menu a jeho výpočet, čo sa
     do riadku zmestí, nesedí s naším rozložením hlavičky. Necháme teda v nej
     len položky, ktoré sa naozaj nezmestili, a riadok dorovnáme sami. */
  var poslednyBeh = 0;
  function viac() {
    var riadok = document.querySelector('#header nav#navigation .menu-level-1');
    var pomoc = document.querySelector('#header .menu-helper');
    var zoznam = pomoc && pomoc.querySelector('ul');
    if (!riadok || !zoznam) return;

    [].forEach.call(riadok.children, function (li) { li.classList.remove('m3-row-skryt'); });

    var prepadnute = {}, pocet = 0;
    function pridaj(li) {
      var a = li.querySelector('a'), h = a && a.getAttribute('href');
      if (h && !prepadnute[h]) { prepadnute[h] = 1; pocet++; }
    }
    /* Shoptetovu triedu .splitted berieme do úvahy len vtedy, keď je „Viac“
       zapnuté – pri rozšírení okna ju totiž neodoberá. */
    var aktivne = pomoc.classList.contains('visible');
    function uzSkryta(li) { return (aktivne && li.classList.contains('splitted')) || li.classList.contains('m3-row-skryt'); }
    if (aktivne) [].forEach.call(riadok.children, function (li) { if (li.classList.contains('splitted')) pridaj(li); });

    // dorovnanie: kým riadok preteká, posledná viditeľná položka ide do „Viac“
    var strop = 8;
    while (riadok.scrollWidth > riadok.clientWidth + 1 && strop--) {
      var vidne = [].filter.call(riadok.children, function (li) { return !uzSkryta(li); });
      if (vidne.length <= 1) break;
      var posledna = vidne[vidne.length - 1];
      posledna.classList.add('m3-row-skryt');
      pridaj(posledna);
    }

    [].forEach.call(zoznam.children, function (li) {
      var a = li.querySelector('a'), h = a && a.getAttribute('href');
      li.style.display = '';
      li.classList.toggle('m3-viac-skryt', !(h && prepadnute[h]));
    });
    pomoc.classList.toggle('m3-viac-prazdne', pocet === 0);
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
    var pomoc = document.querySelector('#header .menu-helper');
    if (pomoc) {
      // Shoptet si pri otvorení ponuku prekresľuje – po každom dotyku prefiltrovať znova
      ['mouseenter', 'click', 'focusin'].forEach(function (ev) { pomoc.addEventListener(ev, function () { setTimeout(viac, 0); }); });
      var zo = pomoc.querySelector('ul');
      if (zo && window.MutationObserver) new MutationObserver(function () { setTimeout(viac, 0); }).observe(zo, { childList: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
