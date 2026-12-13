
/* =====================================================================
   v3.10 – prihlásenie, zabudnuté heslo a registrácia podľa prototypu (prihlasenie.html)
   Formuláre Shoptetu sa iba zabalia do karty a doplní sa panel s výhodami účtu.
   Prihlasovanie, registráciu aj obnovu hesla rieši Shoptet.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  // výhody účtu: zatiaľ z prototypu, len body, ktoré e-shop vie splniť (obsah sa potvrdí neskôr)
  var PERKS = ['prehľad objednávok a ich stavu na jednom mieste', 'rýchlejší nákup bez vypĺňania adresy', 'tipy, recepty a akcie, ak o ne stojíte'];

  function card() {
    var inner = $('.content-inner'); if (!inner || $('.m3-au-card')) return false;
    var form = $('#formLogin, form.login-form, #formForgottenPassword, form.forgotten-password-form, form.password-recovery-form, form.new-password-form, form.reset-password-form', inner);
    if (!form) return false;
    document.body.classList.add('m3-au');
    var grid = el('div', 'm3-au-grid');
    var box = el('div', 'm3-au-card');
    inner.insertBefore(grid, inner.firstChild);
    grid.appendChild(box);
    var h1 = $('h1', inner); if (h1) box.appendChild(h1);
    box.appendChild(form);
    $$('.alternative-links, .login-info', inner).forEach(function (n) { if (!box.contains(n)) box.appendChild(n); });
    // odkazy pod formulárom na jeden riadok (šablóna ich robí blokovými)
    $$('.alternative-links a', box).forEach(function (a) { a.style.setProperty('display', 'inline', 'important'); });
    grid.appendChild(side());
    return true;
  }

  function side(extra) {
    return el('aside', 'm3-au-side',
      '<h2>Výhody účtu Moje</h2><ul class="m3-au-perks">' + PERKS.map(function (p) { return '<li>' + p + '</li>'; }).join('') +
      '</ul><p class="m3-au-note">Nakupovať môžete aj bez registrácie.</p>' + (extra || ''));
  }

  function registration() {
    // v klientskom centre je rovnaký formulár na úpravu údajov – ten patrí do účtu
    if (document.querySelector('.client-center-box a[href*="logout"]')) return false;
    var form = $('#register-form'); if (!form) return false;
    document.body.classList.add('m3-au', 'm3-reg');
    var inner = $('.content-inner'); if (!inner || $('.m3-au-card')) return true;
    var grid = el('div', 'm3-au-grid');
    var box = el('div', 'm3-au-card');
    inner.insertBefore(grid, inner.firstChild);
    grid.appendChild(box);
    var h1 = $('h1', inner); if (h1) box.appendChild(h1);
    box.appendChild(el('p', 'm3-au-lead', 'Účet si založíte za minútu. Nabudúce nakúpite rýchlejšie a uvidíte všetky svoje objednávky.'));
    box.appendChild(form);
    box.appendChild(el('p', 'm3-au-switch', 'Už máte účet? <a href="/login/">Prihláste sa</a>'));
    // Shoptet za názov typu zákazníka dopisuje rovnaký názov skupiny v zátvorke
    $$('#register-form .form-group > label.whole-width', box).forEach(function (l) {
      var st = l.querySelector('strong'); if (!st) return;
      var rest = txt(l).replace(txt(st), '').trim();
      if (rest && rest === '(' + txt(st) + ')') {
        [].slice.call(l.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.indexOf(txt(st)) > -1) n.nodeValue = ''; });
      }
    });
    grid.appendChild(side());
    return true;
  }

  function start() {
    if (registration()) return;
    card();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
