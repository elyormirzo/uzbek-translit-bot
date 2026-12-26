// Suyakli odamlar: people.js dagi modellarni ochadi, yurish va turish harakatini beradi
import * as T from './vendor/three.module.min.js'
const bin = (s, C) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new C(a.buffer) }
const PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15], kit = []
let blobG, blobM; const blob = patch => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(.45, 'rgba(0,0,0,.26)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }); if (patch) patch(m); return m }
// Birinchi 12 kishi o'yin bilan, qolganlari (12-19) keyinroq yuklanadi
const PEOPLE = [], queue = [], open = (m, o) => { m.PEOPLE.forEach((d, i) => { PEOPLE[o + i] = d }); for (const [i, f] of queue.splice(0)) PEOPLE[i] ? f() : queue.push([i, f]); return true }
export const COUNT = 28
export const has = i => !!PEOPLE[i]
export const ready = import('./people.js').then(m => open(m, 0))
export const rest = ready.then(() => import('./people2.js')).then(m => open(m, 12)).catch(() => false)
export const yosh = rest.then(() => import('./people3.js')).then(m => open(m, 20)).catch(() => false) // 20-23 talaba qizlar, 24-27 bolalar
export function loadPerson(i, patch) {
  if (kit[i]) return kit[i]; const d = PEOPLE[i], q = bin(d.p, Int16Array), pos = new Float32Array(q.length); for (let k = 0; k < q.length; k++) pos[k] = q[k] / 32767 * 2.2
  const at = { position: new T.BufferAttribute(pos, 3), normal: new T.BufferAttribute(bin(d.o, Int8Array), 3, true), uv: new T.BufferAttribute(bin(d.u, Uint16Array), 2, true), skinIndex: new T.BufferAttribute(bin(d.b, Uint8Array), 4), skinWeight: new T.BufferAttribute(bin(d.w, Uint8Array), 4, true) }
  const geo = d.i.map(s => { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(bin(s, Uint16Array), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.5); return g })
  const map = new T.Texture(), im = new Image(); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; im.onload = () => { map.image = im; map.needsUpdate = true }; im.src = d.t
  const mat = new T.MeshStandardMaterial({ map, roughness: .82, alphaTest: .3, alphaToCoverage: true, side: T.DoubleSide }); if (patch) patch(mat)
  return kit[i] = { geo, mat, j: d.j }
}
// Turish holatlari: 0 erkin, 1 bir oyoqqa suyanib, 2 qo'l orqada, 3 qo'l qovushtirib, 4 sumka bog'ichini ushlab
const STAND = [[0, 3], [0, 1], [0, 1], [2], [1, 4], [0, 1], [1, 2], [1], [1, 2], [0, 1], [3, 4], [1, 2], [0, 4], [0, 4], [1, 3], [2], [2], [3, 4], [1, 2], [0, 3], [4, 1], [4, 1], [0, 1], [0, 1], [0, 2], [0, 1], [4, 0], [4, 0]]
export class Person {
  constructor(i, patch) { this.g = new T.Group(); this.i = i; this.ph = Math.random() * 6.28; this.b = null; this.far = false; this.st = STAND[i][Math.random() * STAND[i].length | 0]; this.g.scale.setScalar(.97 + Math.random() * .06); const go = () => this.build(patch); PEOPLE[i] ? go() : queue.push([i, go]) }
  build(patch) {
    const k = loadPerson(this.i, patch), B = k.j.map(() => new T.Bone()); k.j.forEach((p, n) => { const a = PAR[n]; if (a < 0) B[n].position.set(...p); else { const o = k.j[a]; B[n].position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); B[a].add(B[n]) } }); for (const n of [5, 6, 8, 9]) B[n].rotation.order = 'YXZ'
    const inv = k.j.map(p => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2])), sk = new T.Skeleton(B, inv); this.g.add(B[0]); this.hip = k.j[0][1]
    const q = new T.Mesh(blobG ||= new T.PlaneGeometry(1, .8).rotateX(-Math.PI / 2), blobM ||= blob(patch)); q.position.y = .012; q.renderOrder = 1; this.g.add(q)
    this.m = k.geo.map((g, n) => { const m = new T.SkinnedMesh(g, k.mat); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.castShadow = !n; m.visible = !n === !this.far; this.g.add(m); return m }); this.b = B; this.sk = sk
  }
  // qo'lga soyabon berish yoki olib qo'yish
  soya(m) { if (this.s) this.g.remove(this.s); this.s = m || null; if (m) this.g.add(m) }
  lod(far) { this.far = far; if (!this.b) return; this.m[0].visible = !far; this.m[1].visible = far }
  // walk 0..1, step - qadam fazasi (radian), phone 0..1, look - boshni burish
  pose(t, walk = 0, step = 0, phone = 0, look = 0, hold = 0) {
    const b = this.b; if (!b || !this.g.visible) return; const p = this.ph, s = Math.sin(step), c = Math.cos(step), i = 1 - walk, br = Math.sin(t * 1.5 + p), sw = Math.sin(t * .42 + p) * i, r = (n, x, y = 0, z = 0) => b[n].rotation.set(x, y, z)
    b[0].position.y = this.hip - walk * (.012 + .022 * s * s); b[0].position.x = sw * .018; r(0, walk * .03, walk * s * .1, sw * .022 + walk * c * .03); r(1, 0, -walk * s * .05, -sw * .03); r(2, br * .012 * i + walk * .03, -walk * s * .1, -sw * .012); r(3, phone * .22, look * .4); r(4, phone * .24 + Math.sin(t * .3 + p) * .03 * i, look * .6 + Math.sin(t * .23 + p * 2) * .14 * i * (1 - phone))
    for (const [n, q] of [[11, 1], [14, -1]]) { const a = q * s, v = q * c, th = -a * .4 * walk, kn = walk * (.1 + Math.max(0, v) ** 1.5 * .95 + (a > 0 ? .05 : 0)); r(n, th - kn * .22, 0, -sw * .022); r(n + 1, kn + Math.max(0, q * sw) * .1 * i); r(n + 2, -th * .35 - kn * .3 + walk * Math.max(0, -a) * .3) }
    r(5, s * .4 * walk + .03 * br * i, 0, .02); r(6, -.14 - .22 * walk - Math.max(0, -s) * .2 * walk); r(8, -s * .4 * walk * (1 - phone) - phone * .22, 0, -.02 - phone * .06); r(9, (-.14 - .22 * walk) * (1 - phone) - phone * 1.78, phone * .62); r(10, phone * .12);
    if (i > .01 && !hold) { const e = this.st, A = (n, x, y = 0, z = 0) => { const q = b[n].rotation; q.x += (x - q.x) * i; q.y += (y - q.y) * i; q.z += (z - q.z) * i }, f = i * (1 - phone), k = p > 3 ? 1 : -1
      if (e === 1 || e === 4) { b[0].rotation.z += k * .05 * i; b[1].rotation.z -= k * .07 * i; const n = k > 0 ? 14 : 11, o = k > 0 ? 11 : 14; b[n].rotation.x -= .2 * i; b[n].rotation.z = -k * .1 * i; b[n + 1].rotation.x += .34 * i; b[n + 2].rotation.x -= .14 * i; b[o].rotation.z = -k * .05 * i; b[0].position.x += k * .02 * i }
      if (e === 2 && !phone) { A(5, .5, 0, .04); A(6, .12, 0, -.72); A(8, .5, 0, -.04); A(9, .12, 0, .72) }
      if (e === 3 && !phone) { A(5, -.2, 0, .06); A(6, -1.12, -.95); A(8, -.24, 0, -.06); A(9, -1.2, .95) }
      if (e === 4 && f > .5) { A(8, .22, 0, -.1); A(9, -2.42, .12) }
    }
    if (this.s) { r(8, -.42, 0, -.1); r(9, -1.62, .3); r(10, .1); this.g.updateMatrixWorld(true); this.g.worldToLocal(this.s.position.setFromMatrixPosition(b[10].matrixWorld)); this.s.position.y -= .05; this.s.position.z += .04; this.s.rotation.set(-.08 - walk * .06, 0, .1) }
    if (hold) { r(8, -2.35 + br * .015, 0, .12); r(9, -.62, 0, 0); r(10, .2) }
  }
}
