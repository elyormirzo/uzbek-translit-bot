// Avtobus yo'nalishlari: 2009-yil ro'yxati bo'yicha (trans-uz.narod.ru/avtobus.html, tuzuvchi Dmitriy Repin): raqami, ikki oxirgi bekati, avtobus turi.
// Ro'yxatda oraliq ko'chalar yo'q: o'yinda oxirgi bekatlar orasidagi eng qisqa yo'l olinadi. O'yin xaritasidan tashqaridagi bekat o'sha tomonga chiqadigan ko'cha bilan almashtirilgan.
import { TUGUN, burch } from './tarmoq.js'
const M = 1, I = 2, B = M | I // Mercedes, Isuzu
const Y = [
  [1, 'TOSHKENT SUM', 'rash3', 'YUGNAKIY', 'mustE', I], [3, 'SHIMOLIY VOKZAL', 'vokE', 'SERGELI 7', 'boburS', M], [7, 'VODNIK', 'vokN', 'OLOY BOZORI', 'amir2', M], [10, 'TIBBIYOT SHAHARCHASI', 'berun', 'CHKALOV METROSI', 'vokN', M],
  [16, 'SHIMOLIY VOKZAL', 'vokE', 'TTZ-4', 'mustE', M], [17, 'OLOY BOZORI', 'amir2', 'YUGNAKIY', 'mustE', M], [19, 'TOSHKENT SUM', 'rash3', 'TTZ-4', 'mustE', M], [21, 'TOSHKENT SUM', 'rash3', 'QORASUV 1', 'mustE', I],
  [28, 'IBN SINO 1', 'berun', 'CHKALOV METROSI', 'vokN', I], [30, 'TOSHKENT SUM', 'rash3', 'QO‘YLIQ 2', 'vokN', I], [33, 'A.TEMUR XIYOBONI', 'amir4', 'KARVON BOZOR', 'bunS', B], [37, 'TOSHKENT SUM', 'rash3', 'QO‘YLIQ 6', 'vokN', M],
  [38, 'OLOY BOZORI', 'amir2', 'SERGELI 7', 'boburS', M], [40, 'SHIMOLIY VOKZAL', 'vokE', 'SPUTNIK 12', 'boburS', I], [51, 'YUNUSOBOD 6', 'minoraN', 'BESHYOG‘OCH', 'olm', M], [53, 'PAXTAKOR METROSI', 'nav1', 'O‘RIKZOR', 'qorat', M],
  [55, 'QO‘YLIQ 7', 'vokN', 'A.TEMUR XIYOBONI', 'amir4', I], [58, 'A.TEMUR XIYOBONI', 'amir4', 'DO‘STLIK 2', 'boburS', M], [60, 'SHIMOLIY VOKZAL', 'vokE', 'YUNUSOBOD 17', 'minoraN', M], [65, 'QORAQAMISH 2/4', 'sagbon', 'PAXTAKOR METROSI', 'nav1', I],
  [66, 'SERGELI', 'boburS', 'SHIMOLIY VOKZAL', 'vokE', I], [67, 'AEROPORT', 'oybG', 'YUNUSOBOD 19', 'minoraN', M], [68, 'CHORSU', 'chor', 'QO‘YLIQ 2', 'vokN', I], [69, 'SHIMOLIY VOKZAL', 'vokE', 'KARVON BOZOR', 'bunS', M],
  [71, 'TOSHKENT SUM', 'rash3', 'CHUQURSOY', 'qoraN', I], [73, 'IPPODROM', 'bunS', 'CHORSU', 'chor', I], [76, 'QORAQAMISH 2/4', 'sagbon', 'AEROPORT', 'oybG', M], [77, 'CHILONZOR 25', 'bunS', 'AEROPORT', 'oybG', M],
  [81, 'CHORSU', 'chor', 'QO‘YLIQ 1', 'vokN', I], [82, 'IBN SINO 1', 'berun', 'YUNUSOBOD 17', 'minoraN', M], [85, 'TOSHKENT SUM', 'rash3', 'QORAQAMISH 2/4', 'sagbon', M], [87, 'IPPODROM', 'bunS', 'QORAQAMISH 2/4', 'sagbon', M],
  [89, 'CHORSU', 'chor', 'QORASUV 1', 'mustE', B], [97, 'TOSHKENT SUM', 'rash3', 'YUNUSOBOD 12', 'minoraN', M], [98, 'A.TEMUR XIYOBONI', 'amir4', 'IPPODROM', 'bunS', I], [99, 'VODNIK', 'vokN', 'JANUBIY VOKZAL', 'boburS', M],
  [103, 'PAXTAKOR METROSI', 'nav1', 'QUYOSHLI', 'sebzN', I], [115, 'TOSHGRES', 'minoraN', 'CHORSU', 'chor', M], [121, 'IPPODROM', 'bunS', 'YUNUSOBOD 10', 'minoraN', M], [123, 'CHORSU', 'chor', 'CHUQURSOY', 'qoraN', M],
  [126, 'CHORSU', 'chor', 'SERGELI', 'boburS', B], [132, 'CHORSU', 'chor', 'SERGELI 7', 'boburS', I], [141, 'OLOY BOZORI', 'amir2', 'KARVON BOZOR', 'bunS', I], [147, 'CHORSU', 'chor', 'IPPODROM', 'bunS', M]
]
// eng qisqa yo'l; burilish uchun ozgina jarima, shunda katta ko'chadan bekorga chiqmaydi
function yol(a, b) {
  const H = new Map([['', { n: TUGUN[a], w: 0, h: null, E: [] }]]), bor = new Set(); for (;;) { let k0 = null, q = null; for (const [k, v] of H) if (!q || v.w < q.w) { q = v; k0 = k } if (!q) return []; H.delete(k0); if (q.n.n === b) return q.E; if (bor.has(k0)) continue; bor.add(k0)
    for (const { e } of q.n.E) { const d = e.a === q.n ? 1 : -1; if (q.E.at(-1)?.e === e) continue; const h = d > 0 ? e.h : e.h + Math.PI, w = q.w + e.L + (q.h == null ? 0 : Math.abs(burch(h - q.h)) * 45), k = e.id + '/' + d, o = H.get(k); if (!bor.has(k) && (!o || o.w > w)) H.set(k, { n: d > 0 ? e.b : e.a, w, h, E: [...q.E, { e, d }] }) } }
}
export const MARSHRUT = Y.flatMap(([no, A, a, B_, b, tur]) => { const E = yol(a, b); return [{ no, nom: B_, tur, bosh: a, oxir: b, E }, { no, nom: A, tur, bosh: b, oxir: a, E: E.map(q => ({ e: q.e, d: -q.d })).reverse() }] })
const JOY = new Map(); for (const y of MARSHRUT) y.E.forEach((q, i) => { const k = q.e.id * q.d + (q.d < 0 ? -.5 : 0); JOY.has(k) || JOY.set(k, []); JOY.get(k).push([y, i]) })
export const otadi = (e, d) => JOY.get(e.id * d + (d < 0 ? -.5 : 0)) || []
export const raqamlar = (e, d) => [...new Set(otadi(e, d).map(([y]) => y.no))].sort((a, b) => a - b)
const eng = (L, yurgan) => { let b = null, w = 1e9; for (const q of L) { const s = yurgan.filter(c => c.yo?.no === q[0].no).length * 3 + Math.random(); if (s < w) { w = s; b = q } } return b }
// shu ko'chadan o'tadigan yo'nalishlardan hozir eng kami; b - faqat shu tugundan boshlanadiganlari
export const tanla = (e, d, yurgan) => eng(otadi(e, d), yurgan)
export const boshla = (n, e, yurgan, tur) => eng(MARSHRUT.filter(y => y.tur & tur && y.bosh === n.n && y.E.length && y.E[0].e !== e).map(y => [y, 0]), yurgan)
