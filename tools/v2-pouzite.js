/* Zmeria, ktoré selektory zo starej v2 vrstvy sa ešte na webe na niečo chytia.
   Spustiť v prehliadači na www.mojehome.sk, do košíka vložiť testovací produkt
   (inak sa kroky objednávky nedajú načítať) a byť prihlásený kvôli /klient/.
   Výsledok: JSON, ktorý sa uloží ako tools/v2-pouzite.json. */
window.m3V2Pouzite = async function (hash) {
  var css = await (await fetch('https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@' + hash + '/dist/moje-v2.css')).text();
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  var sel = new Set();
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
      t.slice(j, k2).split(',').forEach(function (s) { s = s.trim(); if (s && s[0] !== '@') sel.add(s); });
      j = p2;
    }
  })(css);
  var ocisti = function (s) {
    return s.replace(/::?(before|after|placeholder|selection|first-line|first-letter|-webkit-[\w-]+|-moz-[\w-]+)\b/g, '')
            .replace(/:hover|:focus(-visible|-within)?|:active|:checked|:disabled|:target/g, '').trim();
  };
  var zoznam = [...new Set([...sel].map(ocisti).filter(function (s) { return s && s.length < 200; }))];
  var STRANKY = ['/', '/boxy-a-dozy-na-jedlo/', '/tupperware-jedlonosic-okruhle-dozy-550-ml-do-mikrovlnky--2-ks/',
    '/znacka/dopper/', '/blog/', '/doprava-a-platba/', '/vyhladavanie/?string=box', '/prihlasenie/',
    '/kosik/', '/objednavka/krok-1/', '/objednavka/krok-2/', '/klient/', '/oblubene/', '/neexistujuca-stranka-404/'];
  var pouzite = new Set(), poStrankach = {};
  for (var url of STRANKY) {
    var n = await new Promise(function (res) {
      var f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;left:-9999px;width:1280px;height:900px';
      f.src = url;
      f.onload = function () {
        setTimeout(function () {
          var d = f.contentDocument, i = 0;
          zoznam.forEach(function (s) { try { if (d.querySelector(s)) { pouzite.add(s); i++; } } catch (e) {} });
          f.remove(); res(i);
        }, 5500);
      };
      document.body.appendChild(f);
    });
    poStrankach[url] = n;
  }
  console.log('zo ' + zoznam.length + ' selektorov sa používa ' + pouzite.size + ', mŕtvych ' + (zoznam.length - pouzite.size));
  console.table(poStrankach);
  return JSON.stringify([...pouzite].sort());
};
