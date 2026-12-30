// Jang maydoni: Chorsu atrofi. Haqiqiy ko'chalar, uylar va obidalar o'rni game/ dagi ma'lumotdan olinadi (OpenStreetMap, ODbL).
// Bu fayl hech narsa chizmaydi: katakli xarita, yo'l topish va joylar ro'yxati. Shuning uchun Node'da ham ishlaydi (sinov.mjs).
import { KOCHA, kochaOl, joyla, ich, joylash, anhor } from '../game/tarmoq.js'
import { QATORLAR, UY, YOL, DARAXT } from '../game/binolar.js'
import { bolaklar, qatorTor } from '../game/reja.js'

// ---------------- qaysi jang: modul yuklanganda bir marta tanlanadi, almashtirish uchun sahifa qayta ochiladi
export const XARITA = (() => { let q = globalThis.process?.env?.XARITA; try { q ||= new URLSearchParams(location.search).get('xarita') || localStorage.getItem('tq-xarita') } catch { } return ['labzak', 'samarqand', 'beshyogoch', 'qashqar', 'shimol', 'boshliq'].includes(q) ? q : 'chorsu' })()
const LAB = XARITA === 'labzak', SAM = XARITA === 'samarqand', BESH = XARITA === 'beshyogoch', QASH = XARITA === 'qashqar', SHIM = XARITA === 'shimol', BOSH = XARITA === 'boshliq'
export const YORDAM = BOSH ? { pul: 700, kech: 60, askar: ['askar', 'tank'] } : QASH ? { pul: 850, kech: 110, askar: ['askar', 'askar', 'razvedka', 'tank'] } : BESH ? { pul: 350, kech: 25, askar: [] } : LAB ? { pul: 500, kech: 40, askar: ['askar'] } : { pul: 0, kech: 0, askar: [] } // Labzak, Beshyog'och va Qashqarda dushman kuchliroq, shuning uchun o'yinchiga boshlang'ich yordam
export const KAMERA = LAB ? [-600, -880] : SAM ? [-1465, -105] : BESH ? [-1040, 300] : QASH ? [-400, -690] : SHIM ? [-1115, -905] : BOSH ? [60, -1090] : [-1470, -560] // kameraning boshlang'ich joyi

// ---------------- chegara va kataklar (4 m)
export const X0 = LAB ? -900 : BOSH ? -190 : SHIM ? -1760 : QASH ? -486 : BESH ? -1164 : -1700, Z0 = LAB ? -1210 : BOSH ? -1600 : SHIM ? -1490 : QASH ? -890 : SAM ? -330 : BESH ? -230 : -1010, KAT = 4, NX = 185, NZ = 172, X1 = X0 + NX * KAT, Z1 = Z0 + NZ * KAT, N = NX * NZ
export const kat = (x, z) => { const i = Math.floor((x - X0) / KAT), j = Math.floor((z - Z0) / KAT); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i }
export const markaz = k => [X0 + (k % NX + .5) * KAT, Z0 + ((k / NX | 0) + .5) * KAT]
const uzoq = (a, b, c, d) => Math.hypot(a - c, b - d)

