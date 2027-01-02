// Birga o'ynash: boshqa o'yinchilar shaharda va xaritada ko'rinadi, tayyor iboralar bilan chaqirishadi, bir-birining mashinasiga o'tiradi.
// Server - server/worker.js. U bor saytdagina yoqiladi. Yuboriladigan narsa: taxallus, qahramon va o'yindagi joy. Erkin yozishma faqat do'stlar xonasida (havola bilan): o'yinni bolalar ham o'ynaydi, umumiy shaharda begonalar yoza olmaydi.
import * as T from './vendor/three.module.min.js'
import { toldir, kiygiz, BUYUM } from './obraz.js'
import { KIYIM, kiydir } from './kiyim.js'
import { MODEL, mashina, olcham } from './mashina.js'
const $ = i => document.getElementById(i), PI = Math.PI, TAU = PI * 2, burch = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a }, el = (t, k, m) => { const e = document.createElement(t); if (k) e.className = k; if (m != null) e.textContent = m; if (t === 'button') e.type = 'button'; return e }
export const tozaIsm = s => s.replace(/[^\p{L}\p{N} '‘’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14)
// server bor saytda ws manzili, bo'lmasa ''. Menyu ham, shahar ham shuni kutadi
let srv; export const server = () => srv ||= (async () => { const u = globalThis.__birga || (/githack|claude|^file/.test(location.origin) ? '' : location.origin + '/birga'); if (!u) return ''; try { return (await (await fetch(u, { cache: 'no-store' })).json())?.bor === 1 ? u.replace(/^http/, 'ws') : '' } catch { return '' } })()
export const xonaKodi = () => { const x = new URLSearchParams(location.search).get('xona'); return /^[a-z0-9]{6,12}$/.test(x || '') ? x : '' }
export const IBORA = ['Assalomu alaykum!', 'Yuring, birga aylanamiz', 'Choyga boramizmi?', 'Mashinamga o‘tiring', 'Meni kuting', 'Shu yerda tushaman', 'Qoyil!', 'Rahmat!', 'Xayr, ko‘rishguncha']
const KATTA = new Set(['bus', 'tatra', 'ktm', 'sariq', 'krem', 'vario', 'oq', 'trol', 'ziu']), TELDA = 6, KOMPDA = 14
export class Birga {
  constructor(sh, { QAHRAMON, TRAMNO, TROLNO }) {
    this.sh = sh; this.Q = QAHRAMON; this.RNO = TRAMNO; this.SNO = TROLNO; this.L = new Map(); this.holat = 'yoq'; this.yashirin = new Set()
    this.dost = xonaKodi()
    $('brB').onclick = () => this.oyna(); $('brGap').onclick = () => this.dost ? this.suhbat($('suh').hidden) : this.iboralar(); this.suhYasa(); $('kBir').onclick = () => { sh.xarita(false); this.oyna() }
    server().then(u => { if (u) { this.manzil = u; this.tugma() } })
  }
  get son() { return this.L.size }
  tugma() { const b = !!this.manzil; if (this.holat !== 'bor' || !this.son) $('suh').hidden = true; $('brB').hidden = !b; $('kBir').hidden = !b; $('brGap').hidden = this.holat !== 'bor' || !this.son; $('brS').textContent = this.holat === 'bor' ? this.son + 1 : ''; $('brB').classList.toggle('bor', this.holat === 'bor'); $('kBir').textContent = this.holat === 'bor' ? `O‘yinchilar: ${this.son + 1}` : 'Birga o‘ynash' }
  // ---------------- aloqa
  och() { if (this.manzil && this.sh.D.save.birga?.ha) this.ulan() }
  ulan(n = 1) {
    if (this.ws) return; this.holat = 'kut'; clearTimeout(this.qt); const ws = this.ws = new WebSocket(`${this.manzil}?xona=${this.dost || n}`), sh = this.sh; let tola = 0; this.tugma()
    ws.onopen = () => { this.trK = null; ws.send(JSON.stringify({ t: 'k', ism: sh.D.save.ism || this.nomi(), q: sh.kim, k: sh.vz.kiyim() })) }
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data) } catch { return } if (m?.t === 'tola') { tola = 1; return } this.keldi(m) }
    ws.onclose = () => { if (this.ws !== ws) return; this.ws = null; this.tozala(); if (tola) { if (!this.dost && n < 9) return this.ulan(n + 1); this.holat = 'yoq'; sh.D.note(this.dost ? 'Bu xona to‘la' : 'Hamma xonalar to‘la. Birozdan keyin kiring', 5); return this.tugma() } const ha = sh.D.save.birga?.ha && sh.P; this.holat = ha ? 'kut' : 'yoq'; this.tugma(); if (ha) this.qt = setTimeout(() => this.ulan(n), this.kutish = Math.min(60000, (this.kutish || 1500) * 2)) }
  }
  uz() { clearTimeout(this.qt); const w = this.ws; this.ws = null; w?.close(); this.holat = 'yoq'; this.tozala(); this.tugma() }
  yop() { this.uz() }
  yubor(m) { if (this.ws?.readyState === 1 && this.holat === 'bor') this.ws.send(JSON.stringify(m)) }
  nomi() { return this.Q.find(q => q[0] === this.sh.kim)?.[1] || 'Mehmon' }
  tozala() { for (const o of this.L.values()) this.olib(o); this.L.clear() }
  keldi(m) {
    const sh = this.sh; if (!m || typeof m !== 'object') return
    if (m.t === 'bor') { this.men = m.id; this.holat = 'bor'; this.kutish = 0; this.oxP = null; this.tozala(); for (const o of m.L || []) this.qosh(o); sh.D.note(this.son ? `Shaharda yana ${this.son} o‘yinchi bor` : 'Hozircha yolg‘izsiz. Do‘stingizni chaqiring', 5); return this.tugma() }
    if (m.t === 'ol') { const o = this.qosh(m); if (o) sh.D.note(`${o.ism} shaharga keldi`, 3); return this.tugma() }
    const o = this.L.get(m.id); if (!o) return
    if (m.t === 'ket') { if (sh.men.tr === o.v && o.v) sh.tush(); if (sh.nishon?.bir === o.id) { sh.nishon = null; sh.nv.tozala() } this.olib(o); this.L.delete(o.id); return this.tugma() }
    if (m.t === 'p') return this.joy(o, m.p); if (m.t === 't') return this.ulov(o, m.tr)
    if (m.t === 'y' && this.dost && typeof m.y === 'string' && !this.yashirin.has(o.id)) { o.gap = m.y.slice(0, 160); o.gT = sh.now + 8; this.yozuv(o); this.yozdi(o.ism, o.gap); if ($('suh').hidden) { sh.D.note(`${o.ism}: ${o.gap}`, 6); $('brGap').classList.add('yangi') } return sh.D.snd.fx('good') }
    if (m.t === 'g' && IBORA[m.i] && !this.yashirin.has(o.id)) { o.gap = IBORA[m.i]; if (this.dost) this.yozdi(o.ism, o.gap); o.gT = sh.now + 5; o.sal = sh.now; this.yozuv(o); const d = o.p ? Math.hypot(o.p[0] - sh.men.x, o.p[1] - sh.men.z) : 1e9; if (m.sizga || d > 45) sh.D.note(`${o.ism}: ${o.gap}`, 5); sh.D.snd.fx('good') }
  }
  qosh(m) { if (typeof m?.id !== 'string' || m.id === this.men) return; const o = { id: m.id, ism: String(m.ism || 'Mehmon').slice(0, 14), q: this.Q.some(q => q[0] === m.q) ? m.q : this.Q[0][0], k: (Array.isArray(m.k) ? m.k : []).filter(i => Object.hasOwn(KIYIM, i) || Object.hasOwn(BUYUM, i)), x: 0, z: 0, y: 0, a: 0, f: 0, w: 0 }; this.L.set(o.id, o); if (m.tr) this.ulov(o, m.tr); if (m.p) this.joy(o, m.p); return o }
  joy(o, p) { if (!Array.isArray(p) || p.length !== 5 || !p.every(Number.isFinite)) return; const uz = !o.p || Math.hypot(p[0] - o.x, p[1] - o.z) > 30; o.p = p; o.pT = this.sh.now; if (uz) { [o.x, o.z, o.y, o.a] = p } }
  ulov(o, t) { const k = t?.id, ok = k && (Object.hasOwn(MODEL, k) || KATTA.has(k)); if (o.v && this.sh.men.tr === o.v) this.sh.tush(); this.ulovOl(o); o.tr = ok ? t : null; o.yo = !!t?.yo; this.odamOl(o) }
  // ---------------- ko'rinish
  odamOl(o) { if (o.P) { this.sh.qoyib(o.P); o.P = null } }
  ulovOl(o) { if (!o.v) return; o.v.m.removeFromParent(); if (o.v.m.userData.doors) this.sh.eshik(o.v, 0); if (o.slot) this.S?.delete(o.slot); o.slot = null; o.v = null }
  olib(o) { this.odamOl(o); this.ulovOl(o); if (o.s) { o.s.removeFromParent(); o.s.material.map.dispose(); o.s.material.dispose(); o.s = null } }
  ulovYasa(o) {
    const sh = this.sh, D = sh.D, { id, no } = o.tr; let m, L, W, H, tur, nom
    if (KATTA.has(id)) { const S = this.S ||= new Set(); let n = 0; while (S.has(id + n)) n++; if (n > 2) return; S.add(o.slot = id + n); tur = id === 'bus' ? 'avtobus' : id === 'trol' || id === 'ziu' ? 'trolleybus' : 'tram'; const t = tur === 'tram' ? this.RNO.find(q => +q[0] === no) || this.RNO[0] : this.SNO.find(q => q[0] === no) || this.SNO[0]; m = D.carOf(id, 0, tur === 'tram' ? [t[0], t[1], t[2], 'b' + n] : (tur === 'avtobus' ? 'MARKAZ' : `${t[0]}|${t[1]}|${t[2]}`.toUpperCase()) + ' '.repeat(n + 1)); const C = m.userData.C; L = C.L; W = C.W; H = C.H || 3.3; nom = tur === 'avtobus' ? 'Avtobus' : `${t[0]}-${tur === 'tram' ? 'tramvay' : tur}` }
    else { [L, W, H] = olcham(id); m = mashina(id, /^#[0-9a-f]{6}$/i.test(o.tr.r) ? o.tr.r : MODEL[id][3], 1); tur = 'mashina'; nom = MODEL[id][0] }
    o.v = { m, L, W, H, id, tur, nom: `${o.ism}: ${nom}`, x: o.x, z: o.z, y: o.y, a: o.a, v: 0, st: 0, bir: o, yl: 1 }; D.scene.add(m)
  }
  yozuv(o) { const c = o.c ||= Object.assign(document.createElement('canvas'), { width: 512, height: 148 }), g = c.getContext('2d'), gap = o.gT > this.sh.now && o.gap; g.clearRect(0, 0, 512, 148); g.textAlign = 'center'; g.textBaseline = 'middle'; const b = (m, y, F, f, r) => { g.font = `700 ${F}px "PT Sans",sans-serif`; while (F > 20 && g.measureText(m).width > 470) g.font = `700 ${--F}px "PT Sans",sans-serif`; const w = g.measureText(m).width + F; g.fillStyle = f; g.beginPath(); g.roundRect(256 - w / 2, y - F * .8, w, F * 1.6, F * .45); g.fill(); g.fillStyle = r; g.fillText(m, 256, y + 2) }; if (gap) { const q = this.ikki(gap); q.length > 1 ? (b(q[0], 23, 28, '#fff8e8', '#2b1a24'), b(q[1], 64, 28, '#fff8e8', '#2b1a24')) : b(gap, 42, 42, '#fff8e8', '#2b1a24') } b(o.ism, 114, 36, '#1a73e8', '#fff'); if (!o.s) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; o.s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); o.s.center.set(.5, 0) } o.s.material.map.needsUpdate = true; o.gB = !!gap }
  kadr(dt) {
    if (this.holat !== 'bor') return; const sh = this.sh, D = sh.D, m = sh.men, t = sh.now; this.yuborish(dt); const Y = []
    for (const o of this.L.values()) if (o.p && !this.yashirin.has(o.id)) { o.d = Math.hypot(o.p[0] - m.x, o.p[1] - m.z); Y.push(o) } Y.sort((a, b) => a.d - b.d); const N = D.TEL ? TELDA : KOMPDA
    Y.forEach((o, i) => {
      const kor = o.d < (D.TEL ? 110 : 190) && i < N && !o.yo; if (!kor) { if (o.v && m.tr === o.v) { } else { this.odamOl(o); this.ulovOl(o); if (o.s?.parent) o.s.removeFromParent(); [o.x, o.z, o.y, o.a] = o.p; return } }
      // kelgan oxirgi joydan tezlik bo'yicha davom ettirib, silliq yaqinlashamiz
      const [px, pz, py, pa, pv] = o.p, q = Math.min(.6, t - o.pT), e = o.tr ? -1 : 1, k = 1 - Math.exp(-dt * 9), ox = o.x, oz = o.z; o.x += (px + Math.sin(pa) * pv * q * e - o.x) * k; o.z += (pz + Math.cos(pa) * pv * q * e - o.z) * k; o.y += (py - o.y) * k; o.a = burch(o.a + burch(pa - o.a) * k); let bal = 1.95
      if (o.tr) { if (!o.v && !this.yasadi) { this.ulovYasa(o); this.yasadi = 1 } const v = o.v; if (v) { v.x = o.x; v.z = o.z; v.y = o.y; v.a = o.a; v.v = pv; v.m.position.set(o.x, o.y, o.z); v.m.rotation.set(0, o.a, 0); bal = v.H + .35 } }
      else { const P = o.P ||= D.person(o.q); P.show = true; kiydir(P, toldir(o.q, o.k), kiygiz); const tez = dt > 0 ? Math.hypot(o.x - ox, o.z - oz) / dt : 0; o.w += (Math.min(1, tez / 1.4) - o.w) * Math.min(1, dt * 8); o.f += Math.min(tez, 6) * dt * (tez > 2.6 ? 2.5 : 4.1); P.g.position.set(o.x, o.y, o.z); P.g.rotation.set(0, o.a, 0); const s = t - (o.sal ?? -9); s < 2.4 && o.w < .2 ? P.jon(t, { tur: 'salom', u: Math.min(1, s * 4, (2.4 - s) * 3) }) : P.pose(t, o.w, o.f); sh.yugurPoza(P, Math.max(0, Math.min(1, (tez - 2.4) / 1.6)), o.f) }
      if (!o.s || o.gB && o.gT < t) this.yozuv(o); if (!o.s.parent) D.scene.add(o.s); o.s.visible = m.tr !== o.v || !o.v; o.s.position.set(o.x, o.y + bal, o.z); const h = Math.max(.42, Math.min(3.2, D.cam.position.distanceTo(o.s.position) * .062)); o.s.scale.set(h * 512 / 148, h, 1)
    }); this.yasadi = 0
    const v = m.tr; if (v?.bir) { m.x = v.x; m.z = v.z; m.y = v.y || 0; m.a = v.a + PI; sh.P.g.visible = false }
    // do'stga yo'l: u yursa, belgi ham yuradi
    const n = sh.nishon; if (n?.bir) { const o = this.L.get(n.bir); if (o?.p && Math.hypot(o.p[0] - n.cx, o.p[1] - n.cz) > 12 && t - (this.nT || 0) > 2) { this.nT = t; sh.nishon = { ...n, cx: o.p[0], cz: o.p[1] } } }
    if (sh.sek % 30 === 0) this.tugma()
  }
  yuborish(dt) {
    this.yT = (this.yT || 0) + dt; if (this.yT < .33) return; const sh = this.sh, m = sh.men, v = m.tr; this.yT = 0
    const tr = v?.bir ? { yo: v.bir.id } : v ? v.yl ? { yo: 'transport' } : { id: v.id, r: v.oz ? sh.D.save.rang?.[v.id] || MODEL[v.id]?.[3] : v.rang || MODEL[v.id]?.[3], no: parseInt(v.nom) || undefined } : null, k = JSON.stringify(tr); if (k !== this.trK) { this.trK = k; this.yubor({ t: 't', tr }) }
    const y = q => Math.round(q * 100) / 100, p = [y(m.x), y(m.z), y(v ? v.y || 0 : m.y), y(burch(v ? v.a : m.a)), y(v ? v.v : m.v || 0)], e = this.oxP; if (e && p.every((q, i) => Math.abs(q - e[i]) < .03) && sh.now - this.oxT < 8) return; this.oxP = p; this.oxT = sh.now; this.yubor({ t: 'p', p })
  }
  tosiq(O) { for (const o of this.L.values()) { const v = o.v; if (v) { const n = Math.max(1, Math.round(v.L / v.W)); for (let i = 0; i < n; i++) { const q = ((i + .5) / n - .5) * v.L; O.push({ x: v.x - Math.sin(v.a) * q, z: v.z - Math.cos(v.a) * q, r: v.W / 2, o: v }) } } else if (o.P) O.push({ x: o.x, z: o.z, r: .4, o, odam: 1 }) } }
  odamlar() { return [...this.L.values()].filter(o => o.P) }
  // ---------------- yaqindagi harakat: do'stning to'xtagan mashinasiga o'tirish
  imkon() {
    const sh = this.sh, m = sh.men, v = m.tr; if (v?.bir) return Math.abs(v.v) < .8 ? { t: 'Tushish', f: () => sh.tush() } : { t: 'Shu yerda tushaman', f: () => this.ayt(5, v.bir.id) }
    if (v || this.holat !== 'bor') return null; for (const o of this.L.values()) { const c = o.v; if (c && Math.abs(c.v) < .5 && Math.hypot(c.x - m.x, c.z - m.z) < c.L / 2 + 2.2) return { t: `${o.ism} bilan ketish`, f: () => { m.tr = c; sh.ul.chiqdi(); sh.cp = null; sh.erk = 9; sh.zum = 1; sh.yaw = c.a; sh.pit = .2; sh.D.snd.fx('door', 'yop'); sh.D.note(`${o.ism} haydaydi. Tushish uchun tugmani bosing`, 5) } } } return null
  }
  ayt(i, kim) { const t = this.sh.now; if (t - (this.aT || -9) < 1.3) return; this.aT = t; this.yubor({ t: 'g', i, ...(kim && { kim }) }); if (this.dost) this.yozdi('Siz', IBORA[i], 1); if ($('suh').hidden) this.sh.D.note(`Siz: ${IBORA[i]}`, 2.5) }
  boshla() { const D = this.sh.D; D.save.birga = { ...D.save.birga, ha: 1 }; D.store(); this.kutish = 0; this.ulan() }
  // ---------------- yozishuv (do'stlar xonasi)
  ikki(s) { if (s.length < 26) return [s]; const o = s.length / 2; let j = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (j < 0 || Math.abs(i - o) < Math.abs(j - o))) j = i; if (j < 0) j = o | 0; return [s.slice(0, j).trim(), s.slice(j).trim()] }
  suhYasa() {
    const f = $('suh'), i = $('suhI'); i.onkeydown = e => { e.stopPropagation(); if (e.code === 'Escape') this.suhbat(false) }; i.onkeyup = e => e.stopPropagation(); i.onfocus = () => { this.sh.K = {} }; $('suhX').onclick = () => this.suhbat(false)
    f.onsubmit = e => { e.preventDefault(); const y = i.value.replace(/\s+/g, ' ').trim(), t = performance.now(); if (!y || t - (this.yzT || -9e9) < 1000) return; this.yzT = t; if (this.ws?.readyState !== 1 || this.holat !== 'bor') return this.sh.D.note('Aloqa uzildi, birozdan keyin yozing', 3); this.yubor({ t: 'y', y }); this.yozdi('Siz', y, 1); i.value = '' }
    $('suhT').append(...[0, 1, 2, 3, 4, 7, 8].map(n => { const b = el('button', '', IBORA[n]); b.onclick = () => this.ayt(n); return b }))
  }
  suhbat(och) { $('suh').hidden = !och; if (!och) return $('suhI').blur(); $('brGap').classList.remove('yangi'); const l = $('suhL'); l.scrollTop = l.scrollHeight; $('suhI').focus() }
  yozdi(kim, gap, men) { const l = $('suhL'), p = el('p', men ? 'men' : ''); p.append(el('b', '', kim + ': '), gap); l.append(p); while (l.children.length > 40) l.firstChild.remove(); l.scrollTop = l.scrollHeight }
  // ---------------- oynalar
  iboralar() { const t = this.sh.tu; t.karta('Nima deymiz?', 'Atrofingizdagi o‘yinchilar eshitadi.', '', [['Yozib gaplashish', 'do‘stlar xonasida', () => { t.yopK(); this.chaqir() }, 1], ...IBORA.map((m, i) => [m, '', () => { t.yopK(); this.ayt(i) }])]) }
  oyna() {
    const sh = this.sh, t = sh.tu, s = sh.D.save, qayta = () => { t.yopK(); setTimeout(() => this.oyna(), 250) }
    const ism = s.ism || this.nomi(), m = sh.men
    if (this.holat !== 'bor') { t.karta('Birga o‘ynash', this.holat === 'kut' ? 'Ulanyapmiz...' : 'Shaharda boshqa o‘yinchilar ham ko‘rinadi, siz ham ularga ko‘rinasiz. Ularga faqat taxallusingiz, qahramoningiz va o‘yindagi joyingiz ko‘rinadi.', '', [[this.holat === 'kut' ? 'Bekor qilish' : 'Qo‘shilish', '', () => { t.yopK(); if (this.holat === 'kut') { s.birga = { ...s.birga, ha: 0 }; sh.D.store(); this.uz() } else this.boshla() }, 1]]); return this.ismQator(ism) }
    const L = [...this.L.values()].map(o => ({ o, d: o.p ? Math.hypot(o.p[0] - m.x, o.p[1] - m.z) : null })).sort((a, b) => (a.d ?? 1e9) - (b.d ?? 1e9))
    t.karta(this.dost ? 'Do‘stlar xonasi' : 'O‘yinchilar', L.length ? 'Ismini bosing: yo‘l ko‘rsatiladi va unga xabar boradi.' : 'Hozir boshqa o‘yinchi yo‘q. Do‘stingizga havola yuboring, shu shaharda uchrashasiz.', '', [...L.map(({ o, d }) => [this.yashirin.has(o.id) ? `${o.ism} (yashirilgan)` : o.ism, d == null ? '' : d < 950 ? Math.max(1, Math.round(d / 10) * 10) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km', d == null ? null : () => this.odamK(o)]), ['Do‘stni chaqirish', 'havola', () => { t.yopK(); this.chaqir() }, !L.length], ['Birga o‘ynashni to‘xtatish', '', () => { t.yopK(); s.birga = { ...s.birga, ha: 0 }; sh.D.store(); this.uz(); sh.D.note('Endi yolg‘iz o‘ynayapsiz', 3) }]])
  }
  odamK(o) { const sh = this.sh, t = sh.tu, y = this.yashirin.has(o.id); t.karta(o.ism, y ? 'Bu o‘yinchini yashirgansiz.' : o.tr ? 'Hozir haydab yuribdi.' : 'Hozir shaharda.', '', [...y ? [] : [['Yoniga borish', '', () => { t.yopK(); if (!this.L.has(o.id)) return; sh.nishon = { cx: o.p[0], cz: o.p[1], nom: o.ism, bir: o.id }; sh.nv.tozala(); this.ayt(4, o.id) }, 1], ['Salom berish', '', () => { t.yopK(); this.ayt(0, o.id) }]], [y ? 'Qayta ko‘rsatish' : 'Yashirish', '', () => { t.yopK(); if (y) this.yashirin.delete(o.id); else { this.yashirin.add(o.id); if (sh.men.tr === o.v && o.v) sh.tush(); this.olib(o) } }]]) }
  ismQator(ism) { const d = el('label', 'brIsm', 'Taxallus'), i = el('input'); i.maxLength = 14; i.value = ism; i.autocomplete = 'off'; i.onchange = () => { const s = this.sh.D.save, n = tozaIsm(i.value); s.ism = n || undefined; this.sh.D.store() }; i.onkeydown = e => e.stopPropagation(); d.append(i); $('dMol').prepend(d) }
  // do'stlar xonasi: havoladagi kod bilan faqat chaqirilganlar kiradi
  async chaqir() { if (!this.dost) { const A = 'abcdefghjkmnpqrstuvwxyz23456789'; this.dost = [...crypto.getRandomValues(new Uint8Array(8))].map(b => A[b % A.length]).join(''); history.replaceState(null, '', '?xona=' + this.dost); this.uz(); this.ulan() } const url = location.origin + location.pathname + '?xona=' + this.dost, text = 'Tashkent Vibe: kel, Toshkentni birga aylanamiz'; try { if (navigator.share) return await navigator.share({ title: 'Tashkent Vibe', text, url }) } catch (e) { if (e.name === 'AbortError') return } try { await navigator.clipboard.writeText(url); this.sh.D.note('Havola nusxalandi. Do‘stingizga yuboring', 5) } catch { this.sh.tu.karta('Havola', url, '', []) } }
  // ---------------- xaritalar
  xarita(g, p, r, nom) { if (this.holat !== 'bor') return; for (const o of this.L.values()) if (o.p && !this.yashirin.has(o.id)) { const [x, y] = p(o.p[0], o.p[1]); g.fillStyle = '#a142f4'; g.strokeStyle = '#fff'; g.lineWidth = r * .32; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); if (nom) { g.font = `700 ${nom}px "PT Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = nom * .28; g.strokeStyle = '#fffffff0'; g.strokeText(o.ism, x, y - r * 2.1); g.fillStyle = '#6a1fb0'; g.fillText(o.ism, x, y - r * 2.1) } } }
  bosildi(x, y, p, m) { if (this.holat !== 'bor') return null; let J = null; for (const o of this.L.values()) if (o.p && !this.yashirin.has(o.id)) { const [a, b] = p(o.p[0], o.p[1]), d = Math.hypot(a - x, b - y); if (d < m) { m = d; J = o } } return J }
}
