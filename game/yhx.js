// Yo'l harakati xavfsizligi xodimlari: chorrahadagi postda turadi. Hozir og'zaki ogohlantiradi va buzilgan belgini aytadi (JARIMA = true bo'lsa, to'xtatib jarima yozadi)
import * as T from './vendor/three.module.min.js'
import { patch } from './real.js'
import { forma_ } from './kiyim.js'
import { ypxMashina, uaz, UAZ, milt } from './patrul.js'
import { olcham } from './mashina.js'
import { TUGUN, kocha, ich, uch, oldi, oxir, yonal, joyla, burchak, zebra } from './tarmoq.js'
import { ISHLAR } from './vazifa.js'
const PI = Math.PI, HP = PI / 2, $ = i => document.getElementById(i), burch = a => { a %= PI * 2; return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a }
const POST = Object.values(TUGUN).filter(n => n.svet).filter((n, i) => i % 2 === 0 || n.n === 'amir4').map(n => { const B = [...n.B].sort((a, b) => (a.p.e.rel * 4 + a.p.e.sim * 2 + (a.f < .9) * 3) - (b.p.e.rel * 4 + b.p.e.sim * 2 + (b.f < .9) * 3)); return { n, B } }), som = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' so‘m', W = 11
const TOLOV = 40000 // aybdor haydovchi to'laydigan zarar
export const TEZ = 60 // shahar ichida, km/soat
// Hozircha jarima yo'q: xodim to'xtatmaydi, og'zaki ogohlantiradi va buzilgan belgini ko'rsatadi. true - eski tartib (to'xtatish, quvish, jarima)
export const JARIMA = false
// Buzilgan belgi: nomi va surati (64x64)
const ODAMCHA = (x, k) => `<g transform="translate(${x} 32) scale(${k})" fill="#fff"><circle cy="-15" r="4.2"/><path d="M-5-9h10l3 13h-3.600l-1.6-6 2 20h-4l-1.6-12h-.4l-1.6 12h-4l2-20-1.6 6h-3.600z"/></g>`
export const BELGI = {
  qizil: ['Svetoforning qizil chirog‘i', '<rect x="19" y="3" width="26" height="58" rx="7" fill="#22262b" stroke="#fff" stroke-width="2.5"/><circle cx="32" cy="14" r="7.5" fill="#ff2d22"/><circle cx="32" cy="32" r="7.5" fill="#5a4a1e"/><circle cx="32" cy="50" r="7.5" fill="#1f4a2e"/>'],
  tez: [`Tezlik ${TEZ} km/soatgacha`, `<circle cx="32" cy="32" r="30" fill="#d8232a"/><circle cx="32" cy="32" r="22.5" fill="#fff"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="25" fill="#15171a">${TEZ}</text>`],
  qarshi: ['Yo‘lning o‘rta chizig‘i', '<path d="M17 4h30l14 56H3z" fill="#4a4f55"/><path d="M30.5 4h3l1.5 56h-6z" fill="#fff"/><path d="M45 54V30M39.5 36l5.5-8 5.5 8" fill="none" stroke="#5be08a" stroke-width="4"/><path d="M13 36l10 14M23 36L13 50" stroke="#ff4a40" stroke-width="4"/>'],
  yolka: ['Piyodalar yo‘lkasi', `<circle cx="32" cy="32" r="30" fill="#1560bd" stroke="#fff" stroke-width="2"/>${ODAMCHA(24, 1)}${ODAMCHA(42, .74)}`],
  urish: ['Oraliq masofa', '<circle cx="32" cy="32" r="30" fill="#d8232a"/><circle cx="32" cy="32" r="23.5" fill="#fff"/><path d="M11 37v-7h3l2-5h6l2 5h2v7zM38 37v-7h3l2-5h6l2 5h2v7z" fill="#15171a"/><path d="M28 33h8M30 30.500L27.5 33l2.5 2.500M34 30.500l2.5 2.5-2.5 2.5" fill="none" stroke="#d8232a" stroke-width="1.8"/>']
}
export const QOIDA = {
  qizil: ['Qizil chiroqda o‘tib ketdingiz', 40000, 'Qizil yonsa, to‘xtash chizig‘i oldida kutamiz.'],
  tez: ['Tezlikni oshirdingiz', 30000, `Shahar ichida ${TEZ} km/soatdan oshirmaymiz.`],
  qarshi: ['Qarama-qarshi tomonda yurdingiz', 35000, 'O‘z tomonimizda, yo‘lning o‘ng yarmida yuramiz.'],
  yolka: ['Piyodalar yo‘lkasida haydadingiz', 25000, 'Yo‘lka piyodalarniki, mashina yo‘lda yuradi.'],
  urish: ['Boshqa mashinaga urildingiz', 60000, 'Yaxshiyam hamma omon. Oldingi mashinadan masofa saqlang.'],
  begunoh: ['Sizga urilib ketishdi, sizda ayb yo‘q', 0, 'Haydovchi zararingizni to‘laydi.']
}
// qo'lidagi yo'l-yo'l tayoqcha
function tayoq(P) { const M = c => patch(new T.MeshStandardMaterial({ color: c, roughness: .4 })), K = new T.Group(), A = M('#15171a'), O = M('#f5f5f1'); for (let i = 0; i < 7; i++) { const o = new T.Mesh(new T.CylinderGeometry(.017, .017, .062, 10), i % 2 ? A : O); o.position.y = -.1 - i * .062; o.castShadow = true; K.add(o) } const o = new T.Mesh(new T.CylinderGeometry(.013, .013, .12, 8), A); o.position.y = -.05; K.add(o); P.b[7].add(K) }
export class Yhx {
  constructor(sh) { this.sh = sh; this.s = sh.D.save.yhx ||= { n: 0, qarz: 0 }; this.hol = 'post'; this.L = {}; if (!JARIMA) this.s.qarz = 0 }
  yop() { this.belgi(); this.P?.g.removeFromParent(); this.car?.m.removeFromParent(); this.o = null; this.post = null; this.hol = 'post'; this.L = {}; this.qoch = 0; this.iz = []; this.v = null }
  // eng yaqin post: har ikkinchi chorrahada
  // yo'ldan o'tkazishni so'raydigan odamlar turgan burchakka post qo'yilmaydi
  bosh({ n, B }) { const Z = ISHLAR.filter(d => d.tur === 'otkaz').map(d => zebra(this.sh.vz.J[d.j], 1)); return B.find(q => { const [x, z] = burchak(n, q, 1.9); return Z.every(p => Math.hypot(p.x - x, p.z - z) > 8) }) || B[0] }
  qidir() { const m = this.sh.men; let b = null, d = 105; for (const o of POST) { const { n } = o, l = Math.hypot(n.x - m.x, n.z - m.z); if (l < d) { const q = o.b ||= this.bosh(o); d = l; const [x, z] = burchak(n, q, 1.9); b = { q: q.p, x, z, a: Math.atan2(n.x - x, n.z - z), k: n.n } } } return b }
  joyla(p) { const D = this.sh.D; this.post = p; const P = this.P ||= D.person(W); P.st = 0; if (!P.g.parent) D.scene.add(P.g); P.g.visible = true; this.o = { P, x: p.x, z: p.z, y: .15, a: 0, f: 0, ish: 1 }; const c = this.car ||= { m: ypxMashina(), L: olcham('lasetti')[0], W: 1.76 }, q = p.q; if (q) { const u = q.s + 27; [c.x, c.z] = joyla(q.e, q.d > 0 ? u : q.e.L - u, q.d * (q.e.c - 1.15)); c.a = yonal(q.e, q.d) } else { c.x = p.x; c.z = p.z; c.a = 0 } c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.a; D.scene.add(c.m) }
  // ---------------- qoida buzilishini sezish
  tekshir(v, dt) {
    const sh = this.sh, L = this.L, V = Math.abs(v.v), K = kocha(v.x, v.z); let r = null; if (!K) return r
    const e = K.e, [u, l] = ich(e, v.x, v.z), y = Math.cos(v.a - e.h), togri = Math.abs(y) > .8, d = y > 0 ? 1 : -1, box = u < e.sa + 11 || u > e.L - e.sb - 11, bozor = sh.joyi(v.x, v.z)?.id === 'sergeli' || sh.krugda(v.x, v.z)
    if (togri && v.v > 0) { // to'xtash chizig'i
      const N = d > 0 ? e.b : e.a, o = oldi(e, d).f, q = (oxir(e, d) - u) * d - v.L / 2, yol = N.svet && Math.abs(l) < e.c + .5, k = e.id + '/' + d, yon = !sh.yashil(o)
      if (yol && L.k === k && L.q > 0 && q <= 0 && V > 1.4 && yon && !sh.yashil(o, 1.4)) r = 'qizil'; if (yol && yon && q > 6 && q < 30 && V > 6 && this.ogoh !== k) { this.ogoh = k; if (!this.v) sh.D.note('Oldinda qizil chiroq', 2.5) } if (q > 45 || q < 0) this.ogoh = null; L.k = k; L.q = q } else L.k = null
    const vaqt = (n, ha, s) => { L[n] = ha ? (L[n] || 0) + dt : 0; if (L[n] > s) { L[n] = -6; return true } }
    if (vaqt('tz', V * 3.6 > TEZ + 4, .8)) r ||= 'tez'
    const yo = !box && K.d > e.c + 1 && !bozor && V > 2; if (vaqt('yl', yo, 1.2)) r ||= 'yolka'
    const qar = !box && v.v > 3 && togri && Math.abs(l) < e.c + .5 && l * d < -1; if (vaqt('qr', qar, 2)) r ||= 'qarshi'
    return r
  }
  // buzilgan belgini ekranda ko'rsatish (nomsiz chaqirilsa, yopiladi)
  belgi(r, t) { const e = $('belgi'); this.bt = r ? 7 : 0; e.hidden = !r; if (!r) return; $('bRasm').innerHTML = BELGI[r][1]; $('bNom').textContent = BELGI[r][0]; $('bGap').textContent = t; $('bSar').textContent = 'Yo‘l belgisi' }
  // og'zaki ogohlantirish: haydovchi to'xtamaydi, pul yechilmaydi. Bitta qoida 20 soniyada bir martadan ko'p aytilmaydi
  aytib(r, v) {
    const sh = this.sh, A = this.aytV ||= {}; if (sh.now < (A[r] || 0) || this.tin) return; A[r] = sh.now + 20; this.tin = 5
    const Q = QOIDA[r], km = Math.round(Math.abs(v.v) * 3.6); this.belgi(r, `${r === 'tez' ? `Tezligingiz ${km} km/soat edi` : Q[0]}.`); $('bSar').textContent = 'YPX: siz buzgan belgi'; sh.D.snd.fx('hushtak')
  }
  // to'qnashuv: xodim qayerda bo'lsa ham yetib keladi; ayb narigi haydovchida bo'lsa, u zararni to'laydi
  avariya(v, aybdor, c) { if (this.hol !== 'post' || !aybdor && c?.av !== 1) return; if (aybdor && !JARIMA) { if (this.aytV) this.aytV.urish = 0; this.tin = 0; return this.aytib('urish', v) } this.toxtat(aybdor ? 'urish' : 'begunoh', v); this.t = 1e-3 }
  // patrul mashinasi yetib keladi: o'yinchining orqasida, kadrdan tashqarida paydo bo'ladi
  keltir(w) { const sh = this.sh, s = Math.sin(w.a), c = Math.cos(w.a); for (const [d, l] of [[15, 0], [19, 0], [24, 0], [15, 3], [15, -3], [-16, 0], [-21, 0], [12, 0]]) { const x = w.x + s * d + c * l, z = w.z + c * d - s * l; let ok = sh.asos(x, z) < .1; for (const e of [-2, 0, 2]) if (sh.band(x + s * e, z + c * e, .4, 1.5) || sh.O.some(o => o.o !== this.car && Math.hypot(o.x - x - s * e, o.z - z - c * e) < o.r + 1)) ok = false; if (!ok) continue; if (!this.post) this.joyla({ x, z }); const C = this.car, o = this.o; C.x = x; C.z = z; C.a = w.a; C.m.position.set(x, sh.asos(x, z), z); C.m.rotation.y = w.a; o.x = x - c * 1.5 - s * .6; o.z = z + s * 1.5 - c * .6; o.y = sh.asos(o.x, o.z); o.a = w.a + PI; this.post = { k: 'av', x: o.x, z: o.z }; return true } return false }
  // ---------------- har kadr
  kadr(dt) {
    const sh = this.sh, D = sh.D, m = sh.men, v = m.tr; if (sh.tepada) return; this.tin = Math.max(0, (this.tin || 0) - dt); if (this.bt > 0 && (this.bt -= dt) <= 0) this.belgi()
    if (this.hol === 'post' && sh.sek % 15 === 0) { const av = this.post?.k === 'av' && Math.hypot(this.post.x - m.x, this.post.z - m.z) < 75, p = av ? this.post : this.qidir(); if (!p) { if (this.post) { this.P.g.removeFromParent(); this.car.m.removeFromParent(); this.post = this.o = null } } else if (p.k !== this.post?.k) this.joyla(p) }
    if (v) { const L = this.iz ||= [], q = L.at(-1); if (this.izv !== v || q && Math.hypot(q.x - v.x, q.z - v.z) > 12) { L.length = 0; this.izv = v } if (!q || Math.hypot(q.x - v.x, q.z - v.z) > .7) { L.push({ x: v.x, z: v.z, a: v.a }); if (L.length > 90) L.shift() } }
    const o = this.o; if (this.P?.b && !this.P.kiy) { forma_(this.P, 'ypx'); tayoq(this.P) }
    if (v && v.iz == null && !v.C || v && v.tur === 'avtobus') { const r = this.tekshir(v, dt); if (r && !JARIMA) { if (this.hol === 'post') this.aytib(r, v) } else if (r && this.hol === 'post' && !this.tin) { const l = o ? Math.hypot(o.x - v.x, o.z - v.z) : 999; if (l < (r === 'tez' ? 85 : 62)) this.toxtat(r, v); else if (this.aytT !== r || this.now0 + 12 < sh.now) { this.aytT = r; if ((this.uzoq = (this.uzoq || 0) + 1) % 2 === 0) { if (!o) this.keltir(v); if (this.o) { this.qoida = r; this.v = v; D.snd.fx('hushtak'); this.quvish(); this.qoch = 0; this.uzT = 1; return } } this.now0 = sh.now; D.note(QOIDA[r][2], 3.5); this.tin = 3 } } } else this.L = {}
    if (!o) return; milt(this.car.m, sh.now, this.hol !== 'post' ? 2.2 : 0)
    this['h_' + this.hol](o, v, dt); if (o.yash) o.P.g.visible = false; o.P.g.position.set(o.x, o.y, o.z); o.P.g.rotation.y = o.a
  }
  bur(o, a, dt) { o.a = burch(o.a + burch(a - o.a) * Math.min(1, dt * 7)) }
  yur(o, x, z, s, dt) { const dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz), q = Math.min(l, s * dt); if (l < .12) return true; o.x += dx / l * q; o.z += dz / l * q; o.f += q; o.y += (this.sh.asos(o.x, o.z) - o.y) * Math.min(1, dt * 8); this.bur(o, Math.atan2(dx, dz), dt); o.P.pose(this.sh.now, 1, o.f * (s > 2.5 ? 2.6 : 4.6)); this.sh.yugurPoza(o.P, s > 2.5 ? .9 : 0, o.f * 2.6); return false }
  imo(P, u) { this.qol(P, 5, u, [[-2.75, .04, .11 + Math.sin(this.sh.now * 7) * .22 * u], [-.17, -.06, 0], [-.3, 0, 0]]) } // tayoqchani ko'tarish
  chest(P, u) { this.qol(P, 8, u, [[-1.99, -.44, -.42], [-1.64, .79, 0], [0, 0, 0]]) }
  // postda turish: chorrahaga, yaqinlashgan mashinaga qaraydi
  h_post(o, v, dt) { const sh = this.sh, m = sh.men, d = Math.hypot(m.x - o.x, m.z - o.z), p = this.post; if (Math.hypot(p.x - o.x, p.z - o.z) > .3) { this.yur(o, p.x, p.z, 1.4, dt); return } this.bur(o, d < (v ? 45 : 5) ? Math.atan2(m.x - o.x, m.z - o.z) : (p.a || 0) + Math.sin(sh.now * .25) * .8, dt); o.P.jon(sh.now, { tur: 'gap' }) }
  toxtat(r, v) { const sh = this.sh, D = sh.D; if (!this.o && !this.keltir(v)) return; const av = r === 'urish' || r === 'begunoh'; this.qoida = r; if (av) { this.v = v; this.hol = 'chaqir'; this.t = this.tx = 0; return } this.v = v; this.hol = 'chaqir'; this.t = 0; this.tx = 0; D.snd.fx('hushtak'); D.say('YPX xodimi', `To‘xtang! ${QOIDA[r][0]}.`); sh.gapT = 6; D.note('Yo‘l chetiga olib, to‘xtang', 5) }
  // tayoqcha ko'tarib chaqirish: haydovchi to'xtasa yoniga keladi, ketib qolsa raqamini yozadi
  h_chaqir(o, v, dt) { const sh = this.sh, w = this.v, d = Math.hypot(w.x - o.x, w.z - o.z); this.t += dt; this.bur(o, Math.atan2(w.x - o.x, w.z - o.z), dt); o.P.jon(sh.now, { tur: 'turish' }); if (!this.av()) this.imo(o.P, Math.min(1, this.t * 4)); if (this.t > 3.2 && !this.tx && Math.abs(w.v) > 2) { this.tx = 1; sh.D.snd.fx('hushtak'); sh.D.note('Xodim chaqiryapti, to‘xtang', 4) }
    if (Math.abs(w.v) < .4 && this.t > (this.av() ? 3 : .5)) { this.hol = 'keladi'; this.t = 0; if (d > 24) this.keltir(w) } else if (this.t > (this.av() ? 1.5 : 4) && Math.abs(w.v) > 1.5) this.quvish(); else if (this.t > 25 || d > 130) this.qochdi() }
  // ---------------- quvish: patrul o'yinchining izidan boradi, karnaydan chaqiradi, keyin oldiga o'tib to'xtatadi
  izda(g) { const L = this.iz || [], w = this.v; let x = w.x, z = w.z, a = w.a; for (let i = L.length - 1; i >= 0; i--) { const q = L[i], l = Math.hypot(q.x - x, q.z - z); if (l >= g) { const k = g / (l || 1); return [x + (q.x - x) * k, z + (q.z - z) * k, q.a] } g -= l; x = q.x; z = q.z; a = q.a } return [x + Math.sin(a) * g, z + Math.cos(a) * g, a] }
  quvish() { const sh = this.sh, o = this.o, c = this.car; this.hol = 'quv'; this.t = this.sir = 0; this.qoch = 1; this.gap = this.av() ? 26 : 38; this.fz = 0; o.P.g.visible = false; this.post = { k: 'av', x: c.x, z: c.z }; this.ayt = 0; sh.D.say('YPX (karnay)', `${this.v.nom}, yo‘l chetiga olib to‘xtang!`); sh.gapT = 5; sh.D.note('Patrul orqangizda, to‘xtang', 4) }
  h_quv(o, v, dt) {
    const sh = this.sh, w = this.v, c = this.car; this.t += dt; o.yash = 1; if ((this.sir -= dt) < 0) { this.sir = 1.7; sh.D.snd.fx('sirena') }
    if (this.fz === 0) { this.gap = Math.max(8.5, this.gap - 9 * dt); const [x, z, a] = this.izda(this.gap); c.x = x; c.z = z; c.a = burch(c.a + burch(a - c.a) * Math.min(1, dt * (this.t < .1 ? 99 : 7))); if (this.t < .1) c.a = a; if (this.gap < 9) { this.kt = (this.kt || 0) + dt; if (!this.ayt && this.kt > .4) { this.ayt = 1; sh.D.say('YPX (karnay)', 'To‘xtang deyapman! Hozir oldingizga o‘taman.'); sh.gapT = 4 } if (this.kt > 3.2) { this.fz = 1; this.f0 = 0; this.qoch = 1; const cs = Math.cos(w.a), sn = Math.sin(w.a), ochiq = s => ![0, 4, 8].some(l => sh.band(w.x + cs * s * 2.7 - sn * l, w.z - sn * s * 2.7 - cs * l, .5, 1.4)); this.yn = ochiq(-1) || !ochiq(1) ? -1 : 1 } } else this.kt = 0 }
    else { // quvib o'tish: o'yinchi mashinasiga nisbatan orqadan yonboshga, keyin oldiga
      this.f0 = Math.min(1, this.f0 + dt / 2.6); const f = this.f0, S = (a, b) => { const q = Math.max(0, Math.min(1, (f - a) / (b - a))); return q * q * (3 - 2 * q) }, lx = this.yn * (2.75 * S(0, .3) - 2.1 * S(.66, 1)), lz = 8.5 - (8.5 + w.L / 2 + 3.4) * S(.12, .92), cs = Math.cos(w.a), sn = Math.sin(w.a); c.x = w.x + lx * cs + lz * sn; c.z = w.z - lx * sn + lz * cs; c.a = burch(w.a + this.yn * (-.22 * S(0, .14) + .22 * S(.14, .3) + .5 * S(.68, 1))); if (f > .6) w.v = Math.sign(w.v) * Math.max(0, Math.abs(w.v) - 9 * dt); if (f === 1) w.v = 0 }
    c.m.position.set(c.x, sh.asos(c.x, c.z), c.z); c.m.rotation.y = c.a; c.yo = (c.yo || 0) + w.v * dt; for (const q of c.m.userData.wheels || []) q.rotation.x = -c.yo / .3; o.x = c.x; o.z = c.z
    if (Math.abs(w.v) < .4 && (this.fz === 0 ? this.gap < 9 : this.f0 === 1)) this.tushdi(); else if (this.fz === 0 && Math.abs(w.v) < .4) w.v = 0; if (Math.hypot(c.x - sh.men.x, c.z - sh.men.z) > 150) { o.yash = 0; this.qochdi() }
  }
  tushdi() { const sh = this.sh, o = this.o, c = this.car, cs = Math.cos(c.a), sn = Math.sin(c.a); let s = -1; for (const e of [-1, 1]) if (!sh.band(c.x + e * 1.45 * cs, c.z - e * 1.45 * sn, .5, 1.6)) { s = e; break } o.x = c.x + s * 1.45 * cs; o.z = c.z - s * 1.45 * sn; o.y = sh.asos(o.x, o.z); o.a = c.a + PI; o.yash = 0; this.post = { k: 'av', x: o.x, z: o.z }; sh.D.snd.fx('door'); this.hol = 'keladi'; this.t = 0 }
  h_keladi(o, v, dt) { const sh = this.sh, w = this.v, m = sh.men; this.t += dt; w.v = 0; const piyoda = !m.tr, c = Math.cos(w.a), s = Math.sin(w.a), l = w.W / 2 + .62, x = piyoda ? m.x + Math.sin(m.a) * 1.3 : w.x - c * l + s * -.35, z = piyoda ? m.z + Math.cos(m.a) * 1.3 : w.z + s * l + c * -.35; if (this.yur(o, x, z, 3.1, dt) || this.t > 14) { this.hol = 'karta'; this.t = 0; this.karta() } }
  h_karta(o, v, dt) { const m = this.sh.men, w = this.v; this.t += dt; w.v = 0; this.bur(o, Math.atan2(m.x - o.x, m.z - o.z), dt); o.P.jon(this.sh.now, { tur: 'gap' }); this.chest(o.P, Math.min(1, this.t * 4) * Math.max(0, Math.min(1, 2.2 - this.t))); if ($('dokon').hidden) this.tugat() }
  h_ket(o, v, dt) { const sh = this.sh, m = sh.men, p = this.post; this.t += dt; if (this.t < 1.4) { o.P.jon(sh.now, { tur: 'turish' }); this.chest(o.P, Math.min(1, this.t * 5, (1.4 - this.t) * 5)); return } if (this.yur(o, p.x, p.z, 1.5, dt)) this.hol = 'post'; else if (Math.hypot(o.x - m.x, o.z - m.z) > 45 || this.t > 40) { this.hol = 'post'; o.x = p.x; o.z = p.z; o.y = .15 } }
  av() { return this.qoida === 'urish' || this.qoida === 'begunoh' }
  // qo'lni gavdaga nisbatan aniq holatga keltirish
  qol(P, n, u, A) { const b = P.b; if (b) A.forEach((q, i) => { const r = b[n + i].rotation; r.x += (q[0] - r.x) * u; r.y += (q[1] - r.y) * u; r.z += (q[2] - r.z) * u }) }
  jami() { return QOIDA[this.qoida][1] * (this.qoch ? 2 : this.s.n ? 1 : 0) }
  karta() { const sh = this.sh, s = sh.D.save, Q = QOIDA[this.qoida], j = this.jami(); sh.K = {}; sh.jx = sh.jy = 0; $('say').hidden = true; $('dNom').textContent = 'YPX xodimi'; $('dGap').textContent = `Assalomu alaykum! ${Q[0]}. ${Q[2]} ${this.qoch && j ? 'Chaqirsam to‘xtamadingiz, shuning uchun jarima ikki baravar.' : ''} ${j || Q[1] === 0 ? '' : 'Birinchi marta, shuning uchun ogohlantirish bilan qo‘yib yuboraman.'}`; $('dPul').textContent = j ? `Jarima: ${som(j)}. Hamyonda: ${som(s.pul)}` : Q[1] ? 'Jarimasiz, ogohlantirish' : `Sizga to‘lanadi: ${som(TOLOV)}`; const L = $('dMol'); L.textContent = ''; const b = document.createElement('button'), x = document.createElement('span'), y = document.createElement('b'); b.type = 'button'; b.className = 'ol'; x.textContent = !j ? 'Tushundim, rahmat' : s.pul >= j ? 'Jarimani to‘lash' : 'Borini to‘layman, qolgani qarz'; y.textContent = j ? som(Math.min(j, s.pul)) : ''; b.append(x, y); b.onclick = () => { $('dokon').hidden = true; b.blur(); this.tugat() }; L.append(b); $('dYop').hidden = true; $('dokon').classList.add('yon'); sh.vz.karT = null; $('dokon').hidden = false; b.focus() }
  yech(j) { const s = this.sh.D.save, t = Math.min(j, s.pul); s.pul -= t; this.s.qarz += j - t; return t }
  tugat() { if (this.hol !== 'karta') return; const sh = this.sh, j = this.jami(), t = this.yech(j); $('dYop').hidden = false; const beg = this.qoida === 'begunoh'; if (beg) sh.D.save.pul += TOLOV; else this.s.n++; sh.D.store(); if (beg) sh.D.note(`+${som(TOLOV)} zarar uchun`, 5); sh.D.say('YPX xodimi', j ? 'Qoidaga rioya qiling. Oq yo‘l!' : 'Ehtiyot bo‘lib haydang. Oq yo‘l!'); sh.gapT = 5; if (j) sh.D.note(t < j ? `-${som(t)}, qarz: ${som(this.s.qarz)}` : `-${som(j)} jarima`, 5); this.hol = 'ket'; this.t = 0; this.tin = 9; this.qoch = 0; this.v = null; this.L = {} }
  qochdi() { const sh = this.sh; if (this.qoida === 'begunoh') { this.hol = 'post'; this.v = null; this.qoch = 0; return } const j = QOIDA[this.qoida][1] * 2; this.yech(j); this.s.n++; sh.D.store(); sh.D.snd.fx('bad'); sh.D.say('YPX xodimi', `Raqamingizni yozib oldim. To‘xtamaganingiz uchun jarima ikki baravar: ${som(j)}.`); sh.gapT = 7; sh.D.note(this.s.qarz ? `Jarima: ${som(j)}, qarz: ${som(this.s.qarz)}` : `-${som(j)} jarima`, 6); this.hol = 'post'; this.tin = 14; this.qoch = 0; this.v = null; this.L = {} }
  // topgan puldan qarzni ushlab qolish
  ushla(pul) { const t = Math.min(pul, this.s.qarz); this.s.qarz -= t; return t }
  imkon() { const o = this.o, m = this.sh.men; if (!o || m.tr || this.hol !== 'post' || Math.hypot(o.x - m.x, o.z - m.z) > 2.2) return null; return { t: 'Gaplashish', f: () => { const A = Object.values(QOIDA).slice(0, 5), n = this.gn = ((this.gn ?? -1) + 1) % A.length; if (this.s.qarz) this.sh.D.say('YPX xodimi', `${som(this.s.qarz)} jarimangiz bor. Ishlab topsangiz, o‘zi ushlab qolinadi.`); else this.belgi(Object.keys(QOIDA)[n], A[n][2]); this.sh.gapT = 5 } } }
}

