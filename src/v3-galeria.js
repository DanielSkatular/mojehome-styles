/* =====================================================================
   Galéria produktu na prázdnej šablóne
   Bez Shoptetových skriptov vedie klik na náhľad priamo na súbor obrázka.
   Preklikávanie náhľadov a zväčšenie teda riešime sami.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }
  function orig(u) { return String(u || '').replace('/shop/big/', '/shop/orig/'); }

  function lupa(src, alt) {
    var w = document.createElement('div');
    w.className = 'm3-win m3-win--foto';
    w.innerHTML = '<div class="m3-win-box m3-win-box--foto" role="dialog" aria-modal="true">' +
      '<button type="button" class="m3-win-x" aria-label="Zavrieť">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<img src="' + src + '" alt="' + (alt || '').replace(/"/g, '&quot;') + '">';
    document.body.appendChild(w);
    document.documentElement.classList.add('m3-win-open');
    var zavri = function () {
      w.remove();
      document.documentElement.classList.remove('m3-win-open');
      document.removeEventListener('keydown', klaves);
    };
    function klaves(e) { if (e.key === 'Escape') zavri(); }
    w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('.m3-win-x')) zavri(); });
    document.addEventListener('keydown', klaves);
  }

  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var mini = e.target.closest && e.target.closest('a.p-thumbnail');
    if (mini) {
      var velky = mini.getAttribute('href');
      var hlavnyA = $('a.p-main-image'), hlavnyImg = hlavnyA && $('img', hlavnyA);
      if (!velky || !hlavnyImg) return;
      e.preventDefault();
      hlavnyImg.setAttribute('src', velky);
      hlavnyImg.removeAttribute('srcset');
      hlavnyA.setAttribute('href', velky);
      hlavnyA.setAttribute('data-href', orig(velky));
      var alt = $('img', mini) && $('img', mini).getAttribute('alt');
      if (alt) { hlavnyImg.setAttribute('alt', alt); hlavnyA.setAttribute('data-alt', alt); }
      $$('a.p-thumbnail').forEach(function (t) { t.classList.toggle('highlighted', t === mini); });
      return;
    }
    var hlavny = e.target.closest && e.target.closest('a.p-main-image');
    if (hlavny) {
      e.preventDefault();
      lupa(hlavny.getAttribute('data-href') || hlavny.getAttribute('href'), hlavny.getAttribute('data-alt'));
    }
  });
})();
