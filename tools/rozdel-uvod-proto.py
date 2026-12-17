# -*- coding: utf-8 -*-
"""Rozdelí src/v3-uvod-proto.css na spoločnú časť (karty a základné prvky, ktoré
sú na každej stránke) a časť len pre úvodnú stránku (hero, prečo, rituály,
akciová ponuka, značka mesiaca, blog). Overené 17. 12. na živom webe: na
kategórii, detaile produktu a stránke značky sa z tohto súboru používajú len
triedy kariet. Pravidlo ide do úvodnej časti len vtedy, keď VŠETKY jeho triedy
m3- patria medzi domovské; pri akejkoľvek pochybnosti ostáva v spoločnej."""
import re, io, pathlib

DOMOVSKE = {
    'm3-hero', 'm3-hero-arrow', 'm3-hero-controls', 'm3-hero-copy', 'm3-hero-count',
    'm3-hero-inner', 'm3-hero-loop', 'm3-hero-loop--edge', 'm3-hero-progress',
    'm3-hero-stage', 'm3-hero-values', 'm3-home', 'm3-wheel', 'm3-wheel-item',
    'm3-why', 'm3-why-3d', 'm3-why-art', 'm3-why-brands', 'm3-why-copy', 'm3-why-ico',
    'm3-why-list', 'm3-why-logos', 'm3-why-p', 'm3-why-p1', 'm3-why-p2', 'm3-why-p3',
    'm3-why-stamp', 'm3-usp', 'm3-usp-ico', 'm3-usp-item', 'm3-values', 'm3-values--hero',
    'm3-rs-ad', 'm3-rs-cap', 'm3-rs-grid', 'm3-rs-more', 'm3-rs-photo', 'm3-rs-tabs', 'm3-rs-tint',
    'm3-ad-badge', 'm3-ad-body', 'm3-ad-card', 'm3-ad-cat', 'm3-ad-cat-card', 'm3-ad-cat-foot',
    'm3-ad-deco', 'm3-ad-deco--arrow', 'm3-ad-deco--right', 'm3-ad-deco--s', 'm3-ad-deco--slash',
    'm3-ad-deco--zig', 'm3-ad-drawer', 'm3-ad-foot', 'm3-ad-form', 'm3-ad-grid', 'm3-ad-grid--cats',
    'm3-ad-media', 'm3-ad-name', 'm3-ad-price', 'm3-ad-section', 'm3-ad-title', 'm3-ad-toast',
    'm3-brand-band', 'm3-brand-card', 'm3-brand-feature', 'm3-brand-photo',
    'm3-bb-koziol', 'm3-bb-tupp', 'm3-post', 'm3-post-img', 'm3-posts',
    'm3-h-section', 'm3-foot-old', 'm3-facts',
}

def triedy(sel):
    return set(re.findall(r'\.(m3-[\w-]+)', sel))

def domovske_pravidlo(sel):
    t = triedy(sel)
    return bool(t) and t <= DOMOVSKE

def rozdel(css):
    spolocne, uvod = [], []
    i, n = 0, len(css)
    while i < n:
        if css.startswith('/*', i):
            j = css.find('*/', i)
            j = n if j < 0 else j + 2
            spolocne.append(css[i:j]); i = j; continue
        if css[i].isspace():
            i += 1; continue
        if css[i] == '@':
            # at-pravidlo: @media/@supports majú blok s pravidlami, ostatné berieme vcelku
            j = css.find('{', i)
            if j < 0:
                k = css.find(';', i); k = n if k < 0 else k + 1
                spolocne.append(css[i:k]); i = k; continue
            hlava = css[i:j]
            hlbka, k = 1, j + 1
            while k < n and hlbka:
                if css[k] == '{': hlbka += 1
                elif css[k] == '}': hlbka -= 1
                k += 1
            telo = css[j+1:k-1]
            if re.match(r'@(media|supports)', hlava.strip()):
                vs, vu = rozdel(telo)
                if vs.strip(): spolocne.append(hlava + '{' + vs + '}')
                if vu.strip(): uvod.append(hlava + '{' + vu + '}')
            else:
                spolocne.append(css[i:k])
            i = k; continue
        j = css.find('{', i)
        if j < 0: break
        hlbka, k = 1, j + 1
        while k < n and hlbka:
            if css[k] == '{': hlbka += 1
            elif css[k] == '}': hlbka -= 1
            k += 1
        pravidlo = css[i:k]
        sel = css[i:j]
        casti = [c for c in sel.split(',') if c.strip()]
        d = [c for c in casti if domovske_pravidlo(c)]
        if casti and len(d) == len(casti):
            uvod.append(pravidlo)
        elif d:
            # zmiešaný selektor: domovské časti presunieme, zvyšok necháme
            zvysok = [c for c in casti if not domovske_pravidlo(c)]
            telo = css[j:k]
            uvod.append(','.join(d) + telo)
            spolocne.append(','.join(zvysok) + telo)
        else:
            spolocne.append(pravidlo)
        i = k
    return '\n'.join(spolocne), '\n'.join(uvod)

zdroj = pathlib.Path('src/v3-uvod-proto.css').read_text(encoding='utf-8')
sp, uv = rozdel(zdroj)
pathlib.Path('src/v3-karty-proto.css').write_text(
    '/* Spoločná časť pôvodného v3-uvod-proto.css: karty produktov a prvky,\n'
    '   ktoré sú na každej stránke. Delené skriptom tools/rozdel-uvod-proto.py. */\n' + sp, encoding='utf-8')
pathlib.Path('src/v3-uvod-proto.css').write_text(
    '/* Len úvodná stránka: hero, prečo Moje, rituály, akciová ponuka, značka mesiaca,\n'
    '   blog. Spoločné pravidlá sú v src/v3-karty-proto.css. */\n' + uv, encoding='utf-8')
print('spoločné %d B, úvodné %d B (pôvodne %d B)' % (len(sp), len(uv), len(zdroj)))
