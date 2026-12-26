// Chorsu bozori va Ko'kaldosh madrasasi. Shakl va ranglar gazeta.uz, sputniknews.uz va advantour.com suratlaridan.
// Koordinata: bekat o'rtasi 0, o'ng tomon +x, oldinga -z.
import * as T from './vendor/three.module.min.js'
import { Build, grid, canvas, tex, patch, textMat, rng } from './real.js'
const HP = Math.PI / 2, TAU = HP * 4, FER = '#5ab0a1', KOK = '#424da2', KREM = '#c9d6b4'
export const RASTA = [8.5, 12, 15.5, 19, 27, 30.5, 34, 37.5, 41, -63, -66.5, -70, -73.5].map(z => [17.4, z])
export const mat = (c, o = {}) => patch(new T.MeshStandardMaterial({ map: tex(c), roughness: .55, vertexColors: true, side: T.DoubleSide, ...o }))
// mayda koshin parchalari
export const parcha = (g, w, h, r, n = 5200) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? '#ffffff1c' : '#0b2a3a20'; g.fillRect(r() * w, r() * h, 3 + r() * 6, 2 + r() * 3) } }
export const quti = (g, f, P) => { g.fillStyle = f; g.beginPath(); P.forEach(p => p.length === 2 ? g.lineTo(...p) : p.length === 4 ? g.quadraticCurveTo(...p) : g.bezierCurveTo(...p)); g.closePath(); g.fill() }
const oyna2 = (g, fn) => { for (const s of [0, 1]) { g.save(); if (s) { g.translate(512, 0); g.scale(-1, 1) } fn(); g.restore() } }

