// Davlat raqami: o'yinchi o'z mashinasiga raqam tanlab oladi. Ko'rinishi: 01 A 274 BA (viloyat kodi, harf, uch raqam, ikki harf). Saqlashda bo'shliqsiz: 01A274BA
import * as T from './vendor/three.module.min.js'
import { canvas, tex, patch } from './real.js'
export const VILOYAT = { '01': 'Toshkent shahri', 10: 'Toshkent viloyati', 20: 'Sirdaryo', 25: 'Jizzax', 30: 'Samarqand', 40: 'Farg‘ona', 50: 'Namangan', 60: 'Andijon', 70: 'Qashqadaryo', 75: 'Surxondaryo', 80: 'Buxoro', 85: 'Navoiy', 90: 'Xorazm', 95: 'Qoraqalpog‘iston' }
export const HARF = [...'ABCDEFGHJKLMNOPQRSTUVWXYZ'], QOLIP = /^(\d\d)([A-Z])(\d{3})([A-Z]{2})$/
export const togrimi = s => { const q = QOLIP.exec(s || ''); return !!q && !!VILOYAT[q[1]] && q[3] !== '000' && [...q[2] + q[4]].every(h => HARF.includes(h)) }
export const oqi = s => s.replace(QOLIP, '$1 $2 $3 $4')
// raqam qancha chiroyli bo'lsa, shuncha qimmat: [narxi, nega]
export function narxi(s) {
  const [, , a, n, b] = QOLIP.exec(s), bir = a === b[0] && a === b[1]
  const [p, g] = n === '777' || n === '001' ? [150000, 'Eng talabgir raqam'] : n[0] === n[1] && n[1] === n[2] ? [80000, 'Uchta bir xil raqam'] : n[1] + n[2] === '00' || n[0] + n[1] === '00' ? [40000, 'Yumaloq raqam'] : n[0] === n[2] ? [25000, 'Ikki tomondan bir xil o‘qiladi'] : ['123', '234', '345', '456', '567', '678', '789'].includes(n) ? [25000, 'Ketma-ket raqam'] : [10000, 'Oddiy raqam']
  return [p + (bir ? 50000 : 0), bir ? `${g}, harflari ham bir xil` : g]
}
export const tasodif = (r = Math.random) => { const h = () => HARF[r() * HARF.length | 0]; return '01' + h() + String(1 + (r() * 999 | 0)).padStart(3, '0') + h() + h() }
export function chiz(s, W = 512) { // lavha rasmi: qora hoshiya, oq yuz, chapda viloyat kodi, o'ngda bayroq
  const H = Math.round(W * 132 / 540), [c, g] = canvas(W, H), k = W / 540, [, v, a, n, b] = QOLIP.exec(s); g.scale(k, k); const Q = (x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill() }
  Q(0, 0, 540, 132, 14, '#1d2023'); Q(7, 7, 526, 118, 9, '#dcdcd7'); g.fillStyle = '#15181a'; g.fillRect(112, 7, 4, 118); g.textAlign = 'center'; g.textBaseline = 'middle'
  g.font = '700 84px "PT Sans", Arial, sans-serif'; g.fillText(v, 60, 69, 88); g.font = '700 88px "PT Sans", Arial, sans-serif'; g.fillText(`${a} ${n} ${b}`, 300, 69, 336)
  for (const [i, f] of ['#2a8fd0', '#ffffff', '#2f9a4c'].entries()) { g.fillStyle = f; g.fillRect(478, 30 + i * 12, 42, 12) } g.fillStyle = '#15181a'; g.font = '700 26px "PT Sans", Arial, sans-serif'; g.fillText('UZ', 499, 92); return c
}
// lavha balandligi: [old, orqa], metr. Chuqurligi kuzovning o'zidan o'lchanadi
const Y = { neksiya3: [.47, .785], neksiya: [.42, .7], neksiya2: [.47, .745], lasetti: [.5, .78], kobalt: [.47, .795], desyatka: [.43, .56], damas: [.47, .76], matiz: [.44, .74], tiko: [.36, .6], malibu: [.47, .72], volga: [.4, .72], jiguli: [.4, .62], shestyorka: [.37, .65], devyatka: [.42, .75], niva: [.5, .68], moskvich: [.51, .63], aleko: [.43, .5], jentra: [.43, .69] }
const MAT = new Map(), mat = s => { if (!MAT.has(s)) { if (MAT.size > 8) MAT.clear(); MAT.set(s, patch(new T.MeshStandardMaterial({ map: tex(chiz(s)), roughness: .45, envMapIntensity: .7 }))) } return MAT.get(s) }
let GEO; const geo = () => GEO ||= new T.PlaneGeometry(.545, .1335), ray = new T.Raycaster()
export function taq(G, tur, s) { // G: mashina guruhi, asl raqami ustiga yangisini yopishtiradi
  G.userData.raqam = s; for (const e of G.children.filter(e => e.userData.lavha)) e.removeFromParent(); if (!togrimi(s) || !Y[tur]) return
  const P = [G.position.clone(), G.quaternion.clone(), G.parent]; G.parent = null; G.position.set(0, 0, 0); G.quaternion.identity(); G.updateMatrixWorld(true); const M = G.children.filter(e => e.isMesh || e.children.length && e !== G.userData.hay && !G.userData.wheels?.includes(e))
  for (const [i, d] of [-1, 1].entries()) { const y = Y[tur][i], z = []; for (const dy of [-.05, .05]) { let b = 0; for (const x of [-.2, 0, .2]) { ray.set(new T.Vector3(x, y + dy, d * 4), new T.Vector3(0, 0, -d)); const h = ray.intersectObjects(M, true)[0]; if (h) b = Math.max(b, Math.abs(h.point.z)) } z.push(b) }
    if (!z[0] || !z[1]) { const b = Math.max(...z); if (!b) continue; z[0] = z[1] = b } const q = Math.max(-.35, Math.min(.35, Math.atan2(z[0] - z[1], .1))), e = new T.Mesh(geo(), mat(s)); e.userData.lavha = 1; e.receiveShadow = true; e.rotation.order = 'YXZ'; e.rotation.set(-q, d < 0 ? Math.PI : 0, 0); e.position.set(0, y, d * ((z[0] + z[1]) / 2 + .007)); G.add(e) }
  G.position.copy(P[0]); G.quaternion.copy(P[1]); G.parent = P[2]; G.updateMatrixWorld(true)
}
// do'kondagi tanlagich: lavhaning o'zida har bir belgi ro'yxatdan tanlanadi. ozgar(raqam) har o'zgarishda chaqiriladi
export function tanlagich(s, ozgar) {
  let [, v, a, n, b] = QOLIP.exec(s); const D = document.createElement('div'); D.className = 'lavha'; const Q = [v, a, ...n, ...b], X = [...'0123456789'], R = [Object.keys(VILOYAT).sort(), HARF, X, X, X, HARF, HARF], N = ['Viloyat', 'Birinchi harf', 'Birinchi raqam', 'Ikkinchi raqam', 'Uchinchi raqam', 'Ikkinchi harf', 'Uchinchi harf']
  const E = R.map((L, i) => { const e = document.createElement('select'); e.ariaLabel = N[i]; for (const q of L) e.add(new Option(i ? q : `${q} ${VILOYAT[q]}`, q)); const k = document.createElement('label'), t = document.createElement('b'); k.append(t, e); e.onchange = () => { Q[i] = e.value; qoy(); ozgar(Q.join('')) }; D.append(k); return [e, t] })
  const qoy = () => E.forEach(([e, t], i) => { e.value = Q[i]; t.textContent = Q[i] }); qoy(); return { el: D, qoy: s => { const q = QOLIP.exec(s); Q.splice(0, 7, q[1], q[2], ...q[3], ...q[4]); qoy(); ozgar(s) } }
}
// Raqam beriladigan joy: stol, ustida namuna lavhalar, orqasida ko'k yozuvli taxta
let ST; export const peshtaxta = () => (ST ||= (() => { const G = new T.Group(), m = (w, h, d, x, y, z, c, t) => { const e = new T.Mesh(new T.BoxGeometry(w, h, d), t || patch(new T.MeshStandardMaterial({ color: c, roughness: .6 }))); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; G.add(e); return e }
  m(.6, .8, 1.5, 0, .4, 0, '#e8eaec'); m(.66, .04, 1.56, 0, .82, 0, '#6b4a30'); m(.06, 2.3, .06, .5, 1.15, -.85, '#8b9095'); m(.06, 2.3, .06, .5, 1.15, .85, '#8b9095')
  const [c, g] = canvas(512, 150); g.fillStyle = '#1f5fa3'; g.fillRect(0, 0, 512, 150); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(9, 9, 494, 132); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 66px "PT Sans", Arial, sans-serif'; g.fillText('AVTORAQAM', 256, 79, 460); const t = patch(new T.MeshStandardMaterial({ map: tex(c), roughness: .6 }))
  m(.05, .56, 1.9, .5, 2.2, 0, '#1f5fa3'); for (const d of [-1, 1]) { const e = new T.Mesh(new T.PlaneGeometry(1.84, .54), t); e.position.set(.5 + d * .027, 2.2, 0); e.rotation.y = d * Math.PI / 2; G.add(e) }
  for (const [i, s] of ['01A777AA', '01B001BB', '30C123CA'].entries()) { const e = new T.Mesh(geo(), mat(s)); e.position.set(.47, 1.72 - i * .2, 0); e.rotation.y = -Math.PI / 2; G.add(e); const w = e.clone(); w.scale.setScalar(.8); w.position.set(-.08, .87, -.47 + i * .47); w.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); G.add(w) } return G })()).clone()
