// Shahar: to'rtta hudud, to'siqlar va transport. Yugurish yo'nalishi -z.
import { Kit, rng } from './kit.js'
export const LEN = 40, LANE = 2.4
const HP = Math.PI / 2
const pick = (r, a) => a[(r() * a.length) | 0]

function ground(k, tile, color, side, sideTile = 'paving') {
  k.panel(0, 0, -LEN / 2, 8, LEN, tile, 4, 20, { rx: -HP, color })
  for (const s of [-1, 1]) { k.box(s * 4.15, .08, -LEN / 2, .3, .24, LEN, '#fff3dc'); k.panel(s * 19.3, .06, -LEN / 2, 30, LEN, sideTile, 10, 14, { rx: -HP, color: side }) }
}
function tramway(k) { // 2016-yilda olib tashlangan tramvay izlari o'yinda qaytadi
  for (const l of [-1, 0, 1]) { for (const d of [-.62, .62]) k.box(l * LANE + d, .015, -LEN / 2, .09, .03, LEN, '#8a7688'); k.box(l * LANE, 8.6, -LEN / 2, .03, .03, LEN, '#5d3a52') }
  k.box(0, 8.75, -20, 11, .04, .04, '#5d3a52'); for (const s of [-1, 1]) { k.box(s * 5.4, 4.5, -20, .14, 9, .14, '#2b7f78'); k.ball(s * 5.4, 9.1, -20, .16, '#ffc42e') }
}
const lanes = (k, c) => { for (const x of [-1.2, 1.2]) for (let z = 1; z < LEN; z += 4) k.box(x, .012, -z - 1, .12, .02, 1.7, c) }
function tree(k, r, x, z, h = 5, c = ['#3f9b4f', '#57b257', '#2f8748']) {
  k.cyl(x, h * .3, -z, .18, .34, h * .6, '#c9b08d', { seg: 6 })
  for (const [a, b, d, s] of [[0, .8, 0, 1.7], [.9, .66, .5, 1.2], [-.8, .7, -.5, 1.25], [.1, 1.05, .2, 1.15]]) k.ball(x + a, h * b, -z + d, s, pick(r, c), { d: 1, ry: r() * 6 })
}
const poplar = (k, x, z, h) => { k.cyl(x, .6, -z, .12, .18, 1.2, '#a8865f', { seg: 5 }); k.ball(x, h * .56, -z, 1, '#4f9f4d', { d: 1, s: [.95, h * .48, .95] }) }

function stall(k, r, s, z) {
  const x = s * 6.2, cloth = pick(r, ['#d3214a', '#12a5a0', '#ffb31a', '#8a3fa0'])
  k.box(x, .5, -z, 1.9, 1, 4, '#a5683a'); k.panel(x - s * .97, .5, -z, 4, .95, r() > .5 ? 'ikat' : 'carpet', 4, 1, { ry: -s * HP })
  for (const d of [-1.9, 1.9]) k.box(x - s * .8, 1.6, -z + d, .1, 3.2, .1, '#f3dcb2')
  for (let i = 0; i < 8; i++) k.box(x - s * .15, 3.05, -z - 2.1 + i * .6 + .02, 2.9, .08, .6, i % 2 ? '#fff6e2' : cloth, { rz: s * .22 })
  const kind = (r() * 4) | 0
  for (let i = 0; i < 13; i++) {
    const X = x - s * .6 + s * (i % 3) * .55, Z = -z - 1.6 + ((i / 3) | 0) * .8, y = 1.15 + (i % 3) * .1
    if (kind === 0) k.ball(X, y + .05, Z, .3, pick(r, ['#ffd23d', '#f3c02c', '#e6d35c']), { d: 1, s: [1, .95, 1.35] })
    if (kind === 1) k.ball(X, y + .05, Z, .32, pick(r, ['#2c7a3e', '#3b9148']), { d: 1 })
    if (kind === 2) k.ball(X, y, Z, .24, pick(r, ['#d3214a', '#b3173b', '#f0703a']), { d: 1 })
    if (kind === 3) { k.cyl(X, y - .02, Z, .3, .32, .14, '#e59a3c', { seg: 9 }); k.cyl(X, y + .06, Z, .15, .15, .03, '#fbd58b', { seg: 7 }) }
  }
  if (r() > .45) { k.box(x - s * 1.25, 3.95, -z, .1, 1.3, 1.5, '#fff'); k.panel(x - s * 1.31, 3.95, -z, 1.4, 1.2, ['qovun', 'qovun', 'choyxona', 'non'][kind], 1, 1, { ry: -s * HP }) }
}
function arcade(k, x, s, h, c) { // ravoqli devor
  k.box(x, h / 2, -LEN / 2, 4, h, LEN, c); k.box(x - s * 2.05, h - .4, -LEN / 2, .3, .8, LEN, '#12a5a0')
  for (let z = 2.5; z < LEN; z += 5) { k.box(x - s * 2.02, 1.7, -z, .1, 3.4, 2.6, '#7b4a5a'); k.cyl(x - s * 2.02, 3.4, -z, 1.3, 1.3, .1, '#7b4a5a', { rz: HP, seg: 16 }) }
}
function chorsu(k, x, z) {
  k.cyl(x, 3, -z, 15, 15, 6, '#f2dfba', { seg: 24 }); k.cyl(x, 6.4, -z, 15.6, 15.6, .8, '#1d4fa3', { seg: 24 })
  k.dome(x, 6.6, -z, 14.6, '#18a7ae', { seg: 32, s: [1, .72, 1] })
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; for (let j = 1; j < 6; j++) { const t = j / 6 * 1.35; k.box(x + Math.cos(a) * Math.cos(t) * 14.7, 6.6 + Math.sin(t) * 10.65, -z + Math.sin(a) * Math.cos(t) * 14.7, .7, .7, .7, j % 2 ? '#ffc42e' : '#eafaf4', { ry: -a }) } }
  k.cyl(x, 17.6, -z, 2.2, 2.6, 1.6, '#1d4fa3', { seg: 12 }); k.dome(x, 18.3, -z, 2.2, '#eafaf4')
}
function flags(k, z, y = 6.4) { for (let i = -9; i <= 9; i++) { const Y = y - (1 - (i / 9) ** 2) * 1; k.panel(i * .62, Y, -z, .5, .7, i % 2 ? 'ikat' : 'white', 1, 1, { color: i % 2 ? '#fff' : ['#d3214a', '#12a5a0', '#ffc42e'][(i + 9) % 3] }); k.box(i * .62, Y + .38, -z, .66, .04, .04, '#5d3a52') } for (const s of [-1, 1]) k.box(s * 5.7, 3.2, -z, .14, 6.6, .14, '#c98a4d') }

