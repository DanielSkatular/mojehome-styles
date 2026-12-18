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
    // nadpis a úvodný text podľa prototypu (blog.html)
    var h1 = $('.content-inner h1, #content h1');
    if (h1 && !$('.m3-bl-lead')) {
      if (/^blog$/i.test(txt(h1))) h1.textContent = 'Tipy, pr\u00edbehy a in\u0161pir\u00e1cie';
      h1.insertAdjacentElement('afterend', el('p', 'm3-bl-lead',
        'Recepty od kuch\u00e1rov a priate\u013eov Moje, tipy na materi\u00e1ly a pr\u00edbehy z kuchyne aj z ciest.'));
    }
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
    hlavicka(d);
    recept(d);
    produkty(d);
    sipky(d);
    more(d);
  }

  /* hlavička podľa prototypu (clanok.html): nadradená sekcia s dátumom, nadpis,
     perex a hlavná fotka článku (berieme ju z og:image, Shoptet ju v detaile nevypisuje) */
  function hlavicka(d) {
    var text = $('.text', d); if (!text || $('.m3-ar-head')) return;
    var h1 = $('h1', d); if (!h1) return;
    var cas = $('time', d);
    var sek = $$('.breadcrumbs a, .breadcrumbs-wrapper a').map(txt).filter(function (t) { return t && !/^domov$/i.test(t); })[0] || 'Blog';
    var datum = txt(cas);
    var head = el('header', 'm3-ar-head', '<span class="m3-ar-eyebrow">' + sek + (datum ? ' \u00b7 ' + datum : '') + '</span>');
    h1.parentNode.insertBefore(head, h1);
    head.appendChild(h1);
    if (cas) cas.classList.add('m3-hid2');
    // perex = prvý dlhší odstavec článku
    var prvy = $$('p', text).filter(function (p) { return txt(p).length > 60 && !$('img', p); })[0];
    if (prvy) { prvy.classList.add('m3-ar-perex'); head.appendChild(prvy); }
    // hlavná fotka
    var og = document.querySelector('meta[property="og:image"]');
    var url = og && og.getAttribute('content');
    if (url && !$('.m3-ar-hero')) {
      var prvyObr = $('img', text);
      var rovnaka = prvyObr && (prvyObr.getAttribute('src') || '').split('/').pop() === url.split('/').pop();
      if (rovnaka) prvyObr.closest('p, figure, div') && prvyObr.closest('p, figure, div').classList.add('m3-hid2');
      var fig = el('figure', 'm3-ar-hero', '<img src="' + url + '" alt="" loading="eager">');
      head.parentNode.insertBefore(fig, head.nextSibling);
    }
  }

  /* recept: ingrediencie do bočnej karty, postup vedľa (prototyp má dva stĺpce) */
  function recept(d) {
    var text = $('.text', d); if (!text || $('.m3-ar-body')) return;
    var hi = $$('h2', text).filter(function (h) { return /ingredien|suroviny|budete potrebova/i.test(txt(h)); })[0];
    var hp = $$('h2', text).filter(function (h) { return /^postup|pr\u00edprava|ako na to/i.test(txt(h)); })[0];
    if (!hi || !hp) return;
    var body = el('div', 'm3-ar-body');
    var aside = el('aside', 'm3-ar-ingr');
    var kroky = el('div', 'm3-ar-steps');
    text.insertBefore(body, hi);
    body.appendChild(aside);
    body.appendChild(kroky);
    // ingrediencie: nadpis a všetko až po nadpis Postup
    var n = hi;
    while (n && n !== hp) { var d2 = n; n = n.nextElementSibling; aside.appendChild(d2); }
    var tlac = el('button', 'm3-btn m3-btn--g m3-ar-print', 'Vytla\u010di\u0165 recept');
    tlac.type = 'button';
    tlac.addEventListener('click', function () { window.print(); });
    aside.appendChild(tlac);
    // postup: nadpis a kroky až po ďalší H2
    n = hp;
    while (n) {
      var dalsi = n.nextElementSibling;
      kroky.appendChild(n);
      if (dalsi && dalsi.tagName === 'H2') break;
      n = dalsi;
    }
    // číslované kroky ako v prototype: číslo vľavo, text vpravo
    var ol = el('ol', 'm3-ar-ol');
    $$('h3', kroky).forEach(function (h3) {
      var t = txt(h3), m = t.match(/^(\d+)[.)]\s*(.*)$/);
      var li = el('li', null, '<span class="m3-ar-num">' + (m ? m[1] : '•') + '</span>');
      var box = el('div', 'm3-ar-krok', '');
      var nad = el('h3', null, m ? m[2] : t);
      box.appendChild(nad);
      var x = h3.nextElementSibling;
      while (x && x.tagName !== 'H3' && x.tagName !== 'H2') { var y = x; x = x.nextElementSibling; box.appendChild(y); }
      li.appendChild(box);
      ol.appendChild(li);
      h3.remove();
    });
    if (ol.children.length) kroky.appendChild(ol);
  }

  /* produkty k receptu: článok odkazuje na kategóriu, z nej vyskladáme karty
     ako v prototype ("Pomocníci k receptu") */
  function produkty(d) {
    var text = $('.text', d); if (!text || $('.m3-ar-prod')) return;
    var h2 = $$('h2', text).filter(function (h) { return /odpor\u00fa\u010dan\u00e9 produkty|produkty z receptu|pom\u00f4cky k/i.test(txt(h)); })[0];
    if (!h2) return;
    var blok = [], n = h2;
    while (n) { blok.push(n); n = n.nextElementSibling; }
    var odkazy = [];
    blok.forEach(function (x) {
      $$('a[href^="/"]', x).forEach(function (a) {
        var h = a.getAttribute('href') || '';
        if (!/\/blog\/|\/klient\/|\.(jpg|png|webp)$/i.test(h) && odkazy.indexOf(h) < 0) odkazy.push(h);
      });
    });
    if (!odkazy.length) return;
    var sec = el('section', 'm3-ad-section m3-ar-prod');
    sec.innerHTML = '<div class="m3-wrap"><div class="m3-ad-head"><h2 class="m3-ad-title">Pomocn\u00edci k receptu</h2>' +
      '<p class="m3-ad-lead">S t\u00fdmito vecami sa recept pripravuje naj\u013eah\u0161ie.</p></div>' +
      '<div class="m3-ad-grid" data-carousel></div></div>';
    sec.hidden = true;
    d.parentNode.insertBefore(sec, d.nextSibling);
    window.M3home(function (M) {
      // odkazov býva viac (starý banner, odkaz v texte) – berieme prvý, ktorý naozaj vráti produkty
      var skus = function (i) {
        if (i >= odkazy.length) return Promise.resolve([]);
        return M.listing(odkazy[i], '').then(function (l) { return (l && l.length >= 3) ? l : skus(i + 1); });
      };
      skus(0).then(function (l) {
        var out = (l || []).slice(0, 8);
        if (!out.length) { sec.remove(); return; }
        blok.forEach(function (x) { x.classList.add('m3-hid2'); });
        $('.m3-ad-grid', sec).innerHTML = out.map(function (p) { return M.adCard(p); }).join('');
        sec.hidden = false;
        if (M.carousels) M.carousels(sec);
      }).catch(function () { sec.remove(); });
    });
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
