// Tashkent Vibe (avvalgi nomi "Oxirgi bekat"): tramvay, avtobus va metro haydovchisi haqidagi sokin o'yin.
import * as T from './vendor/three.module.min.js'
import { Person, ready as peopleReady } from './people-kit.js'
import { Lobby, platformEnd, endOf, climb } from './kirish.js'
import { hol, osmon, vaqt, tomchilar, oynaTomchi, soyabon, chegara, surish } from './yomgir.js'
import { mashina, TURLAR } from './mashina.js'
import { jonla, yurgiz } from './jon.js'
import { Dachchik } from './dachchik.js'
import { Pult, PULT } from './pult.js'
import { BozorOvoz } from './bozor-ovoz.js'
import { Radio } from './radio.js'
import { buildBozor, bozorOch, bozorYop, bozorYur, bozorEshit } from './bozor.js'
import { M, nurY, nurR, kech, brod, obnur, sifat, LEN, ROADX, TX, CARS, bend, makeMaterials, buildCar, patch, buildStreet, buildStation, buildTunnel, HALLS, buildViaduct, UP, parkedAt, makeSky, skyEnv, hallEnv, buildFar, buildLight, buildMark, yengilMat } from './real.js'
import { buildChorsu } from './chorsu.js'
import { joy, TUR, KADR, buildAtrof, buildMinora } from './atrof.js'
import { buildTram } from './tramvay.js'
import { Hisob } from './hisob.js'
import { OTISH } from './safar.js'
import { Motor } from './motor.js'
import { TEZ, REYS, vaqt as soatY, keyingi as jadKey, reja as grafik, farq } from './jadval.js'
import { joyi } from './ulanma.js'
import { tozaIsm, server, xonaKodi } from './birga.js'
import { zarb } from './zarb.js'
import { Shahar, QAHRAMON, JOYLAR, METROLAR, HAQ } from './shahar.js'
import { som } from './vazifa.js'

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt)
const TEL = matchMedia('(pointer: coarse)').matches, VIEW = 240, SEATS = 8, HP = Math.PI / 2, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches
const WHO = ['Buvi', 'Talaba', 'Novvoy', 'Otaxon']
let X = ROADX, HALF = 7, FL = .92, SIDE = .15, C = CARS.tram
CARS.kech = CARS.tatra; CARS.sariq = CARS.oq = CARS.krem = CARS.ktm
const FZ = z => C.low && Math.abs(z) < C.low ? C.fl : FL // past polli o'rta qism

// ---------------------------------------------------------------- Yo'nalishlar. Gap: [kim, matn, 'bell' = signal so'raydi]
const UND = { sub: 'Yer osti', max: 19, bell: 'Signal', metro: true, car: 'yumaloq', far: 'yumaloq', env: { top: '#0b0a0a', hor: '#0b0a0a', sun: '#fff1de', dir: [.2, 1, .25], si: .9, amb: 1.12, fog: '#1d1712', cl: 0, ex: .95 }, chunk: () => 'metro' }
const TALK = [[1, 'Yozda bu yer eng salqin joy. Bir bekat ortiq yuraman.'], [0, 'Bitta jetonim bor, hali ham saqlayman. Omad keltiradi.'], [3, 'Birinchi marta tushganimda saroymi deb o‘ylaganman.'], [2, 'Vagon eshigidagi yozuvni hamma yoddan biladi.'], [1, 'Tunnelda bir signal bering, aks sadosini eshitamiz!', 1], [3, 'Uchrashuv doim o‘rtadagi ustun yonida bo‘lardi.'], [2, 'Ikki bekat uxlab olaman, uyg‘otib yuboring.']]
const ROUTES = {
  ktm: {
    rails: true, car: 'ktm', no: '13', name: 'Yashil tramvay', sub: '13-yo‘nalish. Traktor zavodigacha', max: 15, stops: ['Qo‘yliq markazi', 'Toshkent vokzali', 'Buyuk ipak yo‘li', 'Madaniyat instituti', 'Traktor zavodi'], bell: 'Qo‘ng‘iroq',
    env: { top: '#2f6fb8', hor: '#c9dce8', sun: '#fff0d6', dir: [.6, .72, -.3], si: 4, amb: 1.45, fog: '#c3d2dc', cl: .4, ex: 1 }, chunk: i => i % 9 > 5 ? 'mahalla' : 'avenue',
    lines: [[0, 'O‘n uchinchi keldimi? Demak, vokzalga yetib olamiz.'], [2, 'Qo‘yliq bozoridan arzon oldim, tramvayda arzon qaytyapman.'], [1, 'Oq yo‘lli yashil vagonni uzoqdan taniyman.'], [3, 'Zavoddagilar shu tramvayda ishga borardi. Bir qo‘ng‘iroq chaling!', 1], [0, 'Vokzaldan tushganlar darrov shu yoqqa yugurardi.'], [1, 'Oxirigacha boraman, deraza yonini hech kimga bermayman.'], [3, 'Anavi eski tramvayga ham bir chalib qo‘ying!', 1]],
    end: 'Traktor zavodi, oxirgi halqa. O‘n uchinchi yana bir marta yetib keldi.'
  },
  vario: {
    rails: true, car: 'vario', no: '9', name: 'Vario tramvay', sub: '9-yo‘nalish. Shimoliy vokzalgacha', max: 15, stops: ['Chilonzor 26-daha', 'Lutfiy', 'Oqtepa', 'Muqimiy', 'Shimoliy vokzal'], bell: 'Qo‘ng‘iroq',
    env: { top: '#3f7fc0', hor: '#f1dcc2', sun: '#ffe2b4', dir: [.66, .46, -.34], si: 4, amb: 1.45, fog: '#d3d3cc', cl: .45, ex: 1.05 }, chunk: i => i % 8 < 3 ? 'mahalla' : 'avenue',
    lines: [[1, 'O‘rtadagi eshik past ekan, aravacha bilan ham bemalol chiqdim.'], [0, 'Yangisi jim yuradi. Eskisi kelayotganini uch ko‘chadan bilardik.'], [2, 'Ertalab eng birinchi chiqadigan tramvay shu to‘qqizinchi edi.'], [3, 'Anavi tramvayga qo‘ng‘iroq chaling, salomlashaylik!', 1], [0, 'Chilonzorlik bo‘lsang, to‘qqizinchini yaxshi ko‘rasan.'], [2, 'Poyezdim to‘qqizda. Vokzalga ulguramizmi?'], [3, 'Bir chalib qo‘ying, nabiram eshitsin!', 1]],
    end: 'Shimoliy vokzal. Bu vagonlar keyin Samarqandga ketgan, bugun yana Toshkentda.'
  },
  oq: {
    rails: true, car: 'oq', no: '9', kuz: true, name: 'Oq tramvay', sub: '9-yo‘nalish. Lutfiyda kuz', max: 14, stops: ['Shimoliy vokzal', 'Muqimiy', 'Oqtepa', 'Lutfiy', 'Chilonzor 26-daha'], bell: 'Qo‘ng‘iroq',
    env: { top: '#6f93b8', hor: '#f0dcb4', sun: '#ffd596', dir: [-.6, .44, -.6], si: 4.2, amb: 1.45, fog: '#ddcfae', cl: .5, ex: 1.05 }, chunk: i => i % 7 < 2 ? 'mahalla' : 'avenue',
    lines: [[0, 'Lutfiyda kuz doim shunaqa chiroyli bo‘lardi.'], [1, 'Barglar relsga to‘kilibdi. Sekin yuring, tomosha qilaylik.'], [2, 'Maktabdan qaytishda daraxtlarni sanab ketardim.'], [3, 'Haydovchilar bir-biriga qo‘l siltab o‘tardi. Siz ham bir chaling!', 1], [0, 'Muqimiyda tushaman, o‘n qadam yo‘lim bor.'], [1, 'Tramvay ketganda butun Chilonzor kuzatgan.'], [3, 'Yana bir chaling, kuz eshitsin!', 1]],
    end: 'Chilonzor, oxirgi halqa. 2016-yil 21-aprelda oxirgi to‘qqizinchi ham shu yerga kelgan edi.'
  },
  sariq: {
    rails: true, car: 'sariq', no: '13', name: 'Sariq tramvay', sub: '13-yo‘nalish. Qo‘yliqqacha', max: 14, stops: ['Traktor zavodi', 'Madaniyat instituti', 'Buyuk ipak yo‘li', 'Toshkent vokzali', 'Qo‘yliq markazi'], bell: 'Qo‘ng‘iroq',
    env: { top: '#3a74b4', hor: '#ecd6b0', sun: '#ffd79a', dir: [-.7, .46, .26], si: 4.1, amb: 1.45, fog: '#d5ccb8', cl: .5, ex: 1.05 }, chunk: i => i % 9 < 3 ? 'mahalla' : 'avenue',
    lines: [[1, 'Sariq vagon kelsa, kunim yaxshi o‘tadi.'], [0, 'Shoshmang, bolam. Bozor hech qayoqqa qochmaydi.'], [2, 'Qo‘yliqqa erta borsam, ko‘katning sarasi menga tegadi.'], [3, 'Burilishda bir chaling, bolalar relsda o‘ynaydi.', 1], [1, 'Orqa oynadan relslar qochib borayotganini ko‘ring.'], [0, 'Boshidan oxirigacha bir soatu o‘n daqiqa. Men shoshmayman.'], [2, 'Yana bir marta chaling, ko‘nglim ko‘tarildi!', 1]],
    end: 'Qo‘yliq halqasi. Sariq vagon boshqalar yoniga kelib to‘xtadi.'
  },
  krem: {
    rails: true, car: 'krem', no: '26', name: 'Krem tramvay', sub: '26-yo‘nalish. Qo‘yliq-6 gacha', max: 15, stops: ['Shimoliy vokzal', 'Farg‘ona yo‘li bozori', 'Qo‘yliq-6'], bell: 'Qo‘ng‘iroq',
    env: { top: '#4a86bd', hor: '#d6e2e2', sun: '#fff0d8', dir: [.5, .66, -.5], si: 3.8, amb: 1.5, fog: '#c8d3d2', cl: .55, ex: 1.02 }, chunk: i => i % 6 > 2 ? 'mahalla' : 'avenue',
    lines: [[1, 'Yigirma oltinchi kam yuradi, kutib turganingizga rahmat.'], [0, 'Bozorga tushaman. To‘xtaganda ayting, bolam.'], [2, 'Yomg‘irdan keyin rels boshqacha yaltiraydi.'], [3, 'Bir qo‘ng‘iroq chaling, do‘kondor do‘stim eshitsin!', 1], [1, 'Oldinda o‘tirsam, relslarni ko‘rib boraman.'], [0, 'Qo‘yliq-6 oxirgi bekat, uxlab qolsam ham adashmayman.']],
    end: 'Qo‘yliq-6. Yigirma oltinchi halqada nafas rostlayapti.'
  },
  tatra: {
    rails: true, car: 'tatra', name: 'Yashil Tatra', sub: '1998-yil. Samarqand darvozagacha', max: 14, stops: ['O‘rda', 'Xadra', 'Eski Jo‘va', 'Chorsu', 'Samarqand darvoza'], bell: 'Qo‘ng‘iroq',
    env: { top: '#3f7cc4', hor: '#dfe3e2', sun: '#fff0d2', dir: [-.55, .7, -.35], si: 4.1, amb: 1.45, fog: '#d2d6d2', cl: .6, ex: 1.03 }, chunk: i => i % 7 < 4 ? 'mahalla' : 'avenue',
    lines: [[1, 'Yap-yangi Tatra! Eshiklari ohista yopilarkan.'], [0, 'Shoshmang, bolam. Bozor hech qayoqqa qochmaydi.'], [2, 'Chorsuga erta borsam, ko‘katning sarasi menga tegadi.'], [3, 'Burilishda bir chaling, bolalar relsda o‘ynaydi.', 1], [0, 'Xadrada tushardim, sirk oldida nevaralar kutardi.'], [1, 'Orqa oynadan relslar qochib borayotganini ko‘ring.'], [2, 'Yana bir marta chaling, ko‘nglim ko‘tarildi!', 1]],
    end: 'Samarqand darvoza. Yashil Tatra to‘xtadi, 1998-yilning yozi davom etyapti.'
  },
  kech: { // Toshkentdagi eng oxirgi tramvay yo'li, 2016-yil 2-may
    rails: true, tun: true, car: 'kech', no: '17', name: 'Kechki Tatra', sub: '17-yo‘nalish. So‘nggi reys', max: 14, stops: ['Ippodrom', 'Chilonzor 20-kvartal', 'Farhod bozori', 'Uchtepa', 'Beshqayrag‘och'], bell: 'Qo‘ng‘iroq',
    env: { top: '#10164a', hor: '#4b4a86', sun: '#8d92d8', dir: [-.5, .5, -.62], si: .8, amb: 1.25, fog: '#23264e', cl: .34, ex: 1.1 }, chunk: i => i % 5 < 2 ? 'mahalla' : 'avenue',
    lines: [[1, 'Kechqurun shu yashil pardalar uyga chaqirayotgandek.'], [0, 'O‘n yettinchi bo‘lsa, demak kech qolmabman.'], [3, 'Kechasi rels ovozi uzoqdan eshitilardi.'], [2, 'Bir chaling, uydagilar choyni damlab qo‘yishsin!', 1], [0, 'Shu yo‘ldan ertaga avtobus yurarmish.'], [1, 'Oxirgi reys deyishdi. Ataylab chiqdim.'], [3, 'Yana bir chaling, haydovchi. Esda qolsin.', 1]],
    end: 'Beshqayrag‘och. 2016-yil 2-mayda Toshkentning so‘nggi tramvayi, o‘n yettinchi, shu yo‘lda to‘xtagan edi.'
  },
  tram: {
    rails: true, kuz: true, taxta: 'CHORSU – O‘RDA', name: 'Retro reys', sub: 'Qizil RVZ-6 tramvayi. Chorsudan O‘rdagacha', max: 14, stops: ['Chorsu', 'Eski Jo‘va', 'Xadra', 'O‘rda'], bell: 'Qo‘ng‘iroq',
    env: { top: '#3f6391', hor: '#f0b27c', sun: '#ffb574', dir: [-.62, .34, -.72], si: 4.2, amb: 1.5, fog: '#d9ab86', cl: .5, ex: 1.15 }, chunk: i => i < 12 ? 'avenue' : 'mahalla',
    lines: [[0, 'Shu tramvayda maktabga borardim. Derazasi o‘shanda ham ochilmasdi.'], [1, 'Dadam aytgan: bu yerda ilgari tramvay o‘tardi. Endi o‘zim mindim.'], [3, 'Qo‘ng‘irog‘ini bir chalib bering, uka. Sog‘inganman.', 1], [2, 'Non hali issiq. Bir burda oling, haydovchi.'], [0, 'Rels taqillasa, nevaram darrov uxlab qolardi.'], [3, 'Oldinlari hovlidan chiqmay bilardik: tramvay kelyapti.'], [1, 'Oxirgi o‘rindiqni band qilaylik, u yerdan yo‘l yaxshi ko‘rinadi.'], [2, 'Yana bir marta chaling, mahalla eshitsin!', 1]],
    end: '1998-yilda ham o‘n yettita RVZ-6 Toshkent ko‘chalarida yurardi. Bugun biri yana bir reysga chiqdi.'
  },
  bus: {
    name: 'Sariq avtobus', sub: 'Yozgi kun. Xiyobondan Bodomzorgacha', max: 15, stops: ['Xiyobon', 'Abdulla Qodiriy', 'Minor', 'Bodomzor'], bell: 'Signal',
    env: { top: '#2f6fb8', hor: '#c3d7e4', sun: '#fff1da', dir: [-.62, .7, .22], si: 3.9, amb: 1.45, fog: '#bccddA', cl: .52, ex: 1 }, chunk: i => i % 9 > 5 ? 'mahalla' : 'avenue',
    lines: [[1, 'Darsdan chiqib, oxirgi avtobusga ulgurdim. Rahmat, kutib turganingizga.'], [0, 'Yoshlar hali ham joy berishadi. Shunga xursandman.'], [2, 'Derazaga boshimni qo‘ysam, uyga yetganimni bilmayman.'], [3, 'Oldinga o‘ting, yo‘lakda turmang, deb baqiradigan chiptachi bor edi.'], [1, 'Terlagan derazaga ism yozib ketardik.'], [0, 'Bolam, sekinroq. Shoshadigan joyimiz yo‘q.'], [3, 'Anavi mashinaga signal bering, uxlab qoldi shekilli!', 1], [2, 'Novvoyxonaga ketyapman. Kechqurun issiq non bo‘ladi.']],
    end: 'Oxirgi yo‘lovchi tushdi. Motor o‘chdi, chinorlar shitirlab turibdi.'
  },
  trol: {
    sim: true, name: 'Škoda 14Tr', sub: '6-yo‘nalish. Chilonzordan Beshyog‘ochga', max: 15, stops: ['Chilonzor 20-kvartal', 'Hamza metrosi', 'Muqimiy', 'Bobur', 'Beshyog‘och'], taxta: '6  BESHYOG‘OCH', bell: 'Signal',
    env: { top: '#3a78b8', hor: '#cddbe0', sun: '#ffeccb', dir: [-.55, .62, .4], si: 3.7, amb: 1.5, fog: '#c4d0d6', cl: .56, ex: 1 }, chunk: i => i % 7 === 5 ? 'mahalla' : 'avenue',
    lines: [[1, 'Trolleybusda motor ovozi yo‘q, faqat g‘uvillaydi. Yoqadi.'], [3, 'Shtanga simdan chiqib ketsa, haydovchi arqonni tortib joyiga qo‘yardi.'], [0, 'Yigirmanchi kvartalda joy egallardik, oxirigacha o‘tirib borardik.'], [2, 'Oltinchi kelsa, Beshyog‘ochga yetib oldim deyavering.'], [0, 'Bolam, sekinroq. Shoshadigan joyimiz yo‘q.'], [3, 'Oldinda biri yo‘l bermayapti, signal bering!', 1], [1, 'Talabalar orqa eshikdan chiqardi. Men ham.'], [0, 'Hamzada metroga o‘tsa ham bo‘lardi, trolleybusda ko‘cha ko‘rinadi.']],
    end: 'Beshyog‘och. 2010-yil 30-aprelda Toshkentning so‘nggi trolleybusi, oltinchi, shu yerga kelgan edi.'
  },
  ziu: {
    sim: true, name: 'ZiU-9', sub: '17-yo‘nalish. Vokzaldan Kabel zavodiga', max: 14, stops: ['Shimoliy vokzal', 'Movarounnahr', 'Mustaqillik ko‘chasi', 'Buyuk ipak yo‘li', 'Kabel zavodi'], taxta: '17  KABEL ZAVODI', bell: 'Signal',
    env: { top: '#4471a3', hor: '#edcfa2', sun: '#ffcf94', dir: [-.66, .42, -.5], si: 4, amb: 1.45, fog: '#dcc4a2', cl: .46, ex: 1.05 }, chunk: i => i % 5 > 2 ? 'mahalla' : 'avenue',
    lines: [[0, 'Poyezddan tushib, to‘g‘ri o‘n yettinchiga o‘tirardik.'], [3, 'Kabel zavodida o‘ttiz yil ishladim. Har tong shu yo‘l.'], [1, 'Orqa oynadan simga qarab ketishni yaxshi ko‘raman.'], [2, 'Sumkam og‘ir, eshikni biroz ushlab turing, xo‘pmi?'], [0, 'Burilishda sekinroq, shtanga chiqib ketmasin.'], [3, 'Anavi mashinaga signal bering, uxlab qoldi shekilli!', 1]],
    end: 'Kabel zavodi, oxirgi bekat. O‘n yettinchi aylanib, yana vokzalga qaytadi.'
  },
  metro: { ...UND, car: 'metro', far: 'eski', name: 'O‘zbekiston yo‘li', stops: ['Chorsu', 'G‘afur G‘ulom', 'Alisher Navoiy', 'O‘zbekiston', 'Kosmonavtlar'],
    lines: [...TALK, [1, 'Chorsudan ko‘kat oldim, vagon rayhon hidiga to‘ldi.'], [0, 'Navoiyning gumbazlariga har safar boshimni ko‘tarib qarayman.'], [3, 'Kosmonavtlarda har safar yulduzlarni sanayman.']], end: 'Poyezd bo‘shadi, ko‘k devorlar jim. Ertaga yana shu yerda.' },
  dostlik: { ...UND, car: 'eski', far: 'yumaloq', name: 'O‘zbekiston yo‘li, davomi', stops: ['Oybek', 'Toshkent', 'Mashinasozlar', 'Do‘stlik'],
    lines: [...TALK, [2, 'Vokzalga ulgursam bo‘ldi, Samarqand poyezdi kutmaydi.'], [0, 'Do‘stlikni ilgari Chkalov derdik. Zavoddan shu yerda tushardik.'], [3, 'Toshkent bekatidagi ko‘k pannolarga har safar to‘xtab qarayman.']], end: 'Do‘stlik. Billur ravoqlar yonib turibdi, oxirgi vagon bo‘shadi.' },
  qizil: { ...UND, car: 'chilonzor', name: 'Chilonzor yo‘li', stops: ['Paxtakor', 'Mustaqillik maydoni', 'Amir Temur xiyoboni', 'Hamid Olimjon', 'Pushkin', 'Buyuk ipak yo‘li'],
    lines: [...TALK, [2, 'Mustaqillikdagi qandillarga qarab bekatimni o‘tkazib yuborganman.'], [1, 'Xiyobonda chinorlar soyasida nabiram bilan uchrashamiz.']], end: 'Buyuk ipak yo‘li, oxirgi bekat. Eshiklar yopiladi, chiroqlar yonib turadi.' },
  yashil: { ...UND, car: 'eski', far: 'eski', name: 'Yunusobod yo‘li', stops: ['Yunus Rajabiy', 'Abdulla Qodiriy', 'Minor', 'Bodomzor', 'Shahriston', 'Yunusobod'],
    lines: [...TALK, [0, 'Oloy bozoriga Abdulla Qodiriyda tushiladi, adashmang.'], [3, 'Bodomzorda tushsangiz, Teleminora shundoq yoningizda.']], end: 'Yunusobod. Qora shiftdagi chiroqlar yulduzdek qoldi, poyezd bo‘shadi.' },
  halqa: {
    name: 'Halqa yo‘li', sub: 'Yer usti', max: 19, stops: ['Texnopark', 'Yashnobod', 'Tuzel', 'Olmos', 'Rohat'], bell: 'Signal', metro: true, car: 'metro', far: 'metro', up: true,
    env: { top: '#2f6fb8', hor: '#cfdde6', sun: '#fff0d6', dir: [.62, .6, .35], si: 3.7, amb: 1.4, fog: '#c3d2dc', cl: .55, ex: 1 }, chunk: i => i % 7 > 4 ? 'mahalla' : 'avenue',
    lines: [[1, 'Uyimning tomi shu yerdan ko‘rinadi. Antennani to‘g‘rilash kerak ekan.'], [0, 'Pastda tirbandlik, biz esa uchib ketyapmiz.'], [3, 'Metro doim yer ostida bo‘ladi deb yurardim.'], [2, 'Deraza yonidagi joy eng yaxshisi. Chimyon ham ko‘rinadi.'], [1, 'Bir signal bering, pastdagi bolalar qo‘l silkitadi!', 1], [0, 'Kuzda daraxtlarni tepadan ko‘rish boshqacha.'], [3, 'Bozordan qaytyapman, ikki sumka bilan ham bemalol.'], [2, 'Quyosh vagon ichida biz bilan birga yuradi.']],
    end: 'Oxirgi bekat. Shisha tom ostida quyosh hali ham iliq.'
  },
  sergeli: {
    name: 'Sergeli yo‘li', sub: 'Yer usti', max: 19, stops: ['Choshtepa', 'O‘zgarish', 'Sergeli', 'Yangihayot', 'Chinor'], bell: 'Signal', metro: true, car: 'yumaloq', far: 'metro', up: true,
    env: { top: '#47699a', hor: '#f1c79a', sun: '#ffc68c', dir: [.7, .36, -.55], si: 4, amb: 1.45, fog: '#dcbc9c', cl: .5, ex: 1.08 }, chunk: i => i % 5 > 2 ? 'mahalla' : 'avenue',
    lines: [[1, 'Ilgari Sergelidan shaharga ikki avtobusda borardik.'], [0, 'Oqshom payti tepadan qarasangiz, chiroqlar daryoga o‘xshaydi.'], [3, 'Uyga yetib qoldik, choy damlangan bo‘lsa kerak.'], [2, 'Men har kuni birinchi vagonga chiqaman.'], [1, 'Bir signal bering, nevaram balkonda kutib turibdi!', 1], [0, 'Tuproq yo‘l esimda. Endi poyezd ustidan uchyapti.'], [3, 'Chinorgacha uxlab olsam bo‘ladi, oxirgi bekat.'], [2, 'Quyosh botayotganda bu yo‘l eng chiroyli.']],
    end: 'Chinor. Quyosh botdi, bekat chiroqlari yondi.'
  }
}
// shahardan tushilganda O'zbekiston yo'li to'liq: Chorsudan Do'stlikkacha uzilmaydi
Object.defineProperty(ROUTES, 'ozb', { configurable: true, value: { ...ROUTES.metro, stops: [...ROUTES.metro.stops, ...ROUTES.dostlik.stops], end: ROUTES.dostlik.end } })
// metro ikki tomonga yuradi: 'yashil~' - 'yashil' ning teskarisi (ro'yxatda ko'rinmaydi)
for (const [id, R] of [...Object.entries(ROUTES), ['ozb', ROUTES.ozb]]) if (R.metro) Object.defineProperty(ROUTES, id + '~', { value: { ...R, stops: [...R.stops].reverse(), end: R.stops[0] + '. Oxirgi bekat, poyezd bo‘shadi.' } })
const teskari = id => id.endsWith('~') ? id.slice(0, -1) : id + '~'
let save = { best: {}, mute: false }; try { save = { ...save, ...JSON.parse(localStorage.getItem('oxirgi-bekat') || '{}') } } catch { }
if (save.kim === 11) save.kim = 5 // Aziz endi qora kostyumda
let hisob; const store = () => { if (hisob?.yopiq) return; try { localStorage.setItem('oxirgi-bekat', JSON.stringify(save)) } catch { } hisob?.belgi() }

