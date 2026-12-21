"""Bygger index.html från template.html + layout.json. Bilderna laddas som egna filer från img/p.

layout.json:
  omslag, kategorier (stor bild, två små, rader), filmer, bildtexter
  visas_inte  -> bilder som ligger i mapparna men inte ska synas
Nya bilder som varken står i en rad eller i visas_inte läggs automatiskt i rader sist i sin kategori:
  a_ -> action, x_ -> lifestyle, inget prefix -> people
Bilder som raderats ur mapparna hoppas över, raden fylls ut av de som är kvar.
"""
import html, json, os
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = json.load(open("layout.json"))
active = set(json.load(open("active.json")))
esc = lambda t: html.escape(t, quote=True)

def cat_of(n):
    return "action" if n.startswith("a_") else "lifestyle" if n.startswith("x_") else "people"

SIZE = {}
def size(n):
    if n not in SIZE:
        with Image.open(f"img/p/f/{n}.jpg") as a, Image.open(f"img/p/t/{n}.jpg") as b: SIZE[n] = (*a.size, b.width)
    return SIZE[n]
def ratio(n): w, h, _ = size(n); return w / h

def img(n, mob, desk, extra='loading="lazy"', alt=None):
    w, h, tw = size(n)
    alt = L["bildtexter"].get(n, "Photo by Markus Fredriksson") if alt is None else alt
    return (f'<img src="img/p/f/{n}.jpg" srcset="img/p/t/{n}.jpg {tw}w, img/p/f/{n}.jpg {w}w" '
            f'sizes="(max-width:760px) {mob:.0f}vw, {desk:.0f}vw" width="{w}" height="{h}" alt="{esc(alt)}" {extra}>')
def ph(n, mob, desk):
    return f'<button class="ph{" l" if ratio(n) > 1 else ""}" style="--r:{ratio(n):.4f}">{img(n, mob, desk)}</button>'
def row(ns, mob=92, desk=94, full=0):
    if not ns: return ""
    s = sum(map(ratio, ns)); rest = max(0, full - s); s += rest
    return ('<div class="row">' + "".join(ph(n, mob * ratio(n) / s, desk * ratio(n) / s) for n in ns)
            + (f'<span class="rest" style="--r:{rest:.4f}"></span>' if rest else "") + "</div>")

placed = {L["omslag"], *L["visas_inte"], *(f.get("bild") for f in L["filmer"])}
for c in L["kategorier"]: placed |= {c["stor"], *c["sma"], *sum(c["rader"], [])}
out = []
for c in L["kategorier"]:
    rows = [[n for n in r if n in active] for r in c["rader"]]
    # nya bilder: fyll rader till ungefär samma höjd som de andra
    cur, auto = [], []
    for n in sorted(n for n in active - placed if cat_of(n) == c["id"]):
        cur.append(n)
        if sum(map(ratio, cur)) >= 2.6: auto.append(cur); cur = []
    small = [n for n in c["sma"] if n in active]
    big = c["stor"] if c["stor"] in active else next(n for r in rows for n in r)
    rows = [[n for n in r if n != big] for r in rows]
    out.append(f'<section class="cat" id="{c["id"]}"><div class="open{" flip" if c["spegelvand"] else ""}">{ph(big, 46, 40)}'
               f'<div class="side"><div><h2>{esc(c["titel"])}</h2><p>{esc(c["text"])}</p></div>{row(small, 46, 52)}</div></div>'
               + "".join(map(row, rows + auto)) + (row(cur, full=2.6) if cur else "") + "</section>")
    if auto or cur: print("Nya bilder i", c["titel"] + ":", sum(auto, []) + cur)

def film(f):
    yt = "" if f.get("baddaInte") else f' data-yt="{f["id"]}"'
    a = f'href="https://www.youtube.com/watch?v={f["id"]}"{yt} target="_blank" rel="noopener"'
    t = f'<strong>{esc(f["titel"])}</strong><small>{esc(f["info"])}</small>'
    if not f.get("bild"): return f"<a {a}>{t}</a>"
    return (f'<a class="film" {a}><span class="fr">{img(f["bild"], 46, 31, alt="")}'
            f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg></span>{t}</a>')

s = open("template.html").read()
for k, v in {"__CATS__": "\n".join(out), "__HERO__": img(L["omslag"], 92, 60, 'fetchpriority="high" style="box-shadow:var(--sh)"'),
             "__FILMS__": "".join(film(f) for f in L["filmer"] if f.get("bild")),
             "__MORE__": "".join(film(f) for f in L["filmer"] if not f.get("bild"))}.items():
    assert s.count(k) == 1, k
    s = s.replace(k, v)
open("index.html", "w").write(s)
print("index.html", round(len(s) / 1e3), "kB,", s.count('class="ph'), "bilder i galleriet")
