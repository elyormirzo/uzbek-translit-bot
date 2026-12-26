// Geometriya yig'uvchi: har bir buyum bitta mesh, bitta material, bitta atlas tekstura.
import * as T from './vendor/three.module.min.js'

export const bend = { value: new T.Vector2(0, 0.0011) }
export const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }

// ---------------------------------------------------------------- Atlas (4 ustun, 8 qator, 256px)
const TILE = { white: 0, ikat: 1, koshin: 2, panjara: 3, glass: 4, paving: 5, adobe: 6, door: 7, carpet: 8, stripe: 9, asphalt: 10, marble: 11, non: 12, qovun: 13, choyxona: 14, metro: 15, bekat: 16 }

export function makeAtlas() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 2048
  const g = cv.getContext('2d'), r = rng(7)
  const at = (name, fn) => { const i = TILE[name]; g.save(); g.beginPath(); g.rect(i % 4 * 256, (i >> 2) * 256, 256, 256); g.clip(); g.translate(i % 4 * 256, (i >> 2) * 256); fn(); g.restore() }
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
  const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill() }
  at('white', () => R('#fff', 0, 0, 256, 256))
  at('ikat', () => {
    R('#ffc42e', 0, 0, 256, 256)
    for (let k = 0; k < 4; k++) for (let j = -1; j < 3; j++) {
      const x = k * 64 + 32, y = j * 128 + (k % 2) * 64
      const flame = (c, w, h) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 16; i++) { const t = i / 16; g.lineTo(x + Math.sin(t * Math.PI) * w + (i % 2) * 5, y + 64 - h / 2 + t * h) } for (let i = 16; i >= 0; i--) { const t = i / 16; g.lineTo(x - Math.sin(t * Math.PI) * w - (i % 2) * 5, y + 64 - h / 2 + t * h) } g.fill() }
      flame('#2a1038', 28, 126); flame('#d3214a', 22, 104); flame('#fff3d6', 13, 70); flame('#0f9a8f', 8, 44)
    }
  })
  at('koshin', () => {
    R('#1595a8', 0, 0, 256, 256)
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.save(); g.translate(x * 64 + 32, y * 64 + 32)
      for (const [c, s] of [['#f4fbf6', 27], ['#1d4fa3', 21], ['#ffc42e', 9]]) { g.fillStyle = c; for (let q = 0; q < 2; q++) { g.rotate(Math.PI / 4); g.fillRect(-s * .72, -s * .72, s * 1.44, s * 1.44) } }
      g.restore()
    }
  })
  at('panjara', () => {
    R('#f2e6cf', 0, 0, 256, 256)
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const X = x * 128 + 18, Y = y * 128 + 20; R('#4f8fa3', X, Y, 92, 78); R('#8fc6cf', X + 4, Y + 4, 40, 70)
      g.strokeStyle = '#fff8e8'; g.lineWidth = 6
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X + i * 23, Y); g.lineTo(X + 23 + i * 23, Y + 78); g.moveTo(X + 23 + i * 23, Y); g.lineTo(X + i * 23, Y + 78); g.stroke() }
      R('#d9c6a0', X - 6, Y + 80, 104, 9)
    }
  })
  at('glass', () => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { R(['#58b7c4', '#6cc7d0', '#4aa3b8', '#8fdbdc'][(r() * 4) | 0], x * 64, y * 64, 64, 64); R('#eaf7f4', x * 64, y * 64, 64, 5); R('#eaf7f4', x * 64, y * 64, 4, 64) } })
  at('paving', () => { R('#b99a80', 0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const l = 66 + r() * 12; R(`hsl(28 38% ${l}%)`, x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28) } })
  at('adobe', () => { R('#dcae78', 0, 0, 256, 256); for (let i = 0; i < 90; i++) R(r() > .5 ? '#e8c08c' : '#cd9c66', r() * 256, r() * 256, 14 + r() * 34, 5 + r() * 5) })
  at('door', () => {
    R('#7a3f22', 0, 0, 256, 256); R('#a35c30', 14, 14, 108, 242); R('#a35c30', 134, 14, 108, 242)
    for (const x of [26, 146]) for (let y = 0; y < 3; y++) { R('#6b341b', x, 28 + y * 76, 84, 62); g.fillStyle = '#d58a48'; g.save(); g.translate(x + 42, 59 + y * 76); g.rotate(Math.PI / 4); g.fillRect(-18, -18, 36, 36); g.restore() }
    R('#ffc42e', 114, 130, 10, 26); R('#ffc42e', 132, 130, 10, 26)
  })
  at('carpet', () => {
    R('#a3152f', 0, 0, 256, 256); g.lineWidth = 10
    for (const [c, i] of [['#ffc42e', 12], ['#2a1038', 28], ['#f6e3c0', 42]]) { g.strokeStyle = c; g.strokeRect(i, i, 256 - 2 * i, 256 - 2 * i) }
    for (const y of [88, 168]) { poly('#f6e3c0', [128, y - 36], [186, y], [128, y + 36], [70, y]); poly('#12807c', [128, y - 24], [166, y], [128, y + 24], [90, y]); poly('#ffc42e', [128, y - 11], [146, y], [128, y + 11], [110, y]) }
  })
  at('stripe', () => { for (let i = 0; i < 8; i++) R(i % 2 ? '#fff' : '#bbb', i * 32, 0, 32, 256) })
  at('asphalt', () => { R('#7d7488', 0, 0, 256, 256); for (let i = 0; i < 260; i++) R(r() > .5 ? '#867d91' : '#746b7f', r() * 256, r() * 256, 5, 5) })
  at('marble', () => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { R((x + y) % 2 ? '#e8d8d2' : '#cfa9a2', x * 128, y * 128, 128, 128); R('#ffffff55', x * 128 + 4, y * 128 + 4, 120, 4) } })
  const sign = (name, bg, fg, a, b) => at(name, () => {
    R(bg, 0, 0, 256, 256); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, 232, 232); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'
    for (const [t, y] of [[a, b ? 92 : 128], [b, 168]]) if (t) { let s = 84; do g.font = `${s -= 2}px "Lilita One", Impact, sans-serif`; while (g.measureText(t).width > 200); g.fillText(t, 128, y) }
  })
  sign('non', '#d3214a', '#fff3d6', 'ISSIQ', 'NON'); sign('qovun', '#ffc42e', '#2a1038', 'QOVUN', 'SHIRIN!')
  sign('choyxona', '#0f8f88', '#fff3d6', 'CHOY', 'XONA'); sign('metro', '#1d4fa3', '#ffffff', 'METRO', 'CHORSU')
  sign('bekat', '#ffc42e', '#2a1038', 'BEKAT')
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8
  return t
}