// ---------------- obidalar va joylar. Nomlar game/shahar.js dagi JOYLAR bilan bir xil. shahar.js import qilinmaydi:
// u butun Tashkent Vibe'ni (30 MB atrofida) ortidan tortib keladi, joylashuv esa tarmoq.js dagi joylash() dan keladi.
const HAMMA = ['eskijova', 'sirk', 'navoiy', 'vokzal', 'sergeli', 'chorsu', 'anhor', 'mustaqil', 'xiyobon', 'imom', 'qodiriy', 'minor', 'sayil', 'ippodrom', 'tashmi', 'minora', 'beshqozon', 'dostlik', 'jasorat', 'muzey', 'shayx', 'sobor', 'humo', 'siti']
export const JOYLAR = HAMMA.map(id => joylash({ id, ...(id === 'sayil' && { dx: -100 }), ...(id === 'beshqozon' && { dz: 60 }) }))
const J = id => JOYLAR.find(q => q.id === id)
// ko'cha bo'yidagi joy: a-b ko'chaning f ulushida, yon tomonda. Darvoza devori ko'chaga ko'ndalang (tarixda ham yo'l devorni kesib o'tgan), old tomoni janubga, kameraga qaragan
// bur: ko'cha sharqqa ketgan joyda devor yoni bilan ko'rinib qolmasin, shuncha buriladi
const joy = (a, b, f, yon, bur = 0) => { const e = kochaOl(a, b), u = (e.a.n === a ? f : 1 - f) * e.L; return joyX(...joyla(e, u, 0), e, yon, bur) }
const joyX = (ox, oz, e, yon, bur = 0) => { const C = Math.cos(e.h), S = Math.sin(e.h), k = (x, z) => [ox + x * C + z * S, oz - x * S + z * C], [X, Z] = k(yon * (e.c + 26), 0), h = (C > 0 ? e.h : e.h + Math.PI) + bur, A = Math.cos(h), B = Math.sin(h); return { X, Z, k, c: e.c, a: h, w: (x, z) => [X + x * A + z * B, Z - x * B + z * A] } }
// egallanadigan joylar: foydasi `foyda` da
export const NUQTALAR = XARITA !== 'chorsu' ? (LAB ? [
  ['mahalla', 'Labzak mahallasi', 'pul', 'har soniyada +3 so‘m', joy('qod2', 'lab', .3, 1), { pul: 3 }],
  ['labzak', 'Labzak darvozasi', 'askar', 'darvozabonlar har 50 soniyada bir guruh askar beradi', joy('qod2', 'lab', .84, -1), { darvoza: 1, ega: 1 }],
  ['taxtapul', 'Taxtapul darvozasi', 'pul', 'karvonlardan zakot: har soniyada +3 so‘m', joy('sebz', 'halqaS', .84, 1), { darvoza: 1, pul: 3, ega: 1 }],
  ['shayx', 'Shayxontohur', 'dam', 'yonidagi qo‘shin tiklanadi', J('shayx'), {}],
  ['jasorat', 'Jasorat monumenti', 'koz', 'atrofdagi tumanni ochadi', J('jasorat'), { koz: 190 }]
] : BESH ? [
  ['mahalla', 'Beshyog‘och mahallasi', 'pul', 'har soniyada +3 so‘m', joy('furq2', 'olm', .3, 1), { pul: 3 }],
  ['beshyogoch', 'Beshyog‘och darvozasi', 'askar', 'darvozabonlar har 50 soniyada bir guruh askar beradi', joy('furq2', 'furq', .16, 1), { darvoza: 1, ega: 1 }],
  ['qoymas', 'Qo‘ymas darvozasi', 'pul', 'Anhor savdosi: har soniyada +4 so‘m', joy('kar2', 'rash3', .5, -1, -.95), { darvoza: 1, pul: 4, ega: 1 }],
  ['humo', 'Humo Arena', 'dam', 'yonidagi qo‘shin tiklanadi', J('humo'), {}],
  ['siti', 'Tashkent City bog‘i', 'koz', 'baland binolardan atrof ko‘rinadi', J('siti'), { koz: 190 }]
] : BOSH ? [
  ['mahalla', 'Minor mahallasi', 'pul', 'har soniyada +3 so‘m', joy('halqaL', 'halqaM', .62, -1), { pul: 3 }],
  ['minora', 'Teleminora', 'koz', 'balandligidan butun atrof ko‘rinadi', J('minora'), { koz: 260 }],
  ['beshqozon', 'Besh Qozon', 'dam', 'issiq osh: yonidagi qo‘shin tiklanadi', (j => ({ ...j, k: (x, z) => j.k(x, z + 60) }))(J('beshqozon')), {}],
  ['sharq', 'Sharqiy mahalla', 'pul', 'har soniyada +3 so‘m', joyX(442, -1150, { h: -.13, c: 6 }, -1), { pul: 3 }]
] : SHIM ? [
  ['mahalla', 'Hastimom mahallasi', 'pul', 'har soniyada +3 so‘m', joy('qora', 'nur', .2, 1), { pul: 3 }],
  ['qorasaroy', 'Qorasaroy darvozasi', 'askar', 'qorovullar har 50 soniyada bir guruh askar beradi', joy('nur', 'qoraN', .36, 1), { darvoza: 1, ega: 1 }],
  ['sagbon', 'Sag‘bon darvozasi', 'koz', 'qorovul mash’allari atrofdagi tumanni ochadi', joyX(-1661, -1430, { h: .44, c: 6 }, 1), { darvoza: 1, koz: 200, ega: 1 }],
  ['chigatoy', 'Chig‘atoy darvozasi', 'askar', 'darvozabonlar har 50 soniyada bir guruh askar beradi', joyX(-1697, -1000, { h: .65, c: 6 }, 1), { darvoza: 1, ega: 1 }],
  ['kokcha', 'Ko‘kcha darvozasi', 'pul', 'g‘arb yo‘li savdosi: har soniyada +4 so‘m', joyX(-1682, -832, { h: 1.8, c: 6 }, 1, .95), { darvoza: 1, pul: 4, ega: 1 }],
  ['eskijova', 'Eski Jo‘va bozori', 'pul', 'har soniyada +2 so‘m', J('eskijova'), { pul: 2 }]
] : QASH ? [
  ['mahalla', 'Qiyot mahallasi', 'pul', 'har soniyada +3 so‘m', joy('rash2', 'rash1', .5, 1), { pul: 3 }],
  ['qashqar', 'Qashqar darvozasi', 'askar', 'karvon qo‘riqchilari har 50 soniyada bir guruh askar beradi', joy('amir3', 'amir2', .5, -1), { darvoza: 1, ega: 1 }],
  ['qoqon', 'Qo‘qon darvozasi', 'pul', 'vodiy savdosi: har soniyada +4 so‘m', joy('rash2', 'amir4', .5, 1, -.95), { darvoza: 1, pul: 4, ega: 1 }],
  ['jasorat', 'Jasorat monumenti', 'koz', 'atrofdagi tumanni ochadi', J('jasorat'), { koz: 190 }]
] : [
  ['mahalla', 'Furqat mahallasi', 'pul', 'har soniyada +3 so‘m', joy('furq', 'xadra', .3, 1), { pul: 3 }],
  ['samarqand', 'Samarqand darvozasi', 'pul', 'Samarqand yo‘li karvonlari: har soniyada +4 so‘m', joy('qorat', 'furq', .32, -1, -.75), { darvoza: 1, pul: 4, ega: 1 }],
  ['kamolon', 'Kamolon darvozasi', 'askar', 'kamonsozlar har 50 soniyada bir guruh askar beradi', joy('bun', 'furq', .86, -1), { darvoza: 1, ega: 1 }],
  ['dostlik', 'Xalqlar do‘stligi saroyi', 'dam', 'yonidagi qo‘shin tiklanadi', J('dostlik'), {}],
  ['ippodrom', 'Ippodrom bozori', 'pul', 'har soniyada +2 so‘m', J('ippodrom'), { pul: 2 }]
]).map(([id, nom, foyda, izoh, j, o]) => { const [x, z] = j.k(0, o.darvoza || id === 'mahalla' || id === 'sharq' ? 0 : -20); return { id, nom, foyda, izoh, ...o, J: j, x, z, r: 24 } }) : [
  { id: 'chorsu', nom: 'Chorsu bozori', foyda: 'pul', pul: 3, izoh: 'har soniyada +3 so‘m' },
  { id: 'eskijova', nom: 'Eski Jo‘va bozori', foyda: 'pul', pul: 2, izoh: 'har soniyada +2 so‘m' },
  { id: 'qodiriy', nom: 'Planetariy', foyda: 'koz', koz: 210, izoh: 'teleskop atrofdagi tumanni ochadi' },
  { id: 'sirk', nom: 'Toshkent sirki', foyda: 'dam', izoh: 'yonidagi qo‘shin tiklanadi' }
].map(q => { const j = J(q.id), [x, z] = j.k(0, -20); return { ...q, J: j, x, z, r: 24 } })

