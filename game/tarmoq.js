// Toshkent markazining haqiqiy ko'chalari (OpenStreetMap, ODbL): tugunlar, ko'chalar, chorraha shakli, Anhor.
// Burchak va o'zaro joylashuv haqiqiy, masofalar 2,5 baravar qisqargan. Tugun koordinatasi: 41.286..41.350, 69.228..69.294 oynasidagi chizma (3.333 m), o'yinda 1.3333 m.
// Yo'nalish: shimol -Z, sharq +X. Ko'cha ramkasi: u - boshidan oldinga, l - o'ngga; h - rotation.y (oldinga -z).
export const M = 4 / 3, PX = 1297, PY = 1290, PI = Math.PI, HP = PI / 2, TAU = PI * 2
export const burch = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a }
const T0 = { // nom: [x, y]
  berun: [48, 789], chor: [215, 918], xadra: [370, 935], zarq: [285, 710], sagbon: [92, 652], qora: [370, 637], sebz: [495, 705], halqaS: [725, 400], sebzN: [739, 215], nur: [350, 275], nurG: [170, 285], qoraN: [337, 110], nurE: [575, 325], lab: [905, 510], nurL: [1040, 610], osiyo: [1165, 712], halqaL: [1060, 325], halqaG: [905, 210], halqaM: [1340, 535], amir1: [1415, 560], halqaE: [1570, 578], minoraN: [1492, 0], amir2: [1385, 742], osiyoE: [1545, 768], amir3: [1352, 947], qodE: [1520, 978], amir4: [1328, 1108], turon: [1262, 1490], shah1: [1465, 1200], mustE: [1600, 1118], shah2: [1482, 1290], shah3: [1408, 1443], shah4: [1287, 1573], shah5: [1132, 1707], rust: [1020, 1800], rust2: [810, 1955], bobur: [640, 2080], boburS: [672, 2190], rash4: [945, 1497], rash3: [992, 1355], rash2: [1097, 1042], rash1: [1122, 900], qod2: [930, 870], qod1: [690, 850], nav2: [922, 985], nav1: [668, 962], kar2: [855, 1303], kar1: [637, 1290], olm: [690, 1408], kar3: [1170, 1412], furq: [330, 1278], qorat: [175, 1175], bun: [145, 1600], bunS: [72, 1712], furq2: [490, 1520], bob2: [570, 1880], afr: [1297, 1910], oybG: [1172, 2017], vokG: [1365, 1957], vokE: [1562, 1845], vokN: [1665, 1765]
}
const K0 = [ // boshi, oxiri, nomi, turi: r - tramvay yo'li o'rtada, s - trolleybus simi
  ['berun', 'chor', 'Beruniy ko‘chasi', 'r'], ['chor', 'xadra', 'Navoiy ko‘chasi', 'r'], ['xadra', 'nav1', 'Navoiy ko‘chasi', 'r'], ['nav1', 'nav2', 'Navoiy ko‘chasi', 'r'], ['nav2', 'rash2', 'Navoiy ko‘chasi', 'r'], ['rash2', 'amir4', 'Navoiy ko‘chasi', 'r'], ['amir4', 'shah1', 'Navoiy ko‘chasi', 's'],
  ['xadra', 'zarq', 'Zarqaynar ko‘chasi'], ['zarq', 'sagbon', 'Sag‘bon ko‘chasi', 's'], ['zarq', 'qora', 'Zarqaynar ko‘chasi', 's'], ['qora', 'sebz', 'Zarqaynar ko‘chasi', 's'], ['qora', 'nur', 'Qorasaroy ko‘chasi', 's'], ['nur', 'qoraN', 'Qorasaroy ko‘chasi', 's'],
  ['furq', 'xadra', 'Furqat ko‘chasi'], ['xadra', 'sebz', 'Sebzor ko‘chasi'], ['sebz', 'halqaS', 'Sebzor ko‘chasi', 's'], ['halqaS', 'sebzN', 'Sebzor ko‘chasi'],
  ['nurG', 'nur', 'Nurafshon aylanma yo‘li'], ['nur', 'nurE', 'Nurafshon aylanma yo‘li'], ['nurE', 'halqaS', 'Nurafshon aylanma yo‘li'], ['halqaS', 'lab', 'Nurafshon aylanma yo‘li'], ['lab', 'nurL', 'Nurafshon aylanma yo‘li'], ['nurL', 'osiyo', 'Nurafshon aylanma yo‘li'], ['osiyo', 'amir2', 'Osiyo ko‘chasi'], ['amir2', 'osiyoE', 'Osiyo ko‘chasi'],
  ['lab', 'halqaL', 'Labzak ko‘chasi', 'r'], ['halqaG', 'halqaL', 'Kichik halqa yo‘li', 'r'], ['halqaL', 'halqaM', 'Kichik halqa yo‘li', 's'], ['halqaM', 'amir1', 'Kichik halqa yo‘li', 's'], ['amir1', 'halqaE', 'Kichik halqa yo‘li', 's'],
  ['amir1', 'minoraN', 'Amir Temur shoh ko‘chasi', 'r'], ['amir2', 'amir1', 'Amir Temur shoh ko‘chasi', 'r'], ['amir3', 'amir2', 'Amir Temur shoh ko‘chasi', 'r'], ['amir4', 'amir3', 'Amir Temur shoh ko‘chasi', 'r'], ['turon', 'amir4', 'Amir Temur shoh ko‘chasi'],
  ['sebz', 'qod1', 'Abdulla Qodiriy ko‘chasi', 's'], ['qod1', 'qod2', 'Abdulla Qodiriy ko‘chasi', 's'], ['qod2', 'rash1', 'Abdulla Qodiriy ko‘chasi', 's'], ['rash1', 'amir3', 'Abdulla Qodiriy ko‘chasi', 's'], ['amir3', 'qodE', 'Abdulla Qodiriy ko‘chasi', 's'],
  ['nav1', 'qod1', 'Abay ko‘chasi', 's'], ['nav2', 'qod2', 'Labzak ko‘chasi', 'r'], ['qod2', 'lab', 'Labzak ko‘chasi', 'r'],
  ['rash1', 'osiyo', 'Sharof Rashidov shoh ko‘chasi', 's'], ['rash2', 'rash1', 'Sharof Rashidov shoh ko‘chasi', 's'], ['rash3', 'rash2', 'Sharof Rashidov shoh ko‘chasi', 'r'], ['rash4', 'rash3', 'Sharof Rashidov shoh ko‘chasi', 'r'],
  ['kar2', 'nav2', 'Anhor bo‘yi'], ['furq', 'kar1', 'Islom Karimov ko‘chasi', 's'], ['kar1', 'kar2', 'Islom Karimov ko‘chasi'], ['kar2', 'rash3', 'Islom Karimov ko‘chasi'], ['rash3', 'kar3', 'Islom Karimov ko‘chasi'], ['kar3', 'turon', 'Islom Karimov ko‘chasi'],
  ['kar1', 'nav1', 'Olmazor ko‘chasi', 's'], ['olm', 'kar1', 'Olmazor ko‘chasi', 's'], ['olm', 'rash4', 'Olmazor ko‘chasi'], ['furq2', 'olm', 'Beshyog‘och ko‘chasi', 's'],
  ['shah1', 'mustE', 'Mustaqillik shoh ko‘chasi', 's'], ['shah2', 'shah1', 'Shahrisabz ko‘chasi'], ['shah3', 'shah2', 'Shahrisabz ko‘chasi', 'r'], ['shah4', 'shah3', 'Shahrisabz ko‘chasi', 'r'], ['shah5', 'shah4', 'Shahrisabz ko‘chasi', 'r'], ['rust', 'shah5', 'Shahrisabz ko‘chasi'], ['rust2', 'rust', 'Shota Rustaveli ko‘chasi', 'r'], ['bobur', 'rust2', 'Shota Rustaveli ko‘chasi', 'r'],
  ['shah4', 'turon', 'Buyuk Turon ko‘chasi', 's'], ['vokE', 'shah4', 'Buyuk Turon ko‘chasi', 's'], ['rash4', 'shah5', 'Afrosiyob ko‘chasi', 'r'], ['shah5', 'afr', 'Afrosiyob ko‘chasi', 'r'], ['oybG', 'afr', 'Oybek ko‘chasi'], ['afr', 'vokG', 'Turkiston ko‘chasi', 'r'], ['vokG', 'vokE', 'Turkiston ko‘chasi'], ['vokE', 'vokN', 'Farg‘ona yo‘li', 's'],
  ['rust', 'rash4', 'Mirobod ko‘chasi', 'r'], ['qorat', 'furq', 'Qoratosh ko‘chasi'], ['bun', 'furq', 'Bunyodkor shoh ko‘chasi'], ['bunS', 'bun', 'Bunyodkor shoh ko‘chasi'], ['furq2', 'furq', 'Furqat ko‘chasi'], ['bob2', 'furq2', 'Bobur ko‘chasi', 's'], ['bobur', 'bob2', 'Bobur ko‘chasi', 's'], ['boburS', 'bobur', 'Bobur ko‘chasi', 's']
]
export const NUQ = (x, y) => [(x - PX) * M, (y - PY) * M]
export const TUGUN = {}, KOCHA = []
for (const n in T0) { const [x, z] = NUQ(...T0[n]); TUGUN[n] = { n, x, z, E: [] } }
export const kochaOl = (a, b) => KOCHA.find(e => e.a.n === a && e.b.n === b || e.a.n === b && e.b.n === a)
for (const [a, b, nom, t = ''] of K0) { const A = TUGUN[a], C = TUGUN[b], dx = C.x - A.x, dz = C.z - A.z, L = Math.hypot(dx, dz), e = { id: KOCHA.length, a: A, b: C, nom, rel: t === 'r', sim: t === 's', c: t === 'r' ? 13.2 : 7, L, h: Math.atan2(-dx, -dz), ux: dx / L, uz: dz / L, J: [] }; KOCHA.push(e); A.E.push({ e, d: 1 }); C.E.push({ e, d: -1 }) }
// ko'cha ramkasidan dunyoga va teskarisi (o'ng tomon: (-uz, ux))
export const joyla = (e, u, l) => [e.a.x + e.ux * u - e.uz * l, e.a.z + e.uz * u + e.ux * l]
export const ich = (e, x, z) => { const dx = x - e.a.x, dz = z - e.a.z; return [dx * e.ux + dz * e.uz, -dx * e.uz + dz * e.ux] }
// ---------------- chorraha shakli. n.E: chiqayotgan ko'chalar burchak tartibida; s - burchakdagi bordyurgacha, r - ko'cha bo'lagi boshlanadigan masofa
for (const n of Object.values(TUGUN)) {
  for (const q of n.E) { q.x = q.e.ux * q.d; q.z = q.e.uz * q.d; q.t = Math.atan2(q.z, q.x); q.s = q.e.c } // q.t o'ssa - soat mili bo'yicha (tepadan)
  n.E.sort((a, b) => a.t - b.t); const k = n.E.length; n.svet = k > 2; n.B = []
  if (k > 1) for (let i = 0; i < k; i++) { // i va keyingisi orasidagi burchak: i ning o'ng, keyingisining chap bordyuri
    const p = n.E[i], q = n.E[(i + 1) % k]; let f = q.t - p.t; if (f <= 0) f += TAU; const S = Math.sin(f); let sp, sq
    if (Math.abs(S) < .12) sp = sq = 0; else { sp = (p.e.c * Math.cos(f) + q.e.c) / S; sq = (q.e.c * Math.cos(f) + p.e.c) / S }
    n.B.push({ p, q, f, sp, sq }); p.s = Math.max(p.s, sp); q.s = Math.max(q.s, sq) }
  for (const q of n.E) { if (k === 1) { q.s = 0; q.r = 0 } else if (k === 2) { q.s = Math.max(...n.B.flatMap(b => [b.p === q ? b.sp : 0, b.q === q ? b.sq : 0]), 0); q.r = q.s + 3 } else q.r = q.s + 13; q.e[q.d > 0 ? 'ra' : 'rb'] = q.r; q.e[q.d > 0 ? 'sa' : 'sb'] = q.s }
  // svetofor: asosiy yo'nalish 0, qolgani 1
  if (n.svet) { let b = n.E[0], m = -9; for (const p of n.E) for (const q of n.E) { if (p === q) continue; const v = -(p.x * q.x + p.z * q.z) + (p.e.nom === q.e.nom ? .3 : 0); if (v > m + .001) { m = v; b = p } } for (const q of n.E) q.f = Math.abs(q.x * b.x + q.z * b.z) > .72 ? 0 : 1; if (n.E.every(q => !q.f)) n.E.reduce((a, q) => Math.abs(q.x * b.x + q.z * b.z) < Math.abs(a.x * b.x + a.z * b.z) ? q : a).f = 1 }
}
export const uch = (n, e) => n.E.find(q => q.e === e)
// v yo'nalishidagi (d) oldinda turgan tugun uchi
export const oldi = (e, d) => uch(d > 0 ? e.b : e.a, e)
// eng yaqin ko'cha: { e, u, l, d }; d - o'qdan masofa (uchidan tashqarisi ham hisobga olinadi)
const KAT = 60, SET = new Map(), kk = (a, b) => a * 1000 + b
for (const e of KOCHA) for (let u = 0; u <= e.L; u += 20) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { const [x, z] = joyla(e, u, 0), k = kk(Math.floor(x / KAT) + i, Math.floor(z / KAT) + j); let s = SET.get(k); if (!s) SET.set(k, s = new Set()); s.add(e) }
export const yaqinlar = (x, z) => SET.get(kk(Math.floor(x / KAT), Math.floor(z / KAT))) || []
export function kocha(x, z, hamma) { let b = null; const S = yaqinlar(x, z); for (const e of hamma && !(S.size) ? KOCHA : S) { const [u, l] = ich(e, x, z), t = u < 0 ? -u : u > e.L ? u - e.L : 0, d = t ? Math.hypot(t, l) : Math.abs(l); if (!b || d - e.c < b.d - b.e.c) b = { e, u: Math.max(0, Math.min(e.L, u)), l, d } } return b }
export const chorraha = (q, x, z) => { const n = q.u < q.e.L / 2 ? q.e.a : q.e.b; return { n, d: Math.hypot(n.x - x, n.z - z), q: uch(n, q.e) } }
// yo'l ustidami (bordyur ichida)
export function yolda(x, z) { for (const e of yaqinlar(x, z)) { const [u, l] = ich(e, x, z); if (u > -2 && u < e.L + 2 && Math.abs(l) < e.c) return e } return null }
// ---------------- obidalar: [ko'cha, tomon (1 - o'ng), u - ramka markazi, loyihadagi bordyur]
const J0 = { eskijova: ['zarq', 'sagbon', 1, .5, 13.2], sirk: ['xadra', 'sebz', 1, .52, 7], navoiy: ['rash3', 'kar3', -1, .5, 13.2], vokzal: ['vokG', 'vokE', 1, .5, 7], sergeli: ['rust2', 'rust', 1, .5, 7], chorsu: ['berun', 'chor', -1, .52, 13.2], anhor: ['kar2', 'nav2', 1, .5, 7], mustaqil: ['rash3', 'rash2', -1, .55, 13.2], xiyobon: ['turon', 'amir4', 1, .56, 7], imom: ['qora', 'nur', -1, .56, 13.2], qodiriy: ['xadra', 'zarq', 1, .6, 7], minor: ['halqaL', 'halqaM', 1, .72, 13.2], ippodrom: ['bun', 'furq', -1, .5, 7], tashmi: ['shah3', 'shah2', 1, .52, 7], minora: ['amir1', 'minoraN', -1, .55, 7] }
// haqiqiy koordinatasi bo'yicha (OpenStreetMap); oxirgi 1 - shu ko'chada boshqa joy ham bor
Object.assign(J0, { dostlik: ['furq2', 'furq', -1, .67, 7], jasorat: ['rash1', 'osiyo', -1, .3, 7], muzey: ['rash3', 'rash2', 1, .33, 7, 1], shayx: ['qod1', 'qod2', 1, .3, 7], sobor: ['oybG', 'afr', 1, .55, 7], humo: ['furq2', 'olm', -1, .6, 7], siti: ['kar1', 'kar2', -1, .5, 7] })
J0.sayil = [...J0.xiyobon]; J0.beshqozon = [...J0.minora]
// J.w(x, z): loyiha ramkasidan dunyoga; J.l - teskarisi; J.a - burilish; J.c - ramkadagi bordyur; J.k(l, z) - ko'cha o'qidan l masofa
export function joylash(J) {
  const [a, b, yon, f, c] = J0[J.id], e = kochaOl(a, b), tog = e.a.n === a, A = tog ? 1 : -1, d = A * yon // d: ramkaning shimoli ko'cha bo'ylab qaysi tomonga
  let u = (tog ? f : 1 - f) * e.L; const lo = e.ra, hi = e.L - e.rb, m0 = d > 0 ? 60 : 100, m1 = d > 0 ? 100 : 60 // to'rtta 40 m li bo'lak: ramkada z 60 dan -100 gacha
  u = Math.max(lo + m0, Math.min(hi - m1, u)); if (hi - lo < 160) throw Error('joy tor: ' + J.id + ' ' + (hi - lo)); if (u - m0 - lo < 18) u = lo + m0; else if (hi - u - m1 < 18) u = hi - m1
  const [ox, oz] = joyla(e, u, 0), h = d > 0 ? e.h : burch(e.h + PI), C = Math.cos(h), S = Math.sin(h), D = e.c - c + (J.dx || 0), Z = J.dz || 0, w = (x, z) => { x += D; z += Z; return [ox + x * C + z * S, oz - x * S + z * C] }
  Object.assign(J, { e, u, d, a: h, c, D, w, l: (x, z) => { x -= ox; z -= oz; return [x * C - z * S - D, x * S + z * C - Z] }, k: (l, z) => { const x = l; return [ox + x * C + z * S, oz - x * S + z * C] }, lat: (x, z) => (x - ox) * C - (z - oz) * S }); [J.X, J.Z] = w(0, 0)
  if (!J.dx && !J.dz && !J0[J.id][5]) e.J.push(J); return J
}
// ---------------- Anhor (haqiqiy o'zani); o'rtasi 'anhor' joyining o'z o'zaniga ulanadi
export const SUVK = 8.1
const silliq = P => { const R = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 14)); for (let k = 1; k <= n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); R.push([f(0), f(1)]) } } return R }
export const anhor = J => anhor_(J).map(silliq)
const anhor_ = J => { const P = A => A.map(p => NUQ(...p)); return [P([[1318, 272], [1279, 331], [1226, 376], [1181, 414], [1156, 466], [1139, 519], [1128, 572], [1125, 647], [1091, 695], [1065, 745], [1065, 797], [1041, 873], [1005, 940], [985, 1005]]).concat([J.w(32.1, -122), J.w(32.1, -100)]), [J.w(32.1, 60), J.w(32.1, 84)].concat(P([[885, 1246], [832, 1268], [796, 1317], [754, 1377], [709, 1440], [662, 1493], [602, 1572], [527, 1648], [436, 1712], [346, 1750], [256, 1738], [150, 1700], [0, 1640]]))] }
// ---------------- mashina bo'laklari: ko'cha bo'ylab d yo'nalishida, o'qdan o'ngga l metr
export const bol = e => e.rel ? [8.45, 11.6] : [1.75]
export const bosh = (e, d) => d > 0 ? e.sa + 4.6 : e.L - e.sb - 4.6, oxir = (e, d) => d > 0 ? e.L - e.sb - 4.6 : e.sa + 4.6
export const yonal = (e, d) => d > 0 ? e.h : burch(e.h + PI)
export const nuqta = (e, d, u, l) => joyla(e, u, l * d)
export const egri = (a, c, b, t, n = 8) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, p = [v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]]; if (t && i === 3) p[2] = t; P.push(p) } return P }
// chorrahada bir bo'lakdan ikkinchisiga burilish: nuqtalar va burchak (+ chapga)
export function burilish(e, d, l, f, g, m, u0 = oxir(e, d), u1 = bosh(f, g)) {
  const a = nuqta(e, d, u0, l), b = nuqta(f, g, u1, m), h = yonal(e, d), k = yonal(f, g), q = burch(k - h), S = Math.sin(q), x = -Math.sin(h), z = -Math.cos(h), X = -Math.sin(k), Z = -Math.cos(k)
  let c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (Math.abs(S) > .15) { const t = ((b[0] - a[0]) * Z - (b[1] - a[1]) * X) / (x * Z - z * X); if (t > 0 && t < 90) c = [a[0] + x * t, a[1] + z * t] } return { P: egri(a, c, b, 0, Math.abs(q) < .2 ? 3 : 10), q } }
