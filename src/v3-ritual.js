
/* =====================================================================
   v3.44 – stránky Rituály (prehľad) a detail rituálu
   Obsah je v administrácii: prehľad má karty rituálov, detail má fotku,
   text a odkazy na produkty. Produktové karty (ceny, dostupnosť, do košíka)
   dopĺňa živými údajmi zo Shoptetu window.MojeHome.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function products(host) {
    var M = window.MojeHome;
    if (!M || !M.detail) { if (!host.m3cakam) { host.m3cakam = 1; window.M3home(function () { products(host); }); } return; }
    var links = $$('a[href]', host).filter(function (a) { return /^\//.test(a.getAttribute('href') || ''); });
    if (!links.length) return;
    var refs = links.map(function (a) { return [a.getAttribute('href'), txt(a)]; });
    var grid = document.createElement('div');
    grid.className = 'm3-rd-grid m3-products m3-products--4';
    host.parentNode.insertBefore(grid, host.nextSibling);
    host.style.display = 'none';
    Promise.all(refs.map(function (r) { return M.detail(r[0], r[1]); })).then(function (ps) {
      var seen = {};
      var ok = ps.filter(function (p) { if (!p || seen[p.url]) return false; seen[p.url] = 1; return true; });
      if (!ok.length) { host.style.display = ''; grid.remove(); return; }
      grid.innerHTML = ok.map(function (p) { return M.adCard(p); }).join('');
    });
  }

  function vw() { document.documentElement.style.setProperty('--m3-vw', document.documentElement.clientWidth + 'px'); }

  function hero(root) {
    var h = $('.m3-rt-hero .m3-rt-wrap', root) || $('.m3-rt-hero', root);
    if (!h) return;
    var crumbs = $('.breadcrumbs-wrapper') || $('.breadcrumbs');
    if (crumbs && !h.contains(crumbs)) h.insertBefore(crumbs, h.firstChild);
    var ph = $('.m3-rt-h1', root), h1 = $('.m3-pg-head h1') || $('article.pageArticleDetail h1');
    if (ph && h1) { h1.innerHTML = ph.innerHTML; h1.className = 'm3-rt-h1'; ph.parentNode.replaceChild(h1, ph); }
    otazkaACta(root);
    vw();
    window.addEventListener('resize', vw);
  }

  // prehľad rituálov: otázka na vlastnom riadku + tlačidlo ako v prototype
  function otazkaACta(root) {
    var copy = $('.m3-rt-copy', root); if (!copy || $('.m3-rt-q', copy)) return;
    var p = [].slice.call(copy.querySelectorAll('p')).filter(function (x) { return !x.classList.contains('m3-rt-h1'); }).pop();
    if (p) {
      var st = p.querySelector('strong');
      if (st && !st.previousElementSibling && p.lastElementChild === st) {
        var q = document.createElement('p');
        q.className = 'm3-rt-q';
        q.innerHTML = st.innerHTML;
        st.remove();
        p.innerHTML = p.innerHTML.replace(/\s+$/, '');
        p.parentNode.insertBefore(q, p.nextSibling);
      }
    }
    if (!$('.m3-rt-cta', copy)) {
      var a = document.createElement('a');
      a.className = 'm3-rt-cta m3-btn m3-btn--primary';
      a.href = '#m3-rt-karty';
      a.innerHTML = 'Objavi\u0165 ritu\u00e1ly <span aria-hidden="true">\u2193</span>';
      a.addEventListener('click', function (e) {
        var ciel = document.querySelector('.m3-rt-cards, .m3-rt-grid, .m3-rt-list') || document.querySelectorAll('.m3-rt a[href*="ritual"]')[0];
        if (ciel) { e.preventDefault(); ciel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      copy.appendChild(a);
    }
  }

  function start() {
    var rt = $('.m3-rt'), rd = $('.m3-rd');
    if (rt || rd) hero(rt || rd);
    if (rt) document.body.classList.add('m3-rtp');
    if (rd) document.body.classList.add('m3-rdp');
    if (rd) $$('.m3-rd-prods', rd).forEach(products);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