// ---------------------------------------------------------------- Ovoz: motor, rels taqillashi, yomg'ir, sokin tor kuyi
// tramvay qo'ng'irog'i: po'lat kosaning garmonik bo'lmagan obertonlari, elektr bolg'acha ketma-ket uradi
let qong; function qongiroq(ac) {
  const R = ac.sampleRate, n = R * 2.6 | 0, b = ac.createBuffer(1, n, R), a = b.getChannelData(0), F = [[1045, .34, 1.15], [1052, .2, 1.0], [2130, .5, .62], [2146, .26, .55], [3480, .34, .34], [5015, .2, .19], [6890, .11, .1]]
  let t0 = .004; for (let q = 0; q < 9; q++) { const kuch = (q ? .62 : 1) * (.85 + Math.random() * .3), i0 = t0 * R | 0; for (const [f, v, d] of F) { const w = 2 * Math.PI * f / R, e = Math.exp(-1 / (d * .42 * R)); let g = v * kuch * (.8 + Math.random() * .4), p = Math.random() * 6; for (let i = i0; i < n; i++) { const k = i - i0; a[i] += Math.sin(w * k + p) * g * Math.min(1, k / 30); g *= e } } for (let i = 0; i < R * .006; i++) a[i0 + i] += (Math.random() * 2 - 1) * .5 * kuch * (1 - i / (R * .006)); t0 += .088 + Math.random() * .008 }
  let m = 0; for (let i = 0; i < n; i++) { a[i] = Math.tanh(a[i] * .8); if (i > n * .8) a[i] *= 1 - (i - n * .8) / (n * .2); m = Math.max(m, Math.abs(a[i])) } for (let i = 0; i < n; i++) a[i] *= .5 / m; return b
}
const snd = (() => {
  let ac, out, hum, humG, rainG, nb, next = 0, st = 0, timer, yomV = -1, tur = '', YOZ = {}, yoz = null, kut = [], loop, loopG, shahar, shaharG, dvig, dvigG, kel, boz, rad, git, mot; const f = n => 440 * 2 ** ((n - 69) / 12)
  const MEL = [62, 0, 0, 69, 0, 67, 65, 0, 64, 0, 65, 0, 62, 0, 0, 0, 57, 0, 62, 0, 65, 0, 64, 62, 60, 0, 0, 0, 57, 0, 0, 0, 65, 0, 0, 69, 0, 72, 70, 0, 69, 0, 67, 0, 65, 0, 0, 0, 64, 0, 65, 67, 0, 65, 64, 0, 62, 0, 0, 0, 0, 0, 0, 0]
  const tone = (t, fr, d, v, type = 'sine', to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05) }
  const noise = (t, d, v, fr, q = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d) }
  const tick = () => { if (git) state === 'shahar' && git.kam ? git.yur() : git.jim(); if (rad && state === 'shahar' && rad.n) { next = ac.currentTime + .1; return rad.yur() } rad?.jim(); while (next < ac.currentTime + .2) { const n = MEL[st % 64]; if (n) { tone(next, f(n), 1.5, .075, 'triangle'); tone(next, f(n + 12), .7, .018) } if (st % 16 === 0) { tone(next, f([38, 41, 36, 38][(st / 16 | 0) % 4]), 3.4, .09, 'triangle'); tone(next, f([57, 60, 55, 57][(st / 16 | 0) % 4]), 3.2, .035, 'triangle') } next += .27; st++ } }
  // tramvay (ovoz.js), trolleybus (ovoz2.js) va metro (ovoz3.js) yozuvlari: birinchi reysda yuklanadi, yuklanmasa yuqoridagi sun'iy ovozlar qoladi
  const chal = (n, v) => { if (!yoz) return false; if (!yoz[n]) { if (!yoz.tayyor) kut.push([n, v, performance.now()]); return !yoz.tayyor } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = yoz[n]; g.gain.value = v; s.connect(g).connect(out); s.start(); if (n === 'kelish') kel = [s, g]; return true }
  const NOM = { e: ['yurE', 8.4], s: ['yurT', 8], m: ['yurM', 9] }, aylan = (b, l, g) => { const q = ac.createBufferSource(); q.buffer = b; q.loop = true; q.loopStart = .15; q.loopEnd = .15 + l; g.gain.value = 0; q.connect(g).connect(out); q.start(0, .15); return q }
  const jim = () => { if (loop) { loop.stop(); loop = null } if (shahar) { shahar.stop(); shahar = null } if (dvig) { dvig.stop(); dvig = null } if (kel) { const [s, g] = kel, t = ac.currentTime; kel = null; g.gain.setTargetAtTime(0, t, .5); s.stop(t + 2.5) } }
  const yurish = () => { jim(); const [n, l] = NOM[tur] || ['yur', 9]; if (!tur || !yoz?.[n]) return; loop = aylan(yoz[n], l, loopG ||= ac.createGain()); if (yoz.shahar) { shahar = aylan(yoz.shahar, tur === 'm' ? 6.5 : 12, shaharG ||= ac.createGain()); shaharG.gain.setTargetAtTime(.22, ac.currentTime, .8) } if (yoz.motorM) dvig = aylan(yoz.motorM, 3.2, dvigG ||= ac.createGain()) }
  const yukla = async () => { const f = tur === 's' ? 'ovoz2' : tur === 'm' ? 'ovoz3' : 'ovoz'; yoz = YOZ[f]; if (yoz) return; const y = yoz = YOZ[f] = {}; kut = []; try { const { OVOZ } = await (f === 'ovoz2' ? import('./ovoz2.js') : f === 'ovoz3' ? import('./ovoz3.js') : import('./ovoz.js')); await Promise.all(Object.entries(OVOZ).map(async ([k, v]) => { y[k] = await ac.decodeAudioData(Uint8Array.from(atob(v), c => c.charCodeAt(0)).buffer) })); y.tayyor = true; if (yoz === y && (state === 'run' || state === 'kirish')) { yurish(); for (const [n, v, t] of kut) if (performance.now() - t < 1500) chal(n, v) } } catch { YOZ[f] = null; if (yoz === y) yoz = null } kut = [] }
  return {
    // bozor ovozi: birinchi marta bozorga yaqinlashganda tayyorlanadi
    bozor(o) { if (!ac || !o && !boz) return; boz ||= new BozorOvoz(ac, out, TEL); o ? boz.yur(o) : boz.v && boz.yur({ v: 0, mangal: 0, ochiq: 0, yon: 0, kam: 0 }) }, get boz() { return boz },
    // shahar radiosi: n - kuy, k - qayerda (radio.js)
    radio(n, k) { if (!ac || !n && !rad) return; rad ||= new Radio(ac, out); rad.kuy(n); rad.joy(k) },
    // Brodveydagi gitarachi: v - yaqinligi; radio shu paytda pasayadi
    gitara(v) { if (!ac || !v && !git) return; git ||= new Radio(ac, out); git.kuy('git'); git.past(v); rad?.past(1 - Math.min(1, v * 1.2)) }, get git() { return git },
    get rad() { return rad },
    get yoz() { return { tur, dvig: !!dvig, shahar: !!shahar, tayyor: !!yoz?.tayyor, loop: !!loop, g: loopG?.gain.value, r: loop?.playbackRate.value } },
    start(kind) {
      try {
        if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.connect(ac.destination); nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
          hum = ac.createOscillator(); hum.type = 'sawtooth'; const lp = ac.createBiquadFilter(); lp.frequency.value = 260; humG = ac.createGain(); humG.gain.value = 0; hum.connect(lp).connect(humG).connect(out); hum.start()
          const r = ac.createBufferSource(), hp = ac.createBiquadFilter(); r.buffer = nb; r.loop = true; hp.type = 'highpass'; hp.frequency.value = 2600; rainG = ac.createGain(); rainG.gain.value = 0; r.connect(hp).connect(rainG).connect(out); r.start() }
        ac.resume(); const q = ROUTES[kind]; tur = q?.rails ? kind === 'tram' ? 'e' : kind === 'tatra' ? 't' : 'y' : q?.sim ? 's' : q?.metro ? 'm' : ''; if (tur) yukla(); else yoz = null; yurish(); this.mute(save.mute); yomV = -1; clearInterval(timer); next = ac.currentTime + .1; timer = setInterval(tick, 60)
      } catch { ac = null }
    },
    stop() { clearInterval(timer); yomV = -1; if (ac) { boz?.jim(); rad?.jim(); git?.jim(); mot?.toxta(); humG.gain.value = 0; jim(); rainG.gain.cancelScheduledValues(0); rainG.gain.value = 0 } }, yomgir(v) { if (ac && v !== yomV) { yomV = v; rainG.gain.setTargetAtTime(v, ac.currentTime, .35) } }, mute(v) { if (out) out.gain.value = v ? 0 : .8 },
    // ichki yonuv motori (motor.js): tur bo'lmasa - o'chadi
    mashina(tur, v, gaz, tor, dt, q) { if (!ac) return; if (!tur) return mot?.tur && mot.toxta(); mot ||= new Motor(ac, out); mot.yur(tur, v, gaz, tor, dt, q) }, get mot() { return mot },
    motor(v, gas) { if (ac) { hum.frequency.setTargetAtTime(38 + v * 8, ac.currentTime, .1); humG.gain.setTargetAtTime(v < 0 ? 0 : (v < .1 ? .02 : .05 + gas * .06) * (loop ? .55 : 1), ac.currentTime, .15); if (loop) { loop.playbackRate.setTargetAtTime(.72 + v * .024, ac.currentTime, .2); loopG.gain.setTargetAtTime(v < .1 ? 0 : Math.min(1, .15 + v / 9) * .55, ac.currentTime, .25) } if (dvig) { dvig.playbackRate.setTargetAtTime(.22 + v * .045, ac.currentTime, .15); dvigG.gain.setTargetAtTime(v < .3 ? 0 : .1 + gas * .16, ac.currentTime, .2); shaharG.gain.setTargetAtTime(v < 1 ? .5 : .06, ac.currentTime, .6) } } },
    fx(n, kind) {
      if (!ac) return; const t = ac.currentTime
      if (tur) { const e = tur === 'e', gap = tur === 'm' && ['eski', 'chilonzor'].includes(ROUTES[route].car); if (n === 'bell' && tur !== 's' && tur !== 'm' && chal(e ? 'qongE' : 'qong', .6)) return; if (n === 'door' && kind === 'yop' && gap) return; if (n === 'door' && state !== 'kirish' && chal(e ? 'havo' : kind === 'yop' ? 'eshik2' : 'eshik', .4)) return; if (n === 'yop' && (e || gap || tur === 't') && chal('elon', .6)) return; if (n === 'otdi') chal(tur === 's' ? 'otdiT' : tur === 'm' ? Math.random() < .5 ? 'otdiM' : 'otdiM2' : 'otdi', .5); if (n === 'kelish') chal('kelish', .4); if (n === 'clack' && loop) { noise(t, .07, .12, 420, 2); noise(t + .1, .07, .09, 360, 2); return } }
      if (n === 'qadam') return noise(t, .055, kind ? .1 : .055, kind ? 520 : 780, 1.1); if (n === 'yop') n = 'chime'
      if (n === 'clack') { noise(t, .07, .32, 420, 2); noise(t + .1, .07, .24, 360, 2) }
      if (n === 'avariya') return zarb(ac, out, kind ?? .5)
      if (n === 'sirena') { tone(t, 620, .8, .05, 'sawtooth', 1180); tone(t + .8, 1180, .8, .05, 'sawtooth', 620) }
      if (n === 'jom') for (const [q, v, d] of [[1, .2, 3.4], [2.02, .12, 2.2], [2.41, .09, 1.7], [3.01, .06, 1.1], [4.2, .035, .7]]) tone(t, [196, 247, 294, 220][kind | 0] * q, d, v) // sobor qo'ng'irog'i
      if (n === 'qanot') for (let i = 0; i < 14; i++) noise(t + i * .055 + Math.random() * .03, .045, .09 * (1 - i / 16), 900 + Math.random() * 700, 1.2) // kaptarlar uchdi
      if (n === 'hushtak') for (const [d, l] of [[0, .22], [.3, .55]]) { for (let i = 0; i < l / .028; i++) tone(t + d + i * .028, i % 2 ? 2950 : 2620, .034, .075, 'triangle'); noise(t + d, l, .035, 2800, 3) }
      if (n === 'door') { noise(t, .5, .2, 1900); tone(t + .45, 130, .09, .3, 'square', 70) }
      if (n === 'chime') { tone(t, f(76), .7, .2); tone(t + .3, f(72), 1, .2) }
      if (n === 'bell') { if (kind === 'tram') { const s = ac.createBufferSource(); s.buffer = qong ||= qongiroq(ac); s.connect(out); s.start(t) } else if (kind === 'metro') { for (const [d, v] of [[0, .16], [.45, .07], [.85, .03]]) { tone(t + d, 392, .4, v, 'sawtooth'); tone(t + d, 494, .4, v, 'sawtooth') } } else { tone(t, 330, .4, .16, 'square'); tone(t, 415, .4, .14, 'square') } }
      if (n === 'good') [74, 77, 81].forEach((m, i) => tone(t + i * .1, f(m), .5, .15, 'triangle')); if (n === 'bad') tone(t, 190, .35, .22, 'triangle', 120);
    }
  }
})()

