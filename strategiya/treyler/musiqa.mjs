// Treyler musiqasi va tovushlari: hammasi shu yerda hisoblab yasaladi, tayyor namuna yo'q. node musiqa.mjs chiqish.wav [toliq|kuy|tovush]: kuy - faqat musiqa (qo'shiqchi uchun), tovush - faqat portlash va qadamlar. Qo'shiq matni: qoshiq.md. 120 zarb/daqiqa: har kesim yarim soniyaga tushadi
import fs from 'fs'
const SR = 44100, T = 60, N = SR * T, A = new Float32Array(N), B = new Float32Array(N), RA = new Float32Array(N), RB = new Float32Array(N); let ur = 11; const rnd = () => { ur = Math.imul(ur ^ ur >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return (ur >>> 0) / 2147483648 - 1 }
const f = n => 440 * 2 ** ((n - 69) / 12), PI2 = Math.PI * 2
// g - kuch, p - chap/o'ng (-1..1), r - aks-sado ulushi
const TUR = process.argv[3] || 'toliq'
const qosh = (t, s, g = 1, p = 0, r = .2) => { if (TUR === 'kuy' && s.e || TUR === 'tovush' && !s.e) return; const i0 = Math.round(t * SR), l = Math.cos((p + 1) * Math.PI / 4) * g * 1.3, q = Math.sin((p + 1) * Math.PI / 4) * g * 1.3; for (let i = 0; i < s.length; i++) { const k = i0 + i; if (k < 0 || k >= N) continue; A[k] += s[i] * l; B[k] += s[i] * q; RA[k] += s[i] * l * r; RB[k] += s[i] * q * r } }
const yasa = (d, fn) => { const s = new Float32Array(d * SR | 0); for (let i = 0; i < s.length; i++) s[i] = fn(i / SR, i / s.length); return s }
const past = (s, c, c1 = c) => { let y = 0, z = 0; for (let i = 0; i < s.length; i++) { const a = 1 - Math.exp(-PI2 * (c + (c1 - c) * i / s.length) / SR); y += (s[i] - y) * a; z += (y - z) * a; s[i] = z } return s }, baland = (s, c) => { let y = 0; const a = 1 - Math.exp(-PI2 * c / SR); for (let i = 0; i < s.length; i++) { y += (s[i] - y) * a; s[i] -= y } return s }
// ---------------- cholg'ular
const bum = yasa(.9, t => Math.sin(PI2 * (62 * t + 5.5 * (1 - Math.exp(-t * 22)))) * Math.exp(-t * 6) + rnd() * .3 * Math.exp(-t * 60)), bak = baland(yasa(.22, t => rnd() * Math.exp(-t * 34) + Math.sin(PI2 * 420 * t) * Math.exp(-t * 40) * .7), 260), tik = baland(yasa(.09, t => rnd() * Math.exp(-t * 70)), 3000)
const zarba = yasa(3.2, t => Math.tanh((Math.sin(PI2 * (38 * t + 9 * (1 - Math.exp(-t * 9)))) * Math.exp(-t * 1.7) * 1.8 + rnd() * Math.exp(-t * 7) * .5) * 1.4))
const doira = (t, n, k = 1) => { const U = 'B.kkB.k.B.kkBkBk'; for (let i = 0; i < n; i++) { const c = U[i % 16], q = t + i * .125; if (c === 'B') qosh(q, bum, .55 * k, 0, .1); if (c === 'k') qosh(q, bak, .26 * k, i % 4 < 2 ? .35 : -.35, .2); qosh(q, tik, .07 * k, .5, .1) } }
// karnay: past mis cholg'u, og'zi ochilib boradi
const karnay = (n, d, k = 1) => { const F = f(n), s = yasa(d, (t, u) => { let y = 0; for (const e of [.996, 1, 1.005]) { const p = F * e * t % 1; y += p * 2 - 1 } y += Math.sin(PI2 * F / 2 * t) * 1.2; return Math.tanh(y * .9) * Math.min(1, t * 9) * Math.min(1, (1 - u) * 5) }); return past(s, 260, 1700 * k) }
// dutor: chertma tor (Karplus-Strong)
const tor = (n, d = 1.4, y = .996) => { const L = SR / f(n) | 0, b = Float32Array.from({ length: L }, rnd); let o = 0, i = 0; for (let k = 0; k < 2; k++) for (let j = 1; j < L; j++) b[j] = (b[j] + b[j - 1]) / 2; return yasa(d, () => { const v = b[i], w = (v + o) / 2 * y; o = v; b[i] = w; i = (i + 1) % L; return v * 2.2 }) }
const xor = (n, d, k = 900) => past(yasa(d, (t, u) => { let y = 0; for (const e of [-.006, -.002, .003, .007]) { const p = f(n) * (1 + e) * t + .002 * Math.sin(t * 5 + e * 900); y += (p % 1) * 2 - 1 } return y * .25 * Math.min(1, t / (d * .3)) * Math.min(1, (1 - u) * 4) }), k * .5, k)
const nay = (n, d) => { let a = 0; return yasa(d, (t, u) => { a += PI2 * f(n) * (1 + .007 * Math.sin(t * 34) * Math.min(1, t * 2)) / SR; return (Math.sin(a) + .25 * Math.sin(2 * a) + rnd() * .06) * Math.min(1, t * 7) * Math.min(1, (1 - u) * 4) }) }
const kotar = (d, a = 200, b = 6000) => { const s = yasa(d, (t, u) => rnd() * u * u); return past(baland(s, a), a, b) }
// ---------------- tovushlar
const portlash = k => past(yasa(1.6 * k, t => Math.tanh((rnd() * Math.exp(-t * 3.4 / k) + Math.sin(PI2 * 44 * t) * Math.exp(-t * 4)) * 1.8)), 2600, 160), uchish = () => past(baland(yasa(.9, (t, u) => rnd() * Math.min(1, t * 20) * (1 - u) ** 1.5), 500), 5000, 900), nur = d => yasa(d, (t, u) => Math.tanh((Math.sin(PI2 * (240 - 40 * u) * t + 5 * Math.sin(PI2 * 61 * t)) + rnd() * .5) * 1.2) * Math.min(1, t * 20) * Math.min(1, (1 - u) * 6)), qadamT = past(yasa(.9, t => rnd() * Math.exp(-t * 9) + Math.sin(PI2 * (34 * t + 2 * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 5) * 1.6), 500), jiring = yasa(3, t => [1, 2.76, 5.4, 8.9].reduce((s, q, i) => s + Math.sin(PI2 * 880 * q * t) * Math.exp(-t * (1.4 + i * 1.8)) / (i + 1), 0)), olov = past(yasa(.12, t => rnd() * Math.exp(-t * 40)), 3500)
const E = s => (s.e = 1, s), eP = k => E(portlash(k)), eU = () => E(uchish()), eN = d => E(nur(d)); E(qadamT); E(jiring); E(olov)
// ---------------- tuzilish. Lad: re - mi bemol - fa diyez - sol - lya - si bemol - do (sharqona)
const D = 38
// 0-8 tong: xor, nay, dutor
qosh(0, xor(50, 5), .16, -.3, .6); qosh(0, xor(57, 5), .12, .3, .6); qosh(4, xor(46, 4.5), .15, -.3, .6); qosh(4, xor(53, 4.5), .12, .3, .6); for (const [t, n, d] of [[.5, 74, 1.4], [1.9, 75, .4], [2.3, 74, .5], [2.8, 72, 1.6], [4.6, 70, .8], [5.4, 69, .5], [5.9, 67, .5], [6.4, 69, 1.5]]) qosh(t, nay(n, d), .1, .1, .7)
for (const [t, n] of [[2, 62], [2.5, 69], [3, 66], [3.5, 69], [4.5, 58], [5, 65], [5.5, 62], [6, 65], [6.5, 57], [7, 62], [7.5, 61]]) qosh(t, tor(n), .2, -.25, .4)
// 8-13 boshliq ko'tariladi
qosh(8, zarba, .7, 0, .5); qosh(8, karnay(D - 12, 4), .5, 0, .4); qosh(8.3, kotar(3.1, 100, 5000), .3, 0, .3); for (let i = 0; i < 6; i++) qosh(8.5 + i * .5, qadamT, .3 + i * .06, 0, .4); qosh(11.45, zarba, .95, 0, .5); qosh(11.45, karnay(D - 11, 1.6, 1.4), .55, 0, .5); qosh(11.45, eN(.5), .12, 0, .4)
// 13-16.5 temir to'da yurishi
for (let i = 0; i < 7; i++) { qosh(13 + i * .5, qadamT, .75, 0, .25); qosh(13.25 + i * .5, bak, .3, i % 2 ? .4 : -.4, .3) } for (const [t, n] of [[13, D], [14, D + 1], [15, D], [15.5, D + 4]]) qosh(t, karnay(n, t > 14.9 ? .6 : 1), .42, 0, .3); qosh(15, kotar(1.5), .35)
// 16.5-38 asosiy qism
const bas = [0, 0, 1, 0, -4, -4, -2, 1]; for (let b = 0; b < 11; b++) { const t = 16.5 + b * 2; if (t < 37) { doira(t, b === 10 ? 12 : 16, b < 2 ? .85 : 1.05); const r = D + bas[b % 8]; for (let i = 0; i < (b === 10 ? 6 : 8); i++) qosh(t + i * .25, past(yasa(.24, (q, u) => Math.tanh(((f(r) * q % 1) * 2 - 1) * 1.6) * (1 - u) ** .7), 700), .3, 0, .05); if (b % 2 === 0) qosh(t, karnay(r, 1.6, 1.2), .36, 0, .3); qosh(t, xor(r + 24, 2), .1, -.4, .5); qosh(t, xor(r + 31, 2), .09, .4, .5) } }
// qo'shiq ohangi: har misra 8 bo'g'in, 2 soniya (choraktalar, oxirgisi cho'ziq). Naqarotda karnay ham qo'shiladi
const MISRA = [[74, 74, 75, 74, 72, 70, 72, 74], [74, 75, 78, 79, 78, 75, 74, 74], [79, 79, 78, 79, 81, 79, 78, 79], [78, 79, 81, 82, 81, 79, 78, 74]], NAQ = [[81, 86, 81, 86, 84, 82, 81], [79, 84, 79, 84, 82, 81, 79]]
const ayt = (o, M, k, mis) => M.forEach((n, i) => { const son = M.length === 7 ? [0, .25, .5, .75, 1, 1.25, 1.5][i] : i * .25, d = i === M.length - 1 ? .5 : .26; qosh(o + son, tor(n - 12, 1, .994), k, -.3, .3); qosh(o + son + .012, tor(n, .8, .992), k * .8, .3, .3); qosh(o + son, nay(n, d), .09, 0, .45); if (mis) qosh(o + son, karnay(n - 24, d + .1, 1.6), .26, 0, .3) })
;[[16.5, 0], [18.5, 1], [20.5, 2], [22.5, 3], [24.5, 0], [26.5, 1], [28.5, 2], [30.5, 3]].forEach(([o, m]) => ayt(o, MISRA[m], .27)); ayt(32.5, NAQ[0], .32, 1); ayt(34.5, NAQ[1], .32, 1)
// zamonaviy zarb: chapak va chuqur bas
const chapak = baland(yasa(.3, t => rnd() * (Math.exp(-t * 26) + .7 * Math.exp(-Math.abs(t - .012) * 300))), 900), chuqur = n => yasa(.8, t => Math.tanh(Math.sin(PI2 * (f(n) * t + 1.6 * (1 - Math.exp(-t * 30)))) * 1.7) * Math.exp(-t * 3.2)); for (let t = 16.5; t < 37; t += 1) { qosh(t + .5, chapak, .34, .05, .35); const r = D - 12 + bas[Math.floor((t - 16.5) / 2) % 8]; qosh(t, chuqur(r), .5, 0, .05); qosh(t + .75, chuqur(r), .34, 0, .05) }
qosh(16.5, zarba, .8, 0, .4)
for (let i = 0; i < 7; i++) qosh(16.6 + i * .36, past(bum.slice(), 900), .25, i % 2 ? .4 : -.4, .3) // binolar
for (let i = 0; i < 22; i++) qosh(24 + i * .16, tik, .05, .2) // karvon
for (const t of [24.2, 25, 25.8, 26.6]) qosh(t, E(yasa(1, q => (Math.sin(PI2 * 1760 * q) + .5 * Math.sin(PI2 * 2790 * q)) * Math.exp(-q * 6))), .07, .3, .5)
for (let i = 0; i < 12; i++) qosh(27.25 + (i % 6) * .13 + (i > 5 ? 1 : 0), eU(), .3, (i % 5 - 2) * .35, .2)
for (let i = 0; i < 14; i++) qosh(29.6 + i * .13, eP(.9 + (i % 3) * .2), .34, Math.sin(i * 2) * .6, .3)
for (const t of [1.1, 1.9, 2.5, 3.1]) qosh(31.5 + t, eP(1.1), .45, .3, .3); for (let i = 0; i < 24; i++) qosh(31.6 + i * .14, olov, .22, i % 2 ? -.5 : .4, .2)
qosh(35, eN(1.6), .07, 0, .3); for (let i = 0; i < 6; i++) qosh(35.1 + i * .22, eP(.5), .22, i % 2 ? .4 : -.4, .3); qosh(36.75, jiring, .1, 0, .7); qosh(37, eP(1.4), .5); qosh(37.5, eP(2.2), .8, 0, .5); qosh(37.5, zarba, .8, 0, .5)
// 38-41.5 jimlik, boshliq uyg'onadi
qosh(38, xor(D, 3.5, 300), .22, 0, .5); for (const t of [38.2, 38.6]) qosh(t, past(bum.slice(), 160), .5, 0, .3); qosh(39.1, karnay(D - 12, 2.4, 1.5), .75, 0, .5); qosh(39.1, zarba, .8, 0, .5); qosh(39.3, kotar(2.2, 80, 7000), .4)
// 41.5-45 u yuradi
for (let i = 0; i < 4; i++) { const t = 41.5 + i * .875; qosh(t, qadamT, 1.1, 0, .4); qosh(t, zarba, .35, 0, .3); qosh(t, karnay(D + [0, 1, 0, -2][i], .8, 1.2), .45, 0, .3) } for (let i = 0; i < 28; i++) if (i % 4) qosh(41.5 + i * .125, bak, .1 + i * .006, i % 2 ? .4 : -.4, .2)
// 45-49 nur, sekinlashgan vaqt
qosh(45, kotar(1, 300, 9000), .45); qosh(46.05, eN(1.85), .3, 0, .5); qosh(46.05, zarba, .6, 0, .6); for (let i = 0; i < 5; i++) qosh(46.25 + i * .38, E(past(portlash(1.8), 900)), .6, -.7 + i * .35, .5); qosh(45, xor(D + 13, 4), .2, -.3, .6); qosh(45, xor(D + 20, 4), .16, .3, .6); qosh(47.9, kotar(1.1), .5)
// 49-54 yiqilish, keyin kalit
qosh(49, zarba, .6, 0, .3); for (let i = 0; i < 5; i++) qosh(49 + i * .15, eP(1), .4, i % 2 ? .4 : -.4, .3); qosh(49.72, zarba, 1, 0, .6); for (let i = 0; i < 14; i++) qosh(49.75 + i * .24, eP(1.3 + i % 3 * .3), .42 * (1 - i * .045), Math.sin(i * 3) * .6, .4)
qosh(50.6, jiring, .16, 0, .9); for (const [n, p] of [[50, -.4], [57, .4], [62, -.2], [66, .2]]) qosh(51, xor(n, 3.4, 2000), .15, p, .7); [62, 66, 69, 74, 78, 81, 86].forEach((n, i) => qosh(51.5 + i * .25, tor(n, 2), .22, -.4 + i * .13, .5)); qosh(52.8, kotar(1.2), .4)
// 54-60 nom
qosh(54, zarba, 1, 0, .6); qosh(54, jiring, .12, 0, .9); for (const [n, p] of [[26, 0], [38, 0]]) qosh(54, karnay(n, 3.4, 1.4), .42, p, .5); for (const [n, p] of [[50, -.4], [57, .4], [62, -.2], [66, .3], [74, 0]]) qosh(54, xor(n, 5.4, 2200), .15, p, .7); doira(54, 24, .8); ayt(54, NAQ[0], .32, 1); ayt(56, [81, 82, 84, 86, 84, 82, 84, 86], .32, 1); qosh(57, zarba, .7, 0, .7); qosh(57, bum, .6, 0, .4)
// ---------------- aks-sado, yig'ish
const sado = (X, L) => { const Y = new Float32Array(N); for (const [d, g] of L) { const n = d * SR | 0, b = new Float32Array(n); let o = 0; for (let i = 0; i < N; i++) { const v = b[i % n]; o += (v - o) * .35; b[i % n] = X[i] + o * g; Y[i] += v * .25 } } for (const n of [347, 1051]) { const b = new Float32Array(n); for (let i = 0; i < N; i++) { const v = b[i % n], y = -.6 * Y[i] + v; b[i % n] = Y[i] + .6 * y; Y[i] = y } } return Y }, a = sado(RA, [[.0437, .84], [.0531, .83], [.0617, .82], [.0713, .8]]), b = sado(RB, [[.0453, .84], [.0547, .83], [.0633, .82], [.0697, .8]])
const O = Buffer.alloc(44 + N * 4); O.write('RIFF', 0); O.writeUInt32LE(36 + N * 4, 4); O.write('WAVEfmt ', 8); O.writeUInt32LE(16, 16); O.writeUInt16LE(1, 20); O.writeUInt16LE(2, 22); O.writeUInt32LE(SR, 24); O.writeUInt32LE(SR * 4, 28); O.writeUInt16LE(4, 32); O.writeUInt16LE(16, 34); O.write('data', 36); O.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) { const e = Math.min(1, i / SR / .3) * Math.min(1, (N - i) / SR / 1.3); O.writeInt16LE(Math.tanh((A[i] + a[i]) * .85) * e * 31000 | 0, 44 + i * 4); O.writeInt16LE(Math.tanh((B[i] + b[i]) * .85) * e * 31000 | 0, 46 + i * 4) } fs.writeFileSync(process.argv[2], O)
