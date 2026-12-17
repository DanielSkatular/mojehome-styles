/* =====================================================================
   v3.13 – ďakovacia stránka podľa prototypu (potvrdenie.html).
   Čísla, platobné údaje a položky sú Shoptetu, mení sa len usporiadanie.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var num = function (s) { var m = String(s || '').replace(/\s|&nbsp;/g, '').match(/-?[\d.,]+/); return m ? parseFloat(m[0].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) : 0; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  var CHECK = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

  /* Platba a doručenie: Shoptet má údaje rozhádzané vo vnorených stĺpcoch
     (pri prevode z účtu ešte druhý stĺpec s IBAN a QR), ktoré v úzkom bočnom
     paneli pretekali von. Páry popiska–hodnota pozbierame v poradí, v akom sú,
     a vypíšeme ako jeden zoznam pod sebou; QR kód ide pod neho. Originál ostáva
     v stránke skrytý. */
  function payRows(box) {
    if ($('.m3-ty-pay', box)) return;
    var BLOK = 'div,p,tr,td,th,dt,dd,li,table,ul,ol,dl,section,img';
    var leaf = function (n) { return !n.querySelector(BLOK) && txt(n); };
    var pary = [];
    $$('*', box).forEach(function (n) {
      if (n.tagName === 'H4' || n.closest('h4')) return;
      var deti = [].filter.call(n.children, function (c) { return !/^(BR|SCRIPT|STYLE)$/.test(c.tagName) && txt(c); });
      if (deti.length !== 2 || !leaf(deti[0]) || !leaf(deti[1])) return;
      if (pary.some(function (p) { return p.n.contains(n) || n.contains(p.n); })) return;
      pary.push({ n: n, dt: txt(deti[0]).replace(/:\s*$/, ''), dd: deti[1].innerHTML });
    });
    // len keď sme naozaj našli údaje o doprave a platbe – inak nechávame Shoptetov box tak
    if (pary.length < 2 || !pary.some(function (p) { return /doprav|platb|\u00fa\u010det|iban|\u010diastk/i.test(p.dt); })) return;
    var dl = el('dl', 'm3-ty-pay');
    pary.forEach(function (p) {
      var d = el('div', /iban|účet|ucet|symbol|swift|bic/i.test(p.dt) ? 'm3-ty-bank' : '');
      d.appendChild(el('dt', '', p.dt)); d.appendChild(el('dd', '', p.dd)); dl.appendChild(d);
    });
    var qr = $('img.qrcode, .qrcode img, img[src*="qr"]', box);
    var h = $('h4', box);
    [].forEach.call(box.children, function (c) { if (c !== h) c.classList.add('m3-hid3'); });
    box.appendChild(dl);
    if (qr) {
      var q = el('div', 'm3-ty-qr', '<small>Zaplaťte QR kódom v aplikácii banky</small>');
      var img = qr.cloneNode(true); img.removeAttribute('style'); img.removeAttribute('width'); img.removeAttribute('height');
      q.insertBefore(img, q.firstChild); box.appendChild(q);
    }
  }

  function start() {
    if (!/\/objednavka\/dakujeme/.test(location.pathname)) return;
    var inner = $('.content-inner'); if (!inner || $('.m3-ty-hero')) return;
    document.body.classList.add('m3-ty');

    var no = txt($('[data-testid="orderNumber"]'));
    var ship = txt($('[data-testid="recapDeliveryMethod"]'));
    var pay = txt($('[data-testid="recapPaymentMethod"]'));
    var total = txt($('[data-testid="orderTotalPrice"]'));

    // hlavička s poďakovaním
    var hero = el('section', 'm3-ty-hero',
      '<div class="m3-ty-in"><span class="m3-ty-check">' + CHECK + '</span>' +
      '<h1>Ďakujeme, objednávku máme!</h1>' +
      '<p class="m3-ty-lead">Potvrdenie sme poslali na váš e-mail. Ak ho nevidíte, pozrite sa aj do priečinka Reklama alebo Spam.</p>' +
      (no ? '<p class="m3-ty-no">Číslo objednávky <b>' + no + '</b></p>' : '') + '</div>');
    inner.parentNode.insertBefore(hero, inner);
    var h1 = $('.order-summary-heading'); if (h1) h1.classList.add('m3-hid3');
    var rn = $('.reca-number'); if (rn) rn.classList.add('m3-hid3');

    // čo bude nasledovať
    var waiting = /prevod|účet|banko/i.test(pay);
    var s3h = /osobn|odber/i.test(ship) ? 'Osobný odber' : /zásielkov|packeta|box|výdajn/i.test(ship) ? 'Vyzdvihnutie' : 'Doručenie';
    var s3 = /osobn|odber/i.test(ship) ? 'Keď bude objednávka pripravená, ozveme sa vám e-mailom.'
      : /zásielkov|packeta|box|výdajn/i.test(ship) ? 'Keď bude balík na výdajnom mieste, dáme vám vedieť.'
        : 'Dopravca vás pred doručením kontaktuje.';
    var next = el('ol', 'm3-ty-next',
      '<li class="is-done"><i>1</i><b>Objednávka prijatá</b><span>Potvrdenie nájdete vo svojom e-maile.</span></li>' +
      '<li><i>2</i><b>Balíme</b><span>' + (waiting ? 'Objednávku začneme baliť, keď platba príde na účet.' : 'Keď balík odide, pošleme vám e-mail.') + '</span></li>' +
      '<li><i>3</i><b>' + s3h + '</b><span>' + s3 + '</span></li>');
    inner.insertBefore(next, inner.firstChild);

    // položky a súhrn vedľa seba
    var items = $('.co-order'); var payBox = $('.co-payment-method');
    if (payBox) { var ph = $('h4', payBox); if (ph) ph.textContent = 'Platba a doručenie'; }
    if (items) {
      var ih = $('h4', items); if (ih) ih.textContent = 'Čo ste si objednali';
      var grid = el('div', 'm3-ty-grid');
      items.parentNode.insertBefore(grid, items);
      grid.appendChild(items);
      var sub = 0, n = 0;
      $$('.co-order .cart-table tbody tr').forEach(function (tr) {
        var q = parseInt(txt($('.p-quantity', tr)), 10) || 1;
        n += q; sub += num(txt($('[data-testid="recapItemPrice"]', tr)));
      });
      var t = num(total);
      var dl = el('dl', 'm3-sum');
      var row = function (dt, dd, cls) { var d = el('div', cls || ''); d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d); };
      if (n) row('Medzisúčet (' + n + ' ' + ks(n) + ')', eur(sub));
      // rozdiel môže byť doprava (+) alebo zľavový kupón (−); kupón ukážeme modrou ako v košíku
      var kod = ''; try { kod = sessionStorage.getItem('m3-zlava-kod') || ''; } catch (e) {}
      if (t && t - sub > 0.004) row('Doprava a platba', eur(t - sub));
      else if (t && sub - t > 0.004) row(kod ? 'Zľavový kód ' + kod : 'Zľava', '−' + eur(sub - t), 'm3-disc');
      if (total) row('Spolu s DPH', total, 'm3-total');
      var side = el('aside', 'm3-ty-side');
      var box = el('div', 'm3-ty-box', '<h2>Súhrn platby</h2>');
      box.appendChild(dl);
      side.appendChild(box);
      grid.appendChild(side);
      if (payBox) { side.appendChild(payBox); payRows(payBox); }
    }

    // spodok podľa prototypu (potvrdenie.html): kontakt, hlavné tlačidlo a pod ním
    // drobné odkazy do účtu. Shoptetove „Rekapituláciu…“ a „Ďakujeme!“ sú duplicitné
    // s našou hlavičkou, tak ich skryjeme.
    $$('.order-summary-item, .summary-thx').forEach(function (e) { e.classList.add('m3-hid3'); });
    var links = $('.order-complete-links');
    if (links && !$('.m3-ty-help', links)) {
      links.classList.add('m3-ty-links');
      // Shoptet dáva medzi odkazy zvislú čiaru priamo v texte, aj vo vnorených uzloch
      var w = document.createTreeWalker(links, NodeFilter.SHOW_TEXT, null);
      var uzly = [];
      while (w.nextNode()) uzly.push(w.currentNode);
      uzly.forEach(function (n) { if (n.nodeValue.indexOf('|') > -1) n.nodeValue = n.nodeValue.replace(/\|/g, ' '); });
      var a = $('a.btn-primary', links) || $('a.btn', links);
      var hrefUcet = a ? (a.getAttribute('href') || '') : '';
      $$('a', links).forEach(function (x) { if (/sp[äa]ť do obchodu/i.test(txt(x))) x.classList.add('m3-hid3'); });
      if (a) {
        a.classList.add('m3-ty-btn');
        a.innerHTML = 'Pokra\u010dova\u0165 v n\u00e1kupe <span aria-hidden="true">\u2192</span>';
        a.setAttribute('href', '/');
        if (hrefUcet && hrefUcet !== '/' && !$('.m3-ty-acc', links)) {
          var mo = el('a', 'm3-ty-acc', 'Moje objedn\u00e1vky');
          mo.setAttribute('href', hrefUcet);
          // k ostatným odkazom do účtu, nie na samostatný riadok
          var iny = $$('a', links).filter(function (x) { return x !== a && !x.classList.contains('m3-hid3'); })[0];
          if (iny && iny.parentNode) iny.parentNode.insertBefore(mo, iny);
          else links.appendChild(mo);
          if (iny) mo.insertAdjacentText('afterend', ' \u00b7 ');
        }
      }
      var back = el('p', 'm3-ty-help',
        'M\u00e1te ot\u00e1zku k objedn\u00e1vke? Nap\u00edšte n\u00e1m na <a href="mailto:ahoj@mojehome.sk">ahoj@mojehome.sk</a>' +
        ' alebo volajte <a href="tel:+421911449187">+421 911 449 187</a> (Po\u2013Pi 10:00\u201317:00).');
      links.insertBefore(back, links.firstChild);
    }
  }
  var t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
