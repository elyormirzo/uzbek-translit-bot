// Tashkent Vibe serveri (Cloudflare Worker): o'yin fayllari va birga o'ynash xonalari.
// Xona o'yinchilarning shahardagi joyini boshqalarga uzatadi, hech narsa saqlamaydi. Umumiy xonada faqat tayyor iboralar raqami o'tadi, erkin yozishma faqat havola bilan kiriladigan do'stlar xonasida.
const SIG = 60, YAQIN = 260, UZOQ_MS = 3000 // xonadagi joy; to'liq tezlikda uzatiladigan masofa (m); uzoqdagilarga yuborish oralig'i
const son = (v, a, b) => typeof v === 'number' && v >= a && v <= b, ism = s => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} '‘’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Mehmon', kod = s => typeof s === 'string' && /^[a-z0-9_]{1,16}$/i.test(s)

// gap: bir qator, 80 belgigacha; ko'rinmas va yo'nalishni buzadigan belgilar, ustma-ust urg'ular olib tashlanadi
export const gap = s => typeof s === 'string' ? [...s.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ').replace(/(\p{M})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim()].slice(0, 80).join('') : ''

export default {
  async fetch(q, env) {
    const u = new URL(q.url)
    if (u.hostname.startsWith('www.')) { u.hostname = u.hostname.slice(4); return Response.redirect(u, 301) } // saqlangan o'yin bitta manzilda tursin
    if (u.pathname === '/birga') {
      if (q.headers.get('Upgrade') !== 'websocket') return Response.json({ bor: 1 }, { headers: { 'Cache-Control': 'no-store' } })
      const o = q.headers.get('Origin'); if (o !== u.origin) return new Response('begona sayt', { status: 403 })
      const x = u.searchParams.get('xona') || '1'; if (!/^([1-9]|[a-z0-9]{6,12})$/.test(x)) return new Response('xona', { status: 400 })
      return env.XONA.get(env.XONA.idFromName(x)).fetch(q)
    }
    if (u.pathname === '/') { const sinov = u.hostname.endsWith('.workers.dev'); u.pathname = '/bekat.html'; const r = await env.ASSETS.fetch(new Request(u, q)); if (!sinov) return r; const k = new Response(r.body, r); k.headers.set('X-Robots-Tag', 'noindex'); return k } // Google'da faqat tashkentvibe.uz chiqsin
    return env.ASSETS.fetch(q)
  }
}

export class Xona {
  constructor(ctx) { this.ctx = ctx; this.H = new Map(); for (const ws of ctx.getWebSockets()) { const a = ws.deserializeAttachment(); if (a) this.H.set(ws, { ...a, n: 0, t: 0, uz: 0 }) } }
  async fetch(q) {
    const dost = !/^[1-9]$/.test(new URL(q.url).searchParams.get('xona') || '1')
    const { 0: mijoz, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws)
    if (this.H.size >= SIG) { ws.send('{"t":"tola"}'); ws.close(4001, 'tola') } else this.H.set(ws, { id: crypto.randomUUID().slice(0, 8), dost, n: 0, t: 0, uz: 0 })
    return new Response(null, { status: 101, webSocket: mijoz })
  }
  hammaga(m, men, yaqin) { const s = JSON.stringify(m), a = men && this.H.get(men); for (const [w, h] of this.H) { if (w === men || !h.ism) continue; if (yaqin && !(h.p && a.p && Math.hypot(h.p[0] - a.p[0], h.p[1] - a.p[1]) < YAQIN)) continue; try { w.send(s) } catch { } } }
  esla(ws, h) { const { id, dost, ism, q, k, tr, p } = h; ws.serializeAttachment({ id, dost, ism, q, k, tr, p }) }
  webSocketMessage(ws, s) {
    const h = this.H.get(ws); if (!h || typeof s !== 'string' || s.length > 700) return; const v = Date.now(); if (v - h.t > 1000) { h.t = v; h.n = 0 } if (++h.n > 14) { if (h.n > 60) ws.close(4002, 'kop'); return }
    let m; try { m = JSON.parse(s) } catch { return } if (!m || typeof m !== 'object') return
    if (m.t === 'k') { // kirish: ism, qahramon, kiyimlar
      if (h.ism || !son(m.q, 0, 40)) return; h.ism = ism(m.ism); h.q = m.q | 0; h.k = (Array.isArray(m.k) ? m.k : []).filter(kod).slice(0, 8)
      ws.send(JSON.stringify({ t: 'bor', id: h.id, L: [...this.H.values()].filter(x => x.ism && x !== h).map(({ id, ism, q, k, tr, p }) => ({ id, ism, q, k, tr, p })) })); this.hammaga({ t: 'ol', id: h.id, ism: h.ism, q: h.q, k: h.k }, ws); return this.esla(ws, h)
    }
    if (!h.ism) return
    if (m.t === 'p') { const p = m.p; if (!Array.isArray(p) || p.length !== 5 || !(son(p[0], -2e4, 2e4) && son(p[1], -2e4, 2e4) && son(p[2], -50, 200) && son(p[3], -10, 10) && son(p[4], -30, 40))) return; h.p = p; const M = { t: 'p', id: h.id, p }; if (v - h.uz > UZOQ_MS) { h.uz = v; this.hammaga(M, ws); this.esla(ws, h) } else this.hammaga(M, ws, 1); return }
    if (m.t === 't') { const x = m.tr; h.tr = x && kod(x.id) ? { id: x.id, r: /^#[0-9a-f]{6}$/i.test(x.r) ? x.r : undefined, no: son(x.no, 1, 99) ? x.no | 0 : undefined } : kod(x?.yo) ? { yo: x.yo } : null; this.hammaga({ t: 't', id: h.id, tr: h.tr }, ws); return this.esla(ws, h) }
    if (m.t === 'y') { if (!h.dost || v - (h.yt || 0) < 900) return; const y = gap(m.y); if (!y) return; h.yt = v; return this.hammaga({ t: 'y', id: h.id, y }, ws) }
    if (m.t === 'g' && son(m.i, 0, 30)) { if (v - (h.gt || 0) < 1200) return; h.gt = v; const M = { t: 'g', id: h.id, i: m.i | 0 }; if (kod(m.kim)) { M.sizga = 1; for (const [w, o] of this.H) if (o.id === m.kim && o.ism) w.send(JSON.stringify(M)) } else this.hammaga(M, ws, 1) }
  }
  ket(ws) { const h = this.H.get(ws); if (!h) return; this.H.delete(ws); if (h.ism) this.hammaga({ t: 'ket', id: h.id }) }
  webSocketClose(ws, kod) { this.ket(ws); try { ws.close(kod === 1005 || kod === 1006 ? 1000 : kod) } catch { } }
  webSocketError(ws) { this.ket(ws) }
}
