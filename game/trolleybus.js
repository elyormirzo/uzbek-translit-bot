// Toshkent trolleybuslari (1947-yildan 2010-yil 30-aprelgacha, gazeta.uz): Skoda 14Tr (3054) va ZiU-9 (3234, 3200). Kuzovni real.js dagi buildCar chizadi, bu yerda bezak, shtanga va kontakt simlar
import * as T from './vendor/three.module.min.js'
import { ROADX } from './real.js'
const HP = Math.PI / 2
export const SIM = 5.72 // kontakt sim balandligi
export const trolCars = bus => { const O = {
  trol: { ...bus, L: 11.34, T: 2.76, H: 3.0, r: .2, bow: .08, lo: '#e2e4e1', hi: '#e2e4e1', roof: '#8b8f90', stripe: '#d3d6d3', seat: '#5d4a3c', band: '#4aa62a', num: ['3054', '#e2e4e1', '#1b1c1e'], fara: [.93], kub: 1, trol: 1 },
  ziu: { ...bus, L: 11.8, T: 2.76, H: 3.12, r: .42, bow: .3, lo: '#12703f', hi: '#e3e6de', roof: '#d9ddd6', stripe: '#e3e6de', door: '#e3e6de', num: ['3234', '#12703f', '#e9e4cf'], fara: [.72], trol: 1 },
}; O.ziuk = { ...O.ziu, lo: '#1f6fa8', num: ['3200', '#1f6fa8', '#15324a'], old: '#e3e6de' }
  O.trolm = { ...O.trol, band: 0, lo: '#2fa583', hi: '#e2e1d4', stripe: '#2fa583', num: ['2541', '#2fa583', '#17352c'] } // moviy-yashil 14Tr, 2541
  return O }
// Kuzov ustidagi yashil qiyshiq yo'llar (14Tr), raqam va tomdagi qurilma
export function trolBezak(k, C) {
  const { L, W, H, B, belt } = C, w2 = W / 2
  if (C.band) for (const s of [-1, 1]) for (const [t0, t1, b0, b1, q] of [[-2.35, -.32, -3.76, -1.55, -2.75], [2.0, 3.66, 1.02, 3.5, 2.75]]) {
    const h = new T.Shape(); h.moveTo(t0, belt - .08); h.lineTo(b0, B + .07); h.lineTo(q - .62, B + .07); h.absarc(q, .5, .635, Math.PI + .1, -.1, true); h.lineTo(b1, B + .07); h.lineTo(t1, belt - .08)
    k.add('paint', new T.ShapeGeometry(h, 18), s * (w2 + .009), 0, 0, C.band, { ry: -HP })
  }
  if (C.kub) for (const e of [-1, 1]) k.box('matte', e * .84, .31, -L / 2 - .02, .5, .24, .03, '#1a1b1c')
  k.box('paint', 0, H + .05, .3, 1.35, .2, L * .62, C.band ? '#7d8183' : '#cfd3cc'); k.box('matte', 0, H + .22, .9, .95, .16, 1.5, '#4c5053')
  const old = -.6, uch = L / 2 + .9 // shtanga: asosi tomda, uchi simda, orqaga yotadi
  for (const s of [-1, 1]) {
    k.cyl('metal', s * .3, H + .36, .9 + old, .07, .1, .22, '#5a5f63', { seg: 12 }); k.tube('metal', [[s * .3, H + .42, .9 + old], [s * .3, SIM - .12, uch]], .026, '#3c4146', { n: 4, seg: 7 }); k.box('metal', s * .3, SIM - .06, uch + .04, .05, .1, .2, '#80868a')
    k.tube('matte', [[s * .3, SIM - .3, uch - .35], [s * .28, 3.3, L / 2 + .25], [s * .28, 1.5, L / 2 + .16]], .007, '#1d1d1f', { n: 8, seg: 4 }) // arqon
    for (const q of [0, .5, 1]) k.box('metal', s * .15, H + .36, .4 + q * .9, .03, .05, .45, '#8f969b')
    k.cyl('paint', s * .28, 1.36, L / 2 + C.bow + .09, .12, .14, .14, C.band ? '#eceeea' : C.lo, { rx: HP, seg: 18 })
  }
}
// Ko'cha bo'lagi ustidagi ikki juft sim, ustun va ko'ndalang tros
export function simlar(k, LEN, curb) {
  for (const c of [-ROADX, ROADX]) for (const d of [-.3, .3]) k.tube('matte', Array.from({ length: 5 }, (_, i) => [c + d, SIM, -i * LEN / 4]), .013, '#1a1b1d', { n: 8, seg: 4 })
  const z = -10, x = curb + 1.45; for (const s of [-1, 1]) { k.cyl('plaster', s * x, 3.6, z, .1, .16, 7.2, '#b9b6ae', { seg: 12 }); k.cyl('plaster', s * x, .85, z, .155, .172, 1.5, '#ffffff', { seg: 12 }) }
  k.tube('metal', Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [t * x, 6.1 + t * t * .75, z] }), .012, '#54595d', { n: 16, seg: 4 })
  for (const c of [-ROADX, ROADX]) { k.box('matte', c, SIM + .1, z, .72, .035, .035, '#3a3e42'); for (const d of [-.3, .3]) k.cyl('matte', c + d, SIM + .05, z, .025, .03, .12, '#5a2f22', { seg: 6 }); k.cyl('metal', c, SIM + .32, z, .01, .01, .42, '#54595d', { seg: 4 }) }
}