// karvon (faqat Qashqar jangida): birinchi darvozadan ikkinchisiga yuradi. pul - olib kelgan tomonga, birinchi va oraliq - soniya, chiqish - darvozadan shuncha metr uzoqlashguncha hech kim ololmaydi
export const KARVON = QASH ? { dan: 'qashqar', ga: 'qoqon', pul: 400, birinchi: 80, oraliq: 75, r: 20, chiqish: 60 } : null

// qalqon (faqat Shimol jangida): dushman shtabi necha darvoza dushmanda tursa, shuncha kam zarar oladi
export const QALQON = SHIM ? [1, .5, .25, .1, 0] : null

// ulkan boshliq (faqat oxirgi jangda): uxlab yotgan joyi. uygon - necha soniyadan keyin turadi, nur - ikki ko'z nuri orasi, ogoh - nurdan oldin yerda chizib ogohlantirish
export const BOSHLIQ = BOSH ? { x: 224, z: -1492, oson: { hp: 8000, uygon: 330, nur: 11, ogoh: 2.8, kuch: .7 }, orta: { hp: 16000, uygon: 270, nur: 8.5, ogoh: 2.3, kuch: 1.1 }, qiyin: { hp: 17000, uygon: 210, nur: 7, ogoh: 1.8, kuch: 1.3 } } : null

