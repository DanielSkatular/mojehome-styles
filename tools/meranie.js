/* =====================================================================
   Meranie rýchlosti bez PageSpeed API (to má bez kľúča vyčerpaný limit).
   Spúšťa sa v prehliadači na už načítanej stránke a vráti tie isté metriky,
   ktoré sleduje PSI – akurát bez jeho brzdenia procesora a siete, takže
   čísla sú nižšie. Na porovnanie „pred a po" to stačí, dôležitý je rozdiel.

   Použitie: načítaj stránku (ideálne s prázdnou vyrovnávacou pamäťou)
   a spusti M3MERANIE().
   ===================================================================== */
window.M3MERANIE = async function () {
  await new Promise(function (r) { setTimeout(r, 6000); });   // nech dobehnú naše sekcie

  var nav = performance.getEntriesByType('navigation')[0] || {};
  var res = performance.getEntriesByType('resource');
  var fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime;
  var lcpZoz = performance.getEntriesByType('largest-contentful-paint');
  var lcp = lcpZoz.length ? lcpZoz[lcpZoz.length - 1].startTime : null;

  var cls = 0;
  (performance.getEntriesByType('layout-shift') || []).forEach(function (e) {
    if (!e.hadRecentInput) cls += e.value;
  });

  var dlhe = performance.getEntriesByType('longtask') || [];
  var blokovanie = dlhe.reduce(function (a, t) { return a + Math.max(0, t.duration - 50); }, 0);

  var kb = function (zoz) {
    return Math.round(zoz.reduce(function (a, r) { return a + (r.decodedBodySize || 0); }, 0) / 1024);
  };
  var nase = res.filter(function (r) { return /mojehome-styles/.test(r.name); });
  var cudzie = res.filter(function (r) { return !/mojehome\.sk|myshoptet\.com|mojehome-styles/.test(r.name); });

  // render-blocking: štýly v záhlaví a skripty bez defer/async
  var blokujuce = [].slice.call(document.head.querySelectorAll('link[rel="stylesheet"]')).length
    + [].slice.call(document.head.querySelectorAll('script[src]:not([defer]):not([async])')).length;

  return {
    stranka: location.pathname,
    ttfb: Math.round(nav.responseStart || 0),
    fcp: fcp ? Math.round(fcp) : null,
    lcp: lcp ? Math.round(lcp) : null,
    cls: Math.round(cls * 1000) / 1000,
    blokovanieMs: Math.round(blokovanie),
    domContent: Math.round(nav.domContentLoadedEventEnd || 0),
    load: Math.round(nav.loadEventEnd || 0),
    zdrojov: res.length,
    kbSpolu: kb(res),
    kbNase: kb(nase),
    kbCudzie: kb(cudzie),
    blokujucichVZahlavi: blokujuce,
    odkrytieMs: window.M3readyAt || null
  };
};
