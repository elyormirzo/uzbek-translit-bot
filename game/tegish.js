// Transportlar qattiq: kuzov to'rtburchagi bo'yicha (burilgan holatda ham) bir-biriga kirmaydi.
// kirish(a, b): necha metr kirgan (0 - tegmagan); a, b: {x, z, a, L, W}
export function kirish(a, b, ax = a.x, az = a.z, aa = a.a) {
  const dx = ax - b.x, dz = az - b.z, R = (a.L + b.L + a.W + b.W) / 2; if (Math.abs(dx) > R || Math.abs(dz) > R) return 0
  const ca = Math.cos(aa), sa = Math.sin(aa), cb = Math.cos(b.a), sb = Math.sin(b.a), t = Math.abs(ca * cb + sa * sb), k = Math.abs(sa * cb - ca * sb); let m = 1e9
  // to'rt o'q: a ning eni va bo'yi, b ning eni va bo'yi
  for (const [x, z, p] of [[ca, -sa, a.W + b.W * t + b.L * k], [sa, ca, a.L + b.L * t + b.W * k], [cb, -sb, b.W + a.W * t + a.L * k], [sb, cb, b.L + a.L * t + a.W * k]]) { const d = p / 2 - Math.abs(dx * x + dz * z); if (d <= 0) return 0; if (d < m) m = d }
  return m
}
const HOL = ['e', 'd', 'l', 'u', 'w', 'P', 'PL', 'k', 's', 'n', 'x', 'z', 'a', 'qir', 'sekin', 'bekat', 'dir']
export const holat = c => HOL.map(k => c[k]), qaytar = (c, H) => HOL.forEach((k, i) => { c[k] = H[i] })
// x, z, a dan hozirgi joyiga siljish kimgadir kirib ketsa, o'sha transport qaytadi. Ajralayotgan bo'lsa, yo'l ochiq
export function tosiq(v, L, x, z, a, X = v.x, Z = v.z, A = v.a) { for (const o of L) { if (o === v) continue; const d = kirish(v, o, X, Z, A); if (d > .03 && d > kirish(v, o, x, z, a) + .0005) return o } return null }