export const uzunlik = P => { let d = 0; for (let i = 1; i < P.length; i++) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return d }
// P bo'ylab s metrdagi joy: [x, z, burchak]
export function ustida(P, s) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === P.length - 1) { const t = l ? Math.max(0, s / l) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(a[0] - b[0], a[1] - b[1])] } s -= l } return [...P[0], 0] }
// ---------------- tramvay va trolleybus yo'nalishlari: ikki tomonga alohida iz, svetoforlar (S) va bekatlar (B) masofalari
export function yonalish(N, l) { return [1, -1].map(y => { const T = y > 0 ? N : [...N].reverse(), P = [], S = [], B = []; let L = 0, pr = null
  const q = p => { if (P.length) L += Math.hypot(p[0] - P.at(-1)[0], p[1] - P.at(-1)[1]); P.push(p) }
  for (let i = 1; i < T.length; i++) { const e = kochaOl(T[i - 1], T[i]), d = e.a.n === T[i - 1] ? 1 : -1; if (pr) for (const p of burilish(pr.e, pr.d, l, e, d, l).P.slice(1, -1)) q(p); q(nuqta(e, d, bosh(e, d), l)); const s0 = L, u0 = bosh(e, d), J = e.J[0]
    const bk = J ? [J.u] : e.L > 210 ? [e.L * .5] : []; for (const u of bk) B.push(s0 + Math.abs(u - u0)); q(nuqta(e, d, oxir(e, d), l)); const n = oldi(e, d); if (i < T.length - 1 && n) S.push({ s: L, q: n, n: d > 0 ? e.b : e.a }); pr = { e, d } }
  return { P, L, S, B } }) }