const NS = 20, YP = 3.6, YT = 11, R1 = 31.5, R0 = 36.5, H = 7.7, hw = t => .43 * Math.max(0, 1 - t ** 2.4) ** .62
const PROF = [...Array.from({ length: 15 }, (_, i) => { const q = 4.6 + (R1 - 4.6) * i / 14; return [q, YT + 12 * (1 - (q / R1) ** 2.3)] }), ...Array.from({ length: 7 }, (_, i) => { const f = (i + 1) / 7; return [R1 + (R0 - R1) * f, YT - (YT - YP) * f] })]
let l = 0; const ARC = PROF.map((p, i) => l += i ? Math.hypot(p[0] - PROF[i - 1][0], p[1] - PROF[i - 1][1]) : 0), KIR = ARC[14] / l
function gumbazMat() { // bitta bo'lak: ko'k lenta, bodomcha, gajaklar; pastda ravoq o'rni kesilgan
  const [c, g] = canvas(512, 1024), r = rng(5), Y = y => y * KIR * 1024
  g.fillStyle = FER; g.fillRect(0, 0, 512, 1024)
  oyna2(g, () => { // krem gajak: chok bo'ylab tushib, ichkariga buraladi
    quti(g, KREM, [[34, 0], [84, 0], [70, Y(.62)], [62, Y(.74), 120, Y(.78)], [168, Y(.79), 172, Y(.73)], [236, Y(.75), 222, Y(.83)], [205, Y(.88), 150, Y(.89)], [96, Y(.92), 84, Y(.965)], [52, Y(1.0), 0, Y(1.03)], [0, Y(.985)], [44, Y(.955), 52, Y(.91)], [84, Y(.85), 78, Y(.83)], [10, Y(.78), 30, Y(.6)]])
    quti(g, KOK, [[0, Y(.87)], [30, Y(.915)], [0, Y(.95)]])
    quti(g, KOK, [[256, Y(.835)], [214, Y(.885), 150, Y(.905)], [110, Y(.93), 100, Y(.97)], [60, Y(1.02), 0, Y(1.05)], [0, 1024], [256, 1024]])
    g.strokeStyle = KREM; g.lineWidth = 9; g.beginPath(); g.moveTo(256, Y(.885)); g.quadraticCurveTo(200, Y(.94), 150, Y(.95)); g.quadraticCurveTo(110, Y(.99), 60, Y(1.04)); g.stroke()
  })
  quti(g, KREM, [[196, 0], [316, 0], [306, Y(.47)], [256, Y(.445)], [206, Y(.47)]]); quti(g, KOK, [[216, 0], [296, 0], [286, Y(.445)], [256, Y(.42)], [226, Y(.445)]])
  quti(g, KREM, [[256, Y(.535)], [322, Y(.565), 330, Y(.615)], [320, Y(.665), 256, Y(.675)], [192, Y(.665), 182, Y(.615)], [190, Y(.565), 256, Y(.535)]]); quti(g, KOK, [[256, Y(.565)], [296, Y(.59), 298, Y(.615)], [290, Y(.645), 256, Y(.648)], [222, Y(.645), 214, Y(.615)], [216, Y(.59), 256, Y(.565)]])
  parcha(g, 512, 1024, r); for (const x of [0, 506]) { g.fillStyle = '#6b6a58'; g.fillRect(x, 0, 6, Y(.88)) }
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (let i = 0; i <= 40; i++) { const f = i / 40 * Math.PI, t = Math.sin(f), y = YP + t * H, k = (YT - y) / (YT - YP), v = (ARC[14] + (l - ARC[14]) * k) / l; g.lineTo(256 - Math.sign(Math.cos(f)) * hw(t) * 512, v * 1024) } g.lineTo(256 + 230, 1030); g.lineTo(256 - 230, 1030); g.fill()
  return mat(c, { alphaTest: .5, roughness: .42 })
}
const oynaMat = () => { const [c, g] = canvas(512); g.fillStyle = '#1d2a33'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#5b7482'; for (let i = 0; i < 6; i++) g.fillRect(i * 85 + 8, 50, 60, 90); g.fillStyle = '#dcdad0'; g.fillRect(0, 330, 512, 182); g.fillStyle = '#e8e3d2'; g.fillRect(0, 300, 512, 34); for (let x = 0; x <= 512; x += 64) g.fillRect(x - 4, 0, 8, 330); for (const y of [90, 200]) g.fillRect(0, y, 512, 7); g.fillStyle = '#27323a'; for (let x = 12; x < 512; x += 64) g.fillRect(x, 420, 46, 70); return mat(c, { roughness: .3 }) }
const kichikMat = tur => { // kichik gumbazlar: barg yoki siniq chiziq
  const [c, g] = canvas(512, 512), r = rng(tur + 9); if (tur) {
    g.fillStyle = '#62b3a6'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#4b59b4'; g.fillRect(0, 170, 512, 230); for (const [f, w, d] of [['#d3cfa0', 46, 0], ['#2b2f63', 14, 0], ['#5fb7ac', 30, 46], ['#d3cfa0', 16, -52]]) { g.strokeStyle = f; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); for (let i = -1; i < 10; i++) g.lineTo(i * 64, (i % 2 ? 230 : 330) + d); g.stroke() } g.fillStyle = '#20264f'; for (const y of [150, 402, 478]) g.fillRect(0, y, 512, 14)
  } else { g.fillStyle = '#3d6f93'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#6fa9a6'; g.fillRect(0, 0, 512, 110); const barg = (x, y, w, h, f) => quti(g, f, [[x, y - h], [x + w * 1.1, y - h * .2, x + w * .7, y + h * .5], [x + w * .3, y + h * .95, x, y + h], [x - w * .3, y + h * .95, x - w * .7, y + h * .5], [x - w * 1.1, y - h * .2, x, y - h]]); for (const x of [0, 256, 512]) { barg(x, 250, 118, 165, '#b9cfae'); barg(x, 285, 58, 90, '#3f4f9c') } for (const x of [128, 384]) { barg(x, 385, 74, 95, '#d2cf9f'); barg(x, 400, 30, 48, '#5aa79c') } g.fillStyle = '#2f3a7d'; g.fillRect(0, 484, 512, 28) }
  parcha(g, 512, 512, r, 3000); return mat(c, { roughness: .4 }) }
export const koshinMat = () => { const [c, g] = canvas(256); g.fillStyle = '#4b97bd'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.save(); g.translate(x * 64 + 32, y * 64 + 32); g.fillStyle = '#e3ecec'; for (let i = 0; i < 2; i++) { g.rotate(Math.PI / 4); g.fillRect(-17, -17, 34, 34) } g.fillStyle = '#23508f'; g.fillRect(-10, -10, 20, 20); g.fillStyle = '#7fd0d0'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); g.restore() } return mat(c, { roughness: .35 }) }
const minoraMat = () => { const [c, g] = canvas(512, 1024), r = rng(3); g.fillStyle = '#d3b48a'; g.fillRect(0, 0, 512, 1024); for (let y = 0; y < 1024; y += 10) { g.fillStyle = r() < .5 ? '#b58f6330' : '#f3dfb830'; g.fillRect(0, y, 512, 5) } for (const [f, w] of [['#3f7f7c', 15], ['#8b3f35', 5]]) { g.strokeStyle = f; g.lineWidth = w; for (const x of [0, 128, 256, 384]) for (let y = 70; y < 900; y += 170) { g.beginPath(); g.moveTo(x + 64, y); g.lineTo(x + 122, y + 85); g.lineTo(x + 64, y + 170); g.lineTo(x + 6, y + 85); g.closePath(); g.stroke(); g.strokeRect(x + 48, y + 69, 32, 32) } } g.fillStyle = '#2f6f9a'; g.fillRect(0, 0, 512, 34); g.fillRect(0, 930, 512, 30); return mat(c, { roughness: .8 }) }
export const atlasMat = () => { const [c, g] = canvas(512, 256); g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, 512, 256); const q = ['#d3202c', '#e9b52c', '#12a184', '#f2f1ec', '#1f3f97']; for (let x = 0; x < 512; x += 8) { const s = Math.abs((x % 128) - 64) * .5 | 0; q.forEach((f, i) => { g.fillStyle = f; g.fillRect(x, 14 + i * 32 + s * (i % 2 ? .6 : 1), 8, 26) }) } g.fillStyle = '#eceae4'; g.fillRect(0, 186, 512, 70); g.strokeStyle = '#b5b3ad'; for (let x = 0; x < 512; x += 32) g.strokeRect(x, 186, 32, 35); return mat(c, { roughness: .4 }) }

