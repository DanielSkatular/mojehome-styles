
/* =====================================================================
   v3.4 – pätička a newsletter podľa prototypu.
   Kategórie berie z hlavného menu Shoptetu, e-mail, telefón a siete z kontaktného boxu Shoptetu.
   Text „o nás“, otváracie hodiny a odkazy stĺpcov Nákup a O nás sú zatiaľ z prototypu (obsah neskôr).
   ===================================================================== */
(function () {
  'use strict';
  var ASSETS = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@8c3741d0a769a6b585fffe7903ee02e9076ea482/assets/';
  var SOC = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v6h4v-6h3l1-4h-4V8.6c0-.4.3-.6 1-.6Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3z"/></svg>'
  };
  var PAY = [
    ['Visa', '<svg viewBox="0 0 80 26"><text x="40" y="21" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic" font-size="23" fill="#1a1f71">VISA</text></svg>'],
    ['Mastercard', '<svg viewBox="0 0 80 50"><circle cx="31" cy="20" r="15" fill="#eb001b"/><circle cx="49" cy="20" r="15" fill="#f79e1b" fill-opacity=".9"/><path d="M40 8a15 15 0 0 1 0 24a15 15 0 0 1 0-24z" fill="#ff5f00"/><text x="40" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#222">mastercard</text></svg>'],
    ['Maestro', '<svg viewBox="0 0 80 50"><circle cx="31" cy="20" r="15" fill="#eb001b"/><circle cx="49" cy="20" r="15" fill="#0099df" fill-opacity=".9"/><path d="M40 8a15 15 0 0 1 0 24a15 15 0 0 1 0-24z" fill="#7375cf"/><text x="40" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#222">maestro</text></svg>'],
    ['Google Pay', '<svg viewBox="0 0 80 32"><text x="4" y="25" font-family="Arial, sans-serif" font-weight="700" font-size="25"><tspan fill="#4285f4">G</tspan></text><text x="27" y="25" font-family="Arial, sans-serif" font-size="25" fill="#3c4043">Pay</text></svg>'],
    ['Apple Pay', '<svg viewBox="0 0 80 32"><path fill="#000" d="M17.6 9.4c-1 1.2-2.6 2.1-4.1 2-.2-1.6.6-3.3 1.5-4.3 1-1.2 2.7-2 4-2.1.2 1.7-.5 3.3-1.4 4.4zm1.4 2.2c-2.3-.1-4.2 1.3-5.3 1.3-1.1 0-2.7-1.3-4.5-1.2-2.3 0-4.5 1.4-5.7 3.5-2.4 4.2-.6 10.4 1.7 13.8 1.1 1.7 2.5 3.5 4.3 3.4 1.7-.1 2.4-1.1 4.4-1.1 2.1 0 2.6 1.1 4.5 1.1 1.9 0 3-1.7 4.1-3.4 1.3-1.9 1.8-3.7 1.8-3.8 0 0-3.6-1.4-3.6-5.5 0-3.4 2.8-5.1 3-5.2-1.6-2.4-4.1-2.7-4.7-2.9z" transform="scale(.82) translate(0 2)"/><text x="25" y="24" font-family="-apple-system, Helvetica, Arial, sans-serif" font-weight="500" font-size="22" fill="#000">Pay</text></svg>'],
  ];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(a) { return a.textContent.replace(/\s+/g, ' ').trim(); }
  function li(name, href) { return '<li><a href="' + esc(href) + '">' + esc(name) + '</a></li>'; }

  // malé logo v spodnom riadku pätičky (Shoptet mu vnucuje inline štýl, CSS naň nestačí)
  function signature() {
    var sig = document.querySelector('#footer #signature');
    if (sig) sig.remove();
  }

  function footer() {
    var f = document.getElementById('footer');
    /* Košík a pokladňa: Shoptet v procese objednávky pätičku vôbec neposiela.
       Postavíme prázdnu kostru s rovnakými triedami a naplníme ju tým istým kódom. */
    if (!f && document.body.classList.contains('ordering-process')) {
      var ow = document.querySelector('.overall-wrapper');
      if (ow) {
        f = document.createElement('footer');
        f.id = 'footer'; f.className = 'footer m3-footer-own';
        f.innerHTML = '<div class="container footer-rows"></div>';
        ow.appendChild(f);
      }
    }
    var rows = f && f.querySelector('.footer-rows');
    if (!rows || rows.querySelector('.m3-fgrid')) return;
    var box = f.querySelector('.contact-box');
    var pick = function (sel) { var a = (box && box.querySelector(sel)) || f.querySelector(sel) || document.querySelector(sel); return a ? a.getAttribute('href') : null; };
    var mail = (box && box.querySelector('a[href^="mailto:"]')) || f.querySelector('a[href^="mailto:"]');
    var tel = (box && box.querySelector('a[href^="tel:"]')) || f.querySelector('a[href^="tel:"]');
    var socials = [['instagram', pick('[data-testid=contactboxInstagram]') || pick('a[href*="instagram.com"]'), 'Instagram'],
      ['facebook', pick('[data-testid=contactboxFacebook]') || pick('a[href*="facebook.com"]'), 'Facebook'],
      ['youtube', pick('[data-testid=contactboxYoutube]') || pick('a[href*="youtube.com"]'), 'YouTube']].map(function (s) {
      // v košíku a pokladni Shoptet kontaktný box neposiela
      var DEF = { instagram: 'https://www.instagram.com/mojehome.sk/', facebook: 'https://www.facebook.com/mojehome.sk', youtube: 'https://www.youtube.com/@mojehome' };
      if (!s[1] && f.classList.contains('m3-footer-own')) s[1] = DEF[s[0]];
      return s;
    }).filter(function (s) { return s[1]; });
    var cats = [].map.call(document.querySelectorAll('#navigation .menu-level-1 > li:not(.ext) > a'), function (a) {
      return [txt(a), a.getAttribute('href')];
    }).filter(function (c) { return c[0] && !/akci|zľav|výpredaj/i.test(c[0]); });
    if (!mail) { mail = document.createElement('a'); mail.href = 'mailto:ahoj@mojehome.sk'; }
    if (!tel) { tel = document.createElement('a'); tel.href = 'tel:+421911449187'; tel.textContent = '+421 911 449 187'; }

    var h = '<div class="m3-fgrid"><div><p class="m3-about">Veríme, že k dobrému životu netreba veľa. Stačí pár vecí, ktoré sú kvalitné, krásne a vydržia roky.</p>' +
      (socials.length ? '<div class="m3-socials">' + socials.map(function (s) {
        return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener" aria-label="' + s[2] + '">' + SOC[s[0]] + '</a>';
      }).join('') + '</div>' : '') + '</div>' +
      '<div><h4>Nákup</h4><ul>' + li('Darčekové poukážky', '/darcekove-poukazky/') + li('Doprava a platba', '/doprava-a-platba/') + li('Vrátenie tovaru', '/vratenie-tovaru/') +
        li('Reklamácie', '/reklamacie/') + li('Obchodné podmienky', '/obchodne-podmienky/') + li('Ochrana údajov', '/podmienky-ochrany-osobnych-udajov/') + '<li><button type="button" class="m3-cookies">Nastavenia cookies</button></li>' + '</ul></div>' +
      '<div><h4>Kategórie</h4><ul>' + cats.map(function (c) { return li(c[0], c[1]); }).join('') + '</ul></div>' +
      '<div><h4>O nás</h4><ul>' + li('Náš príbeh', '/o-znacke-moje/') + li('Značky', '/znacka/') + li('Blog a recepty', '/blog/') + li('Katalógy', '/katalogy/') + li('Kontakty', '/kontakty/') + '</ul></div>' +
      '<div><h4>Kontakt</h4><ul>' +
        (mail ? '<li><a href="' + esc(mail.getAttribute('href')) + '">' + esc(mail.getAttribute('href').replace(/^mailto:/, '')) + '</a></li>' : '') +
        (tel ? '<li>' + esc(txt(tel)) + '</li>' : '') + '<li class="m3-hours">Po–Pi 10:00–17:00</li></ul></div></div>' +
      '<div class="m3-fpay"><ul class="m3-pay" aria-label="Spôsoby platby">' + PAY.map(function (p) { return '<li title="' + p[0] + '">' + p[1] + '</li>'; }).join('') +
      '</ul><p>Bezpečný nákup – možnosť vrátenia do 30 dní.</p></div>';
    rows.insertAdjacentHTML('afterbegin', h);
  }

  function envelope() {
    var nl = document.querySelector('.m-newsletter');
    if (!nl || nl.querySelector('.m3-env')) return;
    var img = document.createElement('img');
    img.className = 'm3-env'; img.alt = ''; img.width = 140; img.loading = 'lazy';
    img.src = ASSETS + 'obalka-newsletter.webp';
    var form = nl.querySelector('form');
    nl.insertBefore(img, form || null);
  }

  /* Texty pätičky z administrácie – skrytá stránka /nastavenia-paticky/
     (tabuľka Položka | Hodnota). Výsledok sa drží 12 h v localStorage. */
  var FKEY = 'm3f:v2';
  function kkey(s) {
    return String(s || '').normalize ? String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()
      : String(s || '').toLowerCase().trim();
  }
  // limit dopravy zdarma z nastavení prepíše číslo v našich textoch
  function limit(hod) {
    var n = String(hod || '').replace(/\s+/g, ' ').trim();
    if (!n) return;
    if (!/[€]/.test(n)) n = n + ' \u20ac';
    var miesta = '.m3-free-ship-line, .m3-ship-limit, .m3-usp p, .m3-usp small, .m3-why-copy p, .m3-values span, .m3-tb-item, .top-info-bar span, .m3-topbar span';
    var prepis = function () {
      [].slice.call(document.querySelectorAll(miesta)).forEach(function (e) {
        if (!/\d+\s*\u20ac/.test(e.textContent)) return;
        var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null, false), t;
        while ((t = w.nextNode())) {
          if (/\d+\s*\u20ac/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/\d+(?:[.,]\d+)?\s*\u20ac/g, n);
        }
      });
    };
    prepis();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(prepis, 200); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(prepis, 1500); setTimeout(prepis, 4000);
  }

  // texty hornej lišty z nastavení (Lišta 1 – Lišta 3), s ikonami ako v prototype
  var IKONY = [
    [/doprav|doru\u010d|packet|z\u00e1silkov|vianoc/i, 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7.5 18a1.6 1.6 0 1 0 0-.1M17.5 18a1.6 1.6 0 1 0 0-.1', '/doprava-a-platba/'],
    [/vr\u00e1ten|vr\u00e1ti|reklam/i, 'M4 10a8 8 0 1 1 1.5 6M4 5v5h5', '/vratenie-tovaru/'],
    [/eur\u00f3p|dizajn|v\u00fdrob/i, 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z', ''],
    [/kvalit|trv\u00e1c|udr\u017eate/i, 'M20 7l-9 9-5-5', '']
  ];
  function ikona(text) {
    for (var i = 0; i < IKONY.length; i++) if (IKONY[i][0].test(text)) return IKONY[i];
    return null;
  }
  /* V texte lišty môže byť značka {do: 2026-12-21 12:00} alebo {od: …}.
     Dočasný oznam (termín doručenia do Vianoc) sa po svojom čase prestane
     zobrazovať sám a text so značkou {od:} sa naopak objaví až po ňom – aby na
     webe neostala neplatná informácia. Čas bez zóny berieme ako SEČ (+01:00). */
  var ODKAZ = /\{\s*odkaz\s*:\s*([^}\s]+)\s*\}/i;
  var ZNACKA = /\{\s*(od|do)\s*:\s*(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)\s*\}/gi;
  function cas(s) {
    var d = new Date(String(s).replace(' ', 'T') + (/[ T]\d{2}:\d{2}/.test(s) ? ':00+01:00' : 'T00:00:00+01:00'));
    return isNaN(d.getTime()) ? null : d.getTime();
  }
  function platne(x) {
    var teraz = Date.now(), ok = true;
    String(x).replace(ZNACKA, function (_, typ, kedy) {
      var t = cas(kedy);
      if (t === null) return '';
      if (typ.toLowerCase() === 'do' && teraz > t) ok = false;
      if (typ.toLowerCase() === 'od' && teraz < t) ok = false;
      return '';
    });
    return ok;
  }
  function lista(v) {
    var t = [v['lista 1'], v['lista 2'], v['lista 3']]
      .filter(function (x) { return x && x.trim() && platne(x); })
      .map(function (x) { return x.replace(ZNACKA, '').replace(/\s+/g, ' ').trim(); })
      .filter(Boolean);
    if (!t.length) return;
    var podpis = t.length + ':' + t.join('|');
    var uprav = function () {
      var bar = document.querySelector('.top-info-bar, .m3-topbar');
      if (!bar || bar.getAttribute('data-m3t') === podpis) return;
      bar.setAttribute('data-m3t', podpis);
      bar.innerHTML = t.map(function (x) {
        var m = x.match(ODKAZ);                       // {odkaz: /blog/…} prebije predvolený odkaz ikony
        var vlastny = m ? m[1] : '';
        var cisty = x.replace(ODKAZ, '').replace(/[&<>]/g, '').replace(/^[\s\u2000-\u3300\uD83C-\uDBFF\uDC00-\uDFFF\u2700-\u27bf\ufe0f]+/, '').replace(/\s+/g, ' ').trim();
        var ik = ikona(cisty);
        var svg = ik ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ik[1] + '"/></svg>' : '';
        var vnutro = svg + '<span>' + cisty + '</span>';
        var kam = vlastny || (ik ? ik[2] : '');
        return kam ? '<a href="' + kam.replace(/"/g, '') + '">' + vnutro + '</a>' : '<span class="m3-tb-item">' + vnutro + '</span>';
      }).join('');
    };
    uprav();
    var k; new MutationObserver(function () { clearTimeout(k); k = setTimeout(uprav, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function pouzi(v) {
    if (!v) return;
    window.MojeNastavenia = v;
    lista(v);
    limit(v['doprava zdarma od'] || v['limit dopravy zdarma'] || '');
    var a = document.querySelector('#footer .m3-about');
    if (a && v['text o nas']) a.textContent = v['text o nas'];
    var h = document.querySelector('#footer .m3-hours');
    if (h && v['otvaracie hodiny']) h.textContent = v['otvaracie hodiny'];
    var p = document.querySelector('#footer .m3-fpay p');
    if (p && v['poznamka pri platbach']) p.textContent = v['poznamka pri platbach'];
  }
  function nastavenia() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(FKEY) || 'null'); } catch (e) {}
    if (c && c.v) pouzi(c.v);                       // hneď z pamäte
    if (c && c.t && (Date.now() - c.t) < 600000) return; // a najviac raz za 10 minút nanovo
    fetch('/nastavenia-paticky/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html');
      var v = {};
      [].slice.call(d.querySelectorAll('table tr')).forEach(function (tr) {
        var td = tr.querySelectorAll('td');
        if (td.length < 2) return;
        var k = kkey(td[0].textContent), val = (td[1].textContent || '').replace(/\s+/g, ' ').trim();
        if (k && val) v[k] = val;
      });
      try { localStorage.setItem(FKEY, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
      pouzi(v);
    }).catch(function () {});
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // newsletter nad pätičkou (prenesené z vrstvy v2)
  function newsletter() {
    var form = document.getElementById('formNewsletterWidget');
    var f = document.getElementById('footer');
    if (!form || !f || document.querySelector('.m-newsletter')) return;
    var wrap = el('div', 'm-newsletter-wrap',
      '<div class="m-newsletter"><div class="m-newsletter__copy">' +
        '<p class="m-newsletter__title">Prihláste sa na odber newslettera</p>' +
        '<p class="m-newsletter__text">Vložením e-mailu súhlasíte s podmienkami <a href="/podmienky-ochrany-osobnych-udajov/">ochrany osobných údajov</a>.</p>' +
      '</div></div>');
    var box = wrap.firstChild;
    box.appendChild(form);
    var input = form.querySelector('input[type=email], input[name=email]');
    var btn = form.querySelector('button[type=submit]');
    if (input) {
      if (!input.placeholder) input.placeholder = 'Vaša e-mailová adresa';
      var w = input.parentNode;
      w.classList.add('m-newsletter__field');
      if (btn) w.appendChild(btn);
      var on = function () { box.classList.add('is-active'); };
      input.addEventListener('focus', on);
      input.addEventListener('input', on);
    }
    f.parentNode.insertBefore(wrap, f);
  }

  /* Vodoznak loga v rohu pätičky. Doteraz ho staval starý skript v2; aby sa
     dal v2 vypnúť, stavia ho teraz vrstva v3. */
  function znacka() {
    var f = document.getElementById('footer');
    if (!f || f.querySelector('.m-footer-mark')) return;
    var m = el('div', 'm-footer-mark',
      '<img src="' + ASSETS + 'logo-bordova.svg" alt="" onerror="this.parentNode.remove()">');
    f.appendChild(m);
  }

  function run() { newsletter(); footer(); envelope(); signature(); nastavenia(); znacka(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
})();
