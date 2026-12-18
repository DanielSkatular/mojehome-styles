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
