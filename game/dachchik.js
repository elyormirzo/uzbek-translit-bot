// Tezlik dachchiklari: har transportning asbobi o'z davri va uslubida. Strelkali yuzalar bir marta chiziladi, keyin faqat strelka aylanadi.
// Ekranli asboblar: 'lot' - 81-717 dagi ruxsat etilgan tezlik chiroqlari bor panel, 'lcd' - yangi poyezd, 'lcdK' - Kobalt
import { ekran71, uchlik, ekranV } from './pult.js'
const CHAP = -Math.PI * 1.25, YOY = Math.PI * 1.5, SAN = '"PT Sans",system-ui,sans-serif', RU = 'км/ч', EN = 'km/h'
// [eng katta, raqam qadami, mayda chiziq, yuz, raqam, strelka, gardish, birlik, qo'shimcha]
const Q = {
  rvz: [80, 10, 5, '#efe6cd', '#23201c', '#1a1816', 'mis', RU, { shrift: 'Georgia,serif', oq: '#d3c49c' }],
  ktm: 'ekran', oq: 'ekran', sariq: 'ekran', krem: 'ekran',
  tatra: 'uch', kech: 'uch',
  vario: 'ekV',
  trol: [100, 20, 5, '#111214', '#ffffff', '#f6f6f0', 'qora', EN, { odo: 1 }],
  ziu: [120, 20, 10, '#141617', '#f0f0ea', '#35e08a', 'xrom', RU, { odo: 1 }],
  bus: [120, 20, 10, '#121315', '#ffffff', '#ff3b2e', 'qora', EN, { odo: 1 }],
  moskvich: [160, 20, 10, '#1b1c1d', '#efeee6', '#e8482e', 'xrom', RU, { odo: 1 }], shestyorka: [180, 20, 10, '#0e0f10', '#f4f4ee', '#ff5a2a', 'xrom', RU, { odo: 1 }], jiguli: [180, 20, 10, '#131415', '#e6f2dc', '#ff6d1f', 'qora', RU, { kvadrat: 1, odo: 1 }],
  aleko: [180, 20, 10, '#17191b', '#f3f3ee', '#ff5b2e', 'qora', RU, { kvadrat: 1, odo: 1 }], devyatka: [180, 20, 10, '#121416', '#eef4e6', '#ff4d2a', 'qora', RU, { odo: 1 }], desyatka: [200, 20, 10, '#101318', '#c9f2d2', '#ff4b2f', 'qora', RU, { odo: 1 }], niva: [160, 20, 10, '#131415', '#f0f0ea', '#ff5a2a', 'xrom', RU, { odo: 1 }], volga: [200, 20, 10, '#141618', '#d8f0c8', '#ff5030', 'xrom', RU, { odo: 1 }],
  tiko: [160, 20, 10, '#151617', '#ffffff', '#ff6a2a', 'qora', EN, { odo: 1 }], damas: [140, 20, 10, '#151617', '#ffffff', '#ff6a2a', 'qora', EN, { odo: 1 }], matiz: [180, 20, 10, '#1d2126', '#ffffff', '#ff5a26', 'qora', EN, { odo: 1 }],
  neksiya: [220, 20, 10, '#111214', '#ffffff', '#ff5a26', 'qora', EN, { odo: 1 }], neksiya2: [220, 20, 10, '#13161c', '#ffffff', '#ff3d2e', 'xrom', EN, { odo: 1 }], lasetti: [220, 20, 10, '#0f1218', '#dcecff', '#ff3a2e', 'xrom', EN, { odo: 1 }], jentra: [220, 20, 10, '#0f1218', '#cfe6ff', '#ff3a2e', 'xrom', EN, { nur: '#5ea8ff' }], malibu: [240, 40, 10, '#0b0e13', '#ffffff', '#ff3427', 'xrom', EN, { raqam: 1, nur: '#7cc4ff' }],
  eski: 'lot', chilonzor: 'lot', metro: 'lcd', yumaloq: 'lcd', kobalt: 'lcdK'
}
const TENG = { tram: 'rvz', tramk: 'rvz', yashil: 'tatra' }
const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']
function yetti(g, n, x, y, w, h, yon, och) { // yetti bo'lakli raqam
  const t = w * .17, B = { a: [x + t, y, w - 2 * t, t], d: [x + t, y + h - t, w - 2 * t, t], g: [x + t, y + h / 2 - t / 2, w - 2 * t, t], f: [x, y + t, t, h / 2 - t * 1.2], b: [x + w - t, y + t, t, h / 2 - t * 1.2], e: [x, y + h / 2 + t * .2, t, h / 2 - t * 1.2], c: [x + w - t, y + h / 2 + t * .2, t, h / 2 - t * 1.2] }
  for (const k in B) { const on = n != null && SEG[n].includes(k); g.fillStyle = on ? yon : och; g.shadowColor = yon; g.shadowBlur = on ? 9 : 0; g.beginPath(); g.roundRect(...B[k], t * .35); g.fill() } g.shadowBlur = 0
}
function gardish(g, tur, kv) {
  const G = g.createLinearGradient(20, 10, 220, 230), R = { xrom: ['#ffffff', '#8b9196', '#eef0f1', '#565b60'], mis: ['#f7e3ac', '#94713a', '#e9cd8c', '#5f4620'], qora: ['#5a5e63', '#1c1e20', '#3d4145', '#0b0c0d'] }[tur]; R.forEach((c, i) => G.addColorStop(i / 3, c)); g.fillStyle = G; g.beginPath(); kv ? g.roundRect(4, 4, 232, 232, 34) : g.arc(120, 120, 116, 0, 7); g.fill()
}
function yuza(q) {
  const [max, qad, may, yuz, raq, , rim, bir, o] = q, c = document.createElement('canvas'); c.width = c.height = 240; const g = c.getContext('2d'); gardish(g, rim, o.kvadrat)
  if (o.kvadrat) { g.fillStyle = '#0b0c0d'; g.beginPath(); g.roundRect(13, 13, 214, 214, 26); g.fill() }
  const Y = g.createRadialGradient(100, 80, 10, 120, 120, 110); Y.addColorStop(0, yuz); Y.addColorStop(1, o.oq || '#050607'); g.fillStyle = Y; g.beginPath(); g.arc(120, 120, 103, 0, 7); g.fill(); if (o.nur) { g.shadowColor = o.nur; g.shadowBlur = 7 }
  g.strokeStyle = g.fillStyle = raq; g.lineCap = 'butt'; g.textAlign = 'center'; g.textBaseline = 'middle'; const soni = max / qad, katta = soni > 9 ? 16 : soni > 7 ? 18 : 23, rr = soni > 7 ? 69 : 65; g.font = `700 ${katta}px ${o.shrift || SAN}`
  for (let v = 0; v <= max; v += may) { const a = CHAP + YOY * v / max, k = v % qad === 0, r = k ? 82 : 90; g.lineWidth = k ? 4 : 2; g.beginPath(); g.moveTo(120 + Math.cos(a) * r, 120 + Math.sin(a) * r); g.lineTo(120 + Math.cos(a) * 99, 120 + Math.sin(a) * 99); g.stroke(); if (k) g.fillText(v, 120 + Math.cos(a) * rr, 120 + Math.sin(a) * rr) }
  g.font = `400 16px ${o.shrift || SAN}`; g.fillText(bir, 120, o.raqam || o.odo ? 154 : 178); g.shadowBlur = 0
  if (o.odo) { g.fillStyle = '#000'; g.fillRect(79, 184, 82, 22); g.font = `700 16px ${SAN}`; [...'048317'].forEach((s, i) => { g.fillStyle = i > 4 ? '#f1efe6' : '#1d1f21'; g.fillRect(81 + i * 13.2, 186, 12, 18); g.fillStyle = i > 4 ? '#b3231c' : '#f1efe6'; g.fillText(s, 87 + i * 13.2, 196) }) }
  return c
}
const yuzlar = {}, strelka = (g, q, v) => { g.save(); g.translate(120, 120); g.rotate(CHAP + YOY * Math.min(1.02, v / q[0])); g.shadowColor = '#000a'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = q[5]; g.beginPath(); g.moveTo(-24, -4.5); g.lineTo(60, -3); g.lineTo(92, 0); g.lineTo(60, 3); g.lineTo(-24, 4.5); g.closePath(); g.fill(); g.restore(); const B = g.createRadialGradient(114, 113, 2, 120, 120, 15); B.addColorStop(0, '#7d8286'); B.addColorStop(1, '#121314'); g.fillStyle = B; g.beginPath(); g.arc(120, 120, 14, 0, 7); g.fill() }
// pultdagi dumaloq dachchik: k - transport kaliti, d - diametri
export function soat(g, k, x, y, d, v) { const q = Q[k]; g.save(); g.translate(x - d / 2, y - d / 2); g.scale(d / 240, d / 240); g.drawImage(yuzlar[k] ||= yuza(q), 0, 0); strelka(g, q, v); g.restore() }
export class Dachchik {
  constructor(c) { this.c = c; this.g = c.getContext('2d'); this.v = 0; this.k = null; this.oxir = '' }
  // tur - transport kaliti, v - km/soat, lim - ruxsat etilgan tezlik (metro), ortiq - tezlik oshgan
  chiz(tur, v, { lim = 60, ortiq = false, gaz = false, tormoz = false, eshik = 0 } = {}) {
    const k = Q[tur] ? tur : TENG[tur] || 'bus', q = Q[k], c = this.c, g = this.g; if (k !== this.k) { this.k = k; this.v = v; this.oxir = ''; c.width = 240; c.height = typeof q === 'string' ? q === 'lot' ? 176 : q[0] === 'e' ? 178 : 150 : 240; c.dataset.tur = k }
    this.v += (v - this.v) * .22; if (Math.abs(this.v - v) < .1) this.v = v; const n = Math.min(199, Math.round(this.v)), iz = (typeof q === 'string' && q !== 'uch' ? n : this.v.toFixed(1)) + '|' + lim + ortiq + gaz + tormoz + (eshik > .05); if (iz === this.oxir) return; this.oxir = iz; c.setAttribute('aria-label', `Tezlik ${n} km/soat`)
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 240, 240)
    if (typeof q === 'string') return this[q](g, n, lim, ortiq, gaz, tormoz, eshik)
    g.drawImage(yuzlar[k] ||= yuza(q), 0, 0); const [, , , , raq, , , , o] = q
    if (o.raqam) { g.fillStyle = raq; g.font = `700 34px ${SAN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 120, 194) }
    strelka(g, q, this.v)
    const S = g.createLinearGradient(60, 20, 120, 130); S.addColorStop(0, '#ffffff38'); S.addColorStop(1, '#ffffff00'); g.fillStyle = S; g.beginPath(); g.ellipse(104, 74, 78, 50, -.5, 0, 7); g.fill() // shisha aksi
    if (ortiq) { g.strokeStyle = '#ff3b30'; g.lineWidth = 7; g.beginPath(); g.arc(120, 120, 106, 0, 7); g.stroke() }
  }
  quti(g, h, r = 16) { const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#4a4f54'); G.addColorStop(1, '#1b1e21'); g.fillStyle = G; g.beginPath(); g.roundRect(2, 2, 236, h - 4, r); g.fill(); g.fillStyle = '#0a0c0d'; g.beginPath(); g.roundRect(11, 11, 218, h - 22, r * .6); g.fill() }
  lot(g, n, lim, _, gaz, tormoz) { // 81-717: ikki xonali raqam, pastida ruxsat etilgan tezlik chiroqlari
    this.quti(g, 176); n = Math.min(99, n); yetti(g, n > 9 ? n / 10 | 0 : null, 74, 24, 40, 76, '#5dff7c', '#12301a'); yetti(g, n % 10, 126, 24, 40, 76, '#5dff7c', '#12301a'); g.font = `700 13px ${SAN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#aab2b6'; g.fillText(RU, 197, 92)
    for (const [x, t, on, r] of [[40, 'ЛСТ', tormoz && n > 0, '#ffc83a'], [197, 'ЛВД', gaz, '#5dff7c']]) { g.fillStyle = on ? r : '#262b2e'; g.beginPath(); g.roundRect(x - 20, 28, 40, 24, 4); g.fill(); g.fillStyle = on ? '#101010' : '#7b8387'; g.fillText(t, x, 41) }
    ;[[0, '#ff4b3a'], [40, '#ffc83a'], [60, '#ffc83a'], [70, '#5dff7c'], [80, '#5dff7c']].forEach(([s, r], i) => { const x = 20 + i * 41, on = s === lim; g.shadowColor = r; g.shadowBlur = on ? 12 : 0; g.fillStyle = on ? r : r + '26'; g.beginPath(); g.roundRect(x, 118, 36, 34, 5); g.fill(); g.shadowBlur = 0; g.fillStyle = on ? '#0c0f0c' : '#8d9599'; g.font = `700 18px ${SAN}`; g.fillText(s, x + 18, 136) })
  }
  ekran(g, n, lim, ortiq, gaz, tormoz, eshik) { this.quti(g, 178, 12); ekran71(g, 11, 13, 218, { v: this.v, gaz, tormoz, eshik, tur: this.k }) } // 71-412 suratidagi ekran
  ekV(g, n, lim, ortiq, gaz, tormoz) { this.quti(g, 178, 12); ekranV(g, 11, 13, 218, { v: this.v, gaz, tormoz }) } // uch ekranli pultning o'rtadagisi
  uch(g, n, lim, ortiq, gaz, tormoz) { uchlik(g, 2, 2, 236, 146, { v: this.v, gaz, tormoz, tur: this.k }) } // Tatra: A, км/ч, V
  lcd(g, n, lim) { // yangi poyezd: rangli ekran
    this.quti(g, 150); g.fillStyle = '#0d2036'; g.beginPath(); g.roundRect(14, 14, 212, 122, 7); g.fill(); g.lineCap = 'butt'; for (const [a, b, r] of [[0, 1, '#24405e'], [0, Math.min(1, this.v / 80), n > lim + 3 ? '#ff5548' : '#4fc3ff']]) { g.strokeStyle = r; g.lineWidth = 13; g.beginPath(); g.arc(120, 124, 88, Math.PI * (1 + a), Math.PI * (1 + Math.max(.001, b))); g.stroke() }
    const a = Math.PI * (1 + Math.min(1, lim / 80)); g.strokeStyle = '#ffcf4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(120 + Math.cos(a) * 78, 124 + Math.sin(a) * 78); g.lineTo(120 + Math.cos(a) * 99, 124 + Math.sin(a) * 99); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 54px ${SAN}`; g.fillText(n, 120, 94); g.font = `400 16px ${SAN}`; g.fillStyle = '#a9c9e6'; g.fillText(EN, 120, 126)
  }
  lcdK(g, n, lim, ortiq) { // Kobalt: raqamli tezlik ekrani
    this.quti(g, 150, 30); const r = ortiq ? '#ff6a5c' : '#9fe2ff', o = '#10222c'; if (n > 99) yetti(g, 1, 22, 34, 44, 80, r, o); yetti(g, n > 9 ? (n / 10 | 0) % 10 : null, 76, 34, 44, 80, r, o); yetti(g, n % 10, 130, 34, 44, 80, r, o); g.fillStyle = r; g.font = `700 17px ${SAN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EN, 201, 104)
  }
}
