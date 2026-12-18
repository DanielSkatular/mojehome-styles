/* M3F – príznaky, dostupnosť a stavy objednávok podľa návrhu z 18. 12. 2026
   (plátno „Moje – príznaky, dostupnosť a stavy objednávok“).
   Príznaky Shoptetu prichádzajú ako .flag.flag-<kód>: new, tip, action, custom1 (Výpredaj),
   black-friday, discount (percento), poslednych-10-kusov; Darček spoznáme podľa kódu aj názvu. */
window.M3F = window.M3F || (function () {
  var svg = function (d) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var I = {
    star: svg('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'),
    bulb: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
    tag: svg('<path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-8.5 8.5z"/><circle cx="8" cy="8" r="1.5"/>'),
    pct: svg('<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>'),
    bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    gift: svg('<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S10.5 3 8 3.5 7.5 7 12 7zm0 0s1.5-4 4-3.5S16.5 7 12 7z"/>'),
    box: svg('<path d="M21 8l-9-5-9 5 9 5zM3 8v8l9 5 9-5V8M12 13v8"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    card: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>')
  };
  var DRUH = { bf: ['Black Friday', 'bolt'], sale: ['V\u00fdpredaj', 'tag'], action: ['Akcia', 'pct'], 'new': ['Novinka', 'star'], gift: ['Dar\u010dek', 'gift'], tip: ['Tip', 'bulb'], last: ['', 'box'], other: ['', 'tag'] };
  var PORADIE = ['bf', 'sale', 'action', 'new', 'gift', 'tip', 'last', 'other'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var t = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function druh(f) {
    var c = ' ' + (f.className || '') + ' ', s = t(f);
    if (/ flag-discount /.test(c)) return 'disc';
    if (/ flag-freeshipping /.test(c)) return null;
    if (/ flag-black-friday /.test(c) || /black\s*friday/i.test(s)) return 'bf';
    if (/ flag-custom1 /.test(c) || /v\u00fdpredaj/i.test(s)) return 'sale';
    if (/ flag-action /.test(c)) return 'action';
    if (/ flag-new /.test(c)) return 'new';
    if (/ flag-[^ ]*darc/i.test(c) || /dar\u010dek/i.test(s)) return 'gift';
    if (/ flag-tip /.test(c)) return 'tip';
    if (/ flag-poslednych/.test(c)) return 'last';
    return 'other';
  }
  // z kontajnera (karta zoznamu, obrázok detailu) -> { k: [druhy], pct, txt: {druh: text} }
  function read(root) {
    var out = { k: [], pct: 0, txt: {} };
    if (!root) return out;
    [].forEach.call(root.querySelectorAll('.flag'), function (f) {
      var d = druh(f); if (!d) return;
      if (d === 'disc') { var m = t(f).match(/(\d+(?:[.,]\d+)?)\s*%/); if (m) out.pct = Math.round(parseFloat(m[1].replace(',', '.'))); return; }
      if (out.k.indexOf(d) < 0) { out.k.push(d); out.txt[d] = t(f); }
    });
    return out;
  }
  function pill(d, pct, cls, text) {
    var D = DRUH[d] || DRUH.other, label = D[0] || text || '';
    if (!label) return '';
    var p = pct && (d === 'sale' || d === 'action') ? ' <b>\u2212' + pct + ' %</b>' : '';
    return '<span class="' + (cls ? cls + ' ' : '') + 'm3-flag m3-flag--' + d + '">' + I[D[1]] + esc(label) + p + '</span>';
  }
  /* p = dáta karty (p.fl z read(), p.isNew, p.isAction, p.old/p.price, p.pct), o = { max, cls, prednost } */
  function html(p, o) {
    o = o || {};
    var fl = p.fl || { k: [], pct: 0, txt: {} }, k = fl.k.slice();
    if (!p.fl) { if (p.isNew) k.push('new'); if (p.isAction) k.push('action'); }
    var pct = p.old && p.price ? Math.round((1 - p.price / p.old) * 100) : (fl.pct || p.pct || 0);
    if (pct && k.indexOf('sale') < 0 && k.indexOf('action') < 0) k.push('action');
    k.sort(function (a, b) {
      if (o.prednost && a === o.prednost) return -1; if (o.prednost && b === o.prednost) return 1;
      return PORADIE.indexOf(a) - PORADIE.indexOf(b);
    });
    return k.slice(0, o.max || 2).map(function (d) { return pill(d, pct, o.cls, fl.txt[d]); }).join('');
  }
  // príznak Shoptetu na mieste (detail produktu): trieda a ikona
  function ozdob(f) {
    if (f.getAttribute('data-m3f')) return;
    var d = druh(f); f.setAttribute('data-m3f', d || '-');
    if (!d || d === 'disc') return;
    f.classList.add('m3-flag', 'm3-flag--' + d);
    f.insertAdjacentHTML('afterbegin', I[(DRUH[d] || DRUH.other)[1]]);
  }
  // dostupnosť podľa textu: in | supplier | sold | na
  function av(s) {
    s = String(s || '');
    if (/dod\u00e1vate/i.test(s)) return 'supplier';
    if (/vypredan/i.test(s)) return 'sold';
    if (/nedostupn|na dotaz/i.test(s)) return 'na';
    if (/skladom|na sklade|objednan/i.test(s)) return 'in';
    return 'other';
  }
  // stav objednávky podľa textu
  var STAV = { wait: 'clock', paid: 'card', proc: 'box', done: 'check', cancel: 'x' };
  function st(s) {
    s = String(s || '');
    if (/storno/i.test(s)) return 'cancel';
    if (/nevybaven/i.test(s)) return 'wait';
    if (/vybavuje/i.test(s)) return 'proc';
    if (/zaplaten/i.test(s)) return 'paid';
    if (/vybaven|odoslan|doru\u010den/i.test(s)) return 'done';
    return 'wait';
  }
  function ozdobStav(n) {
    if (!n || n.getAttribute('data-st')) return;
    var k = st(t(n)); n.setAttribute('data-st', k);
    n.insertAdjacentHTML('afterbegin', I[STAV[k]]);
  }
  return { read: read, html: html, pill: pill, ozdob: ozdob, av: av, st: st, ozdobStav: ozdobStav, I: I };
})();

/* M3home(cb): zavolá cb(MojeHome), keď sú k dispozícii pomocníci z v3-uvod.js
   (detail, adCard, listing, carousels). v3-uvod.js je vo vrstve stránky, ktorá
   sa môže načítať až po spustení modulov z jadra – preto čakáme (najviac ~8 s). */
window.M3home = window.M3home || function (cb) {
  var n = 0;
  (function skus() {
    var M = window.MojeHome;
    if (M && M.detail && M.adCard) { cb(M); return; }
    if (n++ < 80) setTimeout(skus, 100);
  })();
};

/* =====================================================================
   v3.42 – obsah úvodnej stránky z administrácie
   Dáta sa berú z textu úvodnej stránky (Vzhľad a obsah → Úvodná stránka),
   kde sú tabuľky pod nadpismi Hero, Rituály, Prečo Moje. Keď tabuľka chýba
   alebo je prázdna, použijú sa predvolené hodnoty z kódu (v3-uvod.js).
   Text úvodnej stránky sa na webe nezobrazuje, slúži len ako obsah.
   ===================================================================== */
(function () {
  'use strict';
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var key = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''); };

  // z bunky vezmeme obrázok, odkaz alebo text
  function cell(td) {
    if (!td) return '';
    var img = td.querySelector('img');
    if (img) return (img.getAttribute('data-src') || img.getAttribute('src') || '').trim();
    var a = td.querySelector('a');
    if (a && !txt(td)) return a.getAttribute('href') || '';
    return txt(td);
  }
  // viac hodnôt v jednej bunke (odkazy na produkty)
  function list(td) {
    if (!td) return [];
    var as = $$('a', td);
    if (as.length) return as.map(function (a) { return [a.getAttribute('href'), txt(a)]; });
    return txt(td).split(/[;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return [s, '']; });
  }

  function table(host, name) {
    var want = key(name);
    var heads = $$('h1, h2, h3, h4, p > strong, strong', host);
    for (var i = 0; i < heads.length; i++) {
      if (key(txt(heads[i])) !== want) continue;
      var n = heads[i].closest('p') || heads[i];
      while (n && n !== host) {
        var sib = n.nextElementSibling;
        while (sib) { if (sib.tagName === 'TABLE') return sib; if (/^H[1-4]$/.test(sib.tagName)) break; sib = sib.nextElementSibling; }
        n = n.parentNode;
      }
    }
    return null;
  }

  function rows(tb) {
    if (!tb) return [];
    var trs = $$('tr', tb); if (trs.length < 2) return [];
    var cols = $$('th, td', trs[0]).map(function (c) { return key(txt(c)); });
    return trs.slice(1).map(function (tr) {
      var tds = $$('td, th', tr), o = { _td: {} };
      cols.forEach(function (c, i) { if (c) { o[c] = cell(tds[i]); o._td[c] = tds[i]; } });
      return o;
    }).filter(function (o) { return Object.keys(o).some(function (k) { return k !== '_td' && o[k]; }); });
  }

  function hero(host) {
    return rows(table(host, 'Hero')).map(function (r) {
      var p = list(r._td['produkt'])[0];
      var cislo = function (v) { var n = parseFloat(String(v || '').replace(',', '.')); return isNaN(n) ? null : n; };
      var s = {
        img: r['obrazok'] || '', url: r['obrazok'] || '',
        photo: key(r['typ']) === 'foto',
        chip: r['stitok'] || '', title: r['nadpis'] || '', text: r['text'] || '',
        cta: r['tlacidlo'] || 'Pozrieť produkt', href: r['odkaz'] || '',
        bg: r['farba'] || '', ritual: key(r['ritual'] || '') || null
      };
      var zob = key(r['zobrazit'] || r['zobrazit'] || '');
      s._skryt = zob === 'nie' || zob === '0' || zob === 'skryt' || zob === 'skryte' || zob === 'vypnute';
      var vyrez = r['vyrezproduktu'] || r['vyrez'] || '';
      var logo = r['logo'] || '';
      var vel = cislo(r['velkost']), nak = cislo(r['naklonenie']);
      if (!s.img && vyrez) { s.img = vyrez; s.url = vyrez; }
      if (vel !== null) s.scale = vel;
      if (nak !== null) s.tilt = nak;
      if (p && p[0]) {
        if (s.photo || vyrez) s.product = { p: p, img: vyrez, brand: logo };
        else s.p = p;
      }
      if (logo && !(p && p[0] && (s.photo || vyrez))) s.brand = logo;
      return s;
    }).filter(function (s) { return (s.title || s.img) && !s._skryt; });
  }

  function ritualy(host) {
    return rows(table(host, 'Rituály')).map(function (r) {
      return {
        key: key(r['kratkynazov'] || r['nazov']), name: r['nazov'] || '', short: r['kratkynazov'] || r['nazov'] || '',
        photo: r['obrazok'] || '', pos: r['vyrez'] || 'center', bg: r['farba'] || '#f8cfae',
        text: r['text'] || '', products: list(r._td['produkty'])
      };
    }).filter(function (r) { return r.name; });
  }

  function preco(host) {
    return rows(table(host, 'Prečo Moje')).map(function (r) {
      return [r['ikona'] || '', r['nadpis'] || '', r['text'] || ''];
    }).filter(function (r) { return r[1]; });
  }

  function start() {
    var host = document.querySelector('.welcome, .welcome-wrapper');
    var o = { hero: [], ritualy: [], preco: [] };
    if (host) {
      try { o.hero = hero(host); } catch (e) {}
      try { o.ritualy = ritualy(host); } catch (e) {}
      try { o.preco = preco(host); } catch (e) {}
    }
    window.MojeObsah = o;
  }
  start();
})();
