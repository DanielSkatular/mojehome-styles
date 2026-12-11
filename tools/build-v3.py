"""Zostaví dist/moje-v3.css z dist/moje-v2.css a src/v3-*.css.

v3 = v2 (rozloženie stránok pre Shoptet, šablóna Classic)
     + tokeny z prototypu (src/v3-tokeny.css namiesto bloku Tokeny z v2)
     + farby textu, sivé a linky prevedené na premenné
     + dizajnový systém z prototypu na konci (src/v3-zaklad.css).

Spustenie: python3 tools/build-v3.py
Minifikovanú verziu robí jsDelivr sám: .../dist/moje-v3.min.css
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
v2 = (ROOT / "dist/moje-v2.css").read_text(encoding="utf-8")
tokeny = (ROOT / "src/v3-tokeny.css").read_text(encoding="utf-8")
zaklad = (ROOT / "src/v3-zaklad.css").read_text(encoding="utf-8")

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

out = build(v2, tokeny, zaklad)
(ROOT / "dist/moje-v3.css").write_text(out, encoding="utf-8")
print(len(out), "znakov")
