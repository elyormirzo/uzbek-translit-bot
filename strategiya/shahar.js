// Shahar ko'rinishi: yer (haqiqiy ko'chalar), uylar, obidalar, transport. Obidalar, uylar va tramvay-avtobuslar game/ dagi quruvchilardan olinadi.
import * as T from '../game/vendor/three.module.min.js'
import { Build, M as MAT, makeMaterials, rng, sifat, kech } from '../game/real.js'
import { tayyorla, apartment, house } from '../game/uylar.js'
import { buildChorsu } from '../game/chorsu.js'
import { buildMinora, buildAtrof } from '../game/atrof.js'
import { mashina } from '../game/mashina.js'
import { buildTram } from '../game/tramvay.js'
import { avtobus } from '../game/avtobus.js'
import { joyla } from '../game/tarmoq.js'
import { buildOsh } from '../game/oshmarkazi.js'
import { buildObida } from '../game/obida.js'
import { buildDiqqat } from '../game/diqqat.js'
import { buildYangi } from '../game/yangi.js'
import { mahalla, daraxtlar } from './tabiat.js'
import { darvoza } from './shakl.js'
import { DARVOZALAR } from './darvoza.js'
import { suvQur } from './suv.js'
import { X0, Z0, X1, Z1, KAT, NX, NZ, KATTA, YOLLAR, BAZA, OMBORLAR, NUQTALAR, JOYLAR, UYLAR, QATOR, DARAXTLAR, TOSIQ, XARITA, himoyaTor, kat, TUR, SUV, ANHOR } from './dunyo.js'
const HP = Math.PI / 2, TAU = Math.PI * 2, CH = 70 // CH - yer rasmining xaritadan tashqari chekkasi

