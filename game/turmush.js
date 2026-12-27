// Turmush: quvvat va sog'liq, mehmonxonada dam olish, TashMI da davolanish
import * as T from './vendor/three.module.min.js'
import { XONA, BAL } from './xona.js'
import { forma_ } from './kiyim.js'
import { metr } from './navi.js'
import { ESHIK, ZALODAM, taom } from './oshmarkazi.js'
import { tezYordam, milt } from './patrul.js'
const PI = Math.PI, HP = PI / 2, $ = i => document.getElementById(i), som = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' so‘m'
const DAM = 50 // bir joyda turib dam olganda shu foizgacha tiklanadi
export const XONAPUL = 60000, DAVOPUL = 40000
// Besh Qozon taomnomasi: [nomi, narxi, quvvat, sog'liq, ko'rinishi]
const OSHLAR = [['To‘y oshi', 38000, 100, 15, 0], ['Choyxona oshi', 38000, 100, 15, 1], ['Zig‘ir osh', 42000, 100, 25, 2], ['Salat va non', 12000, 40, 8, 3]]
export class Turmush {
  constructor(sh) { this.sh = sh; const s = sh.D.save; this.h = s.hol ||= { k: 85, s: 100 }; this.x = null; this.geo = {}; $('quvOl').onclick = () => this.toldir() }
  get past() { return this.h.k < 12 || this.h.s < 30 }
  qosh(k, s = 0) { const h = this.h; h.k = Math.max(0, Math.min(100, h.k + k)); h.s = Math.max(10, Math.min(100, h.s + s)) }
  yop() { if (this.x) this.chiq(true); this.tz?.removeFromParent(); this.tz = null }
  // shahardagi har kadr
  kadr(dt) {
    const sh = this.sh, m = sh.men, h = this.h; const tin = !m.tr && !sh.tepada && m.v < .2; this.tin = tin ? (this.tin || 0) + dt : 0; if (this.tin > 3 && h.k < DAM) { this.qosh(dt * .7); if (!this.aytdi) { this.aytdi = 1; sh.D.note(`Nafas rostlayapsiz: bir joyda tursangiz, quvvat ${DAM}% gacha tiklanadi`, 5) } } else this.qosh(-dt * (tin ? 0 : m.tr ? .012 : m.v > 3 ? .14 : .03)); if (h.k <= 0) this.qosh(0, -dt * .15)
    if (h.k < 20 && !this.ak) { this.ak = 1; this.sora = 1 } else if (h.k > 30) this.ak = 0; if (h.s < 45 && !this.as) { this.as = 1; sh.D.note('Mazangiz yo‘q. TashMI ga borib shifokorga ko‘rining', 6) } else if (h.s > 60) this.as = 0
    // quvvat tugay deganda ro'yxat o'zi ochiladi (haydayotganda - to'xtaganda)
    if (this.sora && $('dokon').hidden && !sh.tepada && sh.yh.hol !== 'quv' && sh.yh.hol !== 'karta' && (!m.tr || Math.abs(m.tr.v) < .3)) { this.sora = 0; this.toldir() }
    if (sh.sek % 15 === 0) { $('quvOl').hidden = h.k >= 35 || !!sh.nishon?.quv; $('hK').style.width = h.k + '%'; $('hS').style.width = h.s + '%'; $('hK').className = h.k < 20 ? 'oz' : ''; $('hS').className = h.s < 45 ? 'oz' : ''
      const t = this.tt ||= sh.L.find(q => q.J?.id === 'tashmi'); if (t?.m && !this.tz) { this.tz = tezYordam(); { const [x, z] = t.J.w(TEZ[0], TEZ[1]); this.tz.position.set(x, .15, z) } this.tz.rotation.y = TEZ[2] + t.J.a; sh.D.scene.add(this.tz) } else if (!t?.m && this.tz) { this.tz.removeFromParent(); this.tz = null } } if (this.tz) milt(this.tz, sh.now, .7)
  }
  imkon() { const m = this.sh.men, J = this.sh.vz.J; if (m.tr) return null; const yaq = (j, x, z, r) => { if (!j) return false; const [a, b] = j.w(x, z); return Math.hypot(m.x - a, m.z - b) < r }; if (yaq(J.xiyobon, 117.5, -16, 5.5)) return { t: 'Mehmonxonaga kirish', f: () => this.qabul('mehmon') }; if (yaq(J.tashmi, 51.5, -20, 4.6)) return { t: 'Klinikaga kirish', f: () => this.qabul('shifokor') }; if (yaq(J.beshqozon, ...ESHIK, 3.6)) return { t: 'Osh markaziga kirish', q: 'Osh yeyish', f: () => this.kir('osh') }; return null }
  // quvvat to'ldirsa bo'ladigan eng yaqin joylar; tanlanganiga navigator olib boradi
  toldir() { const sh = this.sh, h = this.h, nv = sh.nv, s = sh.D.save, X = sh.vz.J.xiyobon, v = sh.men.tr, L = [...sh.vz.yegulik().map(q => { const p = sh.vz.nuqta(q.id, q.dz); return { ...q, cx: p.x, cz: p.z } }), { cx: X.w(116.5, -16)[0], cz: X.w(116.5, -16)[1], nom: '“O‘zbekiston” mehmonxonasi', dam: 1 }, { cx: sh.vz.J.beshqozon.w(...ESHIK)[0], cz: sh.vz.J.beshqozon.w(...ESHIK)[1], nom: 'Besh Qozon osh markazi' }].map(q => ({ ...q, quv: 1, d: nv.uzoq(q.cx, q.cz) })).sort((a, b) => a.d - b.d), T_ = L.slice(0, 4), H = L.find(q => q.dam); if (!T_.includes(H)) T_[3] = H; this.sora = 0
    this.karta(h.k < 20 ? 'Quvvatingiz tugayapti' : 'Quvvatni to‘ldirish', 'Yaqin joylardan birini tanlang, navigator yo‘l ko‘rsatadi. Bir piyola choy hamma rastada bepul. Bir joyda turib nafas rostlasangiz ham, quvvat asta tiklanadi.', `Quvvat: ${Math.round(h.k)}%. Hamyonda: ${som(s.pul)}`, [...s.somsa ? [[`Xaltadagi somsani yeyish, +40%`, `${s.somsa} ta`, () => { s.somsa--; this.qosh(40, 2); sh.vz.quv = 120; sh.D.store(); sh.D.snd.fx('good'); this.yopK(); sh.D.note('Somsa: quvvat +40%', 4) }, 1]] : [], ...T_.map((q, i) => [q.dam ? `Mehmonxonada uyqu, ${som(XONAPUL)}` : q.nom, metr(q.d), () => { this.yopK(); sh.nishon = q; nv.tozala(); $('quvOl').hidden = true; sh.D.note(`Yo‘l ko‘rsatilyapti: ${q.nom}`, 4) }, !i && !s.somsa])]); this.tanlov = 1 }
  // ---------------- karta
  karta(nom, gap, pul, T_, yon) { const sh = this.sh; this.tanlov = 0; sh.K = {}; sh.jx = sh.jy = 0; $('say').hidden = true; $('dNom').textContent = nom; $('dGap').textContent = gap; $('dPul').textContent = pul; const L = $('dMol'); L.textContent = ''; for (const [t, n, f, asosiy] of T_) { const b = document.createElement('button'), x = document.createElement('span'), y = document.createElement('b'); b.type = 'button'; if (asosiy) b.className = 'ol'; x.textContent = t; y.textContent = n || ''; b.append(x, y); b.disabled = !f; b.onclick = f; L.append(b) } $('dokon').classList.toggle('yon', !!yon); sh.vz.karT = null; $('dYop').hidden = !!yon; $('dokon').hidden = false; (L.querySelector('.ol:not(:disabled)') || L.querySelector('button:not(:disabled)') || $('dYop')).focus() }
  yopK() { $('dokon').hidden = true; $('dYop').hidden = false; document.activeElement?.blur() }
  qabul(n) { const s = this.sh.D.save, h = this.h; if (n === 'mehmon') return this.karta('“O‘zbekiston” mehmonxonasi', 'Xush kelibsiz! Derazasi Amir Temur xiyoboniga qaragan xona bo‘sh. Yaxshilab uxlasangiz, quvvatingiz to‘ladi.', `Quvvat: ${Math.round(h.k)}%. Hamyonda: ${som(s.pul)}`, [['Xona olish', som(XONAPUL), s.pul < XONAPUL ? null : () => { s.pul -= XONAPUL; this.sh.D.store(); this.kir('mehmon') }, 1]]); this.karta('TashMI klinikasi', 'Assalomu alaykum! Shifokor qabuli bepul, davolanish narxini shifokor aytadi.', `Sog‘liq: ${Math.round(h.s)}%. Hamyonda: ${som(s.pul)}`, [['Shifokorga kirish', '', () => this.kir('shifokor'), 1]]) }
  // ---------------- xonaga kirish va chiqish
  kir(n) {
    const sh = this.sh, D = sh.D; this.yopK(); D.snd.fx('door'); sh.qora(() => { const X = XONA[n], G = this.geo[n] ||= X.qur(n === 'mehmon' ? this.manzara() : null).make(false); G.position.set(sh.men.x, BAL, sh.men.z); D.scene.add(G); this.x = { n, X, G, t: 0, hol: 'keldi', sun: D.sun.intensity }; sh.P.kk0 = 1
      if (n === 'shifokor') { this.x.D = D.person([8, 2, 6].find(w => w !== sh.kim)); this.x.D.st = 0 } if (n === 'osh') this.x.O = ZALODAM.filter(q => q[0] !== sh.kim).slice(0, D.TEL ? 2 : 4).map(([w, x, z, a, tur]) => { const P = D.person(w); P.g.position.set(sh.men.x + x, BAL, sh.men.z + z); P.g.rotation.set(0, a, 0); return { P, tur } })
      this.menyu(); $('shud').classList.add('ichki') })
  }
  // derazadan ko'rinadigan manzara: shaharning o'zi suratga olinadi
  manzara() { const [c] = [document.createElement('canvas')]; c.width = 640; c.height = 448; const g = c.getContext('2d'), sh = this.sh, J = sh.vz.J.xiyobon; const [ax, az] = J.w(105, -16), [bx, bz] = J.w(50, -10), u = this.sh.D.surat?.([ax, 36, az], [bx, 16, bz], 640, 448); if (u) g.drawImage(u, 0, 0); else { g.fillStyle = '#bcd6e2'; g.fillRect(0, 0, 640, 448) } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshBasicMaterial({ map: t }) }
  menyu() {
    const h = this.h, s = this.sh.D.save, x = this.x; if (x.n === 'mehmon') return this.karta('Xona 1204', x.uxladi ? 'Xayrli tong! Yaxshi dam oldingiz. Yangi kun, yangi yo‘llar.' : 'Choy damlangan, to‘shak yozilgan. Derazadan xiyobon ko‘rinadi.', `Quvvat: ${Math.round(h.k)}%. Sog‘liq: ${Math.round(h.s)}%`, [...x.uxladi ? [] : [['Uxlab dam olish', '', () => this.uxla(), 1]], ['Ko‘chaga chiqish', '', () => this.chiq(), x.uxladi]], 1)
    if (x.n === 'osh') return this.karta('Besh Qozon', x.yedi ? 'Osh bo‘lsin! Yana biror narsa keltiraymi?' : 'Xush kelibsiz! Osh hozirgina suzildi. Qaysi biridan keltiray? Ko‘k choy bizdan.', `Quvvat: ${Math.round(h.k)}%. Hamyonda: ${som(s.pul)}`, [...OSHLAR.map((q, i) => [`${q[0]}, +${q[2]}%`, som(q[1]), s.pul < q[1] ? null : () => this.ye(q), !i && !x.yedi]), ...x.choy ? [] : [['Bir piyola choy, +15%', 'bepul', () => { x.choy = 1; this.ye(['Ko‘k choy', 0, 15, 2]) }]], ['Ko‘chaga chiqish', '', () => this.chiq(), x.yedi]], 1)
    const soz = h.s > 92, G = x.boldi ? 'Tayyor! Ukolni ham, dorini ham oldingiz. Endi bemalol yuravering.' : soz ? 'Ko‘rik yaxshi: yurak ham, bosim ham joyida. Davolanishga hojat yo‘q.' : sh_avariya(this) ? 'Avariyadan keyin boshingiz biroz lat yebdi. Ukol qilib, bir oz yotqizamiz, o‘tib ketadi.' : h.k < 25 ? 'Rosa charchabsiz, bosimingiz tushibdi. Vitamin va tomchi dori buyuraman.' : 'Biroz shamollabsiz. Dori beraman, ertagayoq oyoqqa turasiz.', t = Math.min(DAVOPUL, s.pul)
    this.karta('Shifokor', G, `Sog‘liq: ${Math.round(h.s)}%. Hamyonda: ${som(s.pul)}`, [...x.boldi || soz ? [] : [['Davolanish', t ? som(t) : 'bepul', () => this.davola(t), 1]], ['Rahmat, xayr', '', () => this.chiq(), x.boldi || soz]], 1)
  }
  uxla() { const x = this.x; this.yopK(); x.hol = 'uyqu'; x.t = 0 }
  ye(q) { const x = this.x, sh = this.sh, s = sh.D.save; s.pul -= q[1]; sh.D.store(); this.yopK(); x.hol = 'ovqat'; x.t = 0; x.q = q; x.T?.removeFromParent(); x.T = q[4] == null ? null : taom(q[4]); if (x.T) x.G.add(x.T); sh.D.snd.fx('door') }
  davola(t) { const x = this.x, s = this.sh.D.save; s.pul -= t; this.sh.D.store(); this.yopK(); x.hol = 'davo'; x.t = 0 }
  chiq(tez) { const sh = this.sh, D = sh.D, f = () => { const x = this.x; if (!x) return; x.G.removeFromParent(); if (x.D) sh.qoyib(x.D); for (const c of x.O || []) sh.qoyib(c.P); D.sun.intensity = x.sun; this.x = null; sh.cp = null; sh.P?.g.rotation.set(0, sh.men.a, 0); $('shud').classList.remove('ichki'); D.store() }; this.yopK(); if (tez) f(); else { D.snd.fx('door', 'yop'); sh.men.a += PI; sh.yaw = sh.men.a + PI; sh.qora(f) } }
  // xonadagi har kadr
  xonaKadr(dt) {
    const sh = this.sh, D = sh.D, x = this.x, P = sh.P, c = D.cam, t = sh.now, gx = x.G.position.x, gz = x.G.position.z, tik = innerHeight > innerWidth, [k, q] = tik ? x.X.tik : x.X.cam; x.t += dt; c.position.set(gx + k[0], BAL + k[1], gz + k[2]); c.lookAt(gx + q[0] + (tik ? 0 : .75), BAL + q[1], gz + q[2]); sh.atrof(c); P.g.visible = true; P.lod(false)
    const [ox, oz, oa] = x.X.orin; if (x.n === 'mehmon' && x.hol === 'uyqu') { const u = Math.min(1, x.t / 1.2); D.sun.intensity = x.sun * (1 - .85 * u); P.g.position.set(gx - 1.9, BAL + .74, gz - .62); P.g.rotation.set(-HP, 0, 0); P.pose(t, 0, 0); if (x.t > 4.2 && !x.ket) { x.ket = 1; sh.qora(() => { D.sun.intensity = x.sun; x.hol = 'keldi'; x.uxladi = 1; this.h.k = 100; this.qosh(0, 15); D.store(); D.snd.fx('good'); this.menyu(); $('hK').style.width = '100%' }) } }
    else if (x.n === 'osh') { for (const c of x.O) { c.P.g.visible = true; c.P.lod(true); c.P.jon(t, { otir: .47, tur: c.tur }) } P.g.position.set(gx + ox, BAL, gz + oz); P.g.rotation.set(0, oa, 0); P.jon(t, { otir: .47, tur: x.hol === 'ovqat' ? 'choy' : 'gap' })
      if (x.hol === 'ovqat' && x.t > (x.q[1] ? 7 : 4)) { x.hol = 'keldi'; x.yedi = 1; const [nom, narx, k, s] = x.q; this.qosh(k, s); if (narx > 20000) sh.vz.quv = 360; D.store(); D.snd.fx('good'); D.note(`${nom}: quvvat +${k}%, sog‘liq +${s}%`, 5); $('hK').style.width = this.h.k + '%'; $('hS').style.width = this.h.s + '%'; this.menyu() } }
    else if (x.n === 'mehmon') { P.g.position.set(gx + ox - .5, BAL, gz + oz); P.g.rotation.set(0, oa + .25, 0); P.jon(t, { otir: .6 }) } else { P.g.position.set(gx + ox, BAL, gz + oz); P.g.rotation.set(0, oa, 0); P.jon(t, { otir: .47 }) }
    if (x.D) { const S = x.D, [dx, dz, da] = x.X.dok; S.g.visible = true; S.lod(false); forma_(S, 'shifokor'); let X = dx, Z = dz, a = da, yur = 0; if (x.hol === 'davo') { const u = Math.min(1, x.t / .9), w = Math.max(0, Math.min(1, (x.t - 4) / .9)), e = u - w; X = dx + (ox - .62 - dx) * e; Z = dz + (oz - .1 - dz) * e; yur = u < 1 || w > 0 && w < 1 ? 1 : 0; a = Math.atan2(ox - X, oz - Z) } S.g.position.set(gx + X, BAL, gz + Z); S.g.rotation.set(0, a, 0); if (yur) S.pose(t, 1, x.t * 7); else S.jon(t, { tur: x.hol === 'davo' ? 'tanla' : 'gap' })
      if (x.hol === 'davo' && x.t > 5) { x.hol = 'keldi'; x.boldi = 1; this.h.s = 100; this.qosh(15); this.lat = 0; D.store(); D.snd.fx('good'); this.menyu() } }
  }
}
const sh_avariya = q => q.lat > 0
export const TEZ = [44, -31, 0] // tez yordam mashinasi o'rni
