import * as T from './vendor/three.module.min.js'
import { bend, makeAtlas, makeMaterial } from './kit.js'
import { LEN, LANE, ZONES, ENV, buildChunks, buildPortal, buildObstacles, buildPickups, buildBackdrop, CHARS, charParts } from './world.js'
import { audio } from './audio.js'

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt)
const fmt = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f')
const ZONE = 480, VIEW = 150, G = 36, JUMP = 12, ROOF = 2.75, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches
const zoneAt = d => Math.floor(Math.max(0, d) / ZONE) % 4

// ---------------------------------------------------------------- Saqlash
let save = { best: 0, bank: 0, own: ['jasur'], who: 'jasur', mute: false, level: 0, prog: [0, 0, 0], v: 1 }
try { save = { ...save, ...JSON.parse(localStorage.getItem('qoch-jasur') || '{}') } } catch { }
if (save.v < 2) { if (save.level > 1) save.prog = [0, 0, 0]; save.v = 2 } // topshiriqlar ro'yxati uzaydi
if (!CHARS[save.who]) save.who = 'jasur'
const store = () => { try { localStorage.setItem('qoch-jasur', JSON.stringify(save)) } catch { } }
const GOALS = [ // har daraja uchun uchta topshiriq
  n => [['coin', 60 + n * 40, 'tanga yig‘ing'], ['jump', 15 + n * 10, 'marta sakrang'], ['roof', 1 + n, 'marta transport tomiga chiqing']],
  n => [['roll', 12 + n * 8, 'marta dumalang'], ['dist', 1200 + n * 600, 'metr yuguring'], ['ride', 1 + n, 'marta chipta bilan mining']],
  n => [['pax', 12 + n * 8, 'yo‘lovchi tashing'], ['full', 1 + n, 'marta salonni to‘ldiring'], ['jump', 25 + n * 10, 'marta sakrang']]
]
const goals = () => GOALS[save.level % 3](Math.floor(save.level / 3))
function goal(kind, by = 1) { goals().forEach(([k, n], i) => { if (k === kind && save.prog[i] < n) { save.prog[i] = Math.min(n, save.prog[i] + by); if (save.prog[i] >= n) toast('Topshiriq bajarildi') } }) }

// ---------------------------------------------------------------- Sahna
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' })
let ratio = Math.min(devicePixelRatio || 1, 2)
renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene(); scene.fog = new T.Fog('#ffdfae', 50, VIEW - 12)
const cam = new T.PerspectiveCamera(62, 1, .1, 500)
const hemi = new T.HemisphereLight('#ffffff', '#e8a878', 1.7), sun = new T.DirectionalLight('#fff', 2.5)
sun.position.set(14, 26, 12); sun.target.position.set(0, 0, -14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 34, bottom: -24, near: 1, far: 90 })
scene.add(hemi, sun, sun.target)
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() } }
const sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){float h=smoothstep(-.02,.5,p.y);vec3 c=mix(b,a,h);float s=distance(p,normalize(vec3(.35,.2,-1.)));c+=vec3(1.,.85,.55)*(smoothstep(.075,.065,s)*.5+.22*exp(-s*5.));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }))
scene.add(sky)

let mat, chunkG, portalG, obs, pick, backdrop, coinMesh
const env = { top: new T.Color(ENV[0].top), hor: new T.Color(ENV[0].hor), sun: new T.Color(ENV[0].sun), gr: new T.Color(ENV[0].gr), si: 2.5, hi: 1.75 }, tmpC = new T.Color()
function setEnv(z, k) {
  const e = ENV[z]; for (const n of ['top', 'hor', 'sun', 'gr']) env[n].lerp(tmpC.set(e[n]), k); env.si += (e.si - env.si) * k; env.hi += (e.hi - env.hi) * k
  skyU.a.value.copy(env.top); skyU.b.value.copy(env.hor); scene.fog.color.copy(env.hor); sun.color.copy(env.sun); sun.intensity = env.si; hemi.groundColor.copy(env.gr); hemi.intensity = env.hi
}
const mesh = (g, cast = true, recv = true) => { const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = recv; return m }

