// O'rganish mashqi: 11 qadam, har biri bajarilgach keyingisi ochiladi. Robotlar hujum qilmaydi (oyin.js da Raqib ishga tushmaydi).
// Qadam: g - matn (holatga qarab o'zgaradi), n - ko'rsatiladigan narsa (sahifa elementi yoki {x, z}), ok - bajarildimi, bosh - boshlanishi, otkaz - o'tkazib yuborilganda o'rniga bajarish
import { Jang, FX, FZ, FK } from './jang.js'
import { BAZA, X0, Z0, YUR, eng, markaz, maydon, kat } from './dunyo.js'
const $ = i => document.getElementById(i), hyp = Math.hypot
let M = null
export const mashqmi = () => !!M
// O - oyin.js bergan vositalar: S, J, TEL, tan(), qur(), joy(t), bor(x, z), tanla(L), ovoz, tugat()
export function mashqBosh(O) {
  const { S, J, TEL } = O, b = BAZA[0], P = J.jam[0], jangchi = u => !u.jamoa && !u.bino && u.tur !== 'yuk', tanlangan = () => O.tan().filter(u => !u.jamoa && !u.bino), karta = t => document.querySelector(`.karta[data-t=${t}]`)
  const bino = t => J.B.find(q => !q.jamoa && q.tur === t), raz = J.Q.find(u => !u.jamoa && u.tur === 'razvedka'), yuk = J.Q.find(u => !u.jamoa && u.tur === 'yuk'), joy = markaz(eng(YUR[0], b.x + 30, b.z + 34)), B = { x: joy[0], z: joy[1] }
  const nuq = J.nuqta.filter(n => n.ega < 0).sort((p, q) => hyp(p.x - b.x, p.z - b.z) - hyp(q.x - b.x, q.z - b.z))[0]
  let robot = null, yorug = null, x0, z0, d0, n0
  // mashq roboti va egallanadigan joy tumanda ham ko'rinib tursin
  J.korish = function () { Jang.prototype.korish.call(this); for (const [o, r] of [[robot?.hp > 0 && robot, 3.5], [yorug, 9]]) { if (!o) continue; const a = Math.floor((o.x - X0) / FK), c = Math.floor((o.z - Z0) / FK), e = Math.ceil(r); for (let j = c - e; j <= c + e; j++) for (let i = a - e; i <= a + e; i++) if (i >= 0 && j >= 0 && i < FX && j < FZ && hyp(i - a, j - c) < r) this.kor[j * FX + i] = this.ochil[j * FX + i] = 1 } }
  const hammasi = TEL ? '“Butun qo‘shin” tugmasini bosing' : '<kbd>F</kbd> ni bosing yoki chap tugmani bosib turib, askarlar atrofiga ramka chizing', hammaN = () => TEL ? $('hammaB') : J.Q.find(u => jangchi(u) && u.tur === 'askar') || raz
  const qurish = (t, nom, nega) => ({
    h: nom, g: () => bino(t) ? 'Qurilyapti. Karta ustidagi soya qancha qolganini ko‘rsatadi.' : O.qur() === t ? (TEL ? 'Barmoq bilan surib, yashil joyni tanlang. Keyin “Shu yerga qurish” ni bosing.' : 'Yashil joyga olib borib, chap tugmani bosing. Qizil joyga qurib bo‘lmaydi.') : nega,
    n: () => bino(t) || (O.qur() === t ? (TEL ? $('qurB') : null) : karta(t)), ok: () => bino(t)?.bitdi, tez: () => bino(t) ? 4 : 1,
    bosh: () => { P.pul = Math.max(P.pul, 900); O.bor(b.x, b.z); karta(t)?.scrollIntoView({ inline: 'center', block: 'nearest' }) },
    otkaz: () => { O.qurma(); if (bino(t)) return; const p = O.joy(t); p && J.qur(0, t, p[0], p[1]) } })
  const Q = [
    { h: 'Xaritani suring', g: () => TEL ? 'Bo‘sh joyga bir barmoqni qo‘yib, istalgan tomonga suring.' : 'Strelka tugmalarini bosing yoki o‘ng tugmani bosib turib suring.', bosh: () => { x0 = S.x; z0 = S.z }, ok: () => hyp(S.x - x0, S.z - z0) > 25 },
    { h: 'Yaqinlashtiring', g: () => TEL ? 'Ikki barmoqni ochsangiz, yaqinlashadi. Yopsangiz, uzoqlashadi.' : 'Sichqoncha g‘ildiragini aylantiring.', bosh: () => { d0 = S.d }, ok: () => Math.abs(S.d - d0) > d0 * .1 },
    { h: 'Mashinani tanlang', g: () => `Yonib turgan razvedka mashinasini ${TEL ? 'bosing' : 'chap tugma bilan bosing'}. Tanlangan qo‘shin tagida doira chiqadi.`, bosh: () => { O.tanla([]); O.bor(raz.x, raz.z - 8); S.d = TEL ? 150 : 165 }, n: () => raz, ok: () => tanlangan().includes(raz) },
    { h: 'Endi uni yuboring', g: () => tanlangan().includes(raz) ? `Yonib turgan joyni ${TEL ? 'bosing' : 'o‘ng tugma bilan bosing'}. Mashina o‘zi yo‘l topib boradi.` : 'Avval yonib turgan mashinani tanlang.', bosh: () => O.bor((raz.x + B.x) / 2, (raz.z + B.z) / 2 - 6), n: () => tanlangan().includes(raz) ? B : raz, ok: () => hyp(raz.x - B.x, raz.z - B.z) < 13 },
    { h: 'Pul qayerdan keladi', g: () => 'Yuk mashinalari ombordan shtabga yuk tashiydi, har biri +120 so‘m. Ular o‘zi ishlaydi, buyruq kerak emas. Mashina ko‘p bo‘lsa, pul tez ko‘payadi.', tugma: 'Tushundim', bosh: () => { O.tanla([]); O.bor(yuk.x, yuk.z) }, n: () => yuk.hp > 0 ? yuk : null },
    qurish('elektr', 'Elektr stansiya quring', 'Hamma bino elektr bilan ishlaydi, shuning uchun u birinchi quriladi. Yonib turgan kartani bosing.'),
    qurish('kazarma', 'Kazarma quring', 'Kazarma askar tayyorlaydi. Yonib turgan kartani bosing.'),
    { h: 'Uchta askar tayyorlang', g: () => { const n = Math.min(3, J.Q.filter(u => !u.jamoa && u.tur === 'askar').length - n0), k = P.navbat.kazarma.length; return n + k >= 3 ? `Tayyorlanyapti: ${n} / 3.` : `Askar kartasini ${3 - n - k} marta bosing. Har bosish bitta guruhni navbatga qo‘yadi.` }, bosh: () => { P.pul = Math.max(P.pul, 700); n0 = J.Q.filter(u => !u.jamoa && u.tur === 'askar').length; const k = bino('kazarma') || b; O.bor(k.x, k.z + 8); karta('askar')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, n: () => J.Q.filter(u => !u.jamoa && u.tur === 'askar').length - n0 + P.navbat.kazarma.length >= 3 ? bino('kazarma') : karta('askar'), tez: () => P.navbat.kazarma.length >= 3 || J.Q.filter(u => !u.jamoa && u.tur === 'askar').length > n0 ? 3 : 1, ok: () => J.Q.filter(u => !u.jamoa && u.tur === 'askar').length - n0 >= 3, otkaz: () => { const k = bino('kazarma') || b; for (let i = 0; i < 3; i++) J.tug(0, 'askar', k.x + i * 5 - 5, k.z + 14) } },
    { h: 'Qo‘shinni birga tanlang', g: () => hammasi + '.', bosh: () => { O.tanla([]); const a = J.Q.find(u => jangchi(u) && u.tur === 'askar') || b; O.bor(a.x, a.z) }, n: hammaN, ok: () => tanlangan().filter(jangchi).length > 3, otkaz: () => O.tanla(J.Q.filter(jangchi)) },
    { h: 'Robot tankiga hujum qiling', g: () => tanlangan().some(jangchi) ? `Yonib turgan robotni ${TEL ? 'bosing' : 'o‘ng tugma bilan bosing'}. Raketachi askar tankka eng kuchli zarba beradi.` : `Qo‘shin tanlanmagan: ${hammasi}.`,
      bosh: () => { const a = J.Q.filter(u => jangchi(u)), m = a[0] || b, D = maydon(0, b.x, b.z); let e = null, eb = 1e9; for (let i = 0; i < 32; i++) for (const r of [80, 90, 100]) { const p = markaz(eng(YUR[0], b.x + Math.cos(i / 16 * Math.PI) * r, b.z + Math.sin(i / 16 * Math.PI) * r)), q = Math.min(...a.map(u => hyp(u.x - p[0], u.z - p[1])), hyp(p[0] - b.x, p[1] - b.z)), w = D[kat(...p)]; if (q < 68 || !(w > 0 && w < 400)) continue; const v = Math.abs(hyp(p[0] - m.x, p[1] - m.z) - 85) + w * .2; if (v < eb) { eb = v; e = p } }
        e ||= [nuq.x, nuq.z]; robot = J.tug(1, 'tank', ...e); robot.hp = robot.max = 260; robot.otT = 1e9; robot.ord = { t: 'qoriq', x: robot.x, z: robot.z, r: 0 }; J.korish(); O.bor((robot.x * 2 + m.x) / 3, (robot.z * 2 + m.z) / 3); S.d = Math.max(S.d, TEL ? 210 : 190) },
      n: () => tanlangan().some(jangchi) ? robot : hammaN(), ok: () => robot.hp <= 0, otkaz: () => { robot.hp = 0 } },
    { h: 'Joyni egallang', g: () => nuq.kim === 0 && nuq.foiz > 0 ? `Qo‘shin doirada tursin, chiziq to‘lsa, joy sizniki. ${nuq.nom}: ${nuq.izoh}.` : tanlangan().some(jangchi) ? `Qo‘shinni yonib turgan “${nuq.nom}” doirasiga ${TEL ? 'yuboring: joyni bosing' : 'o‘ng tugma bilan yuboring'}. Har bir joy foyda beradi.` : `Qo‘shin tanlanmagan: ${hammasi}.`, bosh: () => { yorug = nuq; J.korish(); O.bor(nuq.x, nuq.z); J.Q.filter(jangchi).forEach(u => u.hp = u.max) }, n: () => tanlangan().some(jangchi) || nuq.foiz > 0 ? nuq : hammaN(), tez: () => J.Q.some(u => jangchi(u) && u.v > 1 && hyp(u.x - nuq.x, u.z - nuq.z) > 40) ? 3 : 1, ok: () => nuq.ega === 0, otkaz: () => { nuq.ega = nuq.kim = 0; nuq.foiz = 1 } }
  ]
  M = { O, Q, i: -1, t: 0, matn: '' }; document.body.classList.add('mashq'); $('mashq').hidden = false; keyingi()
}
function keyingi() { M.i++; M.t = 0; M.matn = ''; $('mashq').classList.remove('boldi'); const q = M.Q[M.i]; if (!q) { const f = M.O.tugat; mashqYop(); return f() } q.bosh?.(); $('mashqSon').textContent = `${M.i + 1} / ${M.Q.length}`; $('mashqYol').style.width = M.i / M.Q.length * 100 + '%'; $('mashqNom').textContent = q.h; $('mashqKey').textContent = q.tugma || 'O‘tkazib yuborish'; $('mashqKey').classList.toggle('asosiy', !!q.tugma); mashqKadr(0) }
export function mashqYop() { M = null; document.body.classList.remove('mashq'); $('mashq').hidden = $('mBelgi').hidden = true }
export const mashqTez = () => M && !M.t ? M.Q[M.i].tez?.() || 1 : 1
export const mashqOtkaz = () => { if (!M || M.t) return; M.Q[M.i].otkaz?.(); keyingi() }
// har kadrda: matn, bajarilganini tekshirish, ko'rsatkich o'rni
export function mashqKadr(dt) {
  if (!M) return; const q = M.Q[M.i], B = $('mBelgi'); if (M.t) { if ((M.t -= dt) <= 0) keyingi(); return }
  if (q.ok?.()) { M.t = .9; $('mashq').classList.add('boldi'); $('mashqGap').textContent = 'Barakalla!'; $('mashqYol').style.width = (M.i + 1) / M.Q.length * 100 + '%'; B.hidden = true; M.O.ovoz.chal('egalladi'); return }
  const m = q.g(); if (m !== M.matn) { M.matn = m; $('mashqGap').innerHTML = m }
  const n = q.n?.(); if (!n) { B.hidden = true; return } B.hidden = false; let x, y, w, h
  if (n.getBoundingClientRect) { const r = n.getBoundingClientRect(); w = r.width + 8; h = r.height + 8; x = r.left + r.width / 2; y = r.top + r.height / 2; if (!r.width) { B.hidden = true; return } } else { const S = M.O.S, [a, b] = S.ekran(n.ex ?? n.x, 1, n.ez ?? n.z), c = S.ekran((n.ex ?? n.x) + (n.bino ? n.rx + 3 : Math.max(6, Math.min(16, n.r || 7))), 1, n.ez ?? n.z); w = h = Math.max(44, Math.abs(c[0] - a) * 2); // belgi tugma ostida yoki ekrandan tashqarida qolsa, xarita uni ochiq joyga suradi
    const yopiq = a < 20 || b < 50 || a > innerWidth - 20 || b > innerHeight - 20 || document.elementFromPoint(a, b)?.id !== 'tuval'; M.yop = yopiq ? (M.yop || 0) + dt : 0; if (M.yop > .7) { M.yop = -.8; const p = S.yerda(a, b), t = S.yerda(innerWidth * .62, innerHeight * (innerHeight < 460 ? .3 : .47)); S.x += p[0] - t[0]; S.z += p[1] - t[1] }
    x = Math.max(34, Math.min(innerWidth - 34, a)); y = Math.max(34, Math.min(innerHeight - 34, b)) }
  B.className = n.getBoundingClientRect ? 'kartaB' : ''; B.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x - w / 2}px,${y - h / 2}px)`
}
