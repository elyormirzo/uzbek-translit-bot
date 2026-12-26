// Metroga kirish: turniket, eskalator. Zal gazeta.uz suratidagi zamonaviy vestibyulga qarab yasalgan
import * as T from './vendor/three.module.min.js'
import { Build, grid, art, textMat, logoMat, patch } from './real.js'
import { Person } from './people-kit.js'
const HP = Math.PI / 2, TG = Math.tan(Math.PI / 6), FA = 1.3, sp = x => .14 * Math.log(1 + Math.exp(Math.min(60, x / .14)))
export const run = rise => FA * 2 + rise / TG
export const climb = (h, rise) => TG * (sp(h - FA) - sp(h - FA - rise / TG))
// x, y0, z0 - boshlanishi, -z tomonga ketadi; sg: +1 yuqoriga, -1 pastga
export function escBody(k, x, y0, z0, rise, sg) {
  const H = run(rise), Y = h => y0 + sg * climb(h, rise), strip = (m, X, a, b, c, w = 0) => { for (const f of m === 'glass' ? [0] : [0, 1]) k.add(m, grid(36, 1, (u, t) => { const h = -.35 + u * (H + .7); if (f) t = 1 - t; return [X + w * t, Y(h) + (w ? a : a + (b - a) * t), z0 - h] }), 0, 0, 0, c) }
  for (const s of [-1, 1]) { const X = x + s * .56; for (const e of [-.03, .03]) { strip('metal', X + e, -.5, .13, '#dfe4e8'); strip('glass', X + e * .4, .13, .84, '#cfe0e8') } strip('metal', X - .1, .13, 0, '#c6cacd', .2)
    const p = []; for (let i = 0; i <= 26; i++) { const h = -.3 + i / 26 * (H + .6); p.push([X, Y(h) + .9, z0 - h]) } k.tube('matte', [[X, Y(-.3) + .2, z0 + .34], [X, Y(-.3) + .55, z0 + .56], ...p, [X, Y(H + .3) + .55, z0 - H - .56], [X, Y(H + .3) + .2, z0 - H - .34]], .042, '#17181a', { n: 70, seg: 8 }) }
  for (const h of [-.1, H + .1]) { k.box('metal', x, Y(h) + .006, z0 - h, 1.1, .02, .62, '#8f9498'); for (let i = 0; i < 12; i++) k.box('matte', x - .5 + i * .09, Y(h) + .019, z0 - h, .03, .006, .5, '#5b6064') }
  k.add('matte', grid(30, 1, (u, t) => { const h = u * H; return [x - .6 + 1.2 * t, Y(h) - .52, z0 - h] }), 0, 0, 0, '#4d5256')
}
let stepG, stepM
export class Steps { // harakatlanuvchi zinapoya
  constructor(x, y0, z0, rise, sg) {
    if (!stepG) { stepG = new T.BoxGeometry(1.0, .3, .4); const n = stepG.attributes.position.count, c = new Float32Array(n * 3).fill(.23); stepG.setAttribute('color', new T.BufferAttribute(c, 3)); const [cv, g] = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; return [c, c.getContext('2d')] })(); g.fillStyle = '#c9ccd0'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#6b7075'; for (let i = 0; i < 128; i += 5) g.fillRect(i, 0, 2, 64); g.fillStyle = '#f0b81e'; g.fillRect(0, 0, 128, 4); g.fillRect(0, 60, 128, 4); g.fillRect(0, 0, 5, 64); g.fillRect(123, 0, 5, 64); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; stepM = patch(new T.MeshStandardMaterial({ map: t, color: '#8d9196', roughness: .5, metalness: .35 })) }
    this.n = Math.ceil(run(rise) / .4); this.m = new T.InstancedMesh(stepG, stepM, this.n); this.m.frustumCulled = false; Object.assign(this, { x, y0, z0, rise, sg }); this.go(0)
  }
  go(s) { const q = new T.Matrix4(), H = this.n * .4; for (let i = 0; i < this.n; i++) { const h = (((i * .4 + s) % H) + H) % H; q.makeTranslation(this.x, this.y0 + this.sg * climb(h, this.rise) - .145, this.z0 - h); this.m.setMatrixAt(i, q) } this.m.instanceMatrix.needsUpdate = true }
}

