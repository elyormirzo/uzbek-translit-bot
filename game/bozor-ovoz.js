// Bozor ovozi: yozuv emas, hammasi shu yerda hisoblanadi: olomon g'ovuri, mangal jizillashi, kapgir, piyola, kaptarlar
const TAU = Math.PI * 2
// unlilar formantlari: a, o, o', e, i, u
const UN = [[730, 1180, 2500], [560, 900, 2450], [450, 1050, 2350], [500, 1750, 2500], [320, 2150, 2800], [340, 820, 2300]]
// bitta gapiruvchini halqa buferga (oxiri boshiga ulanadi) qo'shadi
function* gapir(L, R, sr, r, o) {
  const n = L.length, yL = Math.cos((o.pan + 1) * Math.PI / 4), yR = Math.sin((o.pan + 1) * Math.PI / 4), dk = o.uzoq * .021 * sr | 0
  let i0 = r() * n | 0, qoldi = n
  while (qoldi > 0) { // bir gap, keyin nafas
    const bo = 4 + (r() * 9 | 0), y = [], z = [], V = []; for (let b = 0; b < bo; b++) { const l = (.1 + r() * .1 + (b === bo - 1 ? .09 : 0)) / o.tez; V.push([l * sr | 0, UN[r() * 6 | 0], r(), r()]) }
    const jami = V.reduce((s, v) => s + v[0], 0); if (jami > qoldi) break
    let ph = 0, t = 0, F = V[0][1].slice(), past = 0; for (let j = 0; j < 6; j++) y[j] = z[j] = 0
    const savol = r() < .3 ? .22 : -.2, chaq = r() < .18 ? 1.5 : 1
    for (const [m, U, und, ur] of V) for (let i = 0; i < m; i++, t++) {
      const u = i / m, env = Math.min(1, u / .16) * Math.min(1, (1 - u) / .3), f0 = o.f0 * chaq ** .5 * (1 + savol * t / jami + .1 * ur * Math.sin(u * Math.PI) + .012 * Math.sin(t / sr * 33))
      ph += f0 / sr; if (ph >= 1) ph -= 1
      const g = ph < .6 ? (ph < .42 ? Math.sin(ph / .84 * Math.PI) ** 2 : Math.cos((ph - .42) / .36 * Math.PI) ** 2) : 0, manba = g - past + (u < .14 && und > .45 ? (r() - .5) * .5 : (r() - .5) * .035); past = g
      let s = 0; for (let f = 0; f < 3; f++) { F[f] += (U[f] * o.bo - F[f]) * .0016 * 22050 / sr; const bw = [90, 120, 190][f], q = Math.exp(-Math.PI * bw / sr), a1 = 2 * q * Math.cos(TAU * F[f] / sr), v = manba * (1 - q) * 6 * Math.sin(TAU * F[f] / sr) + a1 * y[f] - q * q * y[f + 3]; y[f + 3] = y[f]; y[f] = v; s += v * [1, 1.7, 1.3][f] }
      z[0] += (s - z[0]) * o.lp; z[1] += (z[0] - z[1]) * o.lp; const w = z[1] * env * o.v * chaq, k = (i0 + t) % n; L[k] += w * yL; R[k] += w * yR
      const e = (k + dk) % n, e2 = (k + dk * 2 + 411) % n; L[e] += w * yR * .4; R[e] += w * yL * .4; L[e2] += w * .2; R[e2] += w * .2 // devor va ayvondan qaytgan aks
    }
    yield; const dam = (.25 + r() * r() * 2.2) * sr | 0; i0 = (i0 + jami + dam) % n; qoldi -= jami + dam
  }
}
const tekisla = (A, rms) => { let s = 0, n = 0, m = 0; for (const a of A) { for (const v of a) s += v * v; n += a.length } const k = rms / Math.sqrt(s / n || 1); for (const a of A) for (let i = 0; i < a.length; i++) { const v = a[i] * k; a[i] = Math.abs(v) < .5 ? v : Math.sign(v) * (.5 + .4 * Math.tanh((Math.abs(v) - .5) / .4)); m = Math.max(m, Math.abs(a[i])) } return m }
// bo'lib-bo'lib hisoblaydi, o'yin qotmasin
export async function govur(sr, sek, odam, dam = () => new Promise(q => setTimeout(q, 12)), r = Math.random) {
  const n = sr * sek | 0, L = new Float32Array(n), R = new Float32Array(n); let t0 = performance.now(); for (let i = 0; i < odam; i++) { const ayol = i % 2, uzoq = i < 3 ? .5 : 1 + r() * 2; for (const _ of gapir(L, R, sr, r, { f0: ayol ? 185 + r() * 60 : 98 + r() * 45, bo: ayol ? 1.15 : 1, tez: .9 + r() * .35, pan: r() * 1.7 - .85, uzoq, v: i < 3 ? .8 : 1 / uzoq, lp: i < 3 ? .85 : Math.min(.8, 1.05 / uzoq ** .7) })) if (performance.now() - t0 > 5) { await dam(); t0 = performance.now() } }
  tekisla([L, R], .11); return [L, R]
}
export function jizz(sr, sek, r = Math.random) { // yog' cho'g'ga tomganda jizillaydi, chirsillaydi
  const n = sr * sek | 0, A = new Float32Array(n); let h = 0, past = 0, e = .3, c = 0; const uch = 900
  for (let i = 0; i < n; i++) { if (r() < 1.6 / sr) e = 1; e += (.22 - e) * 3.2 / sr; if (r() < 13 / sr) c = .5 + r(); c *= Math.exp(-900 / sr); const w = r() * 2 - 1; h = .72 * (h + w - past); past = w; A[i] = h * e * .5 + w * c * 1.4 } 
  for (let i = 0; i < uch; i++) A[i] = A[i] * i / uch + A[n - uch + i] * (1 - i / uch); tekisla([A], .08); return A.subarray(0, n - uch)
}
const buf = (ac, C, sr) => { const b = ac.createBuffer(C.length, C[0].length, sr); C.forEach((c, i) => b.copyToChannel(c, i)); return b }
let tayyor = null // buferlar bir marta hisoblanadi
export class BozorOvoz {
  constructor(ac, out, tel) {
    this.ac = ac; this.G = ac.createGain(); this.G.gain.value = 0; this.F = ac.createBiquadFilter(); this.F.type = 'lowpass'; this.F.frequency.value = 900; this.F.Q.value = .4; this.P = ac.createStereoPanner(); this.F.connect(this.P).connect(this.G).connect(out); this.g = ac.createGain(); this.j = ac.createGain(); this.j.gain.value = 0; this.g.connect(this.F); this.j.connect(this.F); this.keyin = 0; this.uch = false; this.v = 0
    const sr = 22050; tayyor ||= (async () => [buf(ac, await govur(sr, tel ? 9 : 13, tel ? 11 : 18), sr), buf(ac, [jizz(sr, 5)], sr)])(); tayyor.then(([a, b]) => { this.nb = b; for (const [x, g] of [[a, this.g], [b, this.j]]) { const s = ac.createBufferSource(); s.buffer = x; s.loop = true; s.connect(g); s.start() } this.bor = true }).catch(() => { tayyor = null })
  }
  shov(t, d, v, fr, q) { const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain(); s.buffer = this.nb; b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(this.F); s.start(t, Math.random() * 4); s.stop(t + d + .02) }
  jar(t, fr, d, v) { for (const [k, w] of [[1, 1], [2.71, .45], [4.9, .2]]) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.frequency.value = fr * k; g.gain.setValueAtTime(v * w, t); g.gain.exponentialRampToValueAtTime(.0001, t + d / k ** .5); o.connect(g).connect(this.F); o.start(t); o.stop(t + d + .02) } }
  gu(t) { for (const [a, f, d] of [[0, 300, .22], [.27, 345, .55], [.9, 290, .3]]) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t + a); o.frequency.linearRampToValueAtTime(f * .9, t + a + d); g.gain.setValueAtTime(.0001, t + a); for (let i = 0; i <= 6; i++) g.gain.linearRampToValueAtTime((i % 2 ? .035 : .016) * (i === 6 ? .01 : 1), t + a + d * (i + 1) / 7); o.connect(g).connect(this.F); o.start(t + a); o.stop(t + a + d + .03) } }
  // o: { v: umumiy 0..1, mangal: 0..1, ochiq: 0..1 (eshik), yon: -1..1, kam: odam kamligi, uch: kaptar uchdimi, qush }
  yur(o) {
    const { ac } = this, t = ac.currentTime, s = (p, v, k = .35) => p.setTargetAtTime(v, t, k); this.v = o.v; s(this.G.gain, o.v * .62); s(this.g.gain, o.kam); s(this.j.gain, o.mangal * .5); s(this.F.frequency, 750 + 6500 * o.ochiq, .25); s(this.P.pan, o.yon)
    if (!this.bor || o.v < .12) { this.uch = o.uch; return }
    if (o.uch && !this.uch) for (let i = 0; i < 16; i++) this.shov(t + i * .075 + Math.random() * .03, .07, .5 * (1 - i / 18), 750 + Math.random() * 500, .8); this.uch = o.uch
    if (t > this.keyin) { this.keyin = t + 1.1 + Math.random() * 2.6; const q = Math.random(); if (q < .35) { this.jar(t, 1900 + Math.random() * 900, .16, .03); if (q < .15) this.jar(t + .13, 2300 + Math.random() * 500, .13, .02) } else if (q < .6) { this.shov(t, .3, .16 * o.mangal, 2600, 2); this.jar(t + .3, 620, .3, .035 * o.mangal) } else if (q < .8 && o.qush && !o.uch) this.gu(t) }
  }
  jim() { this.v = 0; this.G.gain.cancelScheduledValues(0); this.G.gain.value = 0; this.G.gain.setValueAtTime(0, this.ac.currentTime) }
}