// ---------------------------------------------------------------- Qahramon
function makeChar(id) {
  const p = charParts(id), root = new T.Group(), hip = new T.Group(), body = new T.Group(); root.add(hip); hip.add(body); hip.position.y = .82
  const torso = mesh(p.torso); body.add(torso); const head = mesh(p.head); head.position.y = .66; body.add(head)
  const L = (a, b, x, y, par, l) => { const u = new T.Group(); u.position.set(x, y, 0); u.add(mesh(a)); const v = new T.Group(); v.position.y = -l; v.add(mesh(b)); u.add(v); par.add(u); return [u, v] }
  const c = { root, hip, body, head, al: L(p.arm, p.fore, -.38, .55, body, .3), ar: L(p.arm, p.fore, .38, .55, body, .3), ll: L(p.leg, p.shin, -.15, 0, hip, .36), lr: L(p.leg, p.shin, .15, 0, hip, .36), big: id === 'sotuvchi' }
  if (c.big) root.scale.setScalar(1.25)
  return c
}
function pose(c, mode, t, sp = 1) {
  const s = Math.sin(t), k = Math.cos(t), z = (o, a, b = 0) => { o[0].rotation.x = a; o[1].rotation.x = b }
  c.hip.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.hip.position.y = .82; for (const a of [c.al, c.ar]) a[0].rotation.z = 0
  if (mode === 'run') { c.hip.position.y = .8 + Math.abs(k) * .11; c.body.rotation.set(-.2, s * .16, 0); c.head.rotation.x = .14; z(c.ll, s * 1.05, -Math.max(0, -k) * 1.5 - .1); z(c.lr, -s * 1.05, -Math.max(0, k) * 1.5 - .1); z(c.al, -s * 1.1, 1.35); z(c.ar, s * 1.1, 1.35) }
  if (mode === 'air') { c.body.rotation.x = -.1; z(c.ll, .9, -1.2); z(c.lr, -.5, -.6); z(c.al, 2.5, .3); z(c.ar, 2.2, .3); c.al[0].rotation.z = -.4; c.ar[0].rotation.z = .4 }
  if (mode === 'roll') { c.hip.position.y = .42; c.hip.rotation.x = -t; c.body.rotation.x = -.9; z(c.ll, 2, -2.1); z(c.lr, 2, -2.1); z(c.al, 1.6, 1); z(c.ar, 1.6, 1) }
  if (mode === 'fly') { c.body.rotation.x = -.35; z(c.ll, -.5 + s * .12, -.4); z(c.lr, -.35 - s * .12, -.5); z(c.al, 2.9); z(c.ar, 2.9); c.al[0].rotation.z = -.35; c.ar[0].rotation.z = .35 }
  if (mode === 'ride') { c.body.rotation.y = s * .15; z(c.ll, .15, -.1); z(c.lr, -.15, -.1); z(c.al, .3, .4); z(c.ar, 2.7 + s * .2, .3); c.al[0].rotation.z = -.9 }
  if (mode === 'idle') { c.body.rotation.y = Math.sin(t * .5) * .12; c.head.rotation.y = Math.sin(t * .37) * .3; c.hip.position.y = .82; z(c.ll, 0); z(c.lr, 0); z(c.al, .1 + s * .05, .2); z(c.ar, 2.5, .3 + s * .35); c.ar[0].rotation.z = .5 }
  if (mode === 'down') { c.hip.position.y = .3; c.hip.rotation.x = 1.35; z(c.ll, .3, -.4); z(c.lr, -.2, -.7); z(c.al, 2.4, .4); z(c.ar, 2.7, .2) }
}

// ---------------------------------------------------------------- O'yin holati
let S, hero, seller, kite, rideG, state = 'load', chunks = [], things = [], coins = [], bits = [], freeM = new Map(), last = 0, shake = 0
const fresh = () => ({ d: 0, sp: 12, lane: 0, x: 0, from: 0, y: 0, vy: 0, ground: true, roll: 0, anim: 0, score: 0, coins: 0, mult: 1, row: 55, safe: 0, block: [0, 0, 0], pend: 0, power: {}, stumble: 0, chase: 3, zone: 0, zoneN: 0, dead: 0, revived: false, combo: 0, comboT: 0, inv: 0, pax: [], roof: false, picks: 0, nextPick: 130, mile: 0, onVehicle: null })

function take(geo, cast = true) { const a = freeM.get(geo) || []; const m = a.pop() || mesh(geo, cast); m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.userData.geo = geo; scene.add(m); return m }
function give(m) { const g = m.userData.geo; if (!freeM.has(g)) freeM.set(g, []); freeM.get(g).push(m); scene.remove(m) }
function chunkTo(d) {
  let end = chunks.length ? chunks.at(-1).d + LEN : Math.floor((d - 30) / LEN) * LEN
  while (end < d + VIEW) {
    const z = zoneAt(end), g = chunkG[z][Math.abs(Math.floor(end / LEN)) % 3], c = { d: end, m: take(g, z !== 2) }; c.m.castShadow = z !== 2
    if (end > 0 && end % ZONE === 0 && (z === 2 || z === 3)) c.p = take(portalG)
    chunks.push(c); end += LEN
  }
  while (chunks.length && chunks[0].d + LEN < d - 14) { const c = chunks.shift(); give(c.m); c.p && give(c.p) }
}
const add = (kind, geo, lane, d, o = {}) => { const t = { kind, lane, d, len: 1, y: 0, m: take(geo), ...o }; things.push(t); return t }
const coin = (lane, d, y = .9) => coins.push({ x: lane * LANE, d, y })
function coinRun(lane, a, b, y = .9, arc = 0) { for (let d = a; d <= b; d += 2.1) coin(lane, d, y + (arc ? Math.max(0, 1 - ((d - arc) / 5) ** 2) * 1.7 : 0)) }

