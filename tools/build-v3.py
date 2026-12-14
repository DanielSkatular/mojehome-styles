"""Zostaví dist/moje-v3.css z dist/moje-v2.css a src/v3-*.css.

v3 = v2 (rozloženie stránok pre Shoptet, šablóna Classic)
     + tokeny z prototypu (src/v3-tokeny.css namiesto bloku Tokeny z v2)
     + farby textu, sivé a linky prevedené na premenné
     + dizajnový systém z prototypu na konci (src/v3-zaklad.css).

Spustenie: python3 tools/build-v3.py
Minifikovanú verziu robí jsDelivr sám: .../dist/moje-v3.min.css
JS: dist/moje-v3.js = dist/moje-v2.js + src/v3-*.js (VRSTVY_JS)
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
v2 = (ROOT / "dist/moje-v2.css").read_text(encoding="utf-8")
tokeny = (ROOT / "src/v3-tokeny.css").read_text(encoding="utf-8")
zaklad = (ROOT / "src/v3-zaklad.css").read_text(encoding="utf-8")
# ďalšie vrstvy v poradí (po stránkach); pridávať sem
VRSTVY_CSS = ["src/v3-zaklad-hlavicka.css", "src/v3-hlavicka.css", "src/v3-mega.css", "src/v3-menu.css", "src/v3-mobil.css", "src/v3-paticka.css", "src/v3-uvod-proto.css", "src/v3-uvod-proto2.css", "src/v3-uvod.css", "src/v3-kategoria.css", "src/v3-produkt.css", "src/v3-kosik.css", "src/v3-pokladna.css", "src/v3-ucet.css", "src/v3-klient.css", "src/v3-dakujeme.css", "src/v3-blog.css", "src/v3-stranka.css", "src/v3-hladanie.css", "src/v3-404.css", "src/v3-znacky.css", "src/v3-onas.css", "src/v3-kontakt.css", "src/v3-ritual.css", "src/v3-katalogy.css", "src/v3-okna.css", "src/v3-cookies.css"]
VRSTVY_JS = ["src/v3-obsah.js", "src/v3-hlavicka.js", "src/v3-mega.js", "src/v3-menu.js", "src/v3-mobil.js", "src/v3-paticka.js", "src/v3-uvod.js", "src/v3-karty.js", "src/v3-kategoria.js", "src/v3-produkt.js", "src/v3-kosik.js", "src/v3-pokladna.js", "src/v3-ucet.js", "src/v3-klient.js", "src/v3-dakujeme.js", "src/v3-blog.js", "src/v3-stranka.js", "src/v3-hladanie.js", "src/v3-404.js", "src/v3-znacky.js", "src/v3-onas.js", "src/v3-kontakt.js", "src/v3-ritual.js", "src/v3-katalogy.js", "src/v3-bannery.js", "src/v3-stranky.js", "src/v3-cookies.js"]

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

out = build(v2, tokeny, zaklad) + "".join((ROOT / f).read_text(encoding="utf-8") for f in VRSTVY_CSS)
(ROOT / "dist/moje-v3.css").write_text(out, encoding="utf-8")
js = (ROOT / "dist/moje-v2.js").read_text(encoding="utf-8") + "".join((ROOT / f).read_text(encoding="utf-8") for f in VRSTVY_JS)
(ROOT / "dist/moje-v3.js").write_text(js, encoding="utf-8")
print(len(out), "znakov CSS,", len(js), "znakov JS")

# skúšobná verzia bez vrstvy v2 (dist/moje-v4.*) – na porovnanie pred jej vyhodením
bez = HLAVICKA + tokeny + zaklad + "".join((ROOT / f).read_text(encoding="utf-8") for f in VRSTVY_CSS)
(ROOT / "dist/moje-v4.css").write_text(bez, encoding="utf-8")
bezjs = "".join((ROOT / f).read_text(encoding="utf-8") for f in VRSTVY_JS)
(ROOT / "dist/moje-v4.js").write_text(bezjs, encoding="utf-8")
print(len(bez), "znakov CSS bez v2,", len(bezjs), "znakov JS bez v2")
