/* =====================================================================
   v3.12 – klientske centrum: zoznam objednávok ako karty, detail objednávky
   podľa prototypu (objednavky.html, objednavka.html). Dáta sú Shoptetu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var GO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  // zoznam objednávok: z tabuľky karty, ako v prototype
  function orders() {
    var t = $('table.customer-orders'); if (!t || $('.m3-olist')) return;
    var list = el('div', 'm3-olist');
    $$('tbody tr', t).forEach(function (tr) {
      var tds = $$('td', tr);
      var link = $('a[href*="code="]', tr); if (!link) return;
      var code = txt(link), date = txt($('[data-testid="dateTime"]', tr));
      var st = $('.status', tr);
      var total = txt(tds[3] ? $('strong', tds[3]) : null);
      var track = tds[6] ? txt(tds[6]).replace(/^Sledovanie zásielky\s*/i, '') : '';
      var c = el('article', 'm3-ocard');
      var head = el('header', '', '<span><b>Objednávka ' + code + '</b><small>' + date + '</small></span>');
      if (st) head.appendChild(st.cloneNode(true));
      c.appendChild(head);
      c.appendChild(el('div', 'm3-ocard-body',
        '<span><small>Sledovanie zásielky</small>' + (track || '—') + '</span>' +
        '<span class="m3-ocard-info"><small>Cena s DPH</small><b>' + total + '</b></span>'));
      c.appendChild(el('footer', '',
        '<a class="m3-btn m3-btn--p" href="' + link.getAttribute('href') + '">Detail objednávky</a>' +
        '<a class="m3-btn" href="/action/Cart/addItemsFromOrderForLoggedCustomer/?code=' + code + '">Kúpiť znova</a>'));
      list.appendChild(c);
    });
    if (!list.children.length) return;
    t.parentNode.insertBefore(list, t);
    t.style.display = 'none';
  }

  // priebeh objednávky – 4 kroky ako v prototype
  var STEPS = ['Prijat\u00e1', 'Bal\u00edme', 'Odoslan\u00e1', 'Doru\u010den\u00e1'];
  function stepOf(s) {
    if (/storn|zru\u0161/i.test(s)) return -1;
    if (/neprijat|nevybaven|nov\u00e1|prijat|\u010dak/i.test(s)) return 0;
    if (/doru\u010den|vybaven|dokon\u010den|uzavret/i.test(s)) return 3;
    if (/expedov|odoslan|odosiel|na ceste|preprav|vyzdvih/i.test(s)) return 2;
    if (/bal\u00edm|pripravuj|vybavuje|sprac|rezerv/i.test(s)) return 1;
    return 0;
  }
  function timeline(stat) {
    var n = stepOf(stat);
    if (n < 0) return el('p', 'm3-ac-cancel', 'Objedn\u00e1vka bola stornovan\u00e1. Ak to nesed\u00ed, nap\u00ed\u0161te n\u00e1m.');
    var ol = el('ol', 'm3-ty-next m3-ac-tl');
    STEPS.forEach(function (s, i) {
      var cls = i < n ? 'is-done' : (i === n ? 'is-on' : '');
      ol.appendChild(el('li', cls, '<i>' + (i + 1) + '</i><b>' + s + '</b><span></span>'));
    });
    return ol;
  }

  // detail objednávky: hlavička so stavom, údaje do kariet, položky bez stĺpcov navyše
  /* nadpis a perex podľa stránky (prototyp ucet/objednavky/objednavka/adresy) */
  function kod() {
    var m = location.search.match(/[?&]code=([^&]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function nadpis() {
    var inner = $('.content-inner'); if (!inner) return '';
    var h1 = $('h1', inner); if (!h1) return '';
    var path = location.pathname.replace(/\/+$/, '/') ;
    var t = '', lead = '';
    if (/^\/klient\/?$/.test(location.pathname)) {
      var meno = txt($('.client-center-box li:first-child strong'));
      if (!meno) return '';
      t = 'Dobrý deň, ' + meno;
      lead = 'Tu nájdete svoje objednávky, doklady a osobné údaje.';
    } else if (/\/klient\/objednavky\//.test(location.pathname)) {
      var c = kod();
      if (c) { t = 'Objednávka ' + c; }
      else { t = 'Moje objednávky'; lead = 'Všetky vaše objednávky, ich stav a faktúry.'; }
    } else if (/\/klient\/nastavenie\//.test(location.pathname)) {
      t = 'Adresy a osobné údaje';
      lead = 'Údaje, ktoré použijeme pri vašich objednávkach.';
    } else {
      return '';
    }
    if (t && txt(h1) !== t) h1.textContent = t;
    if (lead && !$('.m3-lead', inner)) h1.insertAdjacentElement('afterend', el('p', 'm3-lead', lead));
    return t;
  }

  function detail() {
    var tab = $('.table-order-details'); if (!tab) return;
    if (!$('.m3-od-head')) {
      var hs = $$('.content-inner h2').filter(function (h) { return /Objednávka č\./i.test(txt(h)); });
      var h2 = hs[0];
      if (h2) {
        var info = h2.nextElementSibling;
        var p = info && $('p', info);
        var date = '', stat = '';
        if (p) {
          var m = txt(p).match(/Dátum objednávky:\s*([^S]+?)\s*Stav nákupu:\s*(.+)$/);
          if (m) { date = m[1].trim(); stat = m[2].trim(); }
          p.classList.add('m3-hid2');
        }
        var hlavny = txt($('.content-inner h1'));
        var dvakrat = /^Objednávka\b/i.test(hlavny);
        var head = el('div', 'm3-od-head',
          '<div>' + (dvakrat ? '' : '<h2>' + txt(h2) + '</h2>') + (date ? '<small>Vytvorená ' + date + '</small>' : '') + '</div>' +
          (stat ? '<span class="m3-st">' + stat + '</span>' : ''));
        h2.parentNode.insertBefore(head, h2);
        h2.remove();
        head.insertAdjacentElement('afterend', timeline(stat));
      }
    }
    // údaje o zákazníkovi do kariet
    var row = $('.content-inner .row');
    if (row && !row.classList.contains('m3-rc')) {
      row.classList.add('m3-rc');
      [].slice.call(row.children).forEach(function (col) {
        var h4 = $('h4', col);
        if (h4) { var lab = el('span', 'm3-rc-l', txt(h4)); h4.parentNode.replaceChild(lab, h4); }
        if (!$('p', col)) {
          var pp = el('p');
          while (col.firstChild && col.firstChild !== col.querySelector('.m3-rc-l')) break;
          var nodes = [].slice.call(col.childNodes).filter(function (n) { return !(n.nodeType === 1 && n.classList && n.classList.contains('m3-rc-l')); });
          nodes.forEach(function (n) { pp.appendChild(n); });
          col.appendChild(pp);
        }
      });
    }
    // položky: nechaj názov, množstvo a cenu s DPH
    $$('.table-order-details tbody tr').forEach(function (tr) {
      if (tr.getAttribute('data-m3') || tr.classList.contains('row-summary')) return;
      tr.setAttribute('data-m3', '1');
      var tds = $$('td', tr);
      if (tds[1] && txt(tds[1])) { tds[1].classList.add('m3-keep', 'm3-qty'); tds[1].innerHTML = txt(tds[1]).replace(/^Množstvo\s*/i, ''); }
      var last = tds[tds.length - 1];
      if (last) { last.classList.add('m3-keep', 'm3-price'); last.innerHTML = txt(last).replace(/^Celková cena\s*/i, ''); }
    });
  }

  // prehľad účtu (/klient/) podľa prototypu: pozdrav, posledná objednávka, dlaždice, zoznam
  function overview() {
    var inner = $('.content-inner'); if (!inner || $('.m3-ac-tiles')) return;
    if (!/^\/klient\/?$/.test(location.pathname)) return;
    var tab = $('table.table', inner); if (!tab || !$('a[href*="code="]', tab)) return;

    var rows = $$('tbody tr', tab).map(function (tr) {
      var a = $('a[href*="code="]', tr), tds = $$('td', tr);
      if (!a) return null;
      return {
        code: txt(a), href: a.getAttribute('href'), date: txt(tds[1]).replace(/^D\u00e1tum\s*/i, ''),
        total: txt($('strong', tds[3])), st: $('.status', tr)
      };
    }).filter(Boolean);

    // posledná objednávka
    if (rows[0]) {
      var o = rows[0];
      var box = el('section', 'm3-ac-box m3-ac-last',
        '<div class="m3-ac-box-h"><h2>Objedn\u00e1vka ' + o.code + '</h2></div>');
      if (o.st) $('.m3-ac-box-h', box).appendChild(o.st.cloneNode(true));
      box.appendChild(timeline(o.st ? txt(o.st) : ''));
      var foot = el('div', 'm3-ac-last-foot',
        '<span class="m3-ac-last-txt">Vytvoren\u00e1 ' + o.date + '<br><small>Spolu ' + o.total + '</small></span>');
      var btn = el('a', 'm3-btn m3-btn--p', 'Detail objedn\u00e1vky'); btn.href = o.href;
      foot.appendChild(btn);
      box.appendChild(foot);
      tab.parentNode.insertBefore(box, tab);
    }

    // dlaždice z bočného menu
    var tiles = el('div', 'm3-ac-tiles');
    $$('.client-center-box li').forEach(function (li) {
      if (tiles.children.length >= 4) return;
      if (li.classList.contains('logout') || $('strong', li)) return;
      var a = $('a', li); if (!a) return;
      var t = txt(a), m = t.match(/^(.*?)\s*\((\d+)\)\s*$/);
      var tile = el('a', 'm3-ac-tile', '<b>' + (m ? m[1] : t) + '</b><small>' + (m ? m[2] + ' ks' : 'Zobrazi\u0165') + '</small><span class="m3-ac-go">' + GO + '</span>');
      tile.href = a.getAttribute('href');
      tiles.appendChild(tile);
    });
    if (tiles.children.length) tab.parentNode.insertBefore(tiles, tab);

    // posledné objednávky
    var list = el('section', 'm3-ac-box',
      '<div class="m3-ac-box-h"><h2>Posledn\u00e9 objedn\u00e1vky</h2><a class="m3-ac-all" href="/klient/objednavky/">V\u0161etky objedn\u00e1vky ' + GO + '</a></div>');
    rows.slice(0, 3).forEach(function (o) {
      var r = el('a', 'm3-ac-orow', '<span><b>' + o.code + '</b><small>' + o.date + '</small></span>');
      r.href = o.href;
      if (o.st) r.appendChild(o.st.cloneNode(true));
      r.appendChild(el('b', 'm3-ac-sum', o.total));
      $('.m3-ac-box-h', list).insertAdjacentElement('afterend', r);
    });
    tab.parentNode.insertBefore(list, tab);
    var h2 = [].slice.call(inner.querySelectorAll('h2')).filter(function (h) { return /posledn/i.test(txt(h)) && !h.closest('.m3-ac-box'); })[0];
    if (h2) h2.classList.add('m3-hid2');
    tab.classList.add('m3-hid2');
  }

  function start() {
    if (!$('.client-center-box a[href*="logout"]') && !$('table.customer-orders') && !$('.table-order-details')) return;
    document.body.classList.add('m3-ac');
    nadpis(); orders(); detail(); overview();
  }
  var t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
