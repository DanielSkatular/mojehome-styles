/* =====================================================================
   Odložené obrázky na prázdnej šablóne
   Shoptet posiela obrázky s prázdnym SVG v src a skutočnou adresou
   v data-src; dopĺňa ich vlastný skript, ktorý prázdna šablóna neposiela.
   Robíme to teda sami – pri priblížení k oknu (IntersectionObserver),
   aj pre obsah, ktorý dorazí neskôr.
   ===================================================================== */
(function () {
  'use strict';
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  function nacitaj(e) {
    var s = e.getAttribute('data-src'), ss = e.getAttribute('data-srcset');
    if (ss) { e.setAttribute('srcset', ss); e.removeAttribute('data-srcset'); }
    if (s) { e.setAttribute('src', s); e.removeAttribute('data-src'); }
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (z) {
    z.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); nacitaj(x.target); } });
  }, { rootMargin: '800px 0px' }) : null;

  function prejdi(root) {
    if (!blank()) return;
    var uzly = [].slice.call((root || document).querySelectorAll('img[data-src], img[data-srcset], source[data-srcset]'));
    uzly.forEach(function (e) {
      if (io && e.tagName === 'IMG') io.observe(e); else nacitaj(e);
    });
  }

  function start() {
    if (!blank()) return;
    prejdi(document);
    // obsah pribúda aj neskôr (naša vrstva, vysúvací košík, filtre)
    new MutationObserver(function (zmeny) {
      zmeny.forEach(function (z) {
        [].slice.call(z.addedNodes).forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches && n.matches('img[data-src], img[data-srcset], source[data-srcset]')) {
            if (io && n.tagName === 'IMG') io.observe(n); else nacitaj(n);
          } else if (n.querySelectorAll) prejdi(n);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
    // niektoré obrázky prestavuje naša vrstva (náhľady galérie, pásy výhod),
    // takže po nej ešte raz prejdeme stránku
    [1200, 3000, 6000].forEach(function (ms) { setTimeout(function () { prejdi(document); }, ms); });
    addEventListener('load', function () { prejdi(document); });
    // istota pri tlači – vtedy chceme všetky obrázky načítané
    addEventListener('beforeprint', function () {
      [].slice.call(document.querySelectorAll('img[data-src], img[data-srcset], source[data-srcset]')).forEach(nacitaj);
    });
  }

  // trieda m3-blank pribúda až v v3-ready.js, ktorý beží po nás – počkáme na ňu
  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