const zones = {
  bozor(k, r, v) {
    ground(k, 'paving', '#ffe9cf', '#f3d3ac'); tramway(k)
    for (const s of [-1, 1]) { for (let z = 3.5; z < LEN; z += 5.5) stall(k, r, s, z); if (!(v === 0 && s > 0)) { arcade(k, s * 12, s, 6 + r() * 2, pick(r, ['#f5d7a4', '#f0c795', '#f7e3bd'])); for (let i = 0; i < 3; i++) k.dome(s * 12, 6.6, -7 - i * 13, 2.4, pick(r, ['#18a7ae', '#e9b872'])) } }
    if (v === 0) chorsu(k, 25, 20)
    if (v !== 0) flags(k, 12 + v * 5)
  },
  eski(k, r, v) {
    ground(k, 'paving', '#f3d6ae', '#e6be8a', 'adobe'); tramway(k)
    for (const s of [-1, 1]) for (let z = 0; z < LEN; z += 10) {
      const h = 3.6 + r() * 2.6, x = s * (7.6 + r() * .8), c = pick(r, ['#fff0d8', '#ffe0b4', '#ffd2a0'])
      k.box(x + s * 1.5, h / 2, -z - 5, 5, h, 9.9, '#e0b27c'); k.panel(x - s * 1.02, h / 2, -z - 5, 9.9, h, 'adobe', 3, 1, { ry: -s * HP, color: c })
      k.box(x + s * 1.4, h + .12, -z - 5, 5.5, .24, 10, '#8a5a3a')
      for (let i = 0; i < 9; i++) k.box(x - s * 1.25, h - .15, -z - .8 - i * 1.05, .6, .16, .16, '#6e432b')
      k.panel(x - s * 1.06, 1.35, -z - 3.4, 1.9, 2.7, 'door', 1, 1, { ry: -s * HP }); k.box(x - s * 1.05, 2.85, -z - 3.4, .2, .3, 2.3, '#12a5a0')
      if (h > 4.6) { k.box(x - s * 1.5, 3.2, -z - 7.4, 1.2, .15, 3, '#7a4a2d'); for (let i = 0; i < 7; i++) k.box(x - s * 2.05, 3.6, -z - 6 - i * .46, .07, .8, .07, '#a8683c'); k.box(x - s * 1.06, 4, -z - 7.4, .08, 1.2, 1.6, '#5fa8b5') } else k.box(x - s * 1.06, 2.2, -z - 7.4, .08, 1.1, 1.1, '#5fa8b5')
      if (r() > .4) { k.ball(x - s * 1.5, .5, -z - 9, .5, '#c96b3b', { smooth: 1, s: [1, 1.1, 1] }); k.ball(x - s * 1.5, 1.35, -z - 9, .55, pick(r, ['#e8456b', '#57b257', '#ff8fa8']), { d: 1 }) }
      if (r() > .35) poplar(k, s * (14 + r() * 5), z + r() * 9, 10 + r() * 6)
    }
    if (v === 1) { const x = -13, z = 22; k.cyl(x, 9, -z, 1.5, 2.3, 18, '#e2b581', { seg: 14 }); for (const [y, c] of [[4, '#12a5a0'], [8, '#1d4fa3'], [12, '#12a5a0']]) k.cyl(x, y, -z, 2.15 - y * .035, 2.2 - y * .035, .9, c, { seg: 14 }); k.cyl(x, 18.4, -z, 2.2, 1.5, 1, '#f5dfb8', { seg: 14 }); k.cyl(x, 20, -z, 1.1, 1.1, 2.4, '#e2b581', { seg: 10 }); k.dome(x, 21.1, -z, 1.4, '#18a7ae') }
    if (v === 2) { k.cyl(16, 4, -20, 5, 5, 8, '#e8c08c', { seg: 18 }); k.cyl(16, 8.4, -20, 4.6, 5, 1.6, '#1d4fa3', { seg: 18 }); k.dome(16, 9.1, -20, 5, '#18a7ae', { s: [1, 1.15, 1] }) }
    for (let z = 6; z < 6 + (v === 0 ? 20 : 0); z += 2.5) { k.box(0, 5.4, -z, 13, .14, .14, '#8a5a3a'); for (let i = 0; i < 9; i++) { const X = -6 + r() * 12; k.ball(X, 5.45, -z + r() * 2, .5 + r() * .35, pick(r, ['#57b257', '#3f9b4f', '#7cc45a']), { s: [1.4, .4, 1.2] }); if (i % 3 === 0) k.ball(X, 4.95, -z, .22, '#7a2f7d', { s: [1, 1.5, 1] }) } }
  },
  metro(k, r, v) {
    k.panel(0, 0, -LEN / 2, 8.4, LEN, 'asphalt', 4, 20, { rx: -HP, color: '#c3a7c9' })
    for (let z = .7; z < LEN; z += 1.4) k.box(0, .015, -z, 7.6, .03, .35, '#5d4668')
    for (const l of [-1, 0, 1]) for (const d of [-.62, .62]) k.box(l * LANE + d, .06, -LEN / 2, .09, .1, LEN, '#e9dfe6')
    for (const s of [-1, 1]) {
      k.box(s * 4.4, .5, -LEN / 2, .5, 1, LEN, '#ffc42e'); k.panel(s * 6.6, 1.01, -LEN / 2, 4, LEN, 'marble', 2, 20, { rx: -HP, color: '#ffe9e0' })
      k.panel(s * 8.6, 3.4, -LEN / 2, LEN, 5, v === 1 ? 'ikat' : 'koshin', 8, 1, { ry: -s * HP })
      k.box(s * 8.5, 6, -LEN / 2, .5, .4, LEN, '#ffc42e')
      for (let z = 5; z < LEN; z += 10) { k.cyl(s * 5.6, 3.5, -z, .42, .5, 5, '#fff0e4', { seg: 8 }); k.box(s * 5.6, 5.9, -z, 1.3, .5, 1.3, '#ffc42e'); k.box(s * 5.6, 1.2, -z, 1.2, .4, 1.2, '#d3214a') }
      if (v === 2) for (const z of [10, 30]) { k.panel(s * 8.5, 3.4, -z, 3, 3, 'metro', 1, 1, { ry: -s * HP, glow: 1.3 }) }
    }
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI, R = 8.7; k.panel(Math.cos(a) * R, 6 + Math.sin(a) * 3.2, -LEN / 2, 2.75, LEN, i % 2 ? 'koshin' : 'white', 1, 14, { rx: HP, ry: 0, color: i % 2 ? '#cfe9ff' : '#f6e2d2' }) }
    for (let z = 5; z < LEN; z += 10) { k.cyl(0, 8.3, -z, .05, .05, 1.6, '#ffc42e'); k.cyl(0, 7.5, -z, 1.5, 1.1, .22, '#ffc42e', { seg: 12 }); for (let i = 0; i < 8; i++) k.ball(Math.cos(i * .785) * 1.35, 7.25, -z + Math.sin(i * .785) * 1.35, .24, '#fff2c4', { glow: 2.4 }) }
  },
  xiyobon(k, r, v) {
    ground(k, 'asphalt', '#f4eaf6', '#a8d98a', 'white'); lanes(k, '#fff')
    for (const s of [-1, 1]) {
      k.panel(s * 5.6, .09, -LEN / 2, 2.4, LEN, 'paving', 1, 14, { rx: -HP, color: '#ffe3d2' })
      for (let z = 5; z < LEN; z += 10) { tree(k, r, s * 8.2, z + r() * 2, 6 + r() * 1.5); k.cyl(s * 5, 2.6, -z - 5, .07, .11, 5.2, '#2b7f78', { seg: 6 }); k.box(s * 4.6, 5.2, -z - 5, 1, .1, .1, '#2b7f78'); k.ball(s * 4.2, 5, -z - 5, .28, '#fff2c4', { glow: 1.4, d: 1 }) }
      for (let z = 2; z < LEN; z += 6) { k.box(s * 7.1, .3, -z - 2, .7, .5, 3.4, '#f3dfc3'); for (let i = 0; i < 6; i++) k.ball(s * 7.1, .68, -z - .6 - i * .55, .3, pick(r, ['#e8456b', '#ffc42e', '#ff8a3c', '#fff']), {}) }
      const x = s * 19, h = [13, 19, 10][(v + (s > 0 ? 1 : 0)) % 3], tile = h === 19 ? 'glass' : 'panjara'
      k.box(x, h / 2, -19, 12, h, 26, '#f3e6cf'); k.panel(x - s * 6.03, h / 2, -19, 26, h, tile, 7, Math.round(h / 3.6), { ry: -s * HP }); k.panel(x, h / 2, -5.97, 12, h, tile, 3, Math.round(h / 3.6)); k.box(x, h + .3, -19, 12.8, .6, 26.8, h === 19 ? '#12a5a0' : '#e9b872')
      if (h === 13) for (let i = 0; i < 6; i++) k.box(x - s * 6.6, h / 2, -8 - i * 4.4, .5, h, .5, '#fff8ea')
    }
    if (v === 1) flags(k, 20, 7)
  }
}
export const ZONES = ['bozor', 'eski', 'metro', 'xiyobon']
export const ENV = [
  { name: 'Chorsu bozori', top: '#1f93cf', hor: '#ffdfae', sun: '#fff0cf', si: 2.5, hi: 1.75, gr: '#e8a878' },
  { name: 'Eski shahar', top: '#d9507a', hor: '#ffc081', sun: '#ffd29a', si: 2.6, hi: 1.55, gr: '#c97a6a' },
  { name: 'Metro', top: '#3a1744', hor: '#6b2f63', sun: '#ffe2b8', si: 1.1, hi: 2.1, gr: '#b06a90' },
  { name: 'Xiyobon', top: '#2596dc', hor: '#cdf0ec', sun: '#fffbe6', si: 2.5, hi: 1.8, gr: '#9ccf8c' }
]
export function buildChunks() {
  return ZONES.map((z, i) => [0, 1, 2].map(v => { const k = new Kit(); zones[z](k, rng(i * 97 + v * 13 + 5), v); return k.geo() }))
}
// "Oxirgi bekat" uchun: bekat bo'lagi (o'ng yo'lka bo'sh) va metro tunneli
class StopKit extends Kit {
  skip(x, z) { return this.on && x > 4.45 && x < 9.6 && z < -4 && z > -37 }
  add(g, x, y, z, c, o) { return this.skip(x, z) ? this : super.add(g, x, y, z, c, o) }
  panel(x, y, z, ...a) { return this.skip(x, z) ? this : super.panel(x, y, z, ...a) }
}
export function buildStreet(zone, v, stop, night) {
  const k = new StopKit(), r = rng(ZONES.indexOf(zone) * 97 + v * 13 + 5); k.on = stop; zones[zone](k, r, v); k.on = false
  if (night) for (const s of [-1, 1]) for (let i = 0; i < 34; i++) if (r() > .35) k.panel(s * 12.9, 1.8 + ((r() * 5) | 0) * 1.8, -7.8 - ((r() * 13) | 0) * 1.86, 1, 1.05, 'white', 1, 1, { ry: -s * HP, color: pick(r, ['#ffcf7a', '#ffe0a0', '#ffb95e']), glow: 4 })
  if (stop && zone !== 'metro') {
    k.panel(7, .1, -20.5, 5.2, 33, 'marble', 3, 16, { rx: -HP, color: '#ffe3cc' })
    k.box(8.6, 1.5, -20, .12, 2.6, 7, '#8fd0cc'); for (const z of [-16.6, -23.4]) for (const x of [6.7, 8.6]) k.box(x, 1.45, z, .13, 2.8, .13, '#f7ead0'); k.box(7.6, 2.95, -20, 2.7, .16, 7.6, '#d3214a'); k.box(7.6, 3.08, -20, 2.3, .12, 7.2, '#fff3dc')
    k.box(8.1, .55, -20, .6, .1, 5, '#a5683a'); for (const z of [-18, -22]) k.box(8.1, .3, z, .5, .5, .12, '#6e432b')
    k.box(4.9, 1.7, -13, .1, 3.4, .1, '#2a1038'); k.box(4.9, 3.5, -13, .1, 1.1, 1.1, '#2a1038'); k.panel(4.9, 3.5, -12.4, 1.1, 1.1, 'bekat'); k.box(4.9, 3.5, -12.95, 1.24, 1.24, .1, '#2a1038'); k.panel(4.9, 3.5, -12.88, 1.1, 1.1, 'bekat', 1, 1, { glow: night ? 2.5 : 1 })
    if (night) { k.box(7.6, 2.84, -20, 1.4, .05, 6, '#fff0c4', { glow: 4 }) }
  }
  return k.geo()
}
export function buildTunnel(v) {
  const k = new Kit(), n = 9
  k.panel(0, 0, -LEN / 2, 9.6, LEN, 'asphalt', 4, 14, { rx: -HP, color: '#9a86a6' })
  for (let z = .7; z < LEN; z += 1.4) k.box(0, .015, -z, 7.6, .03, .35, '#4b3a56')
  for (const l of [-1, 1]) for (const d of [-.62, .62]) k.box(l * LANE + d, .06, -LEN / 2, .09, .1, LEN, '#e9dfe6')
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI; k.box(Math.cos(a) * 5, Math.sin(a) * 5.2, -LEN / 2, .3, 2, LEN, i % 2 ? '#6d5a7d' : '#64516f', { rz: a }) }
  for (let z = 4; z < LEN; z += 8) for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI; k.box(Math.cos(a) * 4.82, Math.sin(a) * 5.02, -z, .3, 2, .5, '#85708f', { rz: a }) }
  for (const s of [-1, 1]) { for (const y of [1.6, 1.85, 2.1]) k.box(s * 4.6, y, -LEN / 2, .08, .08, LEN, ['#d3214a', '#12a5a0', '#ffc42e'][(y * 4 - 6) | 0] || '#ffc42e'); for (let z = 8; z < LEN; z += 16) k.box(s * 4.35, 3, -z, .16, .22, 1.3, '#ffe2a0', { glow: 4 }) }
  return k.geo()
}
export function buildPortal() { // metroga kirish/chiqish
  const k = new Kit()
  for (const s of [-1, 1]) { k.box(s * 11, 6, 0, 13, 12, 1.4, '#f2dfba'); k.panel(s * 7.6, 4.4, .74, 4.4, 8, 'koshin', 2, 4) ; k.panel(s * 7.6, 4.4, -.74, 4.4, 8, 'koshin', 2, 4, { ry: Math.PI }) }
  k.box(0, 11.2, 0, 35, 4.6, 1.6, '#1d4fa3'); k.panel(0, 11.2, .84, 34, 4, 'koshin', 9, 1); k.panel(0, 11.2, -.84, 34, 4, 'koshin', 9, 1, { ry: Math.PI })
  k.panel(0, 11.2, .95, 5, 4.6, 'metro'); k.panel(0, 11.2, -.95, 5, 4.6, 'metro', 1, 1, { ry: Math.PI })
  return k.geo()
}

