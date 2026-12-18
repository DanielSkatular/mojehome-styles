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
    // pozor na poradie: „Nevybavená“ obsahuje „vybavená“
    if (/nevybaven|neprijat|nov\u00e1|prijat|\u010dak|zaplaten|uhraden/i.test(s)) return 0;
    if (/bal\u00edm|pripravuj|vybavuje|spracov|rezerv/i.test(s)) return 1;
    if (/doru\u010den|dodan|prevzat/i.test(s)) return 3;
    if (/expedov|odoslan|odosiel|na ceste|preprav|vyzdvih|vybaven|dokon\u010den|uzavret/i.test(s)) return 2;
    return 0;
  }
  function timeline(stat) {
    var n = stepOf(stat);
    if (n < 0) return el('p', 'm3-ac-cancel', 'Objedn\u00e1vka bola stornovan\u00e1. Ak to nesed\u00ed, nap\u00ed\u0161te n\u00e1m.');
    var ol = el('ol', 'm3-ty-next m3-ac-tl');
    STEPS.forEach(function (s, i) {
      var cls = i < n ? 'is-done' : (i === n ? 'is-done is-on' : '');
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
    } else if (location.pathname.indexOf(DOM_HOST) === 0) {
      t = 'Moje doklady';
      lead = 'Faktúry, dobropisy, dodacie listy a doklady k platbe na jednom mieste.';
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

  /* ---- Moje doklady: 5 Shoptet stránok na jednej ---- */
  var DOKLADY = [
    ['/klient/klient-doklady/', 'Daňové doklady', 'doklad'],
    ['/klient/klientske-proforma-faktury/', 'Zálohové faktúry', 'faktura'],
    ['/klient/klientske-dobropisy/', 'Dobropisy', 'dobropis'],
    ['/klient/dodacie-listy-klienta/', 'Dodacie listy', 'auto'],
    ['/klient/danove-doklady-platba/', 'Doklady k prijatej platbe', 'karta']
  ];
  var DOM_HOST = DOKLADY[0][0];

  function sekcia(nazov, obsah, href, viac) {
    var sec = el('section', 'm3-doc-sec', '<h2>' + nazov + '</h2>');
    if (obsah) sec.appendChild(obsah);
    if (viac) sec.insertAdjacentHTML('beforeend', '<p class="m3-doc-viac"><a href="' + href + '">Zobraziť všetky ' + GO + '</a></p>');
    return sec;
  }

  function doklady() {
    if (location.pathname.indexOf(DOM_HOST) !== 0) return;
    var inner = $('.content-inner'); if (!inner || $('.m3-doc-sec', inner)) return;
    document.body.classList.add('m3-doc-page');
    // drobček a titulka stránky nech sedia s novým názvom
    var br = $$('.breadcrumbs span[itemprop=name], .breadcrumbs .breadcrumb-last, nav.breadcrumbs > *:last-child').pop();
    if (br && /daňové doklady/i.test(txt(br))) br.textContent = 'Moje doklady';
    if (/Daňové doklady/i.test(document.title)) document.title = document.title.replace(/Daňové doklady/i, 'Moje doklady');

    // 1. sekcia: tabuľka, ktorá je na tejto stránke
    var tab = $('table.table', inner), pag = $('.pagination-wrapper', inner), h4 = $('h4', inner);
    var prvy;
    if (tab) {
      var obal = el('div', 'm3-doc-tab');
      obal.appendChild(tab);
      prvy = sekcia(DOKLADY[0][1], obal, DOKLADY[0][0], viacStran(pag));
    } else {
      prvy = sekcia(DOKLADY[0][1], el('p', 'm3-doc-prazdne', txt(h4) || 'Zatiaľ tu nič nie je.'), DOKLADY[0][0], false);
      if (h4) h4.remove();
    }
    if (pag) pag.remove();
    inner.appendChild(prvy);

    // ďalšie štyri sa dotiahnu na pozadí
    DOKLADY.slice(1).forEach(function (d) {
      var miesto = sekcia(d[1], el('p', 'm3-doc-prazdne', 'Načítavam…'), d[0], false);
      inner.appendChild(miesto);
      fetch(d[0], { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var ci = doc.querySelector('.content-inner');
        var t2 = ci && ci.querySelector('table.table');
        var p2 = ci && ci.querySelector('.pagination-wrapper');
        var telo;
        if (t2) { telo = el('div', 'm3-doc-tab'); telo.appendChild(t2); }
        else { telo = el('p', 'm3-doc-prazdne', txt(ci && ci.querySelector('h4')) || 'Zatiaľ tu nič nie je.'); }
        var nova = sekcia(d[1], telo, d[0], viacStran(p2));
        miesto.parentNode.replaceChild(nova, miesto);
      }).catch(function () {
        var chyba = sekcia(d[1], el('p', 'm3-doc-prazdne', 'Doklady sa nepodarilo načítať. Otvorte ich na samostatnej stránke.'), d[0], true);
        if (miesto.parentNode) miesto.parentNode.replaceChild(chyba, miesto);
      });
    });
  }

  function viacStran(pag) {
    if (!pag) return false;
    var t = txt(pag).match(/z\s*(\d+)/);
    return !!(t && parseInt(t[1], 10) > 1);
  }

  /* ---- bočné menu účtu podľa prototypu: avatar, ikony, poradie ---- */
  var IKO = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    vratit: '<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5 4 9l4 4"/>',
    doklad: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
    faktura: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    dobropis: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 11h6"/>',
    auto: '<path d="M3 16V7h11v9"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    karta: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
    zlava: '<path d="M20.5 12.5 12 21l-8.5-8.5V4h8.5z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
    hviezda: '<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.7l5.4-.8z"/>',
    chat: '<path d="M21 12a7.5 7.5 0 0 1-7.5 7.5c-1.3 0-2.6-.3-3.7-.9L4 20l1.4-4.2A7.5 7.5 0 1 1 21 12Z"/>',
    srdce: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/>',
    odhlasit: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>'
  };
  var MAPA = [
    ['/klient/objednavky/', 'box'],
    ['/klient/nastavenie/', 'pin'],
    ['/klient/klient-doklady/', 'doklad'],
    ['/klient/klientske-proforma-faktury/', 'faktura'],
    ['/klient/klientske-dobropisy/', 'dobropis'],
    ['/klient/dodacie-listy-klienta/', 'auto'],
    ['/klient/danove-doklady-platba/', 'karta'],
    ['/klient/klient-zlavy/', 'zlava'],
    ['/klient/klient-hodnotenie/', 'hviezda'],
    ['/klient/klient-diskusia/', 'chat'],
    ['/vratenie-tovaru/', 'vratit']
  ];
  var ARR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function svg(k) {
    return '<svg class="m3-ac-i" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IKO[k] || '') + '</svg>';
  }
  function email() {
    var i = $('input[name=email]');
    if (i && i.value) { try { sessionStorage.setItem('m3:mail', i.value); } catch (e) {} return i.value; }
    try { return sessionStorage.getItem('m3:mail') || ''; } catch (e) { return ''; }
  }
  function dotiahniEmail(hlav) {
    fetch('/klient/nastavenie/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html');
      var i = d.querySelector('input[name=email]');
      var v = i && i.getAttribute('value');
      if (!v) return;
      try { sessionStorage.setItem('m3:mail', v); } catch (e) {}
      var s2 = hlav && hlav.querySelector('small');
      if (s2) s2.textContent = v;
    }).catch(function () {});
  }

  function iniciala(meno) {
    var c = String(meno || '').trim().split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('');
    return c ? c.toUpperCase() : '?';
  }
  function bok() {
    var box = $('.client-center-box'); if (!box || box.getAttribute('data-m3')) return;
    var ul = $('ul', box); if (!ul) return;
    box.setAttribute('data-m3', '1');

    var prvy = ul.firstElementChild;
    var meno = txt($('strong', prvy)) || txt(prvy);
    var mail = email();

    // hlavička s avatarom
    var hlav = el('div', 'm3-ac-user',
      '<span class="m3-ac-av">' + iniciala(meno) + '</span>' +
      '<span class="m3-ac-who"><b>' + (meno || 'Môj účet') + '</b><small>' + (mail || '') + '</small></span>');
    box.insertBefore(hlav, ul);
    if (!mail) dotiahniEmail(hlav);

    // prvá položka (meno) sa zmení na Prehľad
    var aPrvy = $('a', prvy);
    if (aPrvy) {
      aPrvy.setAttribute('href', '/klient/');
      aPrvy.innerHTML = svg('home') + '<span>Prehľad</span>';
      prvy.className = (prvy.className || '') + ' m3-ac-prehlad';
      if (/^\/klient\/?$/.test(location.pathname)) prvy.classList.add('active');
    }

    // odhlásenie na koniec
    var out = $('li.logout', ul);

    // ikony a premenovanie
    $$('li', ul).forEach(function (li) {
      var a = $('a', li); if (!a) return;
      var href = a.getAttribute('href') || '';
      if (li === prvy) return;
      if (li === out) {
        a.classList.remove('btn', 'btn-xs', 'btn-sm', 'btn-primary', 'btn-secondary', 'btn-default');
        a.innerHTML = svg('odhlasit') + '<span>Odhlásiť sa</span>';
        return;
      }
      var t = txt(a);
      if (/\/klient\/nastavenie\//.test(href)) t = 'Adresy a osobné údaje';
      var k = '';
      for (var i = 0; i < MAPA.length; i++) if (href.indexOf(MAPA[i][0]) === 0) { k = MAPA[i][1]; break; }
      a.innerHTML = (k ? svg(k) : svg('doklad')) + '<span>' + t + '</span>';
    });

    // poradie: Prehľad, objednávky, obľúbené, adresy, zvyšok, vrátenie, odhlásiť
    var obj = $('a[href^="/klient/objednavky/"]', ul), nas = $('a[href^="/klient/nastavenie/"]', ul);
    if (obj) ul.insertBefore(obj.closest('li'), prvy.nextSibling);
    var fav = $('a[href="/oblubene/"]', ul);
    if (!fav) {
      var liF = el('li', 'm3-ac-extra', '<a href="/oblubene/">' + svg('srdce') + '<span>Obľúbené produkty</span></a>');
      ul.insertBefore(liF, (obj ? obj.closest('li') : prvy).nextSibling);
      if (/^\/oblubene\/?$/.test(location.pathname)) liF.classList.add('active');
      fav = $('a[href="/oblubene/"]', ul);
    }
    if (nas) ul.insertBefore(nas.closest('li'), (fav ? fav.closest('li') : (obj ? obj.closest('li') : prvy)).nextSibling);

    // 5 stránok s dokladmi -> jedna položka Moje doklady
    var spolu = 0, prvaLi = null;
    DOKLADY.forEach(function (d) {
      var a = $('a[href^="' + d[0] + '"]', ul);
      var li2 = a && a.closest('li');
      if (!li2) return;
      var m = txt(a).match(/\((\d+)\)/);
      if (m) spolu += parseInt(m[1], 10);
      if (!prvaLi) { prvaLi = li2; } else { li2.remove(); }
    });
    if (prvaLi) {
      var aa = $('a', prvaLi);
      aa.setAttribute('href', DOM_HOST);
      aa.innerHTML = svg('doklad') + '<span>Moje doklady' + (spolu ? ' (' + spolu + ')' : '') + '</span>';
      if (DOKLADY.some(function (d) { return location.pathname.indexOf(d[0]) === 0; })) prvaLi.classList.add('active');
    }

    // vrátenie a reklamácie (stránka e-shopu, prototyp ju má v menu účtu)
    if (!$('a[href="/vratenie-tovaru/"]', ul)) {
      var li = el('li', 'm3-ac-extra', '<a href="/vratenie-tovaru/">' + svg('vratit') + '<span>Vrátenie a reklamácie</span></a>');
      ul.appendChild(li);
    }
    if (out) ul.appendChild(out);

    sipky(box, ul);
  }

  // vodorovné menu na mobile: šípky, aby bolo jasné, že sa dá posúvať
  function sipky(box, ul) {
    if ($('.m3-ac-navwrap', box)) return;
    var wrap = el('div', 'm3-ac-navwrap');
    ul.parentNode.insertBefore(wrap, ul);
    wrap.appendChild(ul);
    var prev = el('button', 'm3-ac-arr m3-ac-arr--prev', ARR);
    var next = el('button', 'm3-ac-arr m3-ac-arr--next', ARR);
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Posunúť menu doľava');
    next.setAttribute('aria-label', 'Posunúť menu doprava');
    wrap.appendChild(prev); wrap.appendChild(next);

    function posun(smer) {
      ul.scrollBy({ left: smer * Math.max(160, ul.clientWidth * 0.7), behavior: 'smooth' });
    }
    prev.addEventListener('click', function () { posun(-1); });
    next.addEventListener('click', function () { posun(1); });

    function stav() {
      var max = ul.scrollWidth - ul.clientWidth;
      var je = max > 8;
      wrap.classList.toggle('m3-ac-navwrap--scroll', je);
      prev.classList.toggle('is-off', !je || ul.scrollLeft <= 4);
      next.classList.toggle('is-off', !je || ul.scrollLeft >= max - 4);
    }
    ul.addEventListener('scroll', stav, { passive: true });
    window.addEventListener('resize', stav);
    setTimeout(stav, 60);
    setTimeout(stav, 600);

    // na mobile posuň na aktívnu položku
    setTimeout(function () {
      var akt = $('li.active', ul);
      if (akt && ul.scrollWidth > ul.clientWidth + 8) {
        var l = akt.offsetLeft - 16;
        if (l > 0) ul.scrollTo({ left: l, behavior: 'auto' });
        stav();
      }
    }, 120);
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

  // počet obľúbených berieme z ikony v hlavičke (doplnok dkLab ju plní)
  function pocetOblubenych() {
    var b = document.querySelector('#dkLabFavHeaderIconBtn');
    var n = b ? parseInt((txt(b) || '').replace(/\D+/g, ''), 10) : 0;
    return isNaN(n) ? 0 : n;
  }
  function kusy(n, j, d, m) { return n === 1 ? n + ' ' + j : n < 5 ? n + ' ' + d : n + ' ' + m; }

  function DLAZDICE() {
    var obj = 0;
    $$('.client-center-box a[href*="/klient/objednavky/"]').forEach(function (a) {
      var m = txt(a).match(/\((\d+)\)/); if (m) obj = parseInt(m[1], 10);
    });
    var fav = pocetOblubenych();
    return [
      ['/klient/objednavky/', 'Moje objedn\u00e1vky', obj ? kusy(obj, 'objedn\u00e1vka', 'objedn\u00e1vky', 'objedn\u00e1vok') : 'Zobrazi\u0165'],
      ['/oblubene/', 'Ob\u013e\u00faben\u00e9 produkty', fav ? kusy(fav, 'produkt', 'produkty', 'produktov') : 'Zatia\u013e pr\u00e1zdne'],
      ['/klient/nastavenie/', 'Adresy a osobn\u00e9 \u00fadaje', 'Zobrazi\u0165'],
      ['/vratenie-tovaru/', 'Vr\u00e1tenie a reklam\u00e1cie', 'Postup a formul\u00e1r']
    ];
  }

  // prehľad účtu (/klient/) podľa prototypu: pozdrav, posledná objednávka, dlaždice, zoznam
  function overview() {
    var inner = $('.content-inner'); if (!inner || $('.m3-ac-tiles')) return;
    if (!/^\/klient\/?$/.test(location.pathname)) return;
    var tab = $('table.table', inner); if (!tab || !$('a[href*="code="]', tab)) return;
    var h1 = $('h1', inner);
    if (h1 && !$('.m3-ac-lead')) h1.insertAdjacentElement('afterend', el('p', 'm3-ac-lead', 'Tu n\u00e1jdete svoje objedn\u00e1vky, adresy a ob\u013e\u00faben\u00e9 produkty.'));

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

    // dlaždice ako v prototype: objednávky, obľúbené, adresy, vrátenie a reklamácie
    var tiles = el('div', 'm3-ac-tiles');
    DLAZDICE().forEach(function (d) {
      var tile = el('a', 'm3-ac-tile', '<b>' + d[1] + '</b><small>' + d[2] + '</small><span class="m3-ac-go">' + GO + '</span>');
      tile.href = d[0];
      tiles.appendChild(tile);
    });
    tab.parentNode.insertBefore(tiles, tab);
    // doplnok Obľúbené dopĺňa počet až po načítaní – popis dlaždice dorovnáme
    [400, 1200, 2500].forEach(function (ms) {
      setTimeout(function () {
        var tile = $('.m3-ac-tile[href="/oblubene/"] small', tiles);
        if (!tile) return;
        var n = pocetOblubenych();
        tile.textContent = n ? kusy(n, 'produkt', 'produkty', 'produktov') : 'Zatia\u013e pr\u00e1zdne';
      }, ms);
    });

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


  /* ---- /klient/nastavenie/: samostatná karta na zmenu hesla a potvrdenie ---- */
  function udaje() {
    var f = $('form.registration-form'); if (!f || f.getAttribute('data-m3')) return;
    var osobne = $('fieldset.box', f); if (!osobne) return;
    f.setAttribute('data-m3', '1');

    var sk = function (n) { var i = $('[name="' + n + '"]', f); return i ? (i.closest('.form-group') || i.parentElement) : null; };

    // newsletter patrí k osobným údajom
    var news = $('fieldset.stay-in-touch', f);
    var newsGrp = news && $('.form-group', news);
    if (news) {
      // nadpis „Odoberať newsletter“ patrí k tomuto bloku – ide preč s ním
      var pred = news.previousElementSibling;
      if (pred && /^H[1-4]$/.test(pred.tagName) && /newsletter/i.test(txt(pred))) pred.remove();
    }
    if (newsGrp) {
      osobne.appendChild(newsGrp);
      var lab = $('label', newsGrp);
      if (lab) lab.insertAdjacentHTML('afterend', '<small class="m3-ac-hint">Odhlásiť sa dá kedykoľvek.</small>');
      news.remove();
    }

    // zmena hesla ako samostatná karta
    var nove1 = sk('password'), nove2 = sk('passwordAgain');
    if (nove1 || nove2) {
      var karta = el('fieldset', 'box m3-ac-pass',
        '<h2>Zmena hesla</h2><p class="m3-ac-hint m3-ac-hint--blok">Vyplňte, len ak si chcete nastaviť nové heslo. Inak polia nechajte prázdne.</p>');
      osobne.insertAdjacentElement('afterend', karta);
      if (nove1) karta.appendChild(nove1);
      if (nove2) karta.appendChild(nove2);
    }

    // súčasné heslo potvrdzuje každú zmenu – patrí k tlačidlu Uložiť
    var sucasne = sk('currentPassword');
    var btn = $('button[type=submit], .btn-primary', f);
    if (sucasne && btn) {
      var pas = el('div', 'm3-ac-confirm', '<p class="m3-ac-hint m3-ac-hint--blok">Zmeny uložíme až po zadaní vášho súčasného hesla.</p>');
      btn.parentNode.insertBefore(pas, btn);
      pas.appendChild(sucasne);
      pas.appendChild(btn);
    }

    // doručovacie adresy ako karta
    var sa = $('.shipping-addresses');
    if (sa) sa.classList.add('m3-ac-box');
  }

  function start() {
    if (!$('.client-center-box a[href*="logout"]') && !$('table.customer-orders') && !$('.table-order-details')) return;
    document.body.classList.add('m3-ac');
    nadpis(); bok(); doklady(); orders(); detail(); overview(); udaje();
    if (window.M3F) $$('.status, .m3-st').forEach(M3F.ozdobStav);
  }
  var t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
