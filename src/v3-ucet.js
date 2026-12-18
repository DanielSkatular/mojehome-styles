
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
  var PERKS = ['prehľad objednávok a ich stavu na jednom mieste', 'rýchlejší nákup bez vypĺňania adresy',
    'obľúbené produkty na každom zariadení', 'tipy, recepty a akcie, ak o ne stojíte'];
  // úvodný text podľa toho, ktorý formulár Shoptet vykreslil (prihlasenie.html)
  var LEAD = {
    login: 'Vitajte späť. Prihláste sa a majte prehľad o objednávkach a obľúbených produktoch.',
    forgot: 'Zadajte e-mail, ktorý používate v Moje. Pošleme vám odkaz na nastavenie nového hesla.',
    reset: 'Zvoľte si nové heslo. Po uložení sa ním rovno prihlásite.'
  };

  // zobraziť / skryť heslo – v prototype tlačidlo vedľa poľa
  function oko(box) {
    $$('input[type=password]', box).forEach(function (i) {
      if (i.getAttribute('data-m3-oko')) return;
      i.setAttribute('data-m3-oko', '1');
      if (i.parentNode) i.parentNode.classList.add('m3-au-pass');
      var b = el('button', 'm3-au-eye', 'Zobraziť');
      b.type = 'button';
      b.setAttribute('aria-label', 'Zobraziť heslo');
      b.addEventListener('click', function () {
        var skryte = i.type === 'password';
        i.type = skryte ? 'text' : 'password';
        b.textContent = skryte ? 'Skryť' : 'Zobraziť';
        b.setAttribute('aria-label', (skryte ? 'Skryť' : 'Zobraziť') + ' heslo');
      });
      i.parentNode.insertBefore(b, i.nextSibling);
    });
  }

  // odkazy pod formulárom rozdelíme ako v prototype: zabudnuté heslo nad tlačidlo,
  // registrácia / návrat na prihlásenie ako veta pod tlačidlom
  function odkazy(box) {
    var p = $('.alternative-links', box); if (!p) return;
    var sub = $('.submit-wrapper', box);
    var vsetky = $$('a', p);
    var kam = function (a) { return (a.getAttribute('href') || '') + ' ' + txt(a); };
    var zab = vsetky.filter(function (a) { return /zabudnut|forgotten/i.test(kam(a)); })[0];
    var reg = vsetky.filter(function (a) { return /registrac|register/i.test(kam(a)); })[0];
    var pri = vsetky.filter(function (a) { return /(^|\/)(login|prihlasenie)|prihlás/i.test(kam(a)); })[0];
    if (zab && sub) {
      var row = el('div', 'm3-au-row');
      zab.textContent = 'Zabudli ste heslo?';
      row.appendChild(zab);
      sub.parentNode.insertBefore(row, sub);
    }
    if (reg) {
      var s1 = el('p', 'm3-au-switch', 'Ešte nemáte účet? ');
      reg.textContent = 'Zaregistrujte sa';
      s1.appendChild(reg);
      box.appendChild(s1);
    }
    if (pri) {
      var s2 = el('p', 'm3-au-switch');
      pri.textContent = '← Späť na prihlásenie';
      s2.appendChild(pri);
      box.appendChild(s2);
    }
    if (!$('a', p)) p.remove();
  }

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
    var druh = form.matches('#formLogin, form.login-form') ? 'login'
      : form.matches('#formForgottenPassword, form.forgotten-password-form, form.password-recovery-form') ? 'forgot' : 'reset';
    box.appendChild(el('p', 'm3-au-lead', LEAD[druh]));
    box.appendChild(form);
    $$('.alternative-links, .login-info', inner).forEach(function (n) { if (!box.contains(n)) box.appendChild(n); });
    oko(box);
    odkazy(box);
    // panel s výhodami je v prototype len pri prihlásení a registrácii
    if (druh === 'login') grid.appendChild(side());
    else document.body.classList.add('m3-au-sam');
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
    oko(box);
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
