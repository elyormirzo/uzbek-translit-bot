// Tayyor mashina modelini o'yin fayliga yig'ish: SONI=20000,1300,6500,420 node yig.mjs ish_papkasi chiqish.js "izoh" (kerak: meshoptimizer)
import fs from 'fs'; import { createRequire } from 'module'
const { MeshoptSimplifier: Q } = createRequire(process.cwd() + '/')('meshoptimizer'); await Q.ready
const [, , D, out, izoh] = process.argv, rd = (f, C) => { const b = fs.readFileSync(`${D}/${f}`); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }, b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'), rasm = f => 'data:image/webp;base64,' + fs.readFileSync(`${D}/${f}.webp`).toString('base64')
const m = JSON.parse(fs.readFileSync(`${D}/m.json`)), QUTI = 2.4
const qism = (t, soni, xato, buda = ['Prune']) => {
  // .q bor bo'lsa: to'liq nusxada tashqi yuza nuqtalari qulflanadi, telefonnikida faqat chok va chetlar
  const bq = fs.existsSync(`${D}/${t}.q`) && t === 'kuzov', qulf = bq && soni >= 15000 ? rd(t + '.q', Uint8Array) : null; if (bq && !qulf) buda = ['LockBorder', ...buda]
  const P = rd(t + '.P', Float32Array), N = rd(t + '.N', Float32Array), U = rd(t + '.U', Float32Array), I = rd(t + '.I', Uint32Array), b = rd(t + '.b', Uint8Array), n = P.length / 3, A = new Float32Array(n * 6)
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) A[i * 6 + k] = N[i * 3 + k]; A[i * 6 + 3] = U[i * 2]; A[i * 6 + 4] = U[i * 2 + 1]; A[i * 6 + 5] = b[i] }
  let ix = I, e = 0; if (I.length > soni * 3) [ix, e] = Q.simplifyWithAttributes(I, P, 3, A, 6, [.35, .35, .35, 1.5, 1.5, 1], qulf, soni * 3, xato, buda)
  const yangi = new Map(), r = [], J = new Uint16Array(ix.length); ix.forEach((v, i) => { if (!yangi.has(v)) { yangi.set(v, r.length); r.push(v) } J[i] = yangi.get(v) }); if (r.length > 65535) throw 'katta'
  console.log(t, soni, '->', ix.length / 3, 'nuqta', r.length, 'xato', e.toFixed(4)); const p = new Int16Array(r.length * 3), o = new Int8Array(r.length * 3), u = new Uint16Array(r.length * 2), f = new Uint8Array(r.length)
  r.forEach((v, i) => { for (let k = 0; k < 3; k++) { p[i * 3 + k] = Math.round(P[v * 3 + k] / QUTI * 32767); o[i * 3 + k] = Math.round(N[v * 3 + k] * 127) } for (let k = 0; k < 2; k++) u[i * 2 + k] = Math.round(Math.min(1, Math.max(0, U[v * 2 + k])) * 65535); f[i] = b[v] })
  return { p: b64(p), n: b64(o), u: b64(u), b: b64(f), i: b64(J) } }
const bor = t => fs.existsSync(`${D}/${t}.P`), ulash = (a, b) => { const o = (s, C) => { const q = Buffer.from(s, 'base64'); return new C(q.buffer.slice(q.byteOffset, q.byteOffset + q.length)) }, n = o(a.b, Uint8Array).length, q = C => (f => { const x = o(a[f], C), y = o(b[f], C), z = new C(x.length + y.length); z.set(x); z.set(f === 'i' ? y.map(v => v + n) : y, x.length); return b64(z) }); return { p: q(Int16Array)('p'), n: q(Int8Array)('n'), u: q(Uint16Array)('u'), b: q(Uint8Array)('b'), i: q(Uint16Array)('i') } }, kuzov = (n, x) => bor('raqam') ? ulash(qism('kuzov', n, x), qism('raqam', 9999, 1)) : qism('kuzov', n, x)
const [K, G, k, g] = process.env.SONI.split(',').map(Number), M = { q: QUTI, g: m.gild, R: m.R, kop: [kuzov(K, .02), qism('oyna', 9999, 1), qism('gild', G, .05, [])], kam: [kuzov(k, .035), qism('oyna', 9999, 1), bor('kamgild') ? qism('kamgild', 9999, 1) : qism('gild', g, .1, [])], rang: rasm('rang'), rangT: rasm('rang-t'), orm: rasm('orm'), ...(fs.existsSync(`${D}/nor.webp`) ? { nor: rasm('nor') } : {}) }
fs.writeFileSync(out, `// ${izoh}\nexport const M = ${JSON.stringify(M)}\n`); console.log((fs.statSync(out).size / 1024 | 0) + ' KB')
