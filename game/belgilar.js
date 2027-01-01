// Yo'l belgilari: surati, nomi va ma'nosi; ko'chalarda joylashuvi (haydovchining o'ng tomonida); yaqinlashganda o'rgatish va YPX xodimining savollari.
// Joylashuv qoidasi: chorraha oldida ustunlik belgisi va piyodalar o'tish joyi, undan oldin ogohlantiruvchi belgi; tezlik cheklovi belgidan keyingi chorrahagacha amal qiladi
import * as T from './vendor/three.module.min.js'
import { patch } from './real.js'
import { KOCHA, TUGUN, bosh, oxir, yonal, nuqta, ich } from './tarmoq.js'
export const TEZ = 60, SEKIN = 40 // shahar ichida va gavjum joy oldida, km/soat
const $ = i => document.getElementById(i), PI = Math.PI
const OD = (x, k, c = '#fff', y = 32) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><circle cy="-15" r="4.2"/><path d="M-5-9h10l3 13h-3.6l-1.6-6 2 20h-4l-1.6-12h-.4l-1.6 12h-4l2-20-1.6 6h-3.6z"/></g>`
const UCH = s => `<path d="M32 4L62 57H2z" fill="#d8232a" stroke="#d8232a" stroke-width="3" stroke-linejoin="round"/><path d="M32 15L53 52H11z" fill="#fff"/>${s}`, TAQ = s => `<circle cx="32" cy="32" r="30" fill="#d8232a"/><circle cx="32" cy="32" r="23" fill="#fff"/>${s}`, KOK = s => `<rect x="2" y="2" width="60" height="60" rx="5" fill="#1560bd" stroke="#fff" stroke-width="2"/>${s}`, DOIRA = s => `<circle cx="32" cy="32" r="30" fill="#1560bd" stroke="#fff" stroke-width="2"/>${s}`
const SON = n => TAQ(`<text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="26" fill="#15171a">${n}</text>`), YUR = '<path d="M10 52l4-5h36l4 5z" fill="#15171a"/>'
// id: [nomi, surati, ma'nosi]
export const BELGI = {
  bosh: ['Bosh yo‘l', '<path d="M32 2L62 32 32 62 2 32z" fill="#fff" stroke="#8a8f94" stroke-width="1.5" stroke-linejoin="round"/><path d="M32 12L52 32 32 52 12 32z" fill="#ffc400" stroke="#15171a" stroke-width="1"/>', 'Svetofor ishlamasa, bu yo‘ldagilar birinchi o‘tadi.'],
  yol: ['Yo‘l bering', '<path d="M2 7h60L32 60z" fill="#d8232a" stroke="#d8232a" stroke-width="3" stroke-linejoin="round"/><path d="M13 13.500h38L32 47z" fill="#fff"/>', 'Svetofor ishlamasa, kesishayotgan yo‘ldagilarni o‘tkazib yuborasiz.'],
  zebra: ['Piyodalar o‘tish joyi', KOK(`<path d="M32 9L56 52H8z" fill="#fff"/>${OD(32, .78, '#15171a', 33)}<path d="M15 50l4-7M24 50l2-5M40 50l-2-5M49 50l-4-7" stroke="#15171a" stroke-width="2.5"/>`), 'Sekinlang. Yo‘lni kesib o‘tayotgan piyodaga yo‘l bering.'],
  svet: ['Oldinda svetofor', UCH('<rect x="26" y="22" width="12" height="29" rx="4" fill="#15171a"/><circle cx="32" cy="28" r="3.4" fill="#ff2d22"/><circle cx="32" cy="36.5" r="3.4" fill="#ffc400"/><circle cx="32" cy="45" r="3.4" fill="#22c55e"/>'), 'Tezlikni kamaytiring, to‘xtashga tayyor turing.'],
  tram: ['Tramvay yo‘li bilan kesishuv', UCH('<rect x="22" y="26" width="20" height="20" rx="3" fill="#15171a"/><path d="M25 30h14v7H25z" fill="#fff"/><path d="M32 26l-5-5h10M21 50l3-4M43 50l-3-4" fill="none" stroke="#15171a" stroke-width="2"/>'), 'Oldinda relslar bor. Tramvayni o‘tkazib yuboring, izda to‘xtamang.'],
  bolalar: ['Bolalar', UCH(OD(26, .78, '#15171a', 36) + OD(39, .62, '#15171a', 39)), 'Bu yerda bolalar yo‘lga chiqib qolishi mumkin. Sekin yuring.'],
  tez60: [`Tezlik ${TEZ} km/soatgacha`, SON(TEZ), `${TEZ} km/soatdan tez yurib bo‘lmaydi. Keyingi chorrahagacha amal qiladi.`],
  tez40: [`Tezlik ${SEKIN} km/soatgacha`, SON(SEKIN), `Oldinda gavjum joy: ${SEKIN} km/soatdan oshirmang. Keyingi chorrahagacha amal qiladi.`],
  krug: ['Aylanma harakat', DOIRA('<g fill="none" stroke="#fff" stroke-width="5"><path d="M44 21a16 16 0 0 0-23-1"/><path d="M16 32a16 16 0 0 0 11 15"/><path d="M37 47a16 16 0 0 0 11-14"/></g><path d="M25 13l-10 9 12 3zM31 53l-9-10-2 11zM55 36l-7-11-6 10z" fill="#fff"/>'), 'Krugda soat miliga qarshi, o‘ngga burilib kiriladi.'],
  toxta: ['To‘xtash taqiqlangan', '<circle cx="32" cy="32" r="30" fill="#d8232a"/><circle cx="32" cy="32" r="23.5" fill="#1560bd"/><path d="M15 15l34 34M49 15L15 49" stroke="#d8232a" stroke-width="6"/>', 'Bu yerda bir zumga ham to‘xtab bo‘lmaydi.'],
  yolka: ['Piyodalar yo‘lkasi', DOIRA(OD(24, 1) + OD(42, .74)), 'Faqat piyodalar uchun. Mashinada kirilmaydi.'],
  // quyidagilar ustunda turmaydi: qoida buzilganda ko'rsatiladi
  qizil: ['Svetoforning qizil chirog‘i', '<rect x="19" y="3" width="26" height="58" rx="7" fill="#22262b" stroke="#fff" stroke-width="2.5"/><circle cx="32" cy="14" r="7.5" fill="#ff2d22"/><circle cx="32" cy="32" r="7.5" fill="#5a4a1e"/><circle cx="32" cy="50" r="7.5" fill="#1f4a2e"/>'],
  qarshi: ['Yo‘lning o‘rta chizig‘i', '<path d="M17 4h30l14 56H3z" fill="#4a4f55"/><path d="M30.5 4h3l1.5 56h-6z" fill="#fff"/><path d="M45 54V30M39.5 36l5.5-8 5.5 8" fill="none" stroke="#5be08a" stroke-width="4"/><path d="M13 36l10 14M23 36L13 50" stroke="#ff4a40" stroke-width="4"/>'],
  urish: ['Oraliq masofa', TAQ('<path d="M11 37v-7h3l2-5h6l2 5h2v7zM38 37v-7h3l2-5h6l2 5h2v7z" fill="#15171a"/><path d="M28 33h8M30 30.500L27.5 33l2.5 2.500M34 30.500l2.5 2.5-2.5 2.5" fill="none" stroke="#d8232a" stroke-width="1.8"/>')]
}
export const ORGAN = Object.keys(BELGI).filter(k => BELGI[k][2])
// haydab ketayotganda o'qiladigan qisqa izoh
const QISQA = { bosh: 'Svetofor o‘chsa, siz birinchi o‘tasiz', yol: 'Svetofor o‘chsa, boshqalarni o‘tkazing', zebra: 'Piyodaga yo‘l bering', svet: 'Sekinlang, to‘xtashga tayyor turing', tram: 'Tramvayni o‘tkazib yuboring', bolalar: 'Sekin yuring, bola chiqishi mumkin', tez60: 'Keyingi chorrahagacha', tez40: 'Keyingi chorrahagacha', krug: 'O‘ngga burilib kiriladi', toxta: 'Bir zumga ham to‘xtamang', yolka: 'Mashinada kirilmaydi' }
// ---------------- barcha belgilar bitta rasmda: 8 x 2 katak. 11-14: orqa tomoni (kulrang doira, uchburchak, teskari uchburchak, romb), 15: ustun va kvadratning orqasi
const ORQA = ['<circle cx="32" cy="32" r="30" fill="#8b9196"/>', '<path d="M32 4L62 57H2z" fill="#8b9196"/>', '<path d="M2 7h60L32 60z" fill="#8b9196"/>', '<path d="M32 2L62 32 32 62 2 32z" fill="#8b9196"/>', '<rect width="64" height="64" fill="#8b9196"/>'], ORQ = { bosh: 14, yol: 13, zebra: 15, svet: 12, tram: 12, bolalar: 12 }
let MAT; const mat = () => {
  if (MAT) return MAT; const K = 192, S = [...ORGAN.map(k => BELGI[k][1]), ...ORQA], c = document.createElement('canvas'); c.width = K * 8; c.height = K * 2; const t = new T.CanvasTexture(c), im = new Image(); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8
  im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.needsUpdate = true }
  im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${K * 8}" height="${K * 2}" viewBox="0 0 512 128">${S.map((s, i) => `<svg x="${i % 8 * 64}" y="${(i >> 3) * 64}" width="64" height="64" viewBox="0 0 64 64">${s}</svg>`).join('')}</svg>`)
  return MAT = patch(new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: .14, roughness: .55, alphaTest: .5 })) || MAT
}
// ---------------- joylashuv: { x, z, a - haydovchining yo'nalishi, e, d, u, t: [yuqoridagi, pastdagi] }
const GAVJUM = { eskijova: 'bolalar', sirk: 'bolalar', vokzal: 0, chorsu: 0 }, TOXTA = ['mustaqil', 'navoiy'], YOLKA = ['sayil', 'eskijova', 'sobor']
function joylar(J, X) {
  const L = [], qoy = (e, d, u, t, o = .6) => { const a = bosh(e, d), b = oxir(e, d); if ((u - a) * d < 2 || (b - u) * d < -4) return; if (L.some(q => q.e === e && q.d === d && Math.abs(q.u - u) < 9)) return; const [x, z] = nuqta(e, d, u, e.c + o); L.push({ x, z, a: yonal(e, d), e, d, u, t }) }
  for (const e of KOCHA) for (const d of [1, -1]) {
    const N = d > 0 ? e.b : e.a, M = d > 0 ? e.a : e.b, B = oxir(e, d), A = bosh(e, d), uz = (B - A) * d, q = N.E.find(q => q.e === e)
    if (N.svet) { qoy(e, d, B - d * 2.5, [q.f ? 'yol' : 'bosh', 'zebra']); if (!e.rel && N.E.some(p => p.e.rel)) { if (uz > 75) qoy(e, d, B - d * 34, ['tram']) } else if (uz > 150) qoy(e, d, B - d * 48, ['svet']) }
    if (M.E.length > 1 && uz > 170 && (e.id + (d > 0)) % 2 === 0) qoy(e, d, A + d * 14, ['tez60'])
  }
  for (const id in GAVJUM) { const j = J[id]; if (j?.e) for (const d of [1, -1]) { const A = bosh(j.e, d), u = d > 0 ? Math.max(A + 8, j.u - 75) : Math.min(A - 8, j.u + 75); for (let i = L.length; i--;) if (L[i].e === j.e && L[i].d === d && (L[i].t[0] === 'tez60' || Math.abs(L[i].u - u) < 10)) L.splice(i, 1); qoy(j.e, d, u, GAVJUM[id] ? [GAVJUM[id], 'tez40'] : ['tez40']) } }
  for (const id of TOXTA) { const j = J[id]; if (j?.e) qoy(j.e, j.d, j.u - j.d * 20, ['toxta']) }
  for (const id of YOLKA) { const j = J[id]; if (j?.e) qoy(j.e, j.d, j.u - j.d * 32, ['yolka'], 2.2) }
  { const [x, z] = X.k(X.e.c + .6, 52); L.push({ x, z, a: X.a, e: X.e, d: X.d, u: ich(X.e, x, z)[0], t: ['krug'] }) }
  return L
}
export class Belgilar {
  constructor(sh, X) {
    this.sh = sh; this.s = sh.D.save.belgi ||= []; this.L = joylar(sh.vz.J, X); this.g = new T.Group(); this.hud_ = 0; this.t = 0
    // ustun to'siq bo'ladi: odam ham, mashina ham ichidan o'tmaydi
    for (const q of this.L) for (const n of new Set([-.3, .3].flatMap(i => [-.3, .3].map(j => Math.floor((q.x + i) / 40) * 1000 + Math.floor((q.z + j) / 40))))) { sh.kat.has(n) || sh.kat.set(n, []); sh.kat.get(n).push([q.x, q.z, .5, .5, 1, 0]) }
    const B = new Map(); for (const q of this.L) { const k = Math.floor(q.x / 260) + ',' + Math.floor(q.z / 260); B.has(k) ? B.get(k).push(q) : B.set(k, [q]) } for (const A of B.values()) this.g.add(this.qur(A));
  }
  qur(A) {
    const P = [], N = [], U = [], O = new T.Object3D(), v = new T.Vector3(), n = new T.Vector3(), [ox, oz] = [A[0].x, A[0].z]; O.rotation.order = 'YXZ'
    const qosh = (g, q, lx, y, lz, ry, i, s = 1) => { O.position.set(q.x - ox + lx * Math.cos(q.a) + lz * Math.sin(q.a), y, q.z - oz - lx * Math.sin(q.a) + lz * Math.cos(q.a)); O.rotation.set(0, q.a + ry, 0); O.scale.setScalar(s); O.updateMatrix(); const G = g.index ? g.toNonIndexed() : g, p = G.attributes.position, m = G.attributes.normal, u = G.attributes.uv; for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(O.matrix); n.fromBufferAttribute(m, k).transformDirection(O.matrix); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); const e = i === 15 ? .3 : .02; U.push((i % 8 + e + u.getX(k) * (1 - 2 * e)) / 8, 1 - ((i >> 3) + e + (1 - u.getY(k)) * (1 - 2 * e)) / 2) } }
    const plita = new T.PlaneGeometry(.95, .95)
    for (const q of A) { const h = q.t.length > 1 ? 3.95 : 3.05; qosh(new T.CylinderGeometry(.035, .035, h, 6, 1, true), q, 0, h / 2, 0, 0, 15); q.t.forEach((t, i) => { const y = h - .45 - i * 1.02, k = ORGAN.indexOf(t); qosh(plita, q, 0, y, .045, 0, k); qosh(plita, q, 0, y, .04, PI, ORQ[t] || 11) }) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeBoundingSphere(); g.boundingSphere.radius += 25; const m = new T.Mesh(g, mat()); m.position.set(ox, 0, oz); m.castShadow = !this.sh.D.TEL; m.R = g.boundingSphere.radius; m.C = g.boundingSphere.center.clone().add(m.position); return m
  }
  // shu joyda ruxsat etilgan tezlik: gavjum joy belgisidan keyingi chorrahagacha 40, boshqa joyda 60
  chek(e, d, u) { return this.L.some(q => q.e === e && q.d === d && (u - q.u) * d > 0 && q.t.includes('tez40')) ? SEKIN : TEZ }
  // yaqinlashayotgan, hali o'rganilmagan belgi
  kadr(dt) {
    const sh = this.sh, m = sh.men; if (sh.sek % 20 === 0) { const c = sh.D.cam.position; for (const k of this.g.children) k.visible = Math.hypot(k.C.x - c.x, k.C.z - c.z) < k.R + (sh.D.TEL ? 130 : 190) }
    if (this.t > 0) this.t -= dt; if (sh.sek % 10 || this.t > 0 || sh.tepada || sh.yh.bt > 0 || m.tr?.yl || this.s.length >= ORGAN.length || !$('dokon').hidden) return
    const v = m.tr, a = v ? v.a : 0, fx = -Math.sin(a), fz = -Math.cos(a)
    for (const q of this.L) { const dx = q.x - m.x, dz = q.z - m.z; if (Math.abs(dx) > 34 || Math.abs(dz) > 34) continue; const t = q.t.find(t => !this.s.includes(t)); if (!t) continue
      if (v) { const o = dx * fx + dz * fz; if (Math.cos(q.a - a) < .8 || o < 5 || o > 32 || Math.abs(dx * fz - dz * fx) > 15) continue } else if (Math.hypot(dx, dz) > 4) continue
      this.s.push(t); sh.D.store(); this.t = 9; sh.yh.belgi(t, QISQA[t], `Yangi belgi ${this.s.length}/${ORGAN.length}`, 6); return }
  }
  // ---------------- YPX xodimining savoli: belgi surati va uchta javob bitta ixcham kartada; to'g'ri javob yashil, xatosi qizil bo'yaladi
  savol() {
    const sh = this.sh, s = sh.D.save, B = s.bsin ||= [], Q = ORGAN.filter(k => !B.includes(k) && k !== this.oxS), H = Q.length ? Q : ORGAN.filter(k => k !== this.oxS), k = this.oxS = H[Math.random() * H.length | 0], yangi = !B.includes(k)
    const J = [k, ...ORGAN.filter(q => q !== k && q.slice(0, 3) !== k.slice(0, 3)).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5), L = $('dMol'), el = (t, c, x, O) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; (O || L).append(e); return e }
    sh.K = {}; sh.jx = sh.jy = 0; $('say').hidden = true; sh.yh.belgi(); for (const i of ['dNom', 'dGap', 'dPul']) $(i).textContent = ''; L.textContent = ''
    const b = el('div', 'bsav'); b.innerHTML = `<svg viewBox="0 0 64 64" role="img" aria-label="Yo‘l belgisi">${BELGI[k][1]}</svg>`; const m = el('div', '', '', b), sar = el('b', '', 'Bu qaysi belgi?', m), iz = el('span', '', yangi ? `To‘g‘ri javob: +${MUKOFOT / 1000} 000 so‘m` : 'Takrorlash', m), hs = el('small', '', `${B.length}/${ORGAN.length}`, b); m.setAttribute('role', 'status')
    const T_ = J.map(j => { const q = el('button', 'bjav', BELGI[j][0]); q.type = 'button'; q.onclick = () => { const ok = j === k; if (ok && yangi) { B.push(k); s.pul += MUKOFOT } if (ok && !this.s.includes(k)) this.s.push(k); sh.D.store(); sh.D.snd.fx(ok ? 'good' : 'bad'); sar.textContent = ok ? yangi ? `To‘g‘ri! +${MUKOFOT / 1000} 000 so‘m` : 'To‘g‘ri!' : 'Unday emas'; iz.textContent = BELGI[k][2]; hs.textContent = `${B.length}/${ORGAN.length}`; for (const t of T_) { t.disabled = true; if (t === q && !ok) t.classList.add('xato') } T_[J.indexOf(k)].classList.add('togri'); key.textContent = 'Keyingisi'; key.focus() }; return q })
    const r = el('div', 'bqat'), yop = el('button', '', 'Yopish', r), key = el('button', '', 'Boshqasi', r); yop.type = key.type = 'button'; yop.onclick = () => $('dYop').click(); key.onclick = () => this.savol()
    $('dYop').hidden = false; $('dokon').classList.add('yon'); sh.vz.karT = null; $('dokon').hidden = false; L.tabIndex = -1; L.style.outline = 'none'; L.focus({ preventScroll: true })
  }
}
const MUKOFOT = 3000