// ---------------------------------------------------------------- Sahna
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); let slow = 0, frames = 0, dam = 120, tez = 0, kotar = 0, ratio = Math.min(devicePixelRatio || 1, 2), chek = 2; renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap
// Rang: ACES ustiga eski plyonka tusi - yorug' joylar iliq, soyalar sal ko'tarilgan, ranglar bosiqroq
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/, 'vec3 CustomToneMapping( vec3 color ) { vec3 c = ACESFilmicToneMapping( color ); float l = dot( c, vec3( .25, .6, .15 ) ); c = mix( vec3( l ), c, .9 ); c *= mix( vec3( 1. ), vec3( 1.05, 1., .9 ), smoothstep( .05, .7, l ) ); return c * .985 + vec3( .0065, .005, .0045 ); }')
renderer.toneMapping = T.CustomToneMapping
const scene = new T.Scene(); scene.fog = new T.Fog('#ccc', 60, 420); const cam = new T.PerspectiveCamera(50, 1, .08, 1800), sun = new T.DirectionalLight(), lamp = new T.SpotLight('#ffe6bd', 0, 70, .42, .8, 1.2)
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 40, bottom: -30, near: 1, far: 170 }); scene.add(sun, sun.target, lamp, lamp.target)
const salonNur = new T.PointLight('#dfffe9', 9, 11, 1.6); salonNur.visible = false; scene.add(salonNur)
const sky = makeSky(); scene.add(sky); const envs = {}

let geos = {}, kq, minora, minoraD = 1e9, far, car, train = [], doors = [], S = null, state = 'load', route = 'tram', cab = false, salon = false, keys = { gas: false, brake: false }, now = 0, last = 0, bank = {}
const put = m => { scene.add(m); return m }
// Yomg'ir: ko'cha va yer usti yo'llarida, menyudagi tugma bilan yoqiladi
let YOM = false, oyna = null; const yom = tomchilar(TEL ? 1100 : 2000); yom.visible = false; scene.add(yom)
const HAVO = e => ({ ...e, top: '#646f78', hor: '#a3acb1', sun: '#dbe3e8', nur: '#23282c', si: .85, amb: 1.2, fog: '#98a2a8', cl: .97, ex: .98 }), HAVOTUN = e => ({ ...e, top: '#0c1030', hor: '#34365c', nur: '#10122a', yor: .16, si: .45, fog: '#1d2040', cl: .95 })
function yomgirla(R) {
  hol.value = YOM ? 1 : 0; osmon.value.set(R.tun ? '#4a4672' : '#a9b2b7'); yom.visible = YOM; yom.userData.u.kuch.value = R.tun ? .24 : .34; yom.userData.u.uTub.value = R.up ? -UP : 0; chegara(X, C.W / 2 + .06, -HALF - .1, HALF + (R.metro ? 39 : 0), (C.H || 3.2) + .05)
  if (oyna) { car0.remove(oyna); oyna.geometry.dispose(); oyna.material.dispose(); oyna = null } const A = car.userData.art || []; for (const g of A) g.rotation.z = 0
  if (YOM && A.length) { const B = A.length > 1 ? A : [A[0], A[0]], y = FL + 1.25, z = A[0].position.z + .06; oyna = oynaTomchi(C.W - .2, 1.5, B.map(g => [g.position.x, g.position.y - y]), Math.max(...A.map(g => g.userData.r)), B.map(g => [g.userData.a, g.userData.a - Math.sign(g.userData.a) * 1.2])); oyna.position.set(0, y, z); oyna.visible = false; car.add(oyna); car0 = car }
}
let car0
// yo'l bo'lagining turi: ko'cha turi (z), bekat (here), bozor atrofi (jk), ko'ndalang ko'cha (yo)
function joyTuri(i) {
  const R = ROUTES[route], n = q => i - Math.floor(q.d / LEN), here = S.stops.some(s => !n(s)), jy = S.stops.find(s => s.name !== 'Chorsu' && joy(s.name) && n(s) > -2 && n(s) < 3), jk = jy && (TUR[joy(jy.name)[0]] || 'bog'), ch = R.rails ? S.stops.find(s => s.name === 'Chorsu') : 0, cq = ch ? n(ch) : 9
  return { here, jk, z: cq === 0 || cq === 1 ? 'chorsu' : cq > -2 && cq < 4 ? 'chorsu2' : jk || R.chunk(i), yo: !!R.rails && S.stops.some((s, k) => k < S.stops.length - 1 && Math.floor((s.d + KESISH) / LEN) === i) }
}
function chunk(i) {
  const R = ROUTES[route], here = S.stops.some(s => Math.floor(s.d / LEN) === i), st = S.stops.findIndex(s => Math.abs(Math.floor(s.d / LEN) - i) <= 1)
  const jy = R.metro && !R.up ? 0 : S.stops.find(s => s.name !== 'Chorsu' && joy(s.name) && i - Math.floor(s.d / LEN) > -2 && i - Math.floor(s.d / LEN) < 3), jk = jy && (TUR[joy(jy.name)[0]] || 'bog')
  if (R.up) { const g = new T.Group(), z = jk || R.chunk(i), v = ((i % 5) + 5) % 5, q = z + v + 'up', low = (geos[q] ||= buildStreet(z, v, false, false)).make(!TEL); low.position.y = -UP; g.add(low, (geos[st < 0 ? 'via' : 'up' + S.stops[st].name] ||= buildViaduct(st >= 0, st < 0 ? '' : S.stops[st].name, route === 'sergeli' ? 'serg' : st ? 'arch' : 'tall')).make(!TEL || st >= 0)); return put(g) }
  if (R.metro) return put((geos[st < 0 ? 't' : 'm' + S.stops[st].name] ||= st < 0 ? buildTunnel() : buildStation(HALLS[S.stops[st].name], S.stops[st].name)).make(false))
  const { z, yo } = joyTuri(i), v = ((i % 5) + 5) % 5, kes = !!R.rails && S.props.some(p => p.kind === 'light' && Math.floor(p.d / LEN) === i), q = z + v + here + kes + (yo ? 'y' : '') + (R.kuz ? 'k' : '') + (R.rails ? 'r' : '') + (R.tun ? 't' : '') + (R.sim ? 's' : ''), g = put((geos[q] ||= buildStreet(z, v, here, !!R.rails, !!R.kuz, kes, yo, !!R.tun, !!R.sim)).make())
  g.userData.jon = geos[q].jon
  if (!R.rails) for (const [, s, d] of parkedAt(z + v)) { const c = buildSedan(i * 7 + (d | 0) + (s > 0 ? 3 : 0)); c.position.set(s * 8.4, .15, -d); c.rotation.y = s > 0 ? 0 : Math.PI; g.add(c) }
  return g
}

