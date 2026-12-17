/* =====================================================================
   Stránka Obľúbené (doplnok dkLab) – rozloženie podľa prototypu.
   Doplnok vykreslí svoj zoznam do #dkLabFavPageWrapper v štandardnom
   značkovaní Shoptetu. My z neho vezmeme adresy produktov, dotiahneme
   detaily a vykreslíme naše karty; pôvodný zoznam ostáva skrytý, aby
   zostali funkčné jeho tlačidlá (mazanie, nákup).
   ===================================================================== */
(function () {
  'use strict';
  function sirkaOkna() {
    document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px');
  }
  sirkaOkna();
  addEventListener('resize', sirkaOkna);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function txt(e) { return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }

  function polozky() {
    return $$('#dkLabFavPageProductsContainer .product .p').map(function (p) {
      var a = $('a.name', p) || $('a.image', p);
      if (!a) return null;
      var u = a.getAttribute('href') || '';
      try { u = new URL(u, location.origin).pathname; } catch (e) {}
      return { url: u, zmaz: $('.dkLabFavDeleteBtn', p), kup: $('button.btn-cart', p) };
    }).filter(Boolean);
  }

  function hlavicka(pocet, suma, M) {
    var head = $('.m3-pg-head'); if (!head) return;
    head.classList.add('m3-fav-head');
    var lead = $('.m3-pg-lead', head);
    // nadpis a riadok s počtom patria k sebe vľavo, tlačidlá vpravo
    if (!$('.m3-fav-title', head)) {
      var ttl = document.createElement('div');
      ttl.className = 'm3-fav-title';
      head.insertBefore(ttl, head.firstChild);
      var h1 = $('h1', head); if (h1) ttl.appendChild(h1);
      if (lead) ttl.appendChild(lead);
    }
    var slovo = pocet === 1 ? 'produkt' : (pocet < 5 ? 'produkty' : 'produktov');
    var text = pocet ? pocet + ' ' + slovo + (suma ? ' · spolu ' + M.eur(suma) : '') : '';
    if (lead) { if (text) lead.textContent = text; else lead.remove(); }
    if (!pocet || $('.m3-fav-acts', head)) return;
    var box = document.createElement('div');
    box.className = 'm3-fav-acts';
    box.innerHTML = '<button type="button" class="m3-btn m3-btn--ghost" data-fav="zmazat">Vymazať zoznam</button>' +
      '<button type="button" class="m3-btn m3-btn--primary" data-fav="kosik">Pridať všetko do košíka</button>';
    head.appendChild(box);
  }

  var SRDCE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/></svg>';

  /* prázdny zoznam – ako v prototype */
  function prazdne(host, pred) {
    if ($('.m3-fav-empty')) return;
    var box = document.createElement('div');
    box.className = 'm3-fav-empty';
    box.innerHTML = '<span class="m3-fav-empty-ico">' + SRDCE + '</span>' +
      '<h2 class="m3-display">Zatiaľ tu nič nemáte</h2>' +
      '<p>Kliknite na srdiečko pri produkte a uložte si ho sem na neskôr.</p>' +
      '<a class="m3-btn m3-btn--primary" href="/e-shop/">Pozrieť produkty <span aria-hidden="true">→</span></a>';
    host.insertBefore(box, pred || null);
  }

  function odporucame(main, M) {
    if ($('#m3-fav-tip')) return;
    var sec = document.createElement('section');
    sec.className = 'm3-ad-section m3-fav-tip';
    sec.id = 'm3-fav-tip';
    sec.innerHTML = '<div class="m3-wrap"><h2 class="m3-ad-title">Mohlo by sa vám páčiť</h2><div class="m3-ad-grid" data-carousel></div></div>';
    main.appendChild(sec);
    M.listing('/akciova-ponuka/', 'Akcia').then(function (l) {
      var g = $('.m3-ad-grid', sec);
      if (!l || !l.length) { sec.remove(); return; }
      var zor = l.slice().sort(function (a, b) { return (b.old ? 1 : 0) - (a.old ? 1 : 0); });
      zor.forEach(function (p) { p.catUrl = '/akciova-ponuka/'; });
      g.innerHTML = zor.slice(0, 5).map(function (p) { return M.adCard(p); }).join('');
      if (M.carousels) M.carousels(sec);
    }).catch(function () { sec.remove(); });
  }

  function prestav() {
    var wrap = $('#dkLabFavPageWrapper'); if (!wrap || wrap.getAttribute('data-m3')) return;
    var M = window.MojeHome;
    if (!M || !M.detail) { if (!wrap.m3cakam) { wrap.m3cakam = 1; window.M3home(function () { wrap.m3cakam = 0; prestav(); }); } return; }
    var it = polozky();
    wrap.setAttribute('data-m3', '1');
    document.body.classList.add('m3-fav-page');

    var host = wrap.parentNode;
    var grid = document.createElement('div');
    grid.className = 'm3-products m3-fav-grid';
    host.insertBefore(grid, wrap);

    var pozn = document.createElement('p');
    pozn.className = 'm3-fav-note';
    pozn.innerHTML = 'Obľúbené sa ukladajú v tomto prehliadači. Po <a href="/login/">prihlásení</a> ich uvidíte na každom zariadení.';
    host.insertBefore(pozn, wrap.nextSibling);

    if (!it.length) {
      grid.remove();
      hlavicka(0, 0, M);
      prazdne(host, pozn);
      odporucame(host, M);
      return;
    }

    Promise.all(it.map(function (x) { return M.detail(x.url).catch(function () { return null; }); })).then(function (ps) {
      var suma = 0, ok = [];
      ps.forEach(function (p, i) { if (p) { p.m3zdroj = it[i]; suma += (p.price || 0); ok.push(p); } });
      if (!ok.length) { grid.remove(); return; }
      grid.innerHTML = ok.map(function (p) { return M.adCard(p); }).join('');
      $$('.m3-ad-card', grid).forEach(function (c, i) { c.setAttribute('data-fav-url', ok[i].url); });
      hlavicka(ok.length, suma, M);
      odporucame(host, M);
    });

    // tlačidlá hlavičky posielajú kliknutia na pôvodné prvky doplnku
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fav]'); if (!b) return;
      e.preventDefault();
      var zoz = polozky();
      if (b.getAttribute('data-fav') === 'kosik') {
        zoz.forEach(function (x, i) { if (x.kup) setTimeout(function () { x.kup.click(); }, i * 350); });
        return;
      }
      if (!confirm('Naozaj vymazať celý zoznam obľúbených?')) return;
      zoz.forEach(function (x, i) { if (x.zmaz) setTimeout(function () { x.zmaz.click(); }, i * 250); });
      setTimeout(function () { location.reload(); }, zoz.length * 250 + 1200);
    });
  }

  function start() {
    if (!/\bin-oblubene\b|\bin-oblibene\b/.test(document.body.className)) return;
    if ($('#dkLabFavPageWrapper')) { prestav(); return; }
    var mo = new MutationObserver(function () { if ($('#dkLabFavPageWrapper')) { mo.disconnect(); prestav(); } });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); prestav(); }, 8000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
