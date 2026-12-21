/* =====================================================================
   Záložky na detaile produktu
   Shoptet ich prepína svojím skriptom (bootstrap tabs) a časti „Starostlivosť"
   a „Dodatočné parametre" vyrezáva z popisu stará vrstva v2. Na prázdnej
   šablóne nie je ani jedno – takže aj rezanie aj prepínanie robíme tu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var txt = function (n) { return n ? (n.textContent || '').trim() : ''; };
  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  /* ---- 1. „Starostlivosť" z popisu do vlastnej záložky ---- */
  function starostlivost() {
    var desc = document.getElementById('description');
    var tabs = document.getElementById('p-detail-tabs');
    if (!desc || !tabs || document.getElementById('m-care')) return;
    var re = /^\s*starostlivos/i, sec = null, uzly = [];
    $$('.jj-section', desc).some(function (s) {
      var h = $('h2, h3', s);
      if ($('.jj-care-list', s) || (h && re.test(txt(h)))) { sec = s; return true; }
      return false;
    });
    if (sec) uzly = [sec];
    else {
      var h = $$('h2, h3, h4', desc).filter(function (x) { return re.test(txt(x)); })[0];
      if (!h) return;
      var lvl = +h.tagName.charAt(1);
      uzly = [h];
      for (var n = h.nextElementSibling; n; n = n.nextElementSibling) {
        if (/^H[1-4]$/.test(n.tagName) && +n.tagName.charAt(1) <= lvl) break;
        uzly.push(n);
      }
    }
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm-care';
    pane.setAttribute('role', 'tabpanel');
    var inner = el('div', 'description-inner m-care-inner');
    var wrap = el('div', sec && sec.closest('.jj-wrap') ? 'jj-wrap' : '');
    inner.appendChild(wrap);
    pane.appendChild(inner);
    uzly.forEach(function (x) { wrap.appendChild(x); });
    desc.parentNode.insertBefore(pane, desc.nextSibling);
    var li = el('li', 'shp-tab', '<a href="#m-care" class="shp-tab-link" role="tab" data-toggle="tab">Starostlivos\u0165</a>');
    li.setAttribute('role', 'none');
    var prvy = $('li', tabs);
    tabs.insertBefore(li, prvy ? prvy.nextSibling : null);
  }

  /* ---- 2. „Dodatočné parametre" do vlastnej záložky ---- */
  function parametre() {
    var desc = document.getElementById('description');
    var tabs = document.getElementById('p-detail-tabs');
    if (!desc || !tabs || document.getElementById('m-params')) return;
    var ext = $('.extended-description', desc);
    if (!ext || !$('.detail-parameters tr', ext)) return;
    var pane = el('div', 'tab-pane fade');
    pane.id = 'm-params';
    pane.setAttribute('role', 'tabpanel');
    var inner = el('div', 'description-inner m-params-inner');
    inner.appendChild(ext);
    pane.appendChild(inner);
    var care = document.getElementById('m-care');
    var za = care || desc;
    za.parentNode.insertBefore(pane, za.nextSibling);
    var li = el('li', 'shp-tab', '<a href="#m-params" class="shp-tab-link" role="tab" data-toggle="tab">Parametre</a>');
    li.setAttribute('role', 'none');
    var ref = $('a[href="#m-care"]', tabs);
    ref = ref ? ref.parentNode : $('li', tabs);
    tabs.insertBefore(li, ref ? ref.nextSibling : null);
  }

  /* ---- 3. prepínanie záložiek (bez Shoptetovho skriptu) ---- */
  function panely() { return $$('.tab-content > .tab-pane'); }

  function prepni(id, skroluj) {
    var zoznam = panely(); if (!zoznam.length) return;
    var najdene = zoznam.some(function (p) { return '#' + p.id === id; });
    if (!najdene) id = '#' + zoznam[0].id;
    zoznam.forEach(function (p) {
      var on = '#' + p.id === id;
      p.classList.toggle('active', on);
      p.classList.toggle('in', on);
      p.style.display = on ? '' : 'none';
    });
    $$('#p-detail-tabs li').forEach(function (li) {
      var a = $('a', li);
      li.classList.toggle('active', !!a && a.getAttribute('href') === id);
    });
    if (skroluj) {
      var ul = document.getElementById('p-detail-tabs');
      if (ul) {
        var y = ul.getBoundingClientRect().top + window.pageYOffset - 110;
        if (window.pageYOffset > y) window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  }

  function start() {
    if (!blank()) return;
    if (!document.getElementById('p-detail-tabs')) return;
    starostlivost();
    parametre();
    var zHash = location.hash && $('#p-detail-tabs a[href="' + location.hash + '"]') ? location.hash : null;
    prepni(zHash || '#description', false);

    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('#p-detail-tabs a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      prepni(a.getAttribute('href'), true);
      try { history.replaceState(null, '', a.getAttribute('href')); } catch (err) {}
    });

    // záložky pribúdajú aj neskôr (Z blogu, Súvisiace) – nové panely skryjeme
    new MutationObserver(function (z) {
      z.forEach(function (x) {
        [].slice.call(x.addedNodes).forEach(function (n) {
          if (n.nodeType === 1 && n.classList && n.classList.contains('tab-pane') && !n.classList.contains('active')) {
            n.style.display = 'none';
          }
        });
      });
    }).observe($('.tab-content') || document.documentElement, { childList: true });
  }

  function cakaj() {
    if (blank()) { start(); return; }
    var mo = new MutationObserver(function () { if (blank()) { mo.disconnect(); start(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} if (blank()) start(); }, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cakaj); else setTimeout(cakaj, 0);
})();