// ---------------- ko'chalar
export const KATTA = KOCHA.filter(e => Math.max(e.a.x, e.b.x) > X0 - 60 && Math.min(e.a.x, e.b.x) < X1 + 60 && Math.max(e.a.z, e.b.z) > Z0 - 60 && Math.min(e.a.z, e.b.z) < Z1 + 60)
const son = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return Array.from(new Int16Array(u.buffer), v => v / 10) }
const yaqin = P => P.some(([x, z]) => x > X0 - 80 && x < X1 + 80 && z > Z0 - 80 && z < Z1 + 80)
export const YOLLAR = (() => { const A = son(YOL), L = []; for (let i = 0; i < A.length;) { const w = A[i++], n = Math.round(A[i++] * 10), P = []; for (let k = 0; k < n; k++, i += 2) P.push([A[i], A[i + 1]]); if (yaqin(P)) L.push([w, P]) } return L })()
// ulagichlar: xaritada katta ko'chaga yetmay uzilib qolgan yo'llar. Chorsu orqasidagisi aylanma yo'l bo'lib xizmat qiladi
for (const P of BOSH ? [[[330, -1360], [205, -1368]], [[330, -1360], [472, -1352]], [[330, -1360], [322, -1262]], [[250, -1262], [190, -1262]], [[350, -953], [410, -950]], [[60, -1090], [62, -995]], [[60, -1090], [170, -1085]], [[60, -1090], [-45, -1085]], [[-165, -1212], [-150, -1168]], [[28, -1465], [50, -1300], [60, -1150]], [[256, -1450], [222, -1440]]] : SHIM ? [[[-1522, -932], [-1548, -952], [-1590, -932], [-1602, -870], [-1604, -848]], [[-1606, -850], [-1682, -832], [-1752, -816]], [[-1690, -1200], [-1585, -1195]], [[-1690, -1200], [-1722, -1288]], [[-1690, -1200], [-1738, -1066], [-1718, -1024]], [[-1560, -1180], [-1450, -1178], [-1405, -1168], [-1385, -1208], [-1330, -1222], [-1268, -1236]], [[-1530, -1000], [-1440, -985], [-1355, -995], [-1255, -1018]], [[-1550, -1352], [-1500, -1342]], [[-1115, -905], [-1236, -890]], [[-1115, -905], [-1150, -828]], [[-1115, -905], [-1088, -1030], [-1065, -1110], [-1095, -1210], [-1112, -1325]]] : QASH ? [[[-400, -690], [-410, -552]], [[-400, -690], [-482, -690]], [[-400, -690], [-394, -800], [-336, -884]], [[175, -320], [58, -330]], [[175, -320], [186, -436]], [[175, -320], [112, -204]]] : BESH ? [[[-1030, -120], [-1030, -10]], [[-1030, -125], [-872, -126]], [[-1114, -10], [-1113, 150], [-1124, 228]], [[-600, 370], [-610, 230]], [[-600, 370], [-444, 366]], [[-640, 365], [-800, 374], [-940, 330], [-1058, 362]]] : LAB ? [[[-590, -655], [-496, -650]], [[-590, -655], [-606, -574]], [[-330, -1060], [-432, -973]], [[-330, -1060], [-420, -1160]]] : SAM ? [[[-1130, -190], [-1262, -200]], [[-1130, -190], [-1085, -8]], [[-1130, -190], [-1000, -190]], [[-1255, 290], [-1470, 300]], [[-1255, 290], [-1090, 295]]] : [[[-1607, -851], [-1597, -879]], [[-1443, -496], [-1450, -472], [-1480, -455]], [[-1550, -445], [-1590, -470], [-1650, -556]], [[-1112, -850], [-1138, -812]], [[-1150, -890], [-1236, -905]], [[-1665, -668], [-1696, -690]], [[-1480, -779], [-1468, -812]], [[-1533, -707], [-1510, -697], [-1426, -628], [-1482, -548]]]) YOLLAR.push([8, P])

// ---------------- bazalar: tekis maydon
export const BAZA = BOSH ? [{ x: 60, z: -1090, r: 58 }, { x: 330, z: -1360, r: 60 }] : SHIM ? [{ x: -1115, z: -905, r: 58 }, { x: -1688, z: -1200, r: 60 }] : QASH ? [{ x: -400, z: -690, r: 58 }, { x: 175, z: -320, r: 60 }] : BESH ? [{ x: -1030, z: -120, r: 58 }, { x: -600, z: 370, r: 60 }] : LAB ? [{ x: -590, z: -660, r: 58 }, { x: -330, z: -1060, r: 60 }] : SAM ? [{ x: -1130, z: -195, r: 58 }, { x: -1255, z: 285, r: 60 }] : [{ x: -1512, z: -447, r: 58 }, { x: -1108, z: -884, r: 60 }]

