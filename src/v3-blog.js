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

  // Shoptet skladá ukážku z celého textu, takže sa v nej zopakuje nadnadpis aj názov článku
  function orez(box, nazov) {
    if (!box || !nazov) return;
    var d = box.querySelector('.description') || box;
    var w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), uzol = null;
    while (w.nextNode()) { if (w.currentNode.nodeValue.trim().length > 20) { uzol = w.currentNode; break; } }
    if (!uzol) return;
    var v = uzol.nodeValue, i = v.indexOf(nazov);
    if (i > -1 && i < 160) uzol.nodeValue = v.slice(i + nazov.length).replace(/^[\s:·.,–-]+/, '');
  }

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
      orez(t, txt(a));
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
    sipky(d);
    more(d);
  }

  // predchádzajúci / ďalší článok: šípka podľa smeru, nie podľa poradia
  function sipky(d) {
    var np = $('.next-prev', d); if (!np) return;
    [].slice.call(np.querySelectorAll('a')).forEach(function (a) {
      var t = (a.textContent || '').trim().toLowerCase();
      a.classList.remove('m3-np-prev', 'm3-np-next');
      if (/predch/.test(t)) a.classList.add('m3-np-prev');
      else if (/\u010fal\u0161/.test(t) || /nasleduj/.test(t)) a.classList.add('m3-np-next');
    });
  }

  // "Ďalšie články a tipy" – 3 iné články z výpisu /blog/
  function more(d) {
    if ($('.m3-ar-more')) return;
    var here = location.pathname.replace(/\/+$/, '');
    fetch('/blog/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var items = $$('.news-item', doc).filter(function (it) {
        var a = $('a.title', it) || $('a[href]', it);
        if (!a) return false;
        var h = (a.getAttribute('href') || '').replace(/\/+$/, '');
        return h && h !== here;
      }).slice(0, 3);
      if (!items.length) return;
      var sec = el('section', 'm3-ar-more');
      var inn = el('div', 'm3-ar-more-in');
      var head = el('div', 'm3-ar-more-head',
        '<h2>Ďalšie články a tipy</h2><a class="m3-ar-more-all" href="/blog/">Celý blog ' + ARROW + '</a>');
      var grid = el('div', 'm3-ar-more-grid');
      items.forEach(function (it) {
        var c = it.cloneNode(true);
        c.removeAttribute('data-m3');
        c.classList.remove('m3-feat');
        // lazy-load placeholder -> skutočný obrázok
        $$('img', c).forEach(function (im) {
          var src = im.getAttribute('data-src') || im.getAttribute('data-original');
          if (src) { im.setAttribute('src', src); im.removeAttribute('data-src'); }
          var ss = im.getAttribute('data-srcset');
          if (ss) { im.setAttribute('srcset', ss); im.removeAttribute('data-srcset'); }
          im.removeAttribute('loading');
        });
        var a = $('a.title', c);
        var t = $('.text', c);
        if (t && !$('.m3-more', c)) t.appendChild(el('span', 'm3-more', 'Čítať článok ' + ARROW));
        if (a) c.addEventListener('click', function (e) {
          if (e.target.closest('a')) return;
          location.href = a.getAttribute('href');
        });
        grid.appendChild(c);
      });
      inn.appendChild(head); inn.appendChild(grid); sec.appendChild(inn);
      var host = d.closest('.content-inner') || d.parentNode;
      host.appendChild(sec);
    }).catch(function () {});
  }

  function start() {
    if (document.body.classList.contains('type-posts-listing')) listing();
    if (document.body.classList.contains('type-post')) detail();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
