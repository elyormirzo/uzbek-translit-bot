// Mashina navigatori: bo'laklar (o'ng tomonlama harakat), chorraha burilishlari va xiyobon krugi bo'ylab yo'l.
// Yo'l nuqtasi: [x, z, belgi]; belgi - shu yerda bajariladigan burilish ('chap', 'ong', 'orqa', 'krug', 'chiq', 'tush')
const PI = Math.PI, HP = PI / 2, B = 200, NI = 5, NJ = 4, chet = i => i === 0 || i === 2 ? 13.2 : 7, REL = i => i === 0 || i === 2
const farq = a => Math.atan2(Math.sin(a), Math.cos(a)), oraliq = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), uz = P => { let d = 0; for (let i = 1; i < P.length; i++) d += oraliq(P[i - 1], P[i]); return d }
const Y = [[0, -1], [1, 0], [0, 1], [-1, 0]] // shimol, sharq, janub, g'arb (x, z)
const egri = (a, c, b, t) => { const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8, v = 1 - u, p = [v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]]; if (i === 3) p[2] = t; P.push(p) } return P }
let G
function tor(krugYol) {
  const E = [], K = new Map(), kn = k => { if (!K.has(k)) K.set(k, K.size); return K.get(k) }, qir = (a, b, P, kop = 0) => E.push({ a: kn(a), b: kn(b), P, w: uz(P) + kop })
  const bol = (i, d) => d % 2 ? [1.75] : REL(i) ? [8.45, 11.6] : [1.75], nuq = (i, j, d, l, s) => { const [x, z] = Y[d], m = d % 2 ? chet(i) + 4 : 11; return [i * B + x * s * m - z * l, -j * B + z * s * m + x * l] } // s: -1 chorrahagacha, 1 - chorrahadan keyin
  const kr = [krugYol(0, 0)]; for (let s = 1.5, p; p = krugYol(s, 0); s += 1.5) kr.push(p)
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) for (let d = 0; d < 4; d++) {
    const [x, z] = Y[d], I = i + x, J = j - z, bor = I >= 0 && I < NI && J >= 0 && J < NJ, L = bol(i, d), k = (t, d, l) => [i, j, d, l, t].join()
    // shu chorrahadan chiqqan ko'cha bo'lagi (shahar chetida - burilib qaytiladi)
    if (!bor) for (const l of L) { const a = nuq(i, j, d, l, 1), b = [a[0] + x * 28, a[1] + z * 28], q = (d + 2) % 4, c = nuq(i, j, q, l, -1), e = [c[0] + x * 28, c[1] + z * 28]; qir(k('ch', d, l), k('oxir', d, l), [a, b]); qir(k('oxir', d, l), k('qayt', q, l), [b, [(b[0] + e[0]) / 2 + x * 5, (b[1] + e[1]) / 2 + z * 5, 'orqa'], e], 40); qir(k('qayt', q, l), k('kir', q, l), [e, c]) }
    else for (const l of L) for (const o of L) { const a = nuq(i, j, d, l, 1), b = nuq(I, J, d, o, -1), A = k('ch', d, l), C = [I, J, d, o, 'kir'].join(), r = (u, v) => [a[0] + x * u - z * v, a[1] + z * u + x * v]
      if (i === 3 && j === 1 && d === 0) { qir(A, 'k0', [a, [601.75, -246]]); const P = kr.map(p => [p[0], p[1]]), n = P.length, n0 = P.findIndex(p => p[0] > 608); P[4][2] = 'krug'; const n1 = P.findLastIndex(p => p[0] > 608.7); P[n - 4][2] = 'chiq'; qir('k0', 'h0', P.slice(0, n0 + 1)); qir('h0', 'h1', P.slice(n0, n1 + 1)); qir('h1', 'k1', P.slice(n1)); qir('k1', C, [[601.75, -346], b]); qir('k0', 'k1', [[601.75, -246], [601.75, -346]], 200); // to'g'risi faqat bekatdagi manzil uchun
        qir('h1', 's1', egri(P[n1], [598.25, P[n1][1]], [598.25, -331], 'chap'), 12); qir('s0', 'h0', egri([598.25, -262], [598.25, P[n0][1]], P[n0], 'krug'), 12) }
      else if (i === 3 && j === 2 && d === 2) { qir(A, 's1', [a, [598.25, -331]]); qir('s1', 's0', [[598.25, -331], [598.25, -262]]); qir('s0', C, [[598.25, -262], b]) }
      else if (l === o) qir(A, C, [a, b]); else qir(A, C, [a, r(60, 0), r(95, o - l), b], 3) }
    // chorraha: d yo'nalishida kirib, q yo'nalishida chiqish
    for (const l of bol(i, d)) for (let t = 0; t < 4; t++) { const q = (d + t) % 4, a = nuq(i, j, d, l, -1), M = bol(i, q); if (t === 1 && l === 8.45 || t > 1 && l === 11.6) continue; const o = t === 0 ? l : t === 1 ? M.at(-1) : M[0], b = nuq(i, j, q, o, 1), P = t === 0 ? [a, b] : t === 2 ? [a, [i * B - z * l, -j * B + x * l], [i * B + x * 4, -j * B + z * 4, 'orqa'], [i * B + z * o, -j * B - x * o], b] : egri(a, d % 2 ? [b[0], a[1]] : [a[0], b[1]], b, t === 1 ? 'ong' : 'chap'); qir(k('kir', d, l), k('ch', q, o), P, [2, 8, 60, 20][t]) }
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