// ---------------- yuk omborlari: ko'cha chetida
export const OMBORLAR = (LAB ? [
  ['Qodiriy ombori', 'qod1', 'qod2', .16, -1], ['Labzak ombori', 'qod2', 'lab', .5, 1], ['Anhor ombori', 'qod2', 'rash1', .4, 1],
  ['Nurafshon ombori', 'halqaS', 'lab', .45, 1], ['Osiyo ombori', 'nurL', 'osiyo', .45, 1], ['Sebzor ombori', 'sebz', 'halqaS', .68, 1]
] : BESH ? [
  ['Olmazor ombori', 'kar1', 'nav1', .2, -1], ['Siti ombori', 'kar1', 'kar2', .12, 1], ['Beshyog‘och ombori', 'furq2', 'olm', .82, 1],
  ['Anhor ombori', 'olm', 'rash4', .7, -1], ['O‘rda ombori', 'kar2', 'nav2', .3, -1], ['Rashidov ombori', 'rash4', 'rash3', .4, -1]
] : BOSH ? [
  ['Minor ombori', 'halqaL', 'halqaM', .8, -1], ['Halqa ombori', 'halqaM', 'amir1', .5, 1], ['Teleminora ombori', 'amir1', 'minoraN', .34, 1],
  ['Amir Temur ombori', 'amir2', 'amir1', .84, 1], ['Sharq ombori', 'amir1', 'halqaE', .6, -1], ['Shimol ombori', 'amir1', 'minoraN', .74, 1]
] : SHIM ? [
  ['Zarqaynar ombori', 'qora', 'sebz', .42, 1], ['Qorasaroy ombori', 'qora', 'nur', .52, 1], ['Nurafshon ombori', 'nur', 'nurE', .5, 1],
  ['Sag‘bon ombori', 'nurG', 'nur', .4, 1], ['Eski Jo‘va ombori', 'zarq', 'sagbon', .84, 1], ['Hastimom ombori', 'zarq', 'qora', .72, -1]
] : QASH ? [
  ['Qodiriy ombori', 'qod2', 'rash1', .3, 1], ['Anhor ombori', 'nav2', 'rash2', .5, -1], ['Osiyo ombori', 'osiyo', 'amir2', .4, 1],
  ['Qiyot ombori', 'rash1', 'amir3', .5, 1], ['Amir Temur ombori', 'amir4', 'amir3', .5, 1], ['Mirzo ombori', 'amir3', 'qodE', .6, -1]
] : SAM ? [
  ['Furqat ombori', 'furq', 'xadra', .55, 1], ['Olmazor ombori', 'furq', 'kar1', .62, -1], ['Qoratosh ombori', 'qorat', 'furq', .72, 1],
  ['Kamolon ombori', 'furq', 'kar1', .2, 1], ['Bunyodkor ombori', 'bun', 'furq', .3, 1], ['Beshyog‘och ombori', 'furq2', 'furq', .2, 1]
] : [
  ['Chorsu ombori', 'chor', 'xadra', .3, 1], ['Xadra ombori', 'furq', 'xadra', .84, -1], ['Zarqaynar ombori', 'zarq', 'qora', .5, -1],
  ['Eski Jo‘va ombori', 'zarq', 'sagbon', .26, -1], ['Sebzor ombori', 'xadra', 'sebz', .2, -1], ['Qodiriy ombori', 'sebz', 'qod1', .22, 1]
]).map(([nom, a, b, f, yon], id) => { const e = kochaOl(a, b), t = e.a.n === a, u = (t ? f : 1 - f) * e.L, s = t ? yon : -yon, [x, z] = joyla(e, u, s * (e.c + 13)), [kx, kz] = joyla(e, u, s * (e.c - 3)); return { id, nom, x, z, kx, kz, h: e.h + (s > 0 ? -Math.PI / 2 : Math.PI / 2) } })

