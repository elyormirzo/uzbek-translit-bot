// Ichki yonuv motori ovozi (yozuvsiz, kodda yasaladi): gaz bosilsa kuchayadi va aylanishi ko'tariladi, vites almashganda tushadi.
// Tormoz: kolodka shig'illashi, keskin bosilsa g'ildirak chiyillashi, avtobusda to'xtaganda havo chiqishi
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
// n: silindr, sal/qiz: salt va eng yuqori aylanish, v: viteslar almashadigan tezlik (m/s), past: ovoz qalinligi, diz: dizel taqillashi
const TUR = {
  planeta: { n: 1, sal: 1000, qiz: 5200, V: [5, 9, 14, 19], past: 820, diz: .35, kuch: .95 }, // ikki taktli bitta silindr
  yamaha: { n: 1, sal: 1400, qiz: 7800, V: [6, 11, 16, 22], past: 1050, diz: .1, kuch: .8 },
  kichik: { n: 3, sal: 950, qiz: 5200, V: [5, 9, 13, 18], past: 900, diz: 0, kuch: .8 }, // Tiko, Matiz, Damas
  yengil: { n: 4, sal: 820, qiz: 4600, V: [5.5, 10, 15, 21], past: 720, diz: 0, kuch: .85 },
  eski: { n: 4, sal: 780, qiz: 4300, V: [5, 9, 14], past: 560, diz: .15, kuch: 1 }, // Jiguli, Volga, Moskvich, Niva
  dizel: { n: 6, sal: 560, qiz: 2300, V: [3.5, 7, 10.5, 15], past: 420, diz: .6, kuch: 1.1 } // avtobus
}
export const motorTuri = id => id === 'planeta' || id === 'yamaha' ? id : ['tiko', 'matiz', 'damas'].includes(id) ? 'kichik' : ['jiguli', 'shestyorka', 'devyatka', 'volga', 'moskvich', 'aleko', 'niva', 'desyatka'].includes(id) ? 'eski' : id === 'bus' ? 'dizel' : 'yengil'
// motor bir necha aylanishi: har portlash - so'nuvchi tebranish va shovqin. yuk: gaz bosilgandagi qattiqroq qavat
const ASOS = 2000
function halqa(ac, q, yuk) {
  const R = ac.sampleRate, otish = ASOS / 120 * q.n, N = q.n * 10, n = Math.round(R * N / otish), b = ac.createBuffer(1, n, R), a = b.getChannelData(0)
  for (let i = 0; i < N; i++) { const t0 = Math.round((i + (Math.random() - .5) * .05) / otish * R), k = (1 + ((i % q.n) - q.n / 2) * .07) * (.9 + Math.random() * .2), L = Math.round(R * .05), f1 = yuk ? 105 : 82, f2 = yuk ? 265 : 190; let s = 0
    for (let j = 0; j < L; j++) { const t = j / R, sh = Math.random() * 2 - 1; s += (sh - s) * (yuk ? .32 : .16); const y = Math.sin(6.283 * f1 * t) * Math.exp(-t * 55) + Math.sin(6.283 * f2 * t) * Math.exp(-t * 95) * (yuk ? .8 : .4) + s * Math.exp(-t * 130) * (yuk ? .9 : .35) + sh * Math.exp(-t * 700) * q.diz * .8; a[(t0 + j + n) % n] += y * k * Math.min(1, j / 12) } }
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(a[i])); for (let i = 0; i < n; i++) a[i] *= .8 / m; return b
}
export class Motor {
  constructor(ac, out) {
    this.ac = ac; this.out = out; this.B = {}; this.rpm = 0; this.vit = 0; this.almash = 0
    const g = this.g = ac.createGain(); g.gain.value = 0; const lp = this.lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .6; const p = ac.createBiquadFilter(); p.type = 'peaking'; p.frequency.value = 130; p.gain.value = 5; lp.connect(p).connect(g).connect(out); this.ga = ac.createGain(); this.gb = ac.createGain(); this.ga.connect(lp); this.gb.connect(lp)
    // shovqin manbai: shina, kolodka, chiyillash, havo
    const n = this.nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const S = (tur, f, Q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = n; s.loop = true; b.type = tur; b.frequency.value = f; b.Q.value = Q; v.gain.value = 0; s.connect(b).connect(v).connect(out); s.start(0, Math.random()); return { g: v.gain, f: b.frequency } }
    this.shina = S('lowpass', 300, .5); this.kol = S('bandpass', 1500, 1.2); this.chiy = S('bandpass', 950, 14); this.chiy2 = S('bandpass', 1430, 18) }
  tayyor(tur) { if (this.tur === tur) return; this.toxta(); this.tur = tur; this.q = TUR[tur]; const [a, b] = this.B[tur] ||= [halqa(this.ac, this.q, 0), halqa(this.ac, this.q, 1)]; this.s = [[a, this.ga], [b, this.gb]].map(([b, g]) => { const s = this.ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); return s }); this.rpm = this.q.sal; this.vit = 0 }
  toxta() { for (const s of this.s || []) s.stop(); this.s = null; this.tur = null; for (const g of [this.g.gain, this.shina.g, this.kol.g, this.chiy.g, this.chiy2.g]) { g.cancelScheduledValues(0); g.setTargetAtTime(0, this.ac.currentTime, .05) } this.v0 = 0 }
  // v - tezlik, gaz va tormoz 0..1, keskin - qo'l tormozi; buril - g'ildirak burilishi, ich - salon ichida
  yur(tur, v, gaz, tor, dt, { keskin = 0, buril = 0 } = {}) {
    this.tayyor(tur); const q = this.q, t = this.ac.currentTime, V = q.V; while (this.vit < V.length && v > V[this.vit] * (.72 + gaz * .3)) { this.vit++; this.almash = .28 } while (this.vit && v < V[this.vit - 1] * (.5 + gaz * .12)) { this.vit--; this.almash = .2 }
    this.almash = Math.max(0, this.almash - dt); const past = this.vit ? V[this.vit - 1] * .25 : 0, tepa = V[this.vit] ?? V.at(-1) * 1.35, n = clamp((v - past) / (tepa - past), 0, 1), bosh = this.almash ? 0 : gaz, maq = q.sal + (q.qiz - q.sal) * clamp(n * .72 + bosh * (v < 2 ? .34 : .16), 0, 1); this.rpm += (maq - this.rpm) * (1 - Math.exp(-dt * (maq > this.rpm ? 4.5 : 3)))
    const r = this.rpm / ASOS, nis = this.rpm / q.qiz; for (const s of this.s) s.playbackRate.setTargetAtTime(r, t, .04); this.ga.gain.setTargetAtTime(.55 * (1 - bosh * .5), t, .07); this.gb.gain.setTargetAtTime(bosh * (.55 + nis * .5), t, .07); this.lp.frequency.setTargetAtTime(q.past * (1 + bosh * 2.1 + nis * 1.6), t, .08); this.g.gain.setTargetAtTime(q.kuch * (.19 + nis * .1 + bosh * .2), t, .08)
    this.shina.g.setTargetAtTime(Math.min(.11, v * .006), t, .2); this.shina.f.setTargetAtTime(220 + v * 28, t, .2)
    const sek = clamp(v / 9, 0, 1); this.kol.g.setTargetAtTime(tor * (.3 + sek * .7) * (v > .3 ? .17 : 0), t, .06); this.kol.f.setTargetAtTime(1100 + v * 60, t, .1)
    const ch = v > 3 ? clamp(Math.max(keskin, (tor - .8) * 3.2 * clamp((v - 6) / 5, 0, 1), (Math.abs(buril) - .34) * 3 * clamp((v - 8) / 5, 0, 1)), 0, 1) : 0; this.chiy.g.setTargetAtTime(ch * .5, t, .05); this.chiy2.g.setTargetAtTime(ch * .34, t, .05); this.chiy.f.setTargetAtTime(760 + v * 22, t, .08); this.chiy2.f.setTargetAtTime(1180 + v * 30, t, .08)
    if (tur === 'dizel' && v < .15 && this.v0 >= .15) this.havo(); this.v0 = v }
  havo() { const a = this.ac, t = a.currentTime, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; b.type = 'highpass'; b.frequency.value = 2400; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .7); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + .75) }
}
