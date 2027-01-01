// Kechasi transport chiroqlari: har model farasi o'z o'rnida yonadi, yo'lga uzun nur tushadi, tormozda orqa chiroq kuchayadi.
// Hammasi uchta InstancedMesh (fara, orqa, nur), telefonda qo'shimcha chiroq manbai yo'q
import * as T from './vendor/three.module.min.js'
import { canvas, tex, patch } from './real.js'
// [fara x, fara y, orqa x, orqa y] metrda; x = 0 - bitta chiroq (mototsikl)
const JOY = { uaz: [.56, .86, .7, .92], planeta: [0, .84, 0, .7], yamaha: [0, .84, 0, .73], neksiya3: [.645, .8, .71, .89], moskvich: [.5, .69, .62, .71], shestyorka: [.47, .69, .57, .72], aleko: [.51, .71, .66, .78], devyatka: [.51, .7, .62, .78], niva: [.47, .7, .59, .7], jiguli: [.52, .61, .49, .64], volga: [.62, .69, .61, .77], desyatka: [.51, .7, .66, .79], tiko: [.5, .58, .62, .58], damas: [.48, .89, .645, .89], matiz: [.5, .7, .61, .83], neksiya: [.48, .64, .59, .78], neksiya2: [.68, .715, .66, .745], kobalt: [.68, .76, .73, .82], lasetti: [.645, .77, .73, .825], jentra: [.645, .78, .73, .8], malibu: [.675, .86, .66, .9] }
const MAX = 64, NUR = [6.6, 17] // yerdagi nurning eni va uzunligi
const dog = () => { const [c, g] = canvas(128), q = g.createRadialGradient(64, 64, 1, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.13, '#fff'); q.addColorStop(.24, '#777'); q.addColorStop(.5, '#262626'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tex(c) }
const yelpigich = () => { const [c, g] = canvas(64, 128), im = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const t = 1 - y / 127, u = (x - 31.5) / 32, w = .2 + .5 * t, f = (Math.exp(-2.4 * ((u - .1) / w) ** 2) + Math.exp(-2.4 * ((u + .1) / w) ** 2)) / 2 * Math.min(1, t * 9) * (1 - t) ** 1.25 * Math.min(1, (1 - Math.abs(u)) * 4), i = (y * 64 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, f * 300); im.data[i + 3] = 255 } g.putImageData(im, 0, 0); return tex(c) }
const nurli = map => patch(new T.MeshBasicMaterial({ map, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide }))
const M = new T.Matrix4(), V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), F = new T.Vector3(), C = new T.Color(), OQ = new T.Color('#ffeccb'), SARIQ = new T.Color('#ffdf9f'), QIZIL = new T.Color('#ff2a17')
export class Chiroqlar {
  constructor(D) {
    this.D = D; this.z = {}; this.ray = new T.Raycaster(); const d = nurli(dog()), q = new T.PlaneGeometry(1, 1), e = new T.PlaneGeometry(NUR[0], NUR[1]).rotateX(-Math.PI / 2).translate(0, 0, -NUR[1] / 2)
    const I = (g, m, n) => { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; i.setColorAt(0, C); return i }; this.nur = I(e, nurli(yelpigich()), MAX); this.dog = I(q, d, MAX * 4); this.hammasi = [this.nur, this.dog]
  }
  kor(v) { for (const q of this.hammasi) { q.visible = v; if (v && !q.parent) this.D.scene.add(q) } }
  olib() { for (const q of this.hammasi) q.removeFromParent() }
  // chiroq turgan joydagi kuzov sirti: modelga bir marta nur otib o'lchanadi
  sirt(c, kal, j) {
    const k = this.z[kal]; if (k) return k; if (this.olchandi) return [c.L / 2, c.L / 2]; this.olchandi = 1; c.m.updateWorldMatrix(true, true)
    return this.z[kal] = [-1, 1].map(s => { let e = 0; const x = s < 0 ? j[0] : j[2], y = s < 0 ? j[1] : j[3]; this.ray.far = 2.2; this.ray.camera = this.D.cam
      for (const q of [0, .07, .14]) { this.ray.set(V.set(x, y - q, s * (c.L / 2 + 1)).applyMatrix4(c.m.matrixWorld), F.set(0, 0, -s).transformDirection(c.m.matrixWorld)); const h = this.ray.intersectObject(c.m, true).find(h => h.object.visible && !h.object.isSprite); if (h) e = Math.max(e, c.L / 2 + 1 - h.distance) } return e || c.L / 2 })
  }
  // L: yoniq transportlar, men: o'yinchi haydayotgani
  kadr(L, men, dt) {
    const cam = this.D.cam, P = cam.position; this.olchandi = 0; let n = 0, d = 0
    for (const c of L) {
      if (n >= MAX || !c.m.visible || !c.m.parent) continue; const uz = Math.hypot(c.x - P.x, c.z - P.z); if (uz > 260) continue
      const id = c.id || c.avto || c.m.userData.tur || c.tur || 'uaz', katta = (c.W || 1.7) > 2.05, j = JOY[id] || (katta ? [c.W * .36, .78, c.W * .41, .95] : [c.W * .36, .74, c.W * .38, .8]), z = this.sirt(c, id, j), s = Math.sin(c.a), k = Math.cos(c.a), y0 = c.y || 0, v = Math.abs(c.v || 0)
      // tormoz: tezlik pasayayotgan yoki turgan
      const o = c.cv ?? v; if (dt > .002) { const a = (v - o) / dt; c.cv = v; if (a < -1.2) c.ct = .3; else c.ct = Math.max(0, (c.ct || 0) - dt) } const tor = c.ct > 0 || v < .25
      if (uz < 150) { M.compose(V.set(c.x - s * z[0], y0 + .07, c.z - k * z[0]), Q.setFromAxisAngle(Y, c.a), S.set(j[0] ? katta ? 1.25 : 1 : .7, 1, j[0] ? 1 : .8)); this.nur.setMatrixAt(n, M); this.nur.setColorAt(n, C.copy(SARIQ).multiplyScalar(c === men ? .62 : .4)); n++ }
      for (const old of [1, 0]) { const e = old ? -z[0] : z[1], x0 = old ? j[0] : j[2], y = y0 + (old ? j[1] : j[3]); for (const q of x0 ? [-1, 1] : [0]) {
        const X = c.x + q * x0 * k + e * s, Z = c.z - q * x0 * s + e * k; V.set(P.x - X, P.y - y, P.z - Z); const l = V.length(), f = (old ? -1 : 1) * (V.x * s + V.z * k) / l; if (f < -.05) continue // orqasidan qaralganda ko'rinmaydi
        V.multiplyScalar(Math.min(.3, l * .1) / l); V.x += X; V.y += y; V.z += Z; const r = (old ? .5 + .75 * Math.max(0, f) ** 3 : tor ? .62 : .42) * (1 + Math.min(1.6, l / 90)) * (j[0] ? 1 : .85); M.compose(V, cam.quaternion, S.setScalar(r)); this.dog.setMatrixAt(d, M); this.dog.setColorAt(d, C.copy(old ? OQ : QIZIL).multiplyScalar((old ? 1 : tor ? 1 : .6) * Math.min(1, (f + .05) * 4))); d++ } }
    }
    this.nur.count = n; this.dog.count = d; for (const q of this.hammasi) { q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true }
  }
}
