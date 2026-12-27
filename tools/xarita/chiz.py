"""Xarita fonini OpenStreetMap ma'lumotidan chizadi (ODbL, © OpenStreetMap contributors).
python3 -I chiz.py tarmoq.json osm_papka chiqish.webp
osm_papka: yol*.json (asosiy yo'llar), ks*.json (mayda ko'chalar), uy*.json (binolar), bog*.json (parklar), suv2.json, suv3.json (hovuz, ko'llar)
Koordinata: 1 piksel = 1 o'yin metri, chap yuqori burchak (X0, Z0). Asosiy ko'chalar va Anhor o'yinda chiziladi."""
import sys, json, math, glob
from PIL import Image, ImageDraw
T, D, OUT = sys.argv[1:4]
LA, LO, K = 41.286, 69.228, 111320
KX = K * math.cos(math.radians(41.318)); H0 = (41.350 - LA) * K * .3; M = 4 / 3
X0, Z0, W, H = -1729, -1720, 2207, 2849; Q = 3
def g(la, lo): return ((lo - LO) * KX * .3 - 1297) * M, (H0 - (la - LA) * K * .3 - 1290) * M
def px(p): return (p[0] - X0) * Q, (p[1] - Z0) * Q
def ol(n):
    for f in sorted(glob.glob(f'{D}/{n}*.json')):
        try: yield from json.load(open(f))['elements']
        except Exception as e: print('otkazildi', f, e)
def geo(e): return [g(q['lat'], q['lon']) for q in e.get('geometry') or [] if q]
N = json.load(open(T))
def yaqin(x, z):
    b = 1e9
    for ax, az, bx, bz, c in N['K']:
        dx, dz = bx - ax, bz - az; t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
        b = min(b, math.hypot(x - ax - dx * t, z - az - dz * t) - c)
    return b
def ichida(P, x, z):
    r = False
    for i in range(len(P)):
        (a, b), (c, d) = P[i - 1], P[i]
        if (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a: r = not r
    return r
im = Image.new('RGB', (W * Q, H * Q), '#f1eee6'); d = ImageDraw.Draw(im)
def pol(P, c, o=None):
    if len(P) > 2: d.polygon([px(p) for p in P], fill=c, outline=o)
for e in ol('bog'):
    if e.get('tags', {}).get('leisure') in ('park', 'garden', 'stadium', 'pitch') and len(geo(e)) > 2: pol(geo(e), '#cbe6b4')
for n in ('suv2', 'suv3'):
    for e in ol(n):
        for P in [geo(e)] + [geo(m) for m in e.get('members', []) if m.get('role') == 'outer']: pol(P, '#a9d3e4')
def yol(P, w, c):
    A = []
    def chiq():
        if len(A) > 1:
            d.line([px(p) for p in A], fill=c, width=round(w * Q), joint='curve')
            for p in (A[0], A[-1]): x, y = px(p); r = w * Q / 2; d.ellipse((x - r, y - r, x + r, y + r), fill=c)
        A.clear()
    for i, p in enumerate(P):
        if i:
            a = P[i - 1]; l = math.dist(a, p); n = max(1, int(l / 8))
            for k in range(1, n + 1):
                q = (a[0] + (p[0] - a[0]) * k / n, a[1] + (p[1] - a[1]) * k / n)
                if yaqin(*q) < (-2 if w < 6 else 26): chiq()
                else: A.append(q)
        elif yaqin(*p) >= (-2 if w < 6 else 26): A.append(p)
    chiq()
kk = [geo(e) for e in ol('ks')]; kt = [(geo(e), 9 if e['tags']['highway'] in ('trunk', 'primary') else 7) for e in ol('yol1') if 'geometry' in e]
for w, c in ((1.2, '#d9d4c8'), (0, '#ffffff')):
    for P in kk: yol(P, 3.4 + w, c)
    for P, k in kt: yol(P, k + w, c)
zona = [j['q'] for j in N['J']]; n = 0
for e in ol('uy'):
    P = geo(e)
    if len(P) < 4: continue
    x = sum(p[0] for p in P) / len(P); z = sum(p[1] for p in P) / len(P)
    if yaqin(x, z) < 5 or any(ichida(q, x, z) for q in zona): continue
    pol(P, '#ddd5c9', '#c9bfb0'); n += 1
RZ = {'xiyobon': '#c2e2a6', 'sayil': '#e9e1cf', 'anhor': '#c2e2a6', 'qodiriy': '#c2e2a6', 'imom': '#d5e8bf', 'minor': '#d5e8bf', 'tashmi': '#f6dcd8'}
for j in N['J']: pol(j['q'], RZ.get(j['id'], '#e9e1cf'))
im = im.resize((W, H), Image.LANCZOS); im.save(OUT, quality=82, method=6); print(W, H, 'bino', n, "ko'cha", len(kk))
