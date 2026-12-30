// Brauzersiz sinov: node strategiya/sinov.mjs (boshqa jang: XARITA=labzak yoki XARITA=samarqand). Har darajada bir necha partiya: o'yinchi o'rnida oddiy bot o'ynaydi
import { Jang, QOSHIN, QAYTA } from './jang.js'
import { Raqib } from './raqib.js'
import { BAZA, YUR, kat, HIMOYA, otsaBoladi, XARITA, OMBORLAR, NUQTALAR, maydon, eng } from './dunyo.js'
const xato = []; const tek = (s, m) => { if (!s && !xato.includes(m)) xato.push(m) }
function partiya(daraja, bot, maxT = 1500) {
  const S = new Jang(daraja), R = new Raqib(S); let t = 0, eng = 0, bosh = performance.now(), n = 0, tuzoq = 0, guruh = 10
  while (!S.tugadi && S.vaqt < maxT) {
    const a = performance.now(); S.yur(1 / 20); R.yur(1 / 20); eng = Math.max(eng, performance.now() - a); n++
    if (bot && (t -= .05) <= 0) { t = 1; const J = S.jam[0], [b] = BAZA, bor = q => S.B.some(w => !w.jamoa && w.tur === q)
      const qur = q => { for (let r = 14; r < 50; r += 6) for (let i = 0; i < 16; i++) if (S.qur(0, q, b.x + Math.cos(i / 8 * Math.PI) * r, b.z + Math.sin(i / 8 * Math.PI) * r)) return }
      if (!bor('elektr')) qur('elektr'); else if (!bor('zavod')) qur('zavod'); else if (!bor('kazarma')) qur('kazarma'); else if (J.kerak > J.bor) qur('elektr')
      else { const men = S.Q.filter(u => !u.jamoa), yuk = men.filter(u => u.tur === 'yuk').length + J.navbat.zavod.filter(q => q.tur === 'yuk').length; if (yuk < 4) S.buyurt(0, 'yuk'); else if (J.navbat.zavod.length + J.navbat.kazarma.length < 3) S.buyurt(0, ['askar', 'tank', 'razvedka', 'tank', 'askar'][n / 20 % 5 | 0]) }
      const L = S.Q.filter(u => !u.jamoa && u.tur !== 'yuk'), B = L.filter(u => u.ord.t === 'qoriq' && !u.nish); if (S.vaqt > 20 && S.vaqt < 21.5) { const y = S.nuqta[0]; S.yubor(L, y.x, y.z, 'hujum') } if (S.qayta) { if (B.length) S.yubor(B, S.qayta.x, S.qayta.z, 'hujum') } else if (B.length >= guruh) { const h = S.B.find(q => q.jamoa); S.yubor(L, h.x, h.z + 14, 'hujum'); guruh = Math.min(16, guruh + 1) } }
    for (const u of S.Q) { tek(Number.isFinite(u.x + u.z + u.h), 'NaN joy'); if (!YUR[QOSHIN[u.tur].yer][kat(u.x, u.z)]) tuzoq++; tek(!HIMOYA[kat(u.x, u.z)], 'obida ichida qo‘shin') } for (const q of S.oqlar) tek(otsaBoladi(q.x0, q.z0, q.x1, q.z1), 'obida ustidan o‘q'); S.voqea.length = 0 }
  return { daraja, bot, natija: S.tugadi || 'vaqt tugadi', qayta: S.turgan ? S.tiklandi ? 'turdi' : 'yo‘q' : '', vaqt: Math.round(S.vaqt), ...S.hisob, topdi: Math.round(S.hisob.topdi), raqib: S.Q.filter(u => u.jamoa).length, men: S.Q.filter(u => !u.jamoa).length, egalar: S.nuqta.map(q => q.ega).join(), ortaMs: +((performance.now() - bosh) / n).toFixed(2), engMs: +eng.toFixed(1), tuzoq }
}
const D = process.argv[2] ? [process.argv[2]] : ['oson', 'orta', 'qiyin']
console.table(D.flatMap(d => [...Array.from({ length: 6 }, () => partiya(d, true)), partiya(d, false)]))
// qayta turish: shtab birinchi marta qulaganda jang davom etadi
{ const yangi = () => { const S = new Jang('oson'); S.Q = S.Q.filter(u => !u.jamoa); return S }, qula = (S, j = 0) => { S.zarar(S.B.find(b => b.jamoa === j && b.tur === 'shtab'), 1e5, null); S.yur(.05) }, yurit = (S, s) => { for (let i = 0; i < s * 20 && !S.tugadi; i++) S.yur(.05) }, bor = S => S.B.some(b => !b.jamoa && b.tur === 'shtab')
  let S = yangi(); S.nuqta[0].ega = 0; const n = S.jangchi().length; qula(S); tek(S.qayta && !S.tugadi, 'birinchi qulashda jang tugab qoldi'); tek(S.jangchi().length === n + 3, 'ko‘ngilli kelmadi'); const q = S.qayta; tek(!S.joymi(0, 'elektr', q.x, q.z), 'xaroba ustiga qurib bo‘ladi')
  const y = S.tug(1, 'tank', q.x, q.z + 26); y.hp = y.max = 1e6; S.yubor(S.jangchi(), q.x, q.z, 'yur'); yurit(S, 15); tek(S.qayta?.foiz === 0, 'dushman turganda ham tiklandi'); y.hp = 0; for (const u of S.jangchi()) u.hp = u.max; S.yubor(S.jangchi(), q.x, q.z, 'yur'); yurit(S, 25); tek(bor(S) && !S.qayta && !S.tugadi, 'qo‘rg‘on tiklanmadi'); tek(S.jam[0].bor >= 25, 'tiklangach elektr qaytmadi'); qula(S); tek(S.tugadi === 'maglub', 'ikkinchi qulashda jang tugamadi')
  S = yangi(); qula(S); for (const u of S.jangchi()) u.hp = 0; yurit(S, 1); tek(S.tugadi === 'maglub', 'qo‘shinsiz ham davom etdi'); S = yangi(); qula(S); for (const u of S.jangchi()) { u.x = OMBORLAR[4].kx; u.z = OMBORLAR[4].kz; u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 0 } } yurit(S, QAYTA.muddat + 5); tek(S.tugadi === 'maglub', 'muddat tugasa ham davom etdi'); S = yangi(); qula(S); qula(S, 1); tek(S.tugadi === 'galaba', 'chekinishda yutib bo‘lmadi') }