// ---------------------------------------------------------------- To'siqlar. Old yuzi z=0, orqaga -z.
function vehicle(len, main, band, o = {}) {
  const k = new Kit(), w = 2.05, h = 2.7, y0 = o.rail ? .35 : .5
  k.box(0, y0 + .55, -len / 2, w, 1.1, len, main); k.box(0, y0 + 1.6, -len / 2, w - .06, 1.1, len - .06, o.top || '#fff3dc'); k.box(0, h - .08, -len / 2, w, .3, len, band)
  k.box(0, y0 + 1.02, -len / 2, w + .05, .14, len + .05, band)
  for (const s of [-1, 1]) for (let z = 1; z < len - .8; z += 1.7) k.box(s * (w / 2 - .02), y0 + 1.6, -z - .5, .08, .75, 1.25, '#3f7f92')
  for (const [z, d] of [[0, 1], [-len, -1]]) { k.box(0, y0 + 1.6, z, w - .4, .8, .1, '#4b93a5'); for (const s of [-1, 1]) k.ball(s * .72, y0 + .45, z + d * .02, .17, d > 0 ? '#fff4c8' : '#e2264d', { d: 1, glow: 1.5, s: [1, 1, .4] }) }
  if (!o.rail) for (const s of [-1, 1]) for (const z of [1.2, len - 1.4]) k.cyl(s * .85, .38, -z, .38, .38, .34, '#38263f', { rz: HP, seg: 12 })
  if (o.tram) { // eski tramvay: dumaloq burun, bitta chiroq, pantograf
    for (const z of [0, -len]) k.cyl(0, y0 + 1.05, z, w / 2, w / 2, 2.15, main, { seg: 14, s: [1, 1, .32] }), k.cyl(0, y0 + 1.62, z, w / 2 + .01, w / 2 + .01, .75, '#4b93a5', { seg: 14, s: [.93, 1, .36] })
    k.ball(0, y0 + .62, .33, .2, '#fff4c8', { d: 1, glow: 1.6, s: [1, 1, .5] }); k.box(0, y0 + 2.12, .2, .9, .26, .3, '#fff3dc'); k.box(0, y0 + .12, .3, 1.5, .16, .3, '#5d3a52')
    for (const q of [-1, 1]) for (const e of [-1, 1]) { k.box(q * .4, h + .6, -len * (o.pant || .72) + e * .35, .05, 1.35, .05, '#5d3a52', { rx: e * .6 }) } k.box(0, h + 1.15, -len * (o.pant || .72), 1.5, .06, .12, '#5d3a52')
  }
  if (o.sign) k.panel(o.tram ? -.62 : 0, y0 + .5, o.tram ? .36 : .08, o.tram ? .5 : .8, o.tram ? .5 : .8, o.sign)
  return k
}
function damas() {
  const k = new Kit(), L = 4.2, c = '#fff8ea'
  k.box(0, .75, -L / 2, 1.8, .8, L, c); k.box(0, 1.5, -L / 2 - .2, 1.7, .85, L - .5, c); k.box(0, 1.95, -L / 2 - .2, 1.6, .1, L - .7, '#ffc42e')
  k.box(0, 1.52, -.42, 1.5, .62, .12, '#4b93a5', { rx: -.12 }); k.box(0, 1.52, -L + .02, 1.4, .55, .08, '#4b93a5')
  for (const s of [-1, 1]) { k.box(s * .86, 1.52, -L / 2 - .2, .06, .55, L - 1.1, '#4b93a5'); k.box(s * .91, .72, -L / 2, .04, .12, L, '#d3214a'); k.ball(s * .62, .82, 0, .16, '#fff4c8', { glow: 1.4, d: 1, s: [1, 1, .4] }); for (const z of [.85, L - .85]) k.cyl(s * .78, .32, -z, .32, .32, .26, '#38263f', { rz: HP, seg: 12 }) }
  k.box(0, .42, 0, 1.7, .2, .14, '#6b5a70')
  for (let i = 0; i < 9; i++) k.ball(-.5 + (i % 3) * .5, 2.18, -1.2 - ((i / 3) | 0) * .75, .3, ['#ffd23d', '#e6d35c', '#f3b52c'][i % 3], { d: 1, s: [1, .9, 1.25] })
  return k
}
export function buildObstacles() {
  const g = {}, low = [], high = []
  let k = new Kit(), r = rng(3) // qovunlar uyumi
  k.box(0, .16, -.5, 2.1, .3, 1.1, '#a5683a'); for (const [n, y] of [[4, .5], [3, .82], [2, 1.08]]) for (let i = 0; i < n; i++) k.ball((i - (n - 1) / 2) * .52, y, -.5, .29, pick(r, ['#ffd23d', '#f3b52c', '#d9d95a']), { d: 1, s: [.95, .9, 1.35] })
  low.push(k)
  k = new Kit(); for (const x of [-.7, 0, .7]) { k.ball(x, .45, -.5, .42, '#c9693a', { smooth: 1, s: [.85, 1.1, .85] }); k.cyl(x, .95, -.5, .2, .15, .22, '#a94f28'); k.cyl(x, .55, -.5, .375, .375, .1, '#fff0d8', { seg: 14 }) } low.push(k)
  k = new Kit(); k.box(-.55, .45, -.5, .9, .9, .6, '#12a5a0'); k.box(.5, .35, -.5, 1, .7, .7, '#d3214a'); k.box(.5, .85, -.5, .7, .3, .5, '#ffc42e'); for (const x of [-.8, -.3]) k.box(x, .45, -.19, .08, .9, .04, '#fff0d8'); low.push(k)
  k = new Kit(); k.box(0, .3, -.5, 2.1, .6, .9, '#f3dfc3'); k.box(0, .3, -.03, 2.1, .16, .04, '#d3214a'); for (let i = 0; i < 9; i++) k.ball(-.88 + i * .22, .72 + (i % 2) * .12, -.5 + (i % 3 - 1) * .2, .25, pick(r, ['#e8456b', '#ffc42e', '#ff8a3c', '#57b257'])); low.push(k)
  for (const [tile, pole] of [['carpet', '#a5683a'], ['ikat', '#8a5a3a'], ['metro', '#ffc42e'], ['ikat', '#2b7f78']]) {
    k = new Kit(); for (const s of [-1, 1]) k.box(s * 1.1, 1.6, -.4, .13, 3.2, .13, pole); k.box(0, 3.1, -.4, 2.5, .13, .13, pole)
    if (tile === 'metro') { k.box(0, 2.1, -.4, 2.1, 1.7, .16, '#1d4fa3'); k.panel(0, 2.1, -.3, 1.7, 1.7, tile) } else { k.panel(0, 2.1, -.3, 2, 1.9, tile, tile === 'carpet' ? 1 : 2, 1); k.panel(0, 2.1, -.5, 2, 1.9, tile, 1, 1, { ry: Math.PI }); for (let i = 0; i < 14; i++) k.box(-.92 + i * .142, 1.1, -.4, .05, .16, .05, '#fff0d8') }
    high.push(k)
  }
  g.low = low.map(x => x.geo()); g.high = high.map(x => x.geo())
  k = new Kit(); for (const s of [-1, 1]) { k.box(s * .95, .55, -.4, .12, 1.1, .12, '#fff0d8'); k.box(s * .95, .05, -.4, .16, .1, .8, '#5d3a52') } for (let i = 0; i < 7; i++) k.box(-.9 + i * .3, 1.02, -.4, .3, .3, .1, i % 2 ? '#fff6e2' : '#d3214a'); g.bar = k.geo()
  g.van = damas().geo()
  // bekat: yo'lakdagi sariq maydoncha va ustundagi belgi (o'ng va chap tomon uchun)
  g.stop = [-1, 1].map(s => { const k = new Kit(); k.box(0, .03, -5, 2.2, .04, 10, '#ffc42e'); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) k.box(q * .3, .055, -1.4 - i * 1.9, .75, .03, .26, '#2a1038', { ry: q * .65 }); const x = s * 2.35; k.box(x, 2.2, -.4, .14, 4.4, .14, '#d3214a'); k.box(x, 4.3, -.44, 1.5, 1.5, .1, '#2a1038'); k.panel(x, 4.3, -.37, 1.36, 1.36, 'bekat'); return k.geo() })
  g.pax = [0, 1, 2, 3].map(paxGeo)
  g.long = [vehicle(13, '#d3214a', '#ffc42e', { rail: 1, tram: 1, sign: 'non' }), vehicle(13, '#12a5a0', '#ffc42e', { rail: 1, tram: 1, sign: 'choyxona' }), vehicle(13, '#2b6fc2', '#ffc42e', { rail: 1, top: '#e8f3ff', sign: 'metro' }), vehicle(13, '#2f9e5b', '#fff3dc', { sign: 'qovun' })].map(x => x.geo())
  // minib yuriladigan kalta nusxalar: pantografi oldinda, ko'rinishni to'smaydi
  g.ride = [vehicle(8, '#d3214a', '#ffc42e', { rail: 1, tram: 1, pant: .16 }), vehicle(8, '#12a5a0', '#ffc42e', { rail: 1, tram: 1, pant: .16 }), vehicle(8, '#2b6fc2', '#ffc42e', { rail: 1, top: '#e8f3ff' }), vehicle(8, '#2f9e5b', '#fff3dc')].map(x => x.geo())
  k = new Kit(); for (let i = 0; i < 9; i++) k.box(0, .2 + i * .305, -.3 - i * .54, 2, .12, .62, i % 2 ? '#d79a5b' : '#c4864a', { rx: .515 }); for (const s of [-1, 1]) { k.box(s * .95, 1.3, -2.5, .1, .16, 5.6, '#ffc42e', { rx: .515 }); k.box(s * .85, 1.1, -4.4, .14, 2.2, .14, '#8a5a3a'); k.box(s * .85, .5, -2.4, .14, 1.2, .14, '#8a5a3a') } g.ramp = k.geo()
  return g
}
export function buildPickups() {
  const o = {}
  let k = new Kit(); k.cyl(0, 0, 0, .34, .34, .1, '#ffc42e', { rx: HP, seg: 16, glow: 1.25 }); k.cyl(0, 0, 0, .24, .24, .13, '#ffe48a', { rx: HP, seg: 16, glow: 1.2 }); k.box(0, 0, 0, .15, .15, .16, '#e89a12', { rz: .785 }); o.coin = k.geo()
  k = new Kit(); k.panel(0, 0, .02, .95, .95, 'ikat'); k.panel(0, 0, -.02, .95, .95, 'ikat', 1, 1, { ry: Math.PI }); k.box(0, 0, 0, 1.3, .06, .05, '#8a5a3a', { rz: .785 }); k.box(0, 0, 0, 1.3, .06, .05, '#8a5a3a', { rz: -.785 }); for (let i = 0; i < 4; i++) k.box(0, -.65 - i * .2, 0, .16, .12, .04, i % 2 ? '#ffc42e' : '#d3214a'); o.varrak = k.geo()
  k = new Kit(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; k.box(Math.cos(a) * .4, Math.sin(a) * .4 + .1, 0, .25, .22, .22, '#d3214a', { rz: a }) } for (const s of [-1, 1]) { k.box(s * .4, -.1, 0, .25, .3, .22, '#d3214a'); k.box(s * .4, -.35, 0, .26, .22, .23, '#fff') } o.magnit = k.geo()
  k = new Kit(); for (const [R, c, z] of [[.55, '#1d4fa3', 0], [.38, '#fff', .05], [.26, '#59c3e6', .09], [.13, '#1b1026', .13]]) for (const s of [-1, 1]) k.cyl(0, 0, s * z, R, R, .1, c, { rx: HP, seg: 20 }); o.kozmunchoq = k.geo()
  k = new Kit(); k.cyl(0, -.15, 0, .7, .4, .18, '#1d4fa3', { seg: 16 }); k.cyl(0, -.05, 0, .72, .7, .05, '#fff', { seg: 16 }); k.dome(0, -.02, 0, .56, '#f0a83c', { s: [1, .75, 1] }); for (let i = 0; i < 7; i++) k.box(Math.cos(i) * .3, .3, Math.sin(i) * .3, .13, .1, .13, i % 2 ? '#8a4a2b' : '#e8652b', { ry: i }); o.osh = k.geo()
  k = new Kit(); k.box(0, 0, 0, 1.15, .68, .07, '#fff3dc', { rz: .2 }); k.box(0, 0, 0, 1.0, .53, .09, '#d3214a', { rz: .2 }); k.panel(0, 0, .06, .5, .5, 'metro'); k.panel(0, 0, -.06, .5, .5, 'metro', 1, 1, { ry: Math.PI }); o.chipta = k.geo()
  return o
}