export const aylana = (k, m, cx, cz, prof, rep, sh = 0, n = 96) => { let s = 0; const L = prof.map((p, i) => s += i ? Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0), g = grid(n, prof.length - 1, (u, t) => { const p = prof[Math.round(t * (prof.length - 1))], a = u * TAU; return [Math.cos(a) * p[0], p[1], Math.sin(a) * p[0]] }), U = []; for (let i = 0; i <= n; i++) for (const v of L) U.push(i / n * rep + sh, 1 - v / s); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); k.add(m, g, cx, 0, cz, '#c9cbc4') }
export const ravoq = (h, x, y, w, ys, yt) => { h.moveTo(x - w / 2, y); h.lineTo(x - w / 2, ys); h.quadraticCurveTo(x - w / 2, ys + (yt - ys) * .66, x, yt); h.quadraticCurveTo(x + w / 2, ys + (yt - ys) * .66, x + w / 2, ys); h.lineTo(x + w / 2, y); h.closePath(); return h }
export const devor = (w0, w1, y0, y1, R, d) => { const h = new T.Shape([[w0, y0], [w1, y0], [w1, y1], [w0, y1]].map(p => new T.Vector2(...p))); for (const q of R) h.holes.push(ravoq(new T.Path(), ...q)); return new T.ExtrudeGeometry(h, { depth: d, bevelEnabled: false, curveSegments: 8 }) }

// ravoq ustidagi koshin: pasti ochiq
export const qosh = (x, W, y0, y1, w, yt, d = .05) => { const h = new T.Shape(); h.moveTo(x - W, y0); h.lineTo(x - w / 2, y0); h.quadraticCurveTo(x - w / 2, y0 + (yt - y0) * .66, x, yt); h.quadraticCurveTo(x + w / 2, y0 + (yt - y0) * .66, x + w / 2, y0); h.lineTo(x + W, y0); h.lineTo(x + W, y1); h.lineTo(x - W, y1); h.closePath(); return uv(new T.ExtrudeGeometry(h, { depth: d, bevelEnabled: false, curveSegments: 8 }), .75) }