// 1990-yillar o'rtasidagi tarmoq xaritasi bo'yicha (foydalanuvchi yuborgan). Tramvay: Navoiy - Amir Temur, Labzak, Rustaveli - Mirobod - Rashidov, vokzal, TashMI.
// Trolleybus: Abdulla Qodiriy, Sebzor - Olmazor, Kichik halqa, Buyuk Turon - vokzal, Beshyog'och - Bobur, Qorasaroy, Rashidov shimoli, Mustaqillik.
// Xaritada rels bilan sim birga ketgan ko'chalarda faqat rels: ikkalasi birga chizilmaydi
export const TRAMLAR = [['berun', 'chor', 'xadra', 'nav1', 'nav2', 'rash2', 'amir4', 'amir3', 'amir2', 'amir1', 'minoraN'], ['nav1', 'nav2', 'qod2', 'lab', 'halqaL', 'halqaG'], ['bobur', 'rust2', 'rust', 'rash4', 'rash3', 'rash2', 'nav2'], ['rash3', 'rash4', 'shah5', 'afr', 'vokG'], ['afr', 'shah5', 'shah4', 'shah3', 'shah2']], TRAM = TRAMLAR[0], TROL = [['sagbon', 'zarq', 'qora', 'sebz', 'qod1', 'qod2', 'rash1', 'amir3', 'qodE'], ['halqaS', 'sebz', 'qod1', 'nav1', 'kar1', 'furq'], ['halqaL', 'halqaM', 'amir1', 'halqaE'], ['turon', 'shah4', 'vokE', 'vokN'], ['kar1', 'olm', 'furq2', 'bob2', 'bobur', 'boburS'], ['zarq', 'qora', 'nur', 'qoraN'], ['osiyo', 'rash1', 'rash2'], ['amir4', 'shah1', 'mustE']]
// chorraha burchagidagi yo'lka nuqtasi: b - n.B elementi
export const burchak = (n, b, o = 2.6) => { const { p, q, f } = b, S = Math.sin(f), cp = p.e.c + o, cq = q.e.c + o; if (Math.abs(S) < .12) return [n.x - p.z * cp, n.z + p.x * cp]; const t = (cp * Math.cos(f) + cq) / S; return [n.x + p.x * t - p.z * cp, n.z + p.z * t + p.x * cp] }
// yo'lkada yuriladigan chiziq: bordyurdan necha metr (obida oldida torroq)
export const yolkaL = (e, s, u) => { const J = e.J[0]; if (!J || J.d !== s) return 8.55; const z = (J.u - u) * J.d; return z > -100 && z < 60 ? J.c > 13 ? 2.4 : 4.6 : 8.55 }
// obidaga yaqin svetoforli chorrahadagi zebra: s = 1 obida tomoni, -1 narigi tomon
export const zebra = (J, s) => { const e = J.e, A = [[e.a, J.u], [e.b, e.L - J.u]].filter(q => q[0].svet).sort((a, b) => a[1] - b[1])[0], n = A[0], q = uch(n, e), u = n === e.a ? q.s + 2.6 : e.L - q.s - 2.6, [x, z] = joyla(e, u, s * J.d * (e.c + 2.7)); return { n, q, x, z } }
// piyoda uchun noqulay joy: zebradan tashqari mashina yo'li. X - xiyobon
export function qatnov(x, z, X) { for (const e of yaqinlar(x, z)) { const [u, l] = ich(e, x, z); if (u < -2 || u > e.L + 2 || Math.abs(l) >= e.c) continue; const v = u < e.L / 2 ? u - e.sa : e.L - u - e.sb, n = u < e.L / 2 ? e.a : e.b; if (n.svet && Math.abs(v - 2.6) < 1.8) continue; if (e === X.e && Math.abs(X.l(x, z)[1] + 16) < 3) continue; return true } if (Math.abs(x - X.X) > 160 || Math.abs(z - X.Z) > 160) return false; const [a, b] = X.l(x, z), R = Math.hypot(a - 63, b + 16); return R > 38 && R < 48 && Math.abs(b + 16) > 3.6 && Math.abs(a - 63) > 3.6 }
