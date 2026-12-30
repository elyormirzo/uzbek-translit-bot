// Anhor suvi va ko'priklar. Suv yer rasmining o'zidan bilinadi: rasmda ko'cha chizilgan joyda suv bo'lmaydi, shuning uchun ko'prik chetlari aniq chiqadi
import * as T from '../game/vendor/three.module.min.js'
import { joyla } from '../game/tarmoq.js'
import { X0, Z0, X1, Z1, KATTA, YOLLAR, ANHOR, SUV, kat } from './dunyo.js'
export const suvVaqt = { value: 0 }
const suvda = (x, z) => { const k = kat(x, z); return k >= 0 && SUV[k] }
// ko'cha suvdan o'tadigan bo'laklar: [boshi, oxiri] masofa
const kesim = (L, f) => { const R = []; let a = -1; for (let u = 0; u <= L; u += 1) { const s = suvda(...f(u)); if (s && a < 0) a = u; if (a >= 0 && (!s || u + 1 > L)) { if (u - a > 5) R.push([a, u]); a = -1 } } return R }
export const KOPRIKLAR = [] // { x, z, h, L, c }: o'rtasi, yo'nalishi, uzunligi, yarim eni
if (ANHOR.length) {
  for (const e of KATTA) for (const [a, b] of kesim(e.L, u => joyla(e, u, 0))) { const [x, z] = joyla(e, (a + b) / 2, 0); KOPRIKLAR.push({ x, z, h: e.h, L: b - a, c: e.c + 1.5 }) }
  for (const [w, P] of YOLLAR) if (w >= 5) for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], dx = P[i][0] - a, dz = P[i][1] - b, L = Math.hypot(dx, dz) || 1; for (const [p, q] of kesim(L, u => [a + dx * u / L, b + dz * u / L])) { const u = (p + q) / 2 / L; KOPRIKLAR.push({ x: a + dx * u, z: b + dz * u, h: Math.atan2(-dx, -dz), L: q - p, c: 6.4 }) } }
}
export function suvQur(rasm, CH) {
  if (!ANHOR.length) return []
  const p = [], ix = []; for (const P of ANHOR) P.forEach((a, i) => { const b = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dx = c[0] - b[0], dz = c[1] - b[1], l = Math.hypot(dx, dz) || 1, n = p.length / 3; p.push(a[0] - dz / l * 11, .05, a[1] + dx / l * 11, a[0] + dz / l * 11, .05, a[1] - dx / l * 11); if (i) ix.push(n - 2, n, n - 1, n, n + 1, n - 1) })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => +(i % 3 === 1)), 3)); g.setIndex(ix)
  const m = new T.MeshStandardMaterial({ color: '#28695f', roughness: .22, metalness: 0 })
  m.onBeforeCompile = s => { s.uniforms.uSr = { value: rasm }; s.uniforms.uSv = suvVaqt; s.uniforms.uSo = { value: new T.Vector4(X0 - CH, Z0 - CH, 1 / (X1 - X0 + CH * 2), 1 / (Z1 - Z0 + CH * 2)) }
    s.vertexShader = 'varying vec2 vSw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSw=(modelMatrix*vec4(position,1.)).xz;')
    s.fragmentShader = `varying vec2 vSw;uniform sampler2D uSr;uniform float uSv;uniform vec4 uSo;
float sh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+1.),f.x),f.y);}
float stol(vec2 p){vec2 o=vec2(-.62,.78);return sn(p*.55-o*uSv*.9)*.6+sn(p*1.7-o*uSv*1.7+9.)*.3+sn(p*4.-o*uSv*2.4)*.1;}
` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{vec2 u=(vSw-uSo.xy)*uSo.zw;vec3 y=texture2D(uSr,vec2(u.x,1.-u.y)).rgb;if(y.b-y.r<.045)discard;float w=stol(vSw);diffuseColor.rgb*=.55+w*.8;diffuseColor.rgb+=vec3(.5,.62,.6)*smoothstep(.72,.86,w)*.35;}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float a=stol(vSw),b=stol(vSw+vec2(.35,0.)),c=stol(vSw+vec2(0.,.35));normal=normalize(normal+(viewMatrix*vec4((a-b)*.9,0.,(a-c)*.9,0.)).xyz);}`) }
  const suv = new T.Mesh(g, m); suv.receiveShadow = true
  // ko'prik panjarasi: g'isht ustunlar, tosh to'sin, feruza qubbachalar
  const B = new T.BoxGeometry(1, 1, 1), S = new T.SphereGeometry(.5, 10, 8), Q = [[], [], []], o = new T.Object3D()
  for (const k of KOPRIKLAR) { const C = Math.cos(k.h), D = Math.sin(k.h), J = (l, u) => [k.x + l * C - u * D, k.z - l * D - u * C], L = k.L + 7, n = Math.max(2, Math.round(L / 4.5)); const qoy = (q, l, u, y, a, b, c) => { const [x, z] = J(l, u); o.position.set(x, y, z); o.rotation.y = k.h; o.scale.set(a, b, c); o.updateMatrix(); Q[q].push(o.matrix.clone()) }
    for (const s of [-1, 1]) { const l = s * (k.c + .5); qoy(1, l, 0, .45, .7, .9, L); qoy(1, l, 0, 1.25, .5, .22, L); for (let i = 0; i <= n; i++) { const u = (i / n - .5) * L, chet = i === 0 || i === n; qoy(0, l, u, chet ? 1.1 : .8, chet ? 1.3 : .75, chet ? 2.2 : 1.6, chet ? 1.3 : .75); if (chet) qoy(2, l, u, 2.45, 1.05, 1.2, 1.05) } } }
  return [suv, ...[[B, '#b98a58', .9], [B, '#cfc6b0', .85], [S, '#17a08f', .35]].map(([G, c, r], i) => { const I = new T.InstancedMesh(G, new T.MeshStandardMaterial({ color: c, roughness: r }), Q[i].length); Q[i].forEach((M, j) => I.setMatrixAt(j, M)); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; return I })]
}
