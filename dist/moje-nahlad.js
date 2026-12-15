/* Moje – náhľad nového dizajnu na ostrom webe.
   Bez príznaku nerobí nič: zákazník vidí pôvodný web.

   ?moje=v3   zapne náhľad, vypne Carbon a custom.css a doplní CSS Classicu
              (stav po odstránení Carbonu = Classic + náš dizajn)
   ?moje=v3b  to isté, ale bez CSS Classicu (simuluje blank mode = iba náš dizajn)
   ?moje=v3c  zapne náhľad, Carbon ponechá (na porovnanie)
   ?moje=0    vypne náhľad

   Príznak sa drží v cookie moje_v3, len v tomto prehliadači. */
(function () {
  'use strict';
  var HASH = 'ed012449da3c7e599c78de7115ea19516fb2f1ff';
  var ZAKLAD = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@' + HASH + '/dist/';
  var FONTY = '/user/documents/upload/Fonts/Neulis/';
  var q = location.search || '';

  function nastav(v) {
    try { document.cookie = 'moje_v3=' + v + ';path=/;max-age=' + (v ? 31536000 : 0) + ';samesite=lax'; } catch (e) {}
  }
  if (/[?&]moje=v3c\b/.test(q)) nastav('2');
  else if (/[?&]moje=v3b\b/.test(q)) nastav('3');
  else if (/[?&]moje=v3\b/.test(q)) nastav('1');
  else if (/[?&]moje=0\b/.test(q)) nastav('');

  var stav = (document.cookie || '').match(/(?:^|;\s*)moje_v3=([123])/);
  if (!stav) return;
  var bezCarbonu = stav[1] === '1' || stav[1] === '3';
  var sClassicom = stav[1] === '1';

  /* zber chýb pre ladenie náhľadu */
  window.__m3err = [];
  window.addEventListener('error', function (e) {
    window.__m3err.push({ sprava: e.message, zdroj: (e.filename || '').split('/').pop(), riadok: e.lineno, stlpec: e.colno,
      stopa: (e.error && e.error.stack ? String(e.error.stack) : '').slice(0, 500) });
  });

  var h = document.head || document.documentElement;
  function css(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; h.appendChild(l); }

  /* Shoptet beží v režime blank-mode: vlastné CSS šablóny Classic sa nenačítava,
     nahrádza ho Carbon. Na náhľad ho teda musíme doložiť sami. */
  var CLASSIC = [
    'https://cdn.myshoptet.com/prj/dist/master/shop/dist/font-shoptet-11.css.62c94c7785ff2cea73b2.css',
    'https://cdn.myshoptet.com/prj/dist/master/shop/dist/main-11.less.a5b6130dbfbdd2f3e708.css',
    'https://cdn.myshoptet.com/prj/dist/master/shop/dist/flags-extra-simple-11.less.1892d7dce1b8bc0e4bd2.css'
  ];

  /* stará vrstva preč, nech je vidno čistý Classic + náš dizajn */
  if (bezCarbonu) {
    var preplach = function () {
      var i, uzly = h.querySelectorAll('link[rel="stylesheet"]');
      for (i = 0; i < uzly.length; i++) {
        var hr = uzly[i].getAttribute('href') || '';
        if (/tomashlad|carbon|custom\.css/i.test(hr)) uzly[i].parentNode.removeChild(uzly[i]);
      }
      var bloky = h.querySelectorAll('style');
      for (i = 0; i < bloky.length; i++) {
        if (/#productsTop\.products-inline|shoptak|--color-primary/i.test(bloky[i].textContent || '')) bloky[i].parentNode.removeChild(bloky[i]);
      }
      if (document.body) document.body.classList.remove('shoptak-carbon');
    };
    preplach();
    document.addEventListener('DOMContentLoaded', preplach);
    window.addEventListener('load', preplach);
  }

  if (sClassicom) for (var k = 0; k < CLASSIC.length; k++) css(CLASSIC[k]);

  css('https://use.typekit.net/wpj0cmb.css');
  css(FONTY + 'moje-neulis.css');
  css(FONTY + 'moje-neulis-alt.css');
  css(ZAKLAD + 'moje-v3.min.css');

  var s = document.createElement('script');
  s.src = ZAKLAD + 'moje-v3.js';
  s.crossOrigin = 'anonymous';
  s.defer = true;
  h.appendChild(s);

  document.documentElement.classList.add('m3-nahlad');
  if (!sClassicom && bezCarbonu) document.documentElement.classList.add('m3-blank');
})();
