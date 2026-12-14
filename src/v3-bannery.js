/* =====================================================================
   v3.87 – bannery z administrácie (Vzhľad a obsah → Bannery)
   Banner sa nasmeruje podľa svojho názvu (alt):
     „Kategória: /akcia/“  → kampaňový pás v danej kategórii
     „Menu: Rituály“       → propagačná dlaždica v mega menu
   Zoznam bannerov sa načíta z úvodnej stránky a drží 12 h v localStorage.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'm3b:v1';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function zoznam(html) {
    var d = new DOMParser().parseFromString(html, 'text/html');
    return $$('.banner-wrapper', d).map(function (b) {
      var a = $('a', b), img = $('img', b);
      return {
        nazov: (img && img.getAttribute('alt') || '').trim(),
        href: a ? a.getAttribute('href') || '' : '',
        img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : ''
      };
    }).filter(function (b) { return b.nazov && b.img && b.img.indexOf('data:') !== 0; });
  }

  function nacitaj(hotovo) {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (c && c.v) hotovo(c.v);
    if (c && c.t && (Date.now() - c.t) < 600000) return;
    fetch('/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var v = zoznam(html);
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
      hotovo(v);
    }).catch(function () { hotovo([]); });
  }

  function hodnota(b, klic) {
    var m = b.nazov.match(new RegExp('^\\s*' + klic + '\\s*[:\\-]\\s*(.+)$', 'i'));
    return m ? m[1].trim() : '';
  }

  // kampaňový pás v kategórii
  function kategoria(bannery) {
    if (!/^\/[^/]+\/?$/.test(location.pathname) && !document.body.classList.contains('type-category')) return;
    if (!document.body.classList.contains('type-category')) return;
    if ($('.m3-cat-banner')) return;
    var cesta = location.pathname.replace(/\/+$/, '');
    var nadpis = ($('h1') || {}).textContent || '';
    var b = bannery.filter(function (x) {
      var v = hodnota(x, 'kateg[oó]ria');
      if (!v) return false;
      v = v.replace(/\/+$/, '');
      return v === cesta || v.toLowerCase() === nadpis.trim().toLowerCase();
    })[0];
    if (!b) return;
    var hero = $('.m3-cat-band .m3-wrap') || $('.m3-cat-band');
    if (!hero) return;
    var a = document.createElement('a');
    a.className = 'm3-cat-banner';
    a.href = b.href || '#';
    a.innerHTML = '<img src="' + esc(b.img) + '" alt="' + esc(b.nazov.replace(/^[^:]*:\s*/, '')) + '" loading="lazy">';
    hero.appendChild(a);
  }

  // dlaždica v mega menu a v mobilnom menu
  function menu(bannery) {
    var b = bannery.filter(function (x) { return hodnota(x, 'menu'); })[0];
    if (!b) return;
    var text = hodnota(b, 'menu');
    var uprav = function () {
      $$('.m3m-promo, .mp-promo').forEach(function (p) {
        if (p.getAttribute('data-m3b')) return;
        p.setAttribute('data-m3b', '1');
        if (b.href) p.setAttribute('href', b.href);
        var img = $('img', p);
        if (img) img.src = b.img; else p.insertAdjacentHTML('afterbegin', '<img src="' + esc(b.img) + '" alt="" loading="lazy">');
        var bb = $('b', p);
        if (bb) bb.textContent = text;
      });
    };
    uprav();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(uprav, 150); }).observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    nacitaj(function (b) {
      if (!b.length) return;
      try { kategoria(b); } catch (e) {}
      try { menu(b); } catch (e) {}
      var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { try { kategoria(b); } catch (e) {} }, 200); }).observe(document.body, { childList: true, subtree: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