// ---------------- kataklar turi: 0 yopiq, 1 katta ko'cha, 2 ko'cha, 3 tor ko'cha (faqat piyoda), 4 baza maydoni
export const TUR = new Uint8Array(N)
export const HIMOYA = new Uint8Array(N) // obida va masjidlar: qurib ham, otib ham bo'lmaydi
export const himoyaTor = []
{
  const tort = (w, x0, x1, z0, z1) => { for (let x = x0; x <= x1; x += 2) for (let z = z0; z <= z1; z += 2) { const k = kat(...w(x, z)); if (k >= 0) HIMOYA[k] = 1 } himoyaTor.push([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => w(...p))) }
  for (const id of LAB ? ['shayx', 'jasorat'] : SAM ? ['dostlik', 'ippodrom'] : BESH ? ['humo', 'siti'] : QASH ? ['jasorat'] : SHIM ? ['imom', 'eskijova'] : BOSH ? ['minora', 'beshqozon', 'minor'] : ['chorsu', 'eskijova', 'sirk', 'qodiriy', 'imom']) { const j = J(id); tort(j.w, j.c + 3, 106, -102, 62) }
  for (const n of NUQTALAR) if (n.darvoza) tort(n.J.w, -22, 22, -10, 10)
  if (XARITA === 'chorsu') tort(J('chorsu').w, -62, -17, -60, 24) // Ko'kaldosh madrasasi
}
// Anhor (Beshyog'och va Qashqar janglarida): suvdan o'tib bo'lmaydi, ko'chalar ustidan o'tgan joy ko'prik
export const SUV = new Uint8Array(N), ANHOR = BESH || QASH ? [anhor(J('anhor')).flat()] : []
const chiziqda = (P, f, r) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b) || 1, n = Math.ceil(L / 2); for (let q = 0; q <= n; q++) { const x = a + (c - a) * q / n, z = b + (d - b) * q / n; for (let i = -Math.ceil(r / KAT); i <= Math.ceil(r / KAT); i++) for (let j = -Math.ceil(r / KAT); j <= Math.ceil(r / KAT); j++) { const k = kat(x + i * KAT, z + j * KAT); if (k < 0) continue; const m = markaz(k); if (uzoq(m[0], m[1], x, z) <= r) f(k) } } } }
for (const [w, P] of YOLLAR) if (w < 5) chiziqda(P, k => { if (!TUR[k] && !HIMOYA[k]) TUR[k] = 3 }, 2.9)
for (const [w, P] of YOLLAR) if (w >= 5) chiziqda(P, k => { if (!HIMOYA[k]) TUR[k] = 2 }, 5.6)
for (const P of ANHOR) chiziqda(P, k => { SUV[k] = 1 }, 10)
BAZA.forEach(b => { for (let k = 0; k < N; k++) { const [x, z] = markaz(k); if (uzoq(x, z, b.x, b.z) < b.r && !HIMOYA[k]) TUR[k] = 4 } })
for (let k = 0; k < N; k++) { const [x, z] = markaz(k); for (const e of KATTA) { const [u, l] = ich(e, x, z); if (u > -e.c && u < e.L + e.c && Math.abs(l) < e.c + 1.5) { TUR[k] = 1; HIMOYA[k] = 0; break } } }
for (let k = 0; k < N; k++) if (SUV[k]) { if (TUR[k] === 3) TUR[k] = 0; HIMOYA[k] = 0 } // piyoda so'qmog'i suvdan o'tmaydi
// eskirgan tramvay va avtobus: yo'l o'rtasidagi pana
export const TOSIQ = (LAB ? [['qod2', 'lab', .62, 0, 'tram'], ['halqaS', 'lab', .7, 3.4, 'avtobus'], ['qod2', 'rash1', .7, -3.4, 'avtobus2']] : BESH ? [['kar1', 'kar2', .3, 3.4, 'avtobus'], ['olm', 'rash4', .75, -3.4, 'avtobus2'], ['furq2', 'olm', .5, 3.4, 'avtobus']] : BOSH ? [['amir1', 'minoraN', .22, 8, 'avtobus'], ['halqaL', 'halqaM', .4, 3.4, 'avtobus2']] : SHIM ? [['qora', 'nur', .7, -3.4, 'avtobus'], ['nurG', 'nur', .7, 3.4, 'avtobus2'], ['nur', 'nurE', .25, 3.4, 'avtobus']] : QASH ? [['rash1', 'amir3', .3, 3.4, 'avtobus'], ['amir3', 'amir2', .75, -3.4, 'avtobus2'], ['rash2', 'amir4', .75, 0, 'tram']] : SAM ? [['furq', 'xadra', .16, 3.4, 'avtobus'], ['furq', 'kar1', .42, -3.4, 'avtobus2'], ['bun', 'furq', .62, 3.4, 'avtobus']] : [['xadra', 'nav1', .3, 0, 'tram'], ['berun', 'chor', .82, 0, 'tram2'], ['xadra', 'sebz', .55, -3.4, 'avtobus'], ['sebz', 'qora', .36, 3.4, 'avtobus2']]).map(([a, b, f, l, tur]) => { const e = kochaOl(a, b), u = (e.a.n === a ? f : 1 - f) * e.L, [x, z] = joyla(e, u, l), L = tur[0] === 't' ? 15 : 11; for (let q = -L / 2; q <= L / 2; q += 1.5) { const k = kat(...joyla(e, u + q, l)); if (k >= 0) TUR[k] = 0 } return { x, z, h: e.h, tur } })
for (const o of OMBORLAR) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = kat(o.x + i * 3.4, o.z + j * 3.4); if (k >= 0 && TUR[k] !== 1) TUR[k] = 0 }

// ---------------- uylar: [x, z, eni, bo'yi, qavati, burchak]. Yo'l, baza, ombor va obida ustidagilari olinmaydi
export const UYLAR = (() => {
  const b = atob(UY), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const V = new DataView(u.buffer), L = []
  for (let i = 0; i < u.length; i += 8) {
    const x = V.getInt16(i, true) / 10, z = V.getInt16(i + 2, true) / 10; if (x < X0 - 50 || x > X1 + 50 || z < Z0 - 70 || z > Z1 + 40) continue
    const w = u[i + 4] / 4, d = u[i + 5] / 4, a = (u[i + 6] + .5) / 256 * Math.PI, C = Math.cos(a), S = Math.sin(a); let yoq = false
    for (let p = 0; p <= 4 && !yoq; p++) for (let q = 0; q <= 4; q++) { const lx = (p / 4 - .5) * w, lz = (q / 4 - .5) * d, k = kat(x + lx * C + lz * S, z - lx * S + lz * C); if (k >= 0 && (HIMOYA[k] || SUV[k] || TUR[k] && TUR[k] !== 3)) { yoq = true; break } }
    if (yoq || OMBORLAR.some(o => uzoq(o.x, o.z, x, z) < 11 + Math.max(w, d) / 2)) continue; L.push([x, z, w, d, Math.min(4, u[i + 7]), a])
  } return L })()
