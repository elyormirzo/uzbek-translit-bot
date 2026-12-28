// Shahar radiosi: yozuv emas, kuylar ham, cholg'ular ham shu yerda yasaladi (litsenziya masalasi yo'q).
// Kuy: [midi nota yoki 0 (jim), necha qadam]. 0-kuy bekat.js dagi eski sokin kuy, oxirgisi "o'chiq".
const f = n => 440 * 2 ** ((n - 69) / 12)
const O1 = [[62, 3], [65, 2], [64, 1], [62, 4], [60, 2], [62, 2], [64, 1], [65, 2], [67, 1], [69, 6], [69, 3], [70, 2], [69, 1], [67, 3], [65, 3], [64, 2], [65, 1], [64, 2], [62, 1], [62, 6]]
const O2 = [[69, 3], [72, 3], [74, 4], [72, 2], [70, 2], [72, 1], [70, 2], [69, 1], [69, 6], [67, 2], [69, 1], [70, 2], [69, 1], [67, 3], [65, 3], [64, 2], [65, 1], [67, 2], [64, 1], [62, 6]]
const T1 = [[67, 2], [67, 1], [71, 2], [72, 1], [74, 3], [74, 2], [72, 1], [71, 2], [72, 1], [74, 2], [72, 1], [71, 3], [69, 3], [69, 2], [71, 1], [72, 2], [71, 1], [69, 3], [67, 3], [65, 2], [67, 1], [69, 2], [71, 1], [67, 6]]
const T2 = [[74, 2], [74, 1], [76, 2], [74, 1], [77, 3], [76, 3], [74, 2], [76, 1], [74, 2], [72, 1], [71, 6], [72, 2], [72, 1], [74, 2], [72, 1], [71, 3], [69, 3], [67, 2], [69, 1], [71, 2], [69, 1], [67, 6]]
const K1 = [[69, 4], [0, 2], [72, 2], [74, 6], [72, 2], [70, 4], [69, 4], [65, 8], [67, 4], [0, 2], [69, 2], [70, 4], [67, 4], [69, 12], [0, 4], [74, 6], [72, 2], [69, 8], [70, 4], [72, 4], [74, 8], [72, 6], [70, 2], [67, 8], [69, 4], [67, 4], [65, 8]]
const N1 = [[69, 4], [70, 1], [69, 1], [67, 2], [69, 8], [72, 4], [70, 2], [69, 2], [67, 3], [69, 1], [67, 4], [65, 4], [67, 2], [69, 2], [70, 3], [69, 1], [67, 4], [65, 2], [64, 2], [62, 4], [62, 7], [0, 1]]
const N2 = [[74, 6], [72, 2], [70, 4], [72, 2], [74, 2], [72, 3], [70, 1], [69, 4], [69, 8], [67, 2], [69, 2], [70, 2], [69, 2], [67, 4], [65, 4], [64, 3], [65, 1], [64, 2], [62, 2], [62, 7], [0, 1]]
export const KUYLAR = ['Sokin kuy', 'Dutor oqshomi', 'To‘y yo‘lida', 'Kechki shahar', 'Nay navosi', null]
const TENG = [1, 2, 1.25, .62, .78] // kuylar balandligi teng eshitilsin
// kuyni voqealar ro'yxatiga yoyadi: [vaqt, cholg'u, nota, uzunlik, kuch]
function yoy(n) {
  const E = [], q = (t, c, m, d, v) => E.push([t, c, m, d, v]), kuyi = (A, t, s, g) => { for (const [m, d] of A) { if (m) g(t, m, d * s); t += d * s } return t }; let T = 0
  if (n === 1) { // ikki torli dutor, 6/8
    const s = .25; for (const A of [O1, O1, O2, O1]) { kuyi(A, T, s, (t, m, d) => { q(t, 'tor', m, 1.6, .5); if (d > 2.5 * s) for (let u = 2 * s; u < d - .01; u += s) q(t + u, 'tor', m, .8, .2) }); for (let i = 0; i < 48; i++) if (i % 6 === 0 || i % 6 === 3 || i % 6 === 5) q(T + i * s + .012, 'tor', i % 24 > 17 ? 55 : 57, 1.2, i % 6 ? .13 : .24); for (let i = 0; i < 8; i++) q(T + i * 6 * s, 'tor', i % 4 === 2 ? 48 : 50, 1.9, .3); T += 48 * s } }
  if (n === 2) { // doira bilan o'ynoqi kuy
    const s = .155, U = 'D.tDt.', V = 'Dttztt'; for (const A of [null, T1, T1, T2, T2, null, T1, T2]) { const B = A ? 8 : 4; if (A) kuyi(A, T, s, (t, m, d) => { q(t, 'tor', m, 1, .5); q(t + .01, 'tor', m - 12, .9, .2); if (d > 1.5 * s) q(t + s, 'tor', m, .5, .22) }); for (let i = 0; i < B * 6; i++) { const u = ((i / 6 | 0) % 4 === 3 ? V : U)[i % 6]; if (u !== '.') q(T + i * s, u === 'D' ? 'dum' : u === 'z' ? 'zil' : 'tak', 0, 0, A ? .5 : .62); if (A && i % 6 === 0) q(T + i * s, 'tor', [43, 43, 48, 43, 41, 43, 41, 43][i / 6 % 8], 1, .34) } T += B * 6 * s } }
  if (n === 3) { // 90-yillar ohangi: elektr pianino, bas, ritm-mashina
    const s = .15, C = [[50, 57, 62, 65], [46, 58, 62, 65], [48, 55, 60, 64], [45, 57, 60, 64], [50, 57, 62, 65], [46, 58, 62, 65], [48, 55, 60, 64], [50, 57, 62, 65]]; for (let k = 0; k < 4; k++) { if (k === 1 || k === 2) kuyi(K1, T, s, (t, m, d) => q(t, 'sint', m, d, .17)); C.forEach((a, j) => { const t = T + j * 16 * s; for (const u of [0, 6, 10]) a.slice(1).forEach(m => q(t + u * s, 'pian', m + (k === 3 && u ? 12 : 0), u ? .9 : 1.5, u ? .075 : .11)); for (const [u, d] of [[0, 3], [3, 2], [6, 3], [10, 2], [12, 3]]) q(t + u * s, 'bas', a[0] - 12 + (u === 10 ? 12 : 0), d * s, .32); if (k) for (let i = 0; i < 16; i++) { if (i === 0 || i === 8 || i === 10) q(t + i * s, 'dum', 0, 0, .55); if (i === 4 || i === 12) q(t + i * s, 'bar', 0, 0, .3); if (i % 2 === 0) q(t + i * s, 'zil', 0, 0, i % 4 ? .2 : .12) } }); T += 128 * s } }
  if (n === 4) { // nay, tagida cho'ziq tor
    const s = .31; for (const A of [N1, N2, N1]) { kuyi(A, T, s, (t, m, d) => q(t, 'nay', m, d, .2)); for (let i = 0; i < 8; i++) { const t = T + i * 8 * s, b = [50, 50, 53, 48, 46, 48, 45, 50][i]; q(t, 'tor', b, 2.4, .36); q(t + 2 * s, 'tor', b + 7, 1.6, .16); q(t + 4 * s, 'tor', b + 12, 1.6, .2); q(t + 6 * s, 'tor', b + 7, 1.4, .14) } T += 64 * s } T += 4 * s }
  if (n === 'git') { // Brodveydagi gitarachi: perebor va sokin kuy
    const s = .23, C = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [50, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64]], G = [[69, 4], [72, 2], [71, 2], [69, 6], [67, 2], [67, 4], [64, 4], [65, 2], [64, 2], [62, 4], [64, 4], [69, 4], [69, 4], [74, 2], [72, 2], [71, 4], [68, 4], [69, 8]]
    for (const k of [0, 1, 0, 1]) { C.forEach((a, j) => [0, 1, 2, 3, 2, 1, 3, 2].forEach((u, i) => q(T + (j * 8 + i) * s + (i % 2) * .008, 'tor', a[u], i ? 1.1 : 2, i ? .2 : .34))); if (k) kuyi(G, T, s, (t, m, d) => q(t, 'tor', m, d * 1.2, .42)); T += 64 * s } }
  return { E: E.sort((a, b) => a[0] - b[0]), T }
}
export class Radio {
  constructor(ac, out) { this.ac = ac; this.n = 0; this.B = {}; this.g = ac.createGain(); this.g.gain.value = 0; this.hp = ac.createBiquadFilter(); this.hp.type = 'highpass'; this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.g.connect(this.hp).connect(this.lp).connect(this.siq = ac.createDynamicsCompressor()).connect(out); this.siq.threshold.value = -14; this.siq.ratio.value = 5; this.joy(0); const N = this.nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), a = N.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 }
  // qayerda eshitilyapti: 0 - quloqchin (piyoda), 1 - o'zi haydagan mashina, 2 - avtobus haydovchisining radiosi
  joy(k) { if (k === this.k) return; this.k = k; const t = this.ac.currentTime, [h, l] = [[40, 12000], [150, 5200], [320, 2600]][k]; this.hp.frequency.setTargetAtTime(h, t, .1); this.lp.frequency.setTargetAtTime(l, t, .1); if (this.on) this.ovoz() }
  ovoz() { this.g.gain.setTargetAtTime([.62, .8, .42][this.k] * (this.kam ?? 1), this.ac.currentTime, .12) }
  // kam: 0..1, uzoqlashsa yoki yonida boshqa cholg'u chalinsa pasayadi
  past(v) { v = Math.round(v * 40) / 40; if (v === (this.kam ?? 1)) return; this.kam = v; if (this.on) this.ovoz() }
  kuy(n) { if (n === this.n) return; this.n = n; this.bosh = null; this.K = n && (n === 'git' || KUYLAR[n]) ? yoy(n) : null; this.uz() }
  // yangrab turgan notalarni uzadi
  uz() { const o = this.s; this.s = null; if (o) { const t = this.ac.currentTime; o.gain.setTargetAtTime(0, t, .05); setTimeout(() => o.disconnect(), 500) } }
  jim() { if (!this.on) return; this.on = false; this.uz(); if (this.bosh != null) this.qol = this.ac.currentTime - this.bosh; this.bosh = null }
  yur(oldin = .4) {
    if (!this.K) return; const t = this.ac.currentTime, { E, T } = this.K; if (!this.s) { this.s = this.ac.createGain(); this.s.gain.value = TENG[this.n] || 1; this.s.connect(this.g) } if (!this.on) { this.on = true; this.ovoz() }
    if (this.bosh == null) { const q = Math.max(0, Math.min(T, this.qol || 0)); this.qol = 0; this.bosh = t + .08 - q; this.i = E.findIndex(e => e[0] >= q); if (this.i < 0) this.i = E.length }
    for (;;) { if (this.i >= E.length) { if (this.bosh + T > t + oldin) return; this.i = 0; this.bosh += T } const e = E[this.i], a = this.bosh + e[0]; if (a > t + oldin) return; this.i++; if (a > t - .05) this.chal(Math.max(a, t), e[1], e[2], e[3], e[4]) }
  }
  // chertma tor (Karplus - Strong): har nota bir marta hisoblanadi
  tor(m) { return this.B[m] ||= (() => { const r = this.ac.sampleRate, n = r * 2.4 | 0, b = this.ac.createBuffer(1, n, r), a = b.getChannelData(0), P = r / f(m) - .5, N = Math.floor(P), w = P - N, L = new Float32Array(N + 2); let s = 0; for (let i = 0; i < L.length; i++) { s = s * .45 + (Math.random() * 2 - 1) * .55; L[i] = s } let p = 0, y1 = 0, u = 0; const M = L.length, so = Math.exp(-6.9 * (N / r) / Math.max(.7, 2.6 - (m - 45) * .045)); for (let i = 0; i < n; i++) { const x = L[(p - N + M) % M] * (1 - w) + L[(p - N - 1 + M) % M] * w, y = (x + y1) * .5 * so; y1 = x; L[p] = i < M ? L[p] : y; if (i >= M) L[p] = y; a[i] = L[p]; p = (p + 1) % M; u = Math.max(u, Math.abs(a[i])) } for (let i = 0; i < n; i++) a[i] *= Math.min(1, i / 40) * Math.min(1, (n - i) / (r * .2)) / u; return b })() }
  chal(t, c, m, d, v) {
    const ac = this.ac, g = ac.createGain(), G = g.gain; g.connect(this.s)
    const osc = (type, fr, to, uz, kuch = 1) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + uz); if (kuch === 1) o.connect(g); else { const k = ac.createGain(); k.gain.value = kuch; o.connect(k).connect(g) } o.start(t); o.stop(t + uz + .05); return o }
    const shov = (fr, q, uz, type = 'bandpass', to = g) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = this.nb; s.loop = true; b.type = type; b.frequency.value = fr; b.Q.value = q; s.connect(b).connect(to); s.start(t, Math.random() * .9); s.stop(t + uz + .05) }
    const zarb = (v, uz) => { G.setValueAtTime(v, t); G.exponentialRampToValueAtTime(.0001, t + uz) }
    if (c === 'tor') { const s = ac.createBufferSource(); s.buffer = this.tor(m); s.connect(g); G.setValueAtTime(v, t); G.setTargetAtTime(0, t + d, .12); s.start(t); s.stop(t + Math.min(2.4, d + .6)) }
    else if (c === 'dum') { zarb(v, .3); osc('sine', 120, 62, .3) }
    else if (c === 'tak') { zarb(v * .7, .07); shov(2100, 1.6, .07); osc('sine', 330, 230, .07, .4) }
    else if (c === 'zil') { zarb(v * .3, .06); shov(7000, .8, .06, 'highpass') }
    else if (c === 'bar') { zarb(v, .16); shov(1700, .6, .16); osc('triangle', 210, 150, .16, .5) }
    else if (c === 'bas') { G.setValueAtTime(.0001, t); G.exponentialRampToValueAtTime(v, t + .012); G.setTargetAtTime(0, t + d * .8, .05); osc('triangle', f(m), 0, d + .3); osc('sine', f(m) * 2, 0, d + .3, .25) }
    else if (c === 'pian') { zarb(v, d); osc('sine', f(m), 0, d); osc('sine', f(m) * 2.001, 0, d, .3); osc('sine', f(m) * 4.01, 0, d * .4, .1) }
    else if (c === 'sint' || c === 'nay') { const nay = c === 'nay', L = ac.createOscillator(), l = ac.createGain(); G.setValueAtTime(.0001, t); G.setTargetAtTime(v, t, nay ? .06 : .02); G.setTargetAtTime(0, t + d * .93, nay ? .06 : .05); L.frequency.value = nay ? 5.2 : 5.6; l.gain.setValueAtTime(0, t); l.gain.linearRampToValueAtTime(f(m) * (nay ? .009 : .006), t + Math.min(.6, d)); L.connect(l); L.start(t); L.stop(t + d + .4); for (const [type, k, q] of nay ? [['sine', 1, 1], ['sine', 2, .22], ['triangle', 1, .3]] : [['triangle', 1, 1], ['sawtooth', 1.004, .14]]) l.connect(osc(type, f(m) * k, 0, d + .35, q).frequency); if (nay) { const h = ac.createGain(); h.gain.value = .16; h.connect(g); shov(f(m) * 2, 2, d + .35, 'bandpass', h) } }
  }
}
