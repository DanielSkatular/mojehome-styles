
/* =====================================================================
   v3.34 – stránka O nás podľa prototypu (o-nas.html)
   Obsah (texty a fotky) je v administrácii, tu je len poskladanie:
   omrvinky a nadpis do hero, značky zo Shoptetu, ikona Instagramu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var IG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>';

  // šírka bez posuvníka pre celošírkové pásy
  function vw() {
    document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px');
  }

  function hero(root) {
    var sec = $('.m3-ab-hero', root);
    var h = $('.m3-ab-hero .m3-ab-wrap', root) || sec;
    if (!h) return;
    if (sec && !$('.m3-ab-loop', sec)) {
      var lo = document.createElement('span');
      lo.className = 'm3-ab-loop';
      lo.setAttribute('aria-hidden', 'true');
      sec.insertBefore(lo, sec.firstChild);
    }
    var crumbs = $('.breadcrumbs-wrapper') || $('.breadcrumbs');
    if (crumbs && !h.contains(crumbs)) h.insertBefore(crumbs, h.firstChild);
    // nadpis stránky zo Shoptetu dostane titulok z obsahu, aby bol na stránke jeden h1
    var ph = $('.m3-ab-h1', root), h1 = $('.m3-pg-head h1') || $('article.pageArticleDetail h1');
    if (ph && h1) {
      h1.innerHTML = ph.innerHTML;
      h1.className = 'm3-ab-h1';
      ph.parentNode.replaceChild(h1, ph);
    }
  }

  function brands(root) {
    var box = $('#m3-ab-brands', root); if (!box || box.children.length) return;
    var seen = {}, html = '';
    $$('#navigation li.nav-manufacturers ul > li > a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var last = a.querySelector('span:last-child');
      var name = ((last ? last.textContent : a.textContent) || '').replace(/\s+/g, ' ').trim();
      if (!href || /\/znacka\/?$/.test(href) || seen[href]) return;
      seen[href] = 1;
      var img = $('img', a), src = img && (img.getAttribute('data-src') || img.getAttribute('src'));
      html += '<a href="' + esc(href) + '">' + (src ? '<img src="' + esc(src) + '" alt="' + esc(name) + '" loading="lazy" decoding="async">' : '<b>' + esc(name) + '</b>') + '</a>';
    });
    if (html) box.innerHTML = html; else box.remove();
  }

  function start() {
    var root = $('.m3-ab'); if (!root || root.getAttribute('data-m3')) return;
    root.setAttribute('data-m3', '1');
    document.body.classList.add('m3-about');
    vw();
    window.addEventListener('resize', vw);
    hero(root);
    brands(root);
    var cta = $('.m3-ab-cta', root);
    if (cta && !$('.m3-ab-swoosh', cta)) {
      var sw = document.createElement('span');
      sw.className = 'm3-ab-swoosh';
      sw.setAttribute('aria-hidden', 'true');
      cta.insertBefore(sw, cta.firstChild);
    }
    $$('.m3-ab-ig', root).forEach(function (a) { if (!$('svg', a)) a.insertAdjacentHTML('afterbegin', IG); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