// ------------------------------------------------ platforma uchidagi eskalator (yer osti)
const PR = 2.5, pf = {}
export const PLAT = { rise: PR, H: run(PR) }
export function platformEsc(x, name) {
  const k = pf[name] ||= (() => { const k = new Build(), z0 = PLAT.H + .75; for (const q of [-.72, .72]) escBody(k, x + q, 1.12, z0, PR, 1); const y = 1.12 + PR
    k.box('metal', x, y - .12, .35, 2.9, .22, .8, '#8f9498'); k.box('white', x, y / 2 + .4, .38, 2.86, y - 1, .5, '#8b8f92'); k.add(yolak(), new T.PlaneGeometry(2.7, 2.15), x, y + 1.08, .1, '#fff'); for (const s of [-1, 1]) k.box('metal', x + s * 1.42, y + 1.05, .3, .14, 2.3, .6, '#a9adb0'); k.box('metal', x, y + 2.24, .3, 3.0, .16, .62, '#a9adb0')
    k.box('lamp', x, y + 2.52, .42, 2.0, .42, .1, '#1f3aa8'); k.add(textMat('CHIQISH', '#1f3aa8', '#fff', true, 512, 128), new T.PlaneGeometry(1.7, .38), x, y + 2.52, .48, '#fff'); return k })()
  const g = new T.Group(), a = new Steps(x - .72, 1.12, PLAT.H + .75, PR, 1), b = new Steps(x + .72, 1.12, PLAT.H + .75, PR, 1); g.add(k.make(false), a.m, b.m); return { g, go: t => { a.go(t * .75); b.go(-t * .75) } }
}
const yolak = () => art('k1', 256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#f6f2e6'); q.addColorStop(1, '#b9b2a2'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#8f8878'; g.fillRect(74, 60, 108, 130); g.fillStyle = '#fbf6e8'; g.fillRect(82, 68, 92, 118); g.strokeStyle = '#a49c8b'; g.lineWidth = 2; for (const [a, b, c, d] of [[0, 0, 74, 60], [256, 0, 182, 60], [0, 256, 74, 190], [256, 256, 182, 190]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() } g.fillStyle = '#ffffff'; for (const t of [.1, .4, .7]) g.fillRect(128 - 40 * (1 - t), 60 * t, 80 * (1 - t), 7) }, { lit: 1 })

// ------------------------------------------------ kirish zali
const LANES = [-2.32, -1.16, 0, 1.16, 2.32], TZ = -1, EZ = -7.2, RISE = 4.4, H = run(RISE), ESC = [-2.35, 0, 2.35], BV = 1.15
const shell = {}, signs = {}
function hall(up) {
  const k = new Build(), sg = up ? 1 : -1, W = 6.4, Y = h => sg * climb(h, RISE), pl = (m, x, y, z, w, h, c, o) => k.add(m, new T.PlaneGeometry(w, h), x, y, z, c, o)
  pl('terr', 0, 0, .3, W * 2, 15.2, '#a29c92', { rx: -HP }); for (const s of [-1, 1]) { pl('white', s * W, 1.75, .3, 15.2, 3.5, '#b9bab9', { ry: -s * HP }); k.box('granite', s * (W - .03), .14, .3, .06, .28, 15.2, '#3d3f42') }
  // romb naqshli kulrang marmar ustunlar
  for (const s of [-1, 1]) for (const z of [-6.9, -.8, 4.6]) { k.box('white', s * (W - .25), 1.75, z, .5, 3.5, .9, '#8f9191'); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) for (const f of [-1, 1]) k.box('metal', s * (W - .505), .55 + i * .8 + e * .2, z + f * .17, .012, .53, .018, '#c9ccce', { rx: e * f * .72 }) }
  pl('white', 0, 1.75, 7.9, W * 2, 3.5, '#b9bab9', { ry: Math.PI }); k.box('glass', 0, 1.25, 7.8, 5.2, 2.5, .05, '#d5e4ea'); for (let i = -2; i <= 2; i++) k.box('metal', i * 1.3, 1.25, 7.78, .07, 2.5, .1, '#a7abae')
  // qora panjarali shift va chiziqli chiroqlar
  pl('matte', 0, 3.75, .3, W * 2, 15.2, '#101113', { rx: HP }); for (let x = -6.2; x < 6.4; x += .3) k.box('matte', x, 3.5, .3, .05, .13, 15.2, '#2a2c30'); for (const [x, z, l, r] of [[-3, 3, 5, .5], [1.5, 2, 6, -.35], [3.6, -2.5, 5, .55], [-1.8, -3.6, 5.5, -.5], [0, 5.6, 4, 1.2], [-4.6, -1.5, 4, .1], [4.9, 3, 4, -.1]]) k.box('lamp', x, 3.42, z, .09, .03, l, '#f3f8ff', { ry: r, glow: 1.7 })
  // turniketlar
  for (let i = 0; i < 6; i++) { const x = -2.9 + i * 1.16; for (const [y, h] of [[.5, .92]]) { k.box('metal', x, y, TZ, .24, h, 1.12, '#b3b9be'); for (const e of [-1, 1]) k.cyl('metal', x, y, TZ + e * .56, .12, .12, h, '#b3b9be', { seg: 20 }) } k.box('matte', x, .985, TZ, .27, .05, 1.2, '#17191c'); for (const e of [-1, 1]) k.cyl('matte', x, .985, TZ + e * .6, .135, .135, .05, '#17191c', { seg: 20 }); k.box('matte', x, .87, TZ, .25, .05, 1.14, '#2a2d31'); for (const e of [-1, 1]) k.box('matte', x + e * .121, .5, TZ, .006, .8, .02, '#5c6267'); k.box('matte', x, .06, TZ, .25, .1, 1.14, '#3a3d41'); k.box('lamp', x, 1.013, TZ, .025, .008, 1.1, '#bfe0ff')
    if (i < 5) { k.box('paint', x, 1.05, TZ + .42, .15, .09, .24, '#9bd321', { rx: .22 }); k.box('matte', x, 1.1, TZ + .42, .1, .01, .14, '#18221a', { rx: .22 }) } }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { k.cyl('metal', s * 4.75, .2 + i * .24, TZ, .022, .022, 3.3, '#b3b9be', { rz: HP, seg: 10 }); if (i < 3) k.cyl('metal', s * (3.15 + i * 1.55), .62, TZ, .035, .035, 1.24, '#a4a8ab', { seg: 12 }) }
  // kassa oynasi va karta avtomatlari
  k.box('matte', -W + .1, 1.6, 3.0, .2, 1.3, 2.4, '#2b2e33'); k.box('lamp', -W + .21, 1.6, 3.0, .02, 1.05, 2.1, '#dfe6e4', { glow: .8 }); k.box('white', -W + .3, .95, 3.0, .5, .06, 2.4, '#d5d5d2'); k.add(textMat('KASSA', '#1f3aa8', '#fff', true, 512, 128), new T.PlaneGeometry(1.5, .36), -W + .13, 2.55, 3.0, '#fff', { ry: HP })
  for (const z of [1.6, 2.5]) { k.box('paint', W - .35, .95, z, .6, 1.9, .72, '#2f4db3'); k.box('lamp', W - .66, 1.35, z, .02, .42, .5, '#cfe4ff', { glow: .9 }); k.box('matte', W - .66, .85, z, .03, .16, .34, '#15171a') }
  // eskalator yo'lagi
  const S = 3.55, oy = 2.75, wall = (x, w) => pl('white', x, 1.75, EZ + .1, w, 3.5, '#aeb0af'); wall(-(W + S) / 2, W - S); wall((W + S) / 2, W - S); k.box('white', 0, 3.2, EZ + .05, S * 2, .75, .14, '#9b9d9d'); const q = (m, c, f, n = 1) => { k.add(m, grid(36, n, f), 0, 0, 0, c); k.add(m, grid(36, n, (u, t) => f(u, 1 - t)), 0, 0, 0, c) }, L = H + 3.4
  for (const s of [-1, 1]) q('white', '#a5a7a7', (u, t) => { const h = u * L; return [s * S, Y(h) - 1 + (oy + 1.1) * t, EZ + .1 - h] }); q('plaster', '#d9dada', (u, t) => { const h = u * L; return [-S + 2 * S * t, Y(h) + oy, EZ + .1 - h] })
  for (const s of [-1, 1]) q('lamp', '#eef6ff', (u, t) => { const h = u * L; return [s * 1.2 - .07 + .14 * t, Y(h) + oy - .02, EZ - h] }); for (const x of ESC) escBody(k, x, 0, EZ, RISE, sg)
  for (const [a, b] of [[-S, ESC[0] - .6], [ESC[0] + .6, ESC[1] - .6], [ESC[1] + .6, ESC[2] - .6], [ESC[2] + .6, S]]) { k.box('metal', (a + b) / 2, .02, EZ + .12, b - a, .3, .08, '#b9bfc4'); q('metal', '#c3c9ce', (u, t) => { const h = -.1 + u * (H + .2); return [a + (b - a) * t, Y(h) + .13, EZ - h] }) }
  for (let h = 1.5; h < H; h += 1.9) for (const x of [-1.17, 1.17]) k.ball('metal', x, Y(h) + .17, EZ - h, .07, '#c9ccce', { s: [1, .5, 1] })
  const ye = Y(H + 1); pl('terr', 0, ye - .001, EZ - H - 2.6, S * 2, 5.2, '#a29c92', { rx: -HP }); k.box('lamp', 0, ye + 1.45, EZ - H - 3.5, S * 2, 3.2, .05, up ? '#dbeeff' : '#ffeccd', { glow: up ? 1.25 : 1.05 }); for (let i = -2; i <= 2; i++) k.box('metal', i * 1.42, ye + 1.4, EZ - H - 3.42, .1, 3, .1, '#8f9498')
  return k
}
export class Lobby {
  constructor(env) { this.scene = new T.Scene(); this.scene.environment = env; this.scene.environmentIntensity = 1.5; this.scene.background = new T.Color('#15161a'); this.scene.add(new T.HemisphereLight('#f4f8ff', '#9a938a', 1.1)); const d = new T.DirectionalLight('#ffffff', 1.1); d.position.set(2, 6, 4); this.scene.add(d); this.cam = new T.PerspectiveCamera(60, 1, .05, 80)
    const g = new T.PlaneGeometry(.42, .72), m = new T.MeshPhysicalMaterial({ color: '#a9d8e4', transparent: true, opacity: .42, roughness: .05, side: T.DoubleSide }); this.leaf = []; for (const x of LANES) for (const s of [-1, 1]) { const a = new T.Mesh(g, m); a.position.set(x + s * .25, .56, TZ); a.userData = { x, s, o: 0 }; this.leaf.push(a); this.scene.add(a) }
    const cc = document.createElement('canvas'); cc.width = 256; cc.height = 160; const q = cc.getContext('2d'), r = q.createLinearGradient(0, 0, 256, 160); r.addColorStop(0, '#1d49b8'); r.addColorStop(1, '#27a0d8'); q.fillStyle = r; q.fillRect(0, 0, 256, 160); q.fillStyle = '#fff'; q.font = '700 40px "PT Sans",sans-serif'; q.fillText('METRO', 20, 60); q.font = '20px "PT Sans",sans-serif'; q.fillText('Yo‘l kartasi', 20, 92); const ct = new T.CanvasTexture(cc); ct.colorSpace = T.SRGBColorSpace; this.card = new T.Mesh(new T.PlaneGeometry(.171, .108), new T.MeshStandardMaterial({ map: ct, roughness: .4, side: T.DoubleSide })); this.scene.add(this.card)
    this.dot = new T.Mesh(new T.CircleGeometry(.035, 20), new T.MeshBasicMaterial({ color: '#ff5a3c', toneMapped: false })); this.dot.rotation.x = -HP + .22; this.dot.position.set(-.58, 1.113, TZ + .42); this.scene.add(this.dot)
    this.npc = [[4, 0, 0], [6, 0, 6.5], [9, 0, 13.5], [0, 0, 18.5], [2, 1, 2], [7, 1, 8], [8, 1, 14.5], [11, 1, 19.5]].map(([w, out, s]) => { const p = new Person(w, patch); this.scene.add(p.g); return { p, out, s, ph: w } }) }
  open(name, up) {
    if (this.body) this.scene.remove(...this.body); const sg = this.sg = up ? 1 : -1, key = name + up, k = signs[key] ||= (() => { const k = new Build(), t = name.toUpperCase(); k.box('lamp', 0, 2.86, EZ + .55, 4.3, .56, .16, '#1f3aa8'); for (const e of [-1.9, 1.9]) k.cyl('metal', e, 3.3, EZ + .55, .02, .02, .5, '#999'); k.add(textMat(t, '#1f3aa8', '#fff', true, 1024, 128), new T.PlaneGeometry(3.4, .42), .22, 2.86, EZ + .64, '#fff'); k.add(logoMat(), new T.CircleGeometry(.21, 32), -1.8, 2.86, EZ + .64, '#fff'); k.add(textMat('PLATFORMAGA', '#15171a', '#8ff06a', true, 512, 64), new T.PlaneGeometry(1.5, .19), 0, 2.43, EZ + .64, '#fff'); return k })()
    this.st = ESC.map((x, i) => new Steps(x, 0, EZ, RISE, sg)); this.body = [(shell[up] ||= hall(up)).make(false), k.make(false), ...this.st.map(s => s.m)]; this.scene.add(...this.body); this.t = 0; this.z = 4.6; this.x = 0; this.phase = 'walk'; this.tap = 0; this.h = 0; this.done = false; this.v = 0
  }
  touch() { if (this.phase !== 'card') return false; this.phase = 'tap'; this.tap = 0; return true }
  // qadam: 'card' - kutish, 'in' - ichkarida, 'ride' - eskalatorda; tugasa true
  step(dt, calm) {
    this.t += dt; const damp = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt)); let want = 0
    if (this.phase === 'walk') { want = Math.min(1.7, (this.z - .55) * 1.6); if (this.z < .62) this.phase = 'card' }
    if (this.phase === 'tap') { this.tap += dt; if (this.tap > .75) this.phase = 'in' }
    if (this.phase === 'in') { want = 1.7; if (this.z < EZ + .1) { this.phase = 'ride'; this.h = -.1 } }
    if (this.phase === 'ride') { this.h += dt * (this.h < .4 || this.h > H - .4 ? 1.5 : BV + .45); this.z = EZ - this.h } else { this.v = damp(this.v, Math.max(0, want), 7); this.z -= this.v * dt }
    const y = this.phase === 'ride' ? this.sg * climb(this.h, RISE) : 0, bob = calm || this.phase === 'ride' ? 0 : Math.sin(this.t * 8.5) * .018 * this.v / 1.7, c = this.cam; c.position.set(0, 1.62 + y + bob, this.z + .5)
    const r = this.phase === 'ride' ? Math.min(1, this.h / 2) * Math.min(1, Math.max(0, (H + .3 - this.h) / 2)) : 0; this.r = damp(this.r || 0, r, 5); const near = this.phase === 'card' || this.phase === 'tap' ? 1 : 0; this.nr = damp(this.nr || 0, near, 4); c.lookAt(-.18 * this.nr, c.position.y - .12 - this.nr * .5 + this.sg * this.r * 1.35, this.z - 3)
    const u = this.phase === 'tap' ? Math.min(1, this.tap / .3) : 0; this.card.visible = near > 0; if (near) { const e = u * u * (3 - 2 * u); this.card.position.set(-.3 - .28 * e, 1.24 - .09 * e, this.z - .42 + (TZ + .44 - this.z + .42) * e); this.card.rotation.set(-1.15 - .18 * e, .1 * (1 - e), .12 * (1 - e)) } this.dot.material.color.set(this.phase === 'walk' || this.phase === 'card' || (this.phase === 'tap' && this.tap < .3) ? '#ff5a3c' : '#4dff7a')
    this.st.forEach((s, i) => s.go(this.t * BV * (i === 2 ? -1 : 1)))
    const D = 6.6, W1 = 13.2, all = D + H + 3, zs = LANES.map(() => 9); zs[2] = this.phase === 'in' || this.phase === 'tap' && this.tap > .35 ? Math.abs(this.z - TZ) * .5 : 9
    for (const n of this.npc) { const L = 2 + W1 + H + 2.4; n.s = (n.s + dt * (n.ride ? BV : 1.25)) % L; const s = n.out ? L - n.s : n.s, a = 7.4 - s, lane = n.out ? 4 : n.ph % 2 ? 1 : 0, ex = ESC[n.out ? 2 : 0], h = EZ - a; let x = LANES[lane], yy = 0; n.ride = h > 0 && h < H; if (a < TZ - .9) { const q = Math.min(1, (TZ - .9 - a) / (TZ - .9 - EZ)), e = q * q * (3 - 2 * q); x += (ex - x) * e } if (h > 0) yy = this.sg * climb(h, RISE)
      n.p.g.position.set(x, yy, a); n.p.g.rotation.y = n.out ? 0 : Math.PI; n.p.g.visible = a > EZ - H - 2.4; n.w = damp(n.w ?? 1, n.ride ? 0 : 1, 8); n.p.pose(this.t, n.w, n.s * 4.6, 0); zs[lane] = Math.min(zs[lane], Math.abs(a - TZ)); n.p.lod(Math.abs(a - this.z) > 6) }
    for (const l of this.leaf) { const o = zs[LANES.indexOf(l.userData.x)] < 1.15 ? 1 : 0; l.userData.o = damp(l.userData.o, o, 9); l.position.x = l.userData.x + l.userData.s * (.25 + .25 * l.userData.o); l.scale.x = 1 - .85 * l.userData.o }
    return this.phase === 'ride' && this.h > H + .5
  }
}
