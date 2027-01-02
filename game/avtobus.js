// Ko'cha oqimidagi avtobuslar, haqiqiy suratlar bo'yicha (kun.uz, 2022): yashil-oq MAN, oq-to'q sariq 190-yo'nalish, oq kichik SamAuto; kun.uz, spot.uz va gazeta.uz suratlari: kumush-qora Yutong elektrobusi, yashil Conecto va klassik yashil-oq O405. Belgisiz.
// Kuzov yaxlit silliq sirt, bo'yog'i va oynalari metrda chiziladi (o'ng, chap, old, orqa), g'ildirak o'yiqlari chinakam teshik. Oldi -Z da.
import * as T from './vendor/three.module.min.js'
import { Build, canvas, tex, patch, sifat } from './real.js'
const HP = Math.PI / 2, TUN = '#14181b', REZ = '#0c0e10'
export const AVTOBUS = {
  man: { L: 11.9, W: 2.5, H: 2.98, r: .34, R: .48, oq: [-3.25, 2.62], esh: [[-5.32, -4.2], [-.95, .35], [3.62, 4.8]], bel: 1.42, tepa: 2.62, rang: '#62b52a', tom: '#6cc030', gaz: 1, yoz: 'CHORSU', no: '01 740 TBA' },
  saz: { L: 10.3, W: 2.42, H: 2.92, r: .3, R: .46, oq: [-2.72, 2.35], esh: [[-4.66, -3.6], [-.55, .7]], bel: 1.4, tepa: 2.6, rang: '#e9e9e4', tom: '#e6e6e0', yoz: '190', yoz2: 'MASHINASOZLAR METROSI', no: '01 814 YHA' },
  kichik: { L: 7.3, W: 2.24, H: 2.82, r: .36, R: .41, oq: [-1.98, 1.72], esh: [[-3.2, -2.52], [.18, 1.02]], bel: 1.4, tepa: 2.42, rang: '#e4e6e5', tom: '#dfe1e0', yoz: 'VOKZAL', no: '01 312 SBA' },
  yutong: { L: 12, W: 2.52, H: 3.02, r: .34, R: .48, oq: [-3.3, 2.6], esh: [[-5.36, -4.24], [-.95, .4], [3.6, 4.8]], bel: 1.3, tepa: 2.62, rang: '#c3c9cd', tom: '#e3e7e8', batareya: 1, yoz: '51', yoz2: 'YANGI O‘ZBEKISTON', no: '01 226 YUA' },
  konekto: { L: 11.8, W: 2.5, H: 2.94, r: .28, R: .48, oq: [-3.2, 2.6], esh: [[-5.26, -4.14], [-.95, .35], [3.6, 4.78]], bel: 1.32, tepa: 2.56, rang: '#2fae3c', tom: '#34b542', yoz: '38', yoz2: 'OYBEK METROSI', no: '01 452 MAA' },
  o405: { L: 11.4, W: 2.46, H: 2.9, r: .16, R: .48, oq: [-3.0, 2.72], esh: [[-5.2, -4.02], [.1, 1.34]], bel: 1.42, tepa: 2.42, rang: '#5aa32c', tom: '#62ab33', yoz: '67', yoz2: 'CHILONZOR', no: '01 405 BAA' },
  bohdan: { L: 7.2, W: 2.36, H: 2.6 } // tayyor model (bohdan.js), fayli kelgach oqimga qo'shiladi
}
export const AVTOLAR = ['konekto', 'o405', 'kichik'] // 2009-yilgi yo'nalishlarda yurganlari; yutong, man va saz keyingi yillarniki
let boh = null, yuk
export const bohdanYukla = () => yuk ||= import('./bohdan.js').then(async ({ M }) => {
  const o = (s, C) => { const b = atob(s), a = Uint8Array.from(b, c => c.charCodeAt(0)); return new C(a.buffer) }, rasm = async (s, rang) => { const im = new Image(); im.src = s; await im.decode(); const x = new T.Texture(im); x.flipY = false; x.anisotropy = 8; if (rang) x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; return x }, [map, r] = await Promise.all([rasm(M.rang, 1), rasm(M.orm)])
  const g = new T.BufferGeometry(), p = Float32Array.from(o(M.p, Int16Array), v => v * M.q / 32767); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(o(M.n, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(o(M.u, Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(o(M.i, Uint16Array), 1))
  boh = [g, patch(new T.MeshStandardMaterial({ map, roughnessMap: r, roughness: 1, metalness: 0, side: T.DoubleSide, envMapIntensity: 1.5 }))]; AVTOLAR.push('bohdan')
}).catch(() => { yuk = null })
const PAST = .3, kesh = {}
// sirtga chizish: x - metr, y - yerdan balandlik
function sirt(g, w, x0, k, H1, fn) { g.save(); g.setTransform(k, 0, 0, -k, -x0 * k, H1 * k); fn(); g.restore() }
function qurol(g, sil) { // sil: yaltiroqlik xaritasi (yashil kanal: 0 - oynadek silliq)
  const ikki = (c, s, fn) => { g.fillStyle = c; fn(g); g.fill(); sil.fillStyle = `rgb(0,${s * 255 | 0},0)`; fn(sil); sil.fill() }
  const f = (P, c, s = .34) => ikki(c, s, q => { q.beginPath(); P.forEach((p, i) => p.length > 2 ? q.quadraticCurveTo(...p) : q[i ? 'lineTo' : 'moveTo'](...p)); q.closePath() }), qut = (x0, y0, x1, y1, c, r = 0, s = .34) => ikki(c, s, q => { q.beginPath(); q.roundRect(Math.min(x0, x1), y0, Math.abs(x1 - x0), y1 - y0, r) }), dum = (x, y, a, c, s = .2) => ikki(c, s, q => { q.beginPath(); q.arc(x, y, a, 0, 7) })
  const oyna = (x0, y0, x1, y1, r = .06) => { const a = Math.min(x0, x1), b = Math.max(x0, x1); qut(a, y0, b, y1, REZ, r, .7); const u = g.createLinearGradient(0, y1, 0, y0); u.addColorStop(0, '#0b0f12'); u.addColorStop(.45, '#1c262b'); u.addColorStop(1, '#2b363b'); qut(a + .025, y0 + .025, b - .025, y1 - .025, u, r * .7, .05); g.save(); g.beginPath(); g.roundRect(a + .025, y0 + .025, b - a - .05, y1 - y0 - .05, r * .7); g.clip() // ichkarida o'rindiq suyanchiqlari va tutqichlar xira ko'rinadi
    g.fillStyle = '#39464c'; for (let x = Math.ceil(a / .78) * .78; x < b; x += .78) { g.beginPath(); g.roundRect(x, y0 - .1, .4, .42, .1); g.fill() } g.fillStyle = '#8a7a3e88'; for (let x = Math.ceil(a / 1.56) * 1.56; x < b; x += 1.56) g.fillRect(x + .5, y0, .022, y1 - y0); g.fillStyle = '#c9d6d822'; g.fillRect(a, y1 - .16, b - a, .03); g.restore() }
  const yozuv = (t, x, y, h, c, w, font = '700') => { g.save(); g.translate(x, y); g.scale(-1, -1); g.scale(-1, 1); g.fillStyle = c; g.font = `${font} ${h}px "PT Sans", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0, w); g.restore() }
  const chiz = (P, c, w) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.strokeStyle = c; g.lineWidth = w; g.stroke() }
  return { f, qut, dum, oyna, yozuv, chiz, g }
}
const L_ = (C, k) => C.L * k
// yon tomon. s: 1 - o'ng (eshikli). z - bo'ylama, oldi manfiy
function yonChiz(q, t, C, s) {
  const a = -C.L / 2, b = C.L / 2, B = C.bel, U = C.tepa, D = s > 0 ? C.esh : []; q.qut(a, 0, b, C.H, C.rang)
  if (t === 'man') { q.qut(a, B - .06, b, C.H, '#1a1e21', 0, .16); q.qut(a, U + .06, b, C.H, C.rang); q.f([[a, .2], [a + 1.35, .2], [a + 3.1, B - .06], [a, B - .06]], '#e9ebe6'); q.f([[a, .2], [a + 1.35, .2], [a + 1.75, .62], [a, .62]], C.rang) } // oq qiya bo'lak old tomonda
  if (t === 'saz') { q.f([[a, .2], [a + 3.1, .2], [a + 1.5, B - .05], [a, B - .05]], '#d9711f'); q.f([[b, .2], [b - 2.4, .2], [b - .9, B - .05], [b, B - .05]], '#d9711f'); q.qut(a, B - .05, b, U + .05, '#1b1f22', 0, .18) }
  if (t === 'kichik') { q.qut(a, .3, b, .44, '#6f7679'); q.chiz([[a, 1.1], [b, 1.1]], '#a9afb0', .014) }
  if (t === 'yutong') { q.qut(a + .5, .56, b - .75, C.H - .3, '#15191c', .14, .13); for (const [y, w] of [[C.H - .23, .06], [C.H - .36, .022]]) q.chiz([[a + .3, y], [b - .8, y]], '#19b061', w); const m = a + L_(C, .37); q.chiz([[a + .6, .74], [m, .74], [m - .16, 1.16], [b - 1.9, 1.16]], '#19b061', .04); for (let i = 0; i < 4; i++) q.chiz([[b - 4.4 + i * .1, 1.09 - i * .06], [b - 2.1 - i * .28, 1.09 - i * .06]], '#19b061', .022) }
  if (t === 'konekto') { q.f([[a, .2], [a + 2.1, .2], [a + 4.3, B - .05], [a + 1.7, B - .05], [a, .95]], '#eceee9'); q.qut(a, B - .05, b, U + .05, '#161b1d', 0, .16); q.f([[b - 2.6, U + .05], [b - 1.5, U + .05], [b - .9, C.H], [b - 2, C.H]], '#eceee9') }
  if (t === 'o405') { q.f([[a, .2], [a + 1.4, .2], [a + 3.1, B - .04], [a + 1.6, B - .04], [a, .8]], '#e9e9e2'); q.f([[a + 1.9, U + .05], [a + 3.3, U + .05], [a + 3.8, C.H], [a + 2.4, C.H]], '#e9e9e2'); q.qut(a + .1, B - .05, b - .12, U + .05, '#1d2123', .03, .3); for (const y of [.62, .98]) q.chiz([[a, y], [b, y]], '#00000030', .012) }
  if (t !== 'yutong') q.qut(a, 0, b, .36, '#22262a', 0, .8)
  const ch = [a + .12]; for (const [x, y] of D) ch.push(x - .06, y + .06); ch.push(b - .2)
  for (let i = 0; i < ch.length; i += 2) { const x0 = ch[i], x1 = ch[i + 1], w = x1 - x0; if (w < .35) continue; const n = Math.max(1, Math.round(w / (t === 'kichik' ? 1.18 : 1.42))); for (let j = 0; j < n; j++) { const p = x0 + j * w / n, e = p + w / n, g = t === 'kichik' ? .055 : .018; q.oyna(p + g, B, e - g, U, t === 'kichik' ? .1 : .05); if (w / n > .8 && t !== 'yutong') q.chiz([[p + g + .03, U - .3], [e - g - .03, U - .3]], '#05070888', .022) } }
  for (const [x, y] of D) { const m = (x + y) / 2; q.qut(x - .03, .34, y + .03, U + .06, REZ, .04, .5); for (const [p, e] of [[x, m - .01], [m + .01, y]]) { q.oyna(p, .42, e, U, .05); q.chiz([[(p + e) / 2 + .12, .95], [(p + e) / 2 + .12, 1.75]], '#c9a53a', .028) } }
  // lyuk va panel tirqishlari, yon gabarit chiroqlari
  for (let x = a + 1.2; x < b; x += 1.42) if (!D.some(d => x > d[0] - .1 && x < d[1] + .1)) q.chiz([[x, .38], [x, B - .07]], '#00000038', .01); q.chiz([[a, B - .07], [b, B - .07]], '#00000055', .012); for (let x = a + 1; x < b - .6; x += 2.05) q.qut(x, .56, x + .1, .6, '#e08a1e', .01)
  if (t === 'yutong') for (const z of C.oq) { q.dum(z, C.R + .04, C.R + .2, '#c9ced1', .3) }
  if (t === 'man') for (let i = 0; i < 9; i++) q.qut(b - .75, .7 + i * .17, b - .22, .76 + i * .17, '#3f7a1c', .01)
  for (const z of C.oq) { q.dum(z, C.R + .02, C.R + .13, '#101214', .9); for (const g of [q.g]) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(z, C.R + .02, C.R + .085, 0, 7); g.fill(); g.fillRect(z - C.R - .085, 0, 2 * C.R + .17, C.R); g.globalCompositeOperation = 'source-over' } }
}
function oldChiz(q, t, C) { // y0 markazda, x - yoyilgan masofa
  const w = C.W / 2 + .16, B = t === 'kichik' ? 1.3 : 1.12; q.qut(-9, 0, 9, C.H, C.rang)
  if (t !== 'kichik') { q.qut(-w, B - .05, w, C.H, '#14181b', .16, .14); if (t === 'man') q.qut(-9, C.H - .14, 9, C.H, C.rang) }
  if (t === 'man') { q.f([[-9, B - .04], [9, B - .04], [9, .62], [-9, .62]], '#e9ebe6'); q.f([[-.95, B - .02], [.95, B - .02], [.8, B - .22, 0, B - .24], [-.8, B - .22, -.95, B - .02]], TUN, .2); q.chiz([[-.5, .72], [.5, .72]], '#9aa0a3', .014) }
  if (t === 'yutong') { q.qut(-w + .02, .56, w - .02, C.H - .1, '#0f1316', .24, .12); q.chiz([[-.78, .98], [-.5, .84], [.5, .84], [.78, .98]], '#c8cfd2', .02) }
  if (t === 'konekto') { q.f([[-9, B - .05], [-.25, B - .05], [.2, .62], [-9, .62]], '#eceee9'); q.chiz([[-.62, B - .16], [.62, B - .16]], '#00000040', .012) }
  if (t === 'o405') { q.f([[-9, B - .06], [9, B - .06], [9, .74], [-9, .74]], '#e9e9e2'); for (let i = 0; i < 4; i++) q.qut(-.5, .84 + i * .045, .5, .862 + i * .045, '#3a4043', .008); q.qut(-9, C.H - .5, 9, C.H, C.rang) }
  if (t === 'saz') { for (const s of [-1, 1]) q.f([[s * 9, B + .04], [s * .78, B + .04], [s * .62, .74], [s * .74, .3], [s * 9, .3]], '#d9711f'); q.f([[-.62, .86], [.62, .86], [.52, .5], [-.52, .5]], '#d7d9d4') }
  // peshoyna: ichi qorong'i, haydovchi va rul xira ko'rinadi
  q.oyna(-w + .1, B, w - .1, C.H - (t === 'kichik' ? .52 : .46), .12); { const g = q.g, x = .62; g.fillStyle = '#4b5358'; g.beginPath(); g.ellipse(x, B + .3, .25, .34, 0, 0, 7); g.fill(); g.fillStyle = '#9a7660'; g.beginPath(); g.ellipse(x, B + .72, .1, .135, 0, 0, 7); g.fill(); g.fillStyle = '#15110e'; g.beginPath(); g.ellipse(x, B + .8, .108, .08, 0, 0, 7); g.fill(); g.strokeStyle = '#0c0d0e'; g.lineWidth = .035; g.beginPath(); g.ellipse(x, B + .16, .24, .1, 0, 0, 7); g.stroke(); const u = g.createLinearGradient(-w, C.H, w, B); u.addColorStop(.2, '#ffffff00'); u.addColorStop(.45, '#dfeaee2e'); u.addColorStop(.52, '#ffffff08'); u.addColorStop(.7, '#ffffff00'); g.fillStyle = u; g.fillRect(-w + .13, B + .03, 2 * w - .26, C.H - B - .5) }
  for (const s of [-1, 1]) { q.chiz([[s * .1, B + .02], [s * .1 + .62, B + .12]], '#050607', .03); q.chiz([[s * .1 + .2, B + .1], [s * .1 + .74, B + .5]], '#050607', .018) }
  // yo'nalish taxtasi: chiroqli
  const y = C.H - (t === 'kichik' ? .37 : .29); q.qut(-.86, y - .13, .86, y + .13, '#08090a', .03, .2); 
  for (const s of [-1, 1]) {
    if (t === 'man') { q.f([[s * .74, .8], [s * 1.28, .9], [s * 1.34, .68], [s * .8, .64]], '#262b2f', .2); q.dum(s * .92, .745, .062, '#f3f6f6'); q.dum(s * 1.09, .765, .062, '#e6ecee'); q.dum(s * 1.24, .785, .042, '#e08a2a') }
    if (t === 'saz') { q.f([[s * .74, .98], [s * 1.34, 1.02], [s * 1.34, .74], [s * .8, .7]], '#15181a', .2); for (const [x, y, r] of [[.9, .85, .07], [1.08, .87, .07], [1.24, .885, .045]]) { q.dum(s * x, y, r, '#8c959a'); q.dum(s * x, y, r * .7, '#eef2f3') } q.dum(s * 1.02, .48, .055, '#dfe4e5') }
    if (t === 'yutong') { q.f([[s * .72, .82], [s * 1.3, .98], [s * 1.36, .66], [s * .8, .6]], '#0a0c0e', .1); for (const [x, y] of [[.92, .78], [1.1, .83], [.94, .68], [1.12, .73]]) { q.dum(s * x, y, .05, '#6f787d'); q.dum(s * x, y, .036, '#f5f8f8') } q.chiz([[s * .78, .6], [s * 1.34, .66]], '#e9f0f1', .02) }
    if (t === 'konekto') { q.f([[s * .74, .86], [s * 1.3, .94], [s * 1.34, .7], [s * .84, .66]], '#20262a', .15); q.dum(s * .95, .77, .07, '#f4f7f7'); q.dum(s * 1.12, .79, .06, '#e6ecee'); q.dum(s * 1.26, .81, .04, '#e08a2a'); q.dum(s * .98, .47, .05, '#dfe4e5') }
    if (t === 'o405') { q.qut(s * .68, .5, s * 1.16, .7, '#7f888c', .02, .15); q.dum(s * .81, .6, .082, '#eef2f3'); q.dum(s * 1.02, .6, .082, '#e4eaec'); q.qut(s * 1.18, .5, s * 1.32, .7, '#d9801f', .02) }
    if (t === 'kichik') { q.qut(s * .7, .66, s * 1.12, .92, '#7f888c', .06, .15); q.dum(s * .82, .79, .095, '#eef2f3'); q.dum(s * 1.01, .79, .08, '#dfe6e8'); q.qut(s * 1.15, .68, s * 1.24, .9, '#d9801f', .03) }
  }
  if (t === 'kichik') { for (let i = 0; i < 4; i++) q.qut(-.46, .98 + i * .06, .46, 1.015 + i * .06, '#30363a', .012); q.qut(-9, .3, 9, .56, '#d5d8d7'); q.chiz([[-9, .57], [9, .57]], '#00000055', .012) } else if (t !== 'yutong') q.qut(-9, 0, 9, .36, '#2a2e31', 0, .8)
  q.qut(-.27, .42, .27, .54, '#e6e6e1', .012); q.yozuv(C.no, 0, .478, .095, '#14171a', .5)
}
function orqaChiz(q, t, C) {
  const w = C.W / 2 + .1; q.qut(-9, 0, 9, C.H, C.rang); if (t === 'man') q.qut(-9, 1.36, 9, 2.7, '#1a1e21', 0, .2); if (t === 'yutong') { q.qut(-w + .08, .7, w - .08, C.H - .16, '#14181b', .16, .14); q.chiz([[-w + .2, 1.5], [w - .2, 1.5]], '#19b061', .03) } if (t === 'konekto') q.f([[9, 1.4], [.1, 1.4], [.7, .4], [9, .4]], '#eceee9'); if (t === 'o405') q.f([[-9, 1.45], [-.3, 1.45], [-.7, .4], [-9, .4]], '#e9e9e2'); if (t === 'saz') for (const s of [-1, 1]) q.f([[s * 9, 1.35], [s * .9, 1.35], [s * .75, .3], [s * 9, .3]], '#d9711f')
  q.oyna(-w + .22, 1.62, w - .22, 2.52, .1); q.qut(-.92, .62, .92, 1.36, '#00000022', .04); for (let i = 0; i < 6; i++) q.qut(-.62, .74 + i * .085, .62, .775 + i * .085, '#24292c', .01); q.qut(-.32, 2.58, .32, 2.74, '#08090a', .02);
  for (const s of [-1, 1]) for (const [y, c] of [[.74, '#a3151a'], [.92, '#c9701c'], [1.1, '#a3151a'], [1.26, '#d8d2cf']]) { q.dum(s * 1.12, y, .078, '#2a0c0e'); q.dum(s * 1.12, y, .066, c) } q.qut(-9, 0, 9, .4, '#262a2d', 0, .8); q.qut(-.27, .46, .27, .58, '#e6e6e1', .012); q.yozuv(C.no, 0, .518, .095, '#14171a', .5)
}
const mat = (w, h, k, x0, H1, fn) => { const [c, g] = canvas(Math.round(w * k), Math.round(h * k)), [d, s] = canvas(c.width, c.height); s.setTransform(k, 0, 0, -k, -x0 * k, H1 * k); sirt(g, w, x0, k, H1, () => fn(qurol(g, s))); const m = tex(c), r = new T.CanvasTexture(d); for (const e of [m, r]) { e.wrapS = e.wrapT = T.ClampToEdgeWrapping } m.anisotropy = 8; return patch(new T.MeshStandardMaterial({ map: m, roughnessMap: r, roughness: 1, metalness: 0, alphaTest: .5, envMapIntensity: 1.5 })) }
function gildirak(k, R, x, z, s) { k.cyl('matte', x, R, z, R, R, .28, '#17181a', { rz: HP, seg: 22 }); k.cyl('metal', x + s * .125, R, z, R * .62, R * .62, .04, '#a9aeb0', { rz: HP, seg: 20 }); k.cyl('matte', x + s * .135, R, z, R * .5, R * .5, .03, '#5d6467', { rz: HP, seg: 20 }); k.cyl('metal', x + s * .16, R, z, R * .2, R * .24, .07, '#c3c7c9', { rz: HP, seg: 12 }); for (let i = 0; i < 8; i++) { const a = i * HP / 2; k.cyl('metal', x + s * .155, R + Math.cos(a) * R * .37, z + Math.sin(a) * R * .37, .022, .022, .03, '#d3d6d7', { rz: HP, seg: 6 }) } }
export function avtobus(t) {
  if (t === 'bohdan') { const G = new T.Group(), m = new T.Mesh(...boh); m.castShadow = m.receiveShadow = true; G.add(m); return G }
  const key = t + sifat.q; if (kesh[key]) return kesh[key].make()
  const C = AVTOBUS[t], { L, W, H, r } = C, k = kesh[key] = new Build(), past = sifat.q < 1, px = past ? 80 : 150, w2 = W / 2, l2 = L / 2, YB = H - .3, yoy = r * HP, ol = W - 2 * r + 2 * yoy
  const ich = y => y < YB ? .035 * Math.max(0, (y - 1.4) / (YB - 1.4)) ** 2 : .035 + .24 * (1 - Math.sqrt(Math.max(0, 1 - ((y - YB) / (H - YB)) ** 2))), Y = [PAST, .8, 1.4, 1.9, 2.3, YB, ...[.3, .55, .75, .9, 1].map(q => YB + (H - YB) * q)]
  // yuza: u bo'ylab nuqta va tashqi normal, balandlikda ichkariga egiladi
  const parda = (N, nuq, m, uvX, teskari) => { const p = [], uv = [], ix = [], n = Y.length; for (let i = 0; i <= N; i++) for (const y of Y) { const [x, z, nx, nz] = nuq(i / N), d = ich(y); p.push(x - nx * d, y, z - nz * d); uv.push(uvX(i / N), (y - 0) / H) } for (let i = 0; i < N; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; teskari ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); k.add(m, g, 0, 0, 0, '#fff') }
  const zl = L - 2 * r, ym = s => mat(zl, H, px, -zl / 2, H, q => yonChiz(q, t, C, s))
  parda(2, u => [w2, l2 - r - u * zl, 1, 0], ym(1), u => 1 - u); parda(2, u => [-w2, -l2 + r + u * zl, -1, 0], ym(-1), u => u)
  // old va orqa: burchak yoylari bilan yoyilgan
  const yuz = d => u => { let q = u * ol; const s0 = d < 0 ? 1 : -1; let x, z, nx, nz; if (q < yoy) { const a = q / r; nx = Math.cos(a); nz = Math.sin(a); x = w2 - r + r * nx; z = l2 - r + r * nz } else if (q < yoy + W - 2 * r) { nx = 0; nz = 1; x = w2 - r - (q - yoy); z = l2 } else { const a = (q - yoy - W + 2 * r) / r; nx = -Math.sin(a); nz = Math.cos(a); x = -w2 + r + r * nx; z = l2 - r + r * nz } const eg = d < 0 ? .1 * (1 - (x / w2) ** 2) : 0; return [s0 * x, d * (z + eg), s0 * nx, d * nz] }
  for (const d of [-1, 1]) parda(past ? 16 : 28, yuz(d), mat(ol, H, px * 1.4, -ol / 2, H, q => (d < 0 ? oldChiz : orqaChiz)(q, t, C)), u => u)
  // tom, gaz balloni g'ilofi yoki konditsioner, osti
  k.box('paint', 0, H - .02, 0, W - .5, .05, L - .56, C.tom); if (C.gaz) { k.add('paint', new T.CapsuleGeometry(.5, L * .42, 6, 18), 0, H + .02, -1.1, C.tom, { rx: HP, s: [1.9, 1, .62] }); k.box('matte', 0, H + .08, 3.7, 1.5, .2, 1.6, '#d8dad8') } else if (C.batareya) { k.box('paint', 0, H + .1, -2.6, 1.8, .22, 3, '#eef1f1'); k.box('paint', 0, H + .1, 1.9, 1.8, .22, 3.6, '#eef1f1'); k.box('matte', 0, H + .22, 1.9, 1.2, .03, 2.6, '#8f979a') } else k.box('matte', 0, H + .07, L * .12, 1.4, .18, 1.9, '#d3d6d5')
  k.box('matte', 0, .62, 0, W - .7, .6, L - .7, '#0b0c0d'); for (const s of [-1, 1]) { for (const z of C.oq) gildirak(k, C.R, s * (w2 - .17), z, s); const zz = -l2 - .02; k.tube('matte', [[s * (w2 - .12), H - .42, -l2 + .12], [s * (w2 + .1), H - .5, zz - .12], [s * (w2 + .16), H - .72, zz - .1]], .022, '#0d0e10', { n: 6, seg: 6 }); k.box('matte', s * (w2 + .16), H - 1.0, zz - .08, .2, .5, .11, '#101214') }
  return k.make()
}

// peshona va orqa lavhasi: yo'nalish raqami va borar joyi, chiroqli harflar bilan
const LV = new Map(); let LP
export function lavha(no, nom) {
  const key = no + nom; if (LV.has(key)) return LV.get(key); const [c, g] = canvas(512, 80); g.fillStyle = '#08090a'; g.fillRect(0, 0, 512, 80); g.fillStyle = '#ffb02a'; g.textBaseline = 'middle'; g.font = '700 66px "PT Sans", Arial, sans-serif'; g.fillText(no, 12, 43); const x = 12 + g.measureText(no).width + 22; g.font = '700 40px "PT Sans", Arial, sans-serif'; g.fillText(nom, x, 43, 500 - x)
  g.fillStyle = '#08090a55'; for (let i = 0; i < 512; i += 5) g.fillRect(i, 0, 1.4, 80); for (let i = 0; i < 80; i += 5) g.fillRect(0, i, 512, 1.4); const m = new T.MeshBasicMaterial({ map: tex(c) }); LV.set(key, m); return m
}
export function raqamla(G, t, y) {
  if (t === 'bohdan') return; for (const m of G.userData.lv || []) m.removeFromParent(); const C = AVTOBUS[t], k = t === 'kichik', h = C.H - (k ? .37 : .29); LP ||= new T.PlaneGeometry(1.7, .266)
  const A = new T.Mesh(LP, lavha(y.no, y.nom)); A.position.set(0, h, -C.L / 2 - .1 + (h > C.H - .3 ? .02 : .0)); A.rotation.y = Math.PI; const B = new T.Mesh(LP, A.material); B.position.set(0, 2.66, C.L / 2 + .012 - (2.66 > C.H - .3 ? .03 : 0)); B.scale.setScalar(.62); G.add(A, B); G.userData.lv = [A, B]
}
