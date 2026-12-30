// Shahar ko'rinishi: yer (haqiqiy ko'chalar), uylar, obidalar, transport. Obidalar, uylar va tramvay-avtobuslar game/ dagi quruvchilardan olinadi.
import * as T from '../game/vendor/three.module.min.js'
import { Build, M as MAT, makeMaterials, tree, rng, sifat, kech } from '../game/real.js'
import { tayyorla, apartment, house } from '../game/uylar.js'
import { buildChorsu } from '../game/chorsu.js'
import { buildAtrof } from '../game/atrof.js'
import { mashina } from '../game/mashina.js'
import { buildTram } from '../game/tramvay.js'
import { avtobus } from '../game/avtobus.js'
import { joyla } from '../game/tarmoq.js'
import { X0, Z0, X1, Z1, KAT, NX, NZ, KATTA, YOLLAR, BAZA, OMBORLAR, NUQTALAR, UYLAR, QATOR, DARAXTLAR, TOSIQ, himoyaTor, kat, TUR } from './dunyo.js'
const HP = Math.PI / 2, TAU = Math.PI * 2, CH = 70 // CH - yer rasmining xaritadan tashqari chekkasi

// ---------------- yer rasmi: q piksel/metr
export function yerRasm(q) {
  const W = (X1 - X0 + CH * 2) * q, H = (Z1 - Z0 + CH * 2) * q, c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); const g = c.getContext('2d'), r = rng(9), p = (x, z) => [(x - X0 + CH) * q, (z - Z0 + CH) * q]
  const yol = (P, w, s) => { g.strokeStyle = s; g.lineWidth = w * q; g.beginPath(); P.forEach((a, i) => i ? g.lineTo(...p(...a)) : g.moveTo(...p(...a))); g.stroke() }, kop = (P, s) => { g.fillStyle = s; g.beginPath(); P.forEach((a, i) => i ? g.lineTo(...p(...a)) : g.moveTo(...p(...a))); g.fill() }, dog = (x, z, R, s) => { const [a, b] = p(x, z), G = g.createRadialGradient(a, b, 0, a, b, R * q); G.addColorStop(0, s); G.addColorStop(1, s.slice(0, 7) + '00'); g.fillStyle = G; g.fillRect(a - R * q, b - R * q, R * 2 * q, R * 2 * q) }
  g.fillStyle = '#b3a06f'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) dog(X0 - CH + r() * (X1 - X0 + CH * 2), Z0 - CH + r() * (Z1 - Z0 + CH * 2), 8 + r() * 26, ['#93934f88', '#74893f88', '#c4b07c70', '#977f4f66'][r() * 4 | 0])
  for (const [x, z] of DARAXTLAR) dog(x, z, 9, '#5f8238bb'); for (const [x, z, w, d] of UYLAR) dog(x, z, Math.max(w, d) * .9, '#9f8c6866')
  g.lineCap = g.lineJoin = 'round'
  for (const [i, P] of himoyaTor.entries()) kop(P, i === 3 || i === 4 ? '#8b9c55' : '#c9b68b') // planetariy bog'i va Hazrati Imom oldi ko'kalamzor
  for (const [w, P] of YOLLAR) if (w < 5) { yol(P, 5.4, '#ab9c79'); yol(P, 4, '#b9ad90') }
  for (const [w, P] of YOLLAR) if (w >= 5) yol(P, 13, '#c0b28d'); for (const e of KATTA) yol([[e.a.x, e.a.z], [e.b.x, e.b.z]], e.c * 2 + 13, '#c4b692')
  for (const [w, P] of YOLLAR) if (w >= 5) yol(P, 10.6, '#5a5b5a'); for (const e of KATTA) yol([[e.a.x, e.a.z], [e.b.x, e.b.z]], e.c * 2 + 1, '#eee6d2'); for (const e of KATTA) yol([[e.a.x, e.a.z], [e.b.x, e.b.z]], e.c * 2, '#4b4e52')
  // bazalar: beton plitalar
  for (const b of BAZA) { const [x, z] = p(b.x, b.z); g.save(); g.beginPath(); g.arc(x, z, (b.r + 1) * q, 0, TAU); g.fillStyle = '#8f8569'; g.fill(); g.clip(); for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) { g.fillStyle = ['#a89d80', '#a09578', '#b0a588'][r() * 3 | 0]; g.fillRect(x + i * 8 * q + 1, z + j * 8 * q + 1, 8 * q - 2, 8 * q - 2) } g.restore(); g.lineWidth = 1.2 * q; g.strokeStyle = '#e9dfc4'; g.beginPath(); g.arc(x, z, b.r * q, 0, TAU); g.stroke() }
  // relslar va bo'laklar
  g.lineCap = 'butt'; for (const e of KATTA) { const P = (l, a = e.sa + 3, b = e.L - e.sb - 3) => [joyla(e, a, l), joyla(e, b, l)]; if (e.rel) { for (const l of [-3.2, 3.2]) { yol(P(l, 0, e.L), 2.7, '#8d857a'); for (const s of [-.76, .76]) yol(P(l + s, 0, e.L), .16, '#d8d6d0') } g.setLineDash([3 * q, 5 * q]); for (const l of [-9.4, 9.4]) yol(P(l), .22, '#f2ead6'); g.setLineDash([]) } else { g.setLineDash([3 * q, 4 * q]); yol(P(0), .24, '#f2ead6'); g.setLineDash([]) }
    for (const [n, u] of [[e.a, e.sa + 2.6], [e.b, e.L - e.sb - 2.6]]) if (n.svet) for (let l = -e.c + 1; l < e.c; l += 1.7) yol([joyla(e, u - 1.7, l), joyla(e, u + 1.7, l)], .8, '#efe7d2') }
  // egallash doirasi: naqshli aylana
  for (const n of NUQTALAR) { const [x, z] = p(n.x, n.z); g.strokeStyle = '#f3ead2'; g.lineWidth = .7 * q; g.beginPath(); g.arc(x, z, n.r * q, 0, TAU); g.stroke(); g.setLineDash([2.2 * q, 2.2 * q]); g.lineWidth = 1.5 * q; g.strokeStyle = '#1f9d95'; g.beginPath(); g.arc(x, z, (n.r - 1.7) * q, 0, TAU); g.stroke(); g.setLineDash([]) }
  // mayda dona va yoriqlar
  g.globalAlpha = .1; for (let i = 0; i < W * H / 260; i++) { g.fillStyle = r() < .5 ? '#fff' : '#2c2413'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2) } g.globalAlpha = 1
  return c }