// Har qatorda bitta "xavfsiz" yo'lak bor va u oldingisiga qo'shni: yo'l hech qachon berk bo'lmaydi.
function spawnRow() {
  const d = S.row, z = zoneAt(d), hard = clamp(d / 2600, 0, 1), R = Math.random
  if (d % ZONE < 14 || d % ZONE > ZONE - 22) { S.row += 14; return }
  const opts = [-1, 0, 1].filter(l => Math.abs(l - S.safe) <= 1 && S.block[l + 1] < d), safe = opts[(R() * opts.length) | 0] ?? S.safe
  const was = S.safe; S.safe = safe
  let len = 2; const gap = S.sp * (1.02 - hard * .22) + 4
  const kind = R(), rampRow = kind < .2 && d > 150
  if (rampRow) { // pandus -> transport tomi
    add('ramp', obs.ramp, safe, d, { len: 5 }); add('long', obs.long[z], safe, d + 5, { len: 13 }); len = 18
    const two = R() < .5 + hard * .3; if (two) { add('long', obs.long[z], safe, d + 18.6, { len: 13 }); len = 32 }
    coinRun(safe, d + 6, d + len - 1, ROOF + .9)
    for (const l of [-1, 0, 1]) if (l !== safe) { if (Math.abs(l - safe) === 1 && R() < .55) add('low', obs.low[z], l, d + 9); else if (S.block[l + 1] < d) add('long', obs.long[z], l, d + 3, { len: 13 }) }
  } else {
    const act = R(), easy = d < 110
    if (act < .3) { add('low', obs.low[z], safe, d); coinRun(safe, d - 5, d + 5, .9, d) }
    else if (act < .55) { add('high', obs.high[z], safe, d); coinRun(safe, d - 4, d + 4, .55) }
    else if (act < .68) { add('bar', obs.bar, safe, d); coinRun(safe, d - 5, d + 5, .9, d) }
    else coinRun(safe, d - 4, d + 6)
    for (const l of [-1, 0, 1]) {
      if (l === safe || S.block[l + 1] >= d) continue
      const q = R(); if (easy && q < .5) continue
      if (q < .3) { add('long', obs.long[z], l, d, { len: 13 }); len = Math.max(len, 13) }
      else if (q < .42 + hard * .2 && d > 260) { const lg = z === 2 || R() < .5; add('long', lg ? obs.long[z] : obs.van, l, d, { len: lg ? 13 : 4.2, move: .45, top: lg ? ROOF : 2.1, bell: lg }); S.block[l + 1] = d + 70; if (lg) len = Math.max(len, 13) }
      else if (q < .68 && z !== 2) { add('long', obs.van, l, d, { len: 4.2, top: 2.1 }); len = Math.max(len, 4) }
      else if (q < .8) add('low', obs.low[z], l, d); else if (q < .92) add('high', obs.high[z], l, d)
    }
  }
  if (d > S.nextPick) { const p = !S.picks++ ? 'chipta' : ['varrak', 'magnit', 'kozmunchoq', 'osh', 'chipta', 'chipta'][(R() * 6) | 0]; add('pick', pick[p], safe, d + len + gap * .5, { p, y: 1.15 }); S.nextPick = d + 210 + R() * 130 }
  S.row += len + gap
}
const POW = { varrak: ['Varrak', 7], magnit: ['Magnit', 11], kozmunchoq: ['Ko‘zmunchoq', 20], osh: ['Osh: ikki baravar ochko', 12], chipta: ['Chipta', 14] }
const RIDE = ['Eski tramvayga mindingiz', 'Eski tramvayga mindingiz', 'Metroga mindingiz', 'Avtobusga mindingiz']
function power(p) {
  audio.sfx('power'); if ((p === 'varrak' && S.power.chipta) || (p === 'chipta' && S.power.varrak)) p = 'magnit'
  S.power[p] = POW[p][1]; toast(p === 'chipta' ? RIDE[zoneAt(S.d)] : POW[p][0])
  if (p === 'varrak') { const a = S.d + 14, b = S.d + S.sp * 6.6; let l = S.lane; for (let d = a; d < b; d += 16) { coinRun(l, d, d + 11, 7); l = clamp(l + (Math.random() < .5 ? 1 : -1), -1, 1) } }
  if (p === 'chipta') { goal('ride'); audio.sfx('bell'); rideG = take(obs.ride[zoneAt(S.d)]); S.y = Math.max(S.y, .1); S.roll = 0; shake = .3; stops() }
}
// Bekatlar: minib ketayotganda to'rtta bekat, har birida ikki yo'lovchi. Sariq yo'lakda bo'lsangiz chiqadi.
const SEATS = 8, FARE = 5, FULL = 40
let leaving = []
function stops() {
  let l = Math.random() < .5 ? -1 : 1; const v = S.sp * 1.35; for (const t of things) if (t.kind === 'stop') t.done = 1
  for (let i = 0; i < 4; i++) { const d = S.d + v * (2.6 + i * 2.8); const t = add('stop', obs.stop[l < 0 ? 0 : 1], l, d, { len: 10 }); t.w = [0, 1].map(j => ({ m: take(obs.pax[(i * 2 + j + picksSeed) % 4]), z: 4 + j * 1.5 })); if (Math.random() < .7) l = -l }
  picksSeed++
}
let picksSeed = 0
function drop(t) { give(t.m); for (const w of t.w || []) give(w.m); t.w = null }
function board(t) {
  for (const w of t.w) if (S.pax.length < SEATS) S.pax.push({ m: w.m, t: -S.pax.length % 2 * .12, x: w.m.position.x, y: w.m.position.y, z: w.m.position.z }); else give(w.m)
  t.w = null; goal('pax', 2); audio.sfx('power'); if (S.pax.length === SEATS) { goal('full'); toast('Salon to‘ldi!') } else toast(`Yo‘lovchi: ${S.pax.length}/${SEATS}`)
}
function endRide() {
  const n = S.pax.length
  if (n) { const pay = n * FARE + (n === SEATS ? FULL : 0); S.coins += pay; S.score += pay * 5; goal('coin', pay); toast(`Oxirgi bekat: +${pay} tanga`); audio.sfx('bell'); audio.sfx('coin', 8); S.pax.forEach((p, i) => leaving.push({ m: p.m, t: 0, s: i % 2 ? 1 : -1 })); S.pax = [] }
  if (rideG) { give(rideG); burst(S.x, 1, 0, 14); rideG = null } S.inv = 1.4; S.vy = 4; S.ground = false }

