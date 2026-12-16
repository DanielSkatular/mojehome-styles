
/* =====================================================================
   v3.6 – stránka kategórie podľa prototypu (kategoria.html)
   Farebný pás pod hlavičkou: omrvinky, nadpis a popis kategórie (presunuté prvky Shoptetu)
   a podkategórie ako štítky s obrázkom a počtom. Filtre, radenie a stránkovanie ostávajú
   Shoptetu (AJAX), menia sa štýlom; karty produktov prekresľuje v3-karty.js.
   ===================================================================== */
(function () {
  'use strict';
  var A = 'https://cdn.jsdelivr.net/gh/DanielSkatular/mojehome-styles@1cc2d9a2fad7b45fc2144d8372ea98b8f80d5955/assets/p-';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var word = function (n) { return n === 1 ? 'produkt' : (n >= 2 && n <= 4 ? 'produkty' : 'produktov'); };

  function band() {
    if ($('.m3-cat-band')) return;
    var h1 = $('#content .category-title, #content h1'); if (!h1) return;
    var top = $('#content .category-top');
    var crumbs = $$('.breadcrumbs [itemprop=itemListElement]').map(function (it, i, all) {
      var a = $('a', it), name = txt($('[itemprop=name]', it)) || (i === 0 ? 'Domov' : '');
      if (i === 0) name = 'Domov';
      return i === all.length - 1 || !a ? '<span aria-current="page">' + esc(name || txt(h1)) + '</span>' : '<a href="' + esc(a.getAttribute('href')) + '">' + esc(name) + '</a>';
    });
    var subs = $$('#content ul.subcategories > li > a').map(function (a) {
      var img = $('img', a), cnt = $('.m-sc-count', a), n = cnt ? parseInt(txt(cnt), 10) : NaN;
      return '<a class="m3-subcat m3-subcat--text m3-subcat--img" href="' + esc(a.getAttribute('href')) + '">' +
        (img ? '<img src="' + esc((img.getAttribute('data-src') || img.getAttribute('src') || '').trim()) + '" alt="" loading="lazy" decoding="async">' : '') +
        esc(txt($('.text', a)) || txt(a)) + (isNaN(n) ? '' : '<small>' + n + '</small>') + '</a>';
    });
    var b = document.createElement('div');
    b.className = 'm3-cat-band';
    b.innerHTML = '<span class="m3-loop m3-deco" style="--src:url(' + A + 'loops-swoosh.svg);--deco-c:#c4b4f1" aria-hidden="true"></span>' +
      '<div class="m3-wrap"><nav class="m3-crumbs" aria-label="Omrvinky">' + crumbs.join('<span>/</span>') + '</nav><header class="m3-cat-hero"></header></div>';
    var hero = $('.m3-cat-hero', b);
    hero.appendChild(h1);
    var perex = $('#content .category-perex'); if (perex) hero.appendChild(perex);
    if (subs.length) hero.insertAdjacentHTML('beforeend', '<div class="m3-subcats">' + subs.join('') + '</div>');
    var cw = $('#content-wrapper'); cw.parentNode.insertBefore(b, cw);
    if (top) top.classList.add('m3-moved');
    document.body.classList.add('m3-cat');
    // počty v štítkoch dopĺňa v2 (m-sc-count) neskôr – prepísať, keď prídu
    if ($$('#content ul.subcategories .m-sc-count').length < subs.length) {
      var mo = new MutationObserver(function () {
        $$('#content ul.subcategories > li > a').forEach(function (a, i) {
          var c = $('.m-sc-count', a), s = $$('.m3-subcat', b)[i]; if (!c || !s || $('small', s)) return;
          var n = parseInt(txt(c), 10); if (!isNaN(n)) s.insertAdjacentHTML('beforeend', '<small>' + n + '</small>');
        });
      });
      if (top) mo.observe(top, { childList: true, subtree: true });
    }
  }

  // hlavička vo farbe pásu, kým je pás pod ňou
  function header() {
    var hd = $('#header'), bd = $('.m3-cat-band'); if (!hd || !bd) return;
    var on = function () { hd.classList.toggle('m3-solid', bd.getBoundingClientRect().bottom < hd.offsetHeight + 10); };
    addEventListener('scroll', on, { passive: true }); on();
  }

  // filtre: nadpis „Dostupnosť“, tlačidlo Filtre a výber radenia (mobil), počet produktov
  // vo filtri ukáž najviac päť možností, zvyšok pod tlačidlom
  function limitFilters() {
    $$('#filters .filter-section').forEach(function (sec) {
      if (sec.getAttribute('data-m3f') || sec.classList.contains('m3-vol')) return;
      // farby majú vlastnú mriežku a ukazujú sa všetky – tlačidlo sem nepatrí
      if (sec.classList.contains('m3-fcolors')) {
        sec.setAttribute('data-m3f', '1');
        var st = $('.m3-fmore', sec); if (st) st.remove();
        $$('.m3-fhide', sec).forEach(function (x) { x.classList.remove('m3-fhide'); });
        sec.classList.remove('m-short');
        return;
      }
      var fs = $('fieldset', sec); if (!fs) return;
      var items = [].slice.call(fs.children).filter(function (n) { return n.nodeType === 1 && $('input', n); });
      sec.setAttribute('data-m3f', '1');
      var cap = sec.classList.contains('m3-fcolors') ? 12 : 5;
      if (items.length <= cap) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm3-fmore';
      var set = function (open) {
        var shown = 0;
        items.forEach(function (d) {
          var i = $('input', d), on = i && i.checked;
          var vis = open || on || shown < cap;
          if (vis && !open) shown++;
          d.classList.toggle('m3-fhide', !vis);
        });
        btn.textContent = open ? 'Zobrazi\u0165 menej' : 'Zobrazi\u0165 v\u0161etko (' + items.length + ')';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      set(false);
      btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
      fs.parentNode.insertBefore(btn, fs.nextSibling);
    });
  }

  /* Poradie filtrov: cena, značka, farba, objem, materiál, vhodnosť, zvyšok.
     Sekcie sa nedajú vybrať v CSS podľa názvu, tak ich zoradíme tu. */
  function poradieFiltrov() {
    var wrap = $('#filters'); if (!wrap) return;
    var PORADIE = [/^farb/i, /^objem/i, /^materi/i, /^vhodn/i];
    var sl = $('.slider-wrapper:not(.filter-section-count)', wrap);
    if (sl) sl.style.order = '1';
    var vyr = $('.filter-section-manufacturer', wrap);
    if (vyr) vyr.style.order = '2';
    var i = 0;
    $$('.filter-section-parametric', wrap).forEach(function (sec) {
      var nazov = txt($('h4', sec)) || '';
      var k = -1;
      PORADIE.forEach(function (re, j) { if (k < 0 && re.test(nazov)) k = j; });
      sec.style.order = k >= 0 ? String(3 + k) : String(20 + (i++));
    });
    $$('.filter-section-boolean', wrap).forEach(function (sec) { sec.style.order = '80'; });
  }

  // vo filtri ukáž najviac desať skupín, zvyšok pod tlačidlom
  function limitGroups() {
    var wrap = $('#filters'); if (!wrap) return;
    var all = $$('.filter-section', wrap).filter(function (x) { return $('input', x); });
    var keep = $('.slider-wrapper', wrap) ? 9 : 10;
    var btn = $('.m3-fgroups', wrap);
    if (all.length <= keep) {
      all.forEach(function (x) { x.classList.remove('m3-fhide'); });
      if (btn) btn.remove();
      return;
    }
    // poradie na obrazovke (sekcie majú rôzne CSS order)
    var pos = {};
    all.forEach(function (x, i) { pos[i] = i; x.setAttribute('data-m3i', i); });
    var sorted = all.slice().sort(function (a, b) {
      var oa = parseFloat(getComputedStyle(a).order) || 0, ob = parseFloat(getComputedStyle(b).order) || 0;
      if (oa !== ob) return oa - ob;
      return (+a.getAttribute('data-m3i')) - (+b.getAttribute('data-m3i'));
    });
    var rest = sorted.slice(keep).filter(function (x) { return !$('input:checked', x); });
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm3-fgroups';
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        poradieFiltrov(); limitGroups();
      });
      wrap.appendChild(btn);
    } else if (btn.parentNode !== wrap) {
      wrap.appendChild(btn);
    }
    var open = btn.getAttribute('aria-expanded') === 'true';
    sorted.forEach(function (x) { x.classList.remove('m3-fhide'); });
    if (!open) rest.forEach(function (x) { x.classList.add('m3-fhide'); });
    var t2 = open ? 'Menej filtrov' : '\u010eal\u0161ie filtre (' + rest.length + ')';
    if (btn.textContent !== t2) btn.textContent = t2;
  }

  // hodnoty cenového posuvníka patria pod lištu, nie na jazdce
  function sliderVals() {
    $$('#filters .slider-wrapper').forEach(function (w) {
      var head = $('.slider-header', w); if (!head) return;
      ['.from', '.to'].forEach(function (sel) {
        var v = $(sel, w);
        if (v && v.parentNode !== head) head.appendChild(v);
      });
    });
  }

  // farby ako krúžky, ako v prototype
  var COLORS = {
    'biela': '#ffffff', 'cierna': '#241820', 'siva': '#9a9a9a', 'bezova': '#e8dcc8', 'hneda': '#8b5a2b',
    'cervena': '#d6453c', 'oranzova': '#f0883c', 'zlta': '#f2c744', 'zelena': '#5aa469', 'svetlozelena': '#9ccc8f',
    'tmavozelena': '#2f6b43', 'modra': '#4a6fd4', 'svetlomodra': '#a8c4ee', 'tmavomodra': '#27408b',
    'fialova': '#8a6fd4', 'ruzova': '#e58bb0', 'zlata': '#c9a227', 'strieborna': '#c0c0c0', 'medena': '#b87333',
    'tyrkysova': '#49b6b0', 'kremova': '#f3ead7', 'piskova': '#e3d2b0', 'antracitova': '#3b3b3b',
    'seda': '#9a9a9a', 'koralova': '#f47a63', 'bordova': '#81003b', 'bledomodra': '#a8c4ee',
    'mentolova': '#a6e3c9', 'tmavosiva': '#5a5a5a', 'tmavoseda': '#5a5a5a', 'okrova': '#c9a227',
    'transparentna': 'linear-gradient(135deg, #ffffff 45%, #dfe7ec 55%)',
    'priehladna': 'linear-gradient(135deg, #ffffff 45%, #dfe7ec 55%)'
  };
  function key(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  }
  function colorFilter() {
    $$('#filters .filter-section-parametric').forEach(function (sec) {
      if (!/^farba/i.test(txt($('h4', sec)))) return;
      sec.classList.add('m3-fcolors');
      var fs = $('fieldset', sec);
      var grid = fs && $('.m3-fsw-grid', fs);
      if (fs && !grid) { grid = document.createElement('div'); grid.className = 'm3-fsw-grid'; fs.appendChild(grid); }
      $$('fieldset > div', sec).forEach(function (row) {
        var lab = $('.filter-label', row); if (!lab || lab.getAttribute('data-m3c')) return;
        lab.setAttribute('data-m3c', '1');
        var full = txt(lab);
        var name = full.replace(/\s*\d+\s*$/, '').trim();
        var c = COLORS[key(name)];
        row.classList.add('m3-fsw');
        lab.setAttribute('title', full);
        lab.setAttribute('aria-label', full);
        if (c) lab.style.setProperty('--sw', c); else lab.classList.add('m3-fsw-mix');
        var t = document.createElement('span');
        t.className = 'm3-fsw-name';
        t.textContent = name;
        lab.appendChild(t);
        if (grid && row.parentNode !== grid) grid.appendChild(row);
      });
    });
  }

  // objem ako posuvník namiesto zoznamu políčok
  function toL(v) {
    var t = String(v).toLowerCase().replace(/\s/g, '').replace(',', '.');
    var m = t.match(/-?\d+(\.\d+)?/); if (!m) return null;
    var n = parseFloat(m[0]);
    if (/ml\b|ml$/.test(t)) return n / 1000;
    if (/\bdl\b|dl$/.test(t)) return n / 10;
    return n;
  }
  function volumeSlider() {
    var sec = $$('#filters .filter-section-parametric').filter(function (x) { return /^objem/i.test(txt($('h4', x))); })[0];
    if (!sec || sec.getAttribute('data-m3v')) return;
    var items = $$('input[name="pv[]"]', sec).map(function (i) {
      return { i: i, n: toL(i.value), label: String(i.value).trim(), row: i.closest('div') };
    }).filter(function (x) { return x.n != null && x.row; });
    if (items.length < 3) return;
    items.sort(function (a, b) { return a.n - b.n; });
    sec.setAttribute('data-m3v', '1');
    sec.classList.add('m3-vol');

    var last = items.length - 1;
    var lo = 0, hi = last;
    var on = items.map(function (x, k) { return x.i.checked ? k : -1; }).filter(function (k) { return k >= 0; });
    if (on.length) { lo = on[0]; hi = on[on.length - 1]; }

    var box = document.createElement('div');
    box.className = 'm3-rng';
    box.innerHTML = '<div class="m3-rng-track"><i class="m3-rng-fill"></i>' +
      '<button type="button" class="m3-rng-h" data-h="0" aria-label="Najmen\u0161\u00ed objem"></button>' +
      '<button type="button" class="m3-rng-h" data-h="1" aria-label="Najv\u00e4\u010d\u0161\u00ed objem"></button></div>' +
      '<div class="m3-rng-vals"><span class="m3-rng-from"></span><span class="m3-rng-to"></span></div>';
    var fs = $('fieldset', sec) || $('.param-filter-top', sec);
    (fs ? fs.parentNode : sec).insertBefore(box, fs || null);

    var track = $('.m3-rng-track', box), fill = $('.m3-rng-fill', box);
    var hs = $$('.m3-rng-h', box), vFrom = $('.m3-rng-from', box), vTo = $('.m3-rng-to', box);
    function pct(k) { return last ? (k / last) * 100 : 0; }
    function draw() {
      hs[0].style.left = pct(lo) + '%';
      hs[1].style.left = pct(hi) + '%';
      fill.style.left = pct(lo) + '%';
      fill.style.width = (pct(hi) - pct(lo)) + '%';
      vFrom.textContent = items[lo].label;
      vTo.textContent = items[hi].label;
      hs[0].setAttribute('aria-valuetext', items[lo].label);
      hs[1].setAttribute('aria-valuetext', items[hi].label);
    }
    // Shoptet filtruje cez adresu: ?pv<id filtra>=<id hodnoty>,<id hodnoty>
    var fid = items[0].i.getAttribute('data-filter-id') || '';
    var key = 'pv' + fid;
    function apply() {
      var all = lo === 0 && hi === last;
      var ids = all ? [] : items.slice(lo, hi + 1).map(function (x) {
        return String(x.i.id || '').replace(/^pv\[\]/, '');
      }).filter(Boolean);
      var qs = location.search.replace(/^\?/, '').split('&').filter(function (p) {
        return p && p.split('=')[0] !== key;
      });
      if (ids.length) qs.push(key + '=' + ids.join(','));
      location.href = location.pathname + (qs.length ? '?' + qs.join('&') : '');
    }
    function idxFromX(x) {
      var r = track.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (x - r.left) / (r.width || 1)));
      return Math.round(p * last);
    }
    var drag = null;
    function move(e) {
      if (drag === null) return;
      var k = idxFromX(e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX));
      if (drag === 0) lo = Math.min(k, hi); else hi = Math.max(k, lo);
      draw();
    }
    function up() {
      if (drag === null) return;
      drag = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      apply();
    }
    hs.forEach(function (h, k) {
      h.addEventListener('pointerdown', function (e) {
        e.preventDefault(); drag = k;
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
      });
      h.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        if (!d) return;
        e.preventDefault();
        if (k === 0) lo = Math.min(Math.max(0, lo + d), hi); else hi = Math.max(Math.min(last, hi + d), lo);
        draw(); apply();
      });
    });
    draw();
  }

  function tools() {
    colorFilter(); volumeSlider(); limitFilters(); poradieFiltrov(); limitGroups(); sliderVals();
    var bool = $('#filters .filter-section-boolean');
    if (bool && !$('h4', bool)) bool.insertAdjacentHTML('afterbegin', '<h4><span>Dostupnosť</span></h4>');
    var head = $('#category-header'); if (!head) return;
    if (!$('.m3-filter-toggle', head) && $('#filters')) {
      head.insertAdjacentHTML('afterbegin', '<button type="button" class="m3-filter-toggle">Filtre</button>');
      $('.m3-filter-toggle', head).addEventListener('click', function () { document.body.classList.toggle('m3-filters-open'); });
    }
    var ul = $('.listSorting__controls', head);
    if (ul) {
      var sel = $('.m3-sort-sel select', head);
      if (!sel) {
        head.insertAdjacentHTML('beforeend', '<label class="m3-sort-sel"><span>Zoradiť</span><select aria-label="Zoradiť produkty"></select></label>');
        sel = $('.m3-sort-sel select', head);
        sel.addEventListener('change', function () { var b = $('.listSorting__control[data-sort="' + sel.value + '"]', head); if (b) b.click(); });
      }
      var opts = $$('.listSorting__control', ul).map(function (b) {
        return '<option value="' + esc(b.getAttribute('data-sort')) + '"' + (b.classList.contains('listSorting__control--current') ? ' selected' : '') + '>' + esc(txt(b)) + '</option>';
      }).join('');
      if (sel.innerHTML !== opts) sel.innerHTML = opts;
    }
    var tot = $('.listItemsTotal', head), n = tot && parseInt(txt($('strong', tot)), 10);
    if (tot && !isNaN(n)) { var s = n + ' ' + word(n); if (txt(tot) !== s) tot.textContent = s; }
    var more = $('.loadMore__button');
    if (more && txt(more) !== 'Zobraziť ďalšie produkty') more.textContent = 'Zobraziť ďalšie produkty';
  }

  /* Spodný text kategórie môže mať FAQ (h2 „Časté otázky…“ + h3/p alebo p+strong).
     Prerobíme ho na rozbaľovačku v samostatnej sekcii ako na stránke Kontakt. */
  function faq() {
    var box = $('.category__secondDescription, .category-description');
    if (!box) return;
    var h = $$('h2, h3', box).filter(function (x) { return /\u010dast\u00e9 ot\u00e1zky|faq/i.test(txt(x)); })[0];
    if (!h || h.getAttribute('data-m3faq')) return;
    h.setAttribute('data-m3faq', '1');
    var sek = document.createElement('section');
    sek.className = 'm3-cat-faq';
    var in_ = document.createElement('div');
    in_.className = 'm3-cat-faq-in';
    var nadpis = document.createElement('h2');
    nadpis.textContent = txt(h);
    in_.appendChild(nadpis);
    var n = h.nextElementSibling, made = 0;
    while (n) {
      var next = n.nextElementSibling;
      var q = '';
      if (/^H[34]$/.test(n.tagName)) q = txt(n);
      else if (n.tagName === 'P') { var b2 = $('strong, b', n); if (b2 && txt(b2) && txt(n) === txt(b2)) q = txt(b2); }
      if (!q) { if (n.tagName === 'H2') break; n = next; continue; }
      var odp = next && next.tagName === 'P' ? next : null;
      if (!odp) { n = next; continue; }
      var d = document.createElement('details');
      d.className = 'm3-faq-item';
      d.innerHTML = '<summary>' + esc(q) + '</summary><div>' + odp.innerHTML + '</div>';
      in_.appendChild(d);
      next = odp.nextElementSibling;
      odp.remove(); n.remove(); made++;
      n = next;
    }
    if (!made) return;
    sek.appendChild(in_);
    h.parentNode.insertBefore(sek, h.nextSibling);
    h.remove();
    document.body.classList.add('m3-cat-hasfaq');
  }

  function start() {
    var b = document.body.classList;
    if (!b.contains('type-category') && !b.contains('type-manufacturer-detail')) return;
    band(); header(); tools(); faq();
    var t;
    var mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(tools, 50); });
    mo.observe($('#content') || document.body, { childList: true, subtree: true });
    // filtre Shoptet prekresľuje mimo #content
    var fw = $('#filters-wrapper') || $('aside.sidebar');
    if (fw) mo.observe(fw, { childList: true, subtree: true });
    // posuvník ceny stavia Shoptet neskôr, preto sa ešte pár ráz vrátime
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(tools, ms); });
    [400, 1500].forEach(function (ms) { setTimeout(faq, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
