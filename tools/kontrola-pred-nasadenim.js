/* Kontrola pred nasadením – spúšťa sa v prehliadači na www.mojehome.sk.
   Pre každý typ stránky overí, že vrstva (jadro + vrstva podľa typu) obsahuje
   všetky pravidlá, ktoré má celý balík, že sa načítali očakávané súbory,
   že žiadny náš obrázok nechýba a že na stránke nie je starý vzhľad.

   Použitie: skopírovať do konzoly na ľubovoľnej stránke mojehome.sk a spustiť
   await m3Kontrola(HASH) – HASH je 40-znakový commit, ktorý sa ide nasadiť.
   Výsledok: tabuľka a zoznam problémov. Nič nemení, len číta. */
window.m3Kontrola = async function (hash) {
  var ZAKLAD = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@' + hash + '/dist/';
  var STRANKY = [
    ['úvodná', '/', 'uvod'],
    ['kategória', '/boxy-a-dozy-na-jedlo/', 'kategoria'],
    ['detail produktu', '/tupperware-jedlonosic-okruhle-dozy-550-ml-do-mikrovlnky--2-ks/', 'produkt'],
    ['značka', '/znacka/dopper/', 'ostatne'],
    ['blog', '/blog/', 'ostatne'],
    ['stránka', '/doprava-a-platba/', 'ostatne'],
    ['vyhľadávanie', '/vyhladavanie/?string=box', 'ostatne'],
    ['prihlásenie', '/prihlasenie/', 'ostatne'],
    ['košík', '/kosik/', 'kosik'],
    ['objednávka 1', '/objednavka/krok-1/', 'kosik'],
    ['objednávka 2', '/objednavka/krok-2/', 'kosik']
  ];
  function selektory(css) {
    var out = new Set();
    (function chod(t) {
      var j = 0, m = t.length;
      while (j < m) {
        if (t[j] === '@') {
          var k = t.indexOf('{', j); if (k < 0) break;
          var h = t.slice(j, k), d = 1, p = k + 1;
          while (p < m && d) { if (t[p] === '{') d++; else if (t[p] === '}') d--; p++; }
          if (/^@(media|supports)/.test(h.trim())) chod(t.slice(k + 1, p - 1));
          j = p; continue;
        }
        var k2 = t.indexOf('{', j); if (k2 < 0) break;
        var d2 = 1, p2 = k2 + 1;
        while (p2 < m && d2) { if (t[p2] === '{') d2++; else if (t[p2] === '}') d2--; p2++; }
        t.slice(j, k2).split(',').forEach(function (s) { s = s.trim(); if (s && s[0] !== '@') out.add(s); });
        j = p2;
      }
    })(css.replace(/\/\*[\s\S]*?\*\//g, ''));
    return out;
  }
  var stiahni = function (f) { return fetch(ZAKLAD + f, { cache: 'reload' }).then(function (r) { return r.ok ? r.text() : ''; }); };
  var cely = await stiahni('moje-v3.min.css');
  var jadro = await stiahni('moje-jadro.min.css');
  if (cely.length < 1000 || jadro.length < 1000) return 'CHYBA: jsDelivr ešte nemá hotové .min súbory – počkať a spustiť znova.';
  var selCely = selektory(cely), vrstvy = {};
  for (var v of ['uvod', 'kategoria', 'produkt', 'kosik', 'ostatne']) vrstvy[v] = selektory(jadro + (await stiahni('moje-' + v + '.min.css')));
  /* Selektor, ktorý je aj v inej vrstve, tu chýbať má – patrí inému typu stránky.
     Bez tejto podmienky hlási kontrola všeobecné selektory (p, div, svg, td…),
     ktoré sa vyskytujú vo viacerých vrstvách naraz. */
  function inde(sel, okremVrstvy) {
    for (var k in vrstvy) if (k !== okremVrstvy && vrstvy[k].has(sel)) return true;
    return false;
  }
  var problemy = [], tabulka = [];
  for (var [meno, url, vrstva] of STRANKY) {
    var r = await new Promise(function (res) {
      var f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;left:-9999px;width:1280px;height:900px';
      f.src = url;
      f.onload = function () {
        setTimeout(function () {
          var d = f.contentDocument, w = f.contentWindow, chyby = [];
          var typ = null;
          try { (w.dataLayer || []).forEach(function (x) { if (x && x.shoptet && x.shoptet.pageType) typ = x.shoptet.pageType; }); } catch (e) {}
          var subory = [].slice.call(d.querySelectorAll('link[rel=stylesheet],script[src]'))
            .map(function (e) { return (e.href || e.src || ''); }).filter(function (u) { return /jsdelivr/.test(u); })
            .map(function (u) { return u.split('/').pop(); });
          /* len naše obrázky – meracie pixely tretích strán majú adresu e-shopu
             v parametroch, preto sa pozeráme na doménu, nie na celú adresu */
          var chybne = [].slice.call(d.querySelectorAll('img')).filter(function (i) {
            var u = i.currentSrc || i.src || '';
            if (!i.complete || i.naturalWidth !== 0 || !u) return false;
            try { var h = new URL(u, location.href).hostname; } catch (e) { return false; }
            return h === 'cdn.jsdelivr.net' || h === 'www.mojehome.sk' || h === 'cdn.myshoptet.com';
          }).map(function (i) { return (i.currentSrc || i.src).split('/').pop().slice(0, 50); });
          var chybaju = 0, prve = [];
          selCely.forEach(function (s) {
            if (vrstvy[vrstva].has(s) || inde(s, vrstva)) return;
            try { if (d.querySelector(s)) { chybaju++; if (prve.length < 5) prve.push(s); } } catch (e) {}
          });
          var ready = d.documentElement.classList.contains('m3-ready');
          f.remove();
          res({ typ: typ, subory: subory, chybneObrazky: chybne, chybajucePravidla: chybaju, ukazka: prve, ready: ready,
                kariet: d.querySelectorAll('.m3-card').length, m3: d.querySelectorAll('[class*="m3-"]').length });
        }, 6000);
      };
      document.body.appendChild(f);
    });
    tabulka.push({ stránka: meno, typ: r.typ, 'chýbajúce pravidlá': r.chybajucePravidla, 'chybné obrázky': r.chybneObrazky.length,
                   'prvkov m3': r.m3, odkryté: r.ready });
    if (r.chybajucePravidla) problemy.push(meno + ': chýba ' + r.chybajucePravidla + ' pravidiel, napr. ' + r.ukazka.join(' | '));
    if (r.chybneObrazky.length) problemy.push(meno + ': nenačítané obrázky – ' + r.chybneObrazky.join(', '));
    if (r.m3 < 20) problemy.push(meno + ': na stránke je len ' + r.m3 + ' prvkov s triedou m3- → pravdepodobne starý vzhľad');
    if (!r.ready) problemy.push(meno + ': stránka sa neodkryla (chýba trieda m3-ready)');
  }
  console.table(tabulka);
  return problemy.length ? { stav: 'PROBLÉMY', problemy: problemy, tabulka: tabulka } : { stav: 'OK', tabulka: tabulka };
};
