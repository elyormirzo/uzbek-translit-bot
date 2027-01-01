// Bosh ekran sahnasi: oldinda tanlangan jangning darvozasi va qo'shin, orqada Toshkentning taniqli binolari, ufqda Chimyon tog'lari.
// Joylashuvi haqiqiy emas, bir kadrga sig'dirilgan tasvir. Binolar "Tashkent Vibe" quruvchilaridan olinadi.
import * as T from '../game/vendor/three.module.min.js'
import { buildAtrof, buildMinora } from '../game/atrof.js'
import { buildChorsu } from '../game/chorsu.js'
import { buildDiqqat } from '../game/diqqat.js'
import { daraxtlar } from './tabiat.js'
import { X0, Z0, X1, Z1, XARITA } from './dunyo.js'
import { DARVOZALAR } from './darvoza.js'
import { nurM } from './qalqon.js'
import { tuya } from './karvon.js'
import { darvoza, qoshin, ustun, RANG } from './shakl.js'
const HP = Math.PI / 2
// darvoza va orqadagi binolar: [quruvchi, x, z, o'lcham]
const MINORA = [() => buildMinora(), -46, -215, .74], UZB = [() => buildAtrof(['xiyobon'], false), 62, -120, .9], SITI = [() => buildDiqqat('siti'), 58, -190, .8]
const TUR = {
  chorsu: ['kokcha', [[() => buildChorsu(), 30, -62, .8], MINORA, [UZB[0], 95, -150, .9]]],
  labzak: ['labzak', [[() => buildAtrof(['sirk'], false), 34, -62, .85], MINORA, [UZB[0], 100, -150, .9]]],
  samarqand: ['samarqand', [[() => buildChorsu(), 30, -62, .8], MINORA, [SITI[0], 95, -190, .8]]],
  beshyogoch: ['beshyogoch', [[() => buildDiqqat('humo'), 36, -62, .85], MINORA, [SITI[0], 80, -170, .85]]],
  qashqar: ['qashqar', [[() => buildAtrof(['teatr'], false), 36, -66, .85], MINORA, [UZB[0], 98, -150, .9]], 1],
  shimol: ['qorasaroy', [MINORA, [SITI[0], 92, -190, .8]], 0, [['sagbon', -34, -66, .35], ['chigatoy', 24, -92, -.05], ['kokcha', 66, -62, -.4]]],
  boshliq: ['taxtapul', [[MINORA[0], -40, -150, .72], [SITI[0], 92, -190, .8]], 0, null, 1]
}
export const osmon = () => new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*9.)*.08;}
void main(){vec3 d=normalize(v);float a=atan(d.x,-d.z),y=d.y;
vec3 c=mix(vec3(1.35,.62,.26),vec3(.72,.40,.36),smoothstep(0.,.13,y));c=mix(c,vec3(.10,.26,.38),smoothstep(.08,.36,y));c=mix(c,vec3(.02,.07,.13),smoothstep(.3,.85,y));
float g=exp(-pow(length(vec2((a+.30)*1.,(y-.05)*1.6))*3.4,2.));c+=vec3(1.1,.5,.18)*g;
float b=f(vec2(a*3.2,y*15.));c=mix(c,vec3(1.5,.72,.42)*(.6+g),smoothstep(.55,.78,b)*smoothstep(.02,.1,y)*smoothstep(.5,.2,y)*.6);
for(int i=0;i<3;i++){float k=float(i),t=.092-k*.026+(f(vec2(a*(3.+k*2.)+k*9.,k))-.5)*(.13-k*.03);float s=smoothstep(t,t-.004,y);vec3 m=mix(vec3(.62,.38,.36),vec3(.24,.20,.27),k*.5);if(i==0)m=mix(m,vec3(1.15,.78,.66),smoothstep(t-.03,t,y)*smoothstep(.35,.6,n(vec2(a*60.,y*90.))));c=mix(c,m,s);}
gl_FragColor=vec4(c,1.);}` }))
// tosh yo'l va tuproq
const yer = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), q = 1024 / 260, r = Math.random; g.fillStyle = '#8a7756'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1500; i++) { const x = r() * 1024, y = r() * 1024, R = 8 + r() * 46, G = g.createRadialGradient(x, y, 0, x, y, R), s = ['#6e6a3a', '#a58f68', '#75643f', '#5d6236'][r() * 4 | 0]; G.addColorStop(0, s + '66'); G.addColorStop(1, s + '00'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2) }
  const m = 512, w = 9 * q; g.fillStyle = '#5b4e3c'; g.fillRect(m - w - 4, 0, w * 2 + 8, 1024); for (let y = 0; y < 1024; y += 7) for (let x = -w; x < w; x += 9) { const s = 118 + r() * 46 | 0; g.fillStyle = `rgb(${s},${s * .9 | 0},${s * .74 | 0})`; g.fillRect(m + x + (y / 7 % 2) * 4 + .6, y + .6, 7.8, 5.8) } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const o = new T.Mesh(new T.PlaneGeometry(260, 260).rotateX(-HP), new T.MeshStandardMaterial({ map: t, roughness: .95 })); o.position.z = -40; o.receiveShadow = true; return o }

// Temir to'da boshlig'i: shahar ortidagi ulkan robot. Bo'ynida shahar darvozasining o'g'irlangan kaliti
const nurli = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), fog: false })
export function ulkan() {
  const kol = [], oyoq = [], G = new T.Group(), z = new T.MeshStandardMaterial({ color: '#4a4658', roughness: .5, metalness: .55 }), d = new T.MeshStandardMaterial({ color: '#2b2935', roughness: .6, metalness: .5 }), a = new T.MeshStandardMaterial({ color: '#7a2c76', roughness: .45, metalness: .4 }), N = nurli('#ff4fe0', 5), K = new T.MeshStandardMaterial({ color: '#ffbf3f', emissive: '#c97a10', emissiveIntensity: .9, roughness: .25, metalness: .7, fog: false })
  const q = (P, g, m, x, y, zz, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, zz); o.rotation.set(rx, ry, rz); P.add(o); return o }, b = (w, h, l) => new T.BoxGeometry(w, h, l), c = (r, R, h, n = 8) => new T.CylinderGeometry(r, R, h, n)
  // gavda: pastga toraygan zirh, qovurg'alar
  q(G, c(30, 17, 44, 8), z, 0, 78, 0, 0, HP / 4).scale.z = .62; q(G, c(15, 20, 26, 8), d, 0, 46, 0, 0, HP / 4).scale.z = .7; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) q(G, b(13, 2.2, 4), d, s * 11, 66 + i * 7, 15.5 - (3 - i) * 1.2, -.12, s * .35, -s * .2); q(G, b(15, 5, 6), a, s * 14, 97, 12, -.3, s * .3, s * .22)
    q(G, c(15, 11, 20, 6), z, s * 39, 92, 0, 0, 0, s * .32); q(G, c(15.8, 15.8, 3, 6), a, s * 36.6, 100, 0, 0, 0, s * .32); for (const i of [-1, 0, 1]) q(G, new T.ConeGeometry(2.2, 17, 4), d, s * (40 + i * 6), 109 - i * s * 0 - Math.abs(i) * 3, 0, 0, 0, -s * (.25 + i * .22)); const K = new T.Group(), O = new T.Group(); K.position.set(s * 42, 86, 0); O.position.set(s * 14, 44, 0); G.add(K, O); kol.push(K); oyoq.push(O) // yelka va son bo'g'ini: jangda qimirlaydi
    q(K, c(6, 7.5, 34, 8), d, s * 4, -18, 2, 0, 0, s * .12); q(K, c(10, 7, 32, 6), z, s * 7, -46, 7, -.25, 0, s * .04); q(K, b(11, 4, 14), N, s * 7, -35, 9).scale.set(.8, .35, 1); q(O, c(10, 12, 60, 6), z, 0, -30, 0); q(O, b(26, 8, 34), d, 0, -57, 5) }
  q(G, c(5.4, 5.4, 3, 6), N, 0, 74, 18.6, HP); q(G, c(7.4, 7.4, 2.2, 6), a, 0, 74, 18, HP)
  // bosh: tirqish ko'zli niqob, darvoza kungurasidek toj
  const B = new T.Group(); B.position.set(0, 106, 4); G.add(B); q(B, c(7, 9, 8, 8), d, 0, 0, 0); q(B, c(13, 9.5, 20, 6), z, 0, 13, 0, 0, HP / 3).scale.z = .95; q(B, c(13.6, 13.6, 3, 6), a, 0, 22, 0, 0, HP / 3); for (let i = 0; i < 6; i++) { const f = i / 6 * Math.PI * 2 + HP / 3; q(B, new T.ConeGeometry(2.6, 11, 4), d, Math.sin(f) * 11.6, 28, Math.cos(f) * 11.6) } for (const s of [-1, 1]) q(B, b(8, 1.8, 1.6), N, s * 5, 14.6, 11.6, 0, s * .22, s * .24); q(B, b(5, 9, 3), d, 0, 6.5, 10.4, .1)
  // kalit: girih yulduzli halqa, uzun o'q, tishlar; zanjirda osilgan
  const k = new T.Group(); k.position.set(0, 98, 21); G.add(k); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8; q(k, new T.TorusGeometry(1.25, .42, 5, 8), K, s * (17 - 16 * t), 5 - 13 * Math.sin(t * HP), -2 + 2 * t, 0, i % 2 ? HP * .7 : 0, s * .8) }
  // shakli Toshkent darvozalarining saqlanib qolgan ramziy kalitlariga qarab yasalgan: oval bosh, ichida ikki jingalak, tepasida tojcha, o'yma tish
  const tr = (L, r) => q(k, new T.TubeGeometry(new T.CatmullRomCurve3(L.map(([x, y]) => new T.Vector3(x, y, 0))), 26, r, 7), K, 0, -16.5, 1), oval = Array.from({ length: 24 }, (_, i) => new T.Vector3(Math.cos(i / 12 * Math.PI) * 8.2, Math.sin(i / 12 * Math.PI) * 5.6, 0)); q(k, new T.TubeGeometry(new T.CatmullRomCurve3(oval, true), 48, 1.05, 8, true), K, 0, -16.5, 1)
  for (const s of [-1, 1]) { tr([[s * .3, -5.4], [s * .9, -2.6], [s * 2.6, -.3], [s * 4.6, .1], [s * 5.7, -1.5], [s * 5, -3]], .72); q(k, new T.SphereGeometry(1.05, 8, 6), K, s * 4.8, -19.6, 1); tr([[s * 2.5, -.3], [s * 2.2, 1.6], [s * 3.1, 3.3], [s * 4.3, 4.6]], .55) }
  for (const [x, y, r] of [[0, -9.1, 1], [-1.15, -9.9, .8], [1.15, -9.9, .8]]) q(k, new T.SphereGeometry(r, 8, 6), K, x, y, 1)
  q(k, c(1.5, 2.2, 2.6, 12), K, 0, -23, 1); q(k, c(2.2, 1.6, 2.4, 12), K, 0, -25.5, 1); q(k, c(2, 2, .8, 12), K, 0, -27.2, 1); q(k, c(1.45, 1.6, 24, 12), K, 0, -38.6, 1)
  const t = new T.Shape(); [[0, 0], [2.2, 0], [2.2, .9], [8.4, .9], [8.4, 6], [6.6, 6], [6.6, 3], [5.3, 3], [5.3, 5.2], [3.7, 5.2], [3.7, 3], [2.4, 3], [2.4, 5], [0, 5]].forEach(([x, y], i) => i ? t.lineTo(x, y) : t.moveTo(x, y)); q(k, new T.ExtrudeGeometry(t, { depth: 1.5, bevelEnabled: true, bevelSize: .18, bevelThickness: .18, bevelSegments: 1 }), K, 1, -49.4, .25)
  // ko'zidan shaharga tushgan nur
  const nur = new T.Mesh(new T.CylinderGeometry(1.4, 26, 1, 28, 1, true).translate(0, -.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float y;varying vec3 n,p;void main(){y=-position.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);p=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float y;varying vec3 n,p;void main(){float k=pow(abs(dot(normalize(n),p)),1.6);gl_FragColor=vec4(vec3(1.,.25,.85)*k*(1.-y)*(1.-y*.4)*.85,1.);}' }))
  return { G, B, k, nur, N, kol, oyoq }
}

export class Menyu {
  constructor(env, tel) {
    const S = this.S = new T.Scene(), G = new T.Group(); G.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2 + 60); S.add(G); this.G = G; S.environment = env; S.environmentIntensity = .42; S.fog = new T.Fog('#8d6a68', 110, 520)
    this.kam = new T.PerspectiveCamera(34, 1, 1, 2000); S.add(new T.HemisphereLight('#8fb0d8', '#6b5136', .8)); const q = new T.DirectionalLight('#ffb877', 4.6); q.position.set(-70, 52, 62); q.castShadow = true; q.shadow.mapSize.setScalar(tel ? 1024 : 2048); Object.assign(q.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 5, far: 260 }); q.shadow.bias = -.0006; q.shadow.normalBias = .4; q.shadow.autoUpdate = false; q.shadow.needsUpdate = true; G.add(q, q.target)
    G.add(osmon(), yer()); const u = new T.Mesh(new T.CircleGeometry(880, 40).rotateX(-HP), new T.MeshStandardMaterial({ color: '#7d6c4c', roughness: 1 })); u.position.y = -.25; G.add(u)
    const [id, L, tuyalar, uzoq, yaqin] = TUR[XARITA]; this.uz = yaqin ? -112 : -178; this.uy = yaqin ? -24 : -4; const qoy = (o, x, z, h = 0, s = 1) => { o.position.set(x, 0, z); o.rotation.y = h; o.scale.setScalar(s); G.add(o); return o }
    qoy(darvoza(DARVOZALAR.find(d => d.id === id)), 0, 0, 0, 1.5).traverse(m => m.isMesh && (m.castShadow = m.receiveShadow = true)); const n = new T.PointLight('#ffb35c', 260, 40, 1.8); n.position.set(0, 6, -5); G.add(n)
    for (const [f, x, z, s] of L) { const o = f().make(false); qoy(o, x, z, HP, s) }
    // ufq bo'sh qolmasin: bog'lar
    { const D = [], P = G.position; for (let i = 0; i < (tel ? 130 : 260); i++) { const x = (Math.random() - .5) * 420, z = -40 - Math.random() * 230; if (Math.abs(x) < 12 || L.some(([, a, b, s]) => Math.abs(x - a + 16) < 86 * s && z < b + 16 && z > b - 104 * s)) continue; D.push([P.x + x, P.z + z, i % 5 ? 0 : 1]) } for (let i = 0; i < 9; i++) for (const s of [-1, 1]) D.push([P.x + s * (34 + i * 9), P.z - 6 + (i * 7 % 5) * 4, i % 3 ? 0 : 1]); for (const I of daraxtlar(D, tel)) S.add(I) }
    // Shimol: orqadagi darvozalardan boshliqqa quvvat nuri ketyapti
    if (uzoq) { const g = new T.CylinderGeometry(2.6, 1.1, 1, 14, 1, true); this.nurlar = uzoq.map(([d, x, z, h]) => { qoy(darvoza(DARVOZALAR.find(q => q.id === d)), x, z, h, 1.5); const m = new T.Mesh(g, nurM()), a = new T.Vector3(x, 12, z), b = new T.Vector3(tel ? 27 : 21, tel ? 32 : 43, -168), v = b.clone().sub(a), l = v.length(); m.position.copy(a).addScaledVector(v, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); m.material.uniforms.k.value = 1.3; G.add(m); return m }) }
    // qo'shin: darvozadan chiqib kelyapti
    for (const [t, x, z, h] of [['tank', -11, 21, .16], ['tank', 11.5, 19, -.2], ['razvedka', 0, 25, .05], ['raketali', 21, 9, -.3], ['raketali', -21, 11, .28], ['askar', -4.4, 33, 0], ['askar', 4.6, 32, 0], ['askar', -13, 33, .1], ['askar', 13.4, 31, -.12], ['askar', 0, 14, 0], ['askar', 0, 7, 0]]) if (!tuyalar || x < 5) qoy(qoshin(t, 0), x, z, Math.PI + h, t === 'askar' ? 1.12 : 1).traverse(m => m.isMesh && (m.castShadow = m.receiveShadow = true))
    const U = this.U = ulkan(); U.G.position.set(21, -8, this.uz); U.G.rotation.y = -.1; G.add(U.G); G.add(U.nur)
    // havoda uchqun va chang
    { const n = this.n = tel ? 70 : 150, p = new Float32Array(n * 3); this.u = Array.from({ length: n }, () => [Math.random() * 110 - 55, Math.random() * 46, Math.random() * 70 - 24, .4 + Math.random()]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); this.uch = new T.Points(g, new T.PointsMaterial({ color: new T.Color('#ffb45a').multiplyScalar(3), size: .32, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, fog: false })); this.uch.frustumCulled = false; G.add(this.uch) }
    if (tuyalar) for (const [i, x, z, h] of [[0, 9.5, 29, .25], [1, 14, 20.5, .45], [2, 18.5, 12, .45]]) qoy(tuya(i), x, z, Math.PI + h, 1.25).traverse(m => m.isMesh && (m.castShadow = m.receiveShadow = true)) // Qashqar yo'li karvoni
    this.B = [[-8.5, 9], [8.5, 9]].map(([x, z]) => { const o = qoy(ustun(), x, z, 0, .95); o.userData.mato.material.color.set(RANG[0].a); return o.userData.mato })
    G.updateMatrixWorld(true); G.traverse(o => { o.matrixAutoUpdate = false }); for (const o of [U.G, U.B, U.k, U.nur]) o.matrixAutoUpdate = true
  }
  // matn chapda (kompyuter) yoki pastda (telefon): kadr markazi shunga qarab suriladi
  kadr(t, w, h) { const c = this.kam, tik = w / h < .9, P = this.G.position; if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.U.G.scale.setScalar(this.k = tik ? .48 : .63); this.U.G.position.x = this.ux = tik ? 27 : 21; c.aspect = w / h; c.fov = tik ? 48 : 38; const s = tik ? 0 : Math.min(.24, .12 + 150 / w); c.setViewOffset(w, h, -w * s, tik ? h * .19 : h * .03, w, h) }
    const a = Math.sin(t * .13) * .05; c.position.set(P.x + Math.sin(a) * 86 - 4, 25 + Math.sin(t * .17) * .8, P.z + Math.cos(a) * (tik ? 112 : 92)); c.lookAt(P.x, 16, P.z - 10); for (const [i, m] of this.B.entries()) { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setZ(j, Math.sin(t * 4.4 - x * 1.4 + i) * .13 * x) } p.needsUpdate = true }
    for (const m of this.nurlar || []) m.material.uniforms.t.value = t
    // boshliq shaharni qidiradi, kalit tebranadi
    const U = this.U, f = Math.sin(t * .32) * .75 + Math.sin(t * .83) * .16; U.B.rotation.y = f * .55; U.k.rotation.z = Math.sin(t * 1.3) * .07; const k = this.k; U.G.position.y = this.uy + Math.sin(t * .6) * .7; const a0 = [this.ux + Math.sin(f * .55) * 11 * k, 120 * k + U.G.position.y, this.uz + 15 * k], b0 = [10 + f * 88, 0, -46 + Math.cos(t * .4) * 14], v = new T.Vector3(b0[0] - a0[0], b0[1] - a0[1], b0[2] - a0[2]), l = v.length(); U.nur.position.set(...a0); U.nur.scale.set(.62, l, .62); U.nur.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v.normalize())
    const q = this.uch.geometry.attributes.position; this.u.forEach(([x, y, z, s], i) => q.setXYZ(i, x + Math.sin(t * s + i) * 2.4, (y + t * s * 1.5) % 46, z + Math.cos(t * s * .7 + i) * 2)); q.needsUpdate = true }
}