function burst(x, y, z, n, c = ['#ffc42e', '#d3214a', '#fff', '#12a5a0']) { for (let i = 0; i < n; i++) bits.push({ x, y, z, vx: (Math.random() - .5) * 9, vy: 3 + Math.random() * 6, vz: (Math.random() - .7) * 8, t: .7 + Math.random() * .4, c: new T.Color(c[i % c.length]) }) }

// ---------------------------------------------------------------- Boshqaruv
function act(a) {
  if (state !== 'run') return
  const fly = S.power.varrak || S.power.chipta
  if (a === 'left' || a === 'right') { const n = S.lane + (a === 'left' ? -1 : 1); if (Math.abs(n) > 1) return; S.from = S.lane; S.lane = n; audio.sfx('swipe') }
  if (fly) return
  if (a === 'up') { if (S.ground) { S.vy = JUMP; S.ground = false; S.roll = 0; goal('jump'); audio.sfx('jump') } else S.want = .14 }
  if (a === 'down') { if (!S.ground) S.vy = -20; if (S.roll <= 0) { goal('roll'); audio.sfx('roll') } S.roll = .62; S.anim = 0 }
}
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' }
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'run') pause(); else if (state === 'pause') resume(); return }
  if (state === 'run' && KEYS[e.code]) { e.preventDefault(); if (!e.repeat) act(KEYS[e.code]) }
  else if (e.code === 'Space' && state === 'menu' && document.activeElement === document.body) { e.preventDefault(); begin() }
})
let tp = null
$('view').addEventListener('pointerdown', e => { tp = { x: e.clientX, y: e.clientY, id: e.pointerId } })
addEventListener('pointermove', e => {
  if (!tp || e.pointerId !== tp.id) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 26) { act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'); tp = null }
})
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { tp = null })
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'run') pause() })

