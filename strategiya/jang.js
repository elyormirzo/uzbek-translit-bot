// Jang qoidalari: binolar, qo'shin, pul, elektr, tuman, otishma. Chizmaydi va tovush chiqarmaydi: bo'lgan ishlarni `voqea` ro'yxatiga yozadi.
import { X0, Z0, KAT, NX, NZ, X1, Z1, N, kat, markaz, TUR, HIMOYA, YUR, BAZA, YORDAM, OMBORLAR, NUQTALAR, KARVON, QALQON, BOSHLIQ, maydon, eng, ochiq, otsaBoladi, keyingi, safla, tozalaKesh } from './dunyo.js'
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2
export const farq = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a }

// en, boy - katakda (4 m). elektr: + beradi, - oladi
export const BINO = {
  shtab: { nom: 'Shtab', narx: 0, hp: 2400, vaqt: 0, elektr: 25, en: 5, boy: 5, koz: 75, izoh: 'Bosh bino. Bir marta qulasa, omon qolgan qo‘shin uni tiklay oladi', qurol: { zarar: 14, uzoq: 48, tez: .45, xil: 'oq' } },
  elektr: { nom: 'Elektr stansiya', narx: 300, hp: 520, vaqt: 12, elektr: 50, en: 4, boy: 3, koz: 40, izoh: '+50 elektr' },
  kazarma: { nom: 'Kazarma', narx: 400, hp: 700, vaqt: 15, elektr: -20, en: 4, boy: 3, koz: 45, izoh: 'Askar tayyorlaydi' },
  zavod: { nom: 'Zavod', narx: 700, hp: 900, vaqt: 20, elektr: -35, en: 5, boy: 4, koz: 45, izoh: 'Texnika va yuk mashinasi yasaydi' },
  ombor: { nom: 'Ombor', narx: 350, hp: 650, vaqt: 12, elektr: -10, en: 4, boy: 3, koz: 40, izoh: 'Har yukdan +25% pul (ko‘pi bilan ikkitasi). Raketali mashinani ochadi, shtab qulasa ham yuk qabul qiladi' },
  minora: { nom: 'Himoya minorasi', narx: 350, hp: 800, vaqt: 11, elektr: -15, en: 2, boy: 2, koz: 72, kerak: 'kazarma', izoh: 'Bazani o‘zi qo‘riqlaydi. Elektr yetmasa, sekin otadi', qurol: { zarar: 36, uzoq: 60, tez: 1.4, xil: 'snaryad' } }
}
// Uchlik: raketachi askar tankni, tank razvedkani, razvedka askarni yengadi. Raketali mashina uzoqdan bino va to'dani uradi, yaqiniga kelgan razvedkadan yutqazadi.
// qurol.min - bundan yaqinga otolmaydi, dona - bitta otishdagi raketalar, yoy - portlash doirasi
export const QOSHIN = {
  askar: { nom: 'Raketachi askarlar', qisqa: 'Askar', narx: 150, vaqt: 7, joy: 'kazarma', hp: 125, tez: 9, bur: 9, koz: 62, r: 2.4, yer: 1, izoh: 'Tankka qarshi kuchli. Tor ko‘chadan ham o‘tadi', qurol: { zarar: 22, uzoq: 44, tez: 1.5, xil: 'raketa' }, ust: { boshliq: 1.3, tank: 1.9, razvedka: .55, askar: .6, yuk: 1, bino: 1 } },
  razvedka: { nom: 'Razvedka mashinasi', qisqa: 'Razvedka', narx: 250, vaqt: 9, joy: 'zavod', hp: 210, tez: 21, bur: 4.2, koz: 95, r: 2.9, yer: 0, izoh: 'Tez va uzoqni ko‘radi. Askarga qarshi kuchli', qurol: { zarar: 5, uzoq: 40, tez: .22, xil: 'oq' }, ust: { boshliq: .5, askar: 1.7, razvedka: 1, tank: .3, yuk: 1.3, bino: .35 } },
  tank: { nom: 'Tank', qisqa: 'Tank', narx: 500, vaqt: 15, joy: 'zavod', hp: 430, tez: 11, bur: 1.9, koz: 60, r: 3.8, yer: 0, izoh: 'Zirhli. Razvedka va binolarga qarshi kuchli', qurol: { zarar: 46, uzoq: 48, tez: 1.9, xil: 'snaryad' }, ust: { razvedka: 1.6, tank: 1, askar: .42, yuk: 1.3, bino: 1.5 } },
  raketali: { nom: 'Raketali mashina', qisqa: 'Raketali', narx: 600, vaqt: 15, joy: 'zavod', kerak: 'ombor', hp: 180, tez: 12, bur: 2.2, koz: 56, r: 3.6, yer: 0, izoh: 'Juda uzoqdan binolar va to‘dani uradi. Yaqindan otolmaydi, qo‘riqchi kerak', qurol: { zarar: 27, uzoq: 86, min: 26, tez: 4.2, xil: 'raketa', dona: 4, yoy: 6 }, ust: { askar: .9, razvedka: .6, tank: .9, yuk: 1, raketali: 1, tamirchi: 1, bino: 2.1 } },
  tamirchi: { nom: 'Ta’mirchi', qisqa: 'Ta’mirchi', narx: 300, vaqt: 11, joy: 'zavod', hp: 200, tez: 14, bur: 2.8, koz: 45, r: 3.2, yer: 0, izoh: 'Yonidagi texnika va binolarni o‘zi tuzatadi. Quroli yo‘q', tuzat: { mashina: 18, bino: 14, uzoq: 14 } },
  yuk: { nom: 'Yuk mashinasi', qisqa: 'Yuk', narx: 350, vaqt: 11, joy: 'zavod', hp: 240, tez: 17, bur: 2.6, koz: 42, r: 3.3, yer: 0, izoh: 'Ombordan shtabga yuk tashib, pul keltiradi' },
  boshliq: { nom: 'Temir to‘da boshlig‘i', qisqa: 'Boshliq', narx: 0, vaqt: 1, joy: '', hp: 1, tez: 3.6, bur: .9, koz: 90, r: 7, yer: 0, ust: {} }
}
// Qayta turish: shtab birinchi marta qulaganda. muddat - tiklashga berilgan vaqt, ushla - xarobada turish kerak bo'lgan soniya, r - xaroba doirasi
export const QAYTA = { muddat: 180, ushla: 10, kerak: 1, r: 32, tez: 1.25, davo: .5, hp: .5 }
export const YUKPUL = 120, OMBORSIG = 1500, OMBORQOSH = .25
export const qurolli = u => !!QOSHIN[u.tur]?.qurol
// hali qurilmagan, lekin kerak bo'lgan bino (yo'q bo'lsa undefined)
export const yetmaydi = (S, j, D) => [D.joy, D.kerak].find(t => t && !S.bormi(j, t))
// minora - robotlar quradigan himoya minoralari, ogir - bir vaqtdagi raketali mashinalari, ogirV - ularga necha soniyadan keyin o'tadi
export const DARAJA = {
  oson: { nom: 'Oson', minora: 0, ogir: 0, ogirV: 0, pul: 500, tomchi: 0, kirim: .5, guruh: 3, osish: 1, birinchi: 270, oraliq: 130, max: 8 },
  orta: { nom: 'O‘rta', minora: 1, ogir: 1, ogirV: 700, pul: 800, tomchi: .5, kirim: .7, guruh: 4, osish: 1, birinchi: 220, oraliq: 110, max: 12 },
  qiyin: { nom: 'Qiyin', minora: 2, ogir: 3, ogirV: 260, pul: 1200, tomchi: 2, kirim: 1, guruh: 7, osish: 2, birinchi: 150, oraliq: 75, max: 19 }
}
export const FX = Math.ceil(NX / 2), FZ = Math.ceil(NZ / 2), FK = KAT * 2 // tuman katagi 8 m

