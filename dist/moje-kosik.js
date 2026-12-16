
/* =====================================================================
   v3.8 – košík podľa prototypu (kosik.html)
   Prvky Shoptetu sa iba presúvajú a preštylizujú: riadky tabuľky na karty,
   dostupnosť a cena za kus do stĺpca s názvom, zľavový kupón a tlačidlá do zhrnutia.
   Ceny, množstvá, kupóny a objednávku rieši Shoptet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var word = function (n) { return n === 1 ? 'produkt' : (n >= 2 && n <= 4 ? 'produkty' : 'produktov'); };
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var num = function (s) { var m = String(s || '').replace(/\s|&nbsp;/g, '').match(/-?[\d.,]+/); return m ? parseFloat(m[0].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) : 0; };
  var eur = function (n) { return n.toFixed(2).replace('.', ',') + ' \u20ac'; };
  var ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };

  // dostupnosť a cena za kus patria k názvu produktu
  function rows() {
    $$('.cart-table tbody tr').forEach(function (tr) {
      if (tr.classList.contains('m3-row')) return;
      tr.classList.add('m3-row');
      var name = $('.p-name', tr); if (!name) return;
      var av = $('.p-availability .availability-label', tr);
      if (av) { var w = el('span', 'm3-line-stock'); w.appendChild(av); name.appendChild(w); }
      var price = $('.p-price', tr);
      if (price) {
        var u = el('span', 'm3-line-unit');
        $$(':scope > *:not(.p-label)', price).forEach(function (s) { u.appendChild(s); });
        name.appendChild(u);
      }
      // pôvodná cena a úspora – Shoptet ich drží v tooltipe pri cene za kus
      var disc = $('[data-testid="cartItemDiscount"]', tr);
      var hint = disc ? (disc.getAttribute('data-original-title') || disc.getAttribute('title') || '') : '';
      var m = hint.match(/([\d\s.,]+)\s*\u20ac\s*$/);
      if (m) {
        var oldP = num(m[1]), newP = num(txt($('.price-final', disc)));
        var qty = +(($('input.amount', tr) || {}).value || 1);
        if (oldP > newP) {
          var u2 = $('.m3-line-unit', tr);
          if (u2 && !$('s', u2)) u2.appendChild(el('s', '', eur(oldP)));
          var tot = $('.p-total', tr);
          if (tot && !$('.m3-line-save', tot)) tot.appendChild(el('small', 'm3-line-save', 'U\u0161etr\u00edte ' + eur((oldP - newP) * qty)));
        }
      }
      /* pri percente zľavy nechceme bublinu s otáznikom – atribúty tooltipu
         čítame vyššie, tu ich odstránime, aby ju Shoptet nemal z čoho postaviť */
      if (disc) {
        disc.removeAttribute('data-original-title');
        disc.removeAttribute('title');
        disc.removeAttribute('data-toggle');
        disc.classList.remove('show-tooltip', 'acronym');
      }
      var rm = $('.p-total form.inline, .p-total form', tr);
      if (rm) { var cell = el('td', 'm3-acts'); cell.appendChild(rm); tr.appendChild(cell); }
    });
  }

  // pás dopravy zdarma prepíšeme do znenia z prototypu, ukazovateľ Shoptetu necháme
  function freeText(ex) {
    var sp = $('span', ex); if (!sp || sp.getAttribute('data-m3')) return;
    sp.setAttribute('data-m3', '1');
    var bar = $('.price-range', ex);
    var m = txt(sp).match(/([\d\s.,]+)\s*\u20ac/);
    sp.innerHTML = m ? 'Do dopravy zdarma v\u00e1m ch\u00fdba <b>' + m[1].trim() + ' \u20ac</b>' : 'M\u00e1te dopravu zdarma \uD83C\uDF89';
    if (bar) sp.appendChild(bar);
    var nas = ex.querySelector('.m3-free-bar'); if (nas) nas.remove();
  }

  // ukazovateľ do dopravy zdarma ako v prototype
  function ukazovatel(ex, chyba) {
    var n = ex.querySelector('.m3-free-bar');
    if (!n) { n = el('div', 'm3-free-bar', '<i></i>'); ex.appendChild(n); }
    if (!n.firstChild) n.innerHTML = '<i></i>';
    var limit = 0, nas = window.MojeNastavenia || {};
    var l = (nas['doprava zdarma od'] || '').match(/[\d.,]+/);
    if (l) limit = parseFloat(l[0].replace(',', '.'));
    var pct = 100;
    if (chyba && limit > 0) {
      var ch = parseFloat(String(chyba).replace(/\s/g, '').replace(',', '.'));
      if (!isNaN(ch)) pct = Math.max(4, Math.min(100, Math.round((1 - ch / limit) * 100)));
    }
    if (n.firstChild.style.width !== pct + '%') n.firstChild.style.width = pct + '%';
    n.setAttribute('aria-hidden', 'true');
  }

  function head() {
    var table = $('.cart-table'); if (!table || $('.m3-sh-head')) return;
    var n = 0;
    $$('.cart-table tbody tr.removeable').forEach(function (tr) { n += +(($('input.amount', tr) || {}).value || 1); });
    var total = txt($('.summary-wrapper [data-testid="recapFullPrice"]')) || txt($('.m3-sum .m3-total dd'));
    var h = el('header', 'm3-sh-head', '<h1>Košík</h1><p class="m3-sh-sub">' + n + ' ' + word(n) + (total ? ' · spolu ' + total : '') + '</p>');
    table.parentNode.insertBefore(h, table);
    // doprava zdarma nad zoznamom
    var ex = $('.extra.delivery');
    if (ex) { ex.classList.add('m3-cart-free'); freeText(ex); table.parentNode.insertBefore(ex, table); }
  }

  // odkaz „Späť do obchodu“ pod zoznam, ako v prototype
  function under() {
    var table = $('.cart-table'), back = $('.next-step-back');
    if (!table || !back || $('.m3-sh-under')) return;
    var u = el('div', 'm3-sh-under');
    back.classList.add('m3-sh-back');
    back.innerHTML = BACK + '<span>Pokra\u010dova\u0165 v n\u00e1kupe</span>';
    u.appendChild(back);
    u.appendChild(clearBtn());
    var sum = $('.cart-summary');
    (sum || table).parentNode.insertBefore(u, (sum || table).nextSibling);
  }

  // zhrnutie: nadpis, kupón a poznámka k doprave
  function summary() {
    var box = $('.summary-wrapper .box'); if (!box || $('.m3-sum-head')) return;
    box.insertBefore(el('h2', 'm3-sum-head', 'Zhrnutie'), box.firstChild);
    var coupon = $('.discount-coupon');
    if (coupon) {
      var wrap = el('div', 'm3-sh-code', '<label for="discountCouponCode">Zľavový kód alebo poukážka</label>');
      wrap.appendChild(coupon);
      box.insertBefore(wrap, box.children[1] || null);
      var applied = $('.applied-coupon', coupon);
      if (applied) {
        /* kupón je už vložený: Shoptet tu má text a tlačidlo na odstránenie,
           nie pole na zadanie – náš vlastný popis preč a tlačidlo pomenovať pravdivo */
        wrap.classList.add('m3-sh-code--vlozeny');
        var lb = $('label', wrap); if (lb) lb.remove();
        var rb = $('button[type=submit], input[type=submit]', applied);
        if (rb) { if (rb.tagName === 'INPUT') rb.value = 'Odstr\u00e1ni\u0165'; else rb.textContent = 'Odstr\u00e1ni\u0165'; }
      } else {
        var inp = $('#discountCouponCode', coupon) || $('input[type=text]', coupon);
        if (inp) inp.placeholder = 'Napr. VITAJ10';
        var cb = $('button[type=submit], input[type=submit]', coupon);
        if (cb) { if (cb.tagName === 'INPUT') cb.value = 'Pou\u017ei\u0165'; else cb.textContent = 'Pou\u017ei\u0165'; }
      }
      var gifts = $('.cart-summary h2, .cart-summary .h4');
      var ec = $('.extras-col .discount-coupon') ? null : $('.extras-col');
      if (gifts && !$('.extras-col .extra')) gifts.classList.add('m3-moved');
    }
    var cta = $('#continue-order-button', box) || $('.next-step-forward', box);
    if (cta) {
      var lab = $('.order-button-text', cta) || cta;
      lab.textContent = 'Pokra\u010dova\u0165 k pokladni';
      box.appendChild(el('p', 'm3-sh-note', 'Cenu dopravy vyberiete v \u010fal\u0161om kroku. Ceny s\u00fa s DPH.'));
    }
  }

  // „Vyprázdniť košík“ – postupne odošle odoberacie formuláre Shoptetu
  function clearBtn() {
    var b = el('button', 'm3-sh-clear', 'Vypr\u00e1zdni\u0165 ko\u0161\u00edk');
    b.type = 'button';
    b.onclick = function () {
      if (!window.confirm('Naozaj chcete vypr\u00e1zdni\u0165 ko\u0161\u00edk?')) return;
      b.disabled = true;
      var forms = $$('.cart-table tbody tr.removeable form[action*="deleteCartItem"]'), i = 0;
      (function next() {
        if (i >= forms.length) { location.reload(); return; }
        var f = forms[i++], d = new FormData(f);
        try { if (window.shoptet && window.shoptet.csrf && window.shoptet.csrf.token) d.append('__csrf__', window.shoptet.csrf.token); } catch (e) {}
        fetch(f.action, { method: 'POST', body: d, headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(next, next);
      })();
    };
    return b;
  }

  // kroky nákupu nad celú šírku, ako v prototype
  function stepsTop() {
    var st = $('.cart-header'), row = $('.cart-row');
    if (st && row && st.parentNode !== row.parentNode) row.parentNode.insertBefore(st, row);
  }

  // názvy krokov podľa prototypu
  function steps() {
    var map = { 'N\u00e1kupn\u00fd ko\u0161\u00edk': 'Ko\u0161\u00edk', 'Doprava & platba': 'Doprava a platba', 'Inform\u00e1cie o V\u00e1s': '\u00dadaje o v\u00e1s' };
    $$('.cart-header .step span').forEach(function (s2) { var t2 = txt(s2); if (map[t2]) s2.textContent = map[t2]; });
  }

  // rozpis v zhrnutí: medzisúčet, doprava, spolu, úspora
  function sums() {
    var pw = $('.summary-wrapper .price-wrapper'); if (!pw || pw.getAttribute('data-m3')) return;
    var total = txt($('[data-testid="recapFullPrice"]', pw)); if (!total) return;
    pw.setAttribute('data-m3', '1');
    var qty = 0, saved = 0, pred = 0, po = 0;
    $$('.cart-table tbody tr.removeable').forEach(function (tr) {
      var n = +(($('input.amount', tr) || {}).value || 1);
      qty += n;
      var sv = $('.m3-line-save', tr); if (sv) saved += num(txt(sv));
      /* cena za kus pred riadkovou zľavou (kupón, množstevná, vernostná)
         a súčet riadku po nej – rozdiel je zľava, ktorú Shoptet v zhrnutí
         vôbec nevypisuje */
      var jedn = num(txt($('[data-testid="cartItemDiscount"] .price-final', tr)) || txt($('.m3-line-unit', tr)));
      var bunka = $('.p-total', tr), sucet = 0;
      if (bunka) {
        var k = bunka.cloneNode(true);
        $$('.m3-line-save, .p-label', k).forEach(function (x) { x.remove(); });
        sucet = num(txt(k));
      }
      if (jedn && sucet) { pred += jedn * n; po += sucet; }
    });
    var zlava = Math.round((pred - po) * 100) / 100;
    var kod = '';
    var kupon = $('.applied-coupon strong');
    if (kupon) { var mk = txt(kupon).match(/\u010d\u00edslo\s+(\S+)/i); kod = mk ? mk[1] : ''; }
    var free = /zadarmo|zdarma/i.test(txt($('.m3-cart-free')));
    var dl = el('dl', 'm3-sum');
    var row = function (dt, dd, cls) {
      var d = el('div', cls || '');
      d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d);
    };
    row('Medzis\u00fa\u010det (' + qty + ' ' + ks(qty) + ')', eur(zlava > 0.005 ? pred : num(total)));
    if (zlava > 0.005) row(kod ? 'Z\u013eavov\u00fd k\u00f3d ' + kod : 'Z\u013eava', '\u2212' + eur(zlava), 'm3-disc');
    row('Doprava', free ? 'zdarma' : 'vypo\u010d\u00edtame v \u010fal\u0161om kroku');
    row('Spolu s DPH', total, 'm3-total');
    if (saved > 0) row('U\u0161etrili ste na akci\u00e1ch', eur(saved), 'm3-save');
    try {
      sessionStorage.setItem('m3-free', txt($('.m3-cart-free')));
      var pb = $('.m3-cart-free .price-range > div');
      sessionStorage.setItem('m3-free-pct', pb ? (pb.style.width || '') : '');
      sessionStorage.setItem('m3-saved', saved > 0 ? eur(saved) : '');
      /* zľavu z riadkov (kupón, množstevná, vernostná) si odovzdáme do pokladne –
         Shoptet ju tam nevypisuje vôbec */
      sessionStorage.setItem('m3-zlava', zlava > 0.005 ? String(zlava) : '');
      sessionStorage.setItem('m3-zlava-kod', zlava > 0.005 ? kod : '');
      sessionStorage.setItem('m3-pred', zlava > 0.005 ? String(pred) : '');
    } catch (e) {}
    pw.innerHTML = '';
    pw.appendChild(dl);
  }

  // istoty pod zhrnutím
  function trust() {
    var box = $('.summary-wrapper .box'); if (!box || $('.m3-trust')) return;
    var dt = txt($('.delivery-time')).replace(/^Doru\u010denie mo\u017en\u00e9 do:?\s*/i, '');
    var items = [[ICO.ret, '<b>30 dn\u00ed na vr\u00e1tenie</b> bez udania d\u00f4vodu']];
    if (dt) items.push([ICO.box, '<b>Doru\u010denie mo\u017en\u00e9 do ' + dt + '</b>']);
    items.push([ICO.check, '<b>Bezpe\u010dn\u00fd n\u00e1kup</b> cez \u0161ifrovan\u00e9 pripojenie']);
    var ul = el('ul', 'm3-trust', items.map(function (it) { return '<li>' + it[0] + '<span>' + it[1] + '</span></li>'; }).join(''));
    box.parentNode.insertBefore(ul, box.nextSibling);
  }

  // pokladňa (kroky 2 a 3): rovnaké kroky nákupu a nadpis podľa aktívneho kroku
  function checkout() {
    document.body.classList.add('m3-cart', 'm3-co');
    var st = $('.cart-header'); if (!st) return;
    stepsTop();
    if ($('.m3-sh-head')) return;
    var act = $('.step.active span, .step.active strong');
    var host = $('#checkoutContent .cart-content') || $('#checkoutContent');
    if (!host) return;
    host.insertBefore(el('header', 'm3-sh-head', '<h1>' + (txt(act) || 'Objedn\u00e1vka') + '</h1>'), host.firstChild);
  }

  // prázdny košík podľa prototypu
  var CART_ICO = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/></svg>';
  function shopHref() {
    var a = $('#navigation a[href^="/"], .menu-level-1 a[href^="/"], .navigation-in a[href^="/"]');
    var h = a && a.getAttribute('href');
    return h && h.length > 2 ? h : '/';
  }
  function emptyState() {
    if ($('.cart-table') || $('.m3-sh-empty')) return;
    var wrap = $('#content-wrapper .content-inner') || $('main#content') || $('#content-wrapper');
    if (!wrap) return;
    document.body.classList.add('m3-cart-empty');
    wrap.classList.add('m3-empty-host');
    var box = el('div', 'm3-sh-empty',
      '<span class="m3-sh-empty-ico">' + CART_ICO + '</span>' +
      '<h1>Ko\u0161\u00edk je zatia\u013e pr\u00e1zdny</h1>' +
      '<p>Vyberte si nie\u010do pekn\u00e9 do kuchyne, na cesty alebo pre deti.</p>');
    var btns = el('div', 'm3-sh-empty-btns');
    var a = document.createElement('a');
    a.className = 'm3-sh-empty-btn';
    a.href = shopHref();
    a.innerHTML = 'Pozrie\u0165 produkty ' + ARROW;
    btns.appendChild(a);
    box.appendChild(btns);
    wrap.insertBefore(box, wrap.firstChild);
  }

  // mínus sa nedá použiť pri jednom kuse – zošedne, ako v prototype
  function minus() {
    $$('.cart-table tbody tr.removeable').forEach(function (tr) {
      var i = $('input.amount', tr), d = $('.decrease', tr);
      if (!i || !d) return;
      var min = +(i.getAttribute('min') || 1) || 1;
      d.classList.toggle('m3-off', (+i.value || 1) <= min);
    });
  }

  // vysúvací panel košíka sprava (ako v prototype)
  function panel() {
    var w = document.getElementById('cart-widget'); if (!w) return;
    document.body.classList.add('m3-cartbox');
    if (!$('.m3-cart-head', w)) {
      var h = el('div', 'm3-cart-head');
      h.innerHTML = '<span>Ko\u0161\u00edk</span><button type="button" class="m3-cart-x" aria-label="Zavrie\u0165">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
      w.insertBefore(h, w.firstChild);
      $('.m3-cart-x', h).addEventListener('click', function () {
        w.m3klik = false;
        w.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('m3-cart-open');
      });
    }
    if (!w.getAttribute('data-m3obs')) {
      w.setAttribute('data-m3obs', '1');
      var otvor = function (ano) {
        w.m3klik = ano;
        w.setAttribute('aria-hidden', ano ? 'false' : 'true');
        document.body.classList.toggle('m3-cart-open', ano);
      };
      // panel sa otvára kliknutím na ikonu, nie prejdením myšou
      var syn = function () {
        var vidno = w.getAttribute('aria-hidden') === 'false' && !w.classList.contains('m3-cart-off');
        if (vidno && !w.m3klik) { w.setAttribute('aria-hidden', 'true'); return; }
        document.body.classList.toggle('m3-cart-open', vidno);
      };
      new MutationObserver(syn).observe(w, { attributes: true, attributeFilter: ['aria-hidden', 'class'] });
      syn();
      document.addEventListener('click', function (e) {
        var ikona = e.target.closest && e.target.closest('.cart-widget a.toggle-window, a.toggle-window.cart-count');
        if (ikona) { e.preventDefault(); otvor(!w.m3klik); return; }
        if (!w.m3klik) return;
        if (e.target.closest && (e.target.closest('#cart-widget') || e.target.closest('.m3-cart-x'))) return;
        otvor(false);
      }, true);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.m3klik) otvor(false); });
      w.addEventListener('click', function (e) { if (e.target.closest('.m3-cart-x')) otvor(false); });
    }

    var vnutro = $('.cart-widget-inner', w);
    var doprava = vnutro && $('.cart-free-shipping', vnutro);
    if (doprava && vnutro.firstElementChild !== doprava) vnutro.insertBefore(doprava, vnutro.firstChild);
    if (doprava) panelFree(doprava);

    var box = $('.cart-widget-button', w); if (!box) return;
    var cena = txt($('.cart-price')) || '';
    var sum = $('.m3-cart-sum', box);
    if (cena) {
      if (!sum) { sum = el('div', 'm3-cart-sum'); box.insertBefore(sum, box.firstChild); }
      sum.innerHTML = '<span>Spolu</span><b>' + cena + '</b>';
    } else if (sum) { sum.remove(); }
    if (!$('.m3-cart-all', box)) {
      var a = el('a', 'm3-cart-all', 'Zobrazi\u0165 ko\u0161\u00edk');
      a.href = '/kosik/';
      box.appendChild(a);
    }
  }

  // vysúvací košík: znenie a ukazovateľ ako v prototype
  function panelFree(ex) {
    var t = txt(ex);
    var m = t.match(/([\d\s.,]+)\s*\u20ac/);
    var nove = m ? 'Do dopravy zdarma v\u00e1m ch\u00fdba <b>' + m[1].trim() + ' \u20ac</b>' : 'M\u00e1te dopravu zdarma \uD83C\uDF89';
    var hl = ex.querySelector('.m3-free-txt');
    if (!hl) {
      ex.innerHTML = '';
      hl = el('div', 'm3-free-txt');
      ex.appendChild(hl);
    }
    if (hl.getAttribute('data-t') !== nove) { hl.innerHTML = nove; hl.setAttribute('data-t', nove); }
    ukazovatel(ex, m ? m[1] : null);
  }

  // okno „Pridané do košíka“: pás dopravy zdarma ako v košíku
  function popupFree() {
    var ex = $('#colorbox .advanced-order .extra.delivery'); if (!ex) return;
    ex.classList.add('m3-cart-free');
    freeText(ex);
  }

  function start() {
    panel();
    popupFree();
    if (document.body.classList.contains('ordering-process') && !$('#cart-wrapper')) { steps(); checkout(); return; }
    if (!$('#cart-wrapper')) return;
    document.body.classList.add('m3-cart');
    emptyState();
    rows(); head(); under(); summary(); sums(); trust(); steps(); stepsTop(); minus();
  }
  var t;
  function boot() {
    start();
    ['input', 'change', 'click'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (e.target.closest && e.target.closest('.cart-table')) setTimeout(minus, 40);
      }, true);
    });
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 60); }).observe(document.body, { childList: true, subtree: true });
    // vysúvací košík sa prestavuje sám – sledujeme ho zvlášť, aby to nezávisel na odklade start()
    var w0 = document.getElementById('cart-widget');
    if (w0) { var tp; new MutationObserver(function () { clearTimeout(tp); tp = setTimeout(panel, 80); }).observe(w0, { childList: true, subtree: true }); }
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.cart-widget a.toggle-window, a.toggle-window.cart-count')) setTimeout(panel, 150);
    }, true);

    // okno „Pridané do košíka“ sa do stránky vkladá až po kliknutí – sledujeme ho zvlášť
    new MutationObserver(function (zmeny) {
      for (var i = 0; i < zmeny.length; i++) {
        var pridane = zmeny[i].addedNodes;
        for (var j = 0; j < pridane.length; j++) {
          var n = pridane[j];
          if (n.nodeType !== 1) continue;
          if (n.id === 'colorbox' || (n.querySelector && n.querySelector('.advanced-order'))) { setTimeout(popupFree, 40); return; }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.add-to-cart-button, .btn-cart')) {
        [300, 900, 1800].forEach(function (ms) { setTimeout(popupFree, ms); });
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
/* =====================================================================
   v3.11 – pokladňa: zhrnutie objednávky podľa prototypu (pokladna.html)
   Prepisujú sa len popisky a usporiadanie súhrnu, ceny a výber rieši Shoptet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var ks = function (n) { return n === 1 ? 'kus' : (n >= 2 && n <= 4 ? 'kusy' : 'kusov'); };
  var ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>'
  };

  // logo alebo ikonka pri každej možnosti (keď logo chýba alebo sa nenačíta)
  var SVG = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var PIC = {
    truck: SVG('<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    home: SVG('<path d="M3 10 12 4l9 6v10H3z"/><path d="M9 20v-6h6v6"/>'),
    card: SVG('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>'),
    bank: SVG('<path d="M3 9 12 4l9 5M4 9v9M20 9v9M9 9v9M15 9v9M3 20h18"/>'),
    cash: SVG('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>')
  };
  function icon(name, pay) {
    if (/dobierk/i.test(name)) return PIC.cash;
    if (/prevod|\u00fa\u010det|ucet|banko|faktur/i.test(name)) return PIC.bank;
    if (/kart|online|google|apple|pay|br\u00e1n/i.test(name)) return PIC.card;
    if (/osobn|odber|predajn|vyzdvi/i.test(name)) return PIC.home;
    return pay ? PIC.card : PIC.truck;
  }
  function logos() {
    $$('.radio-wrapper').forEach(function (w) {
      var lab = $('label', w); if (!lab) return;
      var name = txt($('.shipping-billing-name', w));
      var pay = !!$('input[name=billingId]', w);
      var box = $('.payment-logo, .shipping-billing-logo', lab);
      var im = box && $('img', box);
      var bad = !im || (im.complete && !im.naturalWidth);
      if (im && !im.complete) { im.addEventListener('error', function () { logos(); }); return; }
      if (!bad) return;
      if (!box) { box = el('span', 'payment-logo'); lab.insertBefore(box, lab.firstChild); }
      if (box.getAttribute('data-m3')) return;
      box.setAttribute('data-m3', '1');
      box.innerHTML = '<span class="m3-ico">' + icon(name, pay) + '</span>';
    });
  }

  // Firemné údaje si Shoptet prepína sám cez data-unveil="company-info".
  // Keď sme polia vyberali do vlastného bloku, prepínač sa správal nespoľahlivo,
  // tak ho necháme tak a iba ho presunieme na správne miesto (pozri krok3).
  function company() { return; }
  function companyStary() {
    var ids = ['companyId', 'vatId', 'billCompany'], gs = [];
    ids.forEach(function (id) { var f = $('#' + id); if (f) { var g = f.closest('.form-group'); if (g) gs.push([f, g]); } });
    if (gs.length < 2 || $('.m3-firm')) return;
    var host = gs[0][1].parentNode;
    var box = el('div', 'm3-firm');
    var filled = gs.some(function (x) { return (x[0].value || '').trim(); });
    gs.forEach(function (x) { box.appendChild(x[1]); });
    // za adresu (pred prepínač doručovacej adresy alebo na koniec sekcie)
    host.appendChild(box);
    var wrap = el('div', 'form-group m3-firm-switch');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'm3-firm-cb'; cb.checked = filled;
    var lb = document.createElement('label'); lb.className = 'whole-width'; lb.htmlFor = 'm3-firm-cb'; lb.textContent = 'Nakupujem na firmu';
    wrap.appendChild(cb); wrap.appendChild(lb);
    host.insertBefore(wrap, box);
    box.hidden = !filled;
    cb.addEventListener('change', function () { box.hidden = !cb.checked; });
  }

  // vysvetlivky pod poľami, ako v prototype
  var HINT = {
    email: 'Sem po\u0161leme potvrdenie a inform\u00e1cie o doru\u010den\u00ed.',
    phone: 'Kuri\u00e9r v\u00e1m zavol\u00e1 alebo po\u0161le SMS pred doru\u010den\u00edm.'
  };
  function hints() {
    Object.keys(HINT).forEach(function (id) {
      var f = $('#' + id); if (!f) return;
      var g = f.closest('.form-group'); if (!g || $('.m3-hint', g)) return;
      g.appendChild(el('small', 'm3-hint', HINT[id]));
    });
  }

  // mesto a PSČ vedľa seba, ako v prototype
  function pairs() {
    [['billCity', 'billZip'], ['deliveryCity', 'deliveryZip']].forEach(function (p2) {
      var a = $('#' + p2[0]), b = $('#' + p2[1]);
      if (!a || !b) return;
      var ga = a.closest('.form-group'), gb = b.closest('.form-group');
      if (!ga || !gb || ga.parentNode !== gb.parentNode || ga.parentNode.classList.contains('m3-pair')) return;
      if (ga.nextElementSibling !== gb) return;
      var w = el('div', 'm3-pair');
      ga.parentNode.insertBefore(w, ga);
      w.appendChild(ga); w.appendChild(gb);
    });
  }

  // náhľady produktov do súhrnu – Shoptet ich v rekapitulácii nemá
  function img(a) {
    var key = 'm3img:' + a.pathname, c;
    try { c = localStorage.getItem(key); } catch (e) {}
    var put = function (src) {
      if (!src || $('.m3-mini-img', a.closest('.cart-item'))) return;
      var w = el('span', 'm3-mini-img', '<img src="' + src + '" alt="" loading="lazy">');
      a.closest('.cart-item').insertBefore(w, a.closest('.cart-item').firstChild);
    };
    if (c) { put(c); return; }
    fetch(a.href).then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      var m = d.querySelector('meta[property="og:image"]');
      var src = m ? m.content : (d.querySelector('.p-image img') || {}).src;
      if (!src) return;
      try { localStorage.setItem(key, src); } catch (e) {}
      put(src);
    }).catch(function () {});
  }

  // nadpisy sekcií a spätný odkaz podľa prototypu
  function heads() {
    $$('#order-form h2, .co-box h2').forEach(function (h) {
      var t = txt(h);
      if (t === 'Zvo\u013ete sp\u00f4sob dopravy') h.textContent = 'Sp\u00f4sob dopravy';
      if (t === 'Zvo\u013ete sp\u00f4sob platby') h.textContent = 'Sp\u00f4sob platby';
      if (t === 'Osobn\u00e9 \u00fadaje') h.textContent = 'Kontakt';
    });
    var b = $('.next-step-back');
    if (b && txt(b) === 'Sp\u00e4\u0165') {
      var k2 = document.body.className.indexOf('in-krok-2') > -1;
      b.innerHTML = '<span>' + (k2 ? 'Sp\u00e4\u0165 na dopravu' : 'Sp\u00e4\u0165 do ko\u0161\u00edka') + '</span>';
    }
  }

  // pás „doprava zdarma“ – text si prenesieme z košíka, Shoptet ho v pokladni nemá
  function freeBar() {
    var h = $('.m3-sh-head'); if (!h || $('.m3-co-free')) return;
    var t2 = ''; try { t2 = sessionStorage.getItem('m3-free') || ''; } catch (e) {}
    if (!t2) return;
    var pct = ''; try { pct = sessionStorage.getItem('m3-free-pct') || ''; } catch (e) {}
    var bar = pct ? '<div class="m3-co-bar"><i style="width:' + pct + '"></i></div>' : '';
    h.parentNode.insertBefore(el('div', 'm3-co-free', '<strong>' + t2 + '</strong>' + bar), h.nextSibling);
  }

  // súhrn: medzisúčet, doprava a platba, spolu s DPH
  function recap() {
    var box = $('#summary-box, .order-summary-inner'); if (!box) return;
    var h = $('h2', box); if (h && txt(h) !== 'Vaša objednávka') h.textContent = 'Vaša objednávka';
    $$('.cart-item .cart-item-name a', box).forEach(img);
    $$('.cart-item', box).forEach(function (it) {
      if (it.getAttribute('data-m3')) return;
      var am = $('.cart-item-amount', it), pr = $('.cart-item-price', it), nm = $('.cart-item-name', it);
      if (!am || !pr || !nm) return;
      it.setAttribute('data-m3', '1');
      var n = parseInt(txt(am), 10) || 1;
      var sum = parseFloat(txt(pr).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) || 0;
      var unit = n ? (sum / n).toFixed(2).replace('.', ',') + ' \u20ac' : '';
      nm.appendChild(el('span', 'm3-mini-q', n + ' ks \u00d7 ' + unit));
      am.classList.add('m3-hid');
    });
    var price = $('.order-summary-item.price', box); if (!price || price.getAttribute('data-m3')) return;
    var total = txt($('[data-testid="recapFullPrice"]', price)); if (!total) return;
    price.setAttribute('data-m3', '1');
    var qty = 0;
    $$('.cart-item-amount', box).forEach(function (a) { qty += parseInt(txt(a), 10) || 0; });
    var dl = el('dl', 'm3-sum');
    var row = function (dt, dd, cls) { var d = el('div', cls || ''); d.appendChild(el('dt', '', dt)); d.appendChild(el('dd', '', dd)); dl.appendChild(d); };
    var goods = txt($('[data-testid="recapItemTotalPrice"]', box));
    /* zľava z košíka (kupón, množstevná, vernostná) – Shoptet ju v pokladni
       nevypisuje, berieme ju z košíka a ukazujeme, len ak sedí na haliere */
    var zl = 0, zlKod = '', zlPred = 0;
    try {
      zl = parseFloat(sessionStorage.getItem('m3-zlava') || '0') || 0;
      zlKod = sessionStorage.getItem('m3-zlava-kod') || '';
      zlPred = parseFloat(sessionStorage.getItem('m3-pred') || '0') || 0;
    } catch (e) {}
    var cisto = function (x) { return parseFloat(String(x || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) || 0; };
    var sedi = zl > 0.005 && zlPred > 0 && Math.abs(cisto(goods) - (zlPred - zl)) < 0.02;
    var ciastka = function (n) { return n.toFixed(2).replace('.', ',') + ' \u20ac'; };
    if (goods) row('Medzisúčet (' + qty + ' ' + ks(qty) + ')', sedi ? ciastka(zlPred) : goods);
    if (sedi) row(zlKod ? 'Z\u013eavov\u00fd k\u00f3d ' + zlKod : 'Z\u013eava', '\u2212' + ciastka(zl), 'm3-disc');
    // riadky dopravy a platby, ktoré Shoptet pridá po výbere
    $$('.recapitulation-single').forEach(function (r) {
      var info = $('.recapitulation-shipping-billing-info', r) || $('strong', r); if (!info) return;
      var pr = $('[data-testid="recapItemPrice"]', info), dd = txt(pr);
      var name = txt(info); if (pr) name = name.replace(dd, '').trim();
      var zero = !parseFloat(dd.replace(/[^\d,.]/g, '').replace(',', '.'));
      if (name && dd) { row(name, (/zadarmo|zdarma/i.test(dd) || zero) ? 'zdarma' : dd); r.classList.add('m3-hid'); }
    });
    var rec = $('.order-recapitulation'); if (rec) rec.classList.add('m3-hid');
    $$('.order-summary-item', box).forEach(function (r) {
      if (r.classList.contains('price') || r.classList.contains('helper')) return;
      var c = r.children, dt = txt(c[0]).replace(/:$/, ''), dd = txt(c[1]);
      if (dt && dd) { row(dt, dd, /z\u013eav|kup[\u00f3o]n|pouk[\u00e1a][\u017ez]/i.test(dt) ? 'm3-disc' : ''); r.classList.add('m3-hid'); }
    });
    var helper = $('.order-summary-item.helper', box); if (helper) helper.classList.add('m3-hid');
    row('Spolu s DPH', total, 'm3-total');
    var sv = ''; try { sv = sessionStorage.getItem('m3-saved') || ''; } catch (e) {}
    if (sv) row('U\u0161etrili ste na akci\u00e1ch', sv, 'm3-save');
    var pw = $('.price-wrapper', price);
    if (pw) { pw.innerHTML = ''; pw.appendChild(dl); } else { price.innerHTML = ''; price.appendChild(dl); }
  }

  // pod tlačidlom: ubezpečenie podľa zvolenej platby (iba to, čo e-shop vie zaručiť)
  function payNote() {
    var box = $('#checkoutSidebar, .order-summary') || $('#summary-box'); if (!box) return;
    var btn = $('.next-step-forward, #submit-order', box); if (!btn) return;
    var on = $$('.radio-wrapper').filter(function (w) { var i = $('input[name=billingId]', w); return i && i.checked; })[0];
    var name = on ? txt($('.shipping-billing-name', on)) : '';
    if (!name) {
      var rp = $('[data-testid="recapPaymentMethod"]');
      if (rp) { var pr2 = $('[data-testid="recapItemPrice"]', rp); name = txt(rp); if (pr2) name = name.replace(txt(pr2), '').trim(); }
    }
    var note = /dobierk/i.test(name) ? 'Zaplatíte až pri prevzatí balíka.'
      : /prevod|účet|ucet|banko/i.test(name) ? 'Objednávku odošleme, keď platba príde na účet.'
        : /kart|online|google|apple|pay/i.test(name) ? 'Platbu spracuje zabezpečená platobná brána.' : '';
    var p = $('.m3-pay-note', box.parentNode || box);
    if (!note) { if (p) p.remove(); return; }
    if (!p) { p = el('p', 'm3-pay-note'); (btn.closest('.next-step') || btn).appendChild(p); }
    if (txt(p) !== note) p.textContent = note;
  }

  // hlavné tlačidlo patrí do boxu so súhrnom, späť do košíka pod možnosti vľavo
  function ctaInBox() {
    var box = $('#summary-box, .order-summary-inner'); if (!box) return;
    var step = $('.next-step'); if (!step) return;
    var btn = $('.next-step-forward, #submit-order, #orderFormButton', step);
    if (btn) {
      var k2 = /krok-2|krok-3/.test(location.pathname) || document.body.classList.contains('in-krok-2');
      var lab = $('.order-button-text', btn) || btn;
      var want = k2 ? txt(lab) : 'Pokra\u010dova\u0165 na \u00fadaje o v\u00e1s';
      if (!k2 && txt(lab) !== want) lab.textContent = want;
    }
    var back = $('.next-step-back', step);
    if (back) {
      var left = $('.cart-content .co-nav') || null;
      if (!left) {
        var host = $('#checkoutContent .cart-content') || $('#checkoutContent');
        if (host) { left = el('div', 'co-nav'); host.appendChild(left); }
      }
      if (left && back.parentNode !== left) left.appendChild(back);
    }
    if (step.parentNode !== box) box.appendChild(step);
  }

  // „ZADARMO“ píšeme ako v prototype
  function zeroText() {
    $$('.payment-shipping-price.for-free, .shipping-price.for-free, .payment-price.for-free').forEach(function (e) {
      if (/^\s*zadarmo\s*$/i.test(e.textContent)) e.textContent = 'zdarma';
    });
  }

  function trust() {
    var box = $('#summary-box, .order-summary-inner'); if (!box || $('.m3-trust')) return;
    var ul = el('ul', 'm3-trust',
      '<li>' + ICO.ret + '<span><b>30 dní na vrátenie</b> bez udania dôvodu</span></li>' +
      '<li>' + ICO.box + '<span><b>Balíme čo najskôr</b> a dáme vám vedieť e-mailom</span></li>');
    var host = box.closest('#checkoutSidebar') || box.parentNode;
    host.appendChild(ul);
  }


  /* ---------- 3. krok: Údaje o vás podľa prototypu ---------- */
  function krok3() {
    if (!$('#order-form') || !$('#billFullName')) return;

    // e-mail ako prvé pole kontaktu
    var em = $('#email'), nm = $('#billFullName');
    if (em && nm) {
      var ge = em.closest('.form-group'), gn = nm.closest('.form-group');
      if (ge && gn && ge.parentNode === gn.parentNode && gn.previousElementSibling !== ge) ge.parentNode.insertBefore(ge, gn);
    }

    // prepínač „Objednávam na firmu“ necháme celý na Shoptete
    var moj = $('#m3-firm-cb');
    if (moj) { var gm = moj.closest('.form-group'); if (gm) gm.remove(); }

    // 16. 12.: nákup na firmu je dočasne skrytý (Daniel). Keď sa bude vracať,
    // stačí zmazať tento blok a pravidlá v CSS; polia ostávajú v DOM prázdne.
    var firmSw = $('#company-shopping');
    if (firmSw) {
      if (firmSw.checked) { firmSw.checked = false; firmSw.dispatchEvent(new Event('change', { bubbles: true })); }
      var gfs = firmSw.closest('.form-group');
      if (gfs) gfs.style.setProperty('display', 'none', 'important');
      var cinfo = $('#company-info');
      if (cinfo) cinfo.style.setProperty('display', 'none', 'important');
    }

    // krajina: vysvetlivka ako v prototype
    var kraj = $('#billCountryId');
    if (kraj) {
      var gk = kraj.closest('.form-group');
      if (gk) {
        var st = $('.m3-hint', gk); if (st) st.remove();
        gk.classList.add('m3-country');
        var pk = gk.querySelector('p.label.js-location');
        if (pk && !/Krajina/.test(pk.textContent)) pk.textContent = 'Krajina';
        var dupl = gk.querySelectorAll('label.js-location--hidden, .form-control-wrapper.js-location--hidden');
        for (var di = 0; di < dupl.length; di++) dupl[di].style.setProperty('display', 'none', 'important');
        $$('.form-control-wrapper .js-location-change, .form-control-wrapper a, .form-control-wrapper em, .form-control-wrapper i', gk)
          .forEach(function (x) { x.style.setProperty('display', 'none', 'important'); });
      }
    }

    // poznámka k objednávke je rovno otvorená
    var ad = $('#add-note'), nb = $('#note');
    if (ad && nb) {
      var gad = ad.closest('.form-group');
      if (!ad.checked) { ad.checked = true; ad.dispatchEvent(new Event('change', { bubbles: true })); }
      nb.classList.remove('js-hidden');
      nb.hidden = false;
      if (gad) gad.classList.add('m3-hid');
      var lr = $('label[for="remark"]', nb);
      if (lr && !/Pozn\u00e1mka k objedn\u00e1vke/.test(txt(lr))) lr.innerHTML = 'Pozn\u00e1mka k objedn\u00e1vke <span>(nepovinn\u00e9)</span>';
    }

    // newsletter: prihlásenie namiesto odhlásenia
    var nl = $('#sendNewsletter');
    if (nl && !$('.m3-nl')) {
      var gnl = nl.closest('.form-group');
      if (gnl) {
        var w = el('div', 'form-group m3-nl');
        var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'm3-nl-cb'; cb.checked = !nl.checked;
        var l2 = document.createElement('label'); l2.className = 'whole-width'; l2.htmlFor = 'm3-nl-cb';
        l2.textContent = 'Chcem dost\u00e1va\u0165 tipy, recepty a akcie e-mailom';
        w.appendChild(cb); w.appendChild(l2);
        w.appendChild(el('small', 'm3-hint', 'Odhl\u00e1si\u0165 sa d\u00e1 kedyko\u013evek.'));
        gnl.parentNode.insertBefore(w, gnl);
        gnl.classList.add('m3-hid');
        cb.addEventListener('change', function () {
          nl.checked = !cb.checked;
          nl.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
    }

    // podnadpis s prihlásením ako v prototype – len pre neprihláseného zákazníka.
    // Shoptet vykresľuje svoje tlačidlo „Prihlásiť sa do môjho účtu“ iba vtedy,
    // keď zákazník prihlásený nie je, a jeho odkaz už vracia späť na 3. krok.
    var hl = $('.m3-sh-head h1');
    var lb = $('#order-form a.login-button') || $('a.login-button');
    var stary = $('.m3-co-login');
    if (!lb) {
      if (stary) stary.remove();
    } else if (stary) {
      var sa = $('a', stary); if (sa) sa.setAttribute('href', lb.getAttribute('href') || '/login/');
    } else if (hl) {
      var pl = el('p', 'm3-co-login');
      pl.innerHTML = 'M\u00e1te \u00fa\u010det? <a href="' + esc(lb.getAttribute('href') || '/login/') + '">Prihl\u00e1ste sa</a> a \u00fadaje vypln\u00edme za v\u00e1s.';
      hl.parentNode.insertBefore(pl, hl.nextSibling);
    }

    // poznámka "* Povinné polia" preč
    $$('#order-form .form-legend').forEach(function (e) {
      if (/Povinn\u00e9 polia/i.test(txt(e))) e.style.setProperty('display', 'none', 'important');
    });

    // poradie za adresou: firma → firemné polia → registrácia → poznámka
    var firmG = $('#company-shopping') && $('#company-shopping').closest('.form-group');
    var kraG = $('#billCountryId') && $('#billCountryId').closest('.form-group');
    var firmW = $('#company-info');
    var regG = $('#set-registration') && $('#set-registration').closest('.form-group');
    var noteW = $('#note');
    if (kraG && kraG.parentNode) {
      var hm = $('.m3-co-more'); if (hm) hm.remove();
      var po = kraG;
      [firmG, firmW, regG, noteW].forEach(function (e) {
        if (!e || !e.parentNode) return;
        // presúvame len keď to treba – presun v DOM zruší fokus, takže by sa
        // v poznámke nedalo písať a prepínače by „nereagovali“
        var naMieste = e.previousElementSibling === po && e.parentNode === po.parentNode;
        if (!naMieste && !e.contains(document.activeElement)) {
          po.parentNode.insertBefore(e, po.nextSibling);
        }
        po = e;
      });
    }


    // súhlasy do vlastnej sekcie v ľavom stĺpci
    if (!$('.m3-consents')) {
      var veta = null;
      $$('#order-form p.label, #order-form .form-group > p').forEach(function (e) {
        if (!veta && /Odoslan\u00edm objedn\u00e1vky s\u00fahlas/i.test(txt(e))) veta = e;
      });
      var cons = $('.consents');
      if (veta || cons) {
        var sc = el('section', 'm3-consents');
        sc.appendChild(el('h2', '', 'S\u00fahlasy'));
        if (veta) sc.appendChild(veta.closest('.form-group') || veta);
        if (cons) sc.appendChild(cons);
        var kde = $('.m3-check');
        if (kde && kde.parentNode) kde.parentNode.insertBefore(sc, kde);
        else {
          var bx = $$('.cart-content .co-box');
          var pb = bx[bx.length - 1];
          if (pb && pb.parentNode) pb.parentNode.insertBefore(sc, pb.nextSibling);
        }
      }
    }

    // Shoptet niekedy zruší kliknutie priamo na štvorček (funguje len klik na text) – doklikneme to sami
  function checkboxKlik() {
    var h = document.documentElement;
    if (h.getAttribute('data-m3cb')) return;
    h.setAttribute('data-m3cb', '1');
    var pred = null, cbPred = null;
    document.addEventListener('mousedown', function (e) {
      var cb = e.target.closest && e.target.closest('#order-form input[type=checkbox]');
      cbPred = cb; pred = cb ? cb.checked : null;
    }, true);
    document.addEventListener('click', function (e) {
      var cb = e.target.closest && e.target.closest('#order-form input[type=checkbox]');
      if (!cb || cb !== cbPred || pred === null) return;
      var bolo = pred;
      setTimeout(function () {
        if (cb.checked === bolo) {
          cb.checked = !bolo;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
          cb.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, 0);
    }, true);
  }

  // súhlasy: na desktope do súhrnu nad tlačidlo, na úzkom späť do ľavého stĺpca
  function consentsSide() {
    var sc = $('.m3-consents'); if (!sc) return;
    var step = $('#summary-box .next-step, .order-summary-inner .next-step');
    var siroko = window.matchMedia('(min-width: 981px)').matches;
    if (siroko && step) {
      if (sc.nextElementSibling !== step || sc.parentNode !== step.parentNode) step.parentNode.insertBefore(sc, step);
      sc.classList.add('m3-consents-side');
    } else {
      sc.classList.remove('m3-consents-side');
      var ciel = $('.m3-check');
      if (ciel && ciel.parentNode && sc.nextElementSibling !== ciel) ciel.parentNode.insertBefore(sc, ciel);
    }
  }

  // kontrola objednávky v 3. kroku sme odstránili – súhrn je v pravom stĺpci

    checkboxKlik();
    consentsSide();

    // tlačidlo so sumou na jednom riadku
    var btn = $('#submit-order');
    if (btn) {
      var sum = txt($('.order-summary-item.price .price-wrapper strong')) || txt($('.price-wrapper .price'));
      var t1 = $('.order-button-text', btn), t2 = $('.order-button-suffix', btn);
      if (t1 && t2) {
        var cena2 = '';
        $$('.order-summary-item.price dt').forEach(function (d) {
          if (/Spolu/i.test(txt(d)) && d.nextElementSibling) cena2 = txt(d.nextElementSibling);
        });
        t1.textContent = 'Objedna\u0165 s povinnos\u0165ou platby' + (cena2 ? ' \u00b7 ' + cena2.replace(/\s+/g, ' ').trim() : '');
        t2.classList.add('m3-hid');
      }
    }
  }

  // hlavička pokladne: len logo a košík (dizajnové pravidlá)
  function hlavicka() {
    var hd = $('#header') || document.querySelector('header'); if (!hd) return;
    $$('.m3-ico.m3-acc, .m3-ico.m3-sea, .m3-chev, .m3-burger, .search, .js-search-main', hd).forEach(function (e) {
      e.style.setProperty('display', 'none', 'important');
    });
    var box = $('.navigation-buttons', hd) || $('.site-name-wrapper', hd);
    if (box && !$('.m3-co-cart', hd)) {
      var a = document.createElement('a');
      a.className = 'm3-ico m3-co-cart';
      a.href = '/kosik/';
      a.setAttribute('aria-label', 'Ko\u0161\u00edk');
      a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h2l2.2 10.2a2 2 0 0 0 2 1.6h7a2 2 0 0 0 2-1.6L21 8H7"/><circle cx="10.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>';
      box.appendChild(a);
    }
  }

  /* Doprava alebo platba, ktorá sa so zvolenou kombináciou nedá použiť:
     Shoptet pri nej odkryje poznámku .not-possible-info, ale možnosť vyzerá
     rovnako ako ostatné. Zašedíme ju. */
  function nedostupne() {
    $$('.radio-wrapper').forEach(function (w) {
      var nota = w.querySelector('.not-possible-info');
      var inp = w.querySelector('input');
      var zle = !!(nota && getComputedStyle(nota).display !== 'none') || !!(inp && inp.disabled);
      w.classList.toggle('m3-nedostupne', zle);
    });
  }

  function start() {
    if (document.body.classList.contains('in-krok-2')) krok3();
    if (!document.body.classList.contains('ordering-process')) return;
    if ($('#cart-wrapper')) return;
    hlavicka();
    heads(); logos(); pairs(); company(); hints(); freeBar(); recap(); ctaInBox(); zeroText(); payNote(); trust(); nedostupne();
  }
  var t, t2;
  function boot() {
    start();
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(start, 80); }).observe(document.body, { childList: true, subtree: true });
    /* Shoptet odkrýva poznámku o nemožnej kombinácii cez inline štýl –
       to je zmena atribútu, ktorú pozorovateľ vyššie nezachytí */
    new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(nedostupne, 60); })
      .observe(document.body, { attributes: true, attributeFilter: ['style', 'class', 'disabled'], subtree: true });
    document.addEventListener('change', function () { setTimeout(nedostupne, 120); setTimeout(nedostupne, 900); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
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
      if (t && Math.abs(t - sub) > 0.004) row('Doprava a platba', eur(t - sub));
      if (total) row('Spolu s DPH', total, 'm3-total');
      var side = el('aside', 'm3-ty-side');
      var box = el('div', 'm3-ty-box', '<h2>Súhrn platby</h2>');
      box.appendChild(dl);
      side.appendChild(box);
      grid.appendChild(side);
      if (payBox) side.appendChild(payBox);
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

;window.M3HOTOVE = (window.M3HOTOVE || 0) + 1;
