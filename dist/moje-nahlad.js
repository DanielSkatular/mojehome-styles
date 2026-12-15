/* Moje – náhľad nového dizajnu na ostrom webe.
   Bez príznaku nerobí nič: zákazník vidí pôvodný web.

   ?moje=v3   zapne náhľad a zároveň vypne vrstvu Carbon a custom.css
              (ukazuje stav, aký bude po odstránení Carbonu)
   ?moje=v3c  zapne náhľad, Carbon ponechá (na porovnanie)
   ?moje=0    vypne náhľad

   Príznak sa drží v cookie moje_v3, len v tomto prehliadači. */
(function () {
  'use strict';
  var HASH = 'd725fd282bb5cb5cadc9ee1cba827214d442bdcf';
  var ZAKLAD = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@' + HASH + '/dist/';
  var FONTY = '/user/documents/upload/Fonts/Neulis/';
  var q = location.search || '';

  function nastav(v) {
    try { document.cookie = 'moje_v3=' + v + ';path=/;max-age=' + (v ? 31536000 : 0) + ';samesite=lax'; } catch (e) {}
  }
  if (/[?&]moje=v3c\b/.test(q)) nastav('2');
  else if (/[?&]moje=v3\b/.test(q)) nastav('1');
  else if (/[?&]moje=0\b/.test(q)) nastav('');

  var stav = (document.cookie || '').match(/(?:^|;\s*)moje_v3=([12])/);
  if (!stav) return;
  var bezCarbonu = stav[1] === '1';

  var h = document.head || document.documentElement;
  function css(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; h.appendChild(l); }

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

  css('https://use.typekit.net/wpj0cmb.css');
  css(FONTY + 'moje-neulis.css');
  css(FONTY + 'moje-neulis-alt.css');
  css(ZAKLAD + 'moje-v3.min.css');

  var s = document.createElement('script');
  s.src = ZAKLAD + 'moje-v3.js';
  s.defer = true;
  h.appendChild(s);

  document.documentElement.classList.add('m3-nahlad');
})();
