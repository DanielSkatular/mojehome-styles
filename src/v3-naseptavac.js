/* =====================================================================
   Priebežné výsledky vyhľadávania na prázdnej šablóne
   Shoptetov našepkávač je skript, ktorý prázdna šablóna neposiela.
   Pri písaní teda načítame stránku výsledkov a prvých pár produktov
   ukážeme pod poľom.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  var POCET = 6, cas = null, beziace = null, posledny = '';

  function slovo(n) { return n === 1 ? 'výsledok' : (n >= 2 && n <= 4 ? 'výsledky' : 'výsledkov'); }

  function panel(form) {
    var p = $('.m3-nav', form);
    if (!p) {
      p = el('div', 'm3-nav');
      p.setAttribute('role', 'listbox');
      form.appendChild(p);
      form.classList.add('m3-nav-host');
    }
    return p;
  }

  function zavri(form) {
    var p = $('.m3-nav', form);
    if (p) { p.classList.remove('is-open'); p.innerHTML = ''; }
  }

  function vykresli(form, q, data) {
    var p = panel(form);
    if (!data.polozky.length) {
      p.innerHTML = '<p class="m3-nav-nic">Ni\u010d sme nena\u0161li. Sk\u00faste in\u00e9 slovo.</p>';
      p.classList.add('is-open');
      return;
    }
    var riadky = data.polozky.map(function (x) {
      return '<a class="m3-nav-row" href="' + esc(x.url) + '">' +
        (x.obr ? '<img src="' + esc(x.obr) + '" alt="" loading="lazy">' : '<span class="m3-nav-noimg"></span>') +
        '<span class="m3-nav-txt"><b>' + esc(x.nazov) + '</b>' + (x.cena ? '<small>' + esc(x.cena) + '</small>' : '') + '</span></a>';
    }).join('');
    p.innerHTML = riadky +
      '<a class="m3-nav-all" href="/vyhladavanie/?string=' + encodeURIComponent(q) + '">' +
      'Zobrazi\u0165 v\u0161etky v\u00fdsledky' + (data.pocet ? ' (' + data.pocet + ')' : '') + ' \u2192</a>';
    p.classList.add('is-open');
  }

  function hladaj(form, q) {
    if (beziace) { try { beziace.abort(); } catch (e) {} }
    var ovladac = ('AbortController' in window) ? new AbortController() : null;
    beziace = ovladac;
    fetch('/vyhladavanie/?string=' + encodeURIComponent(q), {
      credentials: 'same-origin',
      signal: ovladac ? ovladac.signal : undefined
    }).then(function (r) { return r.text(); }).then(function (html) {
      if (q !== posledny) return;
      var d = new DOMParser().parseFromString(html, 'text/html');
      var polozky = $$('.products .product', d).slice(0, POCET).map(function (x) {
        var a = $('a.name', x) || $('a', x);
        var i = $('img', x);
        var c = $('.price-final', x) || $('.price', x);
        return {
          nazov: (a ? a.textContent : '').replace(/\s+/g, ' ').trim(),
          url: a ? a.getAttribute('href') : '#',
          obr: i ? (i.getAttribute('data-src') || i.getAttribute('src')) : '',
          cena: c ? c.textContent.replace(/\s+/g, ' ').trim() : ''
        };
      }).filter(function (x) { return x.nazov; });
      var tot = $('.listItemsTotal strong', d);
      var pocet = tot ? parseInt(tot.textContent.replace(/\D+/g, ''), 10) : polozky.length;
      vykresli(form, q, { polozky: polozky, pocet: isNaN(pocet) ? null : pocet });
    }).catch(function () {});
  }

  function start() {
    if (!blank()) return;
    document.addEventListener('input', function (e) {
      var i = e.target;
      if (!i || !i.matches || !i.matches('input[name=string]')) return;
      var form = i.closest('form'); if (!form) return;
      var q = (i.value || '').trim();
      posledny = q;
      clearTimeout(cas);
      if (q.length < 2) { zavri(form); return; }
      cas = setTimeout(function () { hladaj(form, q); }, 300);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      $$('form .m3-nav.is-open').forEach(function (p) { p.classList.remove('is-open'); p.innerHTML = ''; });
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.m3-nav')) return;
      if (e.target.closest && e.target.closest('input[name=string]')) return;
      $$('form .m3-nav.is-open').forEach(function (p) { p.classList.remove('is-open'); p.innerHTML = ''; });
    });
  }

  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
