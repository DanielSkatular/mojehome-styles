# -*- coding: utf-8 -*-
"""Vyhodí z dist/moje-v2.css pravidlá, ktoré sa nezhodujú so žiadnym prvkom
na žiadnom type stránky. Zoznam použitých selektorov treba najprv zmerať
v prehliadači (tools/v2-pouzite.js) a uložiť do tools/v2-pouzite.json.

Spustenie:  python3 -I tools/v2-vycistit.py            (len vypíše, čo by zmazal)
            python3 -I tools/v2-vycistit.py --zmazat    (naozaj zapíše)

Maže po celých pravidlách, nie po vlastnostiach. Pravidlo sa zmaže len vtedy,
keď ani jeden jeho selektor nie je medzi použitými. Zoznam skupín nižšie slúži
na dávkovanie – mazať po komponentoch a po každej dávke nasadiť a pozrieť web."""
import json, re, sys, pathlib

SKUPINY = {
    'hero': r'^\.m-hero',
    'newsletter': r'^\.m-newsletter',
    'spot': r'^\.m-spot',
    'band': r'^\.m-band',
    'values': r'^\.m-values',
    'pdp': r'^\.m-pdp',
    'sekcie': r'^\.m-section|^\.m-blog-title|^\.m-hide',
    'shoptet-bloky': r'^\.type-(index|category|detail)|^\.ordering-process|^\.products-block',
}

def ocisti(s):
    s = re.sub(r'::?(before|after|placeholder|selection|first-line|first-letter|-webkit-[\w-]+|-moz-[\w-]+)\b', '', s)
    s = re.sub(r':hover|:focus(-visible|-within)?|:active|:checked|:disabled|:target', '', s)
    return s.strip()

def rozober(css, pouzite, skupina=None):
    """vráti (nové css, zoznam zmazaných selektorov, zmazaných bajtov)"""
    von, zmazane, bajty = [], [], 0
    i, n = 0, len(css)
    while i < n:
        if css.startswith('/*', i):
            j = css.find('*/', i); j = n if j < 0 else j + 2
            von.append(css[i:j]); i = j; continue
        if css[i].isspace():
            von.append(css[i]); i += 1; continue
        if css[i] == '@':
            j = css.find('{', i)
            if j < 0:
                k = css.find(';', i); k = n if k < 0 else k + 1
                von.append(css[i:k]); i = k; continue
            hlava = css[i:j]; d, k = 1, j + 1
            while k < n and d:
                if css[k] == '{': d += 1
                elif css[k] == '}': d -= 1
                k += 1
            if re.match(r'@(media|supports)', hlava.strip()):
                vnutro, zm, b = rozober(css[j+1:k-1], pouzite, skupina)
                zmazane += zm; bajty += b
                if vnutro.strip(): von.append(hlava + '{' + vnutro + '}')
            else:
                von.append(css[i:k])
            i = k; continue
        j = css.find('{', i)
        if j < 0: break
        d, k = 1, j + 1
        while k < n and d:
            if css[k] == '{': d += 1
            elif css[k] == '}': d -= 1
            k += 1
        casti = [ocisti(c) for c in css[i:j].split(',') if c.strip()]
        mrtve = casti and all(c not in pouzite for c in casti)
        v_skupine = (skupina is None) or any(re.search(SKUPINY[skupina], c) for c in casti)
        if mrtve and v_skupine:
            zmazane.append(casti[0]); bajty += k - i
        else:
            von.append(css[i:k])
        i = k
    return ''.join(von), zmazane, bajty

def main():
    zmazat = '--zmazat' in sys.argv
    skupina = None
    for a in sys.argv[1:]:
        if a.startswith('--skupina='): skupina = a.split('=', 1)[1]
    if skupina and skupina not in SKUPINY:
        print('neznáma skupina, dostupné:', ', '.join(SKUPINY)); return
    pouzite = set(json.load(open('tools/v2-pouzite.json', encoding='utf-8')))
    css = pathlib.Path('dist/moje-v2.css').read_text(encoding='utf-8')
    nove, zmazane, bajty = rozober(css, pouzite, skupina)
    print('skupina: %s' % (skupina or 'všetko'))
    print('zmazaných pravidiel: %d, %d kB z %d kB' % (len(zmazane), bajty // 1024, len(css) // 1024))
    for s in zmazane[:25]: print('   -', s[:90])
    if len(zmazane) > 25: print('   … a ďalších %d' % (len(zmazane) - 25))
    if zmazat:
        pathlib.Path('dist/moje-v2.css').write_text(nove, encoding='utf-8')
        print('ZAPÍSANÉ do dist/moje-v2.css – teraz build, push, jsDelivr, hash, vizuálna kontrola.')
    else:
        print('(nič sa nezapísalo, spusti s --zmazat)')

main()
