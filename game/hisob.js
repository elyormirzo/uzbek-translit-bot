// Google orqali kirish va o'yin yutug'ini akkauntda saqlash. Kirish: Firebase Auth (vendor/firebase, faqat SOZ to'ldirilganda yuklanadi), saqlash: Firestore REST.
// SOZ - Firebase konsolidagi firebaseConfig. Bu ochiq ma'lumot: yutuqni firestore.rules himoya qiladi. Maxfiy kalit bu yerga hech qachon yozilmaydi.
const SOZ = globalThis.__hisobSoz || { apiKey: '', authDomain: '', projectId: '', appId: '' }
// Kirish majburiy: SOZ to'ldirilgach, akkauntsiz o'yin ochilmaydi. Bir marta kirilgandan keyin internetsiz ham o'ynasa bo'ladi, yutuq internet kelganda yuboriladi.
// Faqat o'z manzilimiz: githack kabi umumiy saytda xotirani boshqa odamlarning sahifalari ham o'qiy oladi
const MANZIL = ['https://elyormirzo.github.io', 'http://localhost:8123']
const $ = i => document.getElementById(i), YOZ = 'oxirgi-bekat', H = 'oxirgi-bekat-hisob', E = H + '-eski', KUTISH = globalThis.__hisobKut ?? 60000, API = (globalThis.__hisobBaza || 'https://firestore.googleapis.com') + '/v1/', HUJ = `projects/${SOZ.projectId}/databases/(default)/documents`
const oqi = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, yoz = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { } }
// so'rov xatosi: ESKI - boshqa qurilma yozib ulgurgan
const ESKI = 409
const XATO = { 'auth/popup-blocked': 'Brauzer kirish oynasini to‘sib qo‘ydi. Ruxsat berib, qayta bosing', 'auth/popup-closed-by-user': 'Kirish oynasi yopildi. Qayta urinib ko‘ring', 'auth/cancelled-popup-request': 'Kirish oynasi yopildi. Qayta urinib ko‘ring', 'auth/network-request-failed': 'Internet yo‘q yoki juda sekin. Qayta urinib ko‘ring', 'auth/unauthorized-domain': 'Bu manzilga hali ruxsat berilmagan', 'auth/operation-not-supported-in-this-environment': 'Bu yerda Google ochilmaydi. Havolani Chrome yoki Safari’da oching' }
// yutuq bormi: faqat sozlamalar (ovoz, tun, qahramon) o'zgargan bo'lsa, so'rab o'tirmaymiz
const bormi = s => !!s && !!(s.pul || s.joylar?.length || Object.keys(s.best || {}).length || Object.keys(s.prog || {}).length || s.moshina?.length)
export const qisqa = s => `${(s?.joylar || []).length} ta joy topilgan, ${String(Math.round(s?.pul || 0)).replace(/\B(?=(\d{3})+$)/g, '\u00a0')} so‘m`
export class Hisob {
  // olish() - hozirgi saqlov, bosh() - menyudamizmi
  constructor({ olish, bosh }) {
    this.olish = olish; this.bosh = bosh; this.h = oqi(H); this.ish = null; this.bor = !!SOZ.apiKey && MANZIL.includes(location.origin); $('kirB').onclick = () => this.kir(); if (SOZ.apiKey && !this.bor) return this.kochir(); if (!this.bor) return; this.olibOl()
    const b = $('hisob'); b.hidden = false; b.onclick = () => this.h ? this.oyna() : this.kir(); this.kor(); addEventListener('visibilitychange', () => { if (document.hidden && this.h?.iflos) this.yubor(true) }); addEventListener('online', () => this.h && this.tenglash())
    this.ish = this.boshla()
  }
  // kirilmagan bo'lsa, o'yin ustini to'liq yopadigan oyna
  get yopmi() { return !!SOZ.apiKey && (!this.bor || !this.h) }
  darvoza(matn, ish) { const y = this.yopmi, d = $('kirOyna'); d.hidden = !y; for (const e of document.body.children) if (e !== d && e.id !== 'hOyna') e.inert = y; if (!y) return; $('kirM').textContent = matn || 'Yutug‘ingiz, pulingiz va mashinalaringiz hisobingizda saqlanadi. Boshqa telefonda ham shu joydan davom etasiz.'; $('kirB').hidden = !!ish }
  // eski manzilda: yangi manzilga havola, yutuq ham birga o'tadi (# dan keyingi qismi serverga yuborilmaydi)
  kochir() { this.darvoza('O‘yin endi yangi manzilda, Google hisobi bilan. Shu telefondagi yutug‘ingiz ham birga o‘tadi.', 1); const a = $('kirK'), m = this.olish(); a.hidden = false; a.href = MANZIL[0] + '/uzbek-translit-bot/game/bekat.html' + (bormi(m) ? '#olib=' + encodeURIComponent(JSON.stringify(m)) : '') }
  olibOl() { const k = '#olib='; if (!location.hash.startsWith(k)) return; let m; try { m = JSON.parse(decodeURIComponent(location.hash.slice(k.length))) } catch { } history.replaceState(null, '', location.pathname + location.search); if (!m || typeof m !== 'object' || Array.isArray(m) || !bormi(m) || bormi(this.olish()) || this.h) return; this.dar('Eski yutug‘ingizni olib o‘tamizmi?', qisqa(m), [['Ha, olib o‘tamiz', () => { this.yopiq = true; yoz(YOZ, m); location.reload() }], ['Yo‘q, yangidan boshlayman', () => { }]]) }
  kor(xato) { const h = this.h; this.darvoza(xato && xato + '.'); $('hisob').textContent = xato || (h ? h.nom || 'Akkaunt' : 'Google orqali kirish') }
  saqla(q) { this.h = q && { ...this.h, ...q }; yoz(H, this.h); this.kor() }
  // Firestore hujjati: malumot - saqlov matni, rev o'rnida hujjatning yangilangan vaqti turadi
  async sorov(uid, yozuv, tirik) {
    const token = await this.token(), nom = `${HUJ}/saqlov/${uid}`, tana = yozuv && JSON.stringify({ writes: [{ update: { name: nom, fields: { malumot: { stringValue: yozuv.matn }, vaqt: { integerValue: String(yozuv.vaqt) } } }, currentDocument: yozuv.rev ? { updateTime: yozuv.rev } : { exists: false } }] })
    const r = await fetch(API + (yozuv ? HUJ + ':commit' : nom), { method: yozuv ? 'POST' : 'GET', keepalive: !!tirik && tana.length < 20000, headers: { Authorization: 'Bearer ' + token, ...(yozuv && { 'Content-Type': 'application/json' }) }, body: tana })
    if (r.status === 404 && !yozuv) return null; const j = await r.json().catch(() => null); if (r.ok) return j; const x = j?.error?.status; throw Object.assign(Error('hisob ' + r.status + ' ' + x), { kod: x === 'FAILED_PRECONDITION' || x === 'ALREADY_EXISTS' || r.status === 409 || r.status === 404 ? ESKI : r.status })
  }
  // SDK oldindan yuklanadi: oyna tugma bosilgan zahoti ochilmasa, brauzer uni to'sadi
  async sdk() {
    this.auth ||= (async () => { const [A, F] = await Promise.all([import('./vendor/firebase/firebase-app.js'), import('./vendor/firebase/firebase-auth.js')]), auth = F.initializeAuth(A.initializeApp(SOZ), { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver }); auth.languageCode = 'uz'; await auth.authStateReady(); return this.fb = { F, auth } })().catch(e => { this.auth = null; throw e }); return this.auth
  }
  async kir() {
    if (this.kirmoqda) return; this.kirmoqda = true; try { const { F, auth } = this.fb || await this.sdk(), P = new F.GoogleAuthProvider(); P.setCustomParameters({ prompt: 'select_account' }); const j = F.signInWithPopup(auth, P); this.darvoza('Google oynasida hisobingizni tanlang.'); this.sessiya((await j).user); await this.tenglash() } catch (e) { if (!this.h) this.kor(XATO[e.code] || 'Kirib bo‘lmadi, qayta urinib ko‘ring') } finally { this.kirmoqda = false }
  }
  sessiya(u) { const e = this.h || oqi(E), eski = e?.uid === u.uid; yoz(E, null); if (eski) this.h = e; this.saqla({ ...(eski ? {} : { rev: 0, iflos: false, yangi: true }), uid: u.uid, nom: (u.displayName || 'Akkaunt').split(' ')[0].slice(0, 18) }) }
  // Google ruxsati bekor qilingan bo'lsa, qayta kirish so'raladi. Yutuq telefonda qoladi
  async token() { const { auth } = this.fb || await this.sdk(), u = auth.currentUser; if (!u || u.uid !== this.h?.uid) { this.chiqdi(); throw Error('kirilmagan') } try { return await u.getIdToken() } catch (e) { if (/token-expired|user-disabled|user-not-found|invalid-user-token/.test(e.code)) this.chiqdi(); throw e } }
  chiqdi() { const h = this.h; if (!h) return; this.saqla(null); yoz(E, h); this.kor('Hisobingizga qayta kiring') }
  async boshla() { try { await this.sdk(); if (this.h) await this.tenglash() } catch { if (!this.h && !this.fb) this.kor('Internet yo‘q yoki juda sekin. Qayta urinib ko‘ring') } }
  // o'yin har saqlanganda chaqiriladi
  belgi() { if (!this.bor || !this.h || this.yopiq) return; if (!this.h.iflos) { this.h.iflos = true; yoz(H, this.h) } clearTimeout(this.tm); this.tm = setTimeout(() => this.yubor(), Math.max(Math.min(4000, KUTISH), KUTISH - Date.now() + (this.oxYoz || 0))) }
  async oxirgi() { const j = await this.sorov(this.h.uid); if (!j) return null; let m; try { m = JSON.parse(j.fields.malumot.stringValue) } catch { } return { malumot: m && typeof m === 'object' ? m : {}, rev: j.updateTime, vaqt: +j.fields.vaqt?.integerValue } }
  async tenglash() {
    if (this.tn) return this.tn; return this.tn = (async () => {
      const u = await this.oxirgi(), men = this.olish(), h = this.h
      if (!u) { this.saqla({ rev: 0 }); return this.yubor() }
      if (this.meniki(u)) return this.yubor()
      if (h.yangi) { if (!bormi(men) || JSON.stringify(men) === JSON.stringify(u.malumot)) return this.qabul(u); if (!bormi(u.malumot)) { this.saqla({ rev: u.rev, iflos: true, yangi: false }); return this.yubor() } return this.tanla(u) }
      if (u.rev === h.rev) return h.iflos ? this.yubor() : undefined
      return h.iflos && bormi(men) ? this.tanla(u) : this.qabul(u)
    })().finally(() => { this.tn = null })
  }
  // javobi kelmay qolgan yozuv (masalan, sahifa yopilayotganda) aslida yetib borgan bo'lsa, u o'zimizniki: so'rab o'tirmaymiz
  meniki(u) { if (!this.h.sv?.includes(u.vaqt) || u.rev === this.h.rev) return false; this.saqla({ rev: u.rev, iflos: true, yangi: false }); return true }
  // akkauntdagi yutuqni shu telefonga olamiz. O'yin ketayotgan bo'lsa, menyuga qaytguncha kutamiz
  qabul(u) { if (!this.bosh()) { this.kut = u; return } this.yopiq = true; yoz(YOZ, u.malumot); this.saqla({ rev: u.rev, iflos: false, yangi: false }); location.reload() }
  menyuda() { const u = this.kut; this.kut = null; if (u) this.h?.iflos ? this.tanla(u) : this.qabul(u) }
  async yubor(tirik) {
    if (!this.h || this.yub || this.tanlov || this.kut) return false; clearTimeout(this.tm); this.yub = true; const m = JSON.stringify(this.olish()), vaqt = Date.now() * 1000 + (Math.random() * 1000 | 0); this.h.sv = [...this.h.sv || [], vaqt].slice(-5); yoz(H, this.h); const h = this.h
    try {
      const r = await this.sorov(h.uid, { matn: m, vaqt, rev: h.rev }, tirik); this.oxYoz = Date.now(); if (this.h?.uid !== h.uid) { this.yub = false; return false }
      this.saqla({ rev: r.writeResults[0].updateTime, iflos: JSON.stringify(this.olish()) !== m, yangi: false, sv: null }); this.yub = false; if (this.h.iflos) this.belgi(); return true
    } catch (e) { this.yub = false; if (e.kod === ESKI && !this.tn) { try { const u = await this.oxirgi(); if (!u) this.saqla({ rev: 0 }); if (u && this.meniki(u)) this.belgi(); else if (u && u.rev !== this.h.rev) { this.bosh() ? this.tanla(u) : this.kut = u } } catch { } } return false }
  }
  // ikki joyda ikki xil yutuq: qaysi biri qolishini odamning o'zi tanlaydi
  tanla(u) {
    if (!this.bosh()) { this.kut = u; return } this.tanlov = true; const men = this.olish(); this.dar('Qaysi o‘yinni davom ettiramiz?', 'Ikkinchisi o‘chadi.', [['Akkauntdagi: ' + qisqa(u.malumot), () => { this.tanlov = false; this.qabul(u) }], ['Shu qurilmadagi: ' + qisqa(men), () => { this.tanlov = false; this.saqla({ rev: u.rev, iflos: true, yangi: false }); this.yubor() }]])
  }
  oyna() { this.dar(this.h.nom || 'Akkaunt', 'Yutug‘ingiz akkauntda saqlanadi. Boshqa telefonda shu akkaunt bilan kirsangiz, o‘yin shu joydan davom etadi.', [['Yopish', () => { }], ['Akkauntdan chiqish', () => this.chiq()]]) }
  async chiq() {
    if (this.h.iflos && !await this.yubor()) return this.dar('Hozir chiqib bo‘lmaydi', 'Oxirgi yutuq akkauntga hali yetib bormadi. Internetni tekshirib, qayta urinib ko‘ring.', [['Yaxshi', () => { }]])
    this.yopiq = true; try { const { F, auth } = this.fb || await this.sdk(); await F.signOut(auth) } catch { } this.saqla(null); yoz(YOZ, null); location.reload()
  }
  dar(sar, matn, T) { const d = $('hOyna'); $('hSar').textContent = sar; $('hMatn').textContent = matn; $('hTug').replaceChildren(...T.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { d.hidden = true; f() }; return b })); d.hidden = false; $('hTug').firstChild.focus() }
}
