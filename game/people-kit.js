// Suyakli odamlar: odam/ dagi modellarni ochadi, yurish va turish harakatini beradi
import * as T from './vendor/three.module.min.js'
const bin = (s, C) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new C(a.buffer) }
const TAU = Math.PI * 2, PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15], kit = []
let blobG, blobM; const blob = patch => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(.45, 'rgba(0,0,0,.26)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }); if (patch) patch(m); return m }
// Har odam alohida faylda (odam/0..27.js) va kerak bo'lganda yuklanadi: bir vaqtda ko'pi bilan 4 tasi. Uzilsa, qayta uriniladi
// 20-23 talaba qizlar, 24-27 bolalar
const PEOPLE = [], kut = new Map(), navbat = []; let band = 0, hal; export const ready = new Promise(r => { hal = r })
const keyingi = () => { while (band < 4 && navbat.length) ol(navbat.shift(), 0) }
const ol = (i, n) => { const K = kut.get(i); K.yurdi = 1; band++; import(`./odam/${i}.js${n ? '?' + n : ''}`).then(m => { PEOPLE[i] = m.default; kut.delete(i); for (const f of K.splice(0)) f() }, () => { if (n < 6) setTimeout(ol, 1500 * (n + 1), i, n + 1); else K.yurdi = 0 /* yana kerak bo'lsa, boshidan */ }).finally(() => { band--; keyingi(); if (!band && !navbat.length) hal(true) }) }
const kerak = (i, f) => { if (PEOPLE[i] || kit[i]) return f(); let K = kut.get(i); if (!K) { kut.set(i, K = []); navbat.push(i) } else if (!K.yurdi && !navbat.includes(i)) navbat.push(i); K.push(f); keyingi() }
// Teri mayin yaltiraydi, ko'z nam: varaqdagi joyiga qarab (tools/people/build.py dagi CELL)
const teri = m => { const f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { f.call(m, s, r); for (const [k, c] of [['vertexShader', 'uv_pars_vertex'], ['fragmentShader', 'uv_pars_fragment']]) s[k] = s[k].replace(`#include <${c}>`, T.ShaderChunk[c].replace('varying vec2 vMapUv', 'centroid varying vec2 vMapUv')); /* chetdagi piksel qo'shni katakdan rang olmasin */ s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{vec2 q=vMapUv*vec2(1024.,1280.);if(q.x>768.&&q.y>896.&&q.y<1152.)roughnessFactor=.16;else if(q.x<512.&&q.y>640.&&q.y<1152.||q.x>640.&&q.y<256.||q.x>512.&&q.y>896.&&q.y<1024.)roughnessFactor=.56;}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{vec2 q=vMapUv*vec2(1024.,1280.);if(q.x<512.&&q.y>640.&&q.y<1152.||q.x>640.&&q.y<256.||q.x>512.&&q.x<768.&&q.y>896.&&q.y<1024.){ // yorug'lik teri ichiga singadi: soya chegarasi iliq va yumshoq
float nl=dot(normal,directionalLights[0].direction),nv=saturate(dot(normal,geometryViewDir));reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.04,.017,.011)*smoothstep(-.45,.15,nl)*(1.-smoothstep(.15,.7,nl));reflectedLight.indirectDiffuse*=1.+.22*pow(1.-nv,3.);}}
#endif`) }; m.customProgramCacheKey = () => 'odam' }
export function loadPerson(i, patch) {
  if (kit[i]) return kit[i]; const d = PEOPLE[i], q = bin(d.p, Int16Array), pos = new Float32Array(q.length); for (let k = 0; k < q.length; k++) pos[k] = q[k] / 32767 * 2.2
  const at = { position: new T.BufferAttribute(pos, 3), normal: new T.BufferAttribute(bin(d.o, Int8Array), 3, true), uv: new T.BufferAttribute(bin(d.u, Uint16Array), 2, true), skinIndex: new T.BufferAttribute(bin(d.b, Uint8Array), 4), skinWeight: new T.BufferAttribute(bin(d.w, Uint8Array), 4, true) }
  const geo = d.i.map(s => { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(bin(s, Uint16Array), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.5); return g })
  // yuz qimirlashi: 0 ko'z yumish, 1 gapirganda og'iz (faqat yaqindagi modelda)
  if (d.qi) { const ix = bin(d.qi, Uint16Array), v = bin(d.qd, Int16Array), n = pos.length, M = [new Float32Array(n), new Float32Array(n)]; for (let k = 0; k < ix.length; k++) for (let a = 0; a < 6; a++) M[a / 3 | 0][ix[k] * 3 + a % 3] = v[k * 6 + a] / 32767 * d.qk; geo[0].morphAttributes.position = M.map(m => new T.BufferAttribute(m, 3)); geo[0].morphTargetsRelative = true }
  const map = new T.Texture(), im = new Image(); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; im.onload = () => { map.image = im; map.needsUpdate = true }; im.src = d.t
  const mat = new T.MeshStandardMaterial({ map, roughness: .82, alphaTest: .3, alphaToCoverage: true, side: T.DoubleSide }); if (patch) patch(mat); teri(mat)
  PEOPLE[i] = null; return kit[i] = { geo, mat, j: d.j } // matn holidagi nusxasi xotiradan bo'shatiladi
}
// Turish holatlari: 0 erkin, 1 bir oyoqqa suyanib, 2 qo'l orqada, 3 qo'l qovushtirib, 4 sumka bog'ichini ushlab
const STAND = [[0, 3], [0, 1], [0, 1], [2], [1, 4], [0, 1], [1, 2], [1], [1, 2], [0, 1], [3, 4], [1, 2], [0, 4], [0, 4], [1, 3], [2], [2], [3, 4], [1, 2], [0, 3], [4, 1], [4, 1], [0, 1], [0, 1], [0, 2], [0, 1], [4, 0], [4, 0]]
export class Person {
  constructor(i, patch) { this.g = new T.Group(); this.i = i; this.ph = Math.random() * 6.28; this.b = null; this.far = false; this.st = STAND[i][Math.random() * STAND[i].length | 0]; this.g.scale.setScalar(.97 + Math.random() * .06); kerak(i, () => this.build(patch)) }
  build(patch) {
    const k = loadPerson(this.i, patch), B = k.j.map(() => new T.Bone()); k.j.forEach((p, n) => { const a = PAR[n]; if (a < 0) B[n].position.set(...p); else { const o = k.j[a]; B[n].position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); B[a].add(B[n]) } }); for (const n of [5, 6, 8, 9]) B[n].rotation.order = 'YXZ'
    const inv = k.j.map(p => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2])), sk = new T.Skeleton(B, inv); this.g.add(B[0]); this.hip = k.j[0][1]
    const q = new T.Mesh(blobG ||= new T.PlaneGeometry(1, .8).rotateX(-Math.PI / 2), blobM ||= blob(patch)); q.position.y = .012; q.renderOrder = 1; this.g.add(q)
    this.m = k.geo.map((g, n) => { const m = new T.SkinnedMesh(g, k.mat); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.castShadow = !n; m.visible = !n === !this.far; this.g.add(m); return m }); this.b = B; this.sk = sk
  }
  // qo'lga soyabon berish yoki olib qo'yish
  soya(m) { if (this.s) this.g.remove(this.s); this.s = m || null; if (m) this.g.add(m); else this.buyum() }
  // qo'ldagi buyum: piyola, supurgi, gazeta
  buyum(m) { if (this.q) this.g.remove(this.q); this.q = m || null; if (m) this.g.add(m) }
  // Jonli holatlar. o: { o'tirish balandligi (yerdan), chor: chordona, tur: harakat, yon: suhbatdosh tomoni, f: faza }
  jon(t, o) {
    const w = o.walk || 0; this.pose(t, w, o.step || 0, o.tur === 'tel' ? 1 : 0, 0, 0); const b = this.b; if (!b || !this.g.visible) return
    const p = this.ph, r = (n, x, y = 0, z = 0) => b[n].rotation.set(x, y, z), S = (a, q, v) => { v = Math.max(0, Math.min(1, (v - a) / (q - a))); return v * v * (3 - 2 * v) }, qo = (v, d) => ((t + p * 3) % d) / d, br = Math.sin(t * 1.5 + p)
    if (o.otir != null) {
      b[0].position.y = o.otir + (o.chor ? .1 : .085); b[0].position.x = 0; r(0, -.1); r(1, .05); r(2, .07 + br * .012); r(3, 0); r(4, .02 + Math.sin(t * .3 + p) * .04, (o.yon || 0) * .5 + Math.sin(t * .31 + p) * .16)
      for (const [n, q] of [[11, 1], [14, -1]]) if (o.chor) { r(n, -1.5, q * .95, 0); r(n + 1, 2.35, 0, 0); r(n + 2, .5) } else { const k = o.osma && n === 11 ? Math.sin(t * 2.1 + p) * .16 : 0; r(n, -1.42, q * .09); r(n + 1, 1.42 + k); r(n + 2, .06) }
      r(5, -.5, 0, .1); r(6, -.75, -.35); r(8, -.5, 0, -.1); r(9, -.75, .35); r(7, .1); r(10, .1)
    }
    if (o.tur === 'choy') { const c = qo(t, 7.5), u = S(.45, .56, c) * (1 - S(.72, .84, c)); r(8, -.62 - .42 * u, 0, -.1); r(9, -.95 - 1.08 * u, .4); r(10, .1 - .25 * u); b[4].rotation.x -= .16 * u; b[3].rotation.x -= .06 * u }
    if (o.tur === 'gap') { this.yuz(t, qo(t, 9.2) < .56 ? 1 : 0); const c = qo(t, 9.2), u = S(.05, .16, c) * (1 - S(.42, .55, c)), v = Math.sin(t * 5.2) * u; b[8].rotation.x -= .35 * u; b[9].rotation.x -= .75 * u + v * .22; b[9].rotation.y += .2 * u + v * .18; const e = S(.6, .7, c) * (1 - S(.85, .95, c)); b[4].rotation.x += Math.sin(t * 6) * .07 * e; b[4].rotation.y += (o.yon || 0) * .18 }
    if (o.tur === 'oqi') { r(5, -.62, 0, .06); r(6, -1.2, -.35); r(8, -.62, 0, -.06); r(9, -1.2, .35); b[4].rotation.x = .3; b[4].rotation.y *= .3 }
    if (o.tur === 'supur') { const u = Math.sin(o.f), v = Math.cos(o.f); r(0, .1, u * .1); r(1, .16, u * .12); r(2, .2, u * .2); r(4, .2, -u * .2); r(5, -.72 - .1 * v, 0, .14 + u * .1); r(6, -.62, -.4); r(8, -.95 + .12 * v, 0, -.06 + u * .12); r(9, -.85, .5) }
    if (o.tur === 'salom') { const u = o.u; b[8].rotation.x -= 2.5 * u; b[8].rotation.z -= .35 * u; b[9].rotation.x -= .35 * u; b[9].rotation.z = Math.sin(t * 9) * .42 * u; b[4].rotation.x -= .1 * u }
    if (o.tur === 'tep') { const k = o.k; if (k > 0) { const a = k < .35 ? .75 * k / .35 : .75 - 1.65 * S(.35, .7, k) + .9 * S(.7, 1, k); r(11, a); r(12, Math.max(0, a) * 1.5 + .1); r(5, -a * .5, 0, .16); r(8, a * .5, 0, -.2); b[1].rotation.x += .1 } }
    if (o.tur === 'sot') { const c = qo(t, 11), u = S(.1, .2, c) * (1 - S(.4, .5, c)); b[8].rotation.x -= .75 * u; b[9].rotation.x -= .55 * u; b[4].rotation.y += Math.sin(t * .5 + p) * .3 }
    // bozor: tanlash, mangal yelpish, qozon kovlash, tarozi, arava itarish, boshda patnis, yuk
    if (o.tur === 'tanla') { const c = qo(t, 6.8), u = S(.08, .22, c) * (1 - S(.4, .52, c)), e = S(.55, .66, c) * (1 - S(.86, .96, c)); b[1].rotation.x += .13 + .1 * u; b[2].rotation.x += .1 + .08 * u; r(3, .1, 0); r(4, .26 - .22 * e, (u - e) * .22); r(5, -.42 - .2 * e, 0, .06); r(6, -.75 - .5 * e, -.35); r(8, -.5 - .55 * u, 0, -.06); r(9, -.8 + .35 * u + Math.sin(t * 5) * .08 * u, .3) }
    if (o.tur === 'yelp') { const u = Math.sin(t * 12) * (qo(t, 7) < .7 ? 1 : .12); b[1].rotation.x += .12; r(4, .24, 0); r(5, -.72 + Math.sin(t * 1.3) * .1, 0, .12); r(6, -.5, -.2); r(8, -.62, 0, -.14); r(9, -.72 + u * .1, .2 + u * .3); r(10, 0, u * .25) }
    if (o.tur === 'qoz') { const a = t * 1.7, x = Math.cos(a) * .13, z = Math.sin(a) * .15; b[1].rotation.x += .14 + x * .3; r(2, .08, z * .5); r(4, .3, 0); r(5, -.85 + x, 0, .1 + z); r(6, -.62, -.42); r(8, -.72 + x, 0, -.1 + z); r(9, -.62, .42) }
    if (o.tur === 'tort') { r(4, .1, Math.sin(t * .5 + p) * .3); r(8, -.95 + br * .02, 0, -.08); r(9, -.85, .12); r(5, -.6, 0, .08); r(6, -1.05 + Math.sin(t * 2.2) * .12, -.4) }
    if (o.tur === 'itar') { b[1].rotation.x += .16; r(4, -.05, Math.sin(t * .4) * .15); r(5, -.62, 0, .06); r(6, -.62, -.12); r(8, -.62, 0, -.06); r(9, -.62, .12) }
    if (o.tur === 'bosh') { r(3, 0, 0); r(4, 0, 0); r(8, -2.42, 0, -.12); r(9, -.72, .25) }
    if (o.tur === 'yuk' && this.q) { r(8, .02 - Math.sin(o.step) * .1, 0, -.09); r(9, -.1) }
    if (this.q && ['qoz', 'tort', 'bosh', 'yuk', 'yelp'].includes(o.tur)) { this.g.updateMatrixWorld(true); const g = this.g, V = g.worldToLocal(this.q.position.setFromMatrixPosition(b[o.tur === 'bosh' ? 4 : 10].matrixWorld)); if (o.tur === 'bosh') { V.y += .24; V.z += .03; this.q.rotation.set(0, 0, 0) } else if (o.tur === 'qoz') { V.lerp(g.worldToLocal(new T.Vector3().setFromMatrixPosition(b[7].matrixWorld)), .5); V.y -= .12; V.z += .16; this.q.rotation.set(-.62, 0, Math.sin(t * 1.7) * .16) } else if (o.tur === 'yelp') { V.z += .05; this.q.rotation.set(.25, b[9].rotation.y * 1.4, 0) } else if (o.tur === 'tort') { V.y += .02; V.z += .05; this.q.rotation.set(0, 0, Math.sin(t * 1.8 + p) * .1) } else { V.y -= .06; this.q.rotation.set(-Math.sin(o.step) * .1, 0, 0) } return }
    if (this.q) { if (o.tur === 'supur') { this.g.updateMatrixWorld(true); const V = this.g.worldToLocal(this.q.position.setFromMatrixPosition(b[10].matrixWorld)), W = this.g.worldToLocal(new T.Vector3().setFromMatrixPosition(b[7].matrixWorld)); V.lerp(W, .5); V.z += .04; this.q.rotation.set(-.42, Math.sin(o.f) * .3, Math.sin(o.f) * .34) } else { this.g.updateMatrixWorld(true); const V = this.g.worldToLocal(this.q.position.setFromMatrixPosition(b[10].matrixWorld)); if (o.tur === 'oqi') { V.x = 0; V.y += .05; V.z += .12; this.q.rotation.set(-.75, 0, 0) } else { V.y += .05; V.z += .05 } } }
  }
  // tirik yuz: har 2-6 soniyada ko'z yumiladi, gapirganda lab qimirlaydi
  yuz(t, gap) { const f = this.m?.[0].morphTargetInfluences; if (!f?.length) return; const d = 2.6 + (this.ph % 1) * 3, k = (t + this.ph * 5) % d, z = k < .07 ? k / .07 : k < .11 ? 1 : k < .24 ? (.24 - k) / .13 : 0; f[0] = z; f[1] = gap ? Math.max(0, Math.sin(t * 13 + this.ph) * .34 + Math.sin(t * 7.3) * .3) * gap : 0 }
  lod(far) { this.far = far; if (!this.b) return; this.m[0].visible = !far; this.m[1].visible = far }
  // walk 0..1, step - qadam fazasi (radian), phone 0..1, look - boshni burish
  // Qadam: tovon oldinda yerga tegadi (chap oyoq step = 0 da), oyoq tana ostidan orqaga o'tadi, uchi bilan itarilib, tizza oldinga bukilib qaytadi.
  // Oyoq kafti yo'li beriladi, son va boldir burchagi shundan hisoblanadi. yug: 0 yurish, 1 yugurish; w: qanchalik qo'shilishi
  qadam(step, w, yug) {
    const b = this.b, j = kit[this.i].j, H = this.hip, K = H / .926, l1 = j[11][1] - j[12][1], l2 = j[12][1] - j[13][1], c = Math.cos(step), s = Math.sin(step), M = (o, x) => { o.x += (x - o.x) * w }, bel = yug ? .06 : .02
    const D = yug ? .36 : .6, zf = (yug ? .32 : .33) * K, zb = (yug ? -.5 : -.43) * K, tush = (yug ? .075 - .035 * Math.cos(2 * step - 2.2) : .03 + .026 * Math.cos(2 * step)) * K; b[0].position.y += (H - tush - b[0].position.y) * w; M(b[0].rotation, bel); b[0].rotation.y += (-c * (yug ? .13 : .07) - b[0].rotation.y) * w; b[0].rotation.z += s * .022 * w
    for (const [n, q] of [[11, 1], [14, -1]]) {
      const u = ((step / TAU + (q > 0 ? 0 : .5)) % 1 + 1) % 1; let z, y, bur
      if (u < D) { const k = u / D, o = Math.max(0, (k - .6) / .4), t = Math.max(0, 1 - k / .18); z = zf + (zb - zf) * k; y = o * o * (yug ? .13 : .085); bur = o * o * (yug ? .95 : .62) - t * (yug ? .08 : .3); y += t * .018 }
      else { const k = (u - D) / (1 - D), e = k * k * (3 - 2 * k); z = zb + (zf - zb) * e + (yug ? .16 : .03) * Math.sin(Math.PI * k) * k; y = (yug ? .13 : .085) * (1 - k) ** 2 + (yug ? .34 : .055) * Math.sin(Math.PI * k ** (yug ? .8 : .85)) + .018 * k ** 3; bur = (yug ? .95 : .62) * (1 - k) ** 1.6 - (yug ? .08 : .3) * k ** 2 }
      const dy = j[11][1] - tush - j[13][1] - y * K, d = Math.min(l1 + l2 - .002, Math.hypot(z, dy)), al = Math.atan2(z, dy) + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), kn = Math.PI - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))))
      const A = b[n].rotation, ich = Math.asin(Math.max(0, Math.abs(j[13][0]) - (yug ? .045 : .062)) / (l1 + l2)); M(A, -al - bel); A.y += (c * (yug ? .13 : .07) - A.y) * w; A.z += (-q * ich - A.z) * w; M(b[n + 1].rotation, kn); const F = b[n + 2].rotation; M(F, bur + al - kn); F.z += (q * ich * .8 - F.z) * w
    }
  }
  pose(t, walk = 0, step = 0, phone = 0, look = 0, hold = 0) {
    const b = this.b; if (!b || !this.g.visible) return; const p = this.ph, s = Math.sin(step), c = Math.cos(step), i = 1 - walk, br = Math.sin(t * 1.5 + p), sw = Math.sin(t * .42 + p) * i, r = (n, x, y = 0, z = 0) => b[n].rotation.set(x, y, z)
    b[0].position.y = this.hip; b[0].position.x = sw * .018 + walk * s * .014; r(0, 0, 0, sw * .022); r(1, 0, walk * c * .07, -sw * .03 - walk * s * .02); r(2, br * .012 * i + walk * .03, walk * c * .08, -sw * .012); r(3, phone * .22, look * .4 - walk * c * .05); r(4, phone * .24 + Math.sin(t * .3 + p) * .03 * i, look * .6 + Math.sin(t * .23 + p * 2) * .14 * i * (1 - phone))
    for (const [n, q] of [[11, 1], [14, -1]]) { r(n, 0, 0, -sw * .022); r(n + 1, Math.max(0, q * sw) * .1 * i); r(n + 2, 0) } if (walk > .01) this.qadam(step, walk, 0)
    r(5, c * .4 * walk + .03 * br * i, 0, .02); r(6, -.14 - (.16 + Math.max(0, -c) * .26) * walk); r(8, -c * .4 * walk * (1 - phone) - phone * .22, 0, -.02 - phone * .06); r(9, (-.14 - (.16 + Math.max(0, c) * .26) * walk) * (1 - phone) - phone * 1.78, phone * .62); r(10, phone * .12);
    if (i > .01 && !hold) { const e = this.st, A = (n, x, y = 0, z = 0) => { const q = b[n].rotation; q.x += (x - q.x) * i; q.y += (y - q.y) * i; q.z += (z - q.z) * i }, f = i * (1 - phone), k = p > 3 ? 1 : -1
      if (e === 1 || e === 4) { b[0].rotation.z += k * .05 * i; b[1].rotation.z -= k * .07 * i; const n = k > 0 ? 14 : 11, o = k > 0 ? 11 : 14; b[n].rotation.x -= .2 * i; b[n].rotation.z = -k * .1 * i; b[n + 1].rotation.x += .34 * i; b[n + 2].rotation.x -= .14 * i; b[o].rotation.z = -k * .05 * i; b[0].position.x += k * .02 * i }
      if (e === 2 && !phone) { A(5, .5, 0, .04); A(6, .12, 0, -.72); A(8, .5, 0, -.04); A(9, .12, 0, .72) }
      if (e === 3 && !phone) { A(5, -.2, 0, .06); A(6, -1.12, -.95); A(8, -.24, 0, -.06); A(9, -1.2, .95) }
      if (e === 4 && f > .5) { A(8, .22, 0, -.1); A(9, -2.42, .12) }
    }
    this.yuz(t, 0)
    if (this.s) { r(8, -.42, 0, -.1); r(9, -1.62, .3); r(10, .1); this.g.updateMatrixWorld(true); this.g.worldToLocal(this.s.position.setFromMatrixPosition(b[10].matrixWorld)); this.s.position.y -= .05; this.s.position.z += .04; this.s.rotation.set(-.08 - walk * .06, 0, .1) }
    if (hold) { r(8, -2.35 + br * .015, 0, .12); r(9, -.62, 0, 0); r(10, .2) }
  }
}
