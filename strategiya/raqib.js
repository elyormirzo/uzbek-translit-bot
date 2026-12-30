// Raqib: "Temir to'da" robotlarini boshqaradigan kompyuter. O'yinchi bilan bir xil qoidada o'ynaydi (qurish, buyurtma, buyruq), farqi faqat darajada
import { QOSHIN, BINO, qurolli } from './jang.js'
import { BAZA, YORDAM } from './dunyo.js'
const hyp = Math.hypot, JOYLAR = [[-34, -14], [36, 6], [-26, 14], [10, 26], [36, -26], [-14, -40], [16, -42], [-40, 34], [38, 34]]
export class Raqib {
  constructor(S, j = 1) { this.S = S; this.j = j; this.t = 0; this.hujum = S.daraja.birinchi + YORDAM.kech; this.guruh = S.daraja.guruh; this.tolqin = new Set() }
  yur(dt) { if ((this.t -= dt) > 0) return; this.t = 1; const S = this.S, j = this.j, J = S.jam[j], D = S.daraja, men = S.Q.filter(u => u.jamoa === j), jang = men.filter(qurolli), shtab = S.B.find(b => b.jamoa === j && b.tur === 'shtab'); if (!shtab) return
    if (S.qayta && !this.chekindi) this.chekin()
    // 1. binolar: yo'qotilgani qayta quriladi, elektr yetmasa stansiya
    const bor = t => S.B.filter(b => b.jamoa === j && b.tur === t).length, qur = t => { if (J.pul < BINO[t].narx) return true; for (const [a, b] of JOYLAR) if (S.qur(j, t, BAZA[1].x + a, BAZA[1].z + b)) return true; return false }
    let tejash = false; if (!bor('elektr') || J.kerak > J.bor) tejash = qur('elektr'); else if (!bor('zavod')) tejash = qur('zavod'); else if (!bor('kazarma')) tejash = qur('kazarma'); else if (S.vaqt > D.ogirV * .6 + 60 && bor('minora') < D.minora && J.pul > BINO.minora.narx + 150) qur('minora'); else if (S.vaqt > D.ogirV && D.ogir && !bor('ombor') && J.pul > BINO.ombor.narx + 150) qur('ombor')
    // 2. qo'shin: o'yinchida nima ko'p bo'lsa, shunga qarshisi
    const soni = t => men.filter(u => u.tur === t).length + J.navbat.zavod.filter(q => q.tur === t).length, yuk = men.filter(u => u.tur === 'yuk').length + J.navbat.zavod.filter(q => q.tur === 'yuk').length, navbat = J.navbat.kazarma.length + J.navbat.zavod.length
    if (!tejash) { if (yuk < 2 || yuk < 3 && S.vaqt > 120) S.buyurt(j, 'yuk'); else if (S.vaqt > 240 && D.ogir > 1 && !soni('tamirchi') && S.buyurt(j, 'tamirchi')) { } else if (jang.length + navbat < D.max && soni('raketali') < D.ogir && Math.random() < .2 && S.buyurt(j, 'raketali')) { } else if (jang.length + navbat < D.max && navbat < 3) { const s = { askar: 1, razvedka: 1, tank: 1 }; if (D.guruh > 4) for (const u of S.Q) if (!u.jamoa) { if (u.tur === 'raketali') s.askar++; else if (s[u.tur]) s[u.tur]++ } const v = { askar: s.tank * 1.1, razvedka: s.askar * .9, tank: s.razvedka + 1 }; let q = Math.random() * (v.askar + v.razvedka + v.tank), t = 'tank'; for (const k in v) if ((q -= v[k]) < 0) { t = k; break } if (!S.buyurt(j, t) && J.pul >= QOSHIN.askar.narx && t !== 'tank') S.buyurt(j, 'askar') } }
    // 3. mudofaa: bazasi yoki yuk mashinasi hujumda bo'lsa, uydagilar yordamga boradi
    for (const u of this.tolqin) if (u.hp <= 0) this.tolqin.delete(u); const uy = jang.filter(u => !this.tolqin.has(u)), xavf = S.B.find(b => b.jamoa === j && S.vaqt - (b.zarT ?? -99) < 4) || men.find(u => u.tur === 'yuk' && S.vaqt - u.zarT < 3)
    if (xavf) { const L = uy.filter(u => !u.nish && u.ord.t !== 'hujum'); if (L.length) S.yubor(L, xavf.x + 6, xavf.z + (xavf.bino ? xavf.rz + 8 : 6), 'hujum') }
    // 4. joylarni egallash: bo'sh turgan ikkitasi (qiyinda to'rttasi) eng yaqin egasiz joyga
    if (!xavf && S.vaqt > 25) { const band = new Set(uy.map(u => u.vazifa).filter(Boolean)); for (const n of S.nuqta) { if (n.ega === j || band.has(n.id)) { if (n.ega === j) for (const u of uy) if (u.vazifa === n.id) u.vazifa = null; continue } if (band.size >= (D.guruh > 6 ? 2 : 1)) break; const uzoq = hyp(n.x - BAZA[1].x, n.z - BAZA[1].z); if (S.nuqta.some(m => m.ega !== j && m !== n && !band.has(m.id) && hyp(m.x - BAZA[1].x, m.z - BAZA[1].z) < uzoq)) continue
        const L = uy.filter(u => !u.vazifa).sort((a, b) => QOSHIN[b.tur].tez - QOSHIN[a.tur].tez).slice(0, D.guruh > 4 ? 3 : 2); if (L.length < 2) break; for (const u of L) u.vazifa = n.id; S.yubor(L, n.x, n.z, 'hujum'); band.add(n.id) } for (const u of uy) if (u.vazifa && u.ord.t === 'qoriq' && !u.nish) { const n = S.nuqta.find(q => q.id === u.vazifa); if (hyp(u.x - n.x, u.z - n.z) > n.r) S.yubor([u], n.x, n.z, 'hujum') } }
    // karvon: egasiz bo'lsa ham, o'yinchi olib ketayotgan bo'lsa ham, bo'sh turgan tez qo'shin yo'lini to'sadi. Osonda faqat egasiziga boradi
    const kv = S.karvon; if (kv && !xavf && kv.ega !== j && (kv.ega < 0 || D.guruh > 3) && S.vaqt > (this.kvT || 0)) { const L = uy.filter(u => !u.vazifa && u.ord.t === 'qoriq' && !u.nish).sort((a, b) => QOSHIN[b.tur].tez - QOSHIN[a.tur].tez).slice(0, D.guruh > 6 ? 3 : 2); if (L.length > 1) { S.qoriqla(L, kv); this.kvT = S.vaqt + 45 } }
    // 5. hujum to'lqini
    if (S.vaqt > this.hujum && !xavf) { const L = uy.filter(u => !u.vazifa); if (L.length >= Math.min(this.guruh, D.max - 1 - (uy.length - L.length) - this.tolqin.size) && L.length > 1) { // chegaraga yetgan bo'lsa, boridan foydalanadi
        this.hujum = S.vaqt + D.oraliq; this.guruh = Math.min(D.max - 4, this.guruh + D.osish); for (const u of L) this.tolqin.add(u); this.yolla(L); S.xabar('tolqin', { n: L.length }) } }
    // to'lqindagilar ishini bitirib to'xtasa, keyingi nishonga
    const bosh = [...this.tolqin].filter(u => u.ord.t === 'qoriq' && !u.nish); if (bosh.length && bosh.length >= this.tolqin.size * .6) this.yolla(bosh) }
  // o'yinchi binosi qolmagan bo'lsa, robotlar yutdik deb uyiga qaytadi: xarobani qaytarib olish imkoni shundan
  // shtab qulaganda ham shunday: hamma to'lqin orqaga qaytadi, keyingisi kechikadi
  chekin() { this.chekindi = true; this.hujum = Math.max(this.hujum, this.S.vaqt + 100); this.uyga(this.S.Q.filter(u => u.jamoa === this.j && u.tur !== 'yuk'), 'yur') }
  uyga(L, tur = 'hujum') { for (const u of L) this.tolqin.delete(u); this.S.yubor(L, BAZA[1].x, BAZA[1].z + 34, tur) }
  yolla(L) { const S = this.S, x = L.reduce((s, u) => s + u.x, 0) / L.length, z = L.reduce((s, u) => s + u.z, 0) / L.length, N = []; for (const n of S.nuqta) if (n.ega === 0 && S.daraja.guruh > 4) N.push([n, hyp(n.x - x, n.z - z) * .9]); for (const b of S.B) if (!b.jamoa) N.push([b, hyp(b.x - x, b.z - z)]); N.sort((a, b) => a[1] - b[1]); if (N[0]) S.yubor(L, N[0][0].x, N[0][0].z + (N[0][0].rz ? N[0][0].rz + 6 : 0), 'hujum'); else this.uyga(L) }
}
