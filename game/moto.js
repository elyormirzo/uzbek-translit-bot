// Mototsikllar: o'yin uchun kodda yasalgan. IJ Planeta-5 (90-yillar) va Yamaha YBR 125 (2000-yillar). Old tomoni -z
import * as T from './vendor/three.module.min.js'
import { Build, sifat } from './real.js'
const PI = Math.PI, HP = PI / 2, kesh = {}
// L, W, H - to'siq o'lchami; R - g'ildirak; oz, rz - g'ildirak o'qlari; ot - egar balandligi, oj - o'tirish joyi
export const MOTO = {
  planeta: { L: 2.1, W: .8, H: 1.15, R: .315, oz: -.7, rz: .68, ot: .77, oj: .16, tur: 0 },
  yamaha: { L: 2, W: .78, H: 1.1, R: .305, oz: -.66, rz: .64, ot: .77, oj: .14, tur: 1 }
}
const G0 = new T.Vector3(), A0 = new T.Vector3(), H0 = new T.Vector3(), B0 = new T.Vector3(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion()
const past = () => sifat.q < 1
function gildirak(M) { // kegayli yoki quyma disk
  const k = new Build(), R = M.R, q = past(), e = { rz: HP }, N = q ? 20 : 32
  k.add('sath', new T.TorusGeometry(R - .045, .047, q ? 8 : 12, N).rotateY(HP), 0, 0, 0, '#19191a'); k.add('metal', new T.TorusGeometry(R - .088, .016, 6, N).rotateY(HP), 0, 0, 0, M.tur ? '#2a2c2f' : '#d5d9db')
  k.cyl('metal', 0, 0, 0, .05, .05, .13, '#b9bdc0', { ...e, seg: 14 }); k.cyl('metal', M.tur ? .085 : 0, 0, 0, M.tur ? .12 : .078, M.tur ? .12 : .078, M.tur ? .006 : .09, '#9da2a6', { ...e, seg: 20 })
  if (M.tur) for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.box('metal', 0, Math.cos(a) * R * .38, Math.sin(a) * R * .38, .03, R * .6, .034, '#2a2c2f', { rx: a }) }
  else for (let i = 0; i < (q ? 12 : 24); i++) { const a = i * 2 * PI / (q ? 12 : 24), s = i % 2 ? .02 : -.02; k.box('metal', s, Math.cos(a) * R * .38, Math.sin(a) * R * .38, .004, R * .68, .004, '#d7dbdd', { rx: a + (i % 4 < 2 ? .16 : -.16) }) }
  return k
}
// rul bilan birga buriladigan qism: vilka, qanot, chiroq, rul. Boshi (0, 0, oz) ustunida
function oldi(M, c) {
  const k = new Build(), R = M.R, y = M.tur, X = '#c9cdd0', Q = '#1c1d1f', z = z => z - M.oz - .0; for (const s of [-1, 1]) { k.tube('metal', [[s * .085, R, 0], [s * .085, .62, .12], [s * .085, .93, .235]], .021, X, { n: 4 }); k.tube(y ? 'sath' : 'metal', [[s * .085, R - .02, 0], [s * .085, .55, .092]], .029, y ? Q : '#9aa0a4', { n: 3 }) }
  k.add('paint', new T.CylinderGeometry(R + .035, R + .035, .11, past() ? 14 : 22, 1, true, .5, 1.9).rotateZ(HP), 0, R, 0, c); k.box(y ? 'sath' : 'metal', 0, .9, .225, .24, .035, .06, y ? Q : X); k.box(y ? 'sath' : 'metal', 0, .74, .165, .22, .035, .06, y ? Q : X)
  // chiroq
  if (y) { k.ball('paint', 0, .85, .07, .13, c, { s: [.95, 1.05, .8] }); k.ball('lamp', 0, .84, .005, .095, '#fff4dc', { s: [1, .9, .55], glow: .9 }); k.ball('sath', 0, .98, .1, .1, '#17181a', { s: [1, .55, .6] }) }
  else { k.cyl('metal', 0, .84, .07, .1, .07, .14, X, { rx: HP, seg: 20 }); k.ball('lamp', 0, .84, .005, .088, '#fff4dc', { s: [1, 1, .35], glow: .9 }); k.cyl('sath', 0, .965, .17, .05, .05, .05, Q, { rx: .5, seg: 14 }) }
  // rul, dastalar, ko'zgular, richaglar
  for (const s of [-1, 1]) { k.tube('metal', [[0, .97, .24], [s * .12, .975, .23], [s * .2, 1.04, .25], [s * .36, 1.05, .33]], .0125, y ? Q : X, { n: 10, seg: 7 }); k.add('sath', new T.CylinderGeometry(.018, .018, .12, 10).rotateZ(HP), s * .33, 1.05, .318, '#101011', { ry: s * -.5 }); k.tube('metal', [[s * .24, 1.05, .25], [s * .36, 1.04, .27]], .006, X, { n: 2, seg: 5 }); k.tube('metal', [[s * .22, 1.05, .25], [s * .27, 1.22, .24]], .006, X, { n: 3, seg: 5 }); k.add('metal', new T.CylinderGeometry(.055, .05, .018, 18).rotateX(HP), s * .285, 1.245, .245, '#2b2e31'); k.add('glass', new T.CylinderGeometry(.047, .047, .004, 18).rotateX(HP), s * .285, 1.245, .256, '#dfe8ee'); k.ball('lamp', s * .15, .83, .11, .03, '#ff9a2e', { glow: .5, seg: 10 }) }
  return k
}
function kuzov(M, c) {
  const k = new Build(), { R, oz, rz } = M, y = M.tur, X = '#c6cacd', Q = '#1b1c1e', A = '#a7acb0'
  // rama, orqa vilka, amortizator
  for (const s of [-1, 1]) { k.tube('sath', [[0, .88, oz + .27], [s * .09, .6, oz + .36], [s * .12, .28, -.22], [s * .12, .28, .2], [s * .1, .66, .34], [s * .1, .74, .72]], .017, Q, { n: 18, seg: 7 }); k.tube('sath', [[s * .1, .36, .14], [s * .1, R, rz]], .018, Q, { n: 2 }); k.tube('metal', [[s * .125, R + .05, rz - .02], [s * .115, .69, .47]], .012, X, { n: 2 }); k.tube('sath', [[s * .124, .42, rz - .05], [s * .116, .64, .51]], .028, y ? '#b3262a' : Q, { n: 6 })
    k.tube('metal', [[s * .1, .29, .02], [s * .24, .29, .02]], .012, X, { n: 2 }); k.box('sath', s * .235, .298, .02, .1, .022, .04, '#101011'); k.box('sath', s * .2, .36, .42, .09, .02, .035, '#101011') }
  k.tube('sath', [[0, .88, oz + .27], [0, .84, -.1], [0, .74, .3]], .022, Q, { n: 6 })
  // motor: karter, silindr qovurg'alari, karbyurator
  k.ball('metal', 0, .34, .04, .19, A, { s: [.82, .72, 1.15] }); for (const s of [-1, 1]) k.add('metal', new T.CylinderGeometry(.115, .125, .03, 20).rotateZ(HP), s * .155, .34, .07, '#bfc4c7'); const qov = past() ? 5 : 8, eg = y ? -.28 : -.12
  for (let i = 0; i < qov; i++) { const t = i / (qov - 1); k.add('metal', new T.CylinderGeometry(.1, .1, .014, 14), 0, .46 + t * .2, -.07 - t * .2 * Math.tan(-eg) * .6, y ? '#3a3d40' : '#8e9498', { rx: eg, s: [1, 1, 1.05] }) } k.cyl('metal', 0, .55, -.1, .07, .07, .22, '#7d8388', { rx: eg }); k.add('metal', new T.CylinderGeometry(.03, .03, .1, 10).rotateX(HP), 0, .55, .05, '#8f9599')
  // glushitel
  for (const s of y ? [1] : [-1, 1]) { k.tube('metal', [[s * .03, .6, -.18], [s * .1, .5, -.32], [s * .15, .27, -.2], [s * .16, .25, .2], [s * .17, .28, .36]], .021, y ? '#8d9195' : '#dde0e2', { n: 20 }); k.tube(y ? 'sath' : 'metal', [[s * .17, .28, .32], [s * .18, .33, .66], [s * .185, .36, .9]], y ? .045 : .038, y ? '#232426' : '#dde0e2', { n: 6, seg: 12 }); k.add('sath', new T.CylinderGeometry(.018, .018, .02, 10).rotateX(HP), s * .186, .363, .91, '#050505') }
  // bak, yon qopqoq, egar, orqa qanot, chiroq
  k.ball('paint', 0, .83, -.19, .2, c, { s: [y ? .78 : .72, .68, 1.38], seg: 26 }); if (y) for (const s of [-1, 1]) { k.ball('paint', s * .115, .79, -.3, .12, c, { s: [.45, .75, 1.35], seg: 18 }); k.ball('sath', s * .14, .7, -.36, .08, Q, { s: [.35, .9, 1.1] }) }
  k.cyl('metal', 0, .965, -.24, .032, .034, .02, X, { seg: 16 }); for (const s of [-1, 1]) k.ball('paint', s * .1, .58, .26, .14, c, { s: [.34, .8, 1.15], seg: 16 })
  const eS = (w, z0, z1, h) => { const S = new T.Shape(), a = w / 2, r = .05; S.moveTo(-a + r, 0); S.lineTo(a - r, 0); S.quadraticCurveTo(a, 0, a, h * .5); S.quadraticCurveTo(a, h, a - r, h); S.lineTo(-a + r, h); S.quadraticCurveTo(-a, h, -a, h * .5); S.quadraticCurveTo(-a, 0, -a + r, 0); const g = new T.ExtrudeGeometry(S, { depth: z1 - z0, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, z0); return g }
  k.add('sath', eS(.23, 0, .36, .075), 0, .71, .04, '#161617', { rx: .02 }); k.add('sath', eS(.21, 0, .3, .08), 0, y ? .745 : .72, .42, '#161617', { rx: y ? -.1 : 0 }); if (!y) k.box('metal', 0, .715, .4, .25, .014, .7, '#d9dcde')
  if (y) { for (const s of [-1, 1]) k.ball('paint', s * .09, .68, .52, .13, c, { s: [.4, .5, 1.9], seg: 16 }); k.tube('sath', [[-.1, .78, .6], [-.1, .83, .84], [.1, .83, .84], [.1, .78, .6]], .012, Q, { n: 14 }); k.box('sath', 0, .6, .86, .12, .05, .24, Q, { rx: .5 }) }
  else { k.add('paint', new T.CylinderGeometry(R + .05, R + .05, .15, past() ? 14 : 22, 1, true, 0, 2).rotateZ(HP), 0, R + .02, rz, c); k.tube('metal', [[-.11, .78, .5], [-.1, .84, .84], [.1, .84, .84], [.11, .78, .5]], .01, X, { n: 14 }) }
  k.box('lamp', 0, .7, .875, .12, .07, .04, '#c9201c', { glow: .8 }); for (const s of [-1, 1]) k.ball('lamp', s * .13, .68, .84, .027, '#ff9a2e', { glow: .5, seg: 10 }); k.box('sath', 0, .535, .915, .2, .15, .012, '#eceff0', { rx: -.12 })
  k.tube('sath', [[-.09, .27, .1], [-.22, .02, .18]], .011, Q, { n: 2 }) // tirgovuch
  return k
}
// yo'ldagi boshqa o'yinchi uchun sodda haydovchi
let HAY; const haydovchi = () => HAY ||= (() => { const k = new Build(), K = '#2b3542', S = '#22252b'; k.ball('paint', 0, 1.56, -.06, .145, '#b3262a', { s: [.92, 1, 1.08] }); k.ball('glass', 0, 1.55, -.12, .12, '#10151a', { s: [.9, .55, .9] }); k.ball('cloth', 0, 1.12, .1, .25, K, { s: [.82, 1.15, .6], rx: -.18 }); k.ball('cloth', 0, .87, .18, .18, S, { s: [1, .7, .9] })
  for (const s of [-1, 1]) { k.tube('cloth', [[s * .19, 1.33, .03], [s * .29, 1.12, -.1], [s * .32, 1.07, -.34]], .05, K, { n: 8 }); k.tube('cloth', [[s * .1, .86, .14], [s * .19, .7, -.22], [s * .2, .36, .02]], .068, S, { n: 10 }); k.ball('sath', s * .21, .33, -.03, .07, '#151515', { s: [.7, .6, 1.6] }) } return k })()
// yur: 1 - haydaladigan (g'ildiragi va ruli buriladi), 2 - ichida haydovchisi bor, 0 - turgan
export function motosikl(tur, c, yur = 0) {
  const M = MOTO[tur], k = a => tur + a + sifat.q, G = (kesh[k(c)] ||= kuzov(M, c)).make(), g = kesh[k('g')] ||= gildirak(M), O = new T.Group(), a = g.make(), b = g.make(); O.add((kesh[k('o' + c)] ||= oldi(M, c)).make()); O.position.z = M.oz; a.position.y = M.R; O.add(a); b.position.set(0, M.R, M.rz); G.add(O, b); for (const w of [a, b]) w.userData.R = M.R
  G.userData.wheels = [a, b]; G.userData.old = O; G.userData.moto = tur; G.rotation.order = 'YXZ'; if (yur) { const h = haydovchi().make(); G.add(h); G.userData.hay = h } else G.rotation.z = .12; return G
}
let KAS; const kaska = () => { KAS ||= (() => { const k = new Build(); k.ball('paint', 0, .1, .012, .148, '#b3262a', { s: [.9, 1, 1.06], seg: 22 }); k.ball('glass', 0, .095, .05, .125, '#1a2229', { s: [.95, .52, .95], seg: 18 }); k.box('sath', 0, .0, .13, .12, .045, .05, '#17181a'); return k })(); return KAS.make() }
// qahramon egarda: dubulg'asi, qo'li rulda, oyog'i pog'onada. og - yotish burchagi (chapga musbat)
export function egarda(P, v, t) {
  const M = MOTO[v.m.userData.moto], g = P.g, b = P.b, s = Math.sin(v.a), c = Math.cos(v.a), og = v.og || 0; g.visible = true; g.rotation.order = 'YXZ'; g.position.set(v.x + M.oj * s, v.y, v.z + M.oj * c); g.rotation.set(0, v.a + PI, -og); P.pose(t, 0, 0, 0, 0, 0); if (!b) return
  if (!P.kas) { P.kas = kaska(); b[4].add(P.kas) } P.kas.visible = true; const r = (n, x, y = 0, z = 0) => b[n].rotation.set(x, y, z), j = Math.min(1, Math.abs(v.v) / 22), st = v.st || 0, tur = Math.abs(v.v) < .6 ? 1 : 0
  b[0].position.y = M.ot + .1; b[0].position.x = 0; r(0, .04); r(1, .1 + j * .1); r(2, .12 + j * .12); r(3, -.1); r(4, -.12 - j * .16, -st * .5, og * .4)
  for (const [n, q] of [[11, 1], [14, -1]]) if (tur && q > 0) { r(n, -.42, 0, q * .3); r(n + 1, .5); r(n + 2, -.1) } else { r(n, -1.12, 0, q * .2); r(n + 1, 1.72); r(n + 2, -.5) }
  for (const [n, q] of [[5, 1], [8, -1]]) { r(n, -.86 - j * .2 + st * q * .25, 0, q * .36); r(n + 1, -.62 + j * .15 - st * q * .25, 0, -q * .22); r(n + 2, .25) }
  // qo'llar dastagacha aniq yetadi: ikki bo'g'in navbat bilan nishonga buriladi
  g.updateMatrixWorld(true); v.m.updateMatrixWorld(true); for (const [n, q] of [[5, -1], [8, 1]]) { G0.set(q * .335, 1.1, .4).applyMatrix4(v.m.userData.old.matrixWorld); for (let i = 0; i < 4; i++) for (const e of [n + 1, n]) { A0.setFromMatrixPosition(b[e].matrixWorld); H0.setFromMatrixPosition(b[n + 2].matrixWorld).sub(A0).normalize(); B0.copy(G0).sub(A0).normalize(); Q0.setFromUnitVectors(H0, B0); b[e].parent.getWorldQuaternion(Q1); Q0.premultiply(Q2.copy(Q1).invert()).multiply(Q1); b[e].quaternion.premultiply(Q0); b[e].updateMatrixWorld(true) } }
}
export const egardan = P => { if (P.kas) P.kas.visible = false }
