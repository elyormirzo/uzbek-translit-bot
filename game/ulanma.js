// Ulanma: shaharda bir transportdan tushib boshqasiga o'tish. Yaqindagi metro, bekat va mashinalar ro'yxati; tanlansa, navigator yetaklaydi.
// Reysdan (bekat.js) tushilgan bekat ham shu yerda shahardagi joyiga bog'lanadi.
import { metr } from './navi.js'
import { vaqt as soatY } from './jadval.js'
import { raqamlar } from './marshrut.js'
const $ = i => document.getElementById(i), uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const BELGI = { metro: ['M', '#1a5fc0'], tram: ['T', '#c8372d'], trolleybus: ['Tr', '#2a7fb8'], avtobus: ['A', '#2f8f4e'], mashina: ['', '#6b4a30'], hayda: ['', '#8a6d1f'] }
// reys bekatining shahardagi joyi: JOYLAR dagi id. Ikkinchi qiymat - bekatning o'zi xaritadan tashqarida, shu joy eng yaqini
const ICHKI = { 'Toshkent vokzali': 'vokzal', 'Shimoliy vokzal': 'vokzal', 'Xadra': 'sirk', 'O‘rda': 'anhor', 'Eski Jo‘va': 'eskijova', 'Chorsu': 'chorsu', 'Xiyobon': 'xiyobon', 'Abdulla Qodiriy': 'qodiriy', 'Minor': 'minor', 'Bodomzor': 'minora', 'Beshyog‘och': 'dostlik', 'Ippodrom': 'ippodrom', 'Mustaqillik ko‘chasi': 'xiyobon', 'Sergeli': 'sergeli' }
const CHET = { ippodrom: ['Chilonzor 26-daha', 'Lutfiy', 'Oqtepa', 'Chilonzor 20-kvartal', 'Hamza metrosi', 'Farhod bozori', 'Uchtepa', 'Beshqayrag‘och'], dostlik: ['Muqimiy', 'Bobur'], chorsu: ['Samarqand darvoza'], xiyobon: ['Buyuk ipak yo‘li', 'Madaniyat instituti', 'Traktor zavodi', 'Hamid Olimjon', 'Pushkin'], minora: ['Shahriston', 'Yunusobod'], sergeli: ['Choshtepa', 'O‘zgarish', 'Yangihayot', 'Chinor'] }
export function joyi(nom) { if (ICHKI[nom]) return [ICHKI[nom], false]; for (const [j, L] of Object.entries(CHET)) if (L.includes(nom)) return [j, true]; return ['vokzal', true] }

