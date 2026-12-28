// Shahar rejasi: egallangan joylar jadvali va ko'cha bo'laklari. O'yin ham, xarita ham (tools/xarita) shu rejadan foydalanadi.
import { KOCHA, TUGUN, joyla, yonal, SUVK } from './tarmoq.js'
export const LEN = 40
// Haqiqiy past hovlili mahallalar: Eski shahar va chekkalar. Markazda (Chilonzor yo'lidan Salorgacha) bir qavatli hovli deyarli yo'q
export const markazmi = (x, z) => x > -1130 && x < 480 && z > -800 && z < 960 && !(x < -950 && z < -480)
// egallangan joylar: 4 m katak. 1 yo'l va yo'lka, 2 uy va hovli, 3 obida, 4 Anhor, 5 hovuz
const EK = 4, EX = -1950, EZ = -1950, EN = 900, EGA = new Uint8Array(EN * EN), ei = (x, z) => { const i = Math.floor((x - EX) / EK), j = Math.floor((z - EZ) / EK); return i < 0 || j < 0 || i >= EN || j >= EN ? -1 : j * EN + i }
export const ega = (x, z) => { const i = ei(x, z); return i < 0 ? 0 : EGA[i] }, band_ = (x, z) => { const i = ei(x, z); return i < 0 || EGA[i] > 0 }, yoz_ = t => (x, z) => { const i = ei(x, z); if (i >= 0 && !EGA[i]) EGA[i] = t }
export const tort = (w, x0, x1, z0, z1, f, q = 3) => { const nx = Math.max(1, Math.ceil((x1 - x0) / q)), nz = Math.max(1, Math.ceil((z1 - z0) / q)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const [x, z] = w(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz); if (f(x, z)) return true } return false }
export const obidaTor = J => J.dx ? [13, 97, -52, 32] : J.dz ? null : [J.c, 106, -102, 62]
export const kop = (P, f, q = 4) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) } for (let x = x0; x <= x1; x += q) for (let z = z0; z <= z1; z += q) if (ichkari(P, x, z)) f(x, z) }
export const ichkari = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) r = !r } return r }
export const QATOR = [12, 27] // ko'cha bo'yidagi uylar qatori: bordyurdan
// ko'cha bo'laklari: obida oldida aniq 40 m, qolgan joyda uzunligi biroz cho'ziladi. k.joy[s] - shu tomonda uylar qatoriga joy bormi
export function bolaklar(JOYLAR, SUV) {
  for (const e of KOCHA) tort((u, l) => joyla(e, u, l), 0, e.L, -e.c - 7, e.c + 7, yoz_(1)); for (const J of JOYLAR) { const q = obidaTor(J); if (q) tort(J.w, ...q, yoz_(3)); if (J.id === 'chorsu') tort(J.w, -62, -14, -60, 24, yoz_(3)); if (J.id === 'beshqozon') tort(J.w, 18, 104, -52, 10, yoz_(3)) }
  for (const P of SUV) for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b), x = (c - a) / l, z = (d - b) / l; tort((u, v) => [a + x * u - z * v, b + z * u + x * v], 0, l, -SUVK - 3, SUVK + 3, yoz_(4)) }
  for (const n of Object.values(TUGUN)) if (n.E.length === 1) { const q = n.E[0]; tort((u, l) => [n.x - q.x * u - q.z * l, n.z - q.z * u + q.x * l], 0, 16, -57, 57, yoz_(2)) }
  const K = []; for (const e of KOCHA) { const J = e.J[0], b = (u0, u1, d, o) => K.push({ e, u: d > 0 ? u0 : u1, d, sc: (u1 - u0) / LEN, ...o }), tol = (u0, u1) => { const l = u1 - u0; if (l < 1) return; const n = Math.max(1, Math.round(l / LEN)); for (let i = 0; i < n; i++) b(u0 + l * i / n, u0 + l * (i + 1) / n, 1, { v: (e.id + i) % 4, stop: !J && e.L > 210 && Math.abs(u0 + l * (i + .5) / n - e.L * .5) <= l / n / 2 + .01 }) }
    if (!J) { tol(e.ra, e.L - e.rb); continue } const a0 = J.u - (J.d > 0 ? 60 : 100), a1 = J.u + (J.d > 0 ? 100 : 60); tol(e.ra, a0); tol(a1, e.L - e.rb); for (let c = 0; c < 4; c++) { const u = J.u + J.d * (c * LEN - 60); b(Math.min(u, u + J.d * LEN), Math.max(u, u + J.d * LEN), J.d, { v: c, J, stop: c === 1 }) } }
  for (const k of K) { const h = yonal(k.e, k.d), C = Math.cos(h), Q = Math.sin(h), [X, Z] = joyla(k.e, k.u, 0); k.h = h; k.X = X; k.Z = Z; k.w = (x, z) => [X + x * C + z * Q, Z - x * Q + z * C]; k.l = LEN * k.sc; k.joy = [0, 0]
    for (const s of [0, 1]) { if (k.J && (s || k.J.id === 'xiyobon' || k.J.id === 'chorsu' && (k.v === 1 || k.v === 2))) continue; const T = qatorTor(k, s); if (!tort(k.w, T[0], T[1], -k.l + 1, -1, band_)) k.joy[s] = 1 } }
  return K
}
export const qatorTor = (k, s) => { const q = s ? 1 : -1, a = q * (k.e.c + QATOR[0]), b = q * (k.e.c + QATOR[1]); return [Math.min(a, b), Math.max(a, b), -k.l, 0] }
export const qatorBand = (k, s) => tort(k.w, ...qatorTor(k, s), yoz_(2))