// uy ustiga tushgan tor ko'cha kataklari yopiladi
for (const [x, z, w, d, , a] of UYLAR) { const C = Math.cos(a), S = Math.sin(a); for (let lx = -w / 2 + 1; lx <= w / 2 - 1; lx += 2) for (let lz = -d / 2 + 1; lz <= d / 2 - 1; lz += 2) { const k = kat(x + lx * C + lz * S, z - lx * S + lz * C); if (k >= 0 && TUR[k] === 3) TUR[k] = 0 } }
// ko'cha bo'yidagi uylar qatori (game/reja.js): baza, ombor va yo'l ustiga tushmaganlari
export const QATOR = (() => { const L = []; bolaklar(JOYLAR, anhor(J('anhor'))).forEach((k, i) => { for (const s of [0, 1]) { const t = QATORLAR[i * 2 + s]; if (t === '0' || t === undefined) continue; const [cx, cz] = k.w((s ? 1 : -1) * (k.e.c + 20), -k.l / 2); if (cx < X0 - 30 || cx > X1 + 30 || cz < Z0 - 30 || cz > Z1 + 30) continue
  const [a, b, c, d] = qatorTor(k, s); let yoq = false; for (let x = a; x <= b; x += 3) for (let z = c; z <= d; z += 3) { const q = kat(...k.w(x, z)); if (q >= 0 && (HIMOYA[q] || SUV[q] || TUR[q] === 2 || TUR[q] === 1 || TUR[q] === 4)) yoq = true } if (yoq || OMBORLAR.some(o => uzoq(o.x, o.z, cx, cz) < 30)) continue; L.push({ k, s, t }) } }); return L })()
for (const { k, s } of QATOR) { const [a, b, c, d] = qatorTor(k, s); for (let x = a; x <= b; x += 2) for (let z = c; z <= d; z += 2) { const q = kat(...k.w(x, z)); if (q >= 0 && TUR[q] === 3) TUR[q] = 0 } }
export const DARAXTLAR = (() => { const D = son(DARAXT), L = []; for (let i = 0; i < D.length; i += 2) { const x = D[i], z = D[i + 1], k = kat(x, z); if (x > X0 - 40 && x < X1 + 40 && z > Z0 - 60 && z < Z1 + 30 && (k < 0 || !HIMOYA[k] && !SUV[k] && (!TUR[k] || TUR[k] === 3)) && !OMBORLAR.some(o => uzoq(o.x, o.z, x, z) < 12)) L.push([x, z]) } return L })()

// ---------------- yurish: 0 - texnika (keng ko'cha), 1 - piyoda (tor ko'cha ham)
export const YUR = [new Uint8Array(N), new Uint8Array(N)]
for (let k = 0; k < N; k++) { YUR[0][k] = +(TUR[k] > 0 && TUR[k] !== 3); YUR[1][k] = +(TUR[k] > 0) }
const QOSHNI = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]
const VAZN = [9, 1, 1.15, 1.25, 1.1]
{ // o'yinchi bazasidan yetib bo'lmaydigan bo'laklar yopiladi
  for (const Y of YUR) { const b = eng(Y, BAZA[0].x, BAZA[0].z), K = new Uint8Array(N), S = [b]; K[b] = 1; while (S.length) { const k = S.pop(), i = k % NX, j = k / NX | 0; for (const [a, c] of QOSHNI) { const p = i + a, q = j + c, n = q * NX + p; if (p < 0 || q < 0 || p >= NX || q >= NZ || K[n] || !Y[n] || a && c && (!Y[j * NX + p] || !Y[q * NX + i])) continue; K[n] = 1; S.push(n) } } for (let k = 0; k < N; k++) Y[k] &= K[k] }
}
// eng yaqin yuriladigan katak
export function eng(Y, x, z, R = 40) { const i0 = Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / KAT))), j0 = Math.max(0, Math.min(NZ - 1, Math.floor((z - Z0) / KAT))); if (Y[j0 * NX + i0]) return j0 * NX + i0
  let b = -1, m = 1e9; for (let r = 1; r < R; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const p = i0 + i, q = j0 + j; if (p < 0 || q < 0 || p >= NX || q >= NZ || !Y[q * NX + p]) continue; const d = i * i + j * j; if (d < m) { m = d; b = q * NX + p } } if (b >= 0 && r * r >= m) break } return b }