const SOY = P => P.soya(soyabon(Math.random() * 6 | 0)), free = [], person = w => { const i = free.findIndex(p => p.i === w), p = i < 0 ? new Person(w, patch) : free.splice(i, 1)[0]; scene.add(p.g); return p }, letGo = p => { p.bz = 0; p.soya(); scene.remove(p.g); free.push(p) }
const YOMGAP = [[1, 'Soyabonim uyda qolibdi. Yaxshiyam siz keldingiz.'], [2, 'Yomg‘irda oynaga suyanib ketishning o‘zi bir rohat.'], [0, 'Yomg‘ir – baraka, bolam. Shoshilmang, yo‘l ho‘l.']], PHONE = [1, 6, 7, 9, 18], ARALASH = [14, 8, 10, 5, 12, 17, 15, 4, 16, 9, 19, 6, 13, 7, 18, 11] // bekatda bir xil odam yonma-yon turmasin
// bekatdagi boshqa odamlar: kutib turganlar, o'tib ketayotganlar, narigi platforma
function crowdAt(s, n) {
  const R = ROUTES[route], r = i => { const v = Math.sin(n * 91.7 + i * 47.3 + route.length * 13) * 9999; return v - Math.floor(v) }, L = [], e = X + C.W / 2; let nav = n * 5 + route.length; const kim = () => ARALASH[nav++ % 16], add = (w, x, z, ry, go = 0) => L.push({ P: person(w), x, z, ry, go, y: SIDE, d: s.d, ph: r(L.length + 60) * 6 })
  const zs = R.metro ? [-17.2, -15.6, -13.4, -12.6, -10.8, -9.7, -8.9, -6.6, -5.8, 14.8, 15.6, 17.8, 21, 25] : [-9.4, -8.4, -6.3]
  zs.forEach((z, i) => add(kim(), e + 1.25 + r(i) * .55, z + r(i + 20) * .8, -HP + (r(i + 40) - .5) * 1.5))
  if (R.metro) { for (let i = 0; i < 4; i++) add(kim(), 9.35 + r(i + 80) * .5, -14 + i * 11 + r(i) * 5, i % 2 ? 0 : Math.PI, 1.05 + r(i + 9) * .35); for (let i = 0; i < 5; i++) add(kim(), -e - 1.3 - r(i + 30) * .5, -11 + i * 6.5 + r(i + 33) * 2, HP + (r(i + 50) - .5) * 1.2) }
  if (R.rails && s.name === 'Chorsu') { for (let i = 0; i < 5; i++) add(kim(), 14.6 + (i % 2) * .8, -24 + i * 11, i % 2 ? 0 : Math.PI, .9 + r(i) * .4) }
  const jy = !R.metro && s.name !== 'Chorsu' && joy(s.name); if (jy) { const x0 = R.rails ? 15.4 : 13.6; for (let i = 0; i < 6; i++) add(kim(), jy[0] === 'bozor' ? 14.5 + (i % 3) * .4 : x0 + (i % 3) * .75, -24 + i * 9, i % 2 ? 0 : Math.PI, .85 + r(i) * .45); if (jy[0] !== 'bozor') for (let i = 0; i < 3; i++) add(kim(), 18.2 + i * .8, -15 + (i % 2) * .5, HP + (i - 1) * .7) }
  if (R.metro) for (let i = 0; i < 3; i++) L.push({ P: person(kim()), esc: i === 1 ? 1 : 0, up: i !== 2, x: 0, z: 0, ry: 0, y: SIDE, d: s.d, ph: i * 9 })
  if (YOM && !R.metro) for (const c of L) if (c.go || c.x < 10 && c.z < -7) SOY(c.P)
  return L
}
// bekatning ikki uchidagi zina yoki eskalatorlar
const escX = s => ROUTES[route].up ? 8.6 : [4, 5, 7, 9, 15, 20].includes(HALLS[s.name]) ? 7.4 : 9.5
function ends() {
  const R = ROUTES[route], n = R.metro ? S.stops.findIndex(s => s.d > S.d - (R.up ? 95 : 66) && s.d < S.d + 200) : -1
  if (n !== S.escN) { for (const e of S.esc) scene.remove(e.g); S.esc = n < 0 ? [] : [0, 1].map(q => { const x = escX(S.stops[n]), s = S.stops[n].name, e = platformEnd(q ? -x : x, s, endOf(s, q, !!R.up)); e.g.rotation.y = q ? Math.PI : 0; e.q = q; scene.add(e.g); return e }); S.escN = n }
  for (const e of S.esc) { e.g.position.set(0, 0, S.d - S.stops[n].d + (e.q ? 59.95 : -59.95)); e.go(now) }
}
// Yo'lkada yuradiganlar: asosan talaba qizlar va bolalar, yakka yoki to'da bo'lib
const TODA = [[20, 21], [24, 26], [22], [25, 27], [23, 20], [26, 25, 27], [21], [4, 24], [22, 23], [12, 13], [20], [24, 25]], TUNDA = [[20, 21], [23], [22], [21, 23], [18], [7]]
function yurar(dt) {
  const R = ROUTES[route]; if (R.metro) return; const curb = R.rails ? 13.2 : 7, ok = (d, s) => { const t = joyTuri(Math.floor(d / LEN)); return (t.z === 'avenue' || t.z === 'mahalla') && !t.yo && !t.jk && !(t.here && s > 0 && !R.rails) }
  S.yurF.forEach((f, n) => { const s = n ? 1 : -1; f = Math.max(f, S.d - 12); while (f < S.d + 92) { if (ok(f, s) && ok(f + 3, s)) { const T_ = R.tun ? TUNDA : TODA, G = T_[Math.random() * T_.length | 0], y = Math.random() < .5 ? -1 : 1, yaqin = R.rails && Math.random() < .4, v = 1.02 + Math.random() * .25; G.forEach((w, i) => { const P = person(w); if (YOM && (w < 24 || i === 0)) SOY(P); S.yur.push({ P, s, y, v, d: f + (i >> 1) * 1.1 + i * .22, x: s * (curb + (yaqin ? 1.02 : R.rails ? 8.72 : 8.55) + (G.length > 1 ? (i % 2 ? .27 : -.27) : 0)), ry: y > 0 ? Math.PI : 0, yo: 0 }) }) } f += (TEL ? 15 : 8) + Math.random() * 12 } S.yurF[n] = f })
  // joyida band odamlar: so'ri, skameyka, savdo, koptok
  const uz = TEL ? 62 : 88, a0 = Math.floor((S.d - 14 - LEN) / LEN), a1 = Math.floor((S.d + uz) / LEN); for (const [i, L] of S.jon) if (i < a0 || i > a1) { for (const c of L) c.P ? letGo(c.P) : scene.remove(c.kop.m); S.jon.delete(i) }
  for (let i = a0; i <= a1; i++) { const J = !S.jon.has(i) && S.chunks.has(i) && S.chunks.get(i).userData.jon; if (J) S.jon.set(i, jonla(i, J, { person, put, tel: TEL, tun: !!R.tun, yom: YOM, joy: (d, s) => !R.rails && s > 0 && S.stops.some(q => Math.abs(q.d - d) < 2) })) }
  for (const [i, L] of S.jon) yurgiz(L, now, dt, S.d, i)
  S.yur = S.yur.filter(c => { if (c.d > S.d - 24 && c.d < S.d + 135) return true; letGo(c.P); return false })
  for (const c of S.yur) { if (!ok(c.d + c.y * 2.2, c.s)) c.y *= -1; const bola = c.P.i > 23 && !c.P.s, u = c.d - S.d; if (bola && !c.sal && u < 26 && u > 12 && Math.random() < dt * 1.2) c.sal = 4.2; if (c.sal > 0) { c.sal -= dt; const k = clamp(Math.min(c.sal, 4.2 - c.sal) * 2.2, 0, 1), y0 = c.s > 0 ? -HP : HP; c.ry = damp(c.ry, y0 + (u > 0 ? .4 : -.4) * c.s, 6, dt); if (c.sal <= 0) c.sal = -1; c.P.g.position.set(c.x, .15, S.d - c.d); c.P.g.rotation.set(0, c.ry, 0); c.P.jon(now, { tur: 'salom', u: k }); continue }
    const q = c.y > 0 ? Math.PI : 0, bur = Math.abs(c.ry - q) > .5; c.ry = damp(c.ry, q, 4, dt); if (!bur) { c.d += c.y * c.v * dt; c.yo += c.v * dt } c.P.g.position.set(c.x, .15, S.d - c.d); c.P.g.rotation.set(0, c.ry, 0); c.P.pose(now, 1, c.yo * 4.6 * .92 / (c.P.hip || .92), 0, 0) }
}
// bekat bozor yonidami
const bozorTuri = s => { const R = ROUTES[route]; return R.metro ? '' : s.name === 'Chorsu' ? R.rails ? 'chorsu' : '' : joy(s.name)?.[0] === 'bozor' && R.rails ? 'bozor' : '' }, bozorgaChiq = () => { if (S.bz) bozorYop(S.bz, { letGo, olib: m => scene.remove(m) }); S.bz = null }
function crowd(dt) {
  yurar(dt)
  const R = ROUTES[route]; let n = S.stops.findIndex(s => s.d > S.d - 34); if (n < 0 || S.stops[n].d - S.d > 175) n = -1
  if (n !== S.crowdN) { for (const c of S.crowd) letGo(c.P); S.crowd = n < 0 ? [] : crowdAt(S.stops[n], n); S.crowdN = n; bozorgaChiq(); const b = n >= 0 && bozorTuri(S.stops[n]); if (b) S.bz = bozorOch(b, S.stops[n].d, { person, put, tel: TEL, tun: !!R.tun, yom: YOM, soy: SOY }); if (S.bz) for (const c of S.bz.L) c.P.bz = 1 }
  if (S.bz) bozorYur(S.bz, now, dt, S.d, renderer.domElement.height)
  if (state === 'run') { const e = S.bz && bozorEshit(S.bz, S.d); if (e) { e.ochiq = cab || salon ? .12 + .88 * S.open : .55 + .45 * S.open; e.v *= .55 + .45 * e.ochiq; e.yon = .3; e.kam = (R.tun ? .6 : 1) * (YOM ? .7 : 1) } snd.bozor(e) }
  for (const c of S.crowd) if (c.esc != null) { const W = 9, E = c.E ||= endOf(S.stops[n].name, c.esc, !!R.up), L = W + E.H + .3, a = (now * .75 + c.ph) % L, s = c.up ? a : L - a, h = s - W, q = c.esc ? -1 : 1, z = 59.95 - E.z0 + h, x0 = escX({ name: S.stops[n].name }), ride = h > 0
    c.P.g.position.set(q * (x0 - (x0 === 7.4 ? 1.8 * clamp((.3 - h) / 1.5, 0, 1) : 0) + (c.up ? -.72 : .72) * clamp(1 + h * .4, .3, 1)), SIDE + (ride ? E.sg * climb(h, E.rise) : 0), S.d - c.d - q * z); c.P.g.rotation.set(0, (c.up ? 1 : 0) !== c.esc ? Math.PI : 0, 0); c.P.pose(now, ride && !E.zina ? 0 : .7, a * 4.6) }
  else { if (c.go) { c.z += dt * c.go * (c.ry ? -1 : 1); if (c.z > 30) c.z = -26; if (c.z < -26) c.z = 30 } c.P.g.position.set(c.x, c.y, S.d - c.d + c.z); c.P.g.rotation.set(0, c.ry + (c.go ? 0 : Math.sin(now * .22 + c.ph) * .14), 0); !c.go && !c.P.s && !PHONE.includes(c.P.i) && c.ph > 3 ? c.P.jon(now, { tur: 'gap' }) : c.P.pose(now, c.go ? 1 : 0, c.z * (c.ry ? -1 : 1) * 4.6 + c.ph, !c.go && !c.P.s && PHONE.includes(c.P.i) ? 1 : 0) }
  const all = [...S.crowd.map(c => c.P), ...(S.bz ? S.bz.L.map(c => c.P) : []), ...S.yur.map(c => c.P), ...[...S.jon.values()].flat().filter(c => c.P).map(c => c.P), ...S.pax.map(p => p.P), ...S.props.filter(p => p.P).map(p => p.P)]; cam.getWorldDirection(cd); for (const P of all) { const p = P.g.position; P.dist = p.distanceToSquared(cp); P.g.visible = P.dist < (TEL && P.bz ? 2500 : 8100) && P.show !== false && (P.dist < 9 || (p.x - cp.x) * cd.x + (p.y + 1 - cp.y) * cd.y + (p.z - cp.z) * cd.z > -1) } all.sort((a, b) => a.dist - b.dist).forEach((P, i) => P.lod(i > (TEL && R.metro ? 2 : 3) || P.dist > 80))
}
const cd = new T.Vector3(), KESISH = 135 // tramvay: bekatdan shuncha narida ko'ndalang yo'l kesib o'tadi
const RANG = ['#ecebe7', '#ecebe7', '#ecebe7', '#ecebe7', '#a9afb3', '#26292d', '#ecebe7', '#7a2420'], TIKO = ['#ecebe7', '#b3262a', '#ecebe7', '#5d7f9c', '#d8b13a'], buildSedan = (n, yur) => { n ??= Math.random() * 40 | 0; const t = TURLAR[n % TURLAR.length]; const m = mashina(t, t === 'damas' ? '#ecebe7' : t === 'tiko' ? TIKO[n % 5] : RANG[n % 8], yur); m.userData.tur = t; m.traverse(q => { if (q.isMesh) q.castShadow = q.material === M.paint || !!q.userData.kuzov }); return m } // soyani kuzovning o'zi beradi
// Grafika darajasi: 0 to'liq, 1 telefon, 2 yengil (yuza relyefi yo'q, soya har ikkinchi kadrda), 3 eng yengil (soyasiz). Avtomatik rejimda kadr vaqtiga qarab o'zi tushadi va qurilmada eslab qolinadi
const ZICH = [2, 1.3, 1, .8], UZOQ = [1, 1, .85, .7], ENG = TEL ? 1 : 0; let daraja = clamp(save.sifat?.r === 'tez' ? 2 : save.sifat?.r === 'chiroyli' ? ENG : save.sifat?.d ?? ENG, ENG, 3), soyaN = 0; sifat.d = daraja
function darajaQoy(d) { daraja = sifat.d = clamp(d, ENG, 3); for (const m of sifat.mat) yengilMat(m); yengil(TEL); sun.castShadow = daraja < 3 && (state === 'shahar' || state === 'kim' || davom === 'shahar' || !ROUTES[route].metro || !!ROUTES[route].up); if (shahar) shahar.uzoqlik(UZOQ[daraja]); slow = frames = 0; dam = 90 }
function soyaKadr(sh) { const ha = daraja < 2 || !sh || ++soyaN % 2 === 0; renderer.shadowMap.autoUpdate = ha }
const grafTur = () => save.sifat?.r || 'avto', GRAF = { avto: 'avtomatik', chiroyli: 'chiroyli', tez: 'tez' }
// Telefonda metro: piksel zichligi 1.5 gacha, soya xaritasi 1024, egri sirtlar yengilroq
function yengil(on) {
  sifat.q = on ? .7 : 1; const n = Math.min(devicePixelRatio || 1, on ? 1.5 : 2, chek, ZICH[daraja]); if (n !== ratio) { ratio = n; renderer.setPixelRatio(ratio); size() }
  const m = on || daraja ? 1024 : 2048; if (sun.shadow.mapSize.x !== m) { sun.shadow.mapSize.set(m, m); sun.shadow.map?.dispose(); sun.shadow.map = null }
}
function tozala() {
  if (S) { bozorgaChiq(); for (const c of S.chunks.values()) scene.remove(c); for (const o of [...S.props, ...S.cars]) { o.m && scene.remove(o.m); o.g && scene.remove(o.g); o.m2 && scene.remove(o.m2); o.P && letGo(o.P) } for (const o of [...S.pax, ...S.crowd, ...S.yur]) letGo(o.P); for (const L of S.jon.values()) for (const c of L) c.P ? letGo(c.P) : scene.remove(c.kop.m); for (const e of S.esc) scene.remove(e.g) } for (const c of train) scene.remove(c); train = []; S = null
}
function newRun(r) {
  yengil(TEL)
  tozala(); kech.value.set(0, 0); minora.userData.tun.visible = !!ROUTES[r].tun; sky.userData.u.yul.value = 0
  route = r; const R = ROUTES[r]; YOM = !!save.yomgir && !(R.metro && !R.up); M.sath.visible = !YOM; C = CARS[R.car || r]; HALF = C.L / 2; FL = C.F; X = R.metro ? 2.1 : R.rails ? TX : ROADX; SIDE = R.metro ? 1.12 : .15; const gap = R.metro ? 320 : 280
  S = { d: 60, v: 0, a: 0, mood: 80, stops: R.stops.map((name, i) => ({ name, d: 60 + i * gap, wait: [] })), at: 0, open: 0, doorsOpen: false, phase: 'board', q: [], pax: [], crowd: [], yur: [], jon: new Map(), yurF: [0, 0], crowdN: -1, esc: [], escN: -1, chunks: new Map(), props: [], cars: [], served: 0, good: 0, lines: [...(YOM ? YOMGAP.slice(Math.random() * 3 | 0).slice(0, 1) : []), ...[...R.lines].sort(() => Math.random() - .5)], want: 0, sayT: 0, jolt: 0, sway: 0, clack: 0, nextCar: 2, held: 0, brakeT: 0, over: 0 }
  S.stops.forEach((s, i) => { S.props.push({ d: s.d, m: put((geos['mark' + r] ||= buildMark(X + C.W / 2 + .5, SIDE + .012, C.L)).make(false)) }); const last = i === S.stops.length - 1; if (!last) for (let j = 0; j < (i === 0 ? 3 : 2 + (Math.random() * 2 | 0)); j++) { const w = (i * 2 + j) % 4, P = person(w), p = { w, P, m: P.g, st: 'wait', x: X + C.W / 2 + 1.7 + (j % 2) * .7, z: -3.4 + j * 1.9, d: s.d, t: 0, ph: Math.random() * 6 }; if (YOM && !R.metro && j !== 1) SOY(P); s.wait.push(p); S.pax.push(p) } })
  if (R.rails) for (const s of S.stops) if (s.name === 'Chorsu') S.props.push({ kind: 'chorsu', d: s.d, m: put((geos.chorsu ||= buildChorsu()).make()) })
  if (!R.metro || R.up) for (const s of S.stops) { const j = s.name !== 'Chorsu' && joy(s.name); if (j) { const m = () => (geos['joy' + j + !!R.kuz + !!R.tun] ||= buildAtrof(j, R.kuz, !!R.tun)).make(!(TEL && R.up)); S.props.push({ kind: 'joy', d: s.d, y: R.up ? -UP : 0, make: m, m: null }) } }
  for (const s of S.stops) { const b = bozorTuri(s); if (b) S.props.push({ kind: 'joy', d: s.d, y: 0, make: () => (geos['bz' + b + !!R.tun] ||= buildBozor(b, !!R.tun)).make(!TEL), m: null }) }
  minoraD = (S.stops.find(s => s.name === 'Bodomzor' && !R.metro) || { d: 1e9 }).d
  const nima = []; while (nima.length < S.stops.length) nima.push(...['odam', 'mashina'].sort(() => Math.random() - .5))
  if (!R.metro) S.stops.slice(0, -1).forEach((s, i) => { const L = { kind: 'light', d: s.d + (R.rails ? 205 : 165), red: i % 2 === 0 || Math.random() < .4, m: put((geos['lr' + !!R.rails] ||= buildLight('r', R.rails)).make()), g: put((geos['lg' + !!R.rails] ||= buildLight('g', R.rails)).make()), t: 0 }; S.props.push(L); if (!R.rails) return; const d = s.d + KESISH, k = nima[i]
    if (k === 'odam') { const P = person(ARALASH[Math.random() * 16 | 0]); if (YOM) SOY(P); S.props.push({ kind: k, d, dz: -6.3, P, x: 6.4, y: -1, w: .3, v: 0 }) }
    else { const y = Math.random() < .5 ? -1 : 1, mk = () => { const m = put(buildSedan()); m.visible = false; return m }; S.props.push({ kind: k, d, dz: -y * 2, m: mk(), x: -y * 60, y, w: 2.4, v: 0, m2: mk(), x2: y * 52, v2: 0 }) } })
  car = carOf(r); doors = car.userData.doors; train = [car, ...(R.metro ? [carOf(r, 1), carOf(r, 2)] : [])]; for (const c of train) scene.add(c); if (TEL && R.metro) train.slice(1).forEach(soyasiz)
  const e = YOM ? (R.tun ? HAVOTUN : HAVO)(R.env) : R.env, u = sky.userData.u; u.top.value.set(e.top); u.hor.value.set(e.hor); u.sunC.value.set(e.nur || e.sun); u.sunD.value.set(...e.dir).normalize(); u.cl.value = e.cl; u.yor.value = e.yor || 1; nurY.value.copy(u.sunD.value); { const c = new T.Color(e.hor).lerp(new T.Color(e.sun), .25), w = R.metro && !R.up || R.tun || YOM ? 0 : .8; nurR.value.set(c.r, c.g, c.b, w) } scene.environment = envs[r + (YOM ? 'y' : '')] ||= R.metro && !R.up ? hallEnv(renderer) : skyEnv(renderer, sky); scene.environmentIntensity = e.amb; sky.visible = far.visible = !R.metro || !!R.up; far.position.y = R.up ? -UP : 0; scene.fog.color.set(e.fog); scene.fog.near = R.metro && !R.up ? 30 : YOM ? 28 : 45; scene.fog.far = R.metro && !R.up ? 200 : YOM ? 330 : 520; yomgirla(R)
  sun.color.set(e.sun); sun.intensity = e.si; sun.castShadow = daraja < 3 && (!R.metro || !!R.up); sun.target.position.set(X, 0, -8); sun.position.set(...e.dir).normalize().multiplyScalar(80).add(sun.target.position); salonNur.visible = !!R.tun; salonNur.position.set(X, 2.3, 0); lamp.intensity = R.tun ? 110 : R.metro && !R.up ? 70 : YOM ? 26 : 0; lamp.position.set(X, 1.6, -HALF - .3); lamp.target.position.set(X, .4, -HALF - 30); renderer.toneMappingExposure = e.ex; cab = !!R.metro; salon = false; $('camB').textContent = cab ? 'Salon' : 'Kabina'
  if (R.rails) { S.nav = r === 'tram' ? ['tramk', 'tatra'] : NAV.filter(q => q !== r && q !== 'kech').reverse(); S.nextTram = 4 }
  { const id = r.replace('~', ''), t = soatMos(), [j] = R.metro ? jadKey(id, t + .5, 0, 1, true) : []; S.soat = j && j - t < 20 ? j - .5 : t; S.masofa = gap; S.aniq = 0; S.kelgan = [] }
  keys.gas = keys.brake = false; keys.n = 0; $('hud').classList.toggle('dastali', dastaBor()); $('ctrl').append($('dasta')); $('dasta').hidden = !dastaBor(); $('bell').textContent = R.bell
}
const stock = {}; const NAV = ['ktm', 'vario', 'oq', 'sariq', 'tatra', 'kech', 'krem'], carOf = (r, n = 0, tx) => { if (tx) return stock[r + tx] ||= tx.map ? buildTram(r, tx[1], tx[2], tx[0]) : buildCar(r, tx); if (r === 'tramk') return stock[r] ||= buildCar(r, 'O‘RDA – CHORSU'); const R = ROUTES[r]; return stock[r + n] ||= R.rails && r !== 'tram' ? buildTram(r, R.stops[0], R.stops.at(-1), R.no) : buildCar(R.car || r, R.taxta || R.stops.at(-1).toUpperCase(), n) }, qarshi = n => stock['q' + n + route] ||= buildCar(n, route === 'trol' ? '6  CHILONZOR 20' : '17  VOKZAL')
// qarama-qarshi relsda qolgan uch xil tramvay navbat bilan o'tadi
function say(p, t) { $('who').textContent = WHO[p]; $('line').textContent = t; $('say').hidden = false; S.sayT = 7.5 }
let noteT = 0; function note(t, s = 3) { $('note').textContent = t; noteT = s }
// o'yin soati: daqiqada, saqlanadi. Kechki shahar bilan mos: 19:00 dan kech, 6:00 dan kunduz
const soatMos = () => { const t = save.soat, k = t >= 1140 || t < 360; if (t == null || !(t >= 0) || k !== !!save.kech) save.soat = save.kech ? 1180 : 600; return save.soat }
const mood = n => { S.mood = clamp(S.mood + n, 0, 100) }

