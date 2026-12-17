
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
    var nas = ex.querySelector('.m3-free-bar');
    if (bar) { if (nas) nas.remove(); }
    // doprava zdarma už platí: Shoptet ukazovateľ nepošle, ukážeme plný ako v prototype
    else if (!m && !nas) ex.appendChild(el('div', 'm3-free-bar', '<i style="width:100%"></i>'));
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
    /* kupón s pevnou sumou (napr. 30 €) Shoptet neodpočíta z riadkov, ale až
       z celkovej sumy – aj ten patrí do riadku so zľavou */
    var celkom = num(total);
    if (pred > 0 && po - celkom > 0.005) po = celkom;
    var zlava = Math.round((pred - po) * 100) / 100;
    var kod = '';
    var kupon = $('.applied-coupon strong');
    if (kupon) { var mk = txt(kupon).match(/\u010d\u00edslo\s+(\S+)/i); kod = mk ? mk[1] : ''; }
    // pozor: aj „Do dopravy zdarma vám chýba …“ obsahuje slovo zdarma
    var tf = txt($('.m3-cart-free'));
    var free = /zadarmo|zdarma/i.test(tf) && !/ch\u00fdba/i.test(tf);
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
      sessionStorage.setItem('m3-free-pct', pb ? (pb.style.width || '') : (free ? '100%' : ''));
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

    /* Prázdny košík: Shoptet obsah panelu pri prázdnom košíku nenačíta vôbec
       a ostane v ňom iba točiaci sa loader. Ukážeme prázdny stav ako na /kosik/. */
    var prazdny = /pr\u00e1zdn/i.test(txt($('.cart-price'))) && !$('.cart-widget-product', w);
    w.classList.toggle('m3-cart-nic', prazdny);
    if (vnutro) {
      var pr = $('.m3-cart-empty', vnutro);
      if (prazdny && !pr) {
        vnutro.appendChild(el('div', 'm3-cart-empty',
          '<span class="m3-sh-empty-ico">' + CART_ICO + '</span><b>Ko\u0161\u00edk je zatia\u013e pr\u00e1zdny</b>' +
          '<span>Vyberte si nie\u010do pekn\u00e9 do kuchyne, na cesty alebo pre deti.</span>' +
          '<a class="m3-sh-empty-btn" href="' + shopHref() + '">Pozrie\u0165 produkty ' + ARROW + '</a>'));
      } else if (!prazdny && pr) pr.remove();
    }

    var box = $('.cart-widget-button', w); if (!box) return;
    var cena = txt($('.cart-price')) || '';
    var sum = $('.m3-cart-sum', box);
    if (cena) {
      if (!sum) { sum = el('div', 'm3-cart-sum'); box.insertBefore(sum, box.firstChild); }
      // len pri zmene – inak pozorovateľ košíka spúšťa panel() dookola každých ~60 ms
      if (sum.getAttribute('data-t') !== cena) { sum.innerHTML = '<span>Spolu</span><b>' + cena + '</b>'; sum.setAttribute('data-t', cena); }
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

  /* „Často kupované spolu“ pod košíkom (upsell, 17. 12.): súvisiace a podobné
     produkty z detailov položiek v košíku, bez toho, čo už v košíku je.
     Keď nič nenájdeme, ponúkneme produkty z akciovej ponuky. */
  function spolu() {
    if ($('#m3-spolu') || !$('.cart-table tbody tr.removeable')) return;
    var row = $('.cart-row') || $('#cart-wrapper'); if (!row) return;
    var sec = el('section', 'm3-ad-section m3-spolu');
    sec.id = 'm3-spolu';
    sec.innerHTML = '<div class="m3-wrap"><h2 class="m3-ad-title">\u010casto kupovan\u00e9 spolu</h2><div class="m3-ad-grid" data-carousel></div></div>';
    sec.hidden = true;
    var host = $('#cart-wrapper') || row.parentNode;
    host.parentNode.insertBefore(sec, host.nextSibling);
    var cesta = function (h) { try { return new URL(h, location.origin).pathname.replace(/\/+$/, '/'); } catch (e) { return h || ''; } };
    var vKosiku = {};
    var urls = $$('.cart-table tbody tr.removeable .p-name a[href]').map(function (a) { var u = cesta(a.getAttribute('href')); vKosiku[u] = 1; return u; });
    window.M3home(function (M) {
      Promise.all(urls.slice(0, 6).map(function (u) { return M.listing(u, '').catch(function () { return []; }); })).then(function (zoz) {
        var videl = {}, out = [];
        // striedavo z každej položky, aby nebol upsell len k jednému produktu
        for (var i = 0; out.length < 10 && i < 12; i++) {
          zoz.forEach(function (l) {
            var p = l[i]; if (!p || out.length >= 10) return;
            var u = cesta(p.url);
            if (vKosiku[u] || videl[u]) return;
            videl[u] = 1; out.push(p);
          });
        }
        if (out.length >= 3) return out;
        return M.listing('/akciova-ponuka/', 'Akcia').then(function (l) {
          (l || []).forEach(function (p) { var u = cesta(p.url); if (!vKosiku[u] && !videl[u] && out.length < 10) { videl[u] = 1; p.catUrl = '/akciova-ponuka/'; out.push(p); } });
          return out;
        });
      }).then(function (out) {
        if (!out || !out.length) { sec.remove(); return; }
        $('.m3-ad-grid', sec).innerHTML = out.map(function (p) { return M.adCard(p); }).join('');
        sec.hidden = false;
        if (M.carousels) M.carousels(sec);
      }).catch(function () { sec.remove(); });
    });
  }

  /* doplnok Obľúbené (dkLab) pridáva do košíka „Nezabudli ste obľúbený produkt?“ –
     v košíku to tam nechceme (17. 12.) */
  function bezObl() {
    $$('#cart-wrapper ~ *, #cart-wrapper *, .content-inner > *').forEach(function (n) {
      if (n.m3obl || n.children.length > 40) return;
      var h = n.firstElementChild;
      if (/^\s*Nezabudli ste/i.test(txt(h)) || (/^(H\d|P|DIV|SPAN)$/.test(n.tagName) && /^Nezabudli ste ob\u013e\u00faben/i.test(txt(n)) && n.children.length < 3)) {
        var box = /^Nezabudli/i.test(txt(n)) && n.parentNode && n.parentNode !== document.body ? n.parentNode : n;
        if (box.id === 'cart-wrapper' || box.querySelector('.cart-table')) box = n;
        box.m3obl = 1; box.classList.add('m3-bez-obl');
      }
    });
  }

  function start() {
    panel();
    popupFree();
    if (document.body.classList.contains('ordering-process') && !$('#cart-wrapper')) { steps(); checkout(); return; }
    if (!$('#cart-wrapper')) return;
    document.body.classList.add('m3-cart');
    emptyState();
    rows(); head(); under(); summary(); sums(); trust(); steps(); stepsTop(); minus(); bezObl(); spolu();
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
