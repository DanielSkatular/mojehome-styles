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