export function makeMaterial(map) {
  const m = new T.MeshLambertMaterial({ map, vertexColors: true })
  m.onBeforeCompile = s => {
    s.uniforms.uBend = bend
    s.vertexShader = 'uniform vec2 uBend;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      float bz = max(0., -mvPosition.z - 8.); mvPosition.x += uBend.x * bz * bz; mvPosition.y -= uBend.y * bz * bz; gl_Position = projectionMatrix * mvPosition;`)
  }
  return m
}

const C = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), P = new T.Vector3(), S1 = new T.Vector3(1, 1, 1), N3 = new T.Matrix3()
const IN = 5 / 1024
const uvOf = (tile, u, v) => { const i = TILE[tile]; return tile === 'white' ? [.125, .9375] : [(i % 4) / 4 + IN + u * (.25 - 2 * IN), 1 - ((i >> 2) + 1) / 8 + IN / 2 + v * (.125 - IN)] }

export class Kit {
  p = []; n = []; u = []; c = []
  add(geo, x, y, z, color = '#fff', o = {}) {
    const a = geo.index ? geo.toNonIndexed() : geo
    if (!o.smooth) a.computeVertexNormals()
    M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(o.rx || 0, o.ry || 0, o.rz || 0)), o.s ? V.set(...o.s) : S1); N3.getNormalMatrix(M)
    C.set(color).multiplyScalar(o.glow || 1)
    const ap = a.attributes.position, an = a.attributes.normal, au = a.attributes.uv
    for (let i = 0; i < ap.count; i++) {
      V.fromBufferAttribute(ap, i).applyMatrix4(M); this.p.push(V.x, V.y, V.z)
      V.fromBufferAttribute(an, i).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z)
      this.u.push(...uvOf(o.tile || 'white', au ? au.getX(i) : 0, au ? au.getY(i) : 0)); this.c.push(C.r, C.g, C.b)
    }
    return this
  }
  box(x, y, z, w, h, d, color, o) { return this.add(new T.BoxGeometry(w, h, d, 1, 1, Math.max(1, Math.ceil(d / 4))), x, y, z, color, o) }
  cyl(x, y, z, r0, r1, h, color, o = {}) { return this.add(new T.CylinderGeometry(r0, r1, h, o.seg || 10), x, y, z, color, o) }
  ball(x, y, z, r, color, o = {}) { return this.add(o.smooth ? new T.SphereGeometry(r, 14, 10) : new T.IcosahedronGeometry(r, o.d || 0), x, y, z, color, o) }
  dome(x, y, z, r, color, o = {}) { return this.add(new T.SphereGeometry(r, o.seg || 20, 8, 0, 6.2832, 0, 1.5708), x, y, z, color, { smooth: 1, ...o }) }
  // Naqshli tekislik: nx × ny marta takrorlanadi. ry=0 bo'lsa +z ga qaraydi.
  panel(x, y, z, w, h, tile, nx = 1, ny = 1, o = {}) {
    M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(o.rx || 0, o.ry || 0, 0, 'YXZ')), S1); C.set(o.color || '#fff').multiplyScalar(o.glow || 1); EU.order = 'XYZ'
    const nn = new T.Vector3(0, 0, 1).applyQuaternion(Q), cw = w / nx, ch = h / ny
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      V.set(-w / 2 + (i + a) * cw, -h / 2 + (j + b) * ch, 0).applyMatrix4(M); this.p.push(V.x, V.y, V.z); this.n.push(nn.x, nn.y, nn.z); this.u.push(...uvOf(tile, a, b)); this.c.push(C.r, C.g, C.b)
    }
    return this
  }
  geo() {
    const g = new T.BufferGeometry()
    for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s))
    g.computeBoundingSphere(); g.boundingSphere.radius += 40 // egilish shaderda, shuning uchun zaxira
    return g
  }
}