// ---------------------------------------------------------------- Mantiq
const pos = t => t.move ? t.d + Math.max(0, t.d - S.d) * t.move : t.d
function step(dt) {
  S.sp = Math.min(27, 12 + S.d * .0042); const slow = S.stumble > 4.4 ? .7 : 1, v = S.sp * (S.power.chipta ? 1.35 : S.power.varrak ? 1.2 : 1) * slow
  const dd = v * dt; S.d += dd; S.score += dd * S.mult * (S.power.osh ? 2 : 1); goal('dist', dd)
  audio.tempo(1 + (S.sp - 12) / 50)
  for (const p in S.power) if ((S.power[p] -= dt) <= 0) { delete S.power[p]; if (p === 'chipta') endRide(); if (p === 'varrak') { S.inv = 1.2; S.ground = false } }
  for (const k of ['stumble', 'inv', 'roll', 'chase', 'comboT', 'want']) if (S[k] > 0) S[k] -= dt
  if (S.comboT <= 0) S.combo = 0
  chunkTo(S.d); while (S.row < S.d + VIEW) spawnRow()
  const X = S.lane * LANE, px = S.x; S.x = damp(S.x, X, 15, dt); if (Math.abs(S.x - X) < .02) S.x = X
  const fly = S.power.varrak, ride = S.power.chipta
  // ostidagi tayanch: yer, pandus yoki tom
  let sup = 0, on = null
  for (const t of things) {
    if ((t.kind !== 'long' && t.kind !== 'ramp') || t.gone || Math.abs(t.lane * LANE - S.x) > 1.45) continue
    const a = pos(t), u = S.d - a; if (u < -.25 || u > t.len + .1) continue
    const h = t.kind === 'ramp' ? clamp(u / t.len, 0, 1) * ROOF : (t.top || ROOF); if (S.y >= h - (t.kind === 'ramp' ? .9 : .65) && h > sup) { sup = h; on = t }
  }
  if (fly) S.y = damp(S.y, 6.2, 4, dt), S.vy = 0, S.ground = false
  else if (ride) S.y = damp(S.y, ROOF, 9, dt), S.vy = 0, S.ground = true
  else {
    if (S.ground && S.y > sup + .05 && !(on?.kind === 'ramp')) S.ground = false, S.vy = 0
    if (!S.ground) { S.vy -= G * dt; S.y += S.vy * dt; if (S.y <= sup && S.vy <= 0) { S.y = sup; S.vy = 0; S.ground = true; if (S.want > 0) act('up') } } else S.y = sup
    if (on?.kind === 'long' && S.ground && S.onVehicle !== on) { if (!S.onVehicle) goal('roof'); S.onVehicle = on } else if (!on && S.ground) S.onVehicle = null
  }
  // to'qnashuv
  for (const t of things) {
    if (t.gone) continue; const a = pos(t), u = S.d - a
    if (t.kind === 'stop') { if (!t.rang && !t.done && u > -26) { t.rang = 1; if (ride) audio.sfx('bell') } if (!t.done && u > 2.5) { t.done = 1; if (ride && Math.abs(t.lane * LANE - S.x) < 1.3) board(t) } continue }
    if (t.bell && !t.rang && a - S.d < 45) { t.rang = 1; audio.sfx('bell') }
    if (u < -.4 || u > t.len + .15 || Math.abs(t.lane * LANE - S.x) > (t.kind === 'pick' ? 1.3 : 1.42)) continue
    if (t.kind === 'pick') { if (Math.abs(S.y + .9 - t.y) < 1.9) { t.gone = 1; t.m.visible = false; power(t.p); burst(S.x, S.y + 1, -1, 10) } continue }
    if (fly || t.kind === 'ramp') continue
    if (ride) { t.gone = 1; t.fling = { vx: (t.lane * LANE >= S.x ? 1 : -1) * (6 + Math.random() * 5), vy: 9, r: 0 }; S.score += 25; shake = .2; audio.sfx('bump'); burst(S.x, 1.4, -2, 8); continue }
    if (S.inv > 0) continue
    const hit = t.kind === 'low' ? S.y < .72 && u < 1 : t.kind === 'bar' ? S.y < .85 && S.roll <= 0 && u < .8 : t.kind === 'high' ? S.roll <= 0 && S.y < 2.4 && u < .7 : S.y < (t.top || ROOF) - .65
    if (!hit) continue
    const side = t.lane === S.lane && S.from !== S.lane && Math.abs(S.x - X) > .5 && u > 1.2
    if (S.power.kozmunchoq) { delete S.power.kozmunchoq; S.inv = 1.3; t.gone = 1; t.fling = { vx: (Math.random() - .5) * 8, vy: 12, r: 0 }; burst(S.x, 1.2, -1, 24, ['#1d4fa3', '#fff', '#59c3e6']); audio.sfx('bump'); shake = .4; toast('Ko‘zmunchoq asradi'); continue }
    if (side) { S.lane = S.from; S.from = S.lane; bump(); break }
    if (t.kind === 'long' && t.lane !== S.lane) continue // yon tomondan chiqib ketyapti
    return die(t)
  }
  // tangalar
  const mag = S.power.magnit || ride
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i], dz = c.d - S.d
    if (mag && dz < 13 && dz > -2) { const k = 1 - Math.exp(-9 * dt); c.x += (S.x - c.x) * k; c.y += (S.y + .9 - c.y) * k; c.d += (S.d + 1 - c.d) * k * .7 }
    if (Math.abs(dz) < .95 && Math.abs(c.x - S.x) < 1 && Math.abs(c.y - S.y - .85) < 1.25) { S.coins++; S.score += 5; S.combo++; S.comboT = .6; goal('coin'); audio.sfx('coin', S.combo); bits.push({ x: c.x, y: c.y, z: -dz, vx: 0, vy: 3, vz: 0, t: .3, c: new T.Color('#fff3c0') }); coins.splice(i, 1) } else if (dz < -8) coins.splice(i, 1)
  }
  for (let i = things.length - 1; i >= 0; i--) if (S.d - pos(things[i]) > things[i].len + 10) { drop(things[i]); things.splice(i, 1) }
  const zn = Math.floor(S.d / ZONE); if (zn !== S.zoneN) { S.zoneN = zn; S.mult = Math.min(6, 1 + zn); toast(`${ENV[zoneAt(S.d)].name} · ×${S.mult}`); if (rideG) { give(rideG); rideG = take(obs.ride[zoneAt(S.d)]); audio.sfx('bell') } }
}
function bump() { audio.sfx('bump'); shake = .35; burst(S.x, 1.2, -.3, 6, ['#fff', '#ffc42e']); if (S.stumble > 0) return die(null); S.stumble = 5; S.chase = 5; toast('Ehtiyot bo‘ling, sotuvchi yaqin!') }
function die(t) {
  audio.sfx('hit'); audio.stop(); shake = .6; state = 'dead'; S.dead = 0; S.hitBy = t; S.y = Math.min(S.y, .01); burst(S.x, 1, -.5, 18, ['#ffd23d', '#d3214a', '#fff']); if (navigator.vibrate) try { navigator.vibrate(120) } catch { }
  store(); setTimeout(() => { if (state === 'dead') over() }, 1500)
}

