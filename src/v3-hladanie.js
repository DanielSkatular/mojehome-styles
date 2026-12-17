/* =====================================================================
   v3.16 – výsledky vyhľadávania podľa prototypu (hladat.html).
   Výsledky dodáva Shoptet, mení sa hlavička, návrhy a prázdny stav.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var vysl = function (n) { return n === 1 ? 'výsledok' : (n >= 2 && n <= 4 ? 'výsledky' : 'výsledkov'); };

  function start() {
    if (!document.body.classList.contains('type-search')) return;
    var main = $('#content'); if (!main || $('.m3-sr-head')) return;
    document.body.classList.add('m3-sr');
    var q = '';
    try { q = new URLSearchParams(location.search).get('string') || ''; } catch (e) {}
    var n = $$('#products .product').length;
    var total = txt($('.loadMore__button')) ? null : n;

    // vyhľadávacie pole hore
    var form = el('form', 'm3-sr-form');
    form.setAttribute('role', 'search');
    form.action = location.pathname;
    form.innerHTML =
      '<label class="m3-sr-field">' + LUPA + '<input type="search" name="string" value="' + esc(q) + '" placeholder="Hľadať produkty, značky a kategórie" enterkeyhint="search"></label>' +
      '<button class="m3-sr-go" type="submit">Hľadať</button>';

    var head = el('header', 'm3-sr-head',
      '<h1>Vyhľadávanie</h1>' +
      (q ? '<p class="m3-sr-sub">' + (n ? n + (total === null ? '+ ' : ' ') + vysl(n) + ' pre „' + esc(q) + '“' : 'Pre „' + esc(q) + '“ sme nič nenašli.') + '</p>' : ''));

    var h2 = $('#content > h2'); if (h2) h2.classList.add('m3-hid4');
    main.insertBefore(head, main.firstChild);
    main.insertBefore(form, main.firstChild);

    // „Načítať 24 ďalších“ → rovnaké znenie ako v kategórii; Shoptet text po každom načítaní prepíše
    var premenuj = function () {
      var b = $('.loadMore__button');
      if (b && txt(b) !== 'Zobrazi\u0165 \u010fal\u0161ie produkty') b.textContent = 'Zobrazi\u0165 \u010fal\u0161ie produkty';
    };
    premenuj();
    var lc = $('.listingControls') || main;
    new MutationObserver(function () { premenuj(); }).observe(lc, { childList: true, subtree: true, characterData: true });

    // návrhy (kategórie, značky, články)
    var g = $('.search-results-groups');
    if (g && $('.search-results-group', g)) g.classList.add('m3-sr-also');
    // „Zobraziť všetko (15)“ bolo nalepené pod pilulkami – dáme ho ako poslednú pilulku do riadku
    $$('.search-results-group').forEach(function (sk) {
      var a = $(':scope > .display-results-group', sk), ul = $('ul', sk);
      if (!a || !ul) return;
      // pôvodný odkaz necháme na mieste (Shoptet ho hľadá vedľa zoznamu), len skrytý;
      // naša pilulka naň preklikne
      a.classList.add('m3-sr-all-orig');
      var li = el('li', 'm3-sr-all'), b = el('button', 'display-results-group', txt(a));
      b.type = 'button';
      b.addEventListener('click', function () {
        a.click();
        setTimeout(function () { if (!$('li.no-display', ul)) li.remove(); }, 150);
      });
      li.appendChild(b); ul.appendChild(li);
    });

    // prázdny výsledok
    if (!n) {
      var box = el('div', 'm3-sr-none',
        '<span class="m3-sr-ico">' + LUPA + '</span>' +
        '<div><h2>Nič sme nenašli</h2>' +
        '<ul><li>Skontrolujte, či je slovo napísané správne.</li>' +
        '<li>Skúste všeobecnejšie slovo, napríklad „fľaša“ namiesto „termofľaša 580 ml“.</li>' +
        '<li>Hľadajte podľa značky alebo kategórie.</li></ul></div>');
      var pf = $('#products-found') || main;
      pf.appendChild(box);
      var msg = $('.search-products-heading'); if (msg) msg.classList.add('m3-hid4');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