// ---------------- yer rasmi: q piksel/metr
export function yerRasm(q) {
  const W = (X1 - X0 + CH * 2) * q, H = (Z1 - Z0 + CH * 2) * q, c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); const g = c.getContext('2d'), r = rng(9), p = (x, z) => [(x - X0 + CH) * q, (z - Z0 + CH) * q]
  const yol = (P, w, s) => { g.strokeStyle = s; g.lineWidth = w * q; g.beginPath(); P.forEach((a, i) => i ? g.lineTo(...p(...a)) : g.moveTo(...p(...a))); g.stroke() }, kop = (P, s) => { g.fillStyle = s; g.beginPath(); P.forEach((a, i) => i ? g.lineTo(...p(...a)) : g.moveTo(...p(...a))); g.fill() }, dog = (x, z, R, s) => { const [a, b] = p(x, z), G = g.createRadialGradient(a, b, 0, a, b, R * q); G.addColorStop(0, s); G.addColorStop(1, s.slice(0, 7) + '00'); g.fillStyle = G; g.fillRect(a - R * q, b - R * q, R * 2 * q, R * 2 * q) }
  g.fillStyle = '#8f8467'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) dog(X0 - CH + r() * (X1 - X0 + CH * 2), Z0 - CH + r() * (Z1 - Z0 + CH * 2), 5 + r() * 24, ['#6f733f99', '#5c6b3599', '#a5977566', '#75664788'][r() * 4 | 0])
  for (const [x, z] of DARAXTLAR) dog(x, z, 9, '#4d6630cc'); for (const [x, z, w, d] of UYLAR) dog(x, z, Math.max(w, d) * .9, '#8d826c99')
  g.lineCap = g.lineJoin = 'round'
  g.shadowBlur = 5 * q; for (const [i, P] of himoyaTor.entries()) { const c = (XARITA === 'labzak' ? i < 2 : XARITA === 'shimol' ? i === 0 : XARITA === 'chorsu' && (i === 3 || i === 4)) ? '#6c7d42' : '#a89d85'; g.shadowColor = c; kop(P, c) } g.shadowBlur = 0; g.shadowColor = 'transparent' // planetariy bog'i va Hazrati Imom oldi ko'kalamzor
  for (const [w, P] of YOLLAR) if (w < 5) { yol(P, 5.6, '#7d735c'); yol(P, 4, '#958b75') }
  for (const P of ANHOR) { yol(P, 26, '#9b9078'); yol(P, 22.4, '#cbc3b0'); yol(P, 20.6, '#1f5f6b') } // Anhor: tosh qirg'oq va suv
  for (const [w, P] of YOLLAR) if (w >= 5) yol(P, 13, '#a0957e'); for (const e of KATTA) yol([[e.a.x, e.a.z], [e.b.x, e.b.z]], e.c * 2 + 13, '#a39985')
  for (const [w, P] of YOLLAR) if (w >= 5) yol(P, 10.6, '#515252'); for (const e of KATTA) yol([[e.a.x, e.a.z], [e.b.x, e.b.z]], e.c * 2 + 1, '#cfc8b8'); for (const e of KATTA) yol([[e.a.x, e.a.z], [e.b.x, e.b.z]], e.c * 2, '#46484a')
  // asfalt: g'ildirak izi, yamoq, yoriq va moy dog'lari
  for (const e of KATTA) { for (const l of [-e.c * .62, -e.c * .38, e.c * .38, e.c * .62]) yol([joyla(e, 0, l), joyla(e, e.L, l)], 1.1, '#2b2c2d38'); for (let i = 0; i < e.L / 9; i++) { const u = r() * e.L, l = (r() - .5) * e.c * 1.8, v = r(); if (v < .3) yol([joyla(e, u, l), joyla(e, u + 2 + r() * 6, l)], 1 + r() * 2.2, r() < .5 ? '#35373866' : '#5a5b5a55'); else if (v < .75) { const P = [[u, l]]; for (let q = 0; q < 6; q++) P.push([P[q][0] + (r() - .3) * 2.6, P[q][1] + (r() - .5) * 2.4]); yol(P.map(([a, b]) => joyla(e, a, b)), .14, '#1f2021aa') } else dog(...joyla(e, u, l), .8 + r() * 1.6, '#1d1d1c88') } }
  // bazalar: harbiy beton maydon, choklar, moy dog'lari, sariq-qora chekka
  for (const [n, b] of BAZA.entries()) { const [x, z] = p(b.x, b.z), U = n ? ['#5d5a5c', '#636062', '#575456'] : ['#85827a', '#8c8981', '#7e7b73']; g.save(); g.beginPath(); g.arc(x, z, (b.r + 1) * q, 0, TAU); g.fillStyle = n ? '#454345' : '#65625b'; g.fill(); g.clip(); for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) { g.fillStyle = U[r() * 3 | 0]; g.fillRect(x + i * 6 * q + .5, z + j * 6 * q + .5, 6 * q - 1, 6 * q - 1); if (r() < .14) { g.fillStyle = '#00000014'; g.fillRect(x + i * 6 * q + .5, z + j * 6 * q + .5, 6 * q - 1, (2 + r() * 4) * q) } }
    // o'z bazamizda sakkiz qirrali yulduz naqshli tosh yotqizilgan
    if (!n) { const yul = (R, w, c) => { for (const f of [0, Math.PI / 4]) { g.strokeStyle = c; g.lineWidth = w * q; g.beginPath(); for (let i = 0; i < 4; i++) { const a = f + i * HP + HP / 2; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R * q, z + Math.sin(a) * R * q) } g.closePath(); g.stroke() } }, ay = (R, w, c) => { g.strokeStyle = c; g.lineWidth = w * q; g.beginPath(); g.arc(x, z, R * q, 0, TAU); g.stroke() }; g.lineJoin = 'miter'; g.globalAlpha = .42; ay(33, 1.6, '#a88a5c'); ay(33, .5, '#2a5a86'); yul(32, 2, '#b79a6a'); yul(32, .8, '#1f7f86'); yul(24, 1.4, '#a88a5c'); yul(24, .5, '#2a5a86'); ay(b.r - 7, 2.4, '#a88a5c'); ay(b.r - 7, .5, '#1f7f86'); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, R = (b.r - 7) * q; g.save(); g.translate(x + Math.cos(a) * R, z + Math.sin(a) * R); g.rotate(a + Math.PI / 4); g.fillStyle = i & 1 ? '#2a5a86' : '#1f7f86'; g.fillRect(-.7 * q, -.7 * q, 1.4 * q, 1.4 * q); g.restore() } g.lineJoin = 'round'; g.globalAlpha = 1 }
    for (let i = 0; i < 70; i++) dog(b.x + (r() - .5) * b.r * 2, b.z + (r() - .5) * b.r * 2, 1.5 + r() * 7, ['#2a272366', '#3a342a44', '#b0aa9a44'][r() * 3 | 0]); for (let i = 0; i < 26; i++) { const P = [[b.x + (r() - .5) * b.r * 1.8, b.z + (r() - .5) * b.r * 1.8]]; for (let k = 0; k < 7; k++) P.push([P[k][0] + (r() - .5) * 4, P[k][1] + (r() - .5) * 4]); yol(P, .13, '#2b282499') } g.restore()
    g.lineWidth = 1.5 * q; g.strokeStyle = '#25272a'; g.beginPath(); g.arc(x, z, b.r * q, 0, TAU); g.stroke(); g.setLineDash([2 * q, 2 * q]); g.strokeStyle = n ? '#8e2f86' : '#1a8f92'; g.beginPath(); g.arc(x, z, b.r * q, 0, TAU); g.stroke(); g.setLineDash([]); g.lineWidth = .35 * q; g.strokeStyle = n ? '#8e2f8688' : '#d8d2c066'; g.beginPath(); g.arc(x, z, (b.r - 3) * q, 0, TAU); g.stroke() }
  // relslar va bo'laklar
  g.lineCap = 'butt'; for (const e of KATTA) { const P = (l, a = e.sa + 3, b = e.L - e.sb - 3) => [joyla(e, a, l), joyla(e, b, l)]; if (e.rel) { for (const l of [-3.2, 3.2]) { yol(P(l, 0, e.L), 2.7, '#6f6a62'); for (const s of [-.76, .76]) yol(P(l + s, 0, e.L), .18, '#b9b7b0') } g.setLineDash([3 * q, 5 * q]); for (const l of [-9.4, 9.4]) yol(P(l), .22, '#d5d0c2'); g.setLineDash([]) } else { g.setLineDash([3 * q, 4 * q]); yol(P(0), .24, '#d5d0c2'); g.setLineDash([]) }
    for (const [n, u] of [[e.a, e.sa + 2.6], [e.b, e.L - e.sb - 2.6]]) if (n.svet) for (let l = -e.c + 1; l < e.c; l += 1.7) yol([joyla(e, u - 1.7, l), joyla(e, u + 1.7, l)], .8, '#cfcabd') }
  // egallash doirasi: naqshli aylana
  for (const n of NUQTALAR) { const [x, z] = p(n.x, n.z); g.strokeStyle = '#e8e2d088'; g.lineWidth = .4 * q; g.beginPath(); g.arc(x, z, n.r * q, 0, TAU); g.stroke(); g.setLineDash([2.2 * q, 2.2 * q]); g.lineWidth = .8 * q; g.strokeStyle = '#19b5a4cc'; g.beginPath(); g.arc(x, z, (n.r - 1.7) * q, 0, TAU); g.stroke(); g.setLineDash([]) }
  // mayda dona va yoriqlar
  g.globalAlpha = .1; for (let i = 0; i < W * H / 260; i++) { g.fillStyle = r() < .5 ? '#fff' : '#2c2413'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2) } g.globalAlpha = 1
  return c }