export function buildChorsu() {
  const k = new Build(), r = rng(41), GUM = gumbazMat(), OYN = oynaMat(), KIC = [kichikMat(0), kichikMat(1)], KSH = koshinMat(), ATL = atlasMat(), BET = patch(new T.MeshStandardMaterial({ color: '#ffffff', roughness: .85, vertexColors: true, side: T.DoubleSide }))
  // ------------------------------------------------ katta gumbaz
  const X = 64, Z = -38, pt = (a, q, y) => [Math.cos(a) * q, y, Math.sin(a) * q], qs = y => R1 + (R0 - R1) * (YT - y) / (YT - YP)
  k.cyl('paving', X, YP / 2, Z, 40, 40.4, YP, '#d8cfc0', { seg: 72 }); for (let i = 0; i < 12; i++) { const x0 = 18 + i * .55; k.box('plaster', (x0 + 28) / 2, .15 + i * .15 + .14, Z, 28 - x0, .3 + i * .3, 34 - i * .04, i % 2 ? '#c9bda8' : '#d3c7b2') }
  aylana(k, GUM, X, Z, PROF, NS, .5, NS * 8); aylana(k, OYN, X, Z, [[29.4, YT + .8], [33, YP]], NS * 2); k.cyl('plaster', X, YT + 12.1, Z, 6, 4.4, .8, '#e6ddc6', { seg: 12 }); k.cyl('plaster', X, YT + 12.8, Z, 5.4, 6, .5, '#f1ead8', { seg: 12 }); k.cyl('dark', X, YT + 11.6, Z, 4.3, 4.7, .8, '#2b3236', { seg: 24 })
  for (let i = 0; i < NS; i++) { const a0 = i / NS * TAU, W = TAU / NS, E = (f, o) => { const t = Math.sin(f), s = -Math.sign(Math.cos(f)) || 1; return [a0 + s * (hw(t) + o * .068 * (1 - t * .2)) * W, YP + t * H + o * t * .85] }, srt = (p, q) => k.add(BET, grid(26, 1, (u, v) => { const f = .0001 + u * (Math.PI - .0002), [o, d] = v ? q : p, [a, y] = E(f, o); return pt(a, qs(Math.min(y, YT + .8)) + d, y) }), X, 0, Z, '#ecd6a4'); srt([0, 1], [1, .8]); srt([0, -1.6], [0, 1]); srt([1, .8], [1, -.6])
    { const a = a0 + W / 2, p = []; for (let j = 0; j <= 12; j++) { const q = PROF[Math.round(j * 1.02)]; p.push([X + Math.cos(a) * (q[0] + .06), q[1] + .08, Z + Math.sin(a) * (q[0] + .06)]) } k.tube('matte', p, .1, '#8d8468', { n: 14, seg: 5 }) } }
  // kirish peshtoqi
  { const x = X - 37.4; k.add(KSH, uv(new T.ExtrudeGeometry(peshtoq(), { depth: 1.1, bevelEnabled: false }), .42), x, YP, Z, '#fff', { ry: -HP }); k.box('dark', x + .9, YP + 1.6, Z, .2, 3.2, 3.9, '#1a1f22'); k.add(textMat('CHORSU BOZORI', '#1f74b8', '#f4d35a', false, 512, 220), new T.PlaneGeometry(4, 1.75), x + .5, YP + 4.1, Z, '#fff', { ry: -HP }) }
  for (const z of [-9, 9]) for (const e of [-.5, .5]) k.tube('metal', [[18.4, 1.1, Z + z + e], [24.4, YP + 1, Z + z + e]], .04, '#a9b0b4', { n: 2, seg: 6 })
  // ravoqlar ostidagi do'konlar
  const RANG = ['#b8323a', '#e7e1d3', '#2f4f8f', '#3c8a5a', '#d98a2b', '#6b2f5d', '#1f2a3a', '#d7b9a0']
  for (const i of [7, 8, 9, 11, 12, 13]) { const a = i / NS * TAU, x = X + Math.cos(a) * 38.2, z = Z + Math.sin(a) * 38.2, o = { ry: -a }, L = (dx, dz) => [x + Math.cos(a) * dx - Math.sin(a) * dz, z + Math.sin(a) * dx + Math.cos(a) * dz], B = (m, dx, y, dz, w, h, d, c) => { const [px, pz] = L(dx, dz); k.box(m, px, y, pz, w, h, d, c, o) }
    k.add('cloth', new T.ConeGeometry(3.4, .9, 4).rotateY(Math.PI / 4).scale(.75, 1, 1.25), x, YP + 3.25, z, '#ded8ca', o); B(KSH, .1, YP + 2.65, 0, 3.7, .38, 6.1, '#fff'); for (const e of [-1, 1]) for (const q of [-1, 1]) B('metal', q * 1.7, YP + 1.3, e * 2.9, .06, 2.6, .06, '#9aa0a2'); for (let j = 0; j < 13; j++) B('cloth', 1.1 - (j % 2) * .5, YP + 1.65 + (j % 3) * .1, -2.6 + j * .43, .12, .95 + r() * .3, .4, RANG[(r() * 8) | 0]); B('bark', 1.5, YP + .45, 0, .8, .8, 4.8, '#8c5a34') }
  // ------------------------------------------------ kichik gumbazlar
  for (const [x, z, R, t] of [[31, 15.5, 8.5, 0], [33, 36.5, 9.6, 1], [54, 27, 11.5, 0], [56, 51, 8, 1], [32, -92, 9.5, 1], [54, -102, 11.5, 0], [78, -91, 8.5, 1]]) {
    const h = 4.3, q = R + 1.4; k.cyl('plaster', x, h / 2, z, q, q, h, '#ece4d2', { seg: 40 }); k.cyl('brick', x, .5, z, q + .06, q + .06, 1, '#b8743e', { seg: 40 }); k.cyl('plaster', x, h + .1, z, q + .5, q + .3, .5, '#f1eee4', { seg: 40 }); k.cyl('paint', x, h - .32, z, q + .1, q + .1, .34, '#2d55a5', { seg: 40 })
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; k.box(OYN, x + Math.cos(a) * q, 2.1, z + Math.sin(a) * q, .14, 2.3, 1.9, '#fff', { ry: -a }); k.box('plaster', x + Math.cos(a + .175) * q, 2.1, z + Math.sin(a + .175) * q, .3, 3.6, .26, '#f4f0e5', { ry: -a - .175 }) }
    aylana(k, KIC[t], x, z, Array.from({ length: 13 }, (_, i) => { const b = i / 12 * HP; return [Math.max(.02, Math.sin(b) * R), h + .35 + Math.cos(b) * R * .5] }), t ? 5 : 7, 0, 60); k.add('dark', new T.ConeGeometry(.9, .8, 8), x, h + .6 + R * .5, z, '#39454c') }
  // suv minorasi: oq, qirrali
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { k.cyl('plaster', 70 + a * 1.1, 9.5, 10 + b * 1.1, 1.15, 1.15, 19, '#e6edf0', { seg: 16 }); k.cyl('plaster', 70 + a * 1.25, 18, 10 + b * 1.25, 1.5, 1.2, 2.6, '#f4f7f7', { seg: 16 }) }
  // ------------------------------------------------ rastalar
  RASTA.forEach(([x, z], i) => rasta(k, r, ATL, x, z, i))
  // aravacha, gultuvak
  for (const [x, z] of [[16.2, -19], [16.4, -57]]) { k.box('metal', x, .75, z, .6, .5, .95, '#2f9a4a'); for (const e of [-.4, .4]) k.cyl('matte', x, .22, z + e, .1, .1, .05, '#222', { rz: HP }) }
  for (const z of [-20.3, -55.7]) { k.box('plaster', 17.4, .5, z, 1, .8, 1.6, '#e4dccb'); for (let j = 0; j < 22; j++) k.ball('cloth', 17.4 + (r() - .5) * .8, 1 + r() * .18, z + (r() - .5) * 1.4, .1, j % 3 ? '#b3202a' : '#3f7a35', { seg: 6 }) }
  madrasa(k, -31, -38, KSH, minoraMat())
  return k
}
export const uv = (g, s) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * s, u.getY(i) * s); return g }
const peshtoq = () => { const P = a => a.map(p => new T.Vector2(...p)), h = new T.Shape(P([[-3, 0], [3, 0], [3, 5.6], [1.9, 6.9], [-1.9, 6.9], [-3, 5.6]])); h.holes.push(new T.Path(P([[-2, 0], [2, 0], [2, 5], [1.3, 5.9], [-1.3, 5.9], [-2, 5]]))); return h }