// ---------------------------------------------------------------- Haydash
const target = () => S.stops[S.at], err = () => S.d - target().d
const canOpen = () => S.phase === 'drive' && S.v < .2 && Math.abs(err()) < 5
function door() {
  if (state !== 'run') return
  if (S.phase === 'drive') { if (!canOpen()) { if (S.v >= .2) note('Avval to‘xtang'); else note('Bekatga yetmadingiz'); return }
    const e = Math.abs(err()); if (e < 1.2) { S.good++; mood(8); note('Aniq to‘xtadingiz!'); snd.fx('good') } else note('To‘xtadik'); arrive(); haqi(e < 1.2) }
  else if (S.phase === 'ready') { S.doorsOpen = false; snd.fx('door', 'yop'); S.phase = 'drive'; S.at++; note('Ehtiyot bo‘ling, eshiklar yopiladi', 3.5); snd.fx('yop'); S.stopSaid = false }
}
// haydalgan har bekat uchun haq: aniq to'xtash va grafikka tushish alohida qo'shiladi
function haqi(aniq) { if (S.at <= (S.bosh || 0)) return; const gr = S.grafG === 'Grafik bo‘yicha yetib keldik', n = HAQ.bekat + (aniq ? HAQ.aniq : 0) + (gr ? HAQ.grafik : 0); save.pul = (save.pul || 0) + n; S.haq = (S.haq || 0) + n; store(); note(`+${som(n)}${aniq ? gr ? '. Aniq va grafik bo‘yicha!' : '. Aniq to‘xtadingiz!' : gr ? '. Grafik bo‘yicha!' : ' bekat uchun'}`, 3.5) }
function arrive() {
  if (S.at > (S.bosh || 0) && S.reja?.[S.at]) { const f = (S.soat - S.reja[S.at].kel) * 60; S.kelgan[S.at] = S.soat; if (f < 35 && f > -75) { S.aniq++; mood(4) } else if (f > 120) mood(-3); S.grafG = f < 35 && f > -75 ? 'Grafik bo‘yicha yetib keldik' : f > 0 ? `Grafikdan ${farq(f)} qoldik` : `Grafikdan ${farq(f)} keldik` }
  S.doorsOpen = true; snd.fx('door'); S.v = 0; const end = S.at === S.stops.length - 1, inside = S.pax.filter(p => p.st === 'in'), out = end ? inside : S.at === 0 ? [] : inside.slice(0, Math.max(1, Math.min(inside.length, 1 + (Math.random() * 2 | 0))))
  S.q = [...out.map(p => ({ p, out: true })), ...target().wait.map(p => ({ p }))].map((o, i) => ({ ...o, at: .7 + i * .55 })); S.phaseT = 0; S.phase = 'board'
}
const seatOf = i => ({ x: i % 2 ? .3 : -.3, z: -C.L * .27 + (i >> 1) * C.L * .19 + (i % 2) * .8 })
function boarding(dt) {
  S.phaseT += dt
  for (const o of S.q) if (!o.done && S.phaseT > o.at) {
    o.done = true; const p = o.p, dz = C.doors[1 + p.w % 2]; p.t = 0; p.from = p.m.position.clone()
    if (o.out) { p.st = 'move'; p.seat = null; p.path = [[X + .5, FZ(dz), dz], [X + C.W / 2 + .7, SIDE, dz], [X + C.W / 2 + 2 + Math.random() * 1.2, SIDE, dz + 3 + Math.random() * 3]]; p.then = 'gone'; p.d = target().d }
    else { const used = S.pax.filter(q => q.seat != null).map(q => q.seat); let s = 0; while (used.includes(s)) s++; if (s >= SEATS) continue; p.seat = s; const c = seatOf(s); p.P.soya(); p.path = [[X + C.W / 2 + .7, SIDE, dz], [X + .5, FZ(dz), dz], [X + c.x, FZ(c.z), c.z]]; p.st = 'move'; p.then = 'in'; S.served++ }
  }
  if (S.phase === 'board' && S.q.every(o => o.done) && !S.pax.some(p => p.st === 'move')) {
    if (S.at === S.stops.length - 1) return finish(); S.phase = 'ready'; { const k = S.reja?.[S.at]; note(!k ? '' : S.soat < k.ket - .1 ? `${S.grafG ? S.grafG + '. ' : ''}Jo‘nash ${soatY(k.ket)}` : S.grafG || '', 4); S.grafG = '' }
    const l = S.lines.shift(); if (l && S.pax.some(p => p.st === 'in')) { const p = S.pax.find(p => p.st === 'in' && p.w === l[0]); say(l[0], l[1]); S.want = l[2] ? 1 : 0; if (p) p.talk = 7 }
  }
}
function bell() { if (state !== 'run') return; snd.fx('bell', ROUTES[route].rails ? 'tram' : ROUTES[route].metro ? 'metro' : route); S.rung = .8; if (S.want) { S.want = 0; mood(8); $('line').textContent = 'Rahmat! Xuddi o‘sha ovoz.'; S.sayT = 3.5; setTimeout(() => snd.fx('good'), 700) } }
function step(dt) {
  const R = ROUTES[route], locked = S.phase !== 'drive'; S.soat += dt * REYS / 60; save.soat = S.soat % 1440
  const gk = keys.gas && !locked ? keys.n > 0 ? keys.n / 3 : 1 : 0, tk = keys.brake ? keys.n < 0 ? TORMOZ[-keys.n] : 1 : 0 // dasta pog‘onasi; pedal va klaviatura to‘liq kuch
  S.held = S.held < gk ? Math.min(gk, S.held + dt * 1.4) : Math.max(gk, S.held - dt * 3); S.brakeT = Math.min(tk, S.brakeT + dt * .85)
  let a = S.held * 2.3 * (1 - (S.v / R.max) ** 2) - .12 - S.v * .012 - (keys.brake ? (1.1 + S.brakeT * 2.9) * (YOM ? .9 : 1) : 0)
  const e = err(); if (!locked && keys.brake && S.v < 1.2 && Math.abs(e) < 1.6 && S.v > .05) a = Math.min(a, -1.2)
  const v0 = S.v; S.v = clamp(S.v + a * dt, 0, R.max); S.a = damp(S.a, (S.v - v0) / dt, 9, dt); S.d += S.v * dt
  if (S.a < -3.1 && S.v > 1) { S.jolt += dt; mood(-9 * dt); if (S.jolt > .35 && !S.jolted) { S.jolted = true; note('Sekinroq, odamlar turibdi!'); snd.fx('bad') } } else { S.jolt = 0; if (S.v < .5 || keys.gas) S.jolted = false }
  if (S.phase === 'board') boarding(dt); S.open = damp(S.open, S.doorsOpen ? 1 : 0, 5, dt)
  if (S.phase === 'drive') {
    if (!S.stopSaid && e > -70) { S.stopSaid = true; note((S.at === S.stops.length - 1 ? 'Oxirgi bekat: ' : 'Bekat: ') + target().name, 4); snd.fx('chime') }
    if (e > 9) { // bekat o'tib ketdi
      mood(-14); snd.fx('bad'); if (S.at === S.stops.length - 1) { S.v = 0; note('Oxirgi bekatdan o‘tib ketdik'); arrive() } else { note('Bekat o‘tib ketdi'); S.at++; S.stopSaid = false } }
  }
  for (const p of S.props) {
    const u = p.d - S.d
    if (p.kind === 'light') { if (p.red && u < 42 && !p.pass) { p.t += dt * (S.v < 2 ? 1 : .22); if (p.t > 2.6) p.red = false } if (u < HALF - 1 && !p.pass) { p.pass = true; if (p.red) { mood(-12); note('Qizil chiroqdan o‘tib ketdik'); snd.fx('bad') } } else if (p.red && u < 75 && !p.told) { p.told = true; note('Oldinda qizil chiroq') } }
    if (p.kind === 'odam' || p.kind === 'mashina') kesib(p, u + p.dz * (p.kind === 'odam' ? 1 : 0) - HALF, dt)
  }
  if (S.rung > 0) S.rung -= dt; if (S.sayT > 0 && (S.sayT -= dt) <= 0 && !(S.want && S.want < 14)) $('say').hidden = true; if (S.want) { S.want += dt; if (S.want > 16) { S.want = 0; $('say').hidden = true } }
  if (noteT > 0 && (noteT -= dt) <= 0) $('note').textContent = ''
  S.clack += S.v * dt; if (S.clack > 12.5) { S.clack = 0; if (!C.axles) snd.fx('clack') } if (route === 'bus') { snd.motor(-1, 0); snd.mashina('dizel', S.v, S.held, S.brakeT, dt) } else { snd.mashina(null); snd.motor(S.v, S.held) }
  if ((S.nextCar -= dt) < 0) { S.nextCar = R.metro ? 14 + Math.random() * 12 : 1.7 + Math.random() * 3; const back = !R.metro && Math.random() < .3 && !S.props.some(p => (p.kind === 'odam' || p.kind === 'mashina') && p.d < S.d && p.d > S.d - 65); const x = R.metro ? -2.1 : R.rails ? (back ? 1 : -1) * (Math.random() < .5 ? 8.45 : 11.6) : back ? 1.75 : Math.random() < .6 || S.cars.some(c => c.trol) ? -1.75 : -5, d0 = back ? S.d - 40 : S.d + VIEW; if (R.metro || !S.cars.some(c => c.x === x && Math.abs(c.d - d0) < 11)) for (let i = 0; i < (R.metro ? 3 : 1); i++) { const m = put(R.metro ? buildFarTrain(i) : buildSedan()); m.rotation.y = back || R.metro ? 0 : Math.PI; if (R.metro) m.rotation.y = Math.PI; S.cars.push({ d: back ? S.d - 40 : S.d + VIEW + i * 19.6, m, bosh: R.metro && !i, v: R.metro ? 15 : back ? -15 : 10 + Math.random() * 3, x }) } }
  if (R.sim && (S.nextTrol = (S.nextTrol ?? 5) - dt) < 0) { if (S.cars.some(c => c.trol || c.x === -5 && c.d > S.d + VIEW - 30)) S.nextTrol = 2; else { S.trolN = (S.trolN || 0) + 1; const m = put(qarshi(['ziuk', route === 'trol' ? 'trolm' : 'trol'][S.trolN % 2])); m.rotation.set(0, Math.PI, 0); S.nextTrol = 12 + Math.random() * 8; S.cars.push({ d: S.d + VIEW + 14, m, v: 9, x: -5, trol: 1 }) } }
  if (R.rails && (S.nextTram -= dt) < 0) { if (S.cars.some(c => c.x === -TX)) S.nextTram = 2; else { const n = S.nav.shift(), m = carOf(n); S.nav.push(n); S.nextTram = 9 + Math.random() * 6; m.rotation.set(0, Math.PI, 0); for (const d of m.userData.doors) { d.rotation.y = 0; d.position.z = d.userData.z } put(m); S.cars.push({ d: S.d + VIEW + 10, m, v: 9, x: -TX }) } }
  for (let i = S.cars.length - 1; i >= 0; i--) { const c = S.cars[i]; if (!c.ot && (c.x === -TX && c.d - S.d < 24 || c.trol && c.d - S.d < (c.v + S.v) * 2.8 || c.bosh && c.d - S.d < (c.v + S.v) * .9)) { c.ot = 1; snd.fx('otdi') } if (!R.metro && c.v > 0 && !c.trol) for (const o of S.cars) if (o !== c && o.x === c.x && o.v > 0 && o.d < c.d && c.d - o.d < (o.trol ? 16 : 8.5) && c.v > o.v) c.v = o.v; c.d -= c.v * dt * (R.rails ? yol(c) : 1); if (c.d < S.d - 60 || c.d > S.d + VIEW + 60) { scene.remove(c.m); S.cars.splice(i, 1) } }
}
// Chorraha: odam yoki mashina relsni kesib o'tadi. Tezlik sal kamaytirilsa, tramvay to'xtamasdan o'tadi.
// p.y - yo'nalish (-1 chapga, 1 o'ngga), r - relsimizga nisbatan bosib o'tgani, f - tramvay oldigacha masofa
function kesib(p, f, dt) {
  const odam = p.kind === 'odam', ket = f < -2 * HALF - 3
  if (!p.told && f < 80 && f > 0) { p.told = true; note(odam ? 'Oldinda odam o‘tyapti. Sal sekinlang' : 'Oldinda chorraha, mashina o‘tyapti. Sal sekinlang', 4.5) }
  if (!p.on && f < 55 && f > 0) { p.on = true; p.min = S.v; const te = 1.22 * f / Math.max(S.v, 12.5); if (odam) p.v = clamp((1.9 + p.x - TX) / te, 1, 1.6); else { p.v = 7.5; p.x = TX + p.y * (1.6 + p.w - p.v * te) } p.v0 = p.v }
  if (!p.on) return
  let r = p.y * (p.x - TX); const otdi = r - p.w > 1.6
  if (!otdi && f > -2 * HALF) {
    p.min = Math.min(p.min, S.v)
    if (!p.bad && f < 16 && S.v > 2 && f / S.v < (1.6 + p.w - r) / p.v + .1) { p.bad = true; mood(-8); snd.fx('bad'); note(odam ? 'Ehtiyot bo‘ling! Odam sal qoldi' : 'Ehtiyot bo‘ling! Mashina bilan sal qoldi', 4); if (r + p.w < -2) p.kut = true; else p.v = odam ? 3.8 : 14 }
    if (f < 2.2 && f > -1 && r + p.w > -1.6 && !p.kut) S.v = 0
  } else if (!p.done && f < 2) { p.done = true; if (!p.bad) { if (p.min > 1) { mood(5); snd.fx('good'); note('Yaxshi, to‘xtamasdan o‘tdik') } else note('To‘xtash shart emas edi, sal sekinlash kifoya', 4) } }
  if (p.kut && ket) { p.kut = false; p.v = p.v0 }
  const chek = odam ? 17 : 75; if (p.kut) { p.v = damp(p.v, 0, 7, dt); p.x += p.y * Math.max(0, Math.min(p.v * dt, -1.95 - p.w - r)) } else if (Math.abs(p.x) < chek || p.x * p.y < 0) p.x += p.y * p.v * dt; else p.v = 0
  if (p.m2) { const q = Math.abs(p.x2), yur = ket || p.yurdi; if (yur) p.yurdi = true; if (yur && !band(p)) p.v2 = Math.min(7.5, p.v2 + 2.4 * dt); else p.v2 = Math.min(7, Math.max(0, (q - 16.9) * .9)); if (p.x2 * p.y > -75) p.x2 -= p.y * p.v2 * dt }
  p.band = p.x * p.y < 15 || !!p.m2 && p.yurdi && p.x2 * p.y > -15
}
// Chorrahaga kirib bo'lgan, hali chiqmagan mashina yoki tramvay bormi
const band = p => S.cars.some(c => { const h = Math.abs(c.x) < 3 ? 15 : 3, m = (c.d - p.d) * Math.sign(c.v) - 9 - h; return m <= -2 && m > -14 - 2 * h })
// Asosiy yo'ldagi mashina va qarshi tramvay chorraha bo'shashini hamda oldidagini kutadi
function yol(c) {
  let g = 99; const yon = Math.sign(c.v), h = Math.abs(c.x) < 3 ? 15 : 3
  for (const p of S.props) if ((p.kind === 'odam' || p.kind === 'mashina') && p.told && (p.band || !p.on)) { const m = (c.d - p.d) * yon - 9 - h; if (m > -2) g = Math.min(g, m) }
  for (const o of S.cars) if (o !== c && o.x === c.x && Math.sign(o.v) === yon) { const m = (c.d - o.d) * yon - 6; if (m > -3) g = Math.min(g, m) }
  return clamp(g / 12, 0, 1)
}
const natija = () => { $('eHaq').textContent = som(S.haq || 0); $('eGraf').textContent = `${S.aniq}/${Math.max(S.aniq, S.at - (S.bosh || 0))}`; $('ePax').textContent = S.served; $('eStops').textContent = `${S.good}/${Math.max(S.good, S.at - (S.bosh || 0))}`; $('eMood').textContent = Math.round(S.mood) + '%'; $('toMenu').textContent = qaytish ? 'Shaharga qaytish' : 'Boshqa yo‘nalish' }
function finish() {
  state = 'end'; $('eTush').hidden = false; $('eTush').textContent = ROUTES[route].metro ? 'Bekatdan chiqish' : 'Shaharga tushish'; $('again').textContent = ROUTES[route].metro ? 'Qaytish poyezdi' : 'Yana bir reys'; $('again').onclick = () => begin(ROUTES[route].metro ? teskari(route) : route); snd.stop(); const m = Math.round(S.mood), old = save.best[route] || 0; save.best[route] = Math.max(old, m); store(); $('say').hidden = true; $('note').textContent = ''
  $('eTitle').textContent = m >= 85 ? 'Ajoyib reys bo‘ldi' : m >= 55 ? 'Yaxshi yetib keldik' : 'Yo‘l biroz silkindi'; $('eText').textContent = ROUTES[route].end; natija(); $('toMenu').textContent = qaytish ? 'Menyu' : 'Boshqa yo‘nalish'; show('end')
}

