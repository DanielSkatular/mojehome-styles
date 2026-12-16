/* =====================================================================
   Darčeková poukážka – vlastný layout detailu (4 produkty: 20/30/50/100)
   ===================================================================== */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function txt(e) { return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var HODNOTY = [
    { v: '20', url: '/darcekova-poukazka-20/' },
    { v: '30', url: '/darcekova-poukazka-30/' },
    { v: '50', url: '/darcekova-poukazka-50/' },
    { v: '100', url: '/darcekova-poukazka-100/' }
  ];
  var KLUC = 'm3-gv-venovanie';

  function aktualna() {
    var m = location.pathname.match(/darcekova-poukazka-(\d+)/);
    return m ? m[1] : null;
  }

  /* ---------- prefill poznámky v objednávke ---------- */
  function poznamka() {
    var ulozene;
    try { ulozene = JSON.parse(sessionStorage.getItem(KLUC) || 'null'); } catch (e) { ulozene = null; }
    if (!ulozene || (!ulozene.pre && !ulozene.text)) return;
    var ta = $('textarea[name="remark"], textarea#remark, textarea[name="note"], textarea#note');
    if (!ta) return;
    var riadok = 'Darčeková poukážka' + (ulozene.pre ? ' – pre: ' + ulozene.pre : '') + (ulozene.text ? ' – venovanie: ' + ulozene.text : '');
    if (ta.value.indexOf('Darčeková poukážka') >= 0) return;
    ta.value = (ta.value ? ta.value.replace(/\s*$/, '') + '\n' : '') + riadok;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------- layout detailu ---------- */
  function detail() {
    var hod = aktualna();
    if (!hod || !document.body.classList.contains('type-detail')) return;
    if (document.getElementById('m3-gv')) return;

    var form = $('form#product-detail-form') || $('.p-detail form');
    var btn = form && $('.add-to-cart-button, button[type="submit"]', form);
    if (!form || !btn) return;

    var cena = txt($('.price-final strong, .price-final')) || hod + ' €';
    cena = cena.replace(/Jednotková.*$/i, '').trim();
    var kratky = txt($('.p-short-description, .basic-description')) ||
      'Keď neviete, čo vybrať, nechajte výber na obdarovanom. Poukážku môže použiť na čokoľvek z Moje.';

    var logo = ($('#header .site-name img, .site-logo img') || {}).src || '';

    var obal = document.createElement('div');
    obal.id = 'm3-gv';
    obal.className = 'm3-gv';
    obal.innerHTML =
      '<div class="m3-gv-visual"><div class="m3-gv-card">' +
      (logo ? '<span class="m3-gv-logo"><img src="' + esc(logo) + '" alt="" decoding="async"></span>' : '<span class="m3-gv-logo"></span>') +
      '<span class="m3-gv-kicker">Darčeková poukážka</span>' +
      '<b class="m3-gv-amount">' + esc(hod) + ' €</b>' +
      '<span class="m3-gv-for"></span>' +
      '<span class="m3-gv-msg"></span>' +
      '<span class="m3-gv-code">Kód: MOJE-XXXX-XXXX</span>' +
      '</div><p class="m3-gv-cap">Náhľad poukážky. Do e-mailu doplníme kód a platnosť.</p></div>' +
      '<div class="m3-gv-side">' +
      '<h1 class="m3-gv-h1">Darčeková poukážka Moje</h1>' +
      '<p class="m3-gv-lead">' + esc(kratky) + '</p>' +
      '<div class="m3-gv-opt"><div class="m3-gv-optlabel">Hodnota</div><div class="m3-gv-values">' +
      HODNOTY.map(function (h) {
        return '<a class="m3-gv-pill' + (h.v === hod ? ' is-on' : '') + '" href="' + h.url + '">' + h.v + ' €</a>';
      }).join('') +
      '</div></div>' +
      '<div class="m3-gv-fields">' +
      '<div class="m3-gv-fld"><label for="m3-gv-to">Pre koho <span>(nepovinné)</span></label>' +
      '<input id="m3-gv-to" maxlength="30" placeholder="napr. Pre mamu"><small>Zobrazí sa na poukážke.</small></div>' +
      '<div class="m3-gv-fld"><label for="m3-gv-text">Venovanie <span>(nepovinné)</span></label>' +
      '<textarea id="m3-gv-text" rows="3" maxlength="120" placeholder="napr. Všetko najlepšie k narodeninám!"></textarea>' +
      '<small><span id="m3-gv-left">120</span> znakov</small></div></div>' +
      '<div class="m3-gv-buy"><div class="m3-gv-price">' + esc(cena) + '</div>' +
      '<div class="m3-gv-btn"></div>' +
      '<ul class="m3-gv-facts">' +
      '<li>Elektronickú poukážku pošleme e-mailom približne do hodiny od prijatia platby.</li>' +
      '<li>Bez poštovného – doprava poukážky je zadarmo.</li>' +
      '<li>Kód sa zadá v košíku do poľa „Zľavový kód alebo poukážka“.</li>' +
      '</ul></div></div>';

    var pre = $('#m3-gv-to', obal), text = $('#m3-gv-text', obal);
    var detailBox = $('.p-detail') || $('#content') || form.parentNode;
    detailBox.parentNode.insertBefore(obal, detailBox);
    detailBox.classList.add('m3-gv-hide');

    /* vlastné tlačidlo, ktoré spustí Shoptetove (formulár ostáva skrytý na mieste) */
    var kup = document.createElement('button');
    kup.type = 'button';
    kup.className = 'btn btn-primary m3-gv-add';
    kup.textContent = 'Pridať do košíka';
    kup.setAttribute('data-m3-name', 'Darčeková poukážka ' + hod + ' €');
    kup.addEventListener('click', function () {
      try { sessionStorage.setItem(KLUC, JSON.stringify({ pre: pre.value.trim(), text: text.value.trim() })); } catch (e) {}
      btn.click();
    });
    $('.m3-gv-btn', obal).appendChild(kup);

    /* živý náhľad */
    var cFor = $('.m3-gv-for', obal), cMsg = $('.m3-gv-msg', obal), left = $('#m3-gv-left', obal);
    var VZOR_PRE = 'Pre teba', VZOR_TEXT = 'Nech sa ti doma dobre varí aj odpočíva.';
    function nahlad() {
      var p1 = pre.value.trim(), p2 = text.value.trim();
      cFor.textContent = p1 || VZOR_PRE;
      cMsg.textContent = p2 || VZOR_TEXT;
      cFor.classList.toggle('m3-gv-vzor', !p1);
      cMsg.classList.toggle('m3-gv-vzor', !p2);
      left.textContent = String(120 - text.value.length);
      try { sessionStorage.setItem(KLUC, JSON.stringify({ pre: pre.value.trim(), text: text.value.trim() })); } catch (e) {}
    }
    pre.addEventListener('input', nahlad);
    text.addEventListener('input', nahlad);
    try {
      var u = JSON.parse(sessionStorage.getItem(KLUC) || 'null');
      if (u) { pre.value = u.pre || ''; text.value = u.text || ''; }
    } catch (e) {}
    nahlad();

    /* kroky pod detailom */
    var kroky = document.createElement('section');
    kroky.className = 'm3-gv-steps-wrap';
    kroky.innerHTML = '<h2 class="m3-gv-h2">Ako poukážka funguje</h2><ol class="m3-gv-steps">' +
      '<li><span class="m3-gv-num">01</span><div><b>Vyberte hodnotu</b><p>Pridajte venovanie a poukážku zaplaťte ako bežný nákup.</p></div></li>' +
      '<li><span class="m3-gv-num">02</span><div><b>Príde vám e-mailom</b><p>Poukážku s kódom pošleme približne do hodiny od prijatia platby. Vytlačte ju alebo prepošlite ďalej.</p></div></li>' +
      '<li><span class="m3-gv-num">03</span><div><b>Obdarovaný si vyberie</b><p>Kód zadá v košíku a hodnota poukážky sa odpočíta z nákupu.</p></div></li>' +
      '</ol>';
    obal.parentNode.insertBefore(kroky, obal.nextSibling);

    /* „Podobné produkty“ sú vnútri skrytého detailu – vytiahneme ich pod kroky */
    function podobne() {
      var rel = $('.m3-pd-rel');
      if (!rel || rel.getAttribute('data-m3gv')) return;
      if (!rel.closest('.m3-gv-hide')) return;
      rel.setAttribute('data-m3gv', '1');
      kroky.parentNode.insertBefore(rel, kroky.nextSibling);
    }
    podobne();
    [600, 1500, 3000].forEach(function (ms) { setTimeout(podobne, ms); });

    document.body.classList.add('m3-gv-page');
  }

  function boot() { detail(); poznamka(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  else setTimeout(boot, 60);
  setTimeout(poznamka, 1200);
  setTimeout(poznamka, 2600);
})();