// PPX: bozor va maydonlarda juft bo'lib yuradigan patrul, yonida UAZ
const PPXJOY = ['eskijova', 'chorsu', 'vokzal', 'mustaqil', 'ippodrom', 'sergeli', 'xiyobon'], PPXGAP = ['Assalomu alaykum! Tartib joyida, bemalol sayr qiling.', 'Bozorda hamyoningizga ehtiyot bo‘ling.', 'Yo‘l yo‘qotgan bo‘lsangiz, xaritani oching yoki bizdan so‘rang.', 'Bola yoki keksa odam adashib qolsa, bizga ayting. 102 ga ham qo‘ng‘iroq qilsa bo‘ladi.', 'Yo‘lni piyodalar yo‘lagidan, yashil chiroqda kesib o‘ting.']
export class Ppx {
  constructor(sh) { this.sh = sh; this.L = [] }
  yop() { this.car?.m.removeFromParent(); this.J = null; this.L = [] }
  kadr() {
    const sh = this.sh, m = sh.men; if (sh.sek % 20 === 0) { let b = null, d = 120; for (const id of PPXJOY) { const J = sh.vz.J[id]; if (!J) continue; const l = Math.hypot(J.X - m.x, J.Z - m.z); if (l < d) { d = l; b = J } }
      if (b !== this.J) { this.yop(); this.J = b; if (b) { const c = this.car ||= { m: uaz(), L: UAZ[0], W: UAZ[1] }; [c.x, c.z] = b.k(b.e.c - 1.15, -86); c.a = b.a; c.v = 0; c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.a; sh.D.scene.add(c.m); milt(c.m, 0, 0) } }
      if (b && !sh.yur.some(c => c.ppx)) { const e = b.e, u = b.u + b.d * 20, l0 = e.c + (b.c > 13 ? 2.4 : 4.6), y = Math.random() < .5 ? 1 : -1, [x0, z0] = joyla(e, u, b.d * l0); if (Math.hypot(x0 - m.x, z0 - m.z) < 80) this.L = [18, 9, 15].filter(w => w !== sh.kim && !sh.yur.some(c => c.P.i === w)).slice(0, 2).map((w, i) => { const P = sh.D.person(w), l = b.d * (l0 + i * .95), [x, z] = joyla(e, u, l), c = { P, k: 1, ppx: 1, o: true, e, s: b.d, u, l, l0: l, x, z, y, v: .95, f: 0, ry: 0, sal: 0 }; sh.yur.push(c); return c }) } }
    const [a, c] = this.L; for (const q of this.L) if (q.P.b && !q.P.kiy && sh.yur.includes(q)) forma_(q.P, 'ppx'); if (a && c) { if (c.y !== a.y) c.y = a.y; { const g = this.J ? a.u - this.J.u - this.J.d * 20 : 0; if (Math.abs(g) > 45 && g * a.y > 0) a.y *= -1 } if (a.sal > 0 || c.sal > 0) a.sal = c.sal = Math.max(a.sal, c.sal); c.v = .95 + Math.max(-.3, Math.min(.3, (a.u - c.u) * a.y)) }
  }
  gap() { this.n = ((this.n ?? -1) + 1) % PPXGAP.length; return ['PPX xodimi', PPXGAP[this.n]] }
}