// hamma ombor va joyga bazalardan yetib bo'ladimi
for (const [n, b] of BAZA.entries()) for (const o of [...OMBORLAR.map(o => [o.nom, o.kx, o.kz]), ...NUQTALAR.map(q => [q.nom, q.x, q.z])]) { const d = maydon(0, o[1], o[2])[eng(YUR[0], b.x, b.z)]; tek(d < 1e8, `${o[0]} ga ${n}-bazadan yo‘l yo‘q`) }
// uchlik: teng pulga jang, ochiq ko'chada
const duel = (a, b) => { let y = 0; for (let k = 0; k < 6; k++) { const S = new Jang('oson'); S.Q = []; S.jam[1].pul = -1e9; const P = 3000, q = (t, j, x) => { const L = []; for (let i = 0; i < P / QOSHIN[t].narx; i++) L.push(S.tug(j, t, x + (i % 3) * 7 * (j ? 1 : -1), -495 + (i / 3 | 0) * 6 % 18)); return L }; const A = q(a, 0, -1390), B = q(b, 1, -1330); S.yubor(A, -1330, -486, 'hujum'); S.yubor(B, -1390, -486, 'hujum'); for (let i = 0; i < 2400 && S.Q.some(u => u.jamoa) && S.Q.some(u => !u.jamoa); i++) S.yur(.05); y += S.Q.some(u => !u.jamoa) && !S.Q.some(u => u.jamoa) } return y }
if (XARITA === 'chorsu') for (const [a, b] of [['askar', 'tank'], ['tank', 'razvedka'], ['razvedka', 'askar']]) { const y = duel(a, b), z = 6 - duel(b, a); console.log(`${a} > ${b}: chapdan ${y}/6, o‘ngdan ${z}/6`); tek(y + z >= 9, `${a} ${b} dan ustun emas`) }
if (xato.length) { console.error('XATO:', xato); process.exit(1) } console.log('Hammasi joyida')
