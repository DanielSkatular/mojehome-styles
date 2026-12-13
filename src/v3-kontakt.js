
/* =====================================================================
   v3.36 – stránka Kontakt podľa prototypu (kontakt.html)
   Obsah je v administrácii; tu sa dopĺňajú ikony kariet a do formulára
   Shoptetu polia Téma a Číslo objednávky (pri odoslaní sa pridajú do správy).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var S = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    phone: S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    box: S('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>')
  };
  var TEMY = ['Otázka k produktu', 'Moja objednávka', 'Vrátenie alebo reklamácia', 'Spolupráca', 'Iné'];

  function group(cls, labelHtml, controlHtml) {
    var d = document.createElement('div');
    d.className = 'form-group m3-ct-full ' + cls;
    d.innerHTML = '<span class="m3-ct-lbl">' + labelHtml + '</span>' + controlHtml;
    return d;
  }

  function fields(form) {
    if ($('.m3-ct-tema', form)) return;
    var email = $$('.form-group', form)[1];
    if (!email) return;
    var sel = group('m3-ct-tema', 'Téma',
      '<select class="m3-ct-sel">' + TEMY.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select>');
    var ord = group('m3-ct-order', 'Číslo objednávky <span class="m3-ct-opt">(nepovinné)</span>',
      '<input class="m3-ct-in" type="text" inputmode="numeric" autocomplete="off">');
    email.parentNode.insertBefore(sel, email.nextSibling);
    sel.parentNode.insertBefore(ord, sel.nextSibling);

    // téma a číslo objednávky sa pri odoslaní pridajú na začiatok správy
    var merged = false;
    var merge = function () {
      if (merged) return;
      var msg = $('#message', form); if (!msg) return;
      var t = $('.m3-ct-tema select', form), o = $('.m3-ct-order input', form);
      var head = 'Téma: ' + (t ? t.value : '') + (o && o.value.trim() ? '\nČíslo objednávky: ' + o.value.trim() : '');
      if (msg.value.indexOf('Téma: ') !== 0) { msg.value = head + '\n\n' + msg.value; merged = true; }
    };
    form.addEventListener('submit', merge, true);
    var btn = $('.submit-wrapper .btn', form);
    if (btn) btn.addEventListener('click', merge, true);
  }

  function start() {
    var root = $('.m3-ct'); if (!root || root.getAttribute('data-m3')) return;
    root.setAttribute('data-m3', '1');
    document.body.classList.add('m3-ctp');
    $$('.m3-ct-ico', root).forEach(function (n) { if (!$('svg', n)) n.innerHTML = ICO[n.getAttribute('data-ico')] || ''; });
    var form = $('#formContact');
    if (form) {
      var host = $('.m3-ct-main', root);
      if (host && !host.contains(form)) host.appendChild(form);
      // skratka #FORM# nechá za sebou prázdne odseky a úvodný text Shoptetu
      if (host) $$(':scope > p', host).forEach(function (p) { p.remove(); });
      fields(form);
      var btn = $('.submit-wrapper .btn', form);
      if (btn && /^\s*Odoslať\s*$/.test(btn.textContent)) btn.textContent = 'Odoslať správu';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
