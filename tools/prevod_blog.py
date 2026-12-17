import json, re, glob, sys
from bs4 import BeautifulSoup, NavigableString, Tag

def has(t, c): return isinstance(t, Tag) and c in (t.get('class') or [])

def prevod(html):
    html = re.sub(r'<style>.*?</style>', '', html, flags=re.S)
    s = BeautifulSoup(html, 'html.parser')
    out = []
    def emit(x): out.append(x)
    def clean(t):
        for e in [t] + t.find_all(True):
            if 'class' in e.attrs: del e['class']
            if 'style' in e.attrs and e.name != 'img': del e['style']
        return t
    def walk(node):
        for ch in list(node.children):
            if isinstance(ch, NavigableString):
                if ch.strip(): emit('<p>%s</p>' % ch.strip())
                continue
            if ch.name == 'script': emit(str(ch)); continue
            if has(ch, 'moje-blog-divider') or has(ch, 'moje-blog-eyebrow') or has(ch, 'moje-blog-h1') or has(ch, 'moje-blog-meta'):
                continue
            if has(ch, 'moje-blog-quote'):
                ps = ch.find_all('p')
                emit('<blockquote>' + ''.join(str(clean(p)) for p in ps) + '</blockquote>'); continue
            if has(ch, 'moje-blog-step'):
                k = ch.find(class_='moje-blog-step-kicker'); n = ''
                if k:
                    m = re.search(r'\d+', k.get_text()); n = (str(int(m.group())) + '. ') if m else ''
                    k.decompose()
                h = ch.find('h3')
                if h: emit('<h3>%s%s</h3>' % (n, h.decode_contents().strip())); h.decompose()
                for p in ch.find_all(['p', 'ul', 'ol'], recursive=False): emit(str(clean(p)))
                continue
            if has(ch, 'moje-blog-caption'):
                emit('<p><em>%s</em></p>' % ch.decode_contents().strip()); continue
            if has(ch, 'moje-blog-video-inner'):
                f = ch.find('iframe')
                if f:
                    f['width'] = '560'; f['height'] = '315'
                    emit('<p>%s</p>' % str(clean(f)))
                continue
            if has(ch, 'moje-blog-product-wrap'):
                img = ch.find(class_='moje-blog-product-media')
                h = ch.find('h3'); ps = ch.select('.moje-blog-product-copy > p'); b = ch.find(class_='moje-blog-button')
                if h: emit('<h2>%s</h2>' % h.get_text(' ', strip=True))
                if img and img.find('img'): emit('<p>%s</p>' % str(clean(img.find('a') or img.find('img'))))
                for p in ps: emit(str(clean(p)))
                if b: emit('<p><a href="%s"><strong>%s</strong></a></p>' % (b.get('href'), b.get_text(strip=True)))
                continue
            if isinstance(ch, Tag) and ch.name == 'a' and has(ch, 'moje-blog-button'):
                emit('<p><a href="%s"><strong>%s</strong></a></p>' % (ch.get('href'), ch.get_text(strip=True))); continue
            if ch.name in ('div', 'section', 'figure', 'span') and ch.find(['p', 'h2', 'h3', 'ul', 'ol', 'img', 'iframe', 'div', 'section', 'a']):
                walk(ch); continue
            if ch.name in ('div', 'span'):
                t = ch.decode_contents().strip()
                if t and t != '&nbsp;' and ch.get_text(strip=True): emit('<p>%s</p>' % t)
                continue
            if ch.name == 'img': emit('<p>%s</p>' % str(clean(ch))); continue
            if ch.name == 'iframe':
                ch['width'] = '560'; ch['height'] = '315'; emit('<p>%s</p>' % str(clean(ch))); continue
            emit(str(clean(ch)))
    walk(s)
    return '\n'.join(x for x in out if x.strip())

if __name__ == '__main__':
    for f in sorted(glob.glob('clanok-*.json')):
        d = json.load(open(f))
        n = prevod(d['content'])
        open('nove/%d.html' % d['id'], 'w').write(n)
        print(d['id'], len(d['content']), '->', len(n))
