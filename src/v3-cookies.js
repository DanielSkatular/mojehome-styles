/* cookies lišta a nastavenia: vzhľad a texty ako v prototype (vstavaná lišta Shoptetu) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var TXT = 'Používame nevyhnutné cookies, aby web fungoval. S vaším súhlasom aj analytické a marketingové, aby sme web zlepšovali a ukazovali vám ponuky, ktoré vás zaujímajú. <a href="/podmienky-ochrany-osobnych-udajov/">Viac o cookies</a>';

  function lista() {
    var c = $('.siteCookies'); if (!c || c.getAttribute('data-m3') === '1') return;
    c.setAttribute('data-m3', '1');
    var t = $('.siteCookies__text', c);
    if (t) {
      t.innerHTML = TXT;
      var h = document.createElement('b');
      h.className = 'm3-ck-h';
      h.textContent = 'Cookies na lepší nákup';
      t.parentNode.insertBefore(h, t);
    }
    $$('.siteCookies__button', c).forEach(function (b) {
      var v = b.getAttribute('value');
      if (v === 'all') { b.textContent = 'Prijať všetky'; b.classList.add('m3-ck-all'); }
      if (v === 'reject') { b.textContent = 'Iba nevyhnutné'; b.classList.add('m3-ck-none'); }
    });
    var nas = $('.js-cookies-settings', c);
    var bw = $('.siteCookies__buttonWrap', c);
    if (nas) {
      nas.textContent = 'Nastavenia';
      nas.classList.add('m3-ck-set');
      if (bw) bw.appendChild(nas);
    }
  }

  // odkaz „Nastavenia cookies“ v pätičke otvorí dialóg aj po udelení súhlasu
  function otvor() {
    var b = $('.js-cookies-settings');
    if (b) { b.click(); return; }
    // Shoptet lištu po udelení súhlasu nevykresľuje – súhlas zmažeme a stránku načítame znova
    var host = location.hostname;
    ['/', location.pathname].forEach(function (cesta) {
      ['', host, '.' + host].forEach(function (dom) {
        document.cookie = 'CookiesConsent=; Max-Age=0; path=' + cesta + (dom ? '; domain=' + dom : '');
      });
    });
    location.hash = 'nastavenia-cookies';
    location.reload();
  }

  // po návrate otvoríme rovno nastavenia
  function hash() {
    if (location.hash !== '#nastavenia-cookies') return;
    var b = $('.js-cookies-settings'); if (!b) return;
    history.replaceState(null, '', location.pathname + location.search);
    setTimeout(function () { b.click(); }, 150);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.m3-cookies');
    if (!b) return;
    e.preventDefault();
    otvor();
  }, true);

  function start() { lista(); hash(); }
  var t;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
  window.MojeCookies = { open: otvor };
})();
