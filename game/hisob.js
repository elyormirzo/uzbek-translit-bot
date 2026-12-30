// Google orqali kirish va o'yin yutug'ini akkauntda saqlash (Supabase Auth, PKCE). Kutubxonasiz, oddiy so'rovlar bilan.
// SOZ to'ldirilmaguncha yoki o'yin MANZIL dan boshqa joyda ochilsa, tugma ko'rinmaydi va hech qanday so'rov ketmaydi.
// kalit - ochiq (publishable) kalit: jadvalni RLS himoya qiladi (hisob.sql), maxfiy kalit bu yerga hech qachon yozilmaydi.
const SOZ = globalThis.__hisobSoz || { url: '', kalit: '' }
// Kirish majburiy: SOZ to'ldirilgach, akkauntsiz o'yin ochilmaydi. Bir marta kirilgandan keyin internetsiz ham o'ynasa bo'ladi, yutuq internet kelganda yuboriladi.
// Faqat o'z manzilimiz: githack kabi umumiy saytda xotirani boshqa odamlarning sahifalari ham o'qiy oladi
const MANZIL = ['https://elyormirzo.github.io', 'http://localhost:8123']
const $ = i => document.getElementById(i), YOZ = 'oxirgi-bekat', H = 'oxirgi-bekat-hisob', PK = 'oxirgi-bekat-pkce', JAD = '/rest/v1/bekat_saqlov'
const oqi = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, yoz = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { } }
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
// yutuq bormi: faqat sozlamalar (ovoz, tun, qahramon) o'zgargan bo'lsa, so'rab o'tirmaymiz
const bormi = s => !!s && !!(s.pul || s.joylar?.length || Object.keys(s.best || {}).length || Object.keys(s.prog || {}).length || s.moshina?.length)
export const qisqa = s => `${(s?.joylar || []).length} ta joy topilgan, ${String(Math.round(s?.pul || 0)).replace(/\B(?=(\d{3})+$)/g, '\u00a0')} so‘m`
export class Hisob {
  // olish() - hozirgi saqlov, bosh() - menyudamizmi
  constructor({ olish, bosh }) {
    this.olish = olish; this.bosh = bosh; this.h = oqi(H); this.ish = null; this.bor = !!SOZ.url && MANZIL.includes(location.origin); $('kirB').onclick = () => this.kir(); if (SOZ.url && !this.bor) return this.kochir(); if (!this.bor) return; this.olibOl()
    const b = $('hisob'); b.hidden = false; b.onclick = () => this.h ? this.oyna() : this.kir(); this.kor(); addEventListener('visibilitychange', () => { if (document.hidden && this.h?.iflos) this.yubor(true) }); addEventListener('online', () => this.h && this.tenglash())
    this.ish = this.boshla()
  }
  // kirilmagan bo'lsa, o'yin ustini to'liq yopadigan oyna
  get yopmi() { return !!SOZ.url && (!this.bor || !this.h) }
  darvoza(matn, ish) { const y = this.yopmi, d = $('kirOyna'); d.hidden = !y; for (const e of document.body.children) if (e !== d && e.id !== 'hOyna') e.inert = y; if (!y) return; $('kirM').textContent = matn || 'Yutug‘ingiz, pulingiz va mashinalaringiz hisobingizda saqlanadi. Boshqa telefonda ham shu joydan davom etasiz.'; $('kirB').hidden = !!ish }
  // eski manzilda: yangi manzilga havola, yutuq ham birga o'tadi (# dan keyingi qismi serverga yuborilmaydi)
  kochir() { this.darvoza('O‘yin endi yangi manzilda, Google hisobi bilan. Shu telefondagi yutug‘ingiz ham birga o‘tadi.', 1); const a = $('kirK'), m = this.olish(); a.hidden = false; a.href = MANZIL[0] + '/uzbek-translit-bot/game/bekat.html' + (bormi(m) ? '#olib=' + encodeURIComponent(JSON.stringify(m)) : '') }
  olibOl() { const k = '#olib='; if (!location.hash.startsWith(k)) return; let m; try { m = JSON.parse(decodeURIComponent(location.hash.slice(k.length))) } catch { } history.replaceState(null, '', location.pathname + location.search); if (!m || typeof m !== 'object' || Array.isArray(m) || !bormi(m) || bormi(this.olish()) || this.h) return; this.dar('Eski yutug‘ingizni olib o‘tamizmi?', qisqa(m), [['Ha, olib o‘tamiz', () => { this.yopiq = true; yoz(YOZ, m); location.reload() }], ['Yo‘q, yangidan boshlayman', () => { }]]) }
  kor(xato) { const h = this.h; this.darvoza(xato && xato + '.'); $('hisob').textContent = xato || (h ? h.nom || 'Akkaunt' : 'Google orqali kirish') }
  saqla(q) { this.h = q && { ...this.h, ...q }; yoz(H, this.h); this.kor() }
  async sorov(yol, { usul = 'GET', tana, token, bosh = {}, tirik } = {}) {
    const r = await fetch(SOZ.url + yol, { method: usul, keepalive: !!tirik, headers: { apikey: SOZ.kalit, ...(token && { Authorization: 'Bearer ' + token }), ...(tana && { 'Content-Type': 'application/json' }), ...bosh }, body: tana && JSON.stringify(tana) }); const j = await r.json().catch(() => null)
    if (!r.ok) throw Object.assign(Error('hisob ' + r.status), { kod: r.status }); return j
  }
  async kir() {
    const v = b64(crypto.getRandomValues(new Uint8Array(48))), c = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); yoz(PK, v)
    location.href = SOZ.url + '/auth/v1/authorize?' + new URLSearchParams({ provider: 'google', redirect_to: location.origin + location.pathname, code_challenge: c, code_challenge_method: 's256', prompt: 'select_account' })
  }
  sessiya(j) { const u = j.user, eski = this.h?.uid === u.id; this.saqla({ ...(eski ? {} : { rev: 0, iflos: false, yangi: true }), uid: u.id, nom: (u.user_metadata?.full_name || u.user_metadata?.name || 'Akkaunt').split(' ')[0].slice(0, 18), t: j.access_token, y: j.refresh_token, tugar: Date.now() + (j.expires_in - 60) * 1000 }) }
  async token() {
    if (Date.now() < this.h.tugar) return this.h.t
    this.yangila ||= this.sorov('/auth/v1/token?grant_type=refresh_token', { usul: 'POST', tana: { refresh_token: this.h.y } }).then(j => this.sessiya(j)).catch(e => { if (e.kod === 400 || e.kod === 401 || e.kod === 403) { this.saqla(null); this.kor('Qayta kiring') } throw e }).finally(() => { this.yangila = null })
    await this.yangila; return this.h.t
  }
  async boshla() {
    const q = new URLSearchParams(location.search), kod = q.get('code'), xato = q.get('error'), v = oqi(PK)
    if (kod || xato) history.replaceState(null, '', location.pathname)
    if (kod && v) this.darvoza('Kirilmoqda…', 1)
    try { if (kod && v) { yoz(PK, null); this.sessiya(await this.sorov('/auth/v1/token?grant_type=pkce', { usul: 'POST', tana: { auth_code: kod, code_verifier: v } })) } else if (xato) { yoz(PK, null); return this.kor('Kirib bo‘lmadi, qayta urinib ko‘ring') } if (this.h) await this.tenglash() } catch (e) { if (kod) this.kor('Kirib bo‘lmadi, qayta urinib ko‘ring') }
  }
  // o'yin har saqlanganda chaqiriladi
  belgi() { if (!this.bor || !this.h || this.yopiq) return; if (!this.h.iflos) { this.h.iflos = true; yoz(H, this.h) } clearTimeout(this.tm); this.tm = setTimeout(() => this.yubor(), 4000) }
  async oxirgi() { return (await this.sorov(JAD + '?select=malumot,rev', { token: await this.token() }))[0] }
  async tenglash() {
    if (this.tn) return this.tn; return this.tn = (async () => {
      const u = await this.oxirgi(), men = this.olish(), h = this.h
      if (!u) return this.yubor(false, true)
      if (h.yangi) { if (!bormi(men) || JSON.stringify(men) === JSON.stringify(u.malumot)) return this.qabul(u); if (!bormi(u.malumot)) { this.saqla({ rev: u.rev, iflos: true, yangi: false }); return this.yubor() } return this.tanla(u) }
      if (u.rev === h.rev) return h.iflos ? this.yubor() : undefined
      return h.iflos && bormi(men) ? this.tanla(u) : this.qabul(u)
    })().finally(() => { this.tn = null })
  }
  // akkauntdagi yutuqni shu telefonga olamiz. O'yin ketayotgan bo'lsa, menyuga qaytguncha kutamiz
  qabul(u) { if (!this.bosh()) { this.kut = u; return } this.yopiq = true; yoz(YOZ, u.malumot); this.saqla({ rev: u.rev, iflos: false, yangi: false }); location.reload() }
  menyuda() { const u = this.kut; this.kut = null; if (u) this.h?.iflos ? this.tanla(u) : this.qabul(u) }
  async yubor(tirik) {
    if (!this.h || this.yub || this.tanlov || this.kut) return false; clearTimeout(this.tm); this.yub = true; const h = this.h, m = JSON.stringify(this.olish())
    try {
      const token = await this.token(), bosh = { Prefer: 'return=representation' }, tana = { malumot: JSON.parse(m), rev: h.rev + 1 }
      const r = h.rev ? await this.sorov(`${JAD}?select=rev&user_id=eq.${h.uid}&rev=eq.${h.rev}`, { usul: 'PATCH', tana, token, bosh, tirik }) : await this.sorov(JAD + '?select=rev', { usul: 'POST', tana: { ...tana, user_id: h.uid }, token, bosh, tirik })
      if (!r?.length) throw Object.assign(Error('eski'), { kod: 409 })
      this.saqla({ rev: r[0].rev, iflos: JSON.stringify(this.olish()) !== m, yangi: false }); this.yub = false; if (this.h.iflos) this.belgi(); return true
    } catch (e) { this.yub = false; if (e.kod === 409 && !this.tn) { try { const u = await this.oxirgi(); if (u && u.rev !== this.h.rev) { this.bosh() ? this.tanla(u) : this.kut = u } } catch { } } return false }
  }
  // ikki joyda ikki xil yutuq: qaysi biri qolishini odamning o'zi tanlaydi
  tanla(u) {
    if (!this.bosh()) { this.kut = u; return } this.tanlov = true; const men = this.olish(); this.dar('Qaysi o‘yinni davom ettiramiz?', 'Ikkinchisi o‘chadi.', [['Akkauntdagi: ' + qisqa(u.malumot), () => { this.tanlov = false; this.qabul(u) }], ['Shu qurilmadagi: ' + qisqa(men), () => { this.tanlov = false; this.saqla({ rev: u.rev, iflos: true, yangi: false }); this.yubor() }]])
  }
  oyna() { this.dar(this.h.nom || 'Akkaunt', 'Yutug‘ingiz akkauntda saqlanadi. Boshqa telefonda shu akkaunt bilan kirsangiz, o‘yin shu joydan davom etadi.', [['Yopish', () => { }], ['Akkauntdan chiqish', () => this.chiq()]]) }
  async chiq() {
    if (this.h.iflos && !await this.yubor()) return this.dar('Hozir chiqib bo‘lmaydi', 'Oxirgi yutuq akkauntga hali yetib bormadi. Internetni tekshirib, qayta urinib ko‘ring.', [['Yaxshi', () => { }]])
    this.yopiq = true; try { await this.sorov('/auth/v1/logout?scope=local', { usul: 'POST', token: await this.token() }) } catch { } this.saqla(null); yoz(YOZ, null); location.reload()
  }
  dar(sar, matn, T) { const d = $('hOyna'); $('hSar').textContent = sar; $('hMatn').textContent = matn; $('hTug').replaceChildren(...T.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { d.hidden = true; f() }; return b })); d.hidden = false; $('hTug').firstChild.focus() }
}
