// Treyler musiqasi va tovushlari: hammasi shu yerda hisoblab yasaladi, tayyor namuna yo'q.
// node musiqa.mjs chiqish.wav [toliq|kuy|tovush]: kuy - faqat musiqa, tovush - faqat portlash va qadamlar. 120 zarb/daqiqa, og'ir (yarim tezlikdagi) zarb
import fs from 'fs'
const SR = 44100, T = 60, N = SR * T, TUR = process.argv[3] || 'toliq', PI2 = Math.PI * 2
const A = new Float32Array(N), B = new Float32Array(N), RA = new Float32Array(N), RB = new Float32Array(N)
let ur = 11; const rnd = () => { ur = (ur + 0x6d2b79f5) | 0; let t = Math.imul(ur ^ ur >>> 15, 1 | ur); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 2147483648 - 1 }
const f = n => 440 * 2 ** ((n - 69) / 12)
// g - kuch, p - chap/o'ng (-1..1), r - zal aks-sadosi ulushi, e - tovush (musiqa emas)
let KU = 1 // musiqaning shu qismdagi kuchi
const qosh = (t, s, g = 1, p = 0, r = .2, e = 0) => { if (!e) g *= KU; if (TUR === 'kuy' && e || TUR === 'tovush' && !e) return; const i0 = Math.round(t * SR), l = Math.cos((p + 1) * Math.PI / 4) * g * 1.3, q = Math.sin((p + 1) * Math.PI / 4) * g * 1.3; for (let i = 0; i < s.length; i++) { const k = i0 + i; if (k < 0 || k >= N) continue; A[k] += s[i] * l; B[k] += s[i] * q; RA[k] += s[i] * l * r; RB[k] += s[i] * q * r } }
const tov = (t, s, g, p = 0, r = .3) => qosh(t, s, g, p, r, 1)
const yasa = (d, fn) => { const s = new Float32Array(d * SR | 0); for (let i = 0; i < s.length; i++) s[i] = fn(i / SR, i / s.length); return s }
const past = (s, c, c1 = c) => { let y = 0, z = 0; for (let i = 0; i < s.length; i++) { const k = typeof c === 'function' ? c(i / SR, i / s.length) : c + (c1 - c) * i / s.length, a = 1 - Math.exp(-PI2 * k / SR); y += (s[i] - y) * a; z += (y - z) * a; s[i] = z } return s }
const baland = (s, c) => { let y = 0; const a = 1 - Math.exp(-PI2 * c / SR); for (let i = 0; i < s.length; i++) { y += (s[i] - y) * a; s[i] -= y } return s }
const oraliq = (s, c, q) => { const w = 2 * Math.sin(Math.PI * c / SR), o = new Float32Array(s.length); let l = 0, b = 0; for (let i = 0; i < s.length; i++) { l += w * b; const h = s[i] - l - b / q; b += w * h; o[i] = b / q } return o }
const ovozlar = (n, d, E, k = 7, keng = .006) => { const L = Array.from({ length: k }, (_, i) => [f(n) * (1 + keng * (i / (k - 1) * 2 - 1)), Math.abs(rnd())]); return yasa(d, (t, u) => { let y = 0; for (const [F, p] of L) y += ((F * t + p) % 1) * 2 - 1; return y / k * E(t, u) }) }
// ---------------- cholg'ular
// katta nog'ora: beshta har xil teri birga uriladi
const nogora = (F = 52, d = 2) => { const L = Array.from({ length: 5 }, () => [F * (1 + rnd() * .09), Math.abs(rnd()) * .014, 2.6 + Math.abs(rnd()) * 1.4]), s = yasa(d, t => { let y = 0; for (const [q, o, k] of L) { const x = t - o; if (x > 0) y += Math.sin(PI2 * (q * x + 1.5 * (1 - Math.exp(-x * 26)))) * Math.exp(-x * k) + .35 * Math.sin(PI2 * q * 1.59 * x) * Math.exp(-x * k * 2.2) } return y / 3 }), z = past(yasa(d, t => rnd() * Math.exp(-t * 34)), 1500); return s.map((v, i) => Math.tanh((v + z[i] * 1.5) * 1.3)) }
const N1 = [nogora(), nogora(), nogora(55)], N2 = [nogora(88, 1), nogora(92, 1), nogora(84, 1)], dum = i => N1[i % 3], tak = i => N2[i % 3]
const temir = baland(past(yasa(1.4, t => { let y = rnd() * Math.exp(-t * 22) * 1.2; for (const q of [173, 287, 411, 563, 797]) y += Math.sin(PI2 * q * t) * Math.exp(-t * 7) * .22; return Math.tanh(y * 1.5) }), 3600), 120)
const doira = past(baland(yasa(.3, t => rnd() * Math.exp(-t * 42) + Math.sin(PI2 * 205 * t) * Math.exp(-t * 22) * .8), 140), 2600), shiq = past(baland(yasa(.06, t => rnd() * Math.exp(-t * 85)), 4500), 9000)
const sub = (n, d) => yasa(d, (t, u) => Math.tanh(Math.sin(PI2 * (f(n) * t + 1.2 * (1 - Math.exp(-t * 26)))) * 1.5) * Math.min(1, t * 200) * (1 - u) ** 1.3)
// bosim: treylerlarga xos past, qo'pol mis zarbi
const bosim = (n, d, k = 1) => { const s = ovozlar(n, d, () => 1, 9, .008), z = ovozlar(n + 12, d, () => 1, 7, .01), y = ovozlar(n + 7, d, () => 1, 5, .008); for (let i = 0; i < s.length; i++) s[i] = Math.tanh((s[i] + z[i] * .7 + y[i] * .4) * 2.6); past(s, t => 90 + 1500 * k * Math.min(1, t * 11) * Math.exp(-t * 1.5)); return s.map((v, i) => { const t = i / SR, u = i / s.length; return Math.tanh(v * 1.7) * Math.min(1, t * 45) * Math.min(1, (1 - u) * 2.2) }) }
// past torlar: qisqa va cho'ziq
const kesik = (n, k = 1) => { const s = ovozlar(n, .3, t => Math.min(1, t * 130) * Math.exp(-t * 11), 6, .007), z = yasa(.3, t => rnd() * Math.exp(-t * 60) * .12); for (let i = 0; i < s.length; i++) s[i] = (s[i] + z[i]) * 1.6; return past(s, t => 350 + 1500 * k * Math.exp(-t * 14)) }
const choziq = (n, d, c = 800) => past(ovozlar(n, d, (t, u) => Math.min(1, t / Math.min(1.2, d * .35)) * Math.min(1, (1 - u) * 3.5) * (1 + .1 * Math.sin(t * 31)), 8, .005), c * .6, c)
// erkaklar xori: "o" unlisi, past
const erkaklar = (n, d) => { const s = ovozlar(n, d, (t, u) => Math.min(1, t / .5) * Math.min(1, (1 - u) * 3), 9, .009), h = yasa(d, () => rnd() * .05), o = new Float32Array(s.length); for (let i = 0; i < s.length; i++) s[i] += h[i]; for (const [c, q, g] of [[430, 7, 1.7], [820, 8, 1], [2500, 9, .18]]) { const m = oraliq(s, c, q); for (let i = 0; i < o.length; i++) o[i] += m[i] * g * 2 } return o }
const guvillash = (n, d) => { const s = ovozlar(n, d, (t, u) => Math.min(1, t / 1.5) * Math.min(1, (1 - u) * 5), 9, .01); return past(s, t => 150 + 90 * Math.sin(t * .9)) }
const kotar = (d, a = 150, b = 3800) => past(baland(yasa(d, (t, u) => rnd() * u ** 3), a), a, b), teskari = d => { const s = temir.slice(0, d * SR | 0).reverse(); return past(s, 2400) }
// ---------------- tovushlar
const portlash = k => past(yasa(1.9 * k, t => Math.tanh((rnd() * Math.exp(-t * 3 / k) + Math.sin(PI2 * (40 * t + 1.2 * (1 - Math.exp(-t * 18)))) * Math.exp(-t * 3.4) * 1.3) * 2)), 2100, 110), uchish = () => past(baland(yasa(.9, (t, u) => rnd() * Math.min(1, t * 20) * (1 - u) ** 1.5), 300), 3400, 600)
const nur = d => past(yasa(d, (t, u) => Math.tanh((Math.sin(PI2 * 73 * t + 4 * Math.sin(PI2 * 41 * t)) + .6 * Math.sin(PI2 * 146.8 * t + 3 * Math.sin(PI2 * 37 * t)) + rnd() * .4) * 1.6) * Math.min(1, t * 20) * Math.min(1, (1 - u) * 6)), 1900)
const qadam = past(yasa(1.6, t => Math.tanh((rnd() * Math.exp(-t * 7) * .9 + Math.sin(PI2 * (33 * t + 1.6 * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 3.4) * 1.8) * 1.6)), 420), olov = past(yasa(.16, t => rnd() * Math.exp(-t * 32)), 2200), qurilish = past(yasa(.5, t => rnd() * Math.exp(-t * 16) + Math.sin(PI2 * 70 * t) * Math.exp(-t * 13)), 750)
const zarb = (t, g = 1) => { qosh(t, dum(0), g, -.15, .5); qosh(t + .006, dum(1), g * .8, .2, .5); qosh(t, sub(26, 2.4), g * .8, 0, .05); qosh(t, temir, g * .22, 0, .7) }
// ================ tuzilish: re minor, ohang juda kam. Kesimlar: 4.5 8 13 16.5 20 23.5 27 29.5 31.5 35 38 41.5 45 49 54
// 0-8 tong: g'uvillash, yolg'iz past tor
qosh(0, guvillash(38, 8.4), .5, -.2, .4); qosh(0, guvillash(26, 8.4), .5, .2, .2); for (const [t, n, d] of [[.8, 50, 2.6], [3, 53, 1.6], [4.5, 51, 1.8], [6, 50, 2.2]]) { qosh(t, choziq(n, d, 900), .3, -.2, .8); qosh(t, choziq(n - 12, d, 500), .24, .2, .6) } for (const t of [4.5, 6.5]) { qosh(t, dum(2), .4, 0, .8); qosh(t + .25, dum(1), .22, .2, .8) } qosh(6.9, teskari(1.1), .22, 0, .5)
// 8-13 boshliq soyasi
zarb(8, .8); qosh(8, bosim(26, 3.2), .55, 0, .4); qosh(8.4, erkaklar(38, 3.2), .3, -.3, .7); qosh(8.4, erkaklar(45, 3.2), .22, .3, .7); qosh(9.2, kotar(2.2), .4, 0, .3); for (let i = 0; i < 6; i++) tov(8.5 + i * .5, qadam, .25 + i * .06, 0, .4); zarb(11.45, 1); qosh(11.45, bosim(27, 1.7, 1.5), .75, 0, .5)
// 13-16.5 temir to'da
for (let i = 0; i < 7; i++) { const t = 13 + i * .5; tov(t, qadam, .6, i % 2 ? .2 : -.2, .3); qosh(t, dum(i), .5, 0, .3); qosh(t + .25, temir, .2, i % 2 ? .5 : -.5, .4) } for (const [t, n, d] of [[13, 26, 1.8], [15, 27, 1.4]]) qosh(t, bosim(n, d), .55, 0, .3); qosh(13, erkaklar(38, 3.3), .25, 0, .7); qosh(14.9, kotar(1.55), .5)
// 16.5-37.5 jang: og'ir zarb, torlar kesik-kesik, har 8 soniyada kuchayadi
const ildiz = [38, 38, 34, 36, 38, 38, 34, 33, 38, 39], NAQSH = [0, 0, 12, 0, 0, 10, 0, 0, 12, 0, 0, 7, 0, 8, 7, 0]
zarb(16.5, 1); KU = 1.75; for (let b = 0; b < 10; b++) { const t = 16.5 + b * 2, r = ildiz[b], k = Math.min(1, .55 + b * .055)
  for (let i = 0; i < 16; i++) { const h = i % 4 === 0 ? 1.15 : .75 + .12 * rnd(); qosh(t + i * .125 + rnd() * .003, kesik(r + NAQSH[i], k), .42 * k * h, -.35, .28); if (b > 1) qosh(t + i * .125 + rnd() * .004, kesik(r + NAQSH[i] + 12, k), .2 * k * h, .4, .3); qosh(t + i * .125, shiq, .05 * k * (i % 2 ? .6 : 1), .3, .1) }
  for (const [o, g] of [[0, 1], [.375, .5], [.75, .75], [1.5, .55]]) qosh(t + o, dum(b + o * 8 | 0), .62 * g * k, 0, .3); qosh(t + 1, temir, .42 * k, 0, .45); qosh(t + 1, tak(b), .5 * k, .1, .45); if (b > 1) for (const [i, g] of [[3, .4], [6, .5], [7, .35], [10, .5], [11, .4], [14, .55], [15, .6]]) qosh(t + i * .125 + rnd() * .004, i % 4 === 3 ? doira : tak(i), .34 * g * k, i % 2 ? .45 : -.45, .35)
  qosh(t, sub(r - 12, .9), .6 * k, 0, 0); qosh(t + .75, sub(r - 12, .6), .4 * k, 0, 0); if (b % 2 === 0) qosh(t, bosim(r - 12, 1.8, .7 + b * .05), .36 * k, 0, .3); if (b > 3) { qosh(t, erkaklar(r + 12, 2.2), .2 * k, -.3, .7); qosh(t, erkaklar(r + 19, 2.2), .15 * k, .3, .7) } }
for (const [t, n, d] of [[24.5, 62, 2], [26.5, 58, 1.9], [28.5, 57, 2], [30.5, 58, 1.9], [32.5, 62, 2], [34.5, 63, 2.8]]) { qosh(t, choziq(n - 12, d, 1300), .3, -.3, .6); qosh(t, choziq(n, d, 1500), .17, .3, .6) } KU = 1; qosh(36.5, kotar(1), .55); for (let i = 0; i < 8; i++) qosh(36.5 + i * .125, tak(i), .2 + i * .05, i % 2 ? .4 : -.4, .3)
for (let i = 0; i < 7; i++) tov(16.6 + i * .42, qurilish, .4, i % 2 ? .4 : -.4)
for (let i = 0; i < 12; i++) tov(27.25 + (i % 6) * .13 + (i > 5 ? 1 : 0), uchish(), .32, (i % 5 - 2) * .35, .2); for (let i = 0; i < 12; i++) tov(29.6 + i * .15, portlash(.9 + (i % 3) * .2), .3, Math.sin(i * 2) * .6); for (const t of [1.1, 1.9, 2.5, 3.1]) tov(31.5 + t, portlash(1.1), .42, .3); for (let i = 0; i < 24; i++) tov(31.6 + i * .14, olov, .2, i % 2 ? -.5 : .4, .2)
tov(35, nur(1.6), .1); for (let i = 0; i < 6; i++) tov(35.1 + i * .22, portlash(.5), .22, i % 2 ? .4 : -.4); tov(37, portlash(1.4), .4); tov(37.5, portlash(2.2), .7, 0, .5); zarb(37.5, 1)
// 38-41.5 jimlik: yurak urishi, keyin uyg'onish
qosh(38, guvillash(26, 3.4), .4, 0, .3); for (const t of [38.25, 38.5]) qosh(t, past(dum(0).slice(), 130), .7, 0, .4); qosh(38.7, teskari(.4), .25); zarb(39.1, 1); qosh(39.1, bosim(26, 2.3, 1.7), .85, 0, .5); qosh(39.3, erkaklar(38, 2.1), .32, -.3, .7); qosh(39.3, erkaklar(44, 2.1), .26, .3, .7); qosh(39.8, kotar(1.7), .55)
// 41.5-45 boshliq yuradi
for (let i = 0; i < 4; i++) { const t = 41.5 + i * .875; tov(t, qadam, 1, 0, .45); zarb(t, .6); qosh(t, bosim([26, 26, 27, 24][i], .85, 1.2), .6, 0, .35) } for (let i = 0; i < 28; i++) if (i % 7) qosh(41.5 + i * .125, kesik(38 + (i % 7 === 6 ? 1 : 0)), .22 + i * .007, i % 2 ? .4 : -.4, .3); qosh(41.5, erkaklar(50, 3.6), .24, 0, .8)
// 45-49 nur, sekinlashgan vaqt
qosh(45, kotar(1.05), .5); tov(46.05, nur(1.85), .4, 0, .5); zarb(46.05, .8); for (let i = 0; i < 5; i++) tov(46.25 + i * .38, past(portlash(1.8), 700), .7, -.7 + i * .35, .5); for (const [n, p] of [[38, -.4], [45, .4], [50, 0], [51, .2]]) qosh(45.1, erkaklar(n, 3.7), .2, p, .8); qosh(47.7, kotar(1.3), .6); for (const t of [47.9, 48.4, 48.65, 48.8]) qosh(t, dum(2), .5, 0, .4)
// 49-54 yiqilish, keyin kalit: ohang ilk bor yorishadi
KU = 1.5; for (const [t, L, d] of [[51.2, [38, 45, 53, 57], 1.7], [52.7, [34, 46, 53, 58], 1.5]]) L.forEach((n, i) => { qosh(t, choziq(n, d, 1500), .26, (i - 1.5) * .3, .7); if (i) qosh(t, erkaklar(n, d), .16, (1.5 - i) * .3, .8) }); KU = 1
zarb(49, .7); for (let i = 0; i < 5; i++) tov(49 + i * .15, portlash(1), .35, i % 2 ? .4 : -.4); zarb(49.72, 1.1); qosh(49.72, bosim(26, 2.6, 1.6), .8, 0, .6); for (let i = 0; i < 14; i++) tov(49.75 + i * .24, portlash(1.3 + i % 3 * .3), .38 * (1 - i * .05), Math.sin(i * 3) * .6, .4)
qosh(52.7, kotar(1.3), .55)
// 54-60 nom: eng keng akkord va oxirgi zarba
zarb(54, 1.15); qosh(54, bosim(26, 3, 1.7), .75, 0, .5); [26, 38, 45, 50, 53, 57].forEach((n, i) => { qosh(54, choziq(n, 3.4, 1500), .24, (i - 2.5) * .25, .6); if (i > 0) qosh(54, erkaklar(n, 3.4), .19, (2.5 - i) * .25, .8) }); for (let i = 0; i < 20; i++) { qosh(54.5 + i * .125, kesik(38 + NAQSH[(i + 4) % 16]), .3, -.3, .3); if (i % 4 === 0) qosh(54.5 + i * .125, dum(i), .45, 0, .4) } qosh(55, temir, .3, 0, .5); qosh(56, bosim(22, 1.2), .45, 0, .4); qosh(56, kotar(1), .5); zarb(57, 1.1); qosh(57, bosim(26, 2.8, 1.3), .75, 0, .6); qosh(57, erkaklar(38, 2.6), .25, 0, .9)
// ---------------- katta zal: so'nuvchi shovqin bilan o'rama (FFT)
const M = 1 << 22, CO = new Float64Array(M / 2), SI = new Float64Array(M / 2); for (let i = 0; i < M / 2; i++) { CO[i] = Math.cos(PI2 * i / M); SI[i] = Math.sin(PI2 * i / M) }
const fft = (x, y) => { for (let i = 1, j = 0; i < M; i++) { let b = M >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let q = x[i]; x[i] = x[j]; x[j] = q; q = y[i]; y[i] = y[j]; y[j] = q } } for (let n = 2; n <= M; n <<= 1) { const h = n >> 1, s = M / n; for (let i = 0; i < M; i += n) for (let j = 0; j < h; j++) { const c = CO[j * s], d = -SI[j * s], a = i + j, b = a + h, u = x[b] * c - y[b] * d, v = x[b] * d + y[b] * c; x[b] = x[a] - u; y[b] = y[a] - v; x[a] += u; y[a] += v } } }
const zal = X => { const h = past(yasa(3.4, t => t < .018 ? 0 : rnd() * Math.exp(-t * 2.1)), t => 5200 * Math.exp(-t * 1.1) + 350); let e = 0; for (const v of h) e += v * v; e = 1 / Math.sqrt(e); const x = new Float64Array(M), y = new Float64Array(M); x.set(X); for (let i = 0; i < h.length; i++) y[i] = h[i] * e; fft(x, y)
  // ikki haqiqiy signalning ko'paytmasi bitta o'tishda
  const u = new Float64Array(M), v = new Float64Array(M); for (let k = 0; k < M; k++) { const m = (M - k) % M, ar = (x[k] + x[m]) / 2, ai = (y[k] - y[m]) / 2, br = (y[k] + y[m]) / 2, bi = (x[m] - x[k]) / 2; u[k] = ar * br - ai * bi; v[k] = -(ar * bi + ai * br) } fft(u, v); return u.map(q => q / M) }
