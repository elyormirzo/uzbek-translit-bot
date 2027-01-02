// Ulanma yo'l: piyoda, tramvay, trolleybus va metroni bitta yo'lga bog'laydi (Deykstra, vaqt sekundda).
// Natija bosqichlar: {t:'rel', tur, nom, Y, dir, dan, ga} - o'yinchi haydaydi yoki yo'lovchi bo'ladi; {t:'metro', r, dan, ga}; ketma-ket ikki metro = yer ostida o'tish.
export const OTISH = [['qizil', 'Paxtakor', 'ozb', 'Alisher Navoiy'], ['qizil', 'Amir Temur xiyoboni', 'yashil', 'Yunus Rajabiy'], ['ozb', 'Do‘stlik', 'halqa', 'Texnopark', 90], ['qizil', 'Paxtakor', 'sergeli', 'Choshtepa', 240]] // oxirgi son: o'yinda yo'q oraliq bekatlar vaqti
const PIYODA = 2, TRAMV = 8, KUTISH = 25, ORALIQ = 50, KIRISH = 45, CHIQISH = 25, OTISHV = 40
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), yurV = d => d * 1.3 / PIYODA
// bekatlar: sh.relBek() dan faqat vagoni bor yo'llar; metrolar: eshigi shaharda bor bekatlar; yollar: {liniya: [bekatlar]}
export function reja(A, C, bekatlar, metrolar, yollar, vagon, avto = []) {
  const N = [{ x: A.x, z: A.z }, { x: C.x, z: C.z }], q = o => N.push(o) - 1, E = []
  const B = bekatlar.filter(b => vagon(b.Y)).map(b => q({ x: b.x, z: b.z, b })), H = new Map(), K = new Map(), M = new Map(metrolar.map(m => [m.nom, q({ x: m.ex, z: m.ez, m })])), P = new Map(); for (const { S } of avto) for (const { b } of S) if (!H.has(b)) H.set(b, q({ x: b.x, z: b.z, h: b })); const yer = N.length
  for (const [r, S] of Object.entries(yollar)) S.forEach((nom, i) => P.set(r + nom, q({ r, nom, i })))
  const qosh = (a, b, w, l, n = w) => (E[a] ||= []).push([b, n, l, w]) // w - haqiqiy vaqt, n - tanlashdagi narx: piyoda va yo'lovchi bo'lib yurish qimmatroq, haydash arzon
  for (let a = 0; a < yer; a++) for (let b = 1; b < yer; b++) { if (a === b || a === 1) continue; const d = uz(N[a], N[b]); if (!a || b === 1 || d < 450) qosh(a, b, yurV(d), '', yurV(d) * 1.6) }
  for (const a of B) for (const b of B) { const p = N[a].b, r = N[b].b; if (p.Y === r.Y && p.dir === r.dir && r.s > p.s + 40) qosh(a, b, KUTISH + (r.s - p.s) / TRAMV + 5 * (r.j - p.j), 'rel') }
  // avtobusda faqat yo'lovchi bo'lib boriladi: o'zi haydaladiganlardan sal sekinroq hisoblanadi; bir bekatdan bir bekatga boradigan hamma raqamlar birga
  for (const { yo, S } of avto) for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = H.get(S[i].b), b = H.get(S[j].b), d = S[j].s - S[i].s, k = a + '/' + b; if (a === b) continue; const o = K.get(k); if (o) o.yo.push(yo); else { const l = { t: 'avto', yo: [yo] }; K.set(k, l); qosh(a, b, KUTISH + 15 + d / 6, l, 70 + d / 4) } }
  for (const [r, S] of Object.entries(yollar)) S.forEach((nom, i) => { const p = P.get(r + nom), y = M.get(nom); if (y != null) { qosh(y, p, KIRISH, 'kir'); qosh(p, y, CHIQISH, 'chiq') } if (i) { const o = P.get(r + S[i - 1]); qosh(o, p, ORALIQ, 'm'); qosh(p, o, ORALIQ, 'm') } })
  for (const [r, a, k, b, w = OTISHV] of OTISH) { const p = P.get(r + a), o = P.get(k + b); if (p != null && o != null) { qosh(p, o, w, 'ot'); qosh(o, p, w, 'ot') } }
  const D = N.map(() => 1e9), O = [], bor = new Set(); D[0] = 0
  for (;;) { let u = -1; for (let i = 0; i < N.length; i++) if (!bor.has(i) && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || u === 1) break; bor.add(u); for (const [v, n, l, w] of E[u] || []) if (D[u] + n < D[v]) { D[v] = D[u] + n; O[v] = [u, l, w] } }
  const piyoda = yurV(uz(N[0], N[1])), L = []; let vaqt = 0, yurish = 0; for (let v = 1; v; v = O[v][0]) { vaqt += O[v][2]; if (!O[v][1]) yurish += O[v][2]; L.unshift([O[v][0], v, O[v][1]]) }
  const R = []; for (const [a, b, l] of L) { if (l?.t) { const n = [...new Set(l.yo.map(y => y.no))].sort((p, q) => p - q); R.push({ t: 'avto', yo: l.yo, nom: `${n.slice(0, 3).join(', ')}-avtobus`, dan: N[a].h, ga: N[b].h }) } else if (l === 'rel') R.push({ t: 'rel', tur: N[a].b.tur, nom: vagon(N[a].b.Y).nom, Y: N[a].b.Y, dir: N[a].b.dir, dan: N[a].b, ga: N[b].b }); else if (l === 'm') { const o = R.at(-1); if (o?.t === 'metro' && o.r === N[a].r && o.ga === N[a].nom) o.ga = N[b].nom; else R.push({ t: 'metro', r: N[a].r, dan: N[a].nom, ga: N[b].nom }) } }
  return { vaqt, yurish, piyoda, L: R }
}
// yaqin atrofdagi ulanishlar: bekatda qaysi transportga o'tsa bo'ladi
export function ulanish(p, bekatlar, metrolar, vagon, metrosiz) {
  const S = new Set(); for (const b of bekatlar) { const v = vagon(b.Y); if (v && uz(b, p) < 260) S.add(v.nom) } for (const m of metrolar) if (m.nom !== metrosiz && Math.hypot(m.ex - p.x, m.ez - p.z) < 260) S.add(m.nom + ' metrosi'); return [...S]
}
