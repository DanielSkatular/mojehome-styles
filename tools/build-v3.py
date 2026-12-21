"""Zostaví dist/moje-v3.css z dist/moje-v2.css a src/v3-*.css.

v3 = tokeny z prototypu (src/v3-tokeny.css)
     + dizajnový systém z prototypu (src/v3-zaklad.css)
     + vrstvy po stránkach (src/v3-*.css).
Vrstva v2 (starý limetkový dizajn) bola 14. 12. 2026 vyhodená; čo z nej ešte
bolo treba (základ hlavičky, hornej lišty a newslettera) je v src/v3-zaklad-hlavicka.css.

Spustenie: python3 tools/build-v3.py
Minifikovanú verziu robí jsDelivr sám: .../dist/moje-v3.min.css
JS: dist/moje-v3.js = dist/moje-v2.js + src/v3-*.js (VRSTVY_JS)
"""
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
tokeny = (ROOT / "src/v3-tokeny.css").read_text(encoding="utf-8")
zaklad = (ROOT / "src/v3-zaklad.css").read_text(encoding="utf-8")
# ďalšie vrstvy v poradí (po stránkach); pridávať sem
VRSTVY_CSS = ["src/v3-ready.css", "src/v3-prevzate.css", "src/v3-zaklad-hlavicka.css", "src/v3-hlavicka.css", "src/v3-mega.css", "src/v3-menu.css", "src/v3-mobil.css", "src/v3-paticka.css", "src/v3-karty-proto.css", "src/v3-spolocne.css", "src/v3-blank.css", "src/v3-karty-ad.css", "src/v3-uvod-proto.css", "src/v3-uvod-proto2.css", "src/v3-uvod.css", "src/v3-kategoria.css", "src/v3-produkt.css", "src/v3-kosik.css", "src/v3-pokladna.css", "src/v3-ucet.css", "src/v3-klient.css", "src/v3-dakujeme.css", "src/v3-blog.css", "src/v3-stranka.css", "src/v3-hladanie.css", "src/v3-404.css", "src/v3-znacky.css", "src/v3-onas.css", "src/v3-kontakt.css", "src/v3-ritual.css", "src/v3-katalogy.css", "src/v3-okna.css", "src/v3-cookies.css", "src/v3-oblubene.css", "src/v3-poukazka.css"]
VRSTVY_JS = ["src/v3-prevzate.js", "src/v3-obsah.js", "src/v3-hlavicka.js", "src/v3-mega.js", "src/v3-menu.js", "src/v3-mobil.js", "src/v3-paticka.js", "src/v3-uvod.js", "src/v3-karty.js", "src/v3-kategoria.js", "src/v3-produkt.js", "src/v3-kosik.js", "src/v3-pokladna.js", "src/v3-ucet.js", "src/v3-klient.js", "src/v3-dakujeme.js", "src/v3-blog.js", "src/v3-stranka.js", "src/v3-hladanie.js", "src/v3-404.js", "src/v3-znacky.js", "src/v3-onas.js", "src/v3-kontakt.js", "src/v3-ritual.js", "src/v3-katalogy.js", "src/v3-bannery.js", "src/v3-stranky.js", "src/v3-cookies.js", "src/v3-okna.js", "src/v3-formulare.js", "src/v3-obrazky.js", "src/v3-filtre.js", "src/v3-galeria.js", "src/v3-mnozstvo.js", "src/v3-dalsie.js", "src/v3-zalozky.js", "src/v3-naseptavac.js", "src/v3-oblubene.js", "src/v3-pridanie.js", "src/v3-kosik-ajax.js", "src/v3-poukazka.js", "src/v3-ready.js"]

HLAVICKA = """/* =====================================================================
   MOJE – nový vzhľad podľa prototypu (fintula/mojehome-web), Shoptet šablóna Classic
   v3 = rozloženie z moje-v2.css + tokeny a dizajnový systém z prototypu.
   Zdroj: src/v3-tokeny.css, src/v3-zaklad.css; zostavuje tools/build-v3.py.
   ===================================================================== */
"""