// Yo'l maydoni: manzildan hamma katakkacha masofa (Dijkstra). Bitta manzilga borayotgan butun to'da shu bitta maydondan yuradi
const KESH = new Map(); let hp = new Float32Array(N * 4), hk = new Int32Array(N * 4)
export const tozalaKesh = () => KESH.clear()
export function maydon(q, x, z) {
  const Y = YUR[q], b = eng(Y, x, z), key = b * 2 + q; let D = KESH.get(key); if (D) { KESH.delete(key); KESH.set(key, D); return D }
  D = new Float32Array(N).fill(1e9); if (b < 0) return D; D[b] = 0; let n = 0
  const qoy = (d, k) => { let i = n++; while (i) { const p = (i - 1) >> 1; if (hp[p] <= d) break; hp[i] = hp[p]; hk[i] = hk[p]; i = p } hp[i] = d; hk[i] = k }
  qoy(0, b)
  while (n) { const d = hp[0], k = hk[0]; n--; if (n) { const v = hp[n], w = hk[n]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hp[c + 1] < hp[c]) c++; if (hp[c] >= v) break; hp[i] = hp[c]; hk[i] = hk[c]; i = c } hp[i] = v; hk[i] = w }
    if (d > D[k]) continue; const i = k % NX, j = k / NX | 0
    for (const [a, c, l] of QOSHNI) { const p = i + a, r = j + c; if (p < 0 || r < 0 || p >= NX || r >= NZ) continue; const m = r * NX + p; if (!Y[m] || a && c && (!Y[j * NX + p] || !Y[r * NX + i])) continue; const devor = chet(Y, p, r) ? .45 : 0, e = Math.fround(d + l * (VAZN[TUR[m]] + devor)); // fround: D ham float32, aks holda bir katak cheksiz qayta hisoblanardi
      if (e < D[m]) { D[m] = e; qoy(e, m) } } }
  KESH.set(key, D); if (KESH.size > 60) KESH.delete(KESH.keys().next().value); return D }
const chet = (Y, i, j) => i < 1 || j < 1 || i >= NX - 1 || j >= NZ - 1 || !Y[j * NX + i - 1] || !Y[j * NX + i + 1] || !Y[(j - 1) * NX + i] || !Y[(j + 1) * NX + i]
// ikki nuqta orasi ochiqmi (to'g'ri yursa bo'ladimi)
export function ochiq(Y, a, b, c, d) { const L = Math.hypot(c - a, d - b), n = Math.ceil(L / 1.6); for (let i = 1; i <= n; i++) { const k = kat(a + (c - a) * i / n, b + (d - b) * i / n); if (k < 0 || !Y[k]) return false } return true }
// o'q yo'lida obida bormi: bo'lsa, otilmaydi
export function otsaBoladi(a, b, c, d) { const n = Math.ceil(Math.hypot(c - a, d - b) / 2.5); for (let i = 1; i < n; i++) { const k = kat(a + (c - a) * i / n, b + (d - b) * i / n); if (k >= 0 && HIMOYA[k]) return false } return true }
// D maydoni bo'yicha keyingi ko'zlanadigan nuqta: bir necha katak oldinga qaraladi
export function keyingi(D, q, x, z) { const Y = YUR[q]; let k = kat(x, z); if (k < 0 || !Y[k] || D[k] > 9e8) k = eng(Y, x, z); if (k < 0) return null; let b = markaz(k), n0 = k
  for (let s = 0; s < 9; s++) { const i = n0 % NX, j = n0 / NX | 0; let m = D[n0], w = -1; for (const [a, c] of QOSHNI) { const p = i + a, r = j + c, n = r * NX + p; if (p < 0 || r < 0 || p >= NX || r >= NZ || !Y[n] || a && c && (!Y[j * NX + p] || !Y[r * NX + i])) continue; if (D[n] < m) { m = D[n]; w = n } } if (w < 0) break; const c = markaz(w); if (s > 0 && !ochiq(Y, x, z, c[0], c[1])) break; b = c; n0 = w } return b }
// manzil atrofidagi joylar: to'da bir nuqtaga tiqilib qolmasligi uchun
export function safla(q, x, z, n, oraliq) { const L = [], Y = YUR[q]; const b = eng(Y, x, z), [mx, mz] = Y[kat(x, z)] ? [x, z] : markaz(b); for (let r = 0; L.length < n && r < 14; r++) { const m = r ? Math.round(r * 6) : 1; for (let i = 0; i < m && L.length < n; i++) { const a = i / m * Math.PI * 2, px = mx + Math.cos(a) * r * oraliq, pz = mz + Math.sin(a) * r * oraliq, k = kat(px, pz); if (k >= 0 && Y[k]) L.push([px, pz]) } } while (L.length < n) L.push([mx, mz]); return L }
