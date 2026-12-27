// Tayyor 3D mashina modellari (CC BY 4.0, mualliflari README va sozlamalarda). Fayl kelguncha mashina.js o'zi chizgan kuzov turadi, keyin almashadi
import * as T from './vendor/three.module.min.js'
import { patch, sifat } from './real.js'
const bin = (s, C) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new C(a.buffer) }
const FAYL = { neksiya: () => import('./neksiya.js'), damas: () => import('./damas.js'), matiz: () => import('./matiz.js') }, JOY = { neksiya: [-.37, .42, .01], damas: [-.36, .8, -.7], matiz: [-.34, .5, -.08] } // JOY: haydovchi o'rni
const tayyor = {}, yuk = {}, qism = {}, mat = {}, rangli = {}
export const bormi = t => !!FAYL[t], keldimi = t => !!tayyor[t], haydovchiJoy = t => JOY[t]
export const yukla = t => yuk[t] ||= FAYL[t]().then(m => { tayyor[t] = m.M; return true }).catch(() => false)
const och = (t, past) => qism[t + past] ||= tayyor[t][past ? 'kam' : 'kop'].map(d => { const q = bin(d.p, Int16Array), p = new Float32Array(q.length), k = tayyor[t].q / 32767; for (let i = 0; i < q.length; i++) p[i] = q[i] * k; return { p, n: bin(d.n, Int8Array), u: bin(d.u, Uint16Array), b: bin(d.b, Uint8Array), i: bin(d.i, Uint16Array) } })
const rasm = (s, rang) => { const x = new T.Texture(), im = new Image(); x.flipY = false; x.anisotropy = 8; if (rang) x.colorSpace = T.SRGBColorSpace; im.onload = () => { x.image = im; x.needsUpdate = true }; im.src = s; return x }
const material = (t, past) => mat[t + past] ||= (() => { const d = tayyor[t], o = rasm(d.orm); return patch(new (past ? T.MeshStandardMaterial : T.MeshPhysicalMaterial)({ map: rasm(past ? d.rangT : d.rang, 1), vertexColors: true, side: T.DoubleSide, envMapIntensity: 1.6, ...(past ? { roughness: 1, roughnessMap: o } : { roughness: 1, metalness: 1, roughnessMap: o, metalnessMap: o, clearcoat: 1, clearcoatMap: o, clearcoatRoughness: .04, ...(d.nor && { normalMap: rasm(d.nor), normalScale: new T.Vector2(1, -1) }) }) })) })()
const geo = (L, c) => { let n = 0, m = 0; for (const [q] of L) { n += q.p.length / 3; m += q.i.length } const p = new Float32Array(n * 3), o = new Int8Array(n * 3), u = new Uint16Array(n * 2), r = new Uint8Array(n * 3), ix = new Uint16Array(m), k = c && new T.Color(c).toArray().map(v => Math.round(v * 255)); let a = 0, b = 0
  for (const [q, d, s] of L) { const N = q.p.length / 3; for (let i = 0; i < N; i++) { const j = (a + i) * 3, e = i * 3; p[j] = q.p[e] * s + d[0]; p[j + 1] = q.p[e + 1] + d[1]; p[j + 2] = q.p[e + 2] * s + d[2]; o[j] = q.n[e] * s; o[j + 1] = q.n[e + 1]; o[j + 2] = q.n[e + 2] * s; for (let h = 0; h < 3; h++) r[j + h] = q.b[i] && k ? k[h] : 255 } u.set(q.u, a * 2); for (let i = 0; i < q.i.length; i++) ix[b + i] = q.i[i] + a; a += N; b += q.i.length }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(o, 3, true)); g.setAttribute('uv', new T.BufferAttribute(u, 2, true)); g.setAttribute('color', new T.BufferAttribute(r, 3, true)); g.setIndex(new T.BufferAttribute(ix, 1)); return g }
// gild: g'ildiraklari kuzov bilan bitta bo'lak (haydalmaydigan mashina); aks holda alohida qaytadi
export function model(t, c, gild, oynaMat) {
  const past = sifat.q < 1 ? 1 : 0, key = t + c + gild + past, [K, O, W] = och(t, past), D = tayyor[t], O0 = [0, 0, 0], q = rangli[key] ||= { k: geo([[K, O0, 1], ...(gild ? D.g.map(p => [W, p, p[0] < 0 ? -1 : 1]) : [])], c), o: rangli[t + past] ||= (() => { const g = geo([[O, O0, 1]]), a = g.attributes.color; const z = new T.Color('#1b2529').toArray(); for (let i = 0; i < a.count; i++) a.setXYZ(i, ...z); return g })(), w: gild ? null : geo([[W, O0, 1]]) }
  const G = new T.Group(), m = new T.Mesh(q.k, material(t, past)), o = new T.Mesh(q.o, oynaMat); m.castShadow = m.receiveShadow = true; m.userData.kuzov = 1; o.renderOrder = 1; G.add(m, o)
  if (!gild) G.userData.wheels = D.g.map(p => { const w = new T.Group(), e = new T.Mesh(q.w, m.material); e.castShadow = true; w.add(e); w.rotation.order = 'YXZ'; if (p[0] < 0) w.rotation.y = Math.PI; w.position.set(...p); w.userData.R = D.R; G.add(w); return w })
  return G
}