def build(v2, tokeny, zaklad):
    start = v2.index("/* ---------- 2. Tokeny ---------- */")
    end = v2.index("}\n", v2.index(":root {", start)) + 2
    css = v2[:start] + tokeny + v2[end:]
    css = re.sub(r"(?<![-\w])color:\s*#(?:000000|000|111111|111)\b", "color: var(--ink)", css)
    css = re.sub(r"#(?:6f6f6f|636363)\b", "var(--muted)", css, flags=re.I)
    css = re.sub(r"#(?:e3ddc8|e4e4e4)\b", "var(--line)", css, flags=re.I)
    return HLAVICKA + css + zaklad

# BEZ_V2=1 postaví balíky bez starej vrstvy v2 – na overenie, čo z nej ešte treba
BEZ_V2 = os.environ.get("BEZ_V2") == "1"
v2 = (ROOT / "dist/moje-v2.css").read_text(encoding="utf-8")
out = (HLAVICKA + tokeny + zaklad if BEZ_V2 else build(v2, tokeny, zaklad)) + "".join((ROOT / f).read_text(encoding="utf-8") for f in VRSTVY_CSS)
(ROOT / "dist/moje-v3.css").write_text(out, encoding="utf-8")
js = ("" if BEZ_V2 else (ROOT / "dist/moje-v2.js").read_text(encoding="utf-8")) + "".join((ROOT / f).read_text(encoding="utf-8") for f in VRSTVY_JS)
(ROOT / "dist/moje-v3.js").write_text(js, encoding="utf-8")
print(len(out), "znakov CSS,", len(js), "znakov JS")

# ---------------------------------------------------------------------
# Rozdelenie podľa typu stránky (16. 12. 2026)
# Každá stránka načíta jadro + jednu vrstvu. Typ sa berie z dataLayeru
# Shoptetu (shoptet.pageType) už v záhlaví; keď ho nepoznáme, načíta sa
# celý moje-v3, aby sa nikdy nestalo, že stránka ostane bez štýlov.
# Malé vrstvy, ktoré môžu zasahovať do viacerých stránok (okná, cookies,
# vyhľadávanie, obľúbené, rituály), sú zámerne v jadre.
# 17. 12.: v jadre je aj v3-uvod.js (definuje MojeHome.detail/adCard/carousels, ktoré
# používa detail produktu, obľúbené a pridanie do košíka) a v3-kosik.js/.css
# (vysúvací košík na klik beží na každej stránke). Bez nich sa na detaile
# vrátili pôvodné súvisiace produkty a košík na hover.
# v3-kategoria.js je aj v "ostatne": beží aj na type-manufacturer-detail a
# stavia .m3-cat-band, z ktorého vychádza v3-znacky.js (stránky značiek).
# ---------------------------------------------------------------------
BALIKY_CSS = {
    "jadro": ["src/v3-ready.css", "src/v3-prevzate.css", "src/v3-zaklad-hlavicka.css", "src/v3-hlavicka.css", "src/v3-mega.css",
              "src/v3-menu.css", "src/v3-mobil.css", "src/v3-paticka.css", "src/v3-okna.css",
              "src/v3-cookies.css", "src/v3-hladanie.css", "src/v3-oblubene.css", "src/v3-ritual.css",
              "src/v3-karty-proto.css", "src/v3-spolocne.css", "src/v3-blank.css", "src/v3-karty-ad.css", "src/v3-kosik.css"],
    "uvod": ["src/v3-uvod-proto.css", "src/v3-uvod-proto2.css", "src/v3-uvod.css"],
    "kategoria": ["src/v3-kategoria.css"],
    "produkt": ["src/v3-produkt.css", "src/v3-poukazka.css"],
    "kosik": ["src/v3-pokladna.css", "src/v3-dakujeme.css"],
    # v3-dakujeme.css aj tu: krokovník .m3-ty-next používa aj klientske centrum (17. 12.)
    "ostatne": ["src/v3-kategoria.css", "src/v3-dakujeme.css", "src/v3-stranka.css", "src/v3-blog.css", "src/v3-znacky.css",
                "src/v3-onas.css", "src/v3-kontakt.css", "src/v3-katalogy.css", "src/v3-404.css",
                "src/v3-ucet.css", "src/v3-klient.css"],
}
BALIKY_JS = {
    "jadro": ["src/v3-prevzate.js", "src/v3-obsah.js", "src/v3-hlavicka.js", "src/v3-mega.js", "src/v3-menu.js", "src/v3-mobil.js",
              "src/v3-paticka.js", "src/v3-karty.js", "src/v3-pridanie.js", "src/v3-bannery.js",
              "src/v3-stranky.js", "src/v3-cookies.js", "src/v3-okna.js", "src/v3-formulare.js", "src/v3-obrazky.js", "src/v3-filtre.js", "src/v3-galeria.js", "src/v3-mnozstvo.js", "src/v3-dalsie.js", "src/v3-zalozky.js", "src/v3-naseptavac.js", "src/v3-kosik-ajax.js", "src/v3-hladanie.js", "src/v3-oblubene.js",
              "src/v3-ritual.js", "src/v3-kosik.js", "src/v3-ready.js"],
    # v3-uvod.js patrí len úvodnej stránke (59 kB JS). Nič iné ho nepotrebuje –
    # zverejňuje len window.MojeHome, ktoré plní aj v3-hlavicka.js, a M3K si berie
    # z v3-karty.js, ktoré je v jadre. 17. 12.: vrátené z jadra, aby sa neparsovalo
    # na každej stránke.
    "uvod": ["src/v3-uvod.js"],
    "kategoria": ["src/v3-kategoria.js"],
    # 17. 12. večer: v3-uvod.js aj do produkt/kosik/ostatne – definuje MojeHome.detail,
    # adCard, listing a carousels. Bez neho sa na detaile ukazoval pôvodný Súvisiaci
    # tovar, stránka Obľúbené ostala v podobe doplnku a košík nemá z čoho stavať
    # „Často kupované spolu“. Na úvodnej stránke je vo vrstve uvod.
    "produkt": ["src/v3-uvod.js", "src/v3-produkt.js", "src/v3-poukazka.js"],
    "kosik": ["src/v3-uvod.js", "src/v3-pokladna.js", "src/v3-dakujeme.js"],
    "ostatne": ["src/v3-uvod.js", "src/v3-kategoria.js", "src/v3-stranka.js", "src/v3-blog.js", "src/v3-znacky.js", "src/v3-onas.js",
                "src/v3-kontakt.js", "src/v3-katalogy.js", "src/v3-404.js", "src/v3-ucet.js",
                "src/v3-klient.js"],
}

