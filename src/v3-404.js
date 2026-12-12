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

  // fotka z prvého produktu v kategórii (rovnaká pamäť ako mega menu)
  function photo(href, img) {
    var k = 'm2sc:' + href, c = '';
    try { c = (localStorage.getItem(k) || '').trim(); } catch (e) {}
    if (c) { img.src = c; img.classList.remove('m3-nf-ph'); return; }
    fetch(href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var m = h.match(/class="[^"]*\bproducts\b[\s\S]*?<img[^>]+(?:data-src|src)="([^"]+)"/);
      if (!m) return;
      try { localStorage.setItem(k, m[1]); } catch (e) {}
      img.src = m[1]; img.classList.remove('m3-nf-ph');
    }).catch(function () {});
  }

  function dests() {
    var out = [{ name: 'Domovská stránka', sub: 'Novinky, akcie a inšpirácia', href: '/', cat: false }];
    $$('#navigation .menu-level-1 > li > a, .navigation-in > ul > li > a').forEach(function (a) {
      if (out.length >= 4) return;
      var href = a.getAttribute('href') || '', name = a.textContent.replace(/\s+/g, ' ').trim();
      if (!href || /^https?:/.test(href) && href.indexOf(location.host) < 0) return;
      if (/klient|logout|login|znack|kosik|objednavk/i.test(href)) return;
      if (out.some(function (d) { return d.href === href; })) return;
      out.push({
        name: name,
        sub: /akci|zľav|zlav/i.test(name) ? 'Produkty so zľavou' : /kompletn|ponuka|e-shop/i.test(name) ? 'Všetky produkty na jednom mieste' : '',
        href: href, cat: true
      });
    });
    return out;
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
        '<span class="m3-nf-media"><img class="m3-nf-ph" alt="" loading="lazy"></span>' +
        '<span class="m3-nf-foot"><span><b>' + esc(d.name) + '</b>' + (d.sub ? '<small>' + esc(d.sub) + '</small>' : '') + '</span><span class="m3-nf-go">' + GO + '</span></span>');
      a.href = d.href;
      nav.appendChild(a);
      if (d.cat) photo(d.href, $('img', a));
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
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
