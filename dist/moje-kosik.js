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
