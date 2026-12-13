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
      karty.push({ href: a.getAttribute('href'), img: img.getAttribute('data-src') || img.getAttribute('src'), znacka: zn[0], nazov: zn[1] });
      spotreba.push(blok);
      if (nadpis) spotreba.push(nadpis);
      // „Kliknite na obrázok…“ hneď za blokom
      var d = blok.nextElementSibling;
      if (d && NAVOD.test(txt(d))) spotreba.push(d);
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