// ---------------------------------------------------------------- Qahramonlar: qo'l-oyog'i alohida bo'laklar
const doppi = (k, c = '#2a1038', d = '#fff') => { k.cyl(0, .5, 0, .27, .33, .2, c, { seg: 4, ry: .785 }); k.cyl(0, .48, 0, .3, .33, .14, c, { seg: 10 }); for (let i = 0; i < 4; i++) k.box(Math.sin(i * 1.571) * .29, .5, Math.cos(i * 1.571) * .29, .1, .12, .1, d, { ry: i * 1.571 + .785 }) }
const face = (k, skin, brow = '#2a1038') => { k.ball(0, .24, 0, .34, skin, { smooth: 1, s: [1, 1, .95] }); for (const s of [-1, 1]) { k.ball(s * .13, .27, -.3, .055, '#1b1026', { smooth: 1, s: [1, 1.35, .6] }); k.box(s * .13, .38, -.3, .13, .035, .05, brow, { rz: -s * .12 }); k.ball(s * .33, .23, 0, .08, skin, { smooth: 1 }) } k.ball(0, .2, -.34, .055, skin, { smooth: 1 }) }
const limb = (w, h, c, end, ec, tile) => { const k = new Kit(); k.box(0, -h / 2, 0, w, h, w, c, tile ? { tile } : {}); end && k.box(0, -h - .02, end[1], w + .04, .14, end[0], ec); return k.geo() }
export function paxGeo(i) { // yo'lovchilar: buvi, talaba, novvoy, dehqon
  const k = new Kit(), skin = ['#efbd92', '#e8b184', '#f2c39a', '#d99a6c'][i], coat = ['#8a3fa0', '#2b6fc2', '#fff8ea', '#2f9e5b'][i]
  if (i === 0) { k.cyl(0, .55, 0, .3, .5, 1.1, '#fff', { tile: 'ikat', seg: 12 }); k.box(0, 1.15, 0, .56, .4, .36, coat) } else { for (const s of [-1, 1]) { k.box(s * .15, .42, 0, .2, .8, .22, '#4a3040'); k.box(s * .15, .07, .05, .22, .14, .34, '#2a1420') } k.box(0, 1.08, 0, .56, .62, .34, coat) }
  k.box(-.38, 1.08, 0, .16, .55, .18, coat); k.box(.4, 1.5, 0, .16, .6, .17, coat, { rz: -.25 }); k.ball(.49, 1.84, 0, .11, skin, { smooth: 1 })
  k.ball(0, 1.68, 0, .33, skin, { smooth: 1 }); for (const s of [-1, 1]) k.ball(s * .12, 1.71, .29, .05, '#1b1026', { smooth: 1 }); k.ball(0, 1.63, .33, .05, skin, { smooth: 1 })
  if (i === 0) { k.ball(0, 1.76, -.06, .37, '#fff8ea', { smooth: 1, s: [1, .95, .95] }); k.ball(0, 1.36, .1, .2, '#fff8ea', { d: 1 }) }
  if (i === 1) { k.ball(0, 1.76, -.06, .345, '#2a1420', { smooth: 1, s: [1, .95, .95] }); k.box(0, 1.1, -.3, .46, .55, .24, '#ffc42e'); for (const s of [-1, 1]) k.box(s * .12, 1.71, .33, .17, .13, .02, '#59c3e6') }
  if (i === 2) { k.cyl(0, 2.08, 0, .32, .27, .32, '#fff', { seg: 12 }); k.box(0, 1, .19, .42, .6, .03, '#d3214a'); k.cyl(-.42, .92, .3, .28, .28, .12, '#e59a3c', { seg: 10 }) }
  if (i === 3) { k.box(0, 1.55, .3, .3, .09, .08, '#2a1420'); k.ball(0, 1.75, -.06, .34, '#2a1420', { smooth: 1, s: [1, .95, .95] }); k.cyl(0, 2.02, 0, .27, .32, .18, '#2a1038', { seg: 8 }); k.ball(-.42, .85, .28, .28, '#2c7a3e', { d: 1 }) }
  return k.geo()
}
export const CHARS = {
  jasur: { name: 'Jasur', about: 'Qovunlarni qulatgan bola', price: 0 },
  lola: { name: 'Lola', about: 'Atlas ko‘ylak, tez oyoq', price: 400 },
  bobo: { name: 'Sobir bobo', about: 'Yoshi 74 da, tizzasi temir', price: 900 }
}
export function charParts(id) {
  const t = new Kit(), h = new Kit(), skin = id === 'sotuvchi' ? '#e2a474' : '#f0bb8c'
  let arm, fore, leg, shin
  face(h, skin, id === 'bobo' ? '#fff' : '#2a1038')
  if (id === 'jasur') {
    t.box(0, .3, 0, .56, .62, .34, '#fff8ea'); t.box(0, .33, .01, .6, .5, .36, '#d3214a'); t.box(0, .33, -.17, .14, .52, .04, '#fff8ea'); t.box(0, .02, 0, .56, .14, .35, '#1d4fa3')
    t.ball(0, .36, .38, .27, '#ffd23d', { smooth: 1, s: [.95, 1.25, .85] }); for (const s of [-1, 1]) t.box(s * .17, .36, .3, .05, .62, .5, '#8a5a3a')
    h.ball(0, .3, .06, .335, '#3a2130', { smooth: 1, s: [1, .95, .95] }); doppi(h)
    arm = limb(.17, .3, '#fff8ea'); fore = limb(.15, .26, skin, [.17, 0], skin); leg = limb(.21, .36, '#1d7f9e'); shin = limb(.18, .32, '#1d7f9e', [.34, -.07], '#ffc42e')
  } else if (id === 'lola') {
    t.box(0, .34, 0, .5, .52, .32, '#fff', { tile: 'ikat' }); t.cyl(0, -.08, 0, .3, .5, .55, '#fff', { tile: 'ikat', seg: 12 }); t.box(0, .12, 0, .52, .07, .34, '#d3214a')
    h.ball(0, .29, .06, .345, '#2a1420', { smooth: 1, s: [1, .98, .95] }); for (let i = -2; i <= 2; i++) { h.cyl(i * .12, -.12, .3, .045, .03, .8, '#2a1420', { rx: -.12, seg: 6 }); h.ball(i * .12, -.54, .35, .055, '#ffc42e') } doppi(h, '#a3152f', '#ffc42e')
    arm = limb(.17, .3, '#fff', 0, 0, 'ikat'); fore = limb(.13, .26, skin, [.15, 0], skin); leg = limb(.18, .36, '#d3214a'); shin = limb(.16, .32, '#d3214a', [.32, -.07], '#fff')
  } else if (id === 'bobo') {
    t.box(0, .3, 0, .6, .64, .38, '#5fc4b8', { tile: 'stripe' }); t.box(0, -.12, .02, .62, .4, .42, '#5fc4b8', { tile: 'stripe' }); t.box(0, .06, 0, .64, .13, .42, '#d3214a'); t.box(0, .4, -.19, .16, .4, .03, '#fff8ea')
    h.ball(0, .02, -.2, .24, '#fff', { smooth: 1, s: [1, 1.35, .6] }); h.box(0, .13, -.35, .3, .06, .06, '#fff'); h.ball(0, .3, .08, .335, '#fff', { smooth: 1, s: [1, .8, .9] }); doppi(h, '#0f6e5c')
    arm = limb(.2, .3, '#5fc4b8', 0, 0, 'stripe'); fore = limb(.19, .26, '#5fc4b8', [.16, 0], skin, 'stripe'); leg = limb(.22, .36, '#4a3040'); shin = limb(.21, .32, '#2a1420', [.38, -.07], '#2a1420')
  } else { // sotuvchi
    t.ball(0, .3, 0, .46, '#fff8ea', { smooth: 1, s: [1, 1, .9] }); t.ball(0, .2, -.06, .44, '#12a5a0', { smooth: 1, s: [.92, .95, .95] })
    for (const s of [-1, 1]) h.box(s * .12, .12, -.34, .24, .08, .08, '#2a1420', { rz: s * .3 }); h.ball(0, .28, .07, .335, '#2a1420', { smooth: 1, s: [1, .9, .9] }); doppi(h)
    arm = limb(.2, .3, '#fff8ea'); const f = new Kit(); f.box(0, -.13, 0, .18, .28, .18, skin); f.cyl(0, -.3, -.4, .035, .035, 1, '#c98a4d', { rx: HP, seg: 6 }); f.cyl(0, -.3, -1.05, .1, .26, .5, '#f0cf6a', { rx: HP, seg: 8 }); fore = f.geo()
    leg = limb(.24, .36, '#5d3a52'); shin = limb(.22, .32, '#5d3a52', [.36, -.07], '#2a1420')
  }
  return { torso: t.geo(), head: h.geo(), arm, fore, leg, shin }
}
export function buildBackdrop() { // Teleminora, tog'lar, shahar qatori
  const k = new Kit()
  for (const [x, h, w] of [[-120, 38, 70], [-60, 52, 80], [10, 44, 90], [75, 56, 80], [135, 40, 70]]) { k.add(new Cone(w, h), x, h / 2 - 6, -60, '#b9a6cf', { ry: x }); k.add(new Cone(w * .4, h * .38), x, h * .82 - 5.6, -60, '#fff6f2', { ry: x }) }
  for (let i = 0; i < 26; i++) { const x = -110 + i * 8.8, h = 7 + (i * 37 % 11); if (Math.abs(x) > 12) k.box(x, h / 2 - 4, 0, 6.5, h, 5, i % 3 ? '#e9c9b4' : '#d9b3b6') }
  const X = 46; for (let i = 0; i < 3; i++) k.cyl(X + Math.cos(i * 2.09) * 4, 12, Math.sin(i * 2.09) * 4, .5, .9, 34, '#e8dce6', { rz: Math.cos(i * 2.09) * .16, seg: 6 })
  k.cyl(X, 24, 0, 1.1, 2.2, 52, '#f3e8ee', { seg: 8 }); k.cyl(X, 33, 0, 3.6, 2.4, 3.4, '#d3214a', { seg: 12 }); k.cyl(X, 58, 0, .25, .7, 22, '#d3214a', { seg: 6 })
  return k.geo()
}
import { ConeGeometry } from './vendor/three.module.min.js'
class Cone extends ConeGeometry { constructor(r, h) { super(r, h, 5) } }