// ---------------------------------------------------------------- Chizish
const mtx = new T.Matrix4(), q0 = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3()
let bitMesh, now = 0, menuT = 0
function draw(dt) {
  now += dt; const run = state === 'run', z = zoneAt(S.d + 6), menu = state === 'menu' || state === 'load'
  setEnv(z, 1 - Math.exp(-(z === 2 ? 5 : 2.2) * dt)); backdrop.visible = sky.visible = true; backdrop.visible = z !== 2
  if (!CALM) bend.value.set(Math.sin(S.d * .0045) * .0011 * clamp(S.d / 150, 0, 1), .0011)
  for (const c of chunks) { c.m.position.z = S.d - c.d; if (c.p) c.p.position.z = S.d - c.d }
  for (const t of things) {
    const m = t.m; m.position.set(t.lane * LANE, t.y || 0, S.d - pos(t))
    if (t.fling) { const f = t.fling; f.t = (f.t || 0) + dt; m.position.x += f.vx * f.t; m.position.y += f.vy * f.t - 12 * f.t * f.t; m.rotation.set(f.t * 3, f.t * 2, f.t * 4); if (f.t > 1.5) m.visible = false }
    if (t.kind === 'pick') { m.rotation.y = now * 2.2; m.position.y = t.y + Math.sin(now * 4) * .12; m.scale.setScalar(1.25) }
  }
  for (const t of things) if (t.w) t.w.forEach((w, j) => { const u = S.d - pos(t); w.m.position.set(t.lane * 4.95, (z === 2 ? 1 : .12) + Math.abs(Math.sin(now * 6 + j * 2)) * .14, u - w.z); w.m.rotation.set(0, -t.lane * .5, Math.sin(now * 5 + j) * .06) })
  if (state !== 'pause') S.pax.forEach((p, i) => { p.t += dt; const k = clamp(p.t / .45, 0, 1), e = k * k * (3 - 2 * k); p.m.position.set(p.x + (S.x + (i % 2 ? .52 : -.52) - p.x) * e, p.y + (S.y - .5 - p.y) * e + Math.sin(k * Math.PI) * 2, p.z + (-1.35 - (i >> 1) * .85 - p.z) * e); p.m.rotation.set(0, Math.PI * e, k === 1 ? Math.sin(now * 5 + i * 1.7) * .07 : 0) })
  for (let i = leaving.length - 1; i >= 0; i--) { const p = leaving[i]; if (!p.t) p.o = p.m.position.clone(); p.t += dt; p.m.position.set(p.o.x + p.s * 6 * p.t, Math.max(.1, p.o.y + 6 * p.t - 14 * p.t * p.t), p.o.z + Math.max(0, p.t - .35) * S.sp); p.m.rotation.y = p.t * 5; if (p.t > 1.3) { give(p.m); leaving.splice(i, 1) } }
  let n = 0; for (const c of coins) { const dz = S.d - c.d; if (dz < -VIEW || n >= 260) continue; coinMesh.setMatrixAt(n++, mtx.compose(v3.set(c.x, c.y, dz), q0.setFromEuler(eu.set(0, now * 3.4 + c.d * .25, 0)), s3.setScalar(1))) } coinMesh.count = n; coinMesh.instanceMatrix.needsUpdate = true
  n = 0; for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t -= dt; if (b.t <= 0) { bits.splice(i, 1); continue } b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.vz + (run ? S.sp : 0)) * dt; if (n < 120) { bitMesh.setMatrixAt(n, mtx.compose(v3.set(b.x, b.y, b.z), q0.setFromEuler(eu.set(b.t * 9, b.t * 7, 0)), s3.setScalar(Math.min(1, b.t * 3)))); bitMesh.setColorAt(n++, b.c) } } bitMesh.count = n; bitMesh.instanceMatrix.needsUpdate = true; if (bitMesh.instanceColor) bitMesh.instanceColor.needsUpdate = true

  // qahramon va sotuvchi
  const h = hero.root; h.position.set(S.x, S.y, 0); h.visible = !(S.inv > 0 && run && !S.power.chipta && Math.sin(now * 32) > .3)
  kite.visible = !!S.power.varrak && run; if (kite.visible) kite.position.set(S.x, S.y + 3.1, -.6), kite.rotation.set(-.5, 0, Math.sin(now * 3) * .12)
  if (rideG) { rideG.position.set(S.x, S.y - ROOF, -4.6); rideG.rotation.y = Math.PI; if (run && !CALM) rideG.position.y += Math.sin(now * 30) * .02 }
  if (menu) { h.rotation.y = Math.PI - .28; pose(hero, 'idle', now * 3); seller.root.visible = true; seller.root.position.set(-1.7, 0, -3.4); seller.root.rotation.y = Math.PI + .3; pose(seller, 'run', now * 8) }
  else {
    h.rotation.y = damp(h.rotation.y > 3 ? 0 : h.rotation.y, clamp((S.x - S.lane * LANE) * .35, -.6, .6), 14, dt); h.rotation.z = 0
    if (state === 'dead' || state === 'over') { S.dead += dt; pose(hero, 'down', 0); h.position.z = Math.min(.9, S.dead * 3) }
    else { S.anim += dt * (S.roll > 0 ? 10.2 : 9 + S.sp * .42); pose(hero, S.power.varrak ? 'fly' : S.power.chipta ? 'ride' : S.roll > 0 ? 'roll' : S.ground ? 'run' : 'air', S.anim) }
    const near = state === 'dead' || state === 'over' ? 2 : S.chase > 0 && !S.power.varrak && !S.power.chipta ? 2.3 : 11, r = seller.root, off = state === 'run' ? (S.x > 0 ? -1.5 : 1.5) : -.9
    r.position.z = damp(r.position.z < 1 ? 3 : r.position.z, near, 3, dt); r.position.x = damp(r.position.x, S.x + off, 7, dt); r.position.y = 0; r.rotation.y = 0; r.visible = r.position.z < 8 && (S.y < 2 || state !== 'run'); pose(seller, S.dead > .9 ? 'ride' : 'run', now * 14)
  }
  shake = Math.max(0, shake - dt); const sh = CALM ? 0 : shake * .5, wide = cam.aspect > 1
  if (menu) { menuT += dt; const a = Math.sin(menuT * .25) * .06; v3.set(wide ? -1.15 + a : a, wide ? 1.75 : 2, wide ? 5.4 : 6.6); cam.position.lerp(v3, 1 - Math.exp(-4 * dt)); look.lerp(s3.set(wide ? -1.15 : 0, wide ? 1.5 : -1.5, -4), 1 - Math.exp(-4 * dt)) }
  else { const y = S.y > 2 ? S.y * .82 : S.y * .35; camY = damp(camY, y, 6, dt); v3.set(S.x * .78, 4.7 + camY, wide ? 6.6 : 7.6); cam.position.lerp(v3, 1 - Math.exp(-11 * dt)); look.lerp(s3.set(S.x * .62, 1.35 + camY * .85, -7), 1 - Math.exp(-11 * dt)) }
  cam.lookAt(look.x + (Math.random() - .5) * sh, look.y + (Math.random() - .5) * sh, look.z)
  renderer.render(scene, cam)
}
const look = new T.Vector3(0, 1.4, -4); let camY = 0