// ---------------------------------------------------------------- Chizish
const farStock = []; const buildFarTrain = i => { const g = (farStock[route + i] ||= buildCar(ROUTES[route].far, ROUTES[route].stops[0].toUpperCase(), i, true)).clone(); if (TEL) soyasiz(g); return g }, soyasiz = g => g.traverse(m => { m.castShadow = false })
const cp = new T.Vector3(12, 2.4, -13), cl = new T.Vector3(2, 1.8, 0), v1 = new T.Vector3(), v2 = new T.Vector3()
function draw(dt) {
  now += dt; const R = ROUTES[route], wide = cam.aspect > 1; for (const m of car.children) if (m.renderOrder === 3) m.visible = !(cab && state !== 'menu' && S.phase === 'drive') // kabinada oyna xiralashtirmasin
  const i0 = Math.floor((S.d - 45) / LEN), i1 = Math.floor((S.d + (R.metro && !R.up ? 195 : TEL && R.up ? 205 : VIEW)) / LEN); for (const [i, m] of S.chunks) if (i < i0 || i > i1) { scene.remove(m); S.chunks.delete(i) } for (let i = i0; i <= i1; i++) { let m = S.chunks.get(i); if (!m) { m = chunk(i); S.chunks.set(i, m) } m.position.z = S.d - i * LEN }
  const cur = CALM ? 0 : Math.sin(S.d * .0062) * .00042 * clamp((S.d - 60) / 120, 0, 1); bend.value.set(cur, 0)
  minora.visible = far.visible; minora.position.set(78, far.position.y, Math.max(-490, S.d - minoraD - 48))
  for (const p of S.props) {
    if (p.kind === 'odam') { const g = p.P.g, yu = p.on && !p.kut && Math.abs(p.x) < 17; g.position.set(p.x, Math.abs(p.x) > 13.2 ? .19 : .04, S.d - p.d - p.dz); g.rotation.set(0, -HP, 0); p.P.pose(now, yu ? 1 : 0, p.x * 4.6, 0, p.kut ? -.8 : 0); continue }
    if (p.kind === 'mashina') { for (const [m, x, y, z] of [[p.m, p.x, p.y, p.dz], [p.m2, p.x2, -p.y, -p.dz]]) { m.visible = !!p.told && Math.abs(x) < 74 && Math.abs(p.d - S.d) < 200; m.position.set(x, .185 * clamp((Math.abs(x) - 11.5) / 1.8, 0, 1), S.d - p.d - z); m.rotation.y = -y * HP } continue }
    if (p.make) { const on = Math.abs(p.d - S.d) < 520; if (on && !p.m) p.m = put(p.make()); if (p.m) { p.m.position.set(0, p.y, S.d - p.d); p.m.visible = on } continue } p.m.position.set(0, 0, S.d - p.d); p.m.visible = p.kind === 'light' ? p.red : p.kind !== 'chorsu' || Math.abs(p.d - S.d) < 640; if (p.g) { p.g.position.copy(p.m.position); p.g.visible = !p.red } }
  for (const c of S.cars) c.m.position.set(c.x, 0, S.d - c.d)
  const k = S.v / R.max, shakeY = CALM ? 0 : Math.sin(S.d * 2.1) * .012 * k; S.sway = damp(S.sway, cur * 30, 3, dt); train.forEach((c, i) => c.position.set(X, i ? 0 : shakeY, i * 19.5)); for (const w of car.userData.wheels) w.rotation.x = -S.d / .5 * (w.rotation.y ? -1 : 1); car.rotation.set(-S.a * .004, 0, S.sway + (CALM ? 0 : Math.sin(S.d * .5) * .006 * k))
  for (const d of doors) { const { z, q, s, w } = d.userData; if (s < 0) continue; if (R.metro) { d.position.z = z + q * S.open * .6; d.position.x = C.W / 2 - .005 + S.open * .035 } else { d.rotation.y = -q * S.open * 1.35; d.position.z = z + q * S.open * w * .42; d.position.x = C.W / 2 - .005 - S.open * .12 } }
  for (const p of S.pax) {
    const m = p.m
    if (p.st === 'wait') m.position.set(p.x, SIDE, S.d - p.d + p.z), m.rotation.set(0, -HP - .3 + Math.sin(now * .35 + p.ph) * .3, 0), p.P.pose(now, 0, 0, p.w === 1 && !p.P.s ? 1 : 0)
    if (p.st === 'move') { p.t += dt * 1.5; const n = Math.min(2.999, p.t), i = n | 0, f = n - i, A = i ? p.path[i - 1] : [p.from.x, p.from.y, p.from.z], B = p.path[i]; p.P.pose(now, 1, p.t * 6.4); m.position.set(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f); m.rotation.set(0, Math.atan2(B[0] - A[0], B[2] - A[2]), 0); if (p.t >= 3) { p.st = p.then; if (YOM && !R.metro && p.st === 'gone') SOY(p.P); p.z = m.position.z; p.x = m.position.x; p.d = S.d } }
    if (p.st === 'in') { const c = seatOf(p.seat); if (p.talk > 0) p.talk -= dt; p.P.pose(now, 0, 0, 0, p.talk > 0 ? .5 : 0, p.seat % 3 !== 1 ? 1 : 0); m.position.set(X + c.x, FZ(c.z) + shakeY, c.z); m.rotation.set(S.a * .035, HP * (p.seat % 2 ? 1 : -1) + Math.sin(now * .4 + p.ph) * .3, S.sway * 1.5 + Math.sin(now * 1.3 + p.ph) * .025) }
    if (p.st === 'gone') { p.x += dt * .15; p.z += dt * 1.1; p.P.pose(now, 1, now * 5 + p.ph); m.position.set(p.x, SIDE, S.d - p.d + p.z); m.rotation.set(0, .1, 0) }
  }
  crowd(dt); ends()
  vaqt.value = now % 1610; if (YOM) { const u = yom.userData.u; u.uYol.value = S.d; u.uTez.value = state === 'run' ? S.v : 0; for (const g of car.userData.art) g.rotation.z = Math.sign(g.userData.a) * 1.2 * surish(vaqt.value) } if (state === 'run') snd.yomgir(YOM ? cab || salon ? .03 : .055 : 0)
  // kamera: menyuda yondan, yo'lda orqadan, bekatda yo'lovchilar tomondan
  const stopView = state !== 'menu' && S.phase !== 'drive'; let kf = 2.4
  if (state === 'menu') { v1.set(X + (wide ? 5.6 : 5.4), 1.75, wide ? -14.5 : -18); v2.set(X + (wide ? 2.4 : .4), wide ? 2 : .9, -2); kf = 9 }
  else if (salon) { const z = (R.metro ? -HALF + 2.75 : -HALF + 2.3); v1.set(X, FL + 1.62 + shakeY * .5, z); v2.set(X + (stopView ? .5 : .05) + S.sway * 4, FL + 1.18, z + 6); kf = 40 }
  else if (cab && !stopView) { v1.set(X - .3, FL + 1.32 + shakeY * .6, -HALF + .98); v2.set(X - .25 + S.sway * 10, FL + 1.12, -HALF - 22); kf = 40 }
  else if (stopView && !CALM && !R.metro && S.phase === 'board' && (S.kur = (S.kur || 0) + dt) < 4.5 && (kq = S.stops.find(s => Math.abs(s.d - S.d) < 4 && (s.name === 'Chorsu' || joy(s.name))))) { if (kq.name === 'Chorsu') { v1.set(wide ? 9 : 4, wide ? 12 : 17, wide ? 44 : 56); v2.set(wide ? 40 : 45, wide ? 5 : 6, -30) } else { const [a, b] = KADR[joy(kq.name)[0]]; v2.set(...b); v1.set(...a); if (!wide) { v1.x = Math.max(1, b[0] + (a[0] - b[0]) * 1.25); v1.z = b[2] + (a[2] - b[2]) * 1.25; v1.y = a[1] + 3 } } kf = 1.7 } // avval bekat atrofi ko'rinadi
  else if (stopView) { if (S.phase !== 'board') S.kur = 0; v1.set(X + C.W / 2 + (R.metro ? 2.1 : 3.4), SIDE + 1.95, C.doors[1] + (wide ? 8 : 9.5)); v2.set(X + 1.1, SIDE + (wide ? 1.35 : .85), C.doors[1] - 2); kf = 2.2 }
  else if (R.metro) { v1.set(0, 3.1, -HALF + 7); v2.set(X - 1.3, 1.9, -HALF - 9) }
  else { v1.set(X + (R.rails ? .75 : -2.9), 4.4, HALF + (wide ? 6.8 : 9.5)); v2.set(X - .3, wide ? 1.5 : 1, -9) }
  const kk = snap ? 1 : 1 - Math.exp(-kf * dt); snap = false; cp.lerp(v1, kk); cl.lerp(v2, kk); cam.position.copy(cp); cam.lookAt(cl); if (YOM) yom.userData.u.kam.value.copy(cp); if (oyna) oyna.visible = cab && !stopView && state !== 'menu'; sky.position.copy(cam.position); renderer.render(scene, cam)
}
let dach, pult
// haydovchi grafigi: soat, keyingi bekatga kelish (yoki jo'nash) vaqti va farq
function grafYoz() { const e = $('graf'), k = S.reja?.[S.at]; if (!k) { e.hidden = true; return } const y = S.phase === 'drive', p = y ? k.kel : k.ket, q = y ? Math.max(0, -err()) / (ROUTES[route].max * .62) * REYS / 60 : 0, s = (S.soat + q - p) * 60, t = `${soatY(S.soat)}  ·  ${y ? 'kelish' : 'jo‘nash'} ${soatY(p)}` + (y ? `  ·  ${farq(s)}` : ''); e.hidden = false; if (e.textContent !== t) e.textContent = t; e.className = !y || s < 35 && s > -75 ? '' : s > 0 ? 'kech' : 'erta' }
// yo'l varaqasi (pauzada): bekat, grafik bo'yicha, haqiqatda
function varaqa() { const B = $('pGraf'); B.hidden = !(davom === 'run' && S?.reja); if (B.hidden) return; $('pGrafT').replaceChildren(...S.stops.slice(S.bosh || 0).map((s, n) => { const i = n + (S.bosh || 0), tr = document.createElement('tr'), k = S.reja[i], h = S.kelgan[i]; for (const x of [s.name, soatY(n ? k.kel : k.ket), n ? h ? soatY(h) : i === S.at ? '…' : '' : 'bosh']) { const d = document.createElement('td'); d.textContent = x; tr.append(d) } if (i === S.at) tr.className = 'hoz'; return tr })) }
function hud() {
  const R = ROUTES[route], e = -err(), t = S.phase === 'drive' ? target() : S.stops[S.at + 1] || target(); $('next').textContent = t.name; $('info').textContent = S.phase === 'drive' ? `${e > .5 ? Math.round(e) + ' m' : e < -1.2 ? 'biroz o‘tdik' : 'shu yerda'}${cab && PULT[R.car || route] ? ` · ${Math.round(S.v * 3.6)} km/soat` : ''}` : 'Keyingi bekat'; $('mood').style.transform = `scaleX(${S.mood / 100})`
  const d = $('door'), open = canOpen(), rdy = S.phase === 'ready'; d.disabled = !open && !rdy; d.textContent = rdy ? 'Eshikni yopish' : open ? 'Eshikni ochish' : S.phase === 'board' ? 'Odamlar chiqyapti' : 'Eshik'; $('hud').classList.toggle('bekatda', S.phase !== 'drive'); for (const n of ['gas', 'brake']) $(n).classList.toggle('on', !!keys[n]); if (dastaBor()) dastaKor(); $('bell').hidden = !($('tush').hidden = !tushsaBoladi()); { const L = !$('tush').hidden && ROUTES[route].metro ? otishi(target().name) : []; for (const [i, n] of ['otish', 'otish2'].entries()) { const o = L[i], b = $(n); b.hidden = !o; if (o) { const t = `${YOLNOM[o[0]]} yo‘liga o‘tish`; if (b.textContent !== t) b.textContent = t } } } safYoz(); grafYoz()
  const lim = S.phase !== 'drive' ? 0 : e < 130 ? 40 : 70; (dach ||= new Dachchik($('dach'))).chiz(R.car || route, S.v * 3.6, { lim, gaz: keys.gas && S.phase === 'drive', tormoz: keys.brake, eshik: S.open })
  const pb = cab && S.phase === 'drive' && !!PULT[R.car || route], pc = $('pult'), hd = $('hud'); if (pc.hidden === pb) { pc.hidden = !pb; hd.classList.toggle('pultda', pb) }
  if (pb) { pult ||= new Pult(pc); const q = n => $(n).getBoundingClientRect(); const cq = q('ctrl'), ds = dastaBor(); const oq = q('mid'); pult.joyla(innerWidth, innerHeight, cq, ds && innerWidth > innerHeight ? { left: oq.left - 46, right: oq.right } : oq, ds ? { left: cq.left, right: cq.left - 12 } : q('brake'), q(ds ? 'dasta' : 'gas').left, R.car || route); hd.style.setProperty('--pult', innerHeight - pult.t0 + 'px'); pult.chiz({ v: S.v * 3.6, gaz: keys.gas, tormoz: keys.brake, eshik: S.open, lim, tur: R.car || route }) }
}
// menyu foni: o'yinning o'zidan olingan kadrlar sekin almashadi. Qolgan rasmlar menyu ochilgandan keyin yuklanadi; fon turganda 3D chizilmaydi
const FON = ['brod', 'chorsu', 'kuz']; let fonN = 0, fonT = 0, isit = 0
function fonAlmash() { clearTimeout(fonT); if ($('fon').hidden) return; fonT = setTimeout(() => { const n = (fonN + 1) % FON.length, F = $('fon'); let p = F.children[n]; const al = () => { if (F.hidden) return; fonN = n; F.querySelectorAll('img').forEach(i => i.classList.toggle('on', i.parentNode === p)); fonAlmash() }; if (!p) { p = document.createElement('picture'); const a = document.createElement('source'), b = document.createElement('img'); a.media = '(orientation:landscape)'; a.srcset = `fon-${FON[n]}-h.webp`; b.alt = ''; b.onload = () => { b.onload = null; setTimeout(al, 60) }; p.append(a, b); F.append(p); b.src = `fon-${FON[n]}-v.webp` } else al() }, 8000) }
function show(id) { $('fon').hidden = id !== 'menu' && id !== 'lines'; fonAlmash(); for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; $('hud').hidden = state !== 'run'; $('shud').hidden = state !== 'shahar'; if (state === 'shahar') { $('chap').append($('say')); $('shud').querySelector('.foot').prepend($('note')) } else $('hud').querySelector('.foot').prepend($('say'), $('note')) }
const havo = () => { const B = (id, b, a, c) => { $(id).lastChild.textContent = b ? c : a; $(id).setAttribute('aria-pressed', b); $(id).classList.toggle('on', b) }; B('havo', !!save.yomgir, 'Ochiq', 'Yomg‘ir'); B('vaqt', !!save.kech, 'Kunduz', 'Kechqurun') }
function menu() { setTimeout(() => hisob?.menyuda()); if (shahar?.P) shahar.yop(); if (shahar) shahar.kutgan = null; yolL = []; qaytish = null; havo(); state = 'menu'; snd.stop(); newRun('ktm'); S.doorsOpen = true; S.open = 1; S.phase = 'idle'; $('say').hidden = true; show('menu')
  menyuT() }
