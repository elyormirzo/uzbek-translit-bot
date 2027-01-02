"""Xarita fonini o'yin rejasidan chizadi: uylar, ko'chalar, bog'lar o'yindagining o'zi (binolar.mjs, OpenStreetMap, ODbL).
node tarmoq.mjs > osm/tarmoq.json; node binolar.mjs osm; python3 -I chiz.py osm/reja.json ../../game/xarita.webp
osm papkasi: yol1.json, ks*.json (ko'chalar), uy*.json (binolar), bog*.json (parklar), suv2.json, suv3.json (hovuzlar), Overpass'dan "out geom tags"
Koordinata: 1 piksel = 1 o'yin metri, chap yuqori burchak (X0, Z0). Asosiy ko'chalar va Anhor o'yinda chiziladi."""
import sys, json
from PIL import Image, ImageDraw
T, OUT = sys.argv[1:3]
X0, Z0, W, H = -1770, -1750, 2315, 2990; Q = 3
def px(p): return (p[0] - X0) * Q, (p[1] - Z0) * Q
N = json.load(open(T))
im = Image.new('RGB', (W * Q, H * Q), '#f1eee6'); d = ImageDraw.Draw(im)
def pol(P, c, o=None):
    if len(P) > 2: d.polygon([px(p) for p in P], fill=c, outline=o)
def yol(P, w, c):
    d.line([px(p) for p in P], fill=c, width=round(w * Q), joint='curve')
    for p in (P[0], P[-1]): x, y = px(p); r = w * Q / 2; d.ellipse((x - r, y - r, x + r, y + r), fill=c)
for P in N['B']: pol(P, '#cbe6b4')
for P in N['H']: pol(P, '#a9d3e4')
for w, c in ((1.4, '#d2ccbe'), (0, '#ffffff')):
    for k, P in N['Y']: yol(P, k + w, c)
for P in N['X'] + N['Q']: pol(P, '#d3c8b8', '#b9ad99')
for P, n in N['U']: pol(P, '#ddd5c9' if n < 3 else '#cfc3b2', '#bfb4a2')
for x, z in N['D']: a, b = px((x, z)); r = 2.2 * Q; d.ellipse((a - r, b - r, a + r, b + r), fill='#a9d08a')
RZ = {'xiyobon': '#c2e2a6', 'sayil': '#e9e1cf', 'anhor': '#c2e2a6', 'qodiriy': '#c2e2a6', 'imom': '#d5e8bf', 'minor': '#d5e8bf', 'tashmi': '#f6dcd8', 'jasorat': '#c2e2a6', 'shayx': '#d5e8bf', 'siti': '#c2e2a6'}
for j in N['J']: pol(j['q'], RZ.get(j['id'], '#e9e1cf'))
im = im.resize((W, H), Image.LANCZOS); im.save(OUT, quality=82, method=6); print(W, H, 'uy', len(N['U']), 'qator', len(N['Q']))
