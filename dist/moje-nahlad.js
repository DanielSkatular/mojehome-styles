/* Moje – náhľad nového dizajnu na ostrom webe.
   Bez príznaku nerobí nič: zákazník vidí pôvodný web.
   Zapnutie: ?moje=v3   Vypnutie: ?moje=0
   Príznak sa drží v cookie moje_v3 (1 rok, len tento prehliadač). */
(function () {
  'use strict';
  var HASH = 'd725fd282bb5cb5cadc9ee1cba827214d442bdcf';
  var ZAKLAD = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@' + HASH + '/dist/';
  var q = location.search || '';
  try {
    if (/[?&]moje=v3\b/.test(q)) document.cookie = 'moje_v3=1;path=/;max-age=31536000;samesite=lax';
    if (/[?&]moje=0\b/.test(q)) document.cookie = 'moje_v3=0;path=/;max-age=0;samesite=lax';
  } catch (e) {}
  if (!/(?:^|;\s*)moje_v3=1/.test(document.cookie || '')) return;

  var h = document.head || document.documentElement;
  function css(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; h.appendChild(l); }

  css('https://use.typekit.net/wpj0cmb.css');
  css('/user/documents/upload/Fonts/moje-neulis.css');
  css('/user/documents/upload/Fonts/moje-neulis-alt.css');
  css(ZAKLAD + 'moje-v3.min.css');

  var s = document.createElement('script');
  s.src = ZAKLAD + 'moje-v3.js';
  s.defer = true;
  h.appendChild(s);

  document.documentElement.classList.add('m3-nahlad');
})();
