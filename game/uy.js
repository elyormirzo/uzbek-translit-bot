// O'z uyi: o'yinchi xaritadan yoki uy oldida turib uy tanlaydi, charchaganda borib uxlaydi. Xona - turmush.js dagi yotoqxona
import * as T from './vendor/three.module.min.js'
const $ = i => document.getElementById(i)
export class Uy {
  constructor(sh, uylar) { this.sh = sh; this.uylar = uylar; this.belgiKor() }
  get u() { return this.sh.D.save.uy || null }
  // (x, z) ga eng yaqin uy va uning ochiq tomonidagi eshigi
  top(x, z, R = 45) {
    const sh = this.sh, L = []; for (const u of this.uylar) { const d = Math.hypot(u[0] - x, u[1] - z); if (d < R + Math.max(u[2], u[3]) / 2) { const c = Math.cos(u[5]), s = Math.sin(u[5]), a = (x - u[0]) * c - (z - u[1]) * s, b = (x - u[0]) * s + (z - u[1]) * c; L.push([Math.hypot(Math.max(0, Math.abs(a) - u[2] / 2), Math.max(0, Math.abs(b) - u[3] / 2)), u]) } }
    L.sort((a, b) => a[0] - b[0]); for (const [d, u] of L.slice(0, 6)) { if (d > R) break; const c = Math.cos(u[5]), s = Math.sin(u[5]), E = []; for (const [nx, nz, h] of [[0, 1, u[3]], [0, -1, u[3]], [1, 0, u[2]], [-1, 0, u[2]]]) { const a = nx * (h / 2), b = nz * (h / 2), N = [nx * c + nz * s, -nx * s + nz * c], dx = u[0] + a * c + b * s, dz = u[1] - a * s + b * c, yop = e => sh.chetda(dx + N[0] * e, dz + N[1] * e) || sh.suvda(dx + N[0] * e, dz + N[1] * e) || sh.uyda(dx + N[0] * e, dz + N[1] * e, 1); if (yop(1) || yop(1.8) || yop(2.8)) continue; E.push({ x: dx + N[0] * 1.3, z: dz + N[1] * 1.3, ex: dx, ez: dz, a: Math.atan2(N[0], N[1]), d: Math.hypot(dx + N[0] - x, dz + N[1] - z) }) }
      E.sort((a, b) => a.d - b.d); if (E.length) { const { d: _, ...e } = E[0]; return { ...e, n: u[4] } } } return null }
  tanla(x, z) { const sh = this.sh, e = this.top(x, z); if (!e) { sh.D.note('Bu yerda uy yo‘q. Uyga yaqinroq joyni belgilang', 5); return false } sh.D.save.uy = { x: +e.x.toFixed(2), z: +e.z.toFixed(2), ex: +e.ex.toFixed(2), ez: +e.ez.toFixed(2), a: +e.a.toFixed(3), n: e.n }; sh.D.store(); this.belgiKor(); sh.D.snd.fx('good'); sh.D.note('Bu endi sizning uyingiz. Charchaganda kelib, bepul uxlaysiz', 6); return true }
  tanlov() { $('kVaz').textContent = 'Uyingiz bo‘ladigan binoni xaritada bosing, keyin “Uyim qilish”' }
  // xaritadagi tugma: belgilangan joydagi uyni tanlash yoki uyga yo'l
  tugma() { const n = this.sh.nishon; return n && !n.id && !n.uyim && !n.ot ? ['Uyim qilish', () => { if (this.tanla(n.cx, n.cz)) this.yol() }] : n?.uyim ? null : this.u ? ['Uyimga borish', () => this.yol()] : ['Uy tanlash', () => this.tanlov()] }
  nishon() { const u = this.u; return { cx: u.x, cz: u.z, nom: 'Uyim', quv: 1, uyim: 1 } }
  yol() { const sh = this.sh; sh.nishon = this.nishon(); sh.nv.tozala() }
  imkon() { const m = this.sh.men, u = this.u; return u && !m.tr && Math.hypot(u.x - m.x, u.z - m.z) < 2.6 ? { t: 'Uyga kirish', f: () => this.sh.tu.kir('mehmon', 1) } : null }
  // eshik, ayvoncha, chiroq va "UYIM" taxtasi
  belgiKor() {
    this.g?.removeFromParent(); this.g = null; const u = this.u; if (!u) return; const G = this.g = new T.Group(), q = (w, h, d, c, x, y, z, yor) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .7, emissive: yor || '#000', emissiveIntensity: yor ? 1 : 0 })); m.position.set(x, y, z); m.receiveShadow = true; G.add(m); return m }
    q(1.24, 2.3, .1, '#e9e2d2', 0, 1.15, .05); q(1, 2.12, .1, '#5b3a26', 0, 1.06, .09); for (const [y, h] of [[1.55, .8], [.6, .7]]) q(.72, h, .03, '#6d4830', 0, y, .145); q(.05, .16, .07, '#c9a24a', .38, 1.05, .17); q(1.7, .09, .95, '#2f6f78', 0, 2.52, .5); q(1.3, .1, .8, '#b9b3a6', 0, .05, .5); q(.16, .2, .14, '#ffe2ad', .84, 2.1, .1, '#ffc46a')
    const c = document.createElement('canvas'); c.width = 256; c.height = 72; const g = c.getContext('2d'); g.fillStyle = '#1f5fa8'; g.fillRect(0, 0, 256, 72); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(5, 5, 246, 62); g.fillStyle = '#fff'; g.font = '700 44px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UYIM', 128, 38); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(.78, .22), new T.MeshStandardMaterial({ map: t, roughness: .5 })); m.position.set(0, 2.42, .985); G.add(m)
    G.position.set(u.ex, -.04, u.ez); G.rotation.y = u.a; this.sh.D.scene.add(G) }
  kadr() { const c = this.sh.D.cam.position, u = this.u; if (this.g) { this.g.visible = Math.hypot(c.x - u.x, c.z - u.z) < 150; if (!this.g.parent) this.sh.D.scene.add(this.g) } }
  yop() { this.g?.removeFromParent() }
}
