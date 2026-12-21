/* =====================================================================
   Kontrola formulárov na prázdnej šablóne
   Shoptet na prázdnej šablóne neposiela svoj overovač, takže formuláre
   (registrácia, kontakt, otázka, odber noviniek) by sa odoslali prázdne
   a zákazník by dostal až odpoveď zo servera. Skontrolujeme povinné polia
   rovnako, ako to robíme v pokladni.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  function blank() { return document.documentElement.classList.contains('m3-blank'); }

  /* Na bežnej šablóne stráži pokladňu overovač Shoptetu; na prázdnej žiadny
     nie je, takže tam povinné polia kontrolujeme aj v objednávke. */
  function naseVlastne(f) {
    if (blank()) return f.id === 'formCart';
    return !!(f.closest('#checkout') || document.body.classList.contains('m3-co') || f.id === 'formCart');
  }

  // skryté polia (napr. firemné údaje pri vypnutom prepínači) nekontrolujeme
  function vidno(i) {
    if (i.type === 'checkbox' || i.type === 'radio') {
      var l = i.closest('.form-group, label, .checkbox, .consents') || i.parentNode;
      return !!(l && l.getClientRects().length);
    }
    return i.getClientRects().length > 0;
  }

  function polia(f) {
    return $$('input, select, textarea', f).filter(function (i) {
      if (i.type === 'hidden' || i.disabled || i.closest('.sr-only') || i.closest('[inert]')) return false;
      if (!vidno(i)) return false;
      /* Zaškrtávadlo kontrolujeme len vtedy, keď je naozaj povinné – názvy ako
         heurekaConsent alebo doNotSendNewsletter sú dobrovoľné voľby. */
      return i.required || i.classList.contains('js-validate-required');
    });
  }

  function hlaska(i) {
    var v = (i.value || '').trim();
    if (i.type === 'checkbox') return i.checked ? '' : 'Bez tohto s\u00fahlasu to bohu\u017eia\u013e nejde.';
    if (!v) return 'Toto pole je povinn\u00e9.';
    if (i.type === 'email' && !/^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(v)) return 'Zadajte e-mail v tvare meno@domena.sk.';
    if (i.type === 'tel' && v.replace(/\D+/g, '').length < 9) return 'Zadajte telefónne číslo aj s predvoľbou.';
    if (i.minLength > 0 && v.length < i.minLength) return 'Zadajte aspo\u0148 ' + i.minLength + ' znakov.';
    return '';
  }

  function oznac(i, text) {
    var box = i.closest('.form-group') || i.closest('label') || i.parentNode;
    var stara = $('.m3-chyba', box);
    if (stara) stara.remove();
    box.classList.toggle('m3-zle', !!text);
    if (text) {
      var p = document.createElement('p');
      p.className = 'm3-chyba';
      p.textContent = text;
      box.appendChild(p);
    }
  }

  function skontroluj(f) {
    var zle = null;
    polia(f).forEach(function (i) {
      var t = hlaska(i);
      oznac(i, t);
      if (t && !zle) zle = i;
    });
    return zle;
  }

  document.addEventListener('submit', function (e) {
    if (!blank()) return;
    var f = e.target;
    if (!f || f.tagName !== 'FORM' || naseVlastne(f)) return;
    if (!polia(f).length) return;
    var zle = skontroluj(f);
    if (!zle) return;
    e.preventDefault();
    try { zle.focus({ preventScroll: true }); } catch (err) { zle.focus(); }
    var y = zle.getBoundingClientRect().top + window.pageYOffset - 140;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, true);

  // po oprave poľa chybu zrušíme
  document.addEventListener('input', function (e) {
    if (!blank()) return;
    var i = e.target;
    if (!i || !i.closest) return;
    var box = i.closest('.m3-zle');
    if (box && !hlaska(i)) oznac(i, '');
  });
})();
