// RVZ-6: retro reysdagi tramvay. Suratlar: uz-electro.narod.ru, 2275 (qizil-sariq, muzey vagoni) va 2277 (ko'k-oq, 1998-yil)
import * as T from './vendor/three.module.min.js'
const HP = Math.PI / 2, ARAVA = 3.55 // aravacha markazi
const asos = { rvz: true, L: 14.6, W: 2.56, B: .42, F: .92, belt: 1.72, wt: 2.56, T: 2.86, H: 3.2, r: .62, bow: .36, doors: [-5.62, .1, 5.62], dw: 1.3, rail: true, arava: ARAVA, etak: .94 }
export const rvzCars = () => ({
  tram: { ...asos, lo: '#dc2a1c', hi: '#dfca55', roof: '#e0cd64', stripe: '#dfca55', rama: '#c4ae44', emb: true, yoz: 'РВЗ-6', raq: '8' },
  tramk: { ...asos, lo: '#3a86c6', hi: '#eceae2', roof: '#5b9bc9', stripe: '#eceae2', rama: '#d9d7cf', yoz: '2277', raq: '8' }
})
// Yon tomonning pastki qismi: rangli bel va aravacha ustida kesilgan etak
export function rvzYon(C, side, s, a, b) {
  const p = new T.Shape(); p.moveTo(a, C.etak); p.lineTo(b, C.etak); p.lineTo(b, C.belt); p.lineTo(a, C.belt); side(s, 0, C.lo, p)
  const y1 = C.etak, y0 = C.B, yk = .78, cut = z => { let y = y0; for (const c of [-ARAVA, ARAVA]) { const d = Math.abs(z - c); y = Math.max(y, y0 + (yk - y0) * Math.min(1, Math.max(0, (1.52 - d) / .2))) } return y }
  const zs = [a, b, ...[-ARAVA, ARAVA].flatMap(c => [c - 1.52, c - 1.32, c + 1.32, c + 1.52])].filter(z => z >= a && z <= b).sort((x, y) => x - y), e = new T.Shape(); e.moveTo(a, y1); for (const z of zs) e.lineTo(z, cut(z)); e.lineTo(b, y1); side(s, 0, C.hi, e)
}
const yuzlar = {}
const naqsh = (C, S, tex, patch) => yuzlar[C.lo] ||= (() => { // yuz naqshi: ko'ndalangiga yoy uzunligi, metrda; oynalar teshik
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), h = C.T - C.B; g.setTransform(512 / S, 0, 0, -1024 / h, 512, 1024 + C.B * 1024 / h)
  const box = (f, x0, y0, x1, y1) => { g.fillStyle = f; g.fillRect(x0, y0, x1 - x0, y1 - y0) }
  box(C.hi, -S, 0, S, 3); box(C.lo, -S, C.etak, S, C.belt - .02); box(C.lo, -1.16, .66, 1.16, C.etak + .01); box('#141414', -1.14, 0, 1.14, .68)
  const orta = (e, q) => { g.beginPath(); g.moveTo(e * (.035 - q), 1.8 - q); g.lineTo(e * (.66 + q), 1.8 - q); g.lineTo(e * (.66 + q), 2.5 + q); g.lineTo(e * (.2 - q), 2.5 + q); g.quadraticCurveTo(e * (.05 - q), 2.5 + q, e * (.035 - q), 2.4); g.closePath() }
  const burchak = (e, q) => { g.beginPath(); g.moveTo(e * (.75 - q), 1.8 - q); g.lineTo(e * (S - .13 + q), 1.8 - q); g.quadraticCurveTo(e * (S - .13 + q), 2.5 + q, e * (.98 + q), 2.5 + q); g.lineTo(e * (.75 - q), 2.5 + q); g.closePath() }
  for (const e of [-1, 1]) for (const f of [orta, burchak]) { g.fillStyle = C.rama; f(e, .045); g.fill(); g.fillStyle = '#1b1a18'; f(e, .016); g.fill(); g.globalCompositeOperation = 'destination-out'; f(e, 0); g.fill(); g.globalCompositeOperation = 'source-over' }
  return patch(new T.MeshPhysicalMaterial({ map: tex(c), alphaTest: .5, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, vertexColors: true }))
})()
export function rvzYuz(k, C, dir, title, at, { tex, patch, textMat, grid, flip, art, artgich, mid }) {
  const N = 60, P = [], w2 = C.W / 2, front = dir < 0; let S = 0
  for (let i = 0; i <= N; i++) { const x = Math.sin((i / N - .5) * Math.PI), [X, z] = at(x / 2 + .5); if (i) S += Math.hypot(X - P[i - 1][0], z - P[i - 1][1]); P.push([X, z, S]) }
  const H = S / 2, nuq = s => { s += H; let i = 1; while (i < N && P[i][2] < s) i++; const a = P[i - 1], b = P[i], t = (s - a[2]) / (b[2] - a[2] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
  const sirt = (s0, s1, y0, y1, off, nu = 40) => { const uv = [], g = grid(nu, 2, (a, b) => { const s = s0 + a * (s1 - s0), [X, z] = nuq(s); return [X * (1 + off * .3), y0 + b * (y1 - y0), z + dir * off] }); for (let i = 0; i <= nu; i++) for (let j = 0; j <= 2; j++) uv.push((s0 + i / nu * (s1 - s0)) / S + .5, (y0 + j / 2 * (y1 - y0) - C.B) / (C.T - C.B)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return front ? flip(g) : g }
  k.add(naqsh(C, H, tex, patch), sirt(-H, H, C.B, C.T + .01, 0, 56)); k.add('glass', sirt(-H + .1, H - .1, 1.78, 2.52, -.025), 0, 0, 0, '#8fa5a8')
  for (const y of [.74, .82, .9]) k.add('metal', sirt(-1.17, 1.17, y - .03, y + .03, .075, 30), 0, 0, 0, '#f1f2ef'); k.add('metal', sirt(-1.17, 1.17, .7, .93, .045, 30), 0, 0, 0, '#a9aba8')
  const put = (s, y, fn) => { const [X, z] = nuq(s); fn(X, y, z, Math.atan2(X, 3) * .5) }, dumaloq = (s, y, R, c, glow, hal = '#c9ccca') => put(s, y, (X, Y, z) => { k.cyl('metal', X, Y, z + dir * .02, R * 1.28, R * 1.28, .06, hal, { rx: HP, seg: 24 }); k.ball(glow ? 'lamp' : 'metal', X, Y, z + dir * .04, R, c, { s: [1, 1, .4], glow: glow || 1 }) })
  put(0, .56, (X, y, z) => { k.box('paint', 0, .84, z + dir * .1, .12, .3, .08, '#b01a16'); k.box('matte', 0, y - .1, z - dir * .1, .16, .12, .5, '#221f1e') })
  for (const e of [-1, 1]) dumaloq(e * .93, 1.06, .045, front ? '#e08a2a' : '#c4161c', front ? 0 : 1.2, '#8c2a22')
  if (front) {
    dumaloq(0, 1.1, .105, '#fff1d0', 1.5); if (C.emb) put(0, 1.44, (X, y, z) => { k.box('paint', 0, y, z - .005, .27, .27, .02, '#5d1512'); k.cyl('metal', 0, y, z - .025, .1, .1, .04, '#d5d7d6', { rx: HP, seg: 28 }); k.cyl('metal', 0, y, z - .045, .055, .055, .02, '#9fa3a4', { rx: HP, seg: 24 }) })
    else put(.52, 1.42, (X, y, z) => k.add(textMat(C.yoz, C.lo, '#f1f1ec', false, 256, 96), new T.PlaneGeometry(.42, .158), X, y, z - .03, '#fff', { ry: Math.PI - .22 }))
    put(0, 2.685, (X, y, z) => { k.box('metal', 0, y, z - .0, 1.3, .22, .1, '#8f918c'); k.add(textMat(title, '#f1efe4', '#17181a', false, 512, 72), new T.PlaneGeometry(1.24, .175), 0, y, z - .055, '#fff', { ry: Math.PI }) }); for (const e of [-1, 1]) dumaloq(e * .82, 2.685, .055, '#7fc9a0', .9, '#6d6f6c')
    const z = nuq(0)[1] + .22; k.box('paint', 0, C.T + .3, z - .04, .36, .34, .2, C.hi); k.ball('paint', 0, C.T + .17, z + .52, .3, C.emb ? C.roof : C.hi, { s: [.85, 1, 2] }); k.add('matte', flip(sirt(-1.35, 1.35, 2.52, 2.86, -.1)), 0, 0, 0, '#d9d2b4'); k.add(textMat(C.raq, '#f1efe4', '#a3231d', false, 128, 128), new T.PlaneGeometry(.3, .28), 0, C.T + .32, z - .155, '#fff', { ry: Math.PI })
    if (!mid) for (const s of [-.5, .5]) put(s, 1.8, (X, y, z) => art.push(artgich([X + .1, y + .02, z - .035], [X - .16, y + .5, z - .035])))
  } else put(0, 2.685, (X, y, z) => k.add(textMat(C.raq, '#f1efe4', '#a3231d', false, 128, 128), new T.PlaneGeometry(.2, .19), 0, y, z + .02))
}
// Yozuv, tom jihozi va qizil pantograf
export function rvzBezak(k, C, textMat) {
  const w2 = C.W / 2, H = C.H; for (const s of [-1, 1]) k.add(textMat(C.yoz, C.lo, '#f1f1ec', false, 256, 96), new T.PlaneGeometry(.8, .3), s * (w2 + .012), 1.36, s > 0 ? 1.7 : 1.4, '#fff', { ry: s * HP })
  for (const c of [-ARAVA, ARAVA]) for (const z of [-.95, .95]) for (const s of [-1, 1]) k.add('paint', new T.TorusGeometry(.35, .022, 6, 28), s * .81, .36, c + z, '#f1f0ea', { ry: HP })
  k.box('matte', 0, H + .05, 2.2, .9, .16, 1.7, '#6a2620'); k.box('matte', 0, H + .05, -.4 - 1.2, .5, .12, .8, '#6a2620'); for (const s of [-1, 1]) k.box('matte', s * .52, H + .06, .6, .06, .1, 1.7, '#8d231d')
  for (const s of [-1, 1]) for (const q of [-1, 1]) { k.tube('matte', [[s * .52, H + .08, .6 + q * .12], [s * .5, H + 1.15, .6 + q * .95]], .02, '#9c2620', { n: 2, seg: 6 }); k.tube('matte', [[s * .5, H + 1.15, .6 + q * .95], [s * .42, H + 2.18, .6 + q * .06]], .015, '#9c2620', { n: 2, seg: 6 }) }
  for (const q of [-1, 1]) k.cyl('matte', 0, H + 1.15, .6 + q * .95, .014, .014, 1.0, '#9c2620', { rz: HP, seg: 6 }); k.box('metal', 0, H + 2.22, .6, 1.4, .035, .06, '#777'); for (const s of [-1, 1]) k.box('metal', s * .78, H + 2.17, .6, .2, .03, .06, '#777', { rz: -s * .5 })
}
