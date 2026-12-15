/* =====================================================================
   v3.20 – obsahové a informačné stránky podľa prototypu
   (doprava-a-platba.html, obchodne-podmienky.html, ochrana-udajov.html).
   Texty ostávajú zo Shoptetu, mení sa rozloženie, nadpisy a doplnky.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICO = {
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10 12 4l9 6v10H3z"/><path d="M9 20v-6h6v6"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9 12 4l9 5M4 9v9M20 9v9M9 9v9M15 9v9M3 20h18"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>'
  };
  function icon(name) {
    if (/dobierk/i.test(name)) return ICO.cash;
    if (/prevod|účet|ucet|banko|faktur/i.test(name)) return ICO.bank;
    if (/kart|online|google|apple|pay|brán/i.test(name)) return ICO.card;
    if (/osobn|odber|predajn|vyzdvi/i.test(name)) return ICO.home;
    if (/packeta|zásielkov|box|výdajn|odbern/i.test(name)) return ICO.box;
    return ICO.truck;
  }

  // logá prepravcov a platobných metód, ktoré má Shoptet na doméne e-shopu
  var LOGA = [
    [/dpd/i, '/user/system/885a9cf0_dpd_logo.png', 'DPD'],
    [/packeta|z\u00e1sielkov/i, '/user/system/packeta.svg', 'Packeta'],
    [/apple\s*pay/i, '/cms/img/common/payment_logos/shoptetpay-applepay-logo.svg', 'Apple Pay'],
    [/google\s*pay/i, '/cms/img/common/payment_logos/shoptetpay-googlepay-logo.svg', 'Google Pay'],
    [/online\s*platba|platba\s*kartou|kartou/i, '/cms/img/common/payment_logos/shoptetpay-cards-logo.svg', 'Platobné karty']
  ];
  function logo(name) {
    for (var i = 0; i < LOGA.length; i++) {
      if (LOGA[i][0].test(name)) return '<img src="' + LOGA[i][1] + '" alt="' + LOGA[i][2] + '" loading="lazy">';
    }
    return '';
  }

  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'cast';
  }

  // krátky odstavec, ktorý uvádza ďalší text, je v skutočnosti nadpis
  function promote(body) {
    $$('p', body).forEach(function (p) {
      if (p.getAttribute('data-m3h')) return;
      var t = txt(p);
      if (!t || t.length > 90) return;
      if (p.querySelector('a, img, br')) return;
      var b = $('strong, b', p);
      var bold = b && txt(b) === t;
      if (!bold) {
        // bez tučného: krátky riadok bez koncovej interpunkcie, po ktorom nasleduje text
        if (t.length > 60 || /[.,:;!?]$/.test(t)) return;
        if (!/^[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/.test(t)) return;
        var n = p.nextElementSibling;
        if (!n || !/^(P|UL|OL)$/.test(n.tagName)) return;
        var w = parseInt(getComputedStyle(p).fontWeight, 10) || 400;
        var prev = p.previousElementSibling;
        if (w < 600 && prev && /^(P|UL|OL)$/.test(prev.tagName) === false) return;
      }
      var h = el('h2', 'm3-pg-h2', esc(t));
      h.setAttribute('data-m3h', '1');
      p.parentNode.replaceChild(h, p);
    });
  }

  function promoteHeads() {}

  // nadpisy pre obsah dokumentu (h2 alebo tučné začiatky bodov hlavného zoznamu)
  function headings(body) {
    var hs = $$('h2', body).filter(function (h) { return txt(h).length > 1; });
    if (hs.length < 4) {
      $$('ol', body).forEach(function (o) {
        if (o.parentElement && o.parentElement.closest('ol')) return;
        [].slice.call(o.children).forEach(function (li) {
          if (li.tagName !== 'LI') return;
          var b = li.firstElementChild;
          if (!b || !/^(STRONG|B)$/.test(b.tagName)) return;
          var t = txt(b);
          if (t.length > 2 && t.length < 90) hs.push(b);
        });
      });
    }
    return hs.sort(function (a, b) {
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
  }

  function lead(head) {
    if ($('.m3-pg-lead', head)) return;
    // vlastný úvodný text v obsahu má prednosť pred meta popisom (ten je pre vyhľadávače)
    var vl = $('.m3-pg-lead-src');
    var d = vl ? txt(vl) : '';
    if (vl) vl.remove();
    if (!d) {
      var m = $('meta[name="description"]');
      d = m ? m.content.trim() : '';
    }
    if (!d || d.length > 240) return;
    head.appendChild(el('p', 'm3-pg-lead', esc(d)));
  }

  function metaRow(head) {
    if ($('.m3-pg-meta', head)) return;
    var row = el('div', 'm3-pg-meta');
    var pr = el('button', 'm3-ck-link', 'Vytlačiť');
    pr.type = 'button';
    pr.addEventListener('click', function () { window.print(); });
    row.appendChild(pr);
    head.appendChild(row);
  }

  // odkazy na ostatné informačné stránky berieme z pätičky
  function infoLinks() {
    var here = location.pathname;
    var cols = $$('.m3-fgrid > div, .m-footer__col, .footer .footer-item, footer .footer-item');
    var best = null;
    cols.forEach(function (c) {
      var as = $$('a[href^="/"]', c);
      if (as.some(function (a) { return a.getAttribute('href') === here; })) best = best || c;
    });
    if (!best) return [];
    return $$('a[href^="/"]', best).map(function (a) {
      return { href: a.getAttribute('href'), name: txt(a) };
    }).filter(function (x) { return x.name; }).slice(0, 8);
  }

  // ikony v obsahu podľa data-ico (obsah v administrácii nemusí obsahovať SVG)
  function icons(root) {
    var ICO = {
      box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
      mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
      phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
    };
    $$('[data-ico]', root).forEach(function (n) { if (!$('svg', n)) n.innerHTML = ICO[n.getAttribute('data-ico')] || ''; });
  }

  function sideBox() {
    var side = el('aside', 'm3-sh-side');
    var mail = $('a[href^="mailto:"]'), tel = $('a[href^="tel:"]');
    if (mail || tel) {
      var help = el('div', 'm3-sh-box m3-inf-help', '<h2>Potrebujete poradiť?</h2>');
      if (mail) help.insertAdjacentHTML('beforeend', '<a class="m3-inf-contact" href="' + esc(mail.getAttribute('href')) + '">' + esc(txt(mail)) + '</a>');
      if (tel) help.insertAdjacentHTML('beforeend', '<a class="m3-inf-contact" href="' + esc(tel.getAttribute('href')) + '">' + esc(txt(tel)) + '</a>');
      side.appendChild(help);
    }
    var links = infoLinks();
    if (links.length > 1) {
      var nav = el('nav', 'm3-sh-box m3-inf-nav', '<h2>Informácie</h2>');
      nav.setAttribute('aria-label', 'Informácie pre zákazníkov');
      links.forEach(function (l) {
        nav.insertAdjacentHTML('beforeend', '<a href="' + esc(l.href) + '"' + (l.href === location.pathname ? ' aria-current="page"' : '') + '>' + esc(l.name) + '</a>');
      });
      side.appendChild(nav);
    }
    return side.children.length ? side : null;
  }

  // doprava a platba: z odstavcov „Názov – cena“ spravíme karty
  function cards(body) {
    $$('h2', body).forEach(function (h) {
      var list = el('div', 'm3-inf-cards'), n = h.nextElementSibling, made = 0;
      while (n && n.tagName !== 'H2') {
        var next = n.nextElementSibling;
        if (n.tagName === 'P') {
          var b = $('strong, b', n), t = txt(b);
          if (b && t && txt(n) === t && t.length < 90) {
            var m = t.match(/^(.*?)[\u2013\u2014-]\s*([\d.,]+\s*\u20ac|zadarmo|zdarma)\s*$/i);
            var name = m ? m[1].replace(/[\s\u2013\u2014-]+$/, '').trim() : t;
            var price = m ? m[2].trim() : '';
            var dp = next && next.tagName === 'P' && !$('strong, b', next) && txt(next) ? next : null;
            var desc = dp ? txt(dp) : '';
            list.appendChild(el('div', 'm3-inf-card',
              '<span class="m3-inf-ico' + (logo(name) ? ' m3-inf-ico--logo' : '') + '">' + (logo(name) || icon(name)) + '</span>' +
              '<span><b>' + esc(name) + '</b>' + (desc ? '<p>' + esc(desc) + '</p>' : '') + '</span>' +
              (price ? '<b class="m3-inf-price">' + esc(price.replace(/^zdarma$/i, 'zadarmo')) + '</b>' : '')));
            if (dp) { next = dp.nextElementSibling; dp.remove(); }
            n.remove();
            made++;
          }
        }
        n = next;
      }
      if (made) h.insertAdjacentElement('afterend', list);
    });
    $$('p', body).forEach(function (p) { if (!txt(p) && !$('img', p)) p.remove(); });
  }

  /* pod kartami platieb rad log, ktoré e-shop naozaj prijíma */
  function prijimame(body) {
    if ($('.m3-inf-accept', body)) return;
    var h = $$('h2', body).filter(function (x) { return /platb/i.test(txt(x)); })[0];
    if (!h) return;
    var list = h.nextElementSibling;
    if (!list || !list.classList.contains('m3-inf-cards')) return;
    var row = el('div', 'm3-inf-accept', '<span>Prijímame</span>' +
      ['shoptetpay-cards-logo.svg', 'shoptetpay-googlepay-logo.svg', 'shoptetpay-applepay-logo.svg']
        .map(function (f) { return '<i><img src="/cms/img/common/payment_logos/' + f + '" alt="" loading="lazy"></i>'; }).join(''));
    list.insertAdjacentElement('afterend', row);
  }

  /* Časté otázky: dvojice odstavcov otázka/odpoveď na rozbaľovací zoznam */
  function faq(body) {
    var h = $$('h2', body).filter(function (x) { return /\u010dast\u00e9 ot\u00e1zky|faq/i.test(txt(x)); })[0];
    if (!h || h.getAttribute('data-m3faq')) return;
    h.setAttribute('data-m3faq', '1');
    var box = el('div', 'm3-faq'), n = h.nextElementSibling, made = 0;
    while (n && n.tagName !== 'H2') {
      var next = n.nextElementSibling;
      if (n.tagName === 'P') {
        var b = $('strong, b', n), q = txt(b);
        if (b && q && txt(n) === q) {
          var ap = next && next.tagName === 'P' && !$('strong, b', next) && txt(next) ? next : null;
          if (ap) {
            var d = el('details', 'm3-faq-item', '<summary>' + esc(q) + '</summary><div>' + esc(txt(ap)) + '</div>');
            box.appendChild(d);
            next = ap.nextElementSibling; ap.remove(); n.remove(); made++;
          }
        }
      }
      n = next;
    }
    if (made) h.insertAdjacentElement('afterend', box);
  }

  function freeBar(body) {
    if ($('.m3-inf-free')) return;
    var bar = $$('.top-info-bar, .top-info-bar *, .m3-top li, .top-navigation-bar li')
      .map(txt).filter(function (t) { return t && t.length < 60 && /doprava\s+(zdarma|zadarmo)/i.test(t); })
      .sort(function (a, b) { return a.length - b.length; })[0];
    if (!bar) return;
    body.parentNode.insertBefore(el('div', 'm3-inf-free',
      '<span class="m3-inf-free-ico">' + ICO.truck + '</span><div><b>' + esc(bar) + '</b><span>Prepočíta sa automaticky v košíku.</span></div>'), body);
  }

  function start() {
    var art = $('article.pageArticleDetail'); if (!art || art.getAttribute('data-m3')) return;
    art.setAttribute('data-m3', '1');
    document.body.classList.add('m3-pg');
    var head = $('header', art); if (head) head.classList.add('m3-pg-head');
    var body = $('[itemprop="about"]', art) || art;
    body.classList.add('m3-pg-body');
    var isShip = /doprava|platb/i.test(location.pathname);
    // pripravený text (kapitoly a číslované body) nadpisy hádať netreba
    var ready = !!body.querySelector('h2[data-num], .m3-lg-pt, .m3-ret, .m3-ab, .m3-ct, .m3-rt, .m3-rd');
    if (!isShip && !ready) promote(body);
    if (head) lead(head);
    // stránky s vlastným rozložením (v3-onas.js, v3-kontakt.js) sa ďalej neupravujú
    if (body.querySelector('.m3-ab, .m3-ct, .m3-rt, .m3-rd')) return;

    // informačná stránka s vlastnou štruktúrou (vrátenie tovaru, reklamácie): obsah vľavo, pomoc vpravo
    if (body.querySelector('.m3-ret')) {
      document.body.classList.add('m3-inf');
      icons(body);
      var sideR = sideBox();
      if (sideR) {
        var gridR = el('div', 'm3-inf-grid');
        body.parentNode.insertBefore(gridR, body);
        gridR.appendChild(body);
        gridR.appendChild(sideR);
      }
      return;
    }

    var hs = headings(body);
    var isDoc = !isShip && (hs.length >= 4 || body.textContent.length > 6000);

    if (isShip) {
      document.body.classList.add('m3-inf');
      promoteHeads(body);
      freeBar(body);
      faq(body);        // skôr než cards(), inak by otázky skončili ako karty
      cards(body);
      prijimame(body);
      promote(body);
      var side = sideBox();
      if (side) {
        var grid = el('div', 'm3-inf-grid');
        body.parentNode.insertBefore(grid, body);
        grid.appendChild(body);
        grid.appendChild(side);
      }
      return;
    }

    if (!isDoc) return;
    document.body.classList.add('m3-doc');
    // právny dokument v podobe vnoreného zoznamu (VOP): číslovanie 1, 1.1 … robí CSS
    var prvy = $$('ol', body).filter(function (o) {
      return $$(':scope > li', o).filter(function (li) {
        return li.firstElementChild && /^(STRONG|B)$/.test(li.firstElementChild.tagName) && $(':scope > ol', li);
      }).length >= 3;
    })[0];
    if (prvy) { prvy.classList.add('m3-lg-ol'); document.body.classList.add('m3-lg-doc'); }
    if (head) metaRow(head);
    var grid2 = el('div', 'm3-lg-grid');
    body.parentNode.insertBefore(grid2, body);
    var toc = el('nav', 'm3-toc', '<b>Obsah</b>');
    toc.setAttribute('aria-label', 'Obsah dokumentu');
    grid2.appendChild(toc);
    grid2.appendChild(body);
    // úvodné odstavce pred prvou kapitolou majú v obsahu vlastnú položku
    if (ready && hs.length && hs[0].previousElementSibling) {
      var top = el('span', 'm3-doc-top');
      top.id = 'uvod';
      body.insertBefore(top, body.firstChild);
      var a0 = document.createElement('a');
      a0.href = '#uvod';
      a0.innerHTML = 'Úvod';
      toc.appendChild(a0);
    }
    var used = {};
    hs.forEach(function (h, i) {
      var id = h.id;
      if (!id) { id = slug(txt(h)); if (used[id]) id += '-' + i; used[id] = 1; h.id = id; }
      h.classList.add('m3-doc-h');
      var a = document.createElement('a');
      a.href = '#' + id;
      var label = txt(h), n = h.getAttribute('data-num');
      if (ready) {
        var c = h.cloneNode(true), num = c.querySelector('.m3-ar-num');
        if (num) num.remove();
        label = txt(c);
      } else {
        n = String(i + 1);
      }
      // v obsahu veľké začiatočné písmeno; pri VOP sa zhoduje s nadpisom v texte,
      // ktorý CSS zobrazuje malými písmenami s veľkým prvým
      if (document.body.classList.contains('m3-lg-doc')) label = label.toLowerCase();
      label = label.charAt(0).toUpperCase() + label.slice(1);
      a.innerHTML = (n ? '<span>' + esc(n) + '.</span>' : '') + esc(label);
      toc.appendChild(a);
    });
    // dokument členený nadpismi (ochrana osobných údajov): rovnaké číslovanie ako VOP
    if (!document.body.classList.contains('m3-lg-doc') && hs.length >= 4) {
      document.body.classList.add('m3-lg-head');
      hs.forEach(function (h, i) {
        h.setAttribute('data-lgn', String(i + 1));
        var n = h.nextElementSibling, k = 0;
        while (n && !n.classList.contains('m3-doc-h')) {
          if (n.tagName === 'P' && txt(n)) { k++; n.classList.add('m3-lg-p'); n.setAttribute('data-lgn', (i + 1) + '.' + k); }
          n = n.nextElementSibling;
        }
      });
    }

    try {
      var links = $$('a', toc);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-90px 0px -70% 0px' });
      hs.forEach(function (h) { io.observe(h); });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
