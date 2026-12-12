/* =====================================================================
   v3.15 – obsahové stránky (type-page) podľa prototypu.
   Pri dlhých dokumentoch sa vľavo vyskladá obsah z nadpisov (lg-toc).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  function slug(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'cast';
  }

  function start() {
    var art = $('article.pageArticleDetail'); if (!art || art.getAttribute('data-m3')) return;
    art.setAttribute('data-m3', '1');
    document.body.classList.add('m3-pg');
    var head = $('header', art); if (head) head.classList.add('m3-pg-head');
    var body = $('[itemprop="about"]', art) || art;
    body.classList.add('m3-pg-body');

    // dlhý dokument: obsah vľavo
    var hs = $$('h2', body).filter(function (h) { return txt(h).length > 1; });
    if (hs.length < 4) return;
    var grid = el('div', 'm3-lg-grid');
    body.parentNode.insertBefore(grid, body);
    var toc = el('nav', 'm3-toc', '<b>Obsah</b>');
    grid.appendChild(toc);
    grid.appendChild(body);
    var used = {};
    hs.forEach(function (h, i) {
      var id = h.id;
      if (!id) { id = slug(txt(h)); if (used[id]) id += '-' + i; used[id] = 1; h.id = id; }
      var a = document.createElement('a');
      a.href = '#' + id;
      a.innerHTML = '<span>' + (i + 1) + '.</span>' + txt(h);
      toc.appendChild(a);
    });
    // zvýraznenie práve čítanej časti
    try {
      var links = $$('a', toc);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-90px 0px -70% 0px' });
      hs.forEach(function (h) { io.observe(h); });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