const a = zal(baland(RA, 90)), b = zal(baland(RB, 90)), O = Buffer.alloc(44 + N * 4); O.write('RIFF', 0); O.writeUInt32LE(36 + N * 4, 4); O.write('WAVEfmt ', 8); O.writeUInt32LE(16, 16); O.writeUInt16LE(1, 20); O.writeUInt16LE(2, 22); O.writeUInt32LE(SR, 24); O.writeUInt32LE(SR * 4, 28); O.writeUInt16LE(4, 32); O.writeUInt16LE(16, 34); O.write('data', 36); O.writeUInt32LE(N * 4, 40)
// tiniqlik: kichik karnaylarda ham eshitilsin deb o'rta va yuqori qismi ko'tariladi, eng pasti ozroq tushiriladi
const tiniq = X => { const o = baland(X.slice(), 260), y = baland(X.slice(), 1500), p = past(X.slice(), 70); return X.map((v, i) => v + o[i] * .9 + y[i] * 2.6 - p[i] * .3) }
const X = tiniq(baland(A.map((v, i) => v + a[i] * .9), 28)), Y = tiniq(baland(B.map((v, i) => v + b[i] * .9), 28)); for (let i = 0; i < N; i++) { const e = Math.min(1, i / SR / .3) * Math.min(1, (N - i) / SR / 1.2); O.writeInt16LE(Math.tanh(X[i] * .62) * e * 31000 | 0, 44 + i * 4); O.writeInt16LE(Math.tanh(Y[i] * .62) * e * 31000 | 0, 46 + i * 4) } fs.writeFileSync(process.argv[2], O)