export class Jang {
  constructor(daraja = 'orta') {
    this.nurlar = []; this.daraja = DARAJA[daraja]; this.vaqt = 0; this.id = 1; this.B = []; this.Q = []; this.oqlar = []; this.voqea = []; this.tugadi = null; this.qayta = null; this.turgan = false; this.hisob = { yengdi: 0, yoqotdi: 0, topdi: 0 }
    this.jam = [0, 1].map(j => ({ j, pul: j ? this.daraja.pul : 1300 + YORDAM.pul, navbat: { kazarma: [], zavod: [] }, yig: null, bor: 0, kerak: 0, kuch: 1 }))
    this.ombor = OMBORLAR.map(o => ({ ...o, bor: OMBORSIG })); this.nuqta = NUQTALAR.map(n => ({ ...n, ega: n.ega ?? -1, kim: n.ega ?? -1, foiz: n.ega === undefined ? 0 : 1 }))
    this.kor = new Uint8Array(FX * FZ); this.ochil = new Uint8Array(FX * FZ); this.tK = 0; this.tE = 0; this.band = new Uint8Array(N);
    if (!Jang.asl) Jang.asl = YUR.map(y => y.slice()); else YUR.forEach((y, i) => y.set(Jang.asl[i])); tozalaKesh()
    const [a, b] = BAZA; this.qoy(0, 'shtab', a.x - 8, a.z + 6, true); this.qoy(1, 'shtab', b.x + 6, b.z - 14, true)
    this.qoy(1, 'elektr', b.x - 34, b.z - 14, true); this.qoy(1, 'elektr', b.x + 36, b.z + 6, true); this.qoy(1, 'kazarma', b.x - 26, b.z + 14, true); this.qoy(1, 'zavod', b.x + 10, b.z + 26, true)
    const boshla = (j, L, m) => L.forEach((t, i) => this.tug(j, t, m.x - 14 + i % 4 * 9, m.z + 32 - (i / 4 | 0) * 8))
    boshla(0, ['yuk', 'yuk', 'askar', 'askar', 'razvedka', ...YORDAM.askar], a); boshla(1, ['yuk', 'yuk', 'askar', 'askar', 'askar', 'razvedka'], { x: b.x - 8, z: b.z + 14 })
    if (BOSHLIQ) { const D = this.bD = BOSHLIQ[daraja], u = this.bosh = this.tug(1, 'boshliq', BOSHLIQ.x, BOSHLIQ.z); u.hp = u.max = D.hp; u.hol = 'uyqu'; u.ht = 0; u.bosqich = 0; u.nT = 3; u.sT = 3; u.h = u.th = Math.PI }
    this.panja(); this.korish()
  }
  xabar(t, o) { this.voqea.push({ t, ...o }) }
  // ---------------- binolar
  katlar(tur, x, z) { const B = BINO[tur], i0 = Math.round((x - X0) / KAT - B.en / 2), j0 = Math.round((z - Z0) / KAT - B.boy / 2), L = []; for (let i = 0; i < B.en; i++) for (let j = 0; j < B.boy; j++) L.push((j0 + j) * NX + i0 + i); return { L, x: X0 + (i0 + B.en / 2) * KAT, z: Z0 + (j0 + B.boy / 2) * KAT, i0, j0 } }
  // baza maydonida, boshqa binodan bir katak ochiq qoladigan joy; j0 - kim qurmoqda
  joymi(j, tur, x, z) {
    const { L, i0, j0 } = this.katlar(tur, x, z), B = BINO[tur]; if (!this.B.some(b => b.jamoa === j && hyp(b.x - x, b.z - z) < 75)) return false
    for (const k of L) if (!(k >= 0 && k < N) || TUR[k] !== 4 || HIMOYA[k]) return false
    for (let i = -1; i <= B.en; i++) for (let q = -1; q <= B.boy; q++) { const k = (j0 + q) * NX + i0 + i; if (this.band[k] || this.qayta?.kat.includes(k)) return false }
    for (const u of this.Q) if (u.jamoa !== j && L.includes(kat(u.x, u.z))) return false; return true }
  bormi(j, tur) { return this.B.some(b => b.jamoa === j && b.tur === tur && b.bitdi) }
  qur(j, tur, x, z) { const J = this.jam[j], B = BINO[tur]; if (tur === 'shtab' || J.pul < B.narx || yetmaydi(this, j, B) || !this.joymi(j, tur, x, z)) return null; J.pul -= B.narx; return this.qoy(j, tur, x, z) }
  qoy(j, tur, x, z, tayyor) {
    const B = BINO[tur], k = this.katlar(tur, x, z), b = { id: this.id++, bino: true, tur, jamoa: j, x: k.x, z: k.z, hp: tayyor ? B.hp : B.hp * .15, max: B.hp, kat: k.L, r: Math.min(B.en, B.boy) * KAT / 2, rx: B.en * KAT / 2, rz: B.boy * KAT / 2, bitdi: !!tayyor, foiz: tayyor ? 1 : 0, otT: 0, h: 0, th: 0 }
    this.B.push(b); for (const q of k.L) { this.band[q] = 1; YUR[0][q] = YUR[1][q] = 0 } tozalaKesh(); for (const u of this.Q) if (k.L.includes(kat(u.x, u.z))) { const m = markaz(eng(YUR[QOSHIN[u.tur].yer], u.x, u.z)); u.x = m[0]; u.z = m[1] }
    if (!tayyor) this.xabar('qurilish', { b }); this.elektr(); return b }
  elektr() { for (const J of this.jam) { J.bor = J.kerak = 0; for (const b of this.B) if (b.jamoa === J.j && b.bitdi) { const e = BINO[b.tur].elektr; e > 0 ? J.bor += e : J.kerak -= e } const k = J.kerak > J.bor ? .4 : 1; if (k < J.kuch) this.xabar('elektr', { j: J.j }); J.kuch = k } }
  // ---------------- ishlab chiqarish: pul buyurtma paytida olinadi, bekor qilinsa qaytadi
  buyurt(j, tur) { const Q = QOSHIN[tur], J = this.jam[j], L = J.navbat[Q.joy]; if (yetmaydi(this, j, Q) || J.pul < Q.narx || L.length >= 8) return false; J.pul -= Q.narx; L.push({ tur, t: 0 }); return true }
  bekor(j, tur) { const J = this.jam[j], L = J.navbat[QOSHIN[tur].joy]; for (let i = L.length - 1; i >= 0; i--) if (L[i].tur === tur) { J.pul += QOSHIN[tur].narx; L.splice(i, 1); return true } return false }
  tug(j, tur, x, z) { const S = QOSHIN[tur], m = markaz(eng(YUR[S.yer], x, z)); const u = { id: this.id++, tur, jamoa: j, x: m[0], z: m[1], h: j ? 0 : Math.PI, th: j ? 0 : Math.PI, hp: S.hp, max: S.hp, r: S.r, v: 0, ord: { t: 'qoriq', x: m[0], z: m[1], r: 34 }, nish: null, otT: Math.random(), qT: Math.random() * .3, yuk: 0, tiq: 0, yp: null, zarT: -99 }; if (tur === 'yuk') u.ord = { t: 'tashi' }; this.Q.push(u); return u }
  // ---------------- buyruqlar. L - qo'shin ro'yxati
  yubor(L, x, z, tur = 'yur') { // yur: to'g'ri borish, hujum: yo'lda duch kelgan dushman bilan urishib borish
    L = L.filter(u => !u.bino && u.hp > 0); if (!L.length) return; const y = L.some(u => !QOSHIN[u.tur].yer) ? 0 : 1, S = safla(y, x, z, L.length, L.length > 1 ? 8 : 1)
    const A = [...L].sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)); const jangovar = A.filter(qurolli); A.forEach((u, i) => { if (u.tur === 'tamirchi' && jangovar.length) { u.ord = { t: 'kuzat', n: jangovar[0] }; u.yp = null; return } /* ta'mirchi to'da oldiga chiqib ketmaydi */ u.ord = { t: tur, x: S[i][0], z: S[i][1], mx: S[0][0], mz: S[0][1] }; u.nish = null; u.tiq = 0; u.yp = null; u.qT = 0 }) }
  tuzat(L, n) { for (const u of L) if (u.tur === 'tamirchi' && u !== n) { u.ord = { t: 'tuzat', n }; u.yp = null } }
  nishonga(L, n) { const Q = L.filter(qurolli); for (const u of L) if (u.tur === 'tamirchi' && Q.length) { u.ord = { t: 'kuzat', n: Q[0] }; u.yp = null } else if (qurolli(u)) { u.ord = { t: 'nishon', n }; u.nish = n; u.yp = null; u.qT = 0 } }
  qoriqla(L, n) { for (const u of L) { if (u.bino) continue; if (u.tur === 'yuk') { u.ord = { t: 'tashi' }; continue } u.ord = n && n !== u ? { t: 'kuzat', n } : { t: 'qoriq', x: u.x, z: u.z, r: 75 }; u.yp = null } }
  toxta(L) { for (const u of L) if (!u.bino) { u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 0 }; u.nish = null; u.yp = null } }
  tashi(L, o) { for (const u of L) if (u.tur === 'yuk') { u.ord = { t: 'tashi', o }; u.yp = null } }
  // ---------------- ko'rish: 8 m li tuman katagi
  korish() { const K = this.kor; K.fill(0); const doira = (x, z, r) => { const a = (x - X0) / FK, b = (z - Z0) / FK, q = r / FK; for (let j = Math.max(0, Math.floor(b - q)); j <= Math.min(FZ - 1, b + q); j++) for (let i = Math.max(0, Math.floor(a - q)); i <= Math.min(FX - 1, a + q); i++) if ((i + .5 - a) ** 2 + (j + .5 - b) ** 2 < q * q) { K[j * FX + i] = 1; this.ochil[j * FX + i] = 1 } }
    for (const u of this.Q) if (!u.jamoa) doira(u.x, u.z, QOSHIN[u.tur].koz); for (const b of this.B) if (!b.jamoa) doira(b.x, b.z, BINO[b.tur].koz); for (const n of this.nuqta) if (n.ega === 0) doira(n.x, n.z, n.koz || 45) }
  korinadi(o) { return o.jamoa === 0 || o === this.bosh && o.hol !== 'uyqu' || !!this.kor[fk(o.x, o.z)] || !!o.bino && o.kat.some(k => this.kor[fk(...markaz(k))]) }
  // ---------------- bitta qadam (dt soniyada)
  yur(dt) {
    if (this.tugadi) return; this.vaqt += dt; this.panja(); for (const J of this.jam) if (J.j) J.pul += this.daraja.tomchi * dt
    for (const o of this.ombor) o.bor = Math.min(OMBORSIG, o.bor + 3 * dt)
    for (const b of this.B) { const J = this.jam[b.jamoa], S = BINO[b.tur]; if (!b.bitdi) { b.foiz += dt / S.vaqt * J.kuch; b.hp = Math.min(b.max, b.hp + S.hp * .85 * dt / S.vaqt * J.kuch); if (b.foiz >= 1) { b.foiz = 1; b.bitdi = true; this.elektr(); this.xabar('bitdi', { b }) } } else if (S.qurol) this.binoOt(b, S.qurol, b.tur === 'minora' ? dt * J.kuch : dt) }
    for (const J of this.jam) for (const joy in J.navbat) { const L = J.navbat[joy], U = this.B.filter(b => b.jamoa === J.j && b.tur === joy && b.bitdi); if (!L.length || !U.length) continue; const q = L[0]; q.t += dt * J.kuch * (1 + (U.length - 1) * .6) / QOSHIN[q.tur].vaqt; if (q.t >= 1) { L.shift(); const b = U[J.ch = ((J.ch || 0) + 1) % U.length], u = this.tug(J.j, q.tur, b.x + (Math.random() - .5) * 8, b.z + b.rz + 5); if (q.tur !== 'yuk' && !J.j) { const y = J.yig || { x: b.x, z: b.z + b.rz + 13 }; this.yubor([u], y.x + (Math.random() - .5) * 12, y.z + (Math.random() - .5) * 8) } this.xabar('tayyor', { u }) } }
    if (KARVON) this.karvonYur(dt)
    this.nuqtalar(dt); for (const u of this.Q) this.birlik(u, dt); this.itar(dt); this.uchir(dt); if (this.nurlar.length) this.nurYur(dt)
    if (this.B.some(b => b.hp <= 0) || this.Q.some(u => u.hp <= 0)) this.tozala()
    if (this.qayta && !this.tugadi) this.tikla(dt)
    if ((this.tK -= dt) <= 0) { this.tK = .25; this.korish() }
  }
  // ---------------- qayta turish: shtab qulagach, qo'shin xarobani qaytarib olsa, qo'rg'on tiklanadi
  jangchi() { return this.Q.filter(u => !u.jamoa && qurolli(u) && u.hp > 0) }
  // qo'shin qolmasa ham, askar yoki tank yasay oladigan bino va puli bo'lsa, umid bor
  umid() { const J = this.jam[0]; return this.jangchi().length > 0 || this.B.some(b => !b.jamoa && J.navbat[b.tur] && (J.navbat[b.tur].some(qurolli) || J.pul >= (b.tur === 'zavod' ? 250 : 150))) }
  qulash(b) { const D = this.Q.filter(u => u.jamoa && qurolli(u)); let m = -1, x = b.x, z = b.z // shahar ko'ngillilari dushmandan eng uzoq ko'chadan keladi: ikki guruh har doim, yana bittadan har egallangan joydan
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, [p, q] = markaz(eng(YUR[1], b.x + Math.cos(a) * 115, b.z + Math.sin(a) * 115)), d = Math.min(200, ...D.map(u => hyp(u.x - p, u.z - q))); if (hyp(p - b.x, q - b.z) > 60 && d > m) { m = d; x = p; z = q } }
    const L = [this.tug(0, 'askar', x - 3, z), this.tug(0, 'askar', x + 3, z)]
    for (const n of this.nuqta) if (n.ega === 0) L.push(this.tug(0, 'askar', n.x, n.z)); this.turgan = true
    this.qayta = { x: b.x, z: b.z, kat: b.kat, t: QAYTA.muddat, foiz: 0, bor: 0, xavf: 0 }; for (const u of this.jangchi()) u.hp = Math.min(u.max, u.hp + u.max * QAYTA.davo); this.xabar('quladi', { x: b.x, z: b.z, yordam: L.length }) }
  tikla(dt) { const q = this.qayta, yaqin = (u, r) => hyp(u.x - q.x, u.z - q.z) < r; q.t -= dt; q.bor = this.jangchi().filter(u => yaqin(u, QAYTA.r)).length; q.xavf = this.Q.filter(u => u.jamoa && qurolli(u) && yaqin(u, QAYTA.r + 8)).length
    if (q.bor >= QAYTA.kerak && !q.xavf) q.foiz += dt / QAYTA.ushla; else q.foiz = Math.max(0, q.foiz - dt / QAYTA.ushla / 2)
    if (q.foiz >= 1) { this.qayta = null; this.tiklandi = true; const b = this.qoy(0, 'shtab', q.x, q.z, true); b.hp = b.max * QAYTA.hp; this.xabar('turdi', { b }) } else if (q.t <= 0 || !this.umid()) { this.tugadi = 'maglub'; this.xabar('tugadi', { r: 'maglub' }) } }
  nuqtalar(dt) { for (const n of this.nuqta) { const S = [0, 0]; for (const u of this.Q) if (qurolli(u) && hyp(u.x - n.x, u.z - n.z) < n.r) S[u.jamoa]++
      const k = S[0] && !S[1] ? 0 : S[1] && !S[0] ? 1 : -1; if (k >= 0 && n.ega !== k) { if (n.kim !== k) { n.foiz -= dt / 4; if (n.foiz <= 0) { n.foiz = 0; n.kim = k } } else if ((n.foiz += dt / 8) >= 1) { const e = n.ega; n.foiz = 1; n.ega = k; n.t = 0; this.xabar('egalladi', { n, j: k, eski: e }) } } else if (k < 0 && !S[0] && !S[1] || k === n.ega && k >= 0) { if (n.ega < 0) n.foiz = Math.max(0, n.foiz - dt / 12); else { n.kim = n.ega; n.foiz = Math.min(1, n.foiz + dt / 8) } }
      // darvozabonlar: darvozani ushlab turgan tomonga vaqti-vaqti bilan bir guruh askar
      if (n.foyda === 'askar' && n.ega >= 0 && (n.t = (n.t || 0) + dt) > (n.ega ? 80 : 50)) { n.t = 0; if (!n.ega || this.Q.filter(u => u.jamoa && qurolli(u)).length < this.daraja.max) { const u = this.tug(n.ega, 'askar', n.x, n.z); if (!n.ega) this.xabar('tayyor', { u }) } }
      if (n.ega >= 0) { if (n.pul) { this.jam[n.ega].pul += n.pul * dt * (n.ega ? this.daraja.kirim : 1); if (!n.ega) this.hisob.topdi += n.pul * dt } if (n.foyda === 'dam') for (const u of this.Q) if (u.jamoa === n.ega && u.hp < u.max && hyp(u.x - n.x, u.z - n.z) < 42) u.hp = Math.min(u.max, u.hp + u.max * .035 * dt) } } }
  // ---------------- karvon: unga o'q uzilmaydi. Yonida bir tomonning qo'shini 3 soniya yolg'iz tursa, o'sha tomon qo'rg'oniga buriladi, yetib borsa pul beradi
  karvonYur(dt) { const K = KARVON; let k = this.karvon; if (!k) { if ((this.karT = (this.karT ?? K.birinchi) - dt) > 0) return; const n = this.nuqta.find(q => q.id === K.dan), m = markaz(eng(YUR[0], n.x, n.z)); k = this.karvon = { id: this.id++, tur: 'karvon', hp: 1, max: 1, x: m[0], z: m[1], h: 0, v: 0, r: 3, ega: -1, kim: -1, foiz: 0, tiq: 0, yol: 0 }; this.xabar('karvon', { k }); return }
    const S = [0, 0]; if (k.yol > K.chiqish) for (const u of this.Q) if (qurolli(u) && hyp(u.x - k.x, u.z - k.z) < K.r) S[u.jamoa]++; const j = S[0] && !S[1] ? 0 : S[1] && !S[0] ? 1 : -1
    if (j >= 0 && j !== k.ega) { if (k.kim !== j) { k.kim = j; k.foiz = 0 } if ((k.foiz += dt / 3) >= 1) { const e = k.ega; k.ega = j; k.foiz = 0; k.yp = null; this.xabar('karvonOldi', { k, j, eski: e }) } } else k.foiz = Math.max(0, k.foiz - dt / 3)
    const b = k.ega < 0 ? this.nuqta.find(q => q.id === K.ga) : this.B.find(q => q.jamoa === k.ega && q.tur === 'shtab') || BAZA[k.ega], x = b.x, z = b.z + (b.bino ? b.rz + 5 : 0), D = maydon(0, x, z)[kat(k.x, k.z)]
    if (D < 3 || k.tiq > 12) { if (k.ega >= 0 && D < 12) { const p = Math.round(K.pul * (k.ega ? this.daraja.kirim * .4 : 1)); this.jam[k.ega].pul += p; if (!k.ega) this.hisob.topdi += p; this.xabar('karvonKeldi', { k, p }) } else this.xabar('karvonKetdi', { k }); k.hp = 0; this.karvon = null; this.karT = K.oraliq; return }
    this.bor(k, { yer: 0, tez: 7.5, bur: 2.4 }, x, z, dt) }
  // ---------------- bitta birlik
  panja() { const P = this.P = new Map(); for (const u of this.Q) { const k = (Math.floor(u.x / 40) + 500) * 1000 + Math.floor(u.z / 40) + 500; let L = P.get(k); if (!L) P.set(k, L = []); L.push(u) } }
  *atrof(x, z, r) { const a = Math.floor((x - r) / 40) + 500, b = Math.floor((x + r) / 40) + 500, c = Math.floor((z - r) / 40) + 500, d = Math.floor((z + r) / 40) + 500; for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const L = this.P.get(i * 1000 + j); if (L) yield* L } }
  // eng qulay nishon: o'zi yaxshi uradigani va yaqinrog'i. O'yinchi qo'shini tumandagini ko'rmaydi
  topish(u, r, S, bino = true) { let b = null, m = -1e9; for (const o of this.atrof(u.x, u.z, r)) { if (o.jamoa === u.jamoa || o.hp <= 0 || o.hol === 'uyqu') continue; const d = hyp(o.x - u.x, o.z - u.z); if (d > r + o.r || !u.jamoa && !this.korinadi(o)) continue; const v = (S.ust?.[o.tur] || 1) * 26 - d + (o.nish === u ? 8 : 0) - (o.tur === 'yuk' ? 10 : 0) - (d < (S.qurol?.min || 0) ? 60 : 0); if (v > m) { m = v; b = o } }
    if (!b && bino) for (const o of this.B) { if (o.jamoa === u.jamoa) continue; const d = masofa(u, o); if (d < r && -d > m && this.korinadi(u.jamoa ? { jamoa: 0 } : o)) { m = -d; b = o } } return b }
  birlik(u, dt) {
    if (u.tur === 'boshliq') return this.boshYur(u, dt)
    const S = QOSHIN[u.tur]; u.otT -= dt; u.qT -= dt; const o = u.ord
    if (u.tur === 'yuk') { this.yukchi(u, dt, S); return } if (S.tuzat) return this.ustachi(u, dt, S)
    if (u.nish && (u.nish.hp <= 0 || !u.jamoa && !u.nish.bino && !this.korinadi(u.nish))) { if (o.t === 'nishon') u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 40 }; u.nish = null }
    if (u.qT <= 0) { u.qT = .3 + Math.random() * .1; if (o.t !== 'nishon') { const R = o.t === 'yur' ? S.qurol.uzoq : Math.max(S.qurol.uzoq, S.koz); u.nish = this.topish(u, R, S) } }
    let bx = null, bz, tosh = false; const n = u.nish
    if (n) { const d = masofa(u, n), yaqin = d < (S.qurol.min || 0), yet = d <= S.qurol.uzoq && !yaqin && !(S.qurol.min && o.t === 'yur') && otsaBoladi(u.x, u.z, n.x, n.z); u.th = burnol(u.th, Math.atan2(u.x - n.x, u.z - n.z), dt * 5)
      if (yet) { if (o.t !== 'yur') tosh = true; if (u.otT <= 0 && Math.abs(farq(u.th - Math.atan2(u.x - n.x, u.z - n.z))) < .25) { u.otT = S.qurol.tez * (.9 + Math.random() * .2); this.ot(u, n, S.qurol) } }
      else if (yaqin && o.t !== 'yur') { const c = o.t === 'nishon' && this.chekin(u, n, S); if (c) { bx = c[0]; bz = c[1] } else tosh = true } // raketali mashina yaqin dushman ustiga yurmaydi, nishon buyurilgan bo'lsa otadigan masofaga chekinadi
      else if (o.t === 'nishon' || o.t === 'hujum') { bx = n.x; bz = n.z } else if (o.t === 'qoriq' && hyp(n.x - o.x, n.z - o.z) < o.r + S.qurol.uzoq && hyp(u.x - o.x, u.z - o.z) < o.r) { bx = n.x; bz = n.z } else if (o.t === 'kuzat' && o.n.hp > 0 && hyp(u.x - o.n.x, u.z - o.n.z) < 40) { bx = n.x; bz = n.z } }
    else u.th = burnol(u.th, u.h, dt * 3)
    if (!tosh && bx === null) {
      if (o.t === 'yur' || o.t === 'hujum') { bx = o.x; bz = o.z; const d = hyp(u.x - bx, u.z - bz); if (d < 1.6 || u.tiq > 1.4 && hyp(u.x - o.mx, u.z - o.mz) < 30 || u.tiq > 8) { u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 34 }; bx = null } }
      else if (o.t === 'qoriq') { if (o.r && hyp(u.x - o.x, u.z - o.z) > 7) { bx = o.x; bz = o.z } }
      else if (o.t === 'kuzat') { if (o.n.hp <= 0) u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 40 }; else if (hyp(u.x - o.n.x, u.z - o.n.z) > 15 + u.r) { bx = o.n.x; bz = o.n.z } } }
    if (bx === null) { this.sekin(u, dt); u.tiq = 0 } else this.bor(u, S, bx, bz, dt, o)
  }
  sekin(u, dt) { u.v = Math.max(0, u.v - dt * 40); }
  bor(u, S, x, z, dt, o) {
    const Y = YUR[S.yer], d = hyp(x - u.x, z - u.z); u.yT = (u.yT || 0) - dt
    if (!u.yp || u.yT <= 0 || hyp(u.yp[0] - u.x, u.yp[1] - u.z) < 2) { u.yT = .22 + Math.random() * .08; if (d < 60 && Y[kat(x, z)] && ochiq(Y, u.x, u.z, x, z)) u.yp = [x, z]; else { const kx = o?.mx !== undefined && x === o.x ? o.mx : x, kz = o?.mx !== undefined && x === o.x ? o.mz : z; u.yp = keyingi(maydon(S.yer, kx, kz), S.yer, u.x, u.z) } if (!u.yp) return this.sekin(u, dt) }
    const h = Math.atan2(u.x - u.yp[0], u.z - u.yp[1]), f = farq(h - u.h); u.h = burnol(u.h, h, dt * S.bur); const m = Math.abs(f) > 1.3 ? .12 : Math.abs(f) > .5 ? .5 : 1, vm = S.tez * (this.qayta && !u.jamoa ? QAYTA.tez : 1) * m * Math.min(1, .25 + d / 8)
    u.v += clamp(vm - u.v, -S.tez * 3 * dt, S.tez * 1.6 * dt); const a = u.x, b = u.z; surish(u, Y, -Math.sin(u.h) * u.v * dt, -Math.cos(u.h) * u.v * dt); u.yol = (u.yol || 0) + hyp(u.x - a, u.z - b)
    if (hyp(u.x - a, u.z - b) < u.v * dt * .35 || u.v < S.tez * .1) u.tiq += dt; else u.tiq = Math.max(0, u.tiq - dt * 2); if (u.tiq > 1 && Y[kat(u.yp[0], u.yp[1])]) { const q = Math.random() * TAU; surish(u, Y, Math.cos(q) * dt * 6, Math.sin(q) * dt * 6) } }
  // ta'mirchi: yonidagi shikastlangan texnika va binoni tuzatadi, bo'sh tursa o'zi boradi
  ustachi(u, dt, S) {
    const W = S.tuzat, kerak = n => n.hp > 0 && n.hp < n.max && n !== u && (n.bino ? n.bitdi : n.tur !== 'askar'); let o = u.ord; u.nish = null
    if (o.t === 'tuzat' && !kerak(o.n)) o = u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 45 }
    if (o.t === 'nishon') o = u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 45 }
    if (u.qT <= 0) { u.qT = .4; let m = 1e9; u.tz = null; if (o.t === 'tuzat') u.tz = o.n; else for (const L of [this.Q, this.B]) for (const n of L) { if (n.jamoa !== u.jamoa || !kerak(n)) continue; const d = masofa(u, n) + (n.bino ? 6 : 0); if (d < Math.max(W.uzoq + 6, o.t === 'qoriq' && o.r ? o.r + 15 : 0) && d < m) { m = d; u.tz = n } } }
    const n = u.tz && kerak(u.tz) ? u.tz : null, d = n ? masofa(u, n) : 1e9; u.ish = d < W.uzoq; if (u.ish) n.hp = Math.min(n.max, n.hp + (n.bino ? W.bino : W.mashina) * dt); u.th = burnol(u.th, n ? Math.atan2(u.x - n.x, u.z - n.z) : u.h, dt * 4)
    let x = null, z; if (o.t === 'yur' || o.t === 'hujum') { const d = hyp(u.x - o.x, u.z - o.z); if (d < 9) o.y = (o.y || 0) + dt /* manzilni boshqa mashina egallagan bo'lsa, itarishib turmaydi */; if (d < 1.6 || u.tiq > 1.4 || o.y > 3) u.ord = { t: 'qoriq', x: u.x, z: u.z, r: 45 }; else { x = o.x; z = o.z } }
    else if (o.t === 'kuzat') { if (o.n.hp <= 0) { const q = this.Q.filter(w => w.jamoa === u.jamoa && qurolli(w) && w.hp > 0 && hyp(w.x - u.x, w.z - u.z) < 90)[0]; u.ord = q ? { t: 'kuzat', n: q } : { t: 'qoriq', x: u.x, z: u.z, r: 45 } } else if (n && d > 8 && d < 30) { x = n.x; z = n.z } else if (hyp(u.x - o.n.x, u.z - o.n.z) > 14 + u.r) { x = o.n.x; z = o.n.z } }
    else if (n && (o.t === 'tuzat' || o.r && hyp(n.x - o.x, n.z - o.z) < o.r + 20)) { if (d > 8) { x = n.x; z = n.z + (n.bino ? n.rz + 3 : 0) } } else if (o.t === 'qoriq' && o.r && hyp(u.x - o.x, u.z - o.z) > 7) { x = o.x; z = o.z }
    if (x === null) { this.sekin(u, dt); u.tiq = 0 } else this.bor(u, S, x, z, dt, u.ord) }
  yukchi(u, dt, S) {
    const o = u.ord; if (o.t !== 'tashi') { if (o.t === 'yur' || o.t === 'hujum') { if (hyp(u.x - o.x, u.z - o.z) < 2.5 || u.tiq > 1.5) { u.ord = { t: 'kut', s: 12 } } else return this.bor(u, S, o.x, o.z, dt, o) } if (o.t === 'kut' && (o.s -= dt) < 0) u.ord = { t: 'tashi' }; if (o.t === 'qoriq' || o.t === 'nishon') u.ord = { t: 'kut', s: 1e9 }; return this.sekin(u, dt) }
    if (u.yuk > 0 && !o.yukla) { const O = this.B.filter(b => b.jamoa === u.jamoa && b.bitdi && b.tur === 'ombor'), b = [...O, ...this.B.filter(b => b.jamoa === u.jamoa && b.tur === 'shtab')].sort((p, q) => masofa(u, p) - masofa(u, q))[0]; if (!b) return this.sekin(u, dt); if (masofa(u, b) < 6.5) { this.sekin(u, dt); if ((u.kt = (u.kt || 0) + dt) > 1.6) { u.kt = 0; const p = Math.round(u.yuk * (1 + OMBORQOSH * Math.min(2, O.length)) * (u.jamoa ? this.daraja.kirim : 1)); this.jam[u.jamoa].pul += p; u.yuk = 0; if (!u.jamoa) this.hisob.topdi += p; this.xabar('pul', { u, p }) } } else this.bor(u, S, b.x, b.z + b.rz + 3, dt); return }
    if (o.o === undefined || o.o === null) { let m = 1e9; const h = this.B.find(b => b.jamoa === u.jamoa && b.tur === 'shtab') || u; for (const q of this.ombor) { const n = this.Q.filter(w => w !== u && w.tur === 'yuk' && w.jamoa === u.jamoa && w.ord.o === q.id).length, d = maydon(0, q.kx, q.kz)[eng(YUR[0], h.x, h.z)] + n * 22 + (q.bor < YUKPUL * 2 ? 200 : 0); if (d < m) { m = d; o.o = q.id } } }
    const q = this.ombor[o.o]; if (hyp(u.x - q.kx, u.z - q.kz) < 7) { this.sekin(u, dt); if (q.bor >= 5) { o.yukla = 1; const p = Math.min(40 * dt, q.bor); u.yuk += p; q.bor -= p; if (u.yuk >= YUKPUL) { u.yuk = YUKPUL; o.yukla = 0; o.o = o.qat ? o.o : null } } } else { o.yukla = 0; this.bor(u, S, q.kx, q.kz, dt) } }
  // yonma-yon turganlar bir-birini itaradi
  itar(dt) { for (const u of this.Q) for (const w of this.atrof(u.x, u.z, 8)) { if (w.id <= u.id) continue; const dx = w.x - u.x, dz = w.z - u.z, d = hyp(dx, dz) || .01, r = u.r + w.r; if (d >= r) continue; const k = (r - d) * Math.min(1, dt * 7), hu = u.v > 1, hw = w.v > 1, a = u === this.bosh ? 0 : w === this.bosh ? 1 : hu === hw ? .5 : hu ? .25 : .75, nx = dx / d || .1, nz = dz / d; surish(u, YUR[QOSHIN[u.tur].yer], -nx * k * a, -nz * k * a); surish(w, YUR[QOSHIN[w.tur].yer], nx * k * (1 - a), nz * k * (1 - a)) } }
  // ---------------- otishma
  binoOt(b, W, dt) { b.otT -= dt; if (b.otT > 0) return; const n = this.topish(b, W.uzoq + b.r, {}, false); if (!n || !otsaBoladi(b.x, b.z, n.x, n.z)) { b.otT = .4; return } b.th = Math.atan2(b.x - n.x, b.z - n.z); b.otT = W.tez; this.ot(b, n, W) }
  ot(u, n, W) { if (W.dona) return this.yaylim(u, n, W); const d = hyp(u.x - n.x, u.z - n.z), tez = { oq: 260, raketa: 62, snaryad: 130 }[W.xil]; this.oqlar.push({ id: this.id++, xil: W.xil, x0: u.x, z0: u.z, y0: OGIZ[u.tur], n, x1: n.x, z1: n.z, t: 0, T: Math.max(.04, d / tez), d, kim: u, zarar: W.zarar }); this.xabar('otdi', { u, n, xil: W.xil }) }
  // raketali mashina: ketma-ket uchadigan, nishon atrofiga tarqaladigan raketalar. Qochgan nishonni quvmaydi, obida ustiga tushmaydi
  yaylim(u, n, W) { for (let i = 0; i < W.dona; i++) { let x = n.x + (Math.random() - .5) * 9, z = n.z + (Math.random() - .5) * 9; if (HIMOYA[kat(x, z)] || !otsaBoladi(u.x, u.z, x, z)) { x = n.x; z = n.z } const d = hyp(u.x - x, u.z - z), T = d / 58; this.oqlar.push({ id: this.id++, xil: W.xil, x0: u.x, z0: u.z, y0: OGIZ[u.tur], n, x1: x, z1: z, t: -i * .16 / T, T, d, kim: u, zarar: W.zarar, yoy: W.yoy }) } this.xabar('otdi', { u, n, xil: W.xil }) }
  // nishondan otsa bo'ladigan masofadagi eng yaqin bo'sh joy
  chekin(u, n, S) { if (u.chek?.n === n && u.chek.t > this.vaqt) return u.chek.p; let m = 1e9, p = null; const R = S.qurol.min + (n.bino ? Math.hypot(n.rx, n.rz) : n.r) + 14; for (let i = 0; i < 24; i++) { const x = n.x + Math.cos(i / 24 * TAU) * R, z = n.z + Math.sin(i / 24 * TAU) * R, d = hyp(x - u.x, z - u.z); if (d < m && YUR[S.yer][kat(x, z)] && otsaBoladi(x, z, n.x, n.z)) { m = d; p = [x, z] } } u.chek = { n, p, t: this.vaqt + 3 }; return p }
  portla(q) { const U = QOSHIN[q.kim.tur].ust; for (const L of [this.Q, this.B]) for (const o of L) if (o.jamoa !== q.kim.jamoa && o.hp > 0 && masofa({ x: q.x1, z: q.z1 }, o) < q.yoy + (o.bino ? 0 : o.r * .5)) this.zarar(o, q.zarar * ((o.bino ? U.bino : U[o.tur]) ?? 1), q.kim); this.xabar('tegdi', { x: q.x1, z: q.z1, xil: q.xil, n: q.n, kuch: .95 }) }
  uchir(dt) { for (const q of this.oqlar) { q.t += dt / q.T; if (q.yoy) { if (q.t >= 1) { q.tamom = 1; this.portla(q) } continue } if (q.n.hp > 0 && !q.xato) { if (otsaBoladi(q.x0, q.z0, q.n.x, q.n.z)) { q.x1 = q.n.x; q.z1 = q.n.z } else q.xato = 1 } /* nishon obida orqasiga o'tsa, o'q uni quvmaydi */ if (q.t >= 1) { q.tamom = 1; if (q.n.hp > 0 && !q.xato) this.zarar(q.n, q.zarar * (q.kim.bino ? 1 : (QOSHIN[q.kim.tur].ust[q.n.bino ? 'bino' : q.n.tur] ?? 1)), q.kim); this.xabar('tegdi', { x: q.x1, z: q.z1, xil: q.xil, n: q.n }) } } this.oqlar = this.oqlar.filter(q => !q.tamom) }
  // qalqonni ushlab turgan darvozalar soni
  qalqon() { return QALQON ? this.nuqta.filter(q => q.darvoza && q.ega === 1).length : 0 }
  // ---------------- ulkan boshliq: uxlaydi, uyg'onadi, ko'cha bo'ylab o'yinchi bazasiga yuradi. Ko'z nuri va tepishini oldindan yerda ko'rsatadi, qochishga vaqt bor. Chidami 2/3 va 1/3 ga tushganda tiz cho'kadi: zarba ikki baravar
  boshYur(u, dt) {
    const D = this.bD, S = QOSHIN.boshliq; u.otT -= dt; u.qT -= dt; u.nT -= dt; u.sT -= dt; u.ht -= dt; u.band = Math.max(0, (u.band || 0) - dt)
    if (u.hol === 'uyqu') { if (this.vaqt > D.uygon || u.turt) { u.hol = 'turish'; u.ht = 4; this.xabar('boshUygondi', { u }) } return }
    if (u.hol !== 'yur') { this.sekin(u, dt); if (u.ht <= 0) { u.hol = 'yur'; u.nT = Math.max(u.nT, 2.5) } return }
    if (u.nish && u.nish.hp <= 0) u.nish = null; if (u.qT <= 0) { u.qT = .4; u.nish = this.topish(u, 58, {}) } const n = u.nish, d = n ? masofa(u, n) : 1e9
    if (n) u.th = burnol(u.th, Math.atan2(u.x - n.x, u.z - n.z), dt * 1.6); else u.th = burnol(u.th, u.h, dt * 1.6)
    if (n && u.otT <= 0 && d < 50 && otsaBoladi(u.x, u.z, n.x, n.z)) { u.otT = .4; this.ot(u, n, { zarar: 15 * D.kuch, xil: 'oq' }) }
    if (u.sT <= 0 && u.band <= 0 && this.Q.filter(w => !w.jamoa && hyp(w.x - u.x, w.z - u.z) < 17).length > 1) { u.sT = 9; u.band = 1.9; this.nurlar.push({ id: this.id++, doira: 1, x: u.x, z: u.z, r: 18, t: -1.5, ogoh: 1.5, T: .1 }); this.xabar('boshTepadi', { u }) }
    else if (n && u.nT <= 0 && u.band <= 0) { const q = this.nurJoy(u, n); if (q) { u.nT = D.nur; u.band = D.ogoh + 1.3; this.nurlar.push({ id: this.id++, ...q, t: -D.ogoh, ogoh: D.ogoh, T: 1.2, tegdi: new Set() }); this.xabar('boshNur', { u, q }) } else u.nT = 1 }
    if (u.band > 0) return this.sekin(u, dt)
    const w = n?.bino && d < 32 ? null : this.B.filter(b => !b.jamoa).sort((a, b) => masofa(u, a) - masofa(u, b))[0] || BAZA[0]; if (!w || hyp(w.x - u.x, w.z - u.z) < 26) return this.sekin(u, dt); this.bor(u, S, w.x, w.z + (w.rz ? w.rz + 6 : 0), dt) }
  // nur chizig'i nishon ustidan ko'ndalang o'tadi; obida tomonga cho'zilmaydi
  nurJoy(u, n) { const a = Math.atan2(n.z - u.z, n.x - u.x) + Math.PI / 2 + (Math.random() - .5) * 1.2, C = Math.cos(a), S = Math.sin(a), uch = s => { let r = 0; for (; r < 21; r += 1.5) { const x = n.x + C * (r + 3) * s, z = n.z + S * (r + 3) * s, k = kat(x, z); if (k < 0 || HIMOYA[k] || !otsaBoladi(u.x, u.z, x, z)) break } return r }, p = uch(-1), q = uch(1); return p + q < 12 ? null : { x0: n.x - C * p, z0: n.z - S * p, x1: n.x + C * q, z1: n.z + S * q } }
  nurYur(dt) { const K = this.bD.kuch, ur = (n, z) => this.zarar(n, z * K, this.bosh); for (const q of this.nurlar) { const o = q.t; q.t += dt; if (q.t < 0) continue
      if (q.doira) { if (o < 0) { this.xabar('boshTepdi', { q }); for (const L of [this.Q, this.B]) for (const n of L) if (!n.jamoa && masofa(q, n) < q.r) ur(n, 75) } }
      else { if (o < 0) this.xabar('boshNurOtdi', { q }); const f = Math.min(1, q.t / q.T), x = q.x0 + (q.x1 - q.x0) * f, z = q.z0 + (q.z1 - q.z0) * f; for (const L of [this.Q, this.B]) for (const n of L) if (!n.jamoa && !q.tegdi.has(n) && masofa({ x, z }, n) < 5 + (n.bino ? 0 : n.r * .6)) { q.tegdi.add(n); ur(n, n.bino ? 190 : 140) } } } this.nurlar = this.nurlar.filter(q => q.t < q.T) }
  boshZarar(n, z) { if (n.hol === 'uyqu') { n.turt = 1; return 0 } if (n.hol === 'turish') return 0; if (n.hol === 'tiz') return z * 2; const c = [.66, .33][n.bosqich]; if (c && n.hp - z <= n.max * c) { n.bosqich++; n.hol = 'tiz'; n.ht = 14; n.nish = null; n.band = 0; this.nurlar = this.nurlar.filter(q => q.t >= 0); for (const [i, t] of ['askar', 'razvedka', 'askar'].entries()) { const w = this.tug(1, t, n.x + (i - 1) * 9, n.z - 14); w.ord = { t: 'qoriq', x: w.x, z: w.z, r: 60 } } this.xabar('boshTiz', { u: n }); return Math.max(0, n.hp - n.max * c) } return z }
  zarar(n, z, kim) { if (n === this.bosh && !(z = this.boshZarar(n, z))) return; if (QALQON && n.jamoa && n.tur === 'shtab') { const q = this.qalqon(); if (q) { z *= QALQON[q]; if (this.vaqt - (this.qalT ?? -99) > 1) { this.qalT = this.vaqt; this.xabar('qalqon', { n, q }) } } } n.hp -= z; const oldin = n.zarT ?? -99; n.zarT = this.vaqt; if (this.vaqt - oldin > 8) this.xabar('hujumda', { n }); if (!n.bino && kim && !kim.bino && kim.hp > 0 && qurolli(n) && n.ord.t === 'qoriq' && n.ord.r && !n.nish && hyp(n.x - kim.x, n.z - kim.z) < 90) { n.nish = kim; n.qT = 1.2; if (n.ord.r < 50) n.ord.r = 50 } }
  tozala() { const oldin = this.tugadi; if (this.bosh?.hp <= 0 && !this.tugadi) { this.tugadi = 'galaba'; this.nurlar = []; this.xabar('boshYiqildi', { u: this.bosh }); this.xabar('tugadi', { r: 'galaba' }) }
    for (const u of this.Q) if (u.hp <= 0) { this.xabar('yiqildi', { n: u }); u.jamoa ? this.hisob.yengdi++ : this.hisob.yoqotdi++ } this.Q = this.Q.filter(u => u.hp > 0)
    const O = this.B.filter(b => b.hp <= 0); if (!O.length) return; this.B = this.B.filter(b => b.hp > 0); for (const b of O) { this.xabar('yiqildi', { n: b }); for (const k of b.kat) { this.band[k] = 0; YUR[0][k] = Jang.asl[0][k]; YUR[1][k] = Jang.asl[1][k] } if (b.tur === 'shtab') { if (b.jamoa) { if (!BOSHLIQ) this.tugadi = 'galaba' } else if (this.turgan) this.tugadi ||= 'maglub'; else this.qulagan = b } } tozalaKesh(); this.elektr(); if (this.qulagan) { const b = this.qulagan; this.qulagan = null; if (!this.tugadi) this.qulash(b) } if (this.tugadi && !oldin && !(this.bosh?.hp <= 0)) this.xabar('tugadi', { r: this.tugadi })
    for (const J of this.jam) for (const joy in J.navbat) if (J.navbat[joy].length && !this.B.some(b => b.jamoa === J.j && b.tur === joy)) { for (const q of J.navbat[joy]) J.pul += QOSHIN[q.tur].narx; J.navbat[joy] = [] } }
}
const OGIZ = { boshliq: 17, shtab: 11, minora: 9.6, askar: 3.4, razvedka: 3.6, tank: 3.4, raketali: 4.6 } // o'q chiqadigan balandlik
const fk = (x, z) => clamp(Math.floor((z - Z0) / FK), 0, FZ - 1) * FX + clamp(Math.floor((x - X0) / FK), 0, FX - 1)
const burnol = (a, b, s) => { const f = farq(b - a); return a + clamp(f, -s, s) }
// binogacha masofa devoridan hisoblanadi
export const masofa = (u, n) => n.bino ? hyp(Math.max(0, Math.abs(u.x - n.x) - n.rx), Math.max(0, Math.abs(u.z - n.z) - n.rz)) : hyp(u.x - n.x, u.z - n.z)
function surish(u, Y, dx, dz) { const x = clamp(u.x + dx, X0 + 2, X1 - 2), z = clamp(u.z + dz, Z0 + 2, Z1 - 2), bu = Y[kat(u.x, u.z)]; if (Y[kat(x, z)]) { u.x = x; u.z = z } else if (Y[kat(x, u.z)]) u.x = x; else if (Y[kat(u.x, z)]) u.z = z; else if (!bu) { const m = markaz(eng(Y, u.x, u.z)); u.x += (m[0] - u.x) * .2; u.z += (m[1] - u.z) * .2 } }
