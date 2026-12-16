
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
