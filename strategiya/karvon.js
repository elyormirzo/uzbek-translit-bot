// Ipak yo'li karvoni: atlas yukli tuyalar. Oldi -Z tomonda. Karvonga o'q uzilmaydi, uni yonida turgan tomon olib ketadi
import * as T from '../game/vendor/three.module.min.js'
import { Yig, mesh, RANG } from './shakl.js'
const JUN = '#b98a55', JUN2 = '#8f6539', ATLAS = [['#8e2f86', '#e9b23c'], ['#0f9d90', '#f0e6d0'], ['#b5382e', '#f0c04a'], ['#1c3f94', '#e9e4d3']], ORA = 7.5
export const SONI = 4
export function tuya(i) {
  const [a, b] = ATLAS[i % 4], G = new T.Group(), k = new Yig('mato'), o = { silliq: 1 }
  // gavda, ikki o'rkach, egik bo'yin, bosh
  k.p([[-2, 2.5], [1.9, 2.5], [2.2, 3.4], [1.7, 4.1], [.9, 4], [.55, 4.9], [.1, 4], [-.5, 4], [-.85, 5], [-1.3, 4.1], [-1.9, 3.9], [-2.3, 3.2]], 1.45, 0, 0, 0, JUN, { e: .22 })
  k.p([[-1.9, 2.8], [-2.9, 2.5], [-3.7, 3.4], [-3.75, 5], [-3.1, 5], [-3, 3.9], [-2.5, 3.7], [-1.9, 3.9]], .7, 0, 0, 0, JUN, { e: .14 }); k.b(0, 5.1, -3.75, .72, .72, 1.3, JUN); k.b(0, 4.95, -4.45, .52, .46, .5, JUN2); for (const s of [-1, 1]) { k.b(s * .33, 5.55, -3.3, .16, .34, .14, JUN2); k.b(s * .37, 5.25, -3.95, .05, .14, .14, '#1d1712', { e: 0 }) }
  k.b(0, 3, 2.35, .16, 1.3, .16, JUN2)
  // yuk: atlas bog'lamlar, yopinchiq, popuk va qo'ng'iroq
  k.b(0, 4.35, -.15, 1.75, .28, 1.5, a, { e: .08 }); for (const s of [-1, 1]) { k.b(s * 1.25, 3.35, -.1, 1.05, 1.55, 2.5, a, { e: .24 }); for (const z of [-.75, 0, .75]) k.b(s * 1.27, 3.35, z - .1, 1.12, 1.6, .2, b, { e: .04 }); for (const z of [-1, -.3, .4]) k.b(s * 1.35, 2.35, z, .12, .5, .12, '#e9b23c', { e: 0 }) }
  k.c(0, 5, -.15, .5, .5, 2.2, b, { rz: Math.PI / 2, n: 10 }); k.c(0, 3.05, -3.35, .12, .26, .4, '#e9b23c', { x: 'temir', n: 8 }); k.b(0, 4.6, -3.45, .8, .16, .9, a, { e: 0 })
  G.add(mesh(k.tay())); const oy = []; for (const [x, z] of [[-.45, -1.6], [.45, -1.6], [-.45, 1.5], [.45, 1.5]]) { const l = new Yig('mato'); l.b(0, -.7, 0, .42, 1.5, .5, JUN); l.b(0, -1.95, 0, .28, 1.3, .3, JUN2); l.b(0, -2.6, -.08, .46, .2, .56, JUN2); const L = new T.Group(); L.add(mesh(l.tay())); L.position.set(x, 2.72, z); G.add(L); oy.push(L) }
  G.userData.oyoq = oy; return G
}
export class KarvonK {
  constructor(tumanla) { this.G = new T.Group(); this.T = Array.from({ length: SONI }, (_, i) => { const t = tuya(i); this.G.add(t); return t })
    const g = new T.PlaneGeometry(2.6, 1.5, 6, 1).translate(1.3, 0, 0); this.mato = new T.Mesh(g, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9 })); this.mato.position.set(0, 8.1, .4); const d = new T.Mesh(new T.CylinderGeometry(.07, .09, 4.4, 6), new T.MeshStandardMaterial({ color: '#6b4426' })); d.position.set(0, 6.8, .4); this.T[0].add(this.mato, d)
    this.G.traverse(m => { if (m.isMesh) { m.castShadow = true; tumanla(m) } }); this.iz = []; this.yol = 0; this.id = 0 }
  // k: jangdagi karvon, (x, z) - kadrlar orasida silliqlangan joyi
  yur(k, x, z, vaqt, korinadi) { const I = this.iz; if (this.id !== k.id) { this.id = k.id; I.length = 0; this.yol = 0 }
    const o = I[0], d = o ? Math.hypot(x - o[0], z - o[1]) : 1; if (d > .4) { this.yol += o ? d : 0; I.unshift([x, z, this.yol]); while (I.length > 2 && this.yol - I[I.length - 1][2] > ORA * SONI) I.pop() }
    const joy = s => { for (let i = 1; i < I.length; i++) if (I[i][2] <= s) { const [a, b, p] = I[i - 1], [c, e, q] = I[i], f = (s - q) / (p - q || 1); return [c + (a - c) * f, e + (b - e) * f] } return null }
    const s0 = this.yol + (I[0] ? Math.hypot(x - I[0][0], z - I[0][1]) : 0); this.T.forEach((t, i) => { const s = s0 - i * ORA, p = i ? joy(s) : [x, z], b = p && joy(s - 2.5); t.visible = !!p && (i === 0 || s > 0) && korinadi(...p); if (!t.visible) return; t.position.set(p[0], Math.abs(Math.sin(s * .55)) * .1, p[1]); if (b && Math.hypot(p[0] - b[0], p[1] - b[1]) > .3) t.rotation.y = Math.atan2(b[0] - p[0], b[1] - p[1]); const q = Math.min(1, k.v / 3) * .42; t.userData.oyoq.forEach((l, j) => l.rotation.x = Math.sin(s * .55 + [0, Math.PI, .6, Math.PI + .6][j]) * q) })
    this.mato.material.color.set(k.ega < 0 ? '#efe7d3' : RANG[k.ega].a); const P = this.mato.geometry.attributes.position; for (let j = 0; j < P.count; j++) P.setZ(j, Math.sin(vaqt * 6 - P.getX(j) * 2) * .14 * P.getX(j)); P.needsUpdate = true }
}
