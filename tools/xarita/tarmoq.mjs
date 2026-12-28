// O'yindagi ko'chalar tarmog'ini chiz.py uchun JSON qilib chiqaradi: node tarmoq.mjs > tarmoq.json
import * as R from '../../game/tarmoq.js'
const J = 'eskijova sirk navoiy vokzal sergeli chorsu anhor mustaqil xiyobon imom qodiriy minor ippodrom tashmi minora dostlik jasorat muzey shayx sobor humo siti'.split(' ').map(id => R.joylash({ id }))
const t = J.map(j => ({ id: j.id, q: [[j.c, 62], [106, 62], [106, -102], [j.c, -102]].map(p => j.w(...p)) }))
const by = R.joylash({ id: 'sayil', dx: -100 }); t.push({ id: 'sayil', q: [[13, 8], [97, 8], [97, -30], [13, -30]].map(p => by.w(...p)) })
console.log(JSON.stringify({ K: R.KOCHA.map(e => [e.a.x, e.a.z, e.b.x, e.b.z, e.c]), J: t, S: R.anhor(J.find(j => j.id === 'anhor')) }))