// yer materiali: yaqinda don, tosh, o't va asfalt g'adir-budurligi (rangiga qarab tanlanadi)
const yerMat = map => { const m = new T.MeshStandardMaterial({ map, roughness: .95 }); m.onBeforeCompile = s => { s.uniforms.uYo = { value: new T.Vector2(1 / (X1 - X0 + CH * 2), 1 / (Z1 - Z0 + CH * 2)) }; s.vertexShader = 'varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz;'); s.fragmentShader = `varying vec2 vW;uniform vec2 uYo;
float yh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float yn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(yh(i),yh(i+vec2(1,0)),f.x),mix(yh(i+vec2(0,1)),yh(i+1.),f.x),f.y);}
float yb;
` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
vec3 yc=diffuseColor.rgb;{vec2 w=vec2(yn(vW*.22),yn(vW*.22+31.))-.5;w+=(vec2(yn(vW*.9+5.),yn(vW*.9+47.))-.5)*.5;vec3 y2=texture2D(map,vMapUv+w*vec2(7.,-7.)*uYo).rgb;float m1=max(yc.r,yc.g),m2=max(y2.r,y2.g),g1=(min(yc.r,yc.g)-yc.b)/max(m1,.01),g2=(min(y2.r,y2.g)-y2.b)/max(m2,.01);yc=mix(yc,y2,smoothstep(.34,.42,min(g1,g2))*smoothstep(.42,.34,max(m1,m2)));}float mx=max(yc.r,max(yc.g,yc.b)),mn=min(yc.r,min(yc.g,yc.b)),toy=(mx-mn)/max(mx,.001);float asf=smoothstep(.2,.1,toy),ot=smoothstep(.0,.06,yc.g-yc.r+.035)*(1.-asf);
float uz=1.-smoothstep(.12,.5,fwidth(vW.x)),n1=yn(vW*.13),n2=yn(vW*.7+n1*2.),n3=yn(vW*3.1),n4=yn(vW*9.);
float don=mix(.5,n4*.55+n3*.45,uz);vec3 tup=yc*(.72+n1*.32+n2*.26);tup*=mix(.86+don*.28,.93+don*.14,asf);
float ut=smoothstep(.45,.75,n2*.6+n3*.4)*(1.-asf);tup=mix(tup,vec3(.10,.125,.045)*(.6+don*.9),ut*(.22+ot*.5));tup=mix(tup,tup*vec3(1.16,1.05,.88),(1.-asf)*(1.-ot)*n1*.7);
vec2 tk=floor(vW*1.7);float th=yh(tk);vec2 ts=fract(vW*1.7)-.5-(vec2(yh(tk+7.),yh(tk+19.))-.5)*.6;float tosh=step(.9,th)*uz*(1.-asf)*smoothstep(.2,.08,length(ts*vec2(1.,1.3)));tup*=1.+tosh*(th*6.-5.5);diffuseColor.rgb=tup;yb=(n2*.10+n3*.022+ut*n3*.03)*uz;`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec3 R1=cross(q1,normal),R2=cross(normal,q0);float dt=dot(q0,R1);vec3 gr=sign(dt)*(dFdx(yb)*R1+dFdy(yb)*R2);normal=normalize(abs(dt)*normal-gr);}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.97,.72+don*.2,asf);') }; return m }

// ---------------- hammasini yig'ish
export function shaharQur(tel, dona) {
  sifat.q = tel ? .5 : 1; makeMaterials(); tayyorla(); kech.value.set(0, 0); const S = new T.Group(), r = rng(21), M = new T.Matrix4(), V = new T.Vector3(), W = new T.Quaternion(), O = new T.Vector3(1, 1, 1), Y = new T.Vector3(0, 1, 0), U = new T.Euler()
  // bir xil materialli bo'laklar katta parchalarga birlashtiriladi: chizish soni kamayadi
  const BL = new Map(), qosh = (k, x, z, h) => { M.compose(V.set(x, 0, z), W.setFromAxisAngle(Y, h), O); const nm = new T.Matrix3().getNormalMatrix(M); for (const [m, g] of k.geos()) { const key = Math.floor((x - X0) / 250) + '/' + Math.floor((z - Z0) / 250); let b = BL.get(key); if (!b) BL.set(key, b = new Map()); let L = b.get(m); if (!L) b.set(m, L = []); g.attributes.position.applyMatrix4(M); g.attributes.normal.applyNormalMatrix(nm); L.push(g) } }
  const yer = yerRasm(tel ? 2.2 : 4), yt = new T.CanvasTexture(yer); yt.colorSpace = T.SRGBColorSpace; yt.anisotropy = 8; { const g = new T.PlaneGeometry(X1 - X0 + CH * 2, Z1 - Z0 + CH * 2).rotateX(-HP), m = new T.Mesh(g, yerMat(yt)); m.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2); m.receiveShadow = true; S.add(m) }
  for (const m of suvQur(yt, CH)) S.add(m)
  // atrofdagi shahar: Tashkent Vibe xaritasi (xarita.webp, 1 piksel = 1 m, chap yuqori burchagi -1770, -1750)
  new T.TextureLoader().load(new URL('../game/xarita.webp', import.meta.url).href, t => { t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(2315, 2990).rotateX(-HP), new T.MeshBasicMaterial({ map: t, color: '#4a4840' })); m.position.set(-1770 + 1157.5, -.6, -1750 + 1495); dona(m); S.add(m) })
  // katta uylar: haqiqiy fasad (uylar.js materiallari)
  const kichik = []; for (const [i, [x, z, w, d, n, a]] of UYLAR.entries()) { if (n < 3) { const b = Math.max(1, Math.round(w / Math.max(5.5, d))), e = w / b; for (let q = 0; q < b; q++) { const o = (q + .5) * e - w / 2; kichik.push([x + o * Math.cos(a), z - o * Math.sin(a), e, d, n, a, b > 1]) } continue }
    const k = new Build(), h = n * 3.2, H = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 4375.5) % 1, F = H < .42 ? 'ghisht' : H < .74 ? 'panhouse' : 'oqhouse', dv = F === 'ghisht' ? 'ghdevor' : 'devor', c = ['#ffffff', '#fff1d6', '#f8cfb2', '#cbe0ee', '#d2e6cc'][H * 50 % 5 | 0]; k.box(dv, 0, h / 2, 0, w, h, d, c); for (const [ox, oz, ry, l] of [[0, d / 2 + .05, 0, w], [0, -d / 2 - .05, Math.PI, w], [w / 2 + .05, 0, HP, d], [-w / 2 - .05, 0, -HP, d]]) { const g = new T.PlaneGeometry(l, h), u = g.attributes.uv, m = Math.max(1, Math.round(l / 3.2)); for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) * m / 2, u.getY(j) * h / 6.4); k.add(F, g, ox, h / 2, oz, c, { uv: 1, ry }) }
    k.box('devor', 0, h + .2, 0, w + .5, .5, d + .7, '#c9c0b0'); k.box('devor', w * .2, h + 1, 0, 2.6, 1.4, 2.4, '#d5cdbd'); k.box('plaster', -w * .2, h + .5, 0, w * .3, .12, d * .5, '#a9a294'); qosh(k, x, z, a) }
  // ko'cha bo'yidagi qator: ko'pi bilan 3 qavat, aks holda uylar ko'chani to'sib qo'yadi
  for (const [i, { k: b, s, t }] of QATOR.entries()) { const k = new Build(), q = rng(i + 3), y = s ? 1 : -1; if (t === 'm') { let z = 0; for (const w of [11, 14, 15]) if (z + w <= b.l + 1) { house(k, q, y, y * (b.e.c + 13), z, w); z += w } } else apartment(k, q, y, y * (b.e.c + 13), 2, Math.min(37, b.l - 1), 3, false); qosh(k, b.X, b.Z, b.h) }
  for (const b of BL.values()) for (const [m, L] of b) { let n = 0; for (const g of L) n += g.attributes.position.count; const G = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = new Float32Array(n * s); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length } G.setAttribute(k, new T.BufferAttribute(a, s)) } const x = new T.Mesh(G, typeof m === 'string' ? MAT[m] : m); x.castShadow = !tel && m !== 'glass'; x.receiveShadow = true; S.add(x) }
  for (const m of mahalla(kichik, tel)) S.add(m)
  // daraxtlar: haqiqiy joyida va ko'cha bo'ylab
  const D = [...DARAXTLAR]; for (const e of KATTA) for (let u = 14; u < e.L - 10; u += 15) for (const s of [-1, 1]) { const [x, z] = joyla(e, u + r() * 4, s * (e.c + 5.2)), k = kat(x, z), nTer = r() < .22 ? 1 : 0; if (k < 0 || TUR[k] || SUV[k] || OMBORLAR.some(o => Math.hypot(o.x - x, o.z - z) < 14) || r() < .3) continue; D.push([x, z, nTer]) }
  for (let i = 3; i < UYLAR.length; i += tel ? 9 : 4) { const [x, z, w, d] = UYLAR[i], a = r() * TAU, R = Math.max(w, d) * .5 + 3.5, X = x + Math.cos(a) * R, Y = z + Math.sin(a) * R, k = kat(X, Y); if (k >= 0 && !TUR[k] && !SUV[k] && !BAZA.some(b => Math.hypot(b.x - X, b.z - Y) < b.r + 6)) D.push([X, Y, r() < .16 ? 1 : 2]) }
  if (MAT.leaf?.color) { MAT.leaf.color.setRGB(2.3, 2.5, 1.5); MAT.leaf.alphaTest = .24; MAT.leaf.roughness = .9 }
  for (const I of daraxtlar(D, tel)) S.add(I)
  // obidalar: o'yinning himoyalangan joylari
  const qur = { chorsu: buildChorsu, eskijova: () => buildAtrof(['bozor', 'ESKI JO‘VA BOZORI'], false), sirk: () => buildAtrof(['sirk'], false), qodiriy: () => buildAtrof(['qodiriy'], false) }
  for (const id of ['shayx', 'jasorat', 'dostlik', 'humo', 'siti']) qur[id] = () => buildDiqqat(id); qur.ippodrom = () => buildYangi('ippodrom'); qur.minora = buildMinora; qur.beshqozon = buildOsh
  for (const n of NUQTALAR) { const d = n.darvoza && DARVOZALAR.find(d => d.id === n.id), m = d ? darvoza(d) : qur[n.id]?.().make(!tel); if (!m) continue; if (n.id === 'ippodrom') m.traverse(o => { if (o.material?.emissiveIntensity === .42) o.geometry.computeVertexNormals() }) // bozor tomining normallari nol: qayta hisoblanmasa qora chiqadi
    m.position.set(n.J.X, 0, n.J.Z); m.rotation.y = n.J.a; if (d) m.scale.setScalar(1.28); S.add(m) }
  if (XARITA === 'boshliq') { const j = JOYLAR.find(j => j.id === 'minor'), m = buildAtrof(['minor'], false).make(!tel); m.position.set(j.X, 0, j.Z); m.rotation.y = j.a; S.add(m) } // Minor masjidi: faqat himoyalangan
  if (XARITA === 'shimol') { const j = JOYLAR.find(j => j.id === 'imom'), m = buildObida('imom').make(!tel); m.position.set(j.X, 0, j.Z); m.rotation.y = j.a; S.add(m) } // Hazrati Imom: egallanmaydi, faqat himoyalangan
  // to'xtab qolgan tramvay va avtobuslar, yo'l chetidagi mashinalar
  for (const t of TOSIQ) { const m = t.tur === 'tram' ? buildTram('ktm', ...(XARITA === 'labzak' ? ['LABZAK', 'XADRA', '10'] : ['CHORSU', 'XADRA', '10'])) : t.tur === 'tram2' ? buildTram('tatra', 'CHORSU', 'BERUNIY', '28') : avtobus(t.tur === 'avtobus' ? 'konekto' : 'o405'); const G = new T.Group(); G.add(m.g || m.G || m); G.position.set(t.x, 0, t.z); G.rotation.y = t.h; S.add(G) }
  const MT = ['kobalt', 'lasetti', 'jentra', 'desyatka', 'neksiya2'], MR = ['#ecebe7', '#ecebe7', '#a9afb3', '#26292d', '#b3262a', '#ecebe7']; let nm = 0; for (const e of KATTA) for (let u = 30; u < e.L - 26 && nm < (tel ? 10 : 22); u += 47) { const s = nm % 2 ? 1 : -1, [x, z] = joyla(e, u, s * (e.c + 3.1)), k = kat(x, z); if (k < 0 || TUR[k] === 2 || TUR[k] === 4 || NUQTALAR.some(n => Math.hypot(n.x - x, n.z - z) < 30) || OMBORLAR.some(o => Math.hypot(o.kx - x, o.kz - z) < 22)) continue; const m = mashina(MT[nm % MT.length], MR[nm % MR.length]); m.position.set(x, .05, z); m.rotation.y = e.h + (s < 0 ? Math.PI : 0); S.add(m); nm++ }
  S.traverse(o => { if (o.isMesh) dona(o) }); S.updateMatrixWorld(true); S.traverse(o => { o.matrixAutoUpdate = false }); return { S, yer } }