// Ko'kaldosh madrasasi: baland peshtoq, ikki qavatli hujralar, burchak minoralari
function madrasa(k, x, z, KSH, MIN) {
  const G = '#fff4de', G2 = '#ecdcbc', y = 1.8, F = (m, g, dx, dy, dz, c) => k.add(m, g, x + dx, y + dy, z + dz, c, { ry: HP }) // shakl x o'qi -> -z, chuqurligi -> +x
  k.box('brick', x - 13, y / 2, z, 34, y, 46, '#d9cdb8'); for (let i = 0; i < 6; i++) k.box('plaster', x + 4 + (6 - i) * .25, .15 * (i + 1), z, (6 - i) * .5, .3 * (i + 1), 13, i % 2 ? '#bdb6a8' : '#c8c1b3')
  // peshtoq
  F('brick', devor(-7, 7, 0, 15, [[0, .03, 7.6, 6.2, 11]], 3.2), -.6, 0, 0, G); F(KSH, qosh(0, 4.3, 6.2, 13.2, 7.7, 11.1), 2.61, 0, 0, '#fff'); k.box('brick', x - 1.2, y + 6, z, .3, 12, 8, G2)
  F('brick', devor(-3.7, 3.7, 0, 4.9, [[0, .03, 2.6, 2.4, 3.9]], .3), -1, 0, 0, G); F(KSH, qosh(0, 1.75, 2.4, 4.5, 2.7, 4), -.68, 0, 0, '#fff'); k.box('bark', x - .9, y + 1.6, z, .12, 3.2, 2.6, '#6d3a20'); F('dark', devor(-.8, .8, 6.2, 8.8, [], .05), -1, 0, 0, '#3a3128')
  for (const e of [-1, 1]) { for (const [a, b] of [[4.35, .28], [6.85, .28]]) k.box(KSH, x + 2.62, y + 7.4, z + e * a, .06, 14.4, b, '#cfe3e6'); for (let i = 0; i < 4; i++) { F('brick', devor(-.75, .75, 0, 2.6, [[0, .2, 1, 1.4, 2.2]], .1), 2.6, .9 + i * 3.3, e * 5.6, G2); k.box(KSH, x + 2.63, y + 3.6 + i * 3.3 + .15, z + e * 5.6, .05, .5, 1, '#e8efee') } }
  k.box('brick', x + 1, y + 15.15, z, 3.5, .3, 14.3, G2)
  // hujralar
  for (const e of [-1, 1]) { const c = e * 12.6, R = []; for (const f of [0, 4.1]) for (let i = -1; i <= 1; i++) R.push([i * 3.6, f + .35, 2.7, f + 1.9, f + 3.3]); F('brick', devor(-5.6, 5.6, 0, 8.6, R, 1.5), -1.4, 0, c, G); k.box('brick', x - 1.6, y + 4.3, z + c, .3, 8.6, 11.2, G2); k.box('brick', x - .8, y + 4.2, z + c, 1.4, .25, 11.2, G)
    for (const [i, f] of [-1, 0, 1].flatMap(i => [[i, 0], [i, 4.1]])) { F(KSH, qosh(i * 3.6, 1.6, f + 1.9, f + 3.65, 2.76, f + 3.34), .11, 0, c, '#9fc3d6'); k.box('bark', x - 1.4, y + f + 1.35, z + c - i * 3.6, .1, 2, 1.1, '#7a4527'); if (f) k.box('bark', x - .1, y + f + .75, z + c - i * 3.6, .06, .8, 2.6, '#6d3a20') }
    // minora
    const mz = z + e * 20.2, mx = x - 1; k.cyl('brick', mx, y + .7, mz, 1.95, 2.2, 1.4, G, { seg: 8 }); { const g = new T.CylinderGeometry(1.45, 1.8, 9, 28, 1, true); k.add(MIN, uv(g, 1), mx, y + 5.9, mz, '#fff') } k.cyl(KSH, mx, y + 10.5, mz, 1.65, 1.5, .3, '#cfe3e6', { seg: 28 }); k.cyl('dark', mx, y + 11.6, mz, 1.05, 1.05, 2, '#4a4238', { seg: 20 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box('brick', mx + Math.cos(a) * 1.3, y + 11.6, mz + Math.sin(a) * 1.3, .38, 2, .42, G, { ry: -a }) } k.cyl(KSH, mx, y + 12.8, mz, 1.6, 1.5, .5, '#cfe3e6', { seg: 28 }); k.add('plaster', new T.SphereGeometry(1.5, 16, 8, 0, TAU, 0, HP), mx, y + 13, mz, '#eef2f3', { s: [1, .8, 1] }); k.cyl('metal', mx, y + 14.8, mz, .03, .05, 1.4, '#c9cdd0', { seg: 6 }) }
  for (const e of [-1, 1]) { k.box('brick', x - 15, y + 4.3, z + e * 19, 27, 8.6, 1.2, G2); for (let i = 0; i < 5; i++) k.box('dark', x - 6 - i * 4.6, y + 5.6, z + e * 19.65, 1, 1.9, .06, '#54463a') } k.box('brick', x - 29, y + 4.3, z, 1.2, 8.6, 38, G2)
  k.add(KSH, new T.SphereGeometry(4.2, 28, 12, 0, TAU, 0, HP), x - 24, y + 9.4, z + 8, '#7fc4be'); k.cyl('brick', x - 24, y + 8.8, z + 8, 4.2, 4.2, 1.6, G, { seg: 28 })
}
// bitta rasta: meva, ziravor, non yoki ko'kat
export function rasta(k, r, ATL, x, z, i) {
  const MEVA = ['#c8242c', '#e98a1c', '#e8c22e', '#6f9a2c', '#7a2340', '#d8552a'], ZIR = ['#c9471d', '#d9a21f', '#8a5a2c', '#a82a1c', '#7b7a35', '#e0c48a']
    k.box(ATL, x - .75, .62, z, .06, .95, 3.1, '#fff'); k.box('bark', x, 1.0, z, 1.55, .07, 3.15, '#a9825a'); for (const e of [-1.5, 1.5]) { k.cyl('metal', x - .85, 1.5, z + e, .035, .035, 2.8, '#2f9fd0'); k.cyl('metal', x + 1.5, 1.6, z + e, .035, .035, 3, '#2f9fd0') }
    const c = ['#2456a8', '#c23a2e', '#e9e4d6', '#2f8a63'][i % 4]; for (let j = 0; j < 6; j++) k.box('cloth', x + .3, 2.98, z - 1.4 + j * .56, 2.8, .04, .56, j % 2 ? c : '#f2efe6', { rz: .09 }); for (let j = 0; j < 6; j++) k.box('cloth', x - 1.1, 2.72, z - 1.4 + j * .56, .04, .3, .56, j % 2 ? c : '#f2efe6')
    const tur = i % 4; if (tur === 2) for (let j = 0; j < 14; j++) { const px = x - .45 + (j % 2) * .5, pz = z - 1.25 + (j >> 1) * .41; for (let q = 0; q < 3; q++) { k.cyl('matte', px, 1.07 + q * .07, pz, .17, .18, .06, '#c98a42', { seg: 14 }); } k.cyl('matte', px, 1.245, pz, .1, .1, .02, '#e6bf7c', { seg: 12 }) }
    else for (let j = 0; j < 6; j++) { const px = x - .4 + (j % 2) * .65, pz = z - 1.05 + (j >> 1) * 1.05, f = tur === 1 ? ZIR[(j + i) % 6] : MEVA[(j * 2 + i) % 6]; if (tur === 1) { k.cyl('cloth', px, 1.12, pz, .28, .24, .18, '#e8e0cc', { seg: 14 }); k.add('cloth', new T.ConeGeometry(.27, .32, 16), px, 1.36, pz, f) } else if (tur === 3) for (let q = 0; q < 9; q++) k.add('blade', new T.PlaneGeometry(.5, .42), px + (r() - .5) * .35, 1.24, pz + (r() - .5) * .5, '#ffffff', { ry: r() * 6, rx: (r() - .5) * .7 }); else { for (let q = 0; q < 14; q++) { const s = q < 9 ? 0 : q < 13 ? 1 : 2, a = q * 2.4, d = [.27, .13, 0][s]; k.ball('paint', px + Math.cos(a) * d * (q % 3 ? 1 : .4), 1.1 + s * .11, pz + Math.sin(a) * d * (q % 3 ? 1.2 : .4), .07, f, { seg: 8 }) } } }
    if (i % 3 === 0) { k.add(textMat(['MEVA', 'NON', 'ZIRAVOR', 'KO‘KAT'][[0, 2, 1, 3][tur]], '#f3d24a', '#8c1d1d', false, 256, 72), new T.PlaneGeometry(1.3, .36), x - 1.13, 2.42, z, '#fff', { ry: -HP }) }
}
