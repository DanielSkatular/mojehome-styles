/* =====================================================================
   v3.14 – blog a článok podľa prototypu (blog.html, clanok.html).
   Texty a obrázky sú zo Shoptetu, mení sa len usporiadanie a vzhľad.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  // výpis článkov
  function listing() {
    var wrap = $('#newsWrapper, .news-wrapper'); if (!wrap) return;
    document.body.classList.add('m3-bl');
    var items = $$('.news-item', wrap);
    items.forEach(function (it, i) {
      if (it.getAttribute('data-m3')) return;
      it.setAttribute('data-m3', '1');
      if (i === 0) it.classList.add('m3-feat');
      var a = $('a.title', it); if (!a) return;
      var t = $('.text', it);
      var more = el('span', 'm3-more', (i === 0 ? 'Čítať článok ' : 'Čítať článok ') + ARROW);
      t.appendChild(more);
      // celá karta je odkaz, ako v prototype
      it.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        location.href = a.getAttribute('href');
      });
    });
  }

  // detail článku
  function detail() {
    var d = $('.news-item-detail'); if (!d) return;
    document.body.classList.add('m3-ar');
    if ($('.moje-blog-wrap', d)) document.body.classList.add('m3-ar-own');
  }

  function start() {
    if (document.body.classList.contains('type-posts-listing')) listing();
    if (document.body.classList.contains('type-post')) detail();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
