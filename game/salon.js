// Avtobus ichi: yo'lovchi bo'lib ketganda ko'rinadi. O'lchamlari avtobus.js dagi kuzovdan, oldi -Z da. Tashqi kuzov shu payt yashiriladi, derazalar ochiq joy.
import * as T from './vendor/three.module.min.js'
import { Build } from './real.js'
import { AVTOBUS, lavha } from './avtobus.js'
export const POL = .55, KOZ = 1.27 // pol balandligi, o'tirgan odam ko'zi poldan
const HP = Math.PI / 2, SARIQ = '#e0ad1c', DEVOR = '#d5d6d1', KUL = '#8d9396', TUN = '#1b1f22', kesh = {}
const olcham = t => t === 'bohdan' ? { ...AVTOBUS.kichik, W: 2.3, H: 2.62, bel: 1.3, tepa: 2.28 } : AVTOBUS[t]
// o'rindiqlar: [x, z]. Eshik oldi bo'sh qoladi
function joylar(C) { const L = [], q = C.W / 2 - .37, a = -C.L / 2 + 2.45, b = C.L / 2 - .75, kichik = C.L < 9; for (let z = a; z < b; z += .82) { L.push([-q, z]); if (!kichik) L.push([-q + .47, z]); if (!C.esh.some(([x, y]) => z > x - .5 && z < y + .45)) { L.push([q, z]); if (z > 1.2 && !kichik) L.push([q - .47, z]) } } return L }
function qur(t) {
  if (kesh[t]) return kesh[t]; const C = olcham(t), k = new Build(), { L, W, H, bel: B, tepa: U } = C, w = W / 2 - .03, l = L / 2 - .05, J = joylar(C), tom = H - .1, mat = t === 'o405' ? '#7b4a38' : t === 'konekto' ? '#2f5f8f' : '#3b5a70'
  k.box('matte', 0, POL - .04, 0, W - .06, .08, L - .1, '#5d6265'); for (let z = -l + .6; z < l; z += .3) k.box('matte', 0, POL + .003, z, .62, .008, .02, '#4a4f52'); k.box('matte', 0, tom, 0, W - .06, .06, L - .1, '#e6e6e1')
  for (const s of [-1, 1]) k.box('lamp', s * .56, tom - .04, .2, .16, .02, L - 3, '#f4f1e2')
  const tik = (x, z) => k.cyl('metal', x, (POL + tom) / 2, z, .018, .018, tom - POL, SARIQ, { seg: 8 })
  for (const s of [-1, 1]) { const E = s > 0 ? C.esh : [], X = s * w, ch = [-l]; for (const [a, b] of E) ch.push(a, b); ch.push(l)
    k.box('matte', X, (U + tom) / 2, 0, .05, tom - U, L - .1, DEVOR); k.box('matte', X - s * .1, tom - .1, 0, .2, .14, L - .1, '#e2e2dc')
    for (let i = 0; i < ch.length; i += 2) { const a = ch[i], b = ch[i + 1], m = (a + b) / 2, u = b - a; if (u < .1) continue; k.box('matte', X, (POL + B) / 2, m, .05, B - POL, u, DEVOR); k.box('matte', X - s * .03, B, m, .07, .04, u, KUL); const n = Math.max(1, Math.round(u / 1.42)); for (let j = 0; j <= n; j++) k.box('matte', X, (B + U) / 2, a + u * j / n, .06, U - B, .07, TUN) }
    for (const [a, b] of E) { const m = (a + b) / 2; for (const z of [a + .03, m, b - .03]) k.box('matte', X, (POL + U) / 2, z, .05, U - POL, .05, TUN); for (const y of [POL + .05, U - .03]) k.box('matte', X, y, m, .05, .08, b - a, TUN); for (const z of [a - .06, b + .06]) tik(s * (w - .28), z); k.box('matte', s * (w - .16), 1.1, a - .06, .3, .7, .03, KUL) }
    k.tube('metal', [[s * .5, tom - .2, -l + 1.9], [s * .5, tom - .2, l - .6]], .016, SARIQ, { n: 1, seg: 8 }) // tutqich va unga osilgan qayishlar
    for (let z = -l + 2.5; z < l - .8; z += .95) { k.box('matte', s * .5, tom - .3, z, .012, .2, .03, '#33373a'); k.tube('matte', [[s * .5, tom - .39, z - .055], [s * .5, tom - .5, z - .075], [s * .5, tom - .5, z + .075], [s * .5, tom - .39, z + .055]], .011, '#e6e2d6', { n: 6, seg: 6 }) }
    for (const z of C.oq) k.box('matte', s * (w - .17), POL + .13, z, .34, .26, .98, KUL) }
  // oldi: haydovchi joyi, asboblar taxtasi, peshoyna romi; orqa devor
  k.box('matte', 0, (POL + 1.06) / 2, -l, W - .1, 1.06 - POL, .06, TUN); k.box('matte', 0, 1.0, -l + .24, W - .12, .1, .46, '#2a2f33'); k.box('matte', 0, (H - .46 + tom) / 2, -l, W - .1, tom - H + .46, .1, DEVOR); for (const s of [-1, 1]) k.box('matte', s * (w - .03), (1.06 + tom) / 2, -l, .09, tom - 1.06, .1, TUN)
  const hx = -W / 2 + .6, hz = -l + 1.12; k.box('matte', hx, 1.04, -l + .4, .62, .16, .3, '#22272a', { rx: -.4 }); k.add('matte', new T.TorusGeometry(.235, .018, 8, 26), hx, 1.12, -l + .6, '#15181a', { rx: -1.05 }); k.tube('matte', [[hx, 1.1, -l + .6], [hx, .9, -l + .42]], .03, '#15181a', { n: 1, seg: 8 })
  k.box('cloth', hx, POL + .42, hz, .5, .12, .48, '#30363a'); k.box('cloth', hx, POL + .78, hz + .25, .48, .72, .1, '#30363a'); k.box('matte', hx + .1, POL + .55, hz + .45, W / 2 - .1, 1.1, .04, KUL); tik(hx + W / 4 + .05, hz + .45)
  k.box('matte', 0, (POL + 1.62) / 2, l, W - .1, 1.62 - POL, .06, DEVOR); k.box('matte', 0, (2.4 + tom) / 2, l, W - .1, tom - 2.4, .06, DEVOR); for (const s of [-1, 1]) k.box('matte', s * (w - .06), 2, l, .16, .84, .07, TUN)
  // o'rindiqlar
  for (const [x, z] of J) { k.box('matte', x, POL + .2, z, .06, .4, .06, KUL); k.box('matte', x, POL + .4, z, .43, .05, .42, '#70777a'); k.box('cloth', x, POL + .435, z, .4, .04, .38, mat); k.box('matte', x, POL + .76, z + .235, .43, .64, .045, '#70777a', { rx: .1 }); k.box('cloth', x, POL + .76, z + .205, .38, .54, .03, mat, { rx: .1 }); k.tube('metal', [[x - .16, POL + 1.05, z + .27], [x - .14, POL + 1.13, z + .28], [x + .14, POL + 1.13, z + .28], [x + .16, POL + 1.05, z + .27]], .012, SARIQ, { n: 6, seg: 6 }) }
  for (let z = -l + 3.2; z < l - 1; z += 2.46) tik(-W / 2 + 1.12, z)
  return kesh[t] = { k, C, J, hx, hz }
}
const ODAM = [5, 9, 20, 1, 18, 4, 23, 7, 11, 22, 17, 26]
// c: oqimdagi avtobus yoki izli transport (tramvay, trolleybus: ichi kuzovning o'zida chizilgan, bu yerda faqat odamlar qo'shiladi). D.person / qoyib - odam olish va qaytarish
export class Salon {
  constructor(c, D, kim) {
    this.c = c; if (c.iz) return this.izli(c, D, kim); const { k, C, J, hx, hz } = qur(c.avto), G = this.G = k.make(), n = D.TEL ? 4 : 8; c.m.add(G)
    // o'yinchi joyi: o'ng tomonda, deraza yonida
    const O = J.filter(q => q[0] > .5 && q[1] > -C.L / 2 + 3.2), men = O.sort((a, b) => Math.abs(a[1] - .9) - Math.abs(b[1] - .9))[0] || J[J.length >> 1]; this.men = [men[0] - .02, POL + KOZ, men[1] - .02]
    const B = J.filter(q => q !== men && !(q[0] > .3 && Math.abs(q[1] - men[1]) < .3)); this.L = []; const qoy = (w, x, y, z, ry, o) => { const P = D.person(w); G.add(P.g); P.g.position.set(x, y, z); P.g.rotation.set(0, ry, 0); this.L.push({ P, o, ish: 1 }) }
    qoy(kim === 0 ? 16 : 0, hx, POL, hz, Math.PI, { otir: .43, tur: 'rul' })
    const W = ODAM.filter(w => w !== kim), s = Math.random() * W.length | 0; for (let i = 0; i < n && B.length; i++) { const oldi = B.filter(q => q[1] < men[1] - .4), A = i < n * .75 && oldi.length ? oldi : B, q = A[Math.random() * A.length | 0]; B.splice(B.indexOf(q), 1); qoy(W[(s + i) % W.length], q[0], POL, q[1], Math.PI, { otir: .43, tur: ['', 'gap', '', 'oqi_'][i % 4] }) }
    if (!D.TEL) qoy(W[(s + n) % W.length], .1, POL, -C.L / 2 + 3.3, HP, { tur: 'tel' })
    const m = this.lv = new T.Mesh(new T.PlaneGeometry(1.5, .235), null); m.position.set(.25, C.H - .28, -C.L / 2 + .12); G.add(m); this.yoz(); this.korin(true)
  }
  izli(c, D, kim) {
    const { J, rul } = c.m.userData, G = this.G = new T.Group(), n = D.TEL ? 4 : 8, o_ = .455; c.m.add(G); this.L = []; const qoy = (w, x, y, z, ry, o) => { const P = D.person(w); G.add(P.g); P.g.position.set(x, y, z); P.g.rotation.set(0, ry, 0); this.L.push({ P, o, ish: 1 }) }
    const E = c.C.doors, ochiq = z => Math.min(3, ...E.filter(d => d < z).map(d => z - d)) + Math.min(1.2, ...E.filter(d => d > z).map(d => d - z)) - Math.abs(z) * .05, men = J.filter(q => q[0] > 0 && q[2] > -c.L / 2 + 3.2).sort((a, b) => ochiq(b[2]) - ochiq(a[2]))[0]; // oldida eshik ustuni bo'lmagan deraza yoni
    this.men = [men[0] - .02, men[1] + KOZ + (c.tur === 'tram' ? .09 : 0), men[2] - .02]; qoy(kim === 0 ? 16 : 0, ...rul, Math.PI, { otir: .48, tur: 'rul' })
    const B = J.filter(q => q !== men && !(q[0] > 0 && Math.abs(q[2] - men[2]) < 1)), W = ODAM.filter(w => w !== kim), s = Math.random() * W.length | 0; for (let i = 0; i < n && B.length; i++) { const old = B.filter(q => q[2] < men[2] - .4), A = i < n * .75 && old.length ? old : B, q = A[Math.random() * A.length | 0]; B.splice(B.indexOf(q), 1); qoy(W[(s + i) % W.length], ...q, Math.PI, { otir: o_, tur: ['', 'gap', '', 'oqi_'][i % 4] }) }
    this.ichi = true
  }
  yoz() { if (this.lv) this.lv.material = lavha(this.c.yo?.no || '', this.c.yo?.nom || 'AVTOSAROYGA') }
  // ichkaridan qaralganda tashqi kuzov, tashqaridan qaralganda salon yashirinadi
  korin(ichi) { this.ichi = ichi; if (this.c.iz) return; for (const o of this.c.m.children) o.visible = o === this.G ? ichi : !ichi }
  kadr(t) { if (this.ichi) for (const o of this.L) o.P.jon(t, o.o) }
  yop(qoyib) { for (const o of this.L) qoyib(o.P); this.G.removeFromParent(); if (this.c.iz) return; this.lv.geometry.dispose(); for (const o of this.c.m.children) o.visible = true }
}
