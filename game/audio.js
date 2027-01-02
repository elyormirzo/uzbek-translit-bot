// Ovoz to'liq WebAudio'da yasaladi: doira usuli va dutor torlari.
let ac, out, music, timer, step = 0, next = 0, muted = false, tempo = 1
const f = n => 440 * 2 ** ((n - 69) / 12)
const MEL = [62, 0, 65, 67, 69, 0, 67, 65, 67, 0, 69, 70, 69, 67, 65, 0, 62, 0, 65, 67, 69, 72, 70, 69, 67, 65, 64, 65, 62, 0, 62, 0, 74, 0, 72, 70, 69, 0, 70, 69, 67, 0, 65, 67, 69, 0, 69, 0, 70, 69, 67, 65, 67, 65, 64, 62, 64, 0, 65, 64, 62, 0, 62, 0]
const USUL = 'D..tD.t.D.ttD.t.'
function tone(t, fr, d, v, type = 'triangle', to, dest = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); to && o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02) }
let nb
function noise(t, d, v, fr, q = 1, dest = out) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(dest); s.start(t, Math.random() * .5); s.stop(t + d) }
function tick() {
  while (next < ac.currentTime + .15) {
    const u = USUL[step % 16], n = MEL[step % 64], L = .135 / tempo
    if (u === 'D') tone(next, 105, .22, .5, 'sine', 62, music); if (u === 't') { noise(next, .06, .28, 2300, 2, music); tone(next, 320, .05, .1, 'sine', 210, music) }
    if (step % 4 === 2) noise(next, .03, .08, 7000, 1, music)
    if (n) { tone(next, f(n), .26, .13, 'sawtooth', 0, music); tone(next, f(n - 12), .3, .1, 'triangle', 0, music); if (step % 8 === 0) tone(next, f(50), .5, .12, 'triangle', 0, music) }
    next += L; step++
  }
}
export const audio = {
  start() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = muted ? 0 : .6; out.connect(ac.destination); music = ac.createGain(); const lp = ac.createBiquadFilter(); lp.frequency.value = 2600; music.gain.value = .55; music.connect(lp).connect(out) } ac.resume() } catch (e) { ac = null } },
  play() { if (!ac) return; this.stop(); next = ac.currentTime + .05; step = 0; timer = setInterval(tick, 40) },
  stop() { clearInterval(timer) },
  tempo(v) { tempo = v },
  mute(v) { muted = v; if (out) out.gain.value = v ? 0 : .6 },
  sfx(n, x = 0) {
    if (!ac) return; const t = ac.currentTime
    if (n === 'coin') { const p = 1 + Math.min(x, 12) * .04; tone(t, 1050 * p, .09, .16, 'square'); tone(t + .05, 1575 * p, .13, .13, 'square') }
    if (n === 'jump') tone(t, 260, .2, .25, 'triangle', 620)
    if (n === 'roll') noise(t, .25, .3, 700)
    if (n === 'swipe') noise(t, .1, .14, 1500)
    if (n === 'bump') { tone(t, 170, .18, .5, 'square', 70); noise(t, .12, .4, 500) }
    if (n === 'hit') { noise(t, .45, .7, 380); tone(t, 200, .5, .5, 'sawtooth', 45) }
    if (n === 'power') [0, 4, 7, 12].forEach((s, i) => tone(t + i * .07, f(69 + s), .2, .22))
    if (n === 'bell') for (const d of [0, .16, .42]) { tone(t + d, 1480, .5, .22, 'sine'); tone(t + d, 3730, .22, .1, 'sine') }
  }
}
