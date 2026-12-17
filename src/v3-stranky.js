/* stránkovanie: čísla strán ako v prototype (Shoptet dáva len aktuálnu, ďalšiu a poslednú) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var SIP = {
    l: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    p: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };

  // adresa n-tej strany podľa adresy, ktorú dáva Shoptet
  function adresa(vzor, n) {
    var u = vzor.replace(/strana-\d+\/?/, n > 1 ? 'strana-' + n + '/' : '');
    return u.replace(/\/{2,}$/, '/');
  }

  function cisla(teraz, spolu) {
    var out = [], i;
    var od = Math.max(2, teraz - 1), po = Math.min(spolu - 1, teraz + 1);
    out.push(1);
    if (od > 2) out.push('…');
    for (i = od; i <= po; i++) out.push(i);
    if (po < spolu - 1) out.push('…');
    if (spolu > 1) out.push(spolu);
    return out;
  }

  function prestav(nav) {
    var zoz = $('.pagination__list', nav); if (!zoz) return;
    var cur = $('.pagination__currentPage', nav);
    var posl = $('.pagination__link--last', nav) || $('.pagination__link--next', nav);
    if (!cur || !posl) return;
    var teraz = parseInt((cur.textContent || '1').replace(/\D/g, ''), 10) || 1;
    var vzor = posl.getAttribute('href') || '';
    var m = vzor.match(/strana-(\d+)/);
    var spolu = parseInt((($('.pagination__link--last', nav) || {}).textContent || '').replace(/\D/g, ''), 10) || (m ? parseInt(m[1], 10) : teraz);
    if (spolu < teraz) spolu = teraz;
    var podpis = teraz + '/' + spolu;
    if (nav.getAttribute('data-m3') === podpis && $('.m3-pages', nav) && zoz.classList.contains('m3-hid-list')) return;
    nav.setAttribute('data-m3', podpis);

    var box = $('.m3-pages', nav);
    if (!box) { box = document.createElement('nav'); box.className = 'm3-pages'; box.setAttribute('aria-label', 'Stránkovanie'); nav.appendChild(box); }
    var html = '';
    html += teraz > 1
      ? '<a class="m3-pg-arrow" href="' + adresa(vzor, teraz - 1) + '" aria-label="Predchádzajúca strana">' + SIP.l + '</a>'
      : '<span class="m3-pg-arrow is-off" aria-hidden="true">' + SIP.l + '</span>';
    cisla(teraz, spolu).forEach(function (n) {
      if (n === '…') { html += '<span class="m3-pg-dots">…</span>'; return; }
      html += n === teraz
        ? '<strong class="is-active" aria-current="page">' + n + '</strong>'
        : '<a href="' + adresa(vzor, n) + '">' + n + '</a>';
    });
    html += teraz < spolu
      ? '<a class="m3-pg-arrow" href="' + adresa(vzor, teraz + 1) + '" aria-label="Ďalšia strana">' + SIP.p + '</a>'
      : '<span class="m3-pg-arrow is-off" aria-hidden="true">' + SIP.p + '</span>';
    box.innerHTML = html;
    zoz.classList.add('m3-hid-list');
  }

  function start() { $$('nav.pagination').forEach(prestav); }
  var t;
  function boot() {
    start();
    // nie debounce: pri neustálych zmenách DOM by sa start nespustil nikdy
    new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; start(); }, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
