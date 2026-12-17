#!/usr/bin/env python3
"""Čítanie Lighthouse reportu (JSON export z Chrome DevTools).

Použitie:
    python3 tools/lh-report.py report.json            – prehľad jedného behu
    python3 tools/lh-report.py pred.json po.json      – porovnanie dvoch behov

Vypisuje skóre, hlavné metriky a audity s najväčším potenciálom úspory,
aby sme po každej zmene videli, čo sa pohlo a čo ešte brzdí.
"""
import json
import sys

METRIKY = [
    ("first-contentful-paint", "Prvé vykreslenie (FCP)"),
    ("largest-contentful-paint", "Najväčší prvok (LCP)"),
    ("total-blocking-time", "Blokovanie hlavného vlákna (TBT)"),
    ("cumulative-layout-shift", "Posun layoutu (CLS)"),
    ("speed-index", "Speed Index"),
    ("interactive", "Interaktívne (TTI)"),
]


def nacitaj(cesta):
    with open(cesta, encoding="utf-8") as f:
        d = json.load(f)
    return d.get("lighthouseResult", d)


def skore(lh):
    k = lh.get("categories", {}).get("performance", {}).get("score")
    return round(k * 100) if k is not None else None


def hodnoty(lh):
    a = lh.get("audits", {})
    out = {}
    for kluc, nazov in METRIKY:
        au = a.get(kluc, {})
        out[nazov] = (au.get("numericValue"), au.get("displayValue"))
    return out


def prilezitosti(lh, limit=12):
    a = lh.get("audits", {})
    zoz = []
    for kluc, au in a.items():
        d = au.get("details") or {}
        uspora = d.get("overallSavingsMs")
        bajty = d.get("overallSavingsBytes")
        if (uspora or 0) > 50 or (bajty or 0) > 20000:
            zoz.append((uspora or 0, bajty or 0, au.get("title", kluc)))
    zoz.sort(key=lambda x: (-x[0], -x[1]))
    return zoz[:limit]


def vypis(cesta):
    lh = nacitaj(cesta)
    print("Stránka:", lh.get("finalDisplayedUrl") or lh.get("finalUrl", "?"))
    print("Zariadenie:", (lh.get("configSettings") or {}).get("formFactor", "?"))
    print("Skóre výkonu:", skore(lh))
    print()
    for nazov, (cislo, text) in hodnoty(lh).items():
        print(f"  {nazov:<34} {text or (round(cislo) if cislo else '-')}")
    print("\nNajväčšie rezervy:")
    for ms, b, nazov in prilezitosti(lh):
        kus = []
        if ms:
            kus.append(f"{round(ms)} ms")
        if b:
            kus.append(f"{round(b/1024)} kB")
        print(f"  {nazov[:62]:<64} {', '.join(kus)}")


def porovnaj(a_cesta, b_cesta):
    a, b = nacitaj(a_cesta), nacitaj(b_cesta)
    print(f"Skóre: {skore(a)} → {skore(b)}")
    ha, hb = hodnoty(a), hodnoty(b)
    print()
    for nazov in ha:
        ca = ha[nazov][0]
        cb = hb.get(nazov, (None, None))[0]
        if ca is None or cb is None:
            continue
        rozdiel = cb - ca
        znak = "lepšie" if rozdiel < 0 else "horšie"
        if nazov.startswith("Posun"):
            print(f"  {nazov:<34} {ca:.3f} → {cb:.3f}  ({znak})")
        else:
            print(f"  {nazov:<34} {round(ca)} → {round(cb)} ms  ({abs(round(rozdiel))} ms {znak})")


if __name__ == "__main__":
    if len(sys.argv) == 2:
        vypis(sys.argv[1])
    elif len(sys.argv) == 3:
        porovnaj(sys.argv[1], sys.argv[2])
    else:
        print(__doc__)
        sys.exit(1)