// bosh menyu: bitta asosiy tugma (qaytgan o'yinchi to'g'ri shaharga kiradi), birga o'ynash va reyslar; suratlar o'yindagi modellardan olingan
let birgaK = 0; const kirShahar = () => { tanla(); if (save.kim != null) kimBosh() }
function menyuT() {
  birgaK = 0; const el = (t, k, m) => { const e = document.createElement(t); if (k) e.className = k; if (m) e.textContent = m; return e }, tug = (id, k, f, ...b) => { const e = el('button', k); e.type = 'button'; e.id = 'go-' + id; e.onclick = f; e.append(...b); return e }, eski = save.kim != null, t = Math.floor(save.soat ?? 600)
  const bosh = tug('sayr', 'mBosh', kirShahar, el('strong', '', eski ? 'Davom etish' : 'O‘yinni boshlash'), el('span', '', eski ? `${[save.ism, som(save.pul || 0)].filter(Boolean).join(', ')}` : 'Haydang, yordam bering, pul ishlang'), ...eski ? [el('em', '', `Joylar ${(save.joylar || []).length}/${JOYLAR.length}, soat ${soatY(t)}`)] : [])
  const br = tug('birga', 'mBirga', () => { birgaK = 1; kirShahar() }, el('strong', '', xonaKodi() ? 'Do‘stingiz kutyapti' : 'Birga o‘ynash'), el('span', '', xonaKodi() ? 'Uning xonasiga kirish' : 'Do‘stlar bilan bir shaharda')); br.hidden = true; server().then(u => { br.hidden = !u })
  const reys = [['tramlar', 'tram', 'Tramvay', '7 ta yo‘l', () => lines(1)], ['trollar', 'trol', 'Trolleybus', '2 ta yo‘l', () => lines(2)], ['bus', 'bus', 'Avtobus', '', () => enter('bus')], ['yollar', 'metro', 'Metro', '5 ta yo‘l', () => lines()], ['tram', 'retro', 'Retro reys', '', () => enter('tram')]].map(([id, r, nom, izoh, f]) => { const i = el('img'); i.src = `menyu-${r}.webp`; i.alt = ''; i.decoding = 'async'; return tug(id, 'mReys ' + id, f, i, el('strong', '', nom), el('span', '', izoh || (save.best[id] ? `Kayfiyat ${save.best[id]}%` : `${ROUTES[id].stops.length} ta bekat`))) })
  const A = el('div', 'mA'), R = el('div', 'mR'); A.append(bosh, br); R.append(...reys); $('tickets').replaceChildren(A, el('h2', '', 'Reysga chiqish'), R); $('qahr').hidden = !eski
}
function lines(t) { show('lines'); $('lT').textContent = t === 2 ? 'Trolleybuslar' : t ? 'Tramvaylar' : 'Metro yo‘llari'; $('lS').style.display = t ? 'none' : ''; $('lines').classList.toggle('ochiq', !!t); fill('lineList', t ? (t === 2 ? ['trol', 'ziu'] : NAV).map(n => [n, ROUTES[n]]) : Object.entries(ROUTES).filter(([, r]) => r.metro)) }
function fill(box, list) {
  $(box).replaceChildren(...list.map(([id, r]) => { const b = document.createElement('button'), n = document.createElement('strong'), s = document.createElement('span'), e = document.createElement('em'); b.type = 'button'; b.id = 'go-' + id; b.className = 'ticket ' + id; n.textContent = r.name; s.textContent = r.metro ? `${r.sub}. ${r.stops[0]} – ${r.stops.at(-1)}` : r.sub; e.textContent = r.note || (save.best[id] ? `Eng yaxshi kayfiyat: ${save.best[id]}%` : `${r.stops.length} ta bekat`); b.append(n, s, e); b.onclick = () => id === 'sayr' ? tanla() : id === 'yollar' ? lines() : id === 'tramlar' ? lines(1) : id === 'trollar' ? lines(2) : enter(id); return b })) }
