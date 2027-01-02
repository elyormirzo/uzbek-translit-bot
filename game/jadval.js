// Qatnov jadvali: o'yin soati, yo'nalishlar oralig'i, bekatdan jo'nash vaqtlari, haydovchining yo'l varaqasi. Vaqt - yarim tundan daqiqada.
// Manbalar. Metro: tig'iz paytdagi oraliqlar 2026-yil dekabr e'loni (daryo.uz, anhor.uz), ish vaqti 5:00-24:00 (aviasales.uz).
// Tramvay: 2007-yilgi ro'yxatda 13-yo'nalish 5-8, 9-yo'nalish 8-10, 25-yo'nalish 12-15, 12-yo'nalish 15-17 daqiqa (gazeta.uz, mytashkent.uz, qidiruv ko'chirmasi).
// Shahardagi 28, 10, 4, 1-tramvay va trolleybuslarning o'z oralig'i topilmadi: shu chegaralar ichida TAXMINIY olingan. Tig'iz bo'lmagan payt ham taxminiy.
export const TEZ = 12, REYS = 4 // haqiqiy 1 soniya = o'yinda necha soniya: shaharda va reysda
const BOSH = 330, OXIR = 1410, METRO = [300, 1439]
// [tig'iz, kunduzi, kechqurun], daqiqa
const ORALIQ = { ozb: [4, 6, 10], metro: [4, 6, 10], dostlik: [4, 6, 10], qizil: [3, 5, 9], sergeli: [3, 5, 9], yashil: [7, 9, 12], halqa: [9, 11, 14], t28: [6, 8, 12], t10: [7, 9, 13], t4: [8, 10, 15], t1: [12, 14, 17], r1: [7, 9, 13], r14: [8, 10, 14], r4: [9, 11, 15], r17: [9, 11, 15], r6: [9, 11, 15] }
export const tigiz = t => t >= 420 && t < 570 || t >= 1020 && t < 1140
export const oraliq = (id, t) => (ORALIQ[id] || [8, 10, 14])[tigiz(t) ? 0 : t > 1200 || t < 360 ? 2 : 1]
export const vaqt = t => { t = Math.floor(t + 1e-6) % 1440; return String(t / 60 | 0).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0') }
const KUN = {}; // bosh bekatdan kunlik jo'nashlar
const kun = (id, metro) => KUN[id] ||= (() => { const L = [], [a, b] = metro ? METRO : [BOSH, OXIR]; for (let t = a; t <= b; t += oraliq(id, t)) L.push(t); return L })()
// t dan keyingi n ta jo'nash; sil - shu bekatgacha bosh bekatdan necha daqiqa
export function keyingi(id, t, sil = 0, n = 1, metro = false) { const L = kun(id, metro); let a = 0, b = L.length; while (a < b) { const m = a + b >> 1; L[m] + sil < t ? a = m + 1 : b = m } return L.slice(a, a + n).map(q => q + sil) }
// shahar yo'li: y - yonalish() natijasi, j - bekat. Haqiqiy soniyada 6.6 m/s va har bekatda 12 s, keyin o'yin daqiqasiga
export const siljish = (y, j, dir) => (y.B[j] / 6.6 + j * 12) * TEZ / 60 + (dir < 0 ? 2.5 : 0)
// reys rejasi: oraliq masofa va eng yuqori tezlikdan silliq haydash vaqti. Qaytaradi: [{kel, ket}] daqiqada
export function reja(t0, masofa, n, max, svet) { const v = max * .8, yur = masofa / v + v / 3.2 + v / 3.6 + (svet ? 5 : 2.5), k = REYS / 60, R = [{ kel: t0, ket: t0 + 8 * k }]; for (let i = 1; i < n; i++) { const kel = R[i - 1].ket + yur * k; R.push({ kel, ket: kel + 9 * k }) } return R }
// kechikish yozuvi: s - o'yin soniyasi, + kech, - erta
export const farq = s => { const a = Math.abs(s); if (a < 25) return 'grafikda'; return `${a < 90 ? Math.round(a / 10) * 10 + ' s' : Math.round(a / 60) + ' daq'} ${s > 0 ? 'kech' : 'erta'}` }
