/* =====================================================================
   Vyskakovacie okná na prázdnej šablóne
   Prázdna šablóna neposiela Shoptetove skripty (žiadna jQuery ani colorbox),
   takže odkazy ako „Strážny pes" alebo „Opýtať sa" (adresa s dvojbodkou,
   napr. /produkt:otazka/) by viedli na holú stránku bez dizajnu.
   Obsah takej stránky načítame a ukážeme vo vlastnom okne; formulár
   odošleme na jeho akciu a vypíšeme odpoveď e-shopu.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  // formuláre, ktoré Shoptet odosiela vlastným skriptom (nemajú action)
  var AKCIE = { 'watchdog-form': '/action/ProductDetail/watchdogSetup' };
  var X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var okno = null;

  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  function zavri() {
    if (!okno) return;
    okno.remove(); okno = null;
    document.documentElement.classList.remove('m3-win-open');
    document.removeEventListener('keydown', klaves);
  }
  function klaves(e) { if (e.key === 'Escape') zavri(); }

  function otvor(html) {
    zavri();
    okno = el('div', 'm3-win');
    okno.innerHTML = '<div class="m3-win-box" role="dialog" aria-modal="true">' +
      '<button type="button" class="m3-win-x" aria-label="Zavrieť">' + X + '</button>' +
      '<div class="m3-win-in"></div></div>';
    $('.m3-win-in', okno).innerHTML = html;
    document.body.appendChild(okno);
    document.documentElement.classList.add('m3-win-open');
    okno.addEventListener('click', function (e) { if (e.target === okno) zavri(); });
    $('.m3-win-x', okno).addEventListener('click', zavri);
    document.addEventListener('keydown', klaves);
    var prve = $('input:not([type=hidden]):not([tabindex="-1"]), textarea', okno);
    if (prve) try { prve.focus(); } catch (e) {}
    formular();
    return okno;
  }

  function sprava(box, text, ok) {
    var m = $('.m3-win-msg', box) || box.insertBefore(el('p', 'm3-win-msg'), box.firstChild);
    m.className = 'm3-win-msg' + (ok ? ' is-ok' : ' is-err');
    m.textContent = text;
  }

  function formular() {
    var f = $('form', okno); if (!f) return;
    var box = $('.m3-win-in', okno);
    // pole s e-mailom predvyplníme prihlásenému zákazníkovi
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var akcia = (f.getAttribute('action') || '').trim() || AKCIE[f.id] || '';
      if (!akcia) return;
      var mail = $('input[type=email]', f);
      if (mail && !mail.value.trim()) { sprava(box, 'Zadajte e-mail, na ktorý vám máme napísať.', false); mail.focus(); return; }
      var fd = new FormData(f);
      // strážny pes posiela produkt zo stránky, nie z formulára
      if (AKCIE[f.id]) {
        var pid = $('input[name=productId]'), prid = $('input[name=priceId]');
        if (pid && !fd.get('productId')) fd.append('productId', pid.value);
        if (prid && !fd.get('priceId')) fd.append('priceId', prid.value);
      }
      if (window.shoptet && shoptet.csrf && shoptet.csrf.token && !fd.get('__csrf__')) fd.append('__csrf__', shoptet.csrf.token);
      var tl = $('button[type=submit]', f); if (tl) { tl.disabled = true; tl.classList.add('is-busy'); }
      fetch(akcia, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var d = null; try { d = JSON.parse(t); } catch (e) {}
          var hlasky = d && (d.messages || []);
          var text = (d && d.message) || (hlasky.length ? hlasky.map(function (h) { return h.content || h.message || h; }).join(' ') : '');
          var ok = !d || d.code === 200 || d.code === 0;
          if (ok) {
            box.innerHTML = '<div class="m3-win-ok"><span class="m3-win-ok-i">\u2713</span>' +
              '<b>' + (text || 'Hotovo, d\u00e1me v\u00e1m vedie\u0165.') + '</b>' +
              '<p>' + (mail && mail.value.trim() ? 'Nap\u00ed\u0161eme na ' + mail.value.trim() + '.' : 'Ozveme sa v\u00e1m e-mailom.') + '</p></div>';
          } else {
            if (tl) { tl.disabled = false; tl.classList.remove('is-busy'); }
            sprava(box, text || 'Nepodarilo sa to odosla\u0165, sk\u00faste to pros\u00edm znova.', false);
          }
        })
        .catch(function () {
          if (tl) { tl.disabled = false; tl.classList.remove('is-busy'); }
          sprava(box, 'Nepodarilo sa to odosla\u0165, sk\u00faste to pros\u00edm znova.', false);
        });
    });
  }

  function nacitaj(url) {
    otvor('<p class="m3-win-load">Na\u010d\u00edtavam\u2026</p>');
    fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      var c = d.querySelector('.content-modal') || d.body;
      $$('script', c).forEach(function (s) { s.remove(); });
      $('.m3-win-in', okno).innerHTML = c.innerHTML;
      formular();
    }).catch(function () { zavri(); location.href = url; });
  }

  document.addEventListener('click', function (e) {
    if (!blank()) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), location.origin); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    // Shoptetove okná majú v adrese dvojbodku (:otazka, :strazit-cenu, :hodnotenie)
    if (!/:[^/]+\/?$/.test(u.pathname)) return;
    e.preventDefault();
    nacitaj(u.pathname + u.search);
  });
})();
