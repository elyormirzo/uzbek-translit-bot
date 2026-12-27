// Mashina navigatori: bo'laklar (o'ng tomonlama harakat), chorraha burilishlari va xiyobon krugi bo'ylab yo'l. Ko'chalar tarmog'i tarmoq.js da.
// Yo'l nuqtasi: [x, z, belgi]; belgi - shu yerda bajariladigan burilish ('chap', 'ong', 'orqa', 'krug', 'chiq', 'tush')
import { KOCHA, TUGUN, bol, bosh, oxir, nuqta, yonal, burilish, egri } from './tarmoq.js'
const farq = a => Math.atan2(Math.sin(a), Math.cos(a)), oraliq = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), uz = P => { let d = 0; for (let i = 1; i < P.length; i++) d += oraliq(P[i - 1], P[i]); return d }
let G
function tor(krugYol) {
  const E = [], K = new Map(), kn = k => { if (!K.has(k)) K.set(k, K.size); return K.get(k) }, qir = (a, b, P, kop = 0) => E.push({ a: kn(a), b: kn(b), P, w: uz(P) + kop }), k = (t, e, d, l) => [t, e.id, d, l].join(), X = krugYol.J
  const kr = []; for (let s = 0, p; p = krugYol(s, 0); s += 1.5) kr.push(p)
  for (const e of KOCHA) for (const d of [1, -1]) for (const l of bol(e)) for (const o of bol(e)) {
    const a = nuqta(e, d, bosh(e, d), l), b = nuqta(e, d, oxir(e, d), o), A = k('ch', e, d, l), C = k('kir', e, d, o)
    if (e === X.e && d === X.d) { const q = z => X.k(1.75, z), w = z => X.k(-1.75, z); qir(A, 'k0', [a, q(34)]); const P = kr.map(p => [p[0], p[1]]), n = P.length, x = p => X.lat(p[0], p[1]), n0 = P.findIndex(p => x(p) > 8), n1 = P.findLastIndex(p => x(p) > 8.7); P[4][2] = 'krug'; P[n - 4][2] = 'chiq'; qir('k0', 'h0', P.slice(0, n0 + 1)); qir('h0', 'h1', P.slice(n0, n1 + 1)); qir('h1', 'k1', P.slice(n1)); qir('k1', C, [q(-66), b]); qir('k0', 'k1', [q(34), q(-66)], 200) // to'g'risi faqat bekatdagi manzil uchun
      qir('h1', 's1', egri(P[n1], w(-59), w(-51), 'chap'), 12); qir('s0', 'h0', egri(w(18), w(27), P[n0], 'krug'), 12) }
    else if (e === X.e) { const w = z => X.k(-1.75, z); qir(A, 's1', [a, w(-51)]); qir('s1', 's0', [w(-51), w(18)]); qir('s0', C, [w(18), b]) }
    else if (l === o) qir(A, C, [a, b]); else { const L = Math.abs(oxir(e, d) - bosh(e, d)), u = t => bosh(e, d) + d * L * t; qir(A, C, [a, nuqta(e, d, u(.35), l), nuqta(e, d, u(.6), o), b], 3) }
  }
  // chorraha: p ko'chasidan kirib, q ko'chasiga chiqish
  for (const n of Object.values(TUGUN)) for (const p of n.E) for (const l of bol(p.e)) for (const q of n.E) {
    const L = bol(p.e), M = bol(q.e), d = -p.d; if (p === q) { if (l !== L[0]) continue; const a = nuqta(p.e, d, oxir(p.e, d), l), b = nuqta(q.e, q.d, bosh(q.e, q.d), M[0]), f = n.E.length === 1 ? 3 : p.s + 1, x = -p.x * f, z = -p.z * f; qir(k('kir', p.e, d, l), k('ch', q.e, q.d, M[0]), [a, [a[0] + x * .8, a[1] + z * .8], [(a[0] + b[0]) / 2 + x, (a[1] + b[1]) / 2 + z, 'orqa'], [b[0] + x * .8, b[1] + z * .8], b], n.E.length === 1 ? 10 : 60); continue }
    const g = farq(yonal(q.e, q.d) - yonal(p.e, d)), t = Math.abs(g) < .5 ? 0 : g < 0 ? 1 : 3; if (t === 1 && l !== L.at(-1) || t === 3 && l !== L[0]) continue
    for (const o of t === 0 ? M.includes(l) ? [l] : M : t === 1 ? [M.at(-1)] : [M[0]]) { const { P } = burilish(p.e, d, l, q.e, q.d, o); if (t && n.E.length > 2) P[Math.min(3, P.length - 2)][2] = t === 1 ? 'ong' : 'chap'; qir(k('kir', p.e, d, l), k('ch', q.e, q.d, o), P, n.E.length < 3 ? 0 : [2, 8, 60, 20][t]) }
  }
  const N = [...Array(K.size)].map(() => []); E.forEach((e, i) => N[e.a].push(i)); return { E, N }
}
// nuqtaning bo'lakka eng yaqin joyi: [masofa, bo'lak bo'yicha uzunlik, nuqta, indeks, yo'nalish]
function tush(P, x, z) { let r = [1e9]; for (let i = 1, l = 0; i < P.length; i++) { const [a, b] = P[i - 1], dx = P[i][0] - a, dz = P[i][1] - b, L = dx * dx + dz * dz || 1e-6, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / L)), X = a + dx * t, Z = b + dz * t, d = Math.hypot(x - X, z - Z), s = Math.sqrt(L); if (d < r[0]) r = [d, l + s * t, [X, Z], i, Math.atan2(-dx, -dz)]; l += s } return r }
// v {x, z, a} mashinadan C [x, z] ga; oxirgi nuqta - ko'cha chetidagi to'xtash joyi
export function mashinaYoli(krugYol, v, C) {
  const { E, N } = G ||= tor(krugYol), D = N.map(() => 1e9), O = [], S = E.map(e => { const t = tush(e.P, v.x, v.z), q = Math.abs(farq(t[4] - v.a)); return { t, w: t[0] * 3 + (q > 1.9 ? 70 : q > 1 ? 15 : 0) } }), F = E.map(e => { const t = tush(e.P, ...C); return { t, w: t[0] * 3 } })
  const s0 = Math.min(...S.map(s => s.w)) + 90, f0 = Math.min(...F.map(f => f.w)) + 90, H = new Set(); let eng = 1e9, yo = null
  E.forEach((e, i) => { const s = S[i], f = F[i]; if (s.w > s0) return; if (f.w <= f0 && f.t[1] >= s.t[1] - .5) { const w = s.w + f.w + f.t[1] - s.t[1]; if (w < eng) { eng = w; yo = [i] } } const w = s.w + e.w - s.t[1]; if (w < D[e.b]) { D[e.b] = w; O[e.b] = i; H.add(e.b) } })
  const bosh = new Map(); for (const u of H) bosh.set(u, O[u]); const yop = new Set(), ota = new Map()
  for (;;) { let u = -1; for (let i = 0; i < D.length; i++) if (!yop.has(i) && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || D[u] > eng) break; yop.add(u); for (const i of N[u]) { const e = E[i], f = F[i]; if (f.w <= f0 && D[u] + f.w + f.t[1] < eng) { eng = D[u] + f.w + f.t[1]; yo = [u, i] } if (D[u] + e.w < D[e.b]) { D[e.b] = D[u] + e.w; ota.set(e.b, [u, i]) } } }
  if (!yo) return null; const L = [yo.at(-1)]; if (yo.length > 1) for (let u = yo[0]; ;) { const o = ota.get(u); if (!o) { L.unshift(bosh.get(u)); break } L.unshift(o[1]); u = o[0] }
  const P = []; L.forEach((i, n) => { const e = E[i], a = n ? 0 : S[i].t[3], b = n === L.length - 1 ? F[i].t : null; if (!n) P.push(S[i].t[2]); for (let q = a; q < (b ? b[3] : e.P.length); q++) if (!P.length || oraliq(P.at(-1), e.P[q]) > .2) P.push(e.P[q]); if (b) P.push(b[2]) }); return P
}