# kontrola, že sa na nič nezabudlo
vsetky_css = {f for zoz in BALIKY_CSS.values() for f in zoz}
vsetky_js = {f for zoz in BALIKY_JS.values() for f in zoz}
chyba_css = [f for f in VRSTVY_CSS if f not in vsetky_css]
chyba_js = [f for f in VRSTVY_JS if f not in vsetky_js]
if chyba_css or chyba_js:
    raise SystemExit("Chýba v balíkoch: %s %s" % (chyba_css, chyba_js))

jadro_css = (HLAVICKA + tokeny + zaklad if BEZ_V2 else HLAVICKA + build(v2, tokeny, zaklad)[len(HLAVICKA):]) + "".join(
    (ROOT / f).read_text(encoding="utf-8") for f in BALIKY_CSS["jadro"])
(ROOT / "dist/moje-jadro.css").write_text(jadro_css, encoding="utf-8")
jadro_js = ("" if BEZ_V2 else (ROOT / "dist/moje-v2.js").read_text(encoding="utf-8")) + "".join(
    (ROOT / f).read_text(encoding="utf-8") for f in BALIKY_JS["jadro"])
(ROOT / "dist/moje-jadro.js").write_text(jadro_js, encoding="utf-8")
print("jadro: %d kB CSS, %d kB JS" % (len(jadro_css) // 1024, len(jadro_js) // 1024))

for meno in ["uvod", "kategoria", "produkt", "kosik", "ostatne"]:
    c = "".join((ROOT / f).read_text(encoding="utf-8") for f in BALIKY_CSS[meno])
    j = "".join((ROOT / f).read_text(encoding="utf-8") for f in BALIKY_JS[meno])
    # vrstva sa na konci ohlási, aby ju v3-ready.js počkal (inak preblik)
    j = j + "\n;window.M3HOTOVE = (window.M3HOTOVE || 0) + 1;\n"
    (ROOT / ("dist/moje-%s.css" % meno)).write_text(c, encoding="utf-8")
    (ROOT / ("dist/moje-%s.js" % meno)).write_text(j, encoding="utf-8")
    print("%-10s %4d kB CSS, %4d kB JS  (spolu so jadrom %d kB)"
          % (meno, len(c) // 1024, len(j) // 1024, (len(jadro_css) + len(c)) // 1024))