// ---------------- hammasini yig'ish
export function shaharQur(tel, dona) {
  sifat.q = tel ? .5 : 1; makeMaterials(); tayyorla(); kech.value.set(0, 0); const S = new T.Group(), r = rng(21), M = new T.Matrix4(), V = new T.Vector3(), W = new T.Quaternion(), O = new T.Vector3(1, 1, 1), Y = new T.Vector3(0, 1, 0), U = new T.Euler()
  // bir xil materialli bo'laklar katta parchalarga birlashtiriladi: chizish soni kamayadi
  const BL = new Map(), qosh = (k, x, z, h) => { M.compose(V.set(x, 0, z), W.setFromAxisAngle(Y, h), O); const nm = new T.Matrix3().getNormalMatrix(M); for (const [m, g] of k.geos()) { const key = Math.floor((x - X0) / 250) + '/' + Math.floor((z - Z0) / 250); let b = BL.get(key); if (!b) BL.set(key, b = new Map()); let L = b.get(m); if (!L) b.set(m, L = []); g.attributes.position.applyMatrix4(M); g.attributes.normal.applyNormalMatrix(nm); L.push(g) } }
  const yer = yerRasm(tel ? 2.2 : 4), yt = new T.CanvasTexture(yer); yt.colorSpace = T.SRGBColorSpace; yt.anisotropy = 8; { const g = new T.PlaneGeometry(X1 - X0 + CH * 2, Z1 - Z0 + CH * 2).rotateX(-HP), m = new T.Mesh(g, new T.MeshStandardMaterial({ map: yt, roughness: .95 })); m.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2); m.receiveShadow = true; S.add(m) }
  // atrofdagi shahar: Tashkent Vibe xaritasi (xarita.webp, 1 piksel = 1 m, chap yuqori burchagi -1770, -1750)
  new T.TextureLoader().load(new URL('../game/xarita.webp', import.meta.url).href, t => { t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(2315, 2990).rotateX(-HP), new T.MeshBasicMaterial({ map: t, color: '#8f8a78' })); m.position.set(-1770 + 1157.5, -.6, -1750 + 1495); dona(m); S.add(m) })
  // katta uylar: haqiqiy fasad (uylar.js materiallari)
  const kichik = [[], [], []]; for (const [i, [x, z, w, d, n, a]] of UYLAR.entries()) { if (n < 3) { const b = Math.max(1, Math.round(w / Math.max(5.5, d))), e = w / b; for (let q = 0; q < b; q++) { const o = (q + .5) * e - w / 2; kichik[i * 5 % 3].push([x + o * Math.cos(a), z - o * Math.sin(a), e, d, n, a]) } continue }
    const k = new Build(), h = n * 3.2, H = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 4375.5) % 1, F = H < .42 ? 'ghisht' : H < .74 ? 'panhouse' : 'oqhouse', dv = F === 'ghisht' ? 'ghdevor' : 'devor', c = ['#ffffff', '#fff1d6', '#f8cfb2', '#cbe0ee', '#d2e6cc'][H * 50 % 5 | 0]; k.box(dv, 0, h / 2, 0, w, h, d, c); for (const [ox, oz, ry, l] of [[0, d / 2 + .05, 0, w], [0, -d / 2 - .05, Math.PI, w], [w / 2 + .05, 0, HP, d], [-w / 2 - .05, 0, -HP, d]]) { const g = new T.PlaneGeometry(l, h), u = g.attributes.uv, m = Math.max(1, Math.round(l / 3.2)); for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) * m / 2, u.getY(j) * h / 6.4); k.add(F, g, ox, h / 2, oz, c, { uv: 1, ry }) }
    k.box('devor', 0, h + .2, 0, w + .5, .5, d + .7, '#c9c0b0'); k.box('devor', w * .2, h + 1, 0, 2.6, 1.4, 2.4, '#d5cdbd'); k.box('plaster', -w * .2, h + .5, 0, w * .3, .12, d * .5, '#a9a294'); qosh(k, x, z, a) }
  // ko'cha bo'yidagi qator: ko'pi bilan 3 qavat, aks holda uylar ko'chani to'sib qo'yadi
  for (const [i, { k: b, s, t }] of QATOR.entries()) { const k = new Build(), q = rng(i + 3), y = s ? 1 : -1; if (t === 'm') { let z = 0; for (const w of [11, 14, 15]) if (z + w <= b.l + 1) { house(k, q, y, y * (b.e.c + 13), z, w); z += w } } else apartment(k, q, y, y * (b.e.c + 13), 2, Math.min(37, b.l - 1), 3, false); qosh(k, b.X, b.Z, b.h) }
  for (const b of BL.values()) for (const [m, L] of b) { let n = 0; for (const g of L) n += g.attributes.position.count; const G = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = new Float32Array(n * s); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length } G.setAttribute(k, new T.BufferAttribute(a, s)) } const x = new T.Mesh(G, typeof m === 'string' ? MAT[m] : m); x.castShadow = !tel && m !== 'glass'; x.receiveShadow = true; S.add(x) }
  // mahalla uylari: tunuka tomli, bitta shakl minglab marta
  kichik.forEach((L, t) => { if (!L.length) return; const I = new T.InstancedMesh(uyShakl(), new T.MeshStandardMaterial({ map: uyRasm(t), roughness: .9 }), L.length), c = new T.Color(); L.forEach(([x, z, w, d, n, a], i) => { I.setMatrixAt(i, M.compose(V.set(x, 0, z), W.setFromAxisAngle(Y, a), O.set(w, 2.9 * n + (i % 5) * .15, d))); I.setColorAt(i, c.set(['#fff8ea', '#f3e6cc', '#e9efe6', '#f7e3d0'][i * 7 % 4])) }); O.set(1, 1, 1); I.castShadow = I.receiveShadow = true; S.add(I) })
  // daraxtlar: haqiqiy joyida va ko'cha bo'ylab
  const D = [...DARAXTLAR]; for (const e of KATTA) for (let u = 14; u < e.L - 10; u += 15) for (const s of [-1, 1]) { const [x, z] = joyla(e, u + r() * 4, s * (e.c + 5.2)), k = kat(x, z); if (k < 0 || TUR[k] || OMBORLAR.some(o => Math.hypot(o.x - x, o.z - z) < 14) || r() < .3) continue; D.push([x, z]) }
  [0, 1].forEach(t => { const k = new Build(); tree(k, rng(31 + t * 7), 0, 0, 9); const L = D.filter((_, i) => i % 2 === t); for (const [m, g] of k.geos()) { const I = new T.InstancedMesh(g, typeof m === 'string' ? MAT[m] : m, L.length); L.forEach(([x, z], i) => I.setMatrixAt(i, M.compose(V.set(x, 0, z), W.setFromAxisAngle(Y, i * 2.4), O.setScalar(.62 + (i * 37 % 10) / 28)))); O.set(1, 1, 1); I.castShadow = !tel; I.receiveShadow = !tel; I.frustumCulled = false; S.add(I) } })
  // obidalar: o'yinning himoyalangan joylari
  const qur = { chorsu: buildChorsu, eskijova: () => buildAtrof(['bozor', 'ESKI JO‘VA BOZORI'], false), sirk: () => buildAtrof(['sirk'], false), qodiriy: () => buildAtrof(['qodiriy'], false) }
  for (const n of NUQTALAR) { const m = qur[n.id]().make(!tel); m.position.set(n.J.X, 0, n.J.Z); m.rotation.y = n.J.a; S.add(m) }
  // to'xtab qolgan tramvay va avtobuslar, yo'l chetidagi mashinalar
  for (const t of TOSIQ) { const m = t.tur === 'tram' ? buildTram('ktm', 'CHORSU', 'XADRA', '10') : t.tur === 'tram2' ? buildTram('tatra', 'CHORSU', 'BERUNIY', '28') : avtobus(t.tur === 'avtobus' ? 'konekto' : 'o405'); const G = new T.Group(); G.add(m.g || m.G || m); G.position.set(t.x, 0, t.z); G.rotation.y = t.h; S.add(G) }
  const MT = ['kobalt', 'lasetti', 'jentra', 'desyatka', 'neksiya2'], MR = ['#ecebe7', '#ecebe7', '#a9afb3', '#26292d', '#b3262a', '#ecebe7']; let nm = 0; for (const e of KATTA) for (let u = 30; u < e.L - 26 && nm < (tel ? 10 : 22); u += 47) { const s = nm % 2 ? 1 : -1, [x, z] = joyla(e, u, s * (e.c + 3.1)), k = kat(x, z); if (k < 0 || TUR[k] === 2 || TUR[k] === 4 || NUQTALAR.some(n => Math.hypot(n.x - x, n.z - z) < 30) || OMBORLAR.some(o => Math.hypot(o.kx - x, o.kz - z) < 22)) continue; const m = mashina(MT[nm % MT.length], MR[nm % MR.length]); m.position.set(x, .05, z); m.rotation.y = e.h + (s < 0 ? Math.PI : 0); S.add(m); nm++ }
  S.traverse(o => { if (o.isMesh) dona(o) }); S.updateMatrixWorld(true); S.traverse(o => { o.matrixAutoUpdate = false }); return { S, yer } }
