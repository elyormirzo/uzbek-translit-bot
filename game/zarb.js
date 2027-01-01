// To'qnashuv ovozi. Yozuv emas, hisob: zarb (past "gup"), tunukaning ezilishi (bir necha marta qisilib-sinadi), kapot va eshik jarangi, plastik, kuchli zarbda oyna va yerga tushgan bo'laklar
const B = {}, TAU = Math.PI * 2
function yasa(ac, k, nav) { // k: 0 yengil tegish, 1 o'rtacha, 2 kuchli
  const sr = ac.sampleRate, n = sr * [.55, 1.3, 2.2][k] | 0, a = new Float32Array(n); let s = 7919 * (nav + 1) + k * 131; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, K = [.35, .75, 1][k]
  // filtrli shovqin bo'lagi: f - o'rta chastota, q - tor-kengligi
  const shov = (t0, d, v, f, q, hujum = .0015) => { const i0 = t0 * sr | 0, m = Math.min(n - i0, d * 5 * sr | 0), w = TAU * f / sr, al = Math.sin(w) / (2 * q), b0 = al / (1 + al), a1 = -2 * Math.cos(w) / (1 + al), a2 = (1 - al) / (1 + al); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < m; i++) { const x = r() * 2 - 1, y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; const t = i / sr; a[i0 + i] += y * v * Math.min(1, t / hujum) * Math.exp(-t / d) } }
  const jar = (t0, f, d, v) => { const i0 = t0 * sr | 0, m = Math.min(n - i0, d * 6 * sr | 0), w = TAU * f / sr, p = r() * TAU; for (let i = 0; i < m; i++) { const t = i / sr; a[i0 + i] += Math.sin(w * i + p) * v * Math.min(1, t / .0008) * Math.exp(-t / d) } }
  // zarbning o'zi: og'ir kuzov
  { let f = 0; const d = [.035, .07, .1][k], m = Math.min(n, d * 6 * sr | 0); for (let i = 0; i < m; i++) { const t = i / sr; f += TAU * (46 + 75 * Math.exp(-t / .022)) / sr; a[i] += Math.sin(f) * 1.1 * K * Math.exp(-t / d) } } shov(0, [.02, .04, .055][k], 2.6 * K, 190, .8); shov(0, .012, 1.9 * K, 1500, .5)
  // ezilish: zichlashib, keyin siyraklashadigan qarsillashlar
  const C = [3, 15, 34][k], uz = [.05, .2, .42][k]; for (let i = 0; i < C; i++) { const t = uz * r() ** 1.7, v = K * (1 - t / uz * .7) * (.35 + r() * .65); shov(t, .005 + r() * .018, 1.5 * v, 420 + r() * 2300, 1.1 + r() * 2); if (r() < .5) for (let j = 0; j < 3; j++) jar(t, 260 + r() * 1500, .012 + r() * .035, .085 * v) }
  // tunuka jarangi: garmonik bo'lmagan, tez so'nadi
  for (let i = 0, M = [7, 16, 24][k]; i < M; i++) { const f = 150 * (1 + i * .71 + r() * .5); jar(r() * .012, f, (.15 / (1 + f / 900)) * (1 + k * .35), .11 * K / (1 + i * .09)) }
  if (k) { shov(.05, .13 + k * .07, .5 * K, 620, .6, .03); for (let i = 0; i < 4 + k * 3; i++) { const t = .22 + r() * (.35 + k * .3); shov(t, .012, .55 * r(), 900 + r() * 900, 1.6); jar(t, 500 + r() * 700, .03, .05) } } // plastik bo'laklar yerga tushadi
  if (k === 2) { shov(.03, .07, 1.1, 5200, .8, .004); for (let i = 0; i < 70; i++) { const t = .06 + r() ** 1.8 * 1.35, f = 2900 + r() * 5600, v = .07 * (1 - t / 1.6) * (.3 + r()); jar(t, f, .008 + r() * .03, v); jar(t, f * 1.47, .007, v * .5) } } // oyna
  let p = 0; for (let i = 0; i < n; i++) { a[i] = Math.tanh(a[i] * 1.15); p = Math.max(p, Math.abs(a[i])) } const g = [.5, .8, .97][k] / p, son = sr * .04 | 0; for (let i = 0; i < n; i++) a[i] *= g * Math.min(1, (n - i) / son)
  const b = ac.createBuffer(1, n, sr); b.copyToChannel(a, 0); return b
}
export function zarb(ac, out, kuch) { const k = kuch < .18 ? 0 : kuch < .58 ? 1 : 2, nav = Math.random() * 3 | 0, b = B[k + '' + nav] ||= yasa(ac, k, nav), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = .93 + Math.random() * .14; g.gain.value = .4 + Math.min(1, kuch) * .6; s.connect(g).connect(out); s.start() }