export class Ulanma {
  constructor(sh) { this.sh = sh; this.eski = null; $('otB').onclick = () => this.ochiq ? this.yop() : this.och() }
  get ochiq() { return !$('otR').hidden }
  // shu turdagi eng yaqin bekat (reysdan tushganda qahramon o'sha yerda turadi)
  bekat(tur, p) { const sh = this.sh, e = L => L.sort((a, b) => uz(a, p) - uz(b, p))[0], R = sh.relBek(), b = tur === 'avtobus' ? e([...sh.hammaBekat()]) : e(R.filter(b => b.tur === tur)); return b && uz(b, p) < 330 ? b : e([...R, ...sh.hammaBekat()]) }
  royxat() {
    const sh = this.sh, m = sh.men, L = [], q = (tur, nom, izoh, x, z) => L.push({ tur, nom, izoh, x, z, d: Math.hypot(x - m.x, z - m.z) }), eng = (S, k = b => b) => S.reduce((a, b) => !a || uz(k(b), m) < uz(k(a), m) ? b : a, null)
    const M = eng(sh.metrolar, b => ({ x: b.ex, z: b.ez })); if (M) q('metro', 'Metro', M.nom, M.ex, M.ez)
    for (const tur of ['tram', 'trolleybus']) { const b = eng(sh.relBek().filter(b => b.tur === tur && sh.nv.vagon(b.Y))); if (b) { const P = b.Y[b.dir > 0 ? 0 : 1].P.at(-1), v = sh.nv.vagon(b.Y); q(tur, v.nom[0].toUpperCase() + v.nom.slice(1), `${soatY(sh.jadval(b, 1)[0] ?? 330)} · ${sh.bekNom({ x: P[0], z: P[1], e: b.e })} tomon`, b.x, b.z) } }
    const a = eng(sh.hammaBekat()); if (a) q('avtobus', 'Avtobus', raqamlar(a.e, a.d).slice(0, 5).join(', ') + '-raqamlar', a.x, a.z)
    const T = sh.tr.filter(v => v.iz == null && !v.men), oz = eng(T.filter(v => v.oz)), k = eng(T.filter(v => !v.oz && v.tur === 'mashina')), av = eng(T.filter(v => v.tur === 'avtobus'))
    if (oz) q('mashina', oz.nom.replace('O‘zingizning ', ''), 'o‘z mashinangiz', oz.x, oz.z); if (k && (!oz || uz(k, m) < uz(oz, m))) q('mashina', k.nom, 'haydash uchun', k.x, k.z); if (av && uz(av, m) < 500) q('hayda', av.nom, 'o‘zingiz haydaysiz', av.x, av.z)
    return L.sort((a, b) => a.d - b.d).slice(0, 6) }
  och() {
    const sh = this.sh, m = sh.men; if (m.tr || sh.tepada) return; this.joy = { x: m.x, z: m.z }
    $('otR').replaceChildren(...this.royxat().map(o => { const b = document.createElement('button'), i = document.createElement('i'), s = document.createElement('span'), n = document.createElement('b'), z = document.createElement('small'), d = document.createElement('em'), [h, c] = BELGI[o.tur]; b.type = 'button'; i.style.background = c; if (h) i.textContent = h; else i.className = 'mash'; n.textContent = o.nom; z.textContent = o.izoh; d.textContent = metr(o.d); s.append(n, z); b.append(i, s, d); b.onclick = () => this.tanla(o); return b }))
    $('otR').hidden = false; $('otB').setAttribute('aria-expanded', 'true') }
  yop() { if (!this.ochiq) return; $('otR').hidden = true; $('otB').setAttribute('aria-expanded', 'false') }
  // tanlangan transportgacha yo'l; asl manzil esda qoladi va chiqqanda qaytadi
  tanla(o) { const sh = this.sh; this.yop(); if (sh.nishon && !sh.nishon.ot) { this.eski = sh.nishon; this.ish = sh.vz.f } const bek = ['tram', 'trolleybus', 'avtobus'].includes(o.tur); sh.nishon = { cx: o.x, cz: o.z, nom: bek ? `${o.nom} bekati` : o.tur === 'metro' ? `${o.izoh} metrosi` : o.nom, ot: 1 }; sh.nv.tozala(); if (o.d < 8) { sh.nishon = null; sh.D.note(bek ? 'Shu bekatda kuting, hozir keladi' : 'Yoningizda turibdi', 4) } else sh.D.note(`${o.nom}gacha ${metr(o.d)}. Ko‘k chiziq bo‘ylab yuring`, 4); document.activeElement?.blur() }
  // transportga chiqildi
  chiqdi() { const sh = this.sh; this.yop(); if (sh.nishon && !sh.nishon.ot) { this.eski = null; return } if (sh.nishon) { sh.nishon = null; sh.nv.tozala() } if (this.eski && this.ish === sh.vz.f) sh.nishon = this.eski; this.eski = null }
  // transportdan tushildi: boradigan joyi belgilanmagan bo'lsa, ro'yxat o'zi ochiladi
  tushdi() { if (!this.sh.nv.asl()) this.och() }
  kadr() { const sh = this.sh, m = sh.men, yoq = !!m.tr || sh.tepada || !$('dokon').hidden; if ($('otB').hidden !== yoq) $('otB').hidden = yoq; if (this.ochiq && (yoq || uz(m, this.joy) > 14)) this.yop() }
}
