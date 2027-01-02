// Shaharda haydash: rul (burab boshqariladi) va ikki pedal. Relsli Tatrada faqat pedal, tramvayda dasta (bekat.js: dastaShahar)
const $ = i => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const A = 125 // rul oxirigacha shuncha burchakka buriladi
const ESKI = ['moskvich', 'shestyorka', 'jiguli', 'volga', 'niva', 'aleko', 'devyatka', 'desyatka', 'tiko', 'damas']
export const rulTuri = v => v.id === 'planeta' || v.id === 'yamaha' ? 'moto' : v.tur === 'mashina' ? ESKI.includes(v.id) || /tiko|damas|vaz|jiguli|volga|moskvich|niva/i.test(v.nom || '') ? 'eski' : 'yangi' : v.tur === 'tram' ? null : 'katta'
const chamb = (R, w, c, y) => `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#0a0a0b" stroke-width="${w + 3}"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="${c}" stroke-width="${w}"/><circle cx="100" cy="100" r="${R + w * .2}" fill="none" stroke="#fff" stroke-opacity="${y}" stroke-width="${w * .16}"/>`
const SVG = {
  // mototsikl ruli: ikki dasta, o'rtada dachchik
  moto: '<circle cx="100" cy="100" r="92" fill="#1a1b1d" fill-opacity=".28"/><g fill="none" stroke-linecap="round"><path d="M28 112Q48 92 66 96L82 104h36l16-8q18-4 38 16" stroke="#0a0a0b" stroke-width="15"/><path d="M28 112Q48 92 66 96L82 104h36l16-8q18-4 38 16" stroke="#c3c8cb" stroke-width="10"/><path d="M12 124L36 106M188 124l-24-18" stroke="#0a0a0b" stroke-width="25"/><path d="M12 124L36 106M188 124l-24-18" stroke="#2f3134" stroke-width="20"/><path d="M26 92l34-10M174 92l-34-10" stroke="#9aa0a4" stroke-width="5"/><path d="M58 92L46 58M142 92l12-34" stroke="#55595d" stroke-width="5"/></g><ellipse cx="44" cy="50" rx="19" ry="12" fill="#2b2e31" stroke="#0a0a0b" stroke-width="2"/><ellipse cx="156" cy="50" rx="19" ry="12" fill="#2b2e31" stroke="#0a0a0b" stroke-width="2"/><circle cx="100" cy="100" r="29" fill="#2b2d30" stroke="#c3c8cb" stroke-width="4"/>',
  // to'rt kegayli teri rul, yostiqchali markaz
  yangi: chamb(86, 19, '#26272a', .2) + '<g stroke="#0a0a0b" stroke-width="1.5"><path d="M24 90q34-6 48-8v32q-20 2-46 4z" fill="#34363a"/><path d="M176 90q-34-6-48-8v32q20 2 46 4z" fill="#34363a"/><path d="M80 132h40l10 46q-30 10-60 0z" fill="#a9adb1"/><path d="M88 134h24l5 40q-17 4-34 0z" fill="#34363a"/><path d="M66 78q34-14 68 0q6 34-12 58q-22 8-44 0q-18-24-12-58z" fill="#2c2e31"/></g><path d="M72 81q28-10 56 0" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/><path d="M22 66q-9 34 0 68M178 66q9 34 0 68" fill="none" stroke="#4a4d52" stroke-width="5" stroke-linecap="round"/>',
  // ingichka chambarak, ikki yassi kegay
  eski: chamb(88, 11, '#1b1a1a', .3) + '<path d="M15 96q40 2 58-8h54q18 10 58 8v14q-44 0-60 18h-50q-16-18-60-18z" fill="#232224" stroke="#0a0a0b" stroke-width="1.5"/><path d="M22 101q36 1 52-7h52q16 8 52 7" fill="none" stroke="#c9cdd0" stroke-opacity=".7" stroke-width="2.5"/><circle cx="100" cy="106" r="23" fill="#2f2e30" stroke="#c9cdd0" stroke-width="3"/>',
  // avtobus va trolleybus: katta, ingichka, uch kegay
  katta: chamb(90, 10, '#202224', .28) + '<g fill="none" stroke-linecap="round"><path d="M100 100L15 80M100 100l85-20M100 100v86" stroke="#0a0a0b" stroke-width="15"/><path d="M100 100L15 80M100 100l85-20M100 100v86" stroke="#4b4f53" stroke-width="11"/><path d="M98 96L18 77M102 96l80-19" stroke="#fff" stroke-opacity=".28" stroke-width="2"/></g><circle cx="100" cy="100" r="29" fill="#2b2d30" stroke="#0a0a0b" stroke-width="2"/><circle cx="100" cy="100" r="21" fill="#3b3e42"/>'
}
export class Rul {
  constructor(signal) {
    this.b = 0; this.k = 0; this.g = 0; this.t = 0; this.tur = undefined; const r = $('rul'), ch = $('rulCh'); let id = null, old = 0
    const burch = e => { const q = r.getBoundingClientRect(), x = e.clientX - q.left - q.width / 2, y = e.clientY - q.top - q.height / 2; return [Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y) / q.width] }
    r.addEventListener('pointerdown', e => { if (e.target.closest('#rulSig') || id != null) return; e.preventDefault(); id = e.pointerId; r.setPointerCapture(id); old = burch(e)[0]; this.ush = true })
    r.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const [a, d] = burch(e); if (d > .1) this.b = clamp(this.b + ((a - old + 540) % 360 - 180), -A, A); old = a })
    for (const u of ['pointerup', 'pointercancel', 'lostpointercapture']) r.addEventListener(u, e => { if (e.pointerId === id) { id = null; this.ush = false } }); r.addEventListener('contextmenu', e => e.preventDefault())
    $('rulSig').addEventListener('click', signal); this.ch = ch
    for (const [n, q] of [['sGaz', 'pg'], ['sTor', 'pt']]) { const b = $(n), set = v => { this[q] = v; if (v && q === 'pt') this.yangi = true }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); set(true) }); for (const u of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(u, () => set(false)); b.addEventListener('contextmenu', e => e.preventDefault()) }
  }
  tozala() { this.b = this.k = this.g = this.t = 0; this.pg = this.pt = this.ush = this.orqa = false }
  // v - haydalayotgan transport yoki null
  kor(v) {
    const p = !!v, tur = v ? rulTuri(v) : null; if (p !== !$('sPed').hidden) { $('sPed').hidden = !p; this.tozala() } if (tur !== this.tur) { this.tur = tur; $('rul').hidden = !tur; if (tur) this.ch.innerHTML = SVG[tur] }
    if (!p) return; const n = v.iz == null && (this.orqa || Math.abs(v.v) < .3 && !this.pt || v.v < -.1) ? 'Orqaga' : 'Tormoz'; if ($('sTorN').textContent !== n) $('sTorN').textContent = n
  }
  // [x, y] - klaviatura. Qaytadi: [rul, gaz]. Tormoz to'xtaguncha ushlaydi, orqaga yurish uchun pedal qayta bosiladi
  yur(v, x, y, dt) {
    if (this.yangi) { this.yangi = false; this.orqa = v.v < .3 && v.iz == null } if (!this.pt) this.orqa = false
    this.g = this.pg ? Math.min(1, this.g + dt * 2.2) : 0; this.t = this.pt ? Math.min(1, Math.max(.4, this.t + dt * 1.3)) : 0; if (!this.ush) this.b *= Math.exp(-9 * dt)
    let gaz = -y; if (this.pt) { gaz = -this.t; if (!this.orqa && v.v <= .15) { gaz = 0; v.v = 0 } } else if (this.pg) gaz = this.g
    const X = clamp(this.b / A + x, -1, 1); $('sGaz').classList.toggle('on', gaz > .12); $('sTor').classList.toggle('on', gaz < -.12 || !!this.pt); return [X, gaz]
  }
  chiz(X, dt) { this.k += (X * A - this.k) * Math.min(1, dt * (this.ush ? 40 : 10)); this.ch.style.transform = `rotate(${this.k.toFixed(1)}deg)` }
}