// ---------------------------------------------------------------- Interfeys
let toastT; function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1900) }
function show(id) { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; $('hud').hidden = !['run', 'pause'].includes(state) }
let hudKey = ''
function hud() {
  $('score').textContent = fmt(S.score); $('coins').textContent = S.coins; $('mult').textContent = '×' + S.mult * (S.power.osh ? 2 : 1)
  const ps = Object.keys(S.power), key = ps.join() + S.pax.length; if (key !== hudKey) { hudKey = key; $('powers').replaceChildren(...ps.map(p => { const d = document.createElement('div'); d.className = 'pw ' + p; d.append(p === 'chipta' ? `Yo‘lovchi ${S.pax.length}/${SEATS}` : POW[p][0].split(':')[0], document.createElement('i')); return d })) }
  ps.forEach((p, i) => { $('powers').children[i].lastChild.style.transform = `scaleX(${clamp(S.power[p] / POW[p][1], 0, 1)})` })
}
function goalList(el) { el.replaceChildren(...goals().map(([, n, t], i) => { const li = document.createElement('li'), p = Math.floor(save.prog[i]); li.className = p >= n ? 'done' : ''; const b = document.createElement('b'), s = document.createElement('span'), m = document.createElement('i'); s.textContent = `${fmt(n)} ${t}`; b.textContent = p >= n ? 'Bajarildi' : `${fmt(p)}/${fmt(n)}`; m.style.width = p / n * 100 + '%'; li.append(s, b, m); return li })) }
function clear() { for (const t of things) drop(t); for (const p of [...(S?.pax || []), ...leaving]) give(p.m); if (S) S.pax = []; leaving = []; for (const c of chunks) { give(c.m); c.p && give(c.p) } things = []; chunks = []; coins = []; bits = []; if (rideG) { give(rideG); rideG = null } }
function setHero(id) { if (hero) scene.remove(hero.root); hero = makeChar(id); scene.add(hero.root) }
function menu() { clear(); S = fresh(); chunkTo(0); audio.stop(); state = 'menu'; show('menu'); $('best').textContent = fmt(save.best); $('bank').textContent = fmt(save.bank); goalList($('goals')); setHero(save.who) }
function begin(from) { audio.start(); clear(); S = fresh(); if (from) { Object.assign(S, from); S.row = S.d + 45; S.zoneN = Math.floor(S.d / ZONE); S.nextPick = S.d + 120; S.inv = 2 } chunkTo(S.d); hero.root.rotation.y = 0; seller.root.position.set(1.5, 0, 3); state = 'run'; show(null); audio.play(); toast(from ? ENV[zoneAt(S.d)].name : 'Qoch, qoch!'); $('hint').hidden = save.best > 0 || !!from; if (!save.best) setTimeout(() => { $('hint').hidden = true }, 5500) }
function pause() { state = 'pause'; audio.stop(); goalList($('goalsP')); show('pause'); $('resume').focus() }
function resume() { state = 'run'; show(null); audio.start(); audio.play() }
const REVIVE = 150
function over() {
  state = 'over'; const rec = S.score > save.best && S.score > 50; if (rec) save.best = Math.floor(S.score)
  if (!S.banked) S.banked = 0; save.bank += S.coins - S.banked; S.banked = S.coins
  let lv = ''; if (goals().every(([, n], i) => save.prog[i] >= n)) { save.level++; save.prog = [0, 0, 0]; save.bank += 200; lv = 'Uchala topshiriq bajarildi: +200 tanga' }
  store(); $('oTitle').textContent = rec ? 'Yangi rekord!' : 'Qo‘lga tushdingiz'; $('oScore').textContent = fmt(S.score); $('oDist').textContent = fmt(S.d) + ' m'; $('oCoins').textContent = fmt(S.coins); $('oBest').textContent = fmt(save.best); $('oNote').textContent = lv; goalList($('goalsO'))
  $('revive').hidden = S.revived || save.bank < REVIVE; $('revive').textContent = `Davom etish: ${REVIVE} tanga`; show('over')
}
function revive() { save.bank -= REVIVE; store(); const k = { d: S.d, score: S.score, coins: S.coins, banked: S.banked, mult: S.mult, revived: true }; begin(k) }
function shop() {
  state = 'menu'; show('shop'); $('bankS').textContent = fmt(save.bank)
  $('chars').replaceChildren(...Object.entries(CHARS).map(([id, c]) => {
    const own = save.own.includes(id), b = document.createElement('button'); b.type = 'button'; b.className = 'char ' + id + (save.who === id ? ' on' : ''); b.disabled = !own && save.bank < c.price
    const n = document.createElement('strong'), a = document.createElement('span'), p = document.createElement('em'); n.textContent = c.name; a.textContent = c.about; p.textContent = save.who === id ? 'Tanlangan' : own ? 'Tanlash' : `${c.price} tanga`; b.append(n, a, p)
    b.onclick = () => { if (!own) { save.bank -= c.price; save.own.push(id); audio.start(); audio.sfx('power') } save.who = id; store(); setHero(id); shop(); $('bank').textContent = fmt(save.bank) }
    return b
  }))
}
function muteUI() { for (const b of document.querySelectorAll('.mute')) { b.textContent = save.mute ? 'Ovozni yoqish' : 'Ovozni o‘chirish' } audio.mute(save.mute) }
$('play').onclick = () => begin(); $('again').onclick = () => begin(); $('revive').onclick = revive; $('pauseB').onclick = pause; $('resume').onclick = resume
$('toMenu').onclick = $('toMenuP').onclick = $('back').onclick = menu; $('shopB').onclick = shop
for (const b of document.querySelectorAll('.mute')) b.onclick = () => { save.mute = !save.mute; store(); muteUI() }

