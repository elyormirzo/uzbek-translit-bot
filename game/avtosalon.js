// Yo'l bo'yidagi avtosalonlar: oynavand pavilon, ichida uchta mashina. Oldiga borib ko'rib, shu yerning o'zida sotib olinadi.
// Joylari xaritadagi uylarning ko'chaga qaragan bo'sh tomoni: [x, z, burchak] - devor o'rtasi va tashqariga yo'nalish
import * as T from './vendor/three.module.min.js'
import { Build, textMat } from './real.js'
import { MODEL, mashina, olcham } from './mashina.js'
const PI = Math.PI, EN = 12.6, CH = 6.2, B = 3.9
export const SALON = [
  { id: 'salonAT', nom: 'Avtosalon, Amir Temur', p: [98.4, -358.16, -1.736], M: ['malibu', 'jentra', 'kobalt'] },
  { id: 'salonNV', nom: 'Avtosalon, Navoiy', p: [-49.29, -237.62, 2.841], M: ['lasetti', 'neksiya3', 'matiz'] },
  { id: 'salonBN', nom: 'Avto va moto, Bunyodkor', p: [-1343.37, 26.79, .546], M: ['damas', 'neksiya2', 'yamaha'] },
  { id: 'salonFY', nom: 'Avtosalon, Farg‘ona yo‘li', p: [428.48, 709.02, -2.424], M: ['niva', 'devyatka', 'volga'] }
].map(s => ({ ...s, cx: s.p[0] + Math.sin(s.p[2]) * 8.4, cz: s.p[1] + Math.cos(s.p[2]) * 8.4 }))
const OX = [-4.05, 0, 4.05], MZ = 3.15
export const salonda = (S, x, z) => { const [X, Z, a] = S.p, c = Math.cos(a), s = Math.sin(a), dx = x - X, dz = z - Z; return [dx * c - dz * s, dx * s + dz * c] }
const dunyo = (S, x, z) => { const [X, Z, a] = S.p, c = Math.cos(a), s = Math.sin(a); return [X + x * c + z * s, Z - x * s + z * c] }
export function buildSalon(S) {
  const k = new Build(), w = EN / 2, OQ = '#eef1f3', KU = '#2a3138'
  k.box('matte', 0, .2, CH / 2, EN, .1, CH, '#d9dcdd'); k.box('matte', 0, .12, CH + .7, EN + .6, .08, 1.5, '#b9b6ae')
  k.box('plaster', 0, B / 2, .1, EN, B, .2, OQ); for (const s of [-1, 1]) { k.box('plaster', s * (w - .1), B / 2, 1, .2, B, 2, OQ); k.box('glass', s * (w - .08), 1.8, CH / 2 + 1, .05, 3.1, CH - 2, '#bcd6de') }
  for (let i = 0; i <= 6; i++) k.box('metal', -w + .07 + i * (EN - .14) / 6, 1.85, CH, .09, 3.3, .1, '#aeb6bb'); k.box('glass', 0, 1.85, CH, EN - .2, 3.2, .04, '#bcd6de'); k.box('metal', 0, .34, CH, EN, .16, .12, '#aeb6bb')
  k.box('paint', 0, B + .05, CH / 2 + .15, EN + .5, .3, CH + .9, OQ); k.box('paint', 0, B - .18, CH + .5, EN + .5, .75, .14, '#1f5fa8')
  k.add(textMat('AVTOSALON', '#1f5fa8', '#ffffff', false, 1024, 128), new T.PlaneGeometry(5.2, .62), -2.6, B - .18, CH + .58, '#fff'); k.add(textMat('MASHINALAR SAVDOSI', '#1f5fa8', '#ffd24a', false, 1024, 96), new T.PlaneGeometry(4.2, .38), 3.4, B - .18, CH + .58, '#fff')
  for (const x of OX) { k.box('lamp', x, B - .22, MZ, 2.2, .04, .35, '#fff6e2', { glow: 1.3 }); k.box('matte', x, .27, MZ, 2.5, .05, 5, '#c5cacc') }
  S.M.forEach((t, i) => { k.box('matte', OX[i] + 1.55, 1, CH - .35, .5, .04, .34, KU); k.box('metal', OX[i] + 1.55, .62, CH - .35, .05, .76, .05, '#8f979c'); k.add(textMat(`${MODEL[t][0].toUpperCase()}|${(MODEL[t][1] / 1000)} ming`.replace('|', '  '), '#fbfbf7', '#1b2a4a', false, 512, 96), new T.PlaneGeometry(1.5, .28), OX[i], .62, CH + .04, '#fff') })
  for (const s of [-1, 1]) { k.box('granite', s * (w - .4), .42, CH + 1.1, .7, .5, .7, '#9a948a'); k.ball('grass', s * (w - .4), .95, CH + 1.1, .42, '#4f7a35') }
  return k
}
export const salonTosiq = S => { const k = new Build(); S.M.forEach((t, i) => { const [L, W, H] = olcham(t); k.box('matte', OX[i], H / 2, MZ, W, H, L, '#fff') }); return k }
export class Salonlar {
  constructor(sh) { this.sh = sh; this.K = new Map() }
  // ko'rinishga kirgan salon mashinalari bittadan yasaladi
  kadr() {
    const sh = this.sh; if (sh.sek % 9) return; for (const t of sh.ust) { const S = t.salon; if (!S) continue; let o = this.K.get(S.id); if (!o || o.g !== t.m) this.K.set(S.id, o = { g: t.m, kor: {}, S }); const i = S.M.findIndex(m => !o.kor[m]); if (i < 0) continue; const id = S.M[i], m = mashina(id, sh.D.save.rang?.[id] || MODEL[id][3]); m.position.set(OX[i], .29, MZ); m.rotation.y = PI; t.m.add(m); m.updateMatrixWorld(true); o.kor[id] = m; return }
  }
  // oynaning oldida turgan mashina: { o, t }
  yonida() { const m = this.sh.men; for (const S of SALON) { const [x, z] = salonda(S, m.x, m.z); if (z < CH - .5 || z > CH + 3.4 || Math.abs(x) > EN / 2) continue; const o = this.K.get(S.id); if (!o || o.g !== this.sh.L.find(t => t.salon === S)?.m) return null; const i = OX.reduce((b, v, j) => Math.abs(v - x) < Math.abs(OX[b] - x) ? j : b, 0); return o.kor[S.M[i]] ? { o, t: S.M[i], i } : null } return null }
  // xarid oynasi ochiq paytdagi ko'rinish
  kamera(c, { o, i }, tik) { const S = o.S, q = tik ? 1.5 : 1, [x, z] = dunyo(S, OX[i] + (tik ? 1.2 : 2.6), CH + 3.4 * q), [X, Z] = dunyo(S, OX[i] + (tik ? 0 : 1.5), MZ + 1); c.position.set(x, 1.75, z); c.lookAt(X, tik ? -.6 : .8, Z) }
}
