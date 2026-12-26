import { MeshoptSimplifier as M } from 'meshoptimizer'; import fs from 'fs'
await M.ready; const j = JSON.parse(fs.readFileSync(process.argv[2])); const out = []
for (const p of j) { const pos = new Float32Array(p.pos), at = new Float32Array(p.att), idx = new Uint32Array(p.idx); out.push(p.targets.map(t => t * 3 >= idx.length ? [...idx] : [...M.simplifyWithAttributes(idx, pos, 3, at, 5, [.5, .5, .5, 1.2, 1.2], null, t * 3, .2, p.lock ? ['LockBorder'] : [])[0]])) }
fs.writeFileSync(process.argv[3], JSON.stringify(out))