function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w > h ? 60 : 70; cam.updateProjectionMatrix() }
addEventListener('resize', size)
let slow = 0, frames = 0
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; const dt = Math.min(raw, .05)
  if (state === 'pause') return
  if (state === 'run') { const n = Math.ceil(dt / .012); for (let i = 0; i < n && state === 'run'; i++) step(dt / n); if (state === 'run') hud() }
  draw(dt)
  if (state === 'run' && raw < .2) { frames++; if (raw > .024) slow++; if (frames > 90) { if (slow > 55 && ratio > .8) { ratio = Math.max(.8, ratio * .8); renderer.setPixelRatio(ratio); size(); if (ratio < 1.1) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null } } frames = slow = 0 } } // sekin qurilmada sifat pasayadi
}
async function start(d) {
  try { await Promise.race([document.fonts.load('60px "Lilita One"'), new Promise(r => setTimeout(r, 2500))]) } catch { }
  mat = makeMaterial(makeAtlas()); chunkG = buildChunks(); portalG = buildPortal(); obs = buildObstacles(); pick = buildPickups()
  coinMesh = new T.InstancedMesh(pick.coin, mat, 260); bitMesh = new T.InstancedMesh(new T.BoxGeometry(.18, .18, .18), new T.MeshBasicMaterial(), 120); for (const m of [coinMesh, bitMesh]) { m.frustumCulled = false; m.count = 0; scene.add(m) } coinMesh.castShadow = true
  backdrop = new T.Mesh(buildBackdrop(), new T.MeshLambertMaterial({ vertexColors: true, fog: false, transparent: true, opacity: .8 })); backdrop.position.set(0, -13, -VIEW - 35); scene.add(backdrop)
  seller = makeChar('sotuvchi'); scene.add(seller.root); kite = mesh(pick.varrak); kite.scale.setScalar(2.2); scene.add(kite)
  setEnv(0, 1); size(); muteUI(); menu(); cam.position.set(0, 2, 9); $('load').remove()
  const r = d?.run; if (r && Number.isFinite(r.d)) { begin({ d: +r.d, score: +r.score || 0, coins: r.coins | 0, mult: +r.mult || 1, revived: !!r.revived }); pause() }
  requestAnimationFrame(t => { last = t; frame(t) })
}
window.claude?.hot?.snapshot(() => state === 'run' || state === 'pause' ? { run: { d: S.d, score: S.score, coins: S.coins, mult: S.mult, revived: S.revived } } : {})
const boot = d => start(d).catch(e => { const l = $('load'); if (l) l.textContent = 'O‘yin ochilmadi: brauzeringiz WebGL’ni qo‘llamasligi mumkin.'; console.error(e) })
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data)
// Sinov uchun: brauzer testlari holatni shu yerdan o'qiydi.
window.__qj = { get S() { return S }, get state() { return state }, get things() { return things }, get coins() { return coins }, act, begin, power, step, draw, pos, renderer, chunkTo }