const TOM = ['#9aa0a3', '#a8543c', '#6a8ca3']
const uyRasm = t => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), r = rng(t + 5); g.fillStyle = '#efe8da'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#8f8577'; g.fillRect(0, 114, 128, 14); const R = ['#3f7fa6', '#4d8a5f', '#6e4a30'][t]; for (const x of [12, 90]) { g.fillStyle = '#fbf7ee'; g.fillRect(x - 4, 36, 34, 48); g.fillStyle = R; g.fillRect(x - 1, 39, 28, 42); g.fillStyle = '#27333b'; g.fillRect(x + 2, 42, 22, 36); g.fillStyle = R; g.fillRect(x + 11.5, 42, 3, 36) } g.fillStyle = R; g.fillRect(52, 40, 25, 74); g.fillStyle = TOM[t]; g.fillRect(128, 0, 128, 128); for (let x = 128; x < 256; x += 5) { g.fillStyle = '#0002'; g.fillRect(x, 0, 2, 128); g.fillStyle = '#fff2'; g.fillRect(x + 2.5, 0, 1, 128) } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,40,25,${r() * .16})`; g.fillRect(128 + r() * 128, r() * 128, 4 + r() * 14, 2 + r() * 8) } const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; return q }
const uyShakl = () => { const p = [], u = [], q = (A, B) => { for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...A[i]); u.push(...B[i]) } }, D = [[0, 0], [.5, 0], [.5, 1], [0, 1]], N = [[.02, .2], [.03, .2], [.03, .95], [.02, .95]], O = [[.5, 0], [1, 0], [1, 1], [.5, 1]], t = 1.42, e = .54
  q([[-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5]], D); q([[.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5]], D); q([[.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]], N); q([[-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]], N)
  for (const s of [1, -1]) { const A = [[s * .5, 1, .5], [s * .5, 1, -.5], [s * .5, t, 0]]; if (s < 0) A.reverse(); p.push(...A.flat()); u.push(.02, .8, .03, .8, .025, .95) } q([[-.52, .96, e], [.52, .96, e], [.52, t, 0], [-.52, t, 0]], O); q([[.52, .96, -e], [-.52, .96, -e], [-.52, t, 0], [.52, t, 0]], O)
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g }