// ---------------------------------------------------------------- Shahar bo'ylab erkin sayr (shahar.js)
let shahar, kimN = 0; const SENV = { top: '#3f7cc4', hor: '#dfe3e2', sun: '#fff0d2', dir: [-.56, .66, .42], si: 4.3, amb: 1.12, fog: '#ccd4d7', cl: .5, ex: .98 }, KENV = { top: '#131c4c', hor: '#6a5378', sun: '#aab0e6', dir: [-.5, .52, -.6], si: .62, amb: .8, fog: '#2f2c50', cl: .3, ex: 1.12 }
function shaharMuhit() {
  yengil(TEL); tozala(); YOM = !!save.yomgir; M.sath.visible = !YOM; const K = !!save.kech, e = K ? YOM ? HAVOTUN(KENV) : KENV : YOM ? HAVO(SENV) : SENV, u = sky.userData.u; u.top.value.set(e.top); u.hor.value.set(e.hor); u.sunC.value.set(e.nur || e.sun); u.sunD.value.set(...e.dir).normalize(); u.cl.value = e.cl; u.yor.value = K ? .3 : 1; u.yul.value = 0; minora.userData.tun.visible = K; kech.value.set(K ? 1 : 0, K ? 9 : 0); { const J = JOYLAR.find(j => j.id === 'sayil'); brod.value.set(J.X, J.Z, Math.cos(J.a), Math.sin(J.a)) } nurY.value.copy(u.sunD.value); const c = new T.Color(e.hor).lerp(new T.Color(e.sun), .25); nurR.value.set(c.r, c.g, c.b, YOM || K ? 0 : .7); scene.environment = envs['shahar' + YOM + K] ||= skyEnv(renderer, sky); u.yul.value = K && !YOM ? .8 : 0; scene.environmentIntensity = e.amb; sky.visible = far.visible = true; scene.fog.color.set(e.fog); scene.fog.near = YOM ? 28 : 60; scene.fog.far = YOM ? 330 : 620
  sun.color.set(e.sun); sun.intensity = e.si; sun.castShadow = daraja < 3; sun.target.position.set(0, 0, 0); sun.position.set(...e.dir).normalize().multiplyScalar(80); salonNur.visible = false; lamp.intensity = 0; renderer.toneMappingExposure = e.ex; bend.value.set(0, 0); hol.value = YOM ? 1 : 0; osmon.value.set(K ? '#2c2f55' : '#a9b2b7'); yom.visible = YOM; yom.userData.u.kuch.value = K ? .2 : .34; yom.userData.u.uTub.value = 0; yom.userData.u.uYol.value = 0; yom.userData.u.uTez.value = 0; chegara(9999, 1, -1, 1, 3); shomT = -1; shomYur()
}
// shom va tong: kunduzgi yorug'lik soat 17:30 dan asta so'nadi, 19:00 da tun boshlanadi; ertalab 6:00 dan 7:00 gacha ochiladi
const SHOM = { top: '#26305f', hor: '#c9805c', sun: '#ff9550', dir: [-.84, .2, .36], si: 1.05, amb: .5, fog: '#6a5a70', osmon: '#4a4866' }, SHOMY = { ...SHOM, top: '#2a3040', hor: '#4d5060', sun: '#8d90a0', si: .5, fog: '#3c4050' }, rA = new T.Color(), rB = new T.Color(); let shomT = -1, xira = 0
function shomYur() {
  if (save.kech) { xira = 1; return } const t = soatMos(), q = Math.max(clamp((t - 1050) / 90, 0, 1), clamp((420 - t) / 60, 0, 1)), f = q * q * (3 - 2 * q); xira = f; if (Math.abs(f - shomT) < .004) return; shomT = f
  const e = YOM ? HAVO(SENV) : SENV, s = YOM ? SHOMY : SHOM, u = sky.userData.u, R = (c, a, b) => c.copy(rA.set(a).lerp(rB.set(b), f)), L = (a, b) => a + (b - a) * f; R(u.top.value, e.top, s.top); R(u.hor.value, e.hor, s.hor); R(u.sunC.value, e.nur || e.sun, s.sun); u.sunD.value.set(...e.dir.map((a, i) => L(a, s.dir[i]))).normalize(); u.yor.value = L(1, .5); nurY.value.copy(u.sunD.value); R(scene.fog.color, e.fog, s.fog); R(osmon.value, '#a9b2b7', s.osmon)
  const c = new T.Color().copy(u.hor.value).lerp(u.sunC.value, .25); nurR.value.set(c.r, c.g, c.b, YOM ? 0 : .7); R(sun.color, e.sun, s.sun); sun.intensity = L(e.si, s.si); sun.position.copy(u.sunD.value).multiplyScalar(80).add(sun.target.position); scene.environmentIntensity = L(e.amb, s.amb)
}
// kunduz va kechki shahar: joyidan qo'zg'almay almashadi
function kechQil(v = !save.kech) { save.kech = v ? 1 : 0; soatMos(); store(); if (shahar?.P) { shaharMuhit(); shahar.tunKor() } }
function shaharOch(joy) { shahar ||= new Shahar({ keys, dasta: dastaShahar, obnur: obnur.value, scene, cam, sun, lamp, uxladi: () => { const t = soatMos(), tong = t >= 1080 || t < 420; if (tong) { if (save.kech) kechQil(false); save.soat = 420 } else { save.soat = Math.min(1139, t + 120) } return tong }, tun: () => !!save.kech, xira: () => xira > .5, shom: shomYur, soat: () => save.soat ?? soatMos(), soatYur(d) { const a = soatMos(); let t = a + d; if (t >= 1415 || t > 60 && t < 330) { t = 360; note('Oxirgi vagonlar depoga ketdi. Yangi kun boshlandi', 6) } save.soat = t; const k = t >= 1140 || t < 360; if (k !== !!save.kech) { const s = t; shahar.qora(() => { save.soat = s; kechQil(k); save.soat = s; note(k ? 'Kech kirdi, chiroqlar yondi' : 'Tong otdi', 4) }) } }, tunQil: kechQil, sky, far, minora, person, letGo, SOY, snd, carOf, save, store, TEL, CALM, uzoqlik: () => UZOQ[daraja], sedan: n => buildSedan(n, 2), isit: m => { scene.add(m); renderer.compileAsync(m, cam, scene).catch(() => { }); m.removeFromParent() }, yom: () => YOM, faol: () => state === 'shahar', pauza: pause, note, say(k, t) { $('who').textContent = k; $('line').textContent = t; $('say').hidden = false }, surat(p, q, w, h) { const e = [cam.position.clone(), cam.quaternion.clone(), cam.aspect, renderer.getPixelRatio()], z = renderer.getSize(new T.Vector2()); renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.set(...p); cam.lookAt(...q); shahar.atrof(cam); const v = shahar.P.g.visible; shahar.P.g.visible = false; renderer.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(renderer.domElement, 0, 0); shahar.P.g.visible = v; renderer.setPixelRatio(e[3]); renderer.setSize(z.x, z.y, false); cam.aspect = e[2]; cam.updateProjectionMatrix(); cam.position.copy(e[0]); cam.quaternion.copy(e[1]); return c }, metroYol: { ozb: ROUTES.ozb.stops, qizil: ROUTES.qizil.stops, yashil: ROUTES.yashil.stops, sergeli: ROUTES.sergeli.stops }, metro(id, nom) { shahar.qora(() => { yolL = shahar.yolga(); qaytish = nom; enter(yolL[0]?.dan === nom ? yolL[0].r : id === 'metro' || id === 'dostlik' ? 'ozb' : id, nom, yolL[0]?.dan === nom && yolL[0].ga) }) } }); shaharMuhit(); shahar.och(QAHRAMON[kimN][0], joy); $('say').hidden = true; $('note').textContent = ''; noteT = 0 }
function tanla() { snd.stop(); kimN = Math.max(0, QAHRAMON.findIndex(q => q[0] === save.kim)); state = 'kim'; shaharOch(); show('kim'); kimYoz() }
function kimYoz() { const q = QAHRAMON[kimN]; $('kimI').placeholder = q[1]; if (document.activeElement !== $('kimI')) $('kimI').value = save.ism || ''; $('kimN').textContent = q[1]; $('kimT').textContent = q[2]; $('kimS').textContent = `${kimN + 1}/${QAHRAMON.length}` }
function kimSur(d) { if (state !== 'kim') return; kimN = (kimN + d + QAHRAMON.length) % QAHRAMON.length; shahar.kimni(QAHRAMON[kimN][0]); kimYoz() }
function kimBosh() { if (state !== 'kim') return; save.kim = QAHRAMON[kimN][0]; save.ism = tozaIsm($('kimI').value) || undefined; $('kimI').blur(); store(); state = 'shahar'; snd.start('shahar'); shahar.yaw = 2.35 + Math.PI; shahar.men.a = 2.35; shahar.sek = 0; const J = save.turgan; if (J) { shahar.yop(); shaharOch({ x: J[0], z: J[1], a: J[2] }); shahar.joyla_() } show(null); note(J ? `To‘xtagan joyingizdasiz: ${shahar.bekNom({ x: J[0], z: J[1] })}` : TEL ? 'Chapdagi doira bilan yuring, ekranni surib atrofga qarang' : 'WASD bilan yuring, sichqoncha bilan atrofga qarang, E – amal', 7); if (birgaK) { birgaK = 0; server().then(u => { if (u && state === 'shahar') shahar.br.oyna() }) } }
const kimKey = e => { if (e.target === $('kimI')) { if (e.code === 'Enter') kimBosh(); return } if (e.code === 'ArrowLeft') kimSur(-1); else if (e.code === 'ArrowRight') kimSur(1); else if (e.code === 'Escape') menu() }
const bekatJoy = nom => METROLAR.find(b => b.nom === nom)
// metro bekatidan shaharga, o'sha bekatning eshigi oldiga
let chetN = 0
const qoraga = f => { leaving = 1; $('fade').className = 'on'; setTimeout(() => { leaving = 0; $('fade').className = ''; f() }, CALM ? 0 : 380) }
// boshqa reyslar (tramvay, avtobus, trolleybus) shahardagi o'sha bekatga, xaritadan tashqaridagilari eng yaqin joyga chiqaradi
function shaharga(nom) {
  const R = ROUTES[route], M = R.metro && bekatJoy(nom), [id, chet] = joyi(nom), J = JOYLAR.find(j => j.id === id), tur = R.metro ? 'avtobus' : R.rails ? 'tram' : R.sim ? 'trolleybus' : 'avtobus'
  kimN = Math.max(0, QAHRAMON.findIndex(q => q[0] === save.kim)); qaytish = null; chetN = 0; state = 'shahar'; const kut = shahar?.kutgan; shaharOch(M ? { ...M.chiq } : sh => { const b = sh.ul.bekat(tur, { x: J.cx, z: J.cz }); return { x: b.x, z: b.z, a: b.e.h } }); shahar.joyla_(); snd.start('shahar'); show(null); if (kut) shahar.nishon = kut; yolL = []
  note(chet && !M ? `${nom} xaritadan tashqarida. Avtobus sizni shu yergacha olib keldi: ${J.nom}` : R.metro ? `${nom} bekatidan chiqdingiz` : `${nom} bekatida tushdingiz`, 7); shahar.ul.tushdi()
}
// pauzadagi "Shaharga qaytish": yo'lda o'tilgan, shaharda eshigi bor oxirgi bekat
function chiqish() { if (!qaytish) return menu(); let j = qaytish; if (ROUTES[route].metro) for (let i = S.bosh || 0; i <= S.at - (S.phase === 'drive' ? 1 : 0); i++) if (bekatJoy(S.stops[i].name)) j = S.stops[i].name; shaharga(j) }
// bekatda tushish: eshik ochiq paytda, istalgan bekatda
const tushsaBoladi = () => (state === 'end' || state === 'run' && (S.phase === 'board' || S.phase === 'ready'))
function tushish() { if (!tushsaBoladi() || leaving) return; const nom = target().name; if (!ROUTES[route].metro || chetN) return qoraga(() => shaharga(nom)); const up = !!ROUTES[route].up; tushdi = nom; lobby ||= new Lobby(hallEnv(renderer)); lobby.open(nom, up, true); keys.gas = keys.brake = false; $('say').hidden = true; $('note').textContent = ''; state = 'kirish'; snd.start('metro'); show('kirish'); $('kNom').textContent = nom + ' bekati'; $('yonal').hidden = true; lobbyHint() }
// shahar xaritasidan tashqaridagi bekat: ko'chasi yo'q, qaytish poyezdi taklif qilinadi
function chetda(nom) { chetN = 1; state = 'end'; snd.stop(); $('eTitle').textContent = nom; $('eText').textContent = 'Bu bekat shahar xaritasidan tashqarida. Qaytish poyezdiga o‘tirsangiz yoki avtobusda shaharga borsangiz bo‘ladi.'; natija(); $('eTush').hidden = false; $('eTush').textContent = 'Avtobusda shaharga'; $('toMenu').textContent = 'Menyu'; $('again').textContent = 'Qaytish poyezdi'; $('again').onclick = () => { const n = S.stops.length, k = n - 1 - S.at; k === n - 1 ? begin(route) : begin(teskari(route), k) }; show('end') }
function sayr(dt) {
  now += dt; vaqt.value = now % 1610; if (state === 'kim') shahar.tanlov(dt, cam.aspect > 1); else shahar.kadr(dt); if (state !== 'kim' && state !== 'shahar') return
  if (noteT > 0 && (noteT -= dt) <= 0) $('note').textContent = ''; if (YOM) { yom.visible = !shahar.sal?.ichi; yom.userData.u.kam.value.copy(cam.position); if (state === 'shahar') snd.yomgir(.05) } soyaKadr(1); renderer.render(scene, cam)
}
$('kimC').onclick = () => kimSur(-1); $('kimO').onclick = () => kimSur(1); $('kimB').onclick = kimBosh; $('kimM').onclick = () => menu(); $('qahr').onclick = () => tanla()
// kirish zali: karta, turniket, eskalator, keyin reys
let lobby, goId, goAt = 0, tushdi = null, leaving = 0
let yolL = [] // shaharda tuzilgan ulanma yo'lning metro qismi: [{r, dan, ga}]
const buyoq = (id, i, ga) => { const k = ga ? ROUTES[id].stops.indexOf(ga) : -1, n = ROUTES[id].stops.length - 1; return i === n || k >= 0 && k < i ? [teskari(id), n - i] : [id, i] }
// shu bekatdan yer ostida boshqa yo'lga o'tish
const otishi = nom => { const r = (r => r === 'metro' || r === 'dostlik' ? 'ozb' : r)(route.replace('~', '')), L = []; for (const [a, p, b, q] of OTISH) { if (a === r && p === nom) L.push([b, q]); if (b === r && q === nom) L.push([a, p]) } return L }
const YOLNOM = { ozb: 'O‘zbekiston', qizil: 'Chilonzor', yashil: 'Yunusobod', halqa: 'Halqa', sergeli: 'Sergeli' }
function otish(k = 0) { const o = tushsaBoladi() && !leaving && otishi(target().name)[k]; if (!o) return; const l = yolL.find(l => l.r === o[0] && l.dan === o[1]); [goId, goAt] = buyoq(o[0], ROUTES[o[0]].stops.indexOf(o[1]), l?.ga); tushdi = null; lobby ||= new Lobby(hallEnv(renderer)); lobby.open(o[1], !!ROUTES[o[0]].up); lobby.tranzit(); keys.gas = keys.brake = false; keys.n = 0; $('say').hidden = true; $('note').textContent = ''; state = 'kirish'; snd.start('metro'); show('kirish'); $('kNom').textContent = `${YOLNOM[o[0]]} yo‘li, ${o[1]}`; $('yonal').hidden = !goAt; $('karta').hidden = true; tomon() ; lobbyHint() }
// yo'lda: qayerda tushish yoki o'tish kerakligi
function safYoz() { const e = $('saf'), l = qaytish && yolL.find(l => l.r === route.replace('~', '')); let t = ''; if (l) { const i = S.stops.findIndex(q => q.name === l.ga), n = i - S.at, k = yolL[yolL.indexOf(l) + 1], ish = k ? `${YOLNOM[k.r]} yo‘liga o‘ting` : 'shaharga chiqing'; t = n > 0 ? `${l.ga}da ${ish} (${n} bekat)` : n === 0 ? S.phase === 'drive' ? `Keyingi bekatda ${ish}` : `Shu yerda ${ish}` : `${l.ga} o‘tib ketdi, orqaga qayting` } if (e.textContent !== t) e.textContent = t; e.hidden = !t }
function enter(id, nom, ga) {
  if (!ROUTES[id].metro) return begin(id); goAt = Math.max(0, ROUTES[id].stops.indexOf(nom)); if (ga || goAt === ROUTES[id].stops.length - 1) [id, goAt] = buyoq(id, goAt, ga); const R = ROUTES[id], B = R.stops[goAt]; tushdi = null; snd.start('metro'); goId = id; leaving = 0; lobby ||= new Lobby(hallEnv(renderer)); lobby.open(B, !!R.up); state = 'kirish'; show('kirish'); $('kNom').textContent = B + ' bekati'; $('fade').className = ''; $('yonal').hidden = !goAt; tomon(); lobbyHint()
}
// o'rtadagi bekatdan ikki tomonga ketsa bo'ladi
const tomon = () => { $('yonal').textContent = ROUTES[goId].stops.at(-1) + ' tomon' }, tomonAlmash = () => { if (state !== 'kirish' || tushdi) return; goAt = ROUTES[goId].stops.length - 1 - goAt; goId = teskari(goId); tomon(); snd.fx('chime') }
function lobbyHint() { const p = lobby.phase, up = !!ROUTES[tushdi ? route : goId].up; if (!tushdi && p === 'ride' && !lobby.otgan) $('yonal').hidden = true; $('kGap').textContent = p === 'qayt' ? `${lobby.stairs ? 'Zinadan' : 'Eskalatorda'} ${up ? 'pastga tushyapsiz' : 'yuqoriga chiqyapsiz'}` : p === 'och' ? 'Chiqish shu tomonda' : p === 'walk' || p === 'card' ? 'Turniketdan o‘tish uchun kartani tekkizing' : p === 'ride' ? lobby.stairs ? (ROUTES[goId].up ? 'Zinadan platformaga chiqyapsiz' : 'Zinadan platformaga tushyapsiz') : (ROUTES[goId].up ? 'Eskalator platformaga ko‘tarmoqda' : 'Eskalator platformaga tushirmoqda') : 'Yashil chiroq yondi, o‘ting'; $('karta').hidden = p !== 'walk' && p !== 'card'; $('karta').disabled = p !== 'card' }
function tapCard() { if (state === 'kirish' && lobby.touch()) { snd.fx('chime'); setTimeout(() => state === 'kirish' && snd.fx('door'), 320); lobbyHint() } }
function leave() { if (state !== 'kirish' || leaving) return; leaving = 1; $('fade').className = 'on'; setTimeout(() => { if (state === 'kirish') { const t = tushdi; tushdi = null; if (!t) begin(goId, goAt); else if (bekatJoy(t)) shaharga(t); else chetda(t) } leaving = 0; $('fade').className = '' }, CALM ? 0 : 380) }
function drawLobby(dt) { const p = lobby.phase, end = lobby.step(dt, CALM); if (p !== lobby.phase) { lobbyHint(); if (lobby.phase === 'ride') snd.fx('kelish') } bend.value.set(0, 0); lobby.cam.aspect = innerWidth / innerHeight; lobby.cam.fov = lobby.cam.aspect > 1 ? 58 : 72; lobby.cam.updateProjectionMatrix(); renderer.toneMappingExposure = .95; renderer.render(lobby.scene, lobby.cam); if (end) leave() }
function begin(id, k = 0) { chetN = 0; snd.start(ROUTES[id].metro ? 'metro' : id); newRun(id); S.at = S.bosh = k; S.reja = [...Array(k), ...grafik(S.soat, S.masofa, S.stops.length - k, ROUTES[id].max, !ROUTES[id].metro)]; S.d = target().d; state = 'run'; $('say').hidden = true; show(null); arrive(); note(YOM ? 'Yomg‘ir yog‘yapti. Yo‘l ho‘l, tormozni ertaroq bosing' : target().name + '. Yo‘lovchilar chiqyapti', 5) }
let davom = 'run', qaytish = null
function pause() { if (state !== 'run' && state !== 'shahar') return; davom = state; state = 'pause'; varaqa(); $('quit').textContent = qaytish ? 'Shaharga qaytish' : 'Menyu'; $('pMatn').textContent = davom === 'shahar' ? 'Klaviatura: WASD yurish, Shift yugurish, E amal, H signal, R radio, N kecha-kunduz, M xarita, T transport. Sichqoncha bilan atrofga qarang.' : 'Klaviatura: ↑ gaz, ↓ tormoz, Probel eshik, B signal, C kamera, E bekatda tushish.'; $('kechB').hidden = davom !== 'shahar'; $('kechB').textContent = save.kech ? 'Kunduzga o‘tish' : 'Kechqurunga o‘tish'; snd.stop(); keys.gas = keys.brake = false; keys.n = 0; $('mute').textContent = save.mute ? 'Ovozni yoqish' : 'Ovozni o‘chirish'; $('grafB').textContent = 'Grafika: ' + GRAF[grafTur()]; $('garB').hidden = davom !== 'shahar' || !!shahar?.tepada; show('pause'); $('resume').focus() }
function resume() { state = davom; if (state === 'shahar') { const v = shahar.men.tr; snd.start(!v ? 'shahar' : v.tur === 'tram' ? 'tatra' : v.tur === 'trolleybus' ? 'trol' : 'bus'); show(null); return document.activeElement?.blur() } snd.start(ROUTES[route].metro ? 'metro' : route); show(null); document.activeElement?.blur() }
for (const n of ['gas', 'brake']) { const b = $(n), set = v => { keys.n = 0; keys[n] = v; b.classList.toggle('on', v) }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); set(true) }); for (const u of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(u, () => set(false)); b.addEventListener('contextmenu', e => e.preventDefault()) }
// Tramvay va metro dastasi: yuqoriga 3 pog‘ona yurish, pastga 4 pog‘ona tormoz, qo‘yib yuborilsa joyida qoladi. Tatra T3 aslida ham pedalli, unda pedal qoladi
const TORMOZ = [0, 0, .27, .5, 1], dastaBor = () => !!ROUTES[route].metro || !!ROUTES[route].rails && !['tatra', 'kech'].includes(ROUTES[route].car), DNOM = { 3: 'Yurish 3', 2: 'Yurish 2', 1: 'Yurish 1', 0: 'Erkin', '-1': 'Tormoz 1', '-2': 'Tormoz 2', '-3': 'Tormoz 3', '-4': 'Keskin!' }
let dOxir
function dastaKor() { const n = keys.brake ? keys.n < 0 ? keys.n : -4 : keys.gas ? keys.n > 0 ? keys.n : 3 : 0; if (n === dOxir) return; dOxir = n; $('dBosh').style.transform = `translateY(${24 + (3 - n) * 18.8}px)`; $('dsNom').textContent = DNOM[n]; const d = $('dasta'); d.setAttribute('aria-valuenow', n); d.setAttribute('aria-valuetext', DNOM[n]) }
function dastaQoy(n) { if (state !== 'run' && state !== 'shahar') return; n = clamp(n, -4, 3) || 0; const eski = dOxir; keys.n = n; keys.gas = n > 0; keys.brake = n < 0; dastaKor(); if (n !== eski) { snd.fx('qadam', 1); navigator.vibrate?.(7) } }
// shaharda tramvay haydaganda shu dasta joystik o‘rniga o‘tadi
function dastaShahar(v) { const d = $('dasta'), j = $('joy'); if (v) { if (d.previousElementSibling !== j) j.after(d); dastaKor() } if (d.hidden === v) { d.hidden = !v; keys.n = 0; keys.gas = keys.brake = false } }
{ const d = $('dasta'), svg = d.querySelector('svg'); let ush = null; const y = e => { const r = svg.getBoundingClientRect(); dastaQoy(3 - Math.round(((e.clientY - r.top) / r.height * 180 - 24) / 18.8)) }
  d.addEventListener('pointerdown', e => { e.preventDefault(); d.setPointerCapture(ush = e.pointerId); y(e) }); d.addEventListener('pointermove', e => { if (e.pointerId === ush) y(e) }); for (const u of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(u, () => { ush = null }); d.addEventListener('contextmenu', e => e.preventDefault()) }
const KEY = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake' }
addEventListener('keydown', e => { if (state === 'kirish') { if (e.code === 'Escape') leave(); else if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); tapCard() } return } if (state === 'kim') return kimKey(e); if (e.code === 'Escape' || e.code === 'KeyP') return state === 'pause' ? resume() : pause(); if (state !== 'run') return; if (KEY[e.code]) { if (keys.n) keys.gas = keys.brake = false; keys.n = 0; keys[KEY[e.code]] = true; e.preventDefault() } else if (!e.repeat) { if (e.code === 'Space') { e.preventDefault(); door() } if (e.code === 'KeyB' || e.code === 'KeyH') bell(); if (e.code === 'KeyC') view(); if (e.code === 'KeyE') tushish() } })
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = false; if (e.code === 'Space' && state === 'run') e.preventDefault() })
const view = () => { if (cab) { cab = false; salon = true } else if (salon) salon = false; else cab = true; snap = true; $('camB').textContent = cab ? 'Salon' : salon ? 'Tashqari' : 'Kabina' }; let snap = false
$('grafB').onclick = () => { const r = { avto: 'tez', tez: 'chiroyli', chiroyli: 'avto' }[grafTur()]; save.sifat = { ...save.sifat, r }; store(); darajaQoy(r === 'tez' ? 2 : r === 'chiroyli' ? ENG : save.sifat.d ?? ENG); $('grafB').textContent = 'Grafika: ' + GRAF[r] }
$('havo').onclick = () => { save.yomgir = !save.yomgir; store(); menu() }; $('vaqt').onclick = () => { save.kech = save.kech ? 0 : 1; soatMos(); store(); havo() }; $('kechB').onclick = () => { shahar.qora(() => { kechQil(); resume() }) }; $('garB').onclick = () => { resume(); shahar.vz.garaj() }; $('karta').onclick = tapCard; $('otkaz').onclick = leave; $('door').onclick = door; $('bell').onclick = bell; $('camB').onclick = view; $('pauseB').onclick = pause; $('resume').onclick = resume; $('quit').onclick = chiqish; $('toMenu').onclick = () => { if (qaytish && $('eTush').hidden) return chiqish(); const { metro: m, rails: t } = ROUTES[route]; menu(); if (m || t && route !== 'tram') lines(t) }; $('back').onclick = () => show('menu'); $('otish').onclick = () => otish(); $('otish2').onclick = () => otish(1); $('tush').onclick = $('eTush').onclick = tushish; $('yonal').onclick = tomonAlmash; $('mute').onclick = () => { save.mute = !save.mute; store(); snd.mute(save.mute); $('mute').textContent = save.mute ? 'Ovozni yoqish' : 'Ovozni o‘chirish' }
document.addEventListener('visibilitychange', () => { if (state === 'kirish') document.hidden ? snd.stop() : snd.start('metro'); else if (document.hidden) pause() })
function size() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect > 1 ? 46 : 58; cam.updateProjectionMatrix() } addEventListener('resize', size)
function sekin(raw) {
  if (raw > .25 || state !== 'run' && state !== 'shahar' || grafTur() !== 'avto') return; if (dam > 0) { dam--; return } frames++; slow += raw; if (frames < 45) return
  const o = slow / frames; frames = slow = 0; const eski = daraja; if (o > .036 && daraja < 3) { darajaQoy(daraja + (o > .06 ? 2 : 1)); tez = 0 } else if (o < .0175 && daraja > ENG && !kotar) { if (++tez > 14) { kotar = 1; darajaQoy(daraja - 1) } } else tez = 0
  if (daraja !== eski) { save.sifat = { ...save.sifat, d: daraja }; store() }
}
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000, dt = clamp(raw, .001, .05); last = t; if (state === 'pause' || state === 'menu' && !$('fon').hidden && isit++ > 2) return; if (state === 'kirish') return drawLobby(dt); if (state === 'shahar' || state === 'kim') { sayr(dt); return sekin(raw) }
  if (state === 'run') { for (let i = 0; i < 2 && state === 'run'; i++) step(dt / 2); if (state === 'run') hud() } draw(dt)
  sekin(raw)
}
async function start(d) {
  try { await Promise.race([document.fonts.load('700 60px "PT Sans"'), new Promise(r => setTimeout(r, 2500))]) } catch { }
  makeMaterials(); far = buildFar().make(false); far.position.set(0, 0, -520); scene.add(far); { const k = buildMinora(); minora = k.make(false); const t = minora.userData.tun = k.tun.make(false); t.visible = false; minora.add(t) } scene.add(minora)
  size(); menu(); $('load').remove(); hisob = new Hisob({ olish: () => save, bosh: () => state === 'menu' }); const r = d?.run; if (!hisob.yopmi && r && ROUTES[r.id] && r.at > 0) { begin(r.id); S.at = clamp(r.at | 0, 0, S.stops.length - 1); S.d = target().d; S.mood = +r.mood || 80; S.served = r.served | 0; S.good = r.good | 0; arrive(); pause() }
  requestAnimationFrame(t => { last = t; frame(t) })
}
window.claude?.hot?.snapshot(() => state === 'run' || state === 'pause' ? { run: { id: route, at: Math.max(0, S.at - (S.phase === 'drive' ? 1 : 0)), mood: S.mood, served: S.served, good: S.good } } : {})
const boot = d => start(d).catch(e => { const l = $('load'); if (l) l.textContent = 'O‘yin ochilmadi: brauzeringiz WebGL’ni qo‘llamasligi mumkin.'; console.error(e) })
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data)
window.__ob = { get S() { return S }, get state() { return state }, get ovoz() { return snd.yoz }, get boz() { return snd.boz }, keys, step, draw, hud, door, bell, begin, err, view, renderer, people: peopleReady, enter, tapCard, get shahar() { return shahar }, sayr, tanla, kimBosh, kimSur, resume, pause, get lobby() { return lobby }, drawLobby } // sinov uchun
