// Yo'lka hayoti: ariq, so'ri, skameyka, tarvuz uyumi, kvas bochkasi, gazeta do'koni
import * as T from './vendor/three.module.min.js'
import { textMat, LEN } from './real.js'
const HP = Math.PI / 2, mats = {}, yozuv = (t, a, b) => mats[t] ||= textMat(t, a, b, false, 512, 128)
const YOG = '#8a5a34', KOK = '#2f7fa8'
// beton ariq: o'tloq bilan yo'lka orasida, ko'prikchalari bilan. bol: [z0, z1] bo'laklar
export function ariq(k, s, x, bol) {
  for (const [a, b] of bol) { const L = b - a, z = -(a + b) / 2; k.plane('granite', s * x, .158, z, .44, L, '#33443f', { rx: -HP }); k.plane('granite', s * (x + .05), .164, z, .2, L, '#6f8f90', { rx: -HP }); for (const d of [-.27, .27]) k.box('plaster', s * x + d, .17, z, .11, .15, L, '#b8b4aa'); for (let q = a + 5; q < b - 1; q += 11) { k.box('plaster', s * x, .24, -q, .78, .06, 1.5, '#cbc6ba') } }
}
export function skameyka(k, s, x, z) { // orqasi uylar tomonda
  for (let j = 0; j < 3; j++) k.box('bark', x + s * (j - 1) * .15, .58, z, .125, .04, 1.8, '#b98452'); for (let j = 0; j < 2; j++) k.box('bark', x + s * .27, .78 + j * .16, z, .035, .11, 1.8, '#b98452', { rz: -s * .12 })
  for (const d of [-.72, .72]) { k.box('matte', x, .35, z + d, .46, .42, .05, '#2c3236'); k.box('matte', x + s * .26, .75, z + d, .04, .5, .05, '#2c3236', { rz: -s * .12 }) } k.cyl('matte', x, .42, z + 1.35, .17, .14, .55, '#4c6a58', { seg: 12 })
}
export function sori(k, s, x, z, r) { // so'ri: panjarali taxt, ko'rpachalar, xontaxta, choynak
  const W = 1.8, D = 2.3; k.box('bark', x, .56, z, W, .08, D, YOG); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box('bark', x + a * (W / 2 - .05), .5, z + b * (D / 2 - .05), .09, .75, .09, '#6f4526'); k.ball('bark', x + a * (W / 2 - .05), .92, z + b * (D / 2 - .05), .065, '#6f4526', { seg: 8 }) }
  const pan = (px, pz, w, d) => { k.box('bark', px, .86, pz, w, .05, d, YOG); const n = 9; for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; k.cyl('bark', px + (w > d ? t * w : 0), .72, pz + (d > w ? t * d : 0), .017, .017, .26, '#a06c40', { seg: 5 }) } }; pan(x + s * (W / 2 - .05), z, .05, D - .15); for (const b of [-1, 1]) pan(x, z + b * (D / 2 - .05), W - .15, .05)
  const RG = [['#a3232f', '#d9a02c'], ['#1f6b5c', '#e2c25a'], ['#5a2a6e', '#d46a86']][r() * 3 | 0]; for (const b of [-1, 1]) { k.box('cloth', x, .64, z + b * .82, W - .2, .09, .52, RG[0]); for (let i = 0; i < 5; i++) k.box('cloth', x - .62 + i * .31, .689, z + b * .82, .07, .006, .5, RG[1]) } k.box('cloth', x + s * .62, .64, z, .42, .09, 1.1, RG[0])
  k.box('bark', x - s * .1, .8, z, .72, .05, .86, '#9c6236'); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box('bark', x - s * .1 + a * .3, .69, z + b * .36, .05, .18, .05, '#6f4526')
  k.ball('white', x - s * .1, .9, z, .085, KOK, { seg: 12 }); k.cyl('white', x - s * .1, .985, z, .03, .045, .03, '#f1efe8', { seg: 10 }); k.tube('white', [[x - s * .1, .89, z + .07], [x - s * .1, .91, z + .14], [x - s * .1, .97, z + .17]], .014, KOK, { n: 4, seg: 5 }); for (const [a, b] of [[.2, .22], [-.2, -.24], [.18, -.22]]) k.cyl('white', x - s * .1 + a, .85, z + b, .045, .028, .045, '#e9eef0', { seg: 10 }); for (let i = 0; i < 2; i++) k.cyl('plaster', x - s * .1 - .19, .84 + i * .03, z + .2, .12, .12, .03, '#d39a4c', { seg: 14 })
}
export function poliz(k, s, x, z, r, kuz) { // tarvuz (yozda) yoki qovun va qovoq (kuzda)
  const P = [[-1.15, 0], [1.15, 0]]; k.box('bark', x, .22, z, 1.5, .1, 2.5, '#a88759'); for (const [d] of P) k.box('bark', x, .4, z + d + Math.sign(d) * .07, 1.5, .32, .04, '#b8935f'); k.box('bark', x + s * .74, .4, z, .04, .32, 2.4, '#b8935f')
  for (let q = 0; q < 4; q++) { const nx = 4 - q, nz = 7 - q; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const X = x + (i - (nx - 1) / 2) * .34 + (r() - .5) * .03, Z = z + (j - (nz - 1) / 2) * .335 + (r() - .5) * .03, R = .15 + r() * .025, y = .42 + q * .235; if (!kuz) { k.ball('paint', X, y, Z, R, ['#24502a', '#2f6331', '#1d4424', '#5f8a45'][r() * 4 | 0], { seg: 9, rx: r() * 3 }) } else k.ball('matte', X, y, Z, R, ['#d9b23c', '#e0c25c', '#cf7a26', '#c9a02e'][r() * 4 | 0], { seg: 9, s: r() > .4 ? [1, .92, 1.25] : [1.12, .78, 1.12] }) } }
  // soyabon
  k.cyl('metal', x + s * .95, 1.35, z, .025, .025, 2.4, '#9aa0a3', { seg: 8 }); for (let i = 0; i < 8; i++) k.add('cloth', new T.ConeGeometry(1.5, .5, 1, 1, true, i * Math.PI / 4, Math.PI / 4), x + s * .55, 2.62, z, i % 2 ? '#f0ebdf' : '#c4352f'); k.box('matte', x - s * .95, .5, z + .7, .4, .62, .4, '#5b6d78'); k.box('metal', x - s * .95, .84, z + .7, .46, .05, .46, '#c5cacc')
}
export function kvas(k, s, x, z) { // sariq kvas bochkasi (g'ildirakli)
  k.cyl('paint', x, 1.25, z, .62, .62, 2.1, '#e3a51d', { rx: HP, seg: 24 }); for (const d of [-1, 1]) { k.ball('paint', x, 1.25, z + d * 1.05, .62, '#e3a51d', { s: [1, 1, .3], seg: 20 }); k.cyl('paint', x, 1.25, z + d * .7, .632, .632, .05, '#a86f12', { rx: HP, seg: 24 }) } k.cyl('metal', x, 1.92, z, .2, .2, .12, '#b9bdbf', { seg: 14 })
  for (const d of [-1, 1]) { k.cyl('matte', x + d * .62, .47, z + .1, .32, .32, .16, '#19191a', { rz: HP, seg: 18 }); k.cyl('metal', x + d * .71, .47, z + .1, .17, .17, .02, '#c9b26a', { rz: HP, seg: 14 }) } k.box('matte', x, .56, z, .9, .08, 2.3, '#3a3d40'); k.tube('matte', [[x, .56, z - 1.1], [x, .5, z - 1.9]], .04, '#3a3d40', { n: 2, seg: 6 }); k.box('matte', x, .33, z - 1.85, .06, .34, .06, '#3a3d40')
  for (const d of [-1, 1]) k.add(yozuv('KVAS', '#e3a51d', '#8c1f1a'), new T.PlaneGeometry(1.2, .3), x + d * .64, 1.25, z, '#fff', { ry: d * HP }); k.box('metal', x - s * .62, .82, z + .85, .3, .04, .5, '#c5cacc'); for (let i = 0; i < 3; i++) k.cyl('glass', x - s * .62, .9, z + .7 + i * .14, .035, .028, .12, '#d8c9a4', { seg: 8 })
}
export function gazeta(k, s, x, z) { // gazeta do'koni
  k.box('paint', x, .65, z, 1.7, 1, 2.3, '#2f6f9f'); k.box('paint', x, 2.42, z, 1.8, .34, 2.4, '#2f6f9f'); k.box('dark', x + s * .1, 1.7, z, 1.45, 1.12, 2.1, '#27343b'); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box('paint', x + a * .82, 1.7, z + b * 1.12, .07, 1.15, .07, '#e6e8e6'); k.box('matte', x, 2.64, z, 2.1, .08, 2.7, '#d8d5cc')
  const Q = ['#e8e4d8', '#d9c9a8', '#c94f45', '#4f86b8', '#e3c04e', '#dfe3e4', '#6aa06c']; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) k.box('matte', x - s * .66, 1.32 + j * .36, z - .9 + i * .3, .015, .3, .24, Q[(i * 3 + j * 5) % 7]); k.box('bark', x - s * 1.02, 1.1, z, .4, .05, 1.9, '#b58a5a'); for (let i = 0; i < 5; i++) k.box('matte', x - s * 1.02, 1.15, z - .72 + i * .36, .28, .05, .24, Q[(i * 2) % 7])
  k.add(yozuv('GAZETA', '#2f6f9f', '#ffffff'), new T.PlaneGeometry(1.7, .3), x - s * .91, 2.42, z, '#fff', { ry: -s * HP })
}
// kolyaskada issiq non: bolalar aravachasi, oq choyshab, taxlangan patir va obi nonlar
export function non(k, s, x, z, r) {
  const TT = ['#2d4f7c', '#7a2f3c', '#2f6a5a'][r() * 3 | 0]; k.box('cloth', x, .72, z, .5, .3, .86, TT); k.box('cloth', x, .56, z, .4, .06, .7, '#22262b'); k.box('cloth', x, .885, z, .56, .04, .92, '#f4f1e9'); for (const a of [-1, 1]) k.box('cloth', x + a * .275, .78, z, .015, .22, .9, '#f4f1e9')
  for (const a of [-1, 1]) { for (const b of [-1, 1]) { k.tube('metal', [[x + a * .22, .56, z + b * .3], [x + a * .24, .16, z - b * .34]], .012, '#b9bec1', { n: 2, seg: 5 }); k.cyl('matte', x + a * .27, .13, z + b * .36, .12, .12, .04, '#1c1c1e', { rz: HP, seg: 14 }); k.cyl('metal', x + a * .295, .13, z + b * .36, .06, .06, .01, '#c4c8ca', { rz: HP, seg: 10 }) } k.tube('metal', [[x + a * .22, .7, z + .42], [x + a * .22, 1.04, z + .72]], .012, '#b9bec1', { n: 2, seg: 5 }) } k.cyl('matte', x, 1.04, z + .72, .016, .016, .46, '#26282a', { rz: HP, seg: 6 })
  for (let i = 0; i < 6; i++) for (let j = 0; j < (i < 4 ? 4 : 2); j++) { const X = x + (i % 2 ? .125 : -.125) + (r() - .5) * .02, Z = z + ((i >> 1) - 1) * .27 + (r() - .5) * .02, y = .925 + j * .042; k.cyl('plaster', X, y, Z, .118, .124, .036, ['#cf8f42', '#d9a055', '#c07f36'][r() * 3 | 0], { seg: 14 }); k.cyl('plaster', X, y + .019, Z, .06, .07, .004, '#e8c283', { seg: 10 }) }
}
// 90-yillar taksofoni: ikki budka yonma-yon
export function taksofon(k, s, x, z) {
  for (const d of [-.5, .5]) { k.box('matte', x + s * .42, 1.2, z + d, .05, 2.1, .84, '#d9dcd9'); for (const e of [-.42, .42]) { k.box('glass', x + s * .12, 1.35, z + d + e, .6, 1.1, .02, '#bcd3d6'); k.box('metal', x - s * .18, 1.15, z + d + e, .035, 2.05, .035, '#a7adaf') } k.box('paint', x + s * .1, 2.28, z + d, .74, .16, .92, '#1f5fa3'); k.box('matte', x + s * .33, 1.42, z + d, .13, .42, .28, '#8c2f28'); k.box('metal', x + s * .26, 1.47, z + d + .04, .015, .16, .12, '#c8ccce'); k.tube('matte', [[x + s * .25, 1.54, z + d - .1], [x + s * .2, 1.44, z + d - .11], [x + s * .25, 1.34, z + d - .1]], .022, '#17181a', { n: 5, seg: 6 }); k.tube('metal', [[x + s * .25, 1.33, z + d - .1], [x + s * .18, 1.05, z + d - .02], [x + s * .3, 1.22, z + d + .08]], .007, '#a9aeb0', { n: 6, seg: 4 }); k.add(yozuv('TAKSOFON', '#1f5fa3', '#ffffff'), new T.PlaneGeometry(.8, .13), x - s * .275, 2.28, z + d, '#fff', { ry: -s * HP }) }
}
// uylar oldidagi dorda kir: ko'ylak, atlas, choyshab, bolalar kiyimi
export function dor(k, s, x, z, r) {
  const L = 4.6, Y = 2.15; for (const d of [-1, 1]) { k.cyl('metal', x, 1.15, z + d * L / 2, .03, .03, 2.1, '#7d8a86', { seg: 7 }); k.box('metal', x, Y, z + d * L / 2, .7, .04, .04, '#7d8a86') } for (const a of [-.28, .28]) k.tube('matte', [[x + a, Y + .02, z - L / 2], [x + a, Y - .07, z], [x + a, Y + .02, z + L / 2]], .006, '#d8d8d4', { n: 6, seg: 4 })
  const C = ['#eef0ee', '#7fa3c4', '#c65b57', '#e8d9a8', '#5f8f7b', '#d79bb0', '#39506e', '#f3f1ea', '#e2a23c']; for (const a of [-.28, .28]) for (let q = -L / 2 + .3; q < L / 2 - .5;) { const w = .38 + r() * .62, h = .5 + (w > .8 ? .6 : r() * .45), c = C[r() * C.length | 0], g = new T.PlaneGeometry(w, h, 5, 4), p = g.attributes.position, f = r() * 6; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i) / h; p.setZ(i, Math.sin(p.getX(i) * 11 + f) * .035 * t + Math.sin(f) * .1 * t * t) } g.computeVertexNormals(); k.add('sath', g, x + a, Y - .05 - h / 2, z + q + w / 2, c, { ry: HP }); if (r() > .6) k.add('sath', new T.PlaneGeometry(w * .98, .06), x + a - s * .02, Y - .05 - h * .82, z + q + w / 2, C[r() * C.length | 0], { ry: HP }); q += w + .07 }
}
// k.jon: shu bo'lakda jonlanadigan joylar [tur, tomon, x, z] - odamlarni jon.js qo'yadi
export function yolka(k, r, s, curb, kind, i, { yo, kuz }) {
  const X = curb + 7.2, ox = yo ? 22 : 35, mah = kind === 'mahalla', n = (i * 2 + (s > 0 ? 1 : 0) + kind.length) % 5; ariq(k, s, curb + 5.55, yo ? [[0, 27], [39.4, LEN]] : [[0, LEN]])
  const z = 11 + r() * 3, J = (t, x, z) => (k.jon ||= []).push([t, s, s * x, z]), qur = { sori, poliz, gazeta, kvas, skameyka }, tur = mah ? n % 2 ? 'sori' : n === 2 ? 'poliz' : 'skameyka' : ['poliz', 'gazeta', 'sori', 'kvas', 'skameyka'][n], x = mah && tur === 'skameyka' ? X + .3 : X
  qur[tur](k, s, s * x, -z, r, kuz); J(tur, x, -z)
  const q = (i + (s > 0 ? 2 : 0) + (mah ? 1 : 0)) % 4; if (q === 0) { non(k, s, s * (X - .75), -(z + 5.5), r); J('non', X - .75, -(z + 5.5)) } if (q === 1 && !mah) { taksofon(k, s, s * (X + .3), -(z + 7.5)); J('taksofon', X + .3, -(z + 7.5)) } if (q === 2 || q === 1 && mah) dor(k, s, s * (curb + (mah ? 3.9 : 11)), -(z + 8.4), r)
  if (q === 3 && !yo) J('koptok', X - .15, -24.5); else if (q === 2) J('supur', X - .2, -22)
  if (ox > 26 || z < 13) { const b = -(yo ? 24.6 : 30 + r() * 4); skameyka(k, s, s * (X - .7), b); if ((i + s) % 3) J('skameyka', X - .7, b) }
}
