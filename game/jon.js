// Ko'cha hayoti: so'rida choy, skameykada suhbat, koptok, supurgi, sotuvchi va xaridor, taksofon
import * as T from './vendor/three.module.min.js'
import { Build, LEN } from './real.js'
const HP = Math.PI / 2, km = {}, bir = (n, f) => (km[n] ||= (() => { const k = new Build(); f(k); return k })()).make()
const piyola = () => bir('piyola', k => { k.cyl('white', 0, 0, 0, .045, .026, .045, '#2f7fa8', { seg: 12 }); k.cyl('white', 0, .018, 0, .046, .046, .012, '#f1efe8', { seg: 12 }) })
const supurgi = () => bir('supurgi', k => { k.cyl('bark', 0, 0, 0, .014, .014, 1.5, '#b08a58', { seg: 6 }); for (let i = 0; i < 9; i++) k.cyl('bark', (i % 3 - 1) * .035, -.9, ((i / 3 | 0) - 1) * .03, .012, .03, .5, ['#b7974f', '#a5853f', '#c4a45c'][i % 3], { seg: 5, rx: ((i / 3 | 0) - 1) * -.12, rz: (i % 3 - 1) * .16 }); k.cyl('cloth', 0, -.68, 0, .045, .05, .06, '#8c2f28', { seg: 8 }) })
const gazeta = () => bir('gazeta', k => { for (const s of [-1, 1]) { k.box('matte', s * .14, 0, .02, .28, .38, .004, '#e4e0d4', { ry: -s * .25 }); k.box('matte', s * .14, .13, .017, .22, .05, .004, '#3a3a3a', { ry: -s * .25 }); for (let i = 0; i < 4; i++) k.box('matte', s * .14, .05 - i * .055, .017, .23, .016, .004, '#a7a296', { ry: -s * .25 }); k.box('matte', s * .14, .135, .025, .23, .06, .004, s > 0 ? '#8c2f28' : '#33363a', { ry: -s * .25 }); k.box('matte', s * .19, -.02, .031, .11, .14, .004, '#7c7f80', { ry: -s * .25 }); for (let i = 0; i < 6; i++) k.box('matte', s * .075, .07 - i * .04, .012, .09, .014, .004, '#8f8b80', { ry: -s * .25 }) } })
const koptok = () => bir('koptok', k => { k.ball('matte', 0, 0, 0, .11, '#f0eee8', { seg: 14 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; k.ball('matte', Math.cos(a) * .07, i % 2 ? .055 : -.055, Math.sin(a) * .07, .042, '#1d1e20', { seg: 7 }) } })
// Har joy uchun qatnashchilar: w - kim, x va z - joydan siljish (x: + uylar tomonga), ry: 0 = yo'l bo'ylab orqaga qarab
const yol = s => s > 0 ? -HP : HP
const SAHNA = {
  sori: (s, n) => [[[3, 16], [16, 15], [3, 0]][n % 3], 1].flat().slice(0, 2).map((w, i) => ({ w, x: .12, z: i ? -.82 : .82, ry: i ? 0 : Math.PI, o: { otir: .535, chor: 1, tur: 'choy' }, q: piyola })),
  skameyka: (s, n) => [[[20, 21]], [[0, 24]], [[16], 'oqi'], [[22, 23]], [[8, 18]], [[3, 5]]][n % 6].map((v, i, A) => i ? 0 : v.map((w, j) => ({ w, x: -.02, z: v.length > 1 ? (j ? -.4 : .42) : .1, ry: yol(s), o: { otir: .45, tur: A[1] || 'gap', yon: v.length > 1 ? (j ? 1 : -1) * -s : 0, osma: 1 }, q: A[1] ? gazeta : 0 }))).flat().filter(Boolean),
  non: (s, n) => [{ w: 2, x: .72, z: .1, ry: yol(s), o: { tur: 'sot' } }, ...(n % 2 ? [{ w: [14, 0, 4][n % 3], x: -.62, z: -.1, ry: yol(-s), o: { tur: 'gap' } }] : [])],
  poliz: (s, n) => [{ w: [15, 11][n & 1], x: -.35, z: 1.75, ry: yol(s) + s * .5, o: { tur: 'sot' } }, ...(n % 3 ? [{ w: [10, 19, 8][n % 3], x: -1.3, z: -.3, ry: yol(-s), o: { tur: 'gap' } }] : [])],
  kvas: (s, n) => [{ w: 17, x: -1.05, z: 1.75, ry: yol(s), o: { tur: 'sot' } }, { w: [25, 9, 21][n % 3], x: -1.2, z: .55, ry: yol(-s) + s * .5, o: { tur: 'choy' }, q: piyola }],
  gazeta: (s, n) => [{ w: [5, 6, 8][n % 3], x: -1.75, z: .35, ry: yol(-s), o: { tur: 'oqi' }, q: gazeta }],
  taksofon: (s, n) => [{ w: [18, 20, 7][n % 3], x: -.12, z: n & 1 ? .5 : -.5, ry: yol(-s), o: { tur: 'tel' } }],
  supur: (s, n) => [{ w: [14, 19][n & 1], x: 0, z: 0, ry: n & 1 ? 0 : Math.PI, o: { tur: 'supur', f: 0 }, q: supurgi, yur: 1 }],
  koptok: s => [{ w: 25, x: 0, z: 2.6, ry: Math.PI, o: { tur: 'tep', k: 0 }, bola: 0 }, { w: 24, x: 0, z: -2.6, ry: 0, o: { tur: 'tep', k: 0 }, bola: 1 }]
}
const TUNDA = ['taksofon', 'skameyka', 'non']
// i - bo'lak, J - k.jon. Qaytadi: jonli odamlar ro'yxati
export function jonla(i, J, { person, put, tel, tun, yom, joy }) {
  const L = []; J.forEach(([t, s, x, z], n) => {
    const h = Math.abs(i * 7 + n * 3 + (s > 0 ? 5 : 0)); if (tun && !TUNDA.includes(t) || yom && !['taksofon', 'gazeta'].includes(t) || tel && h % 3 === 0 || joy(i * LEN - z, s)) return
    const A = SAHNA[t](s, h), kop = t === 'koptok' ? put(koptok()) : null, o = { m: kop, x, z, L: [] }
    for (const a of A) { const P = person(a.w); if (a.q) P.buyum(a.q()); const c = { P, a, x: x + s * a.x, z: z + a.z, d: i * LEN - z - a.z, ry: a.ry, o: { ...a.o }, z0: z + a.z, ph: h, kop }; o.L.push(c); L.push(c) }
    if (kop) L.push({ kop: o, d: i * LEN - z })
  }); return L
}
const DAVR = 2.7 // koptok bir borib keladi
export function yurgiz(L, t, dt, Sd, i) {
  for (const c of L) {
    if (!c.P) { // koptok: 25 tepadi, 24 qaytaradi; tepish 0.55 da tegadi
      const o = c.kop, f = (t % (DAVR * 2)) / DAVR, y = f < 1 ? 1 : -1, u = f % 1, g = Math.min(1, u / .72), e = 1 - (1 - g) ** 1.8, z = (2.15 - 4.3 * e) * y; o.m.position.set(o.x + Math.sin(t * .7) * .12 * Math.sin(Math.PI * e), .15 + .11 + Math.abs(Math.sin(e * Math.PI * 2)) * .28 * (1 - e), Sd - i * LEN + o.z + z); o.m.rotation.x = -z * 7; continue
    }
    const { P, a, o } = c; let z = c.z, x = c.x
    if (a.bola != null) { const f = (t % (DAVR * 2)) / DAVR, u = (a.bola ? f + 1 : f) % 2; o.k = u > 1.76 ? (u - 1.76) / .44 : u < .2 ? (u + .24) / .44 : 0; z += (a.bola ? 1 : -1) * (o.k > 0 ? .12 * Math.sin(o.k * Math.PI) : 0) }
    if (a.yur) { o.f = t * 2.6 + c.ph; c.s = (c.s || 0) + dt * .16 * (c.y ||= 1); if (Math.abs(c.s) > 2.6) c.y = -Math.sign(c.s); const q = c.y > 0 ? 0 : Math.PI; let dq = q - c.ry; c.ry += dq * Math.min(1, dt * 2.5); z = c.z0 + c.s; o.walk = .25; o.step = c.s * 7 }
    P.g.position.set(x, .15, Sd - i * LEN + z); P.g.rotation.set(0, c.ry, 0); P.jon(t, o)
  }
}
