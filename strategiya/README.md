# Tashkent Gates

Ishchi nom. Oldingi nomi: Toshkent Qalqoni.

Toshkent ko‘chalaridagi real vaqtli strategiya (RTS). Brauzerda, telefonda va kompyuterda ishlaydi, yig‘ish (build) kerak emas.

    python3 -m http.server 8000        # loyiha ildizidan: http://localhost:8000/strategiya/
    node strategiya/sinov.mjs          # (boshqa xarita: XARITA=labzak, samarqand, beshyogoch, qashqar yoki shimol)
                                       # brauzersiz sinov: balans, yo‘l topish, obidalar himoyasi (yoki: sinov.mjs oson)

`game/` dagi fayllar faqat o‘qiladi, o‘zgartirilmaydi.

## Birinchi versiya

Chorsu atrofi (740 × 690 m), 6 bino (shtab, elektr stansiya, kazarma, zavod, ombor, himoya minorasi), 4 jangovar tur (raketachi askar, razvedka mashinasi, tank, raketali mashina), yuk mashinasi va ta’mirchi, bitta dushman bazasi, uch daraja, tuman, to‘rt joyni egallash, g‘alaba va mag‘lubiyat.

- Uchlik: askar > tank > razvedka > askar (`jang.js`: `QOSHIN.*.ust`).
- Raketali mashina 86 m dan 4 ta raketa otadi (`yaylim`), 26 m dan yaqinga otolmaydi (`qurol.min`), binoga 2,1 baravar kuchli. Ombor talab qiladi.
- Himoya minorasi 60 m gacha otadi, elektr yetmasa sekinlashadi. Ta’mirchi (`ustachi`) texnika va binoni tuzatadi, to‘da bilan yuborilsa orqasidan yuradi. Ombor: har yuk +25% (ko‘pi bilan ikkitasi), yuk qabul qiladi.
- Robotlar minora, ombor, raketali mashina va ta’mirchini darajaga qarab quradi (`DARAJA`: `minora`, `ogir`).
- Pul: yuk mashinalari ombordan shtabga 120 so‘mlik yuk tashiydi. Chorsu +3, Eski Jo‘va +2 so‘m/s. Planetariy atrofni ochadi, sirk yonida qo‘shin tiklanadi.
- Elektr yetmasa, qurilish va ishlab chiqarish 0,4 tezlikda.
- Obida va masjidlar (`dunyo.js`: `HIMOYA`): qurib, kirib yoki ustidan otib bo‘lmaydi, zarar ko‘rmaydi. Qon yo‘q: askarlar tutun ichida olib chiqiladi.

## Mazmuni

Bosh g‘oya: shahar yengilsa ham qayta turadi. Temir to‘da eski Toshkentning o‘n ikki darvozasini egallagan, o‘yinchi Chorsudan boshlab ularni ozod qiladi. Yetti jang bor: Chorsu, Labzak, Samarqand, Beshyog‘och, Qashqar, Shimol va Boshliq (`dunyo.js`: `XARITA`, menyudan yoki `?xarita=samarqand` bilan tanlanadi).

Labzak jangi: Labzak darvozasi egasiga har 50 soniyada bir guruh askar (robotlarga 80 soniyada), Taxtapul darvozasi +3 so‘m/s beradi. Ikkalasi ham boshida robotlarniki. O‘yinchiga boshlang‘ich yordam: `YORDAM`.

Samarqand jangi: Samarqand darvozasi +4 so‘m/s, Kamolon darvozasi har 50 soniyada bir guruh askar beradi (nomi kamonsozlardan degan talqinga ishora). O‘yin ko‘chalari siyrak: Samarqand darvozasi Qoratosh ko‘chasiga, Kamolon Bunyodkor ko‘chasiga taxminan qo‘yilgan, haqiqiy o‘rni ko‘rgazma matnida.

Beshyog‘och jangi: Anhor (`dunyo.js`: `SUV`, `suv.js`) maydonni ikkiga bo‘ladi, undan faqat to‘rt ko‘prikdan o‘tiladi. Uchtasi haqiqiy katta ko‘chalarda, to‘rtinchisi o‘yin uchun kengaytirilgan mahalla yo‘li. Beshyog‘och darvozasi har 50 soniyada bir guruh askar, Qo‘ymas +4 so‘m/s beradi. Darvozalar o‘rni taxminiy: Beshyog‘och Furqat ko‘chasida, Qo‘ymas Anhorning chap qirg‘og‘ida, Islom Karimov ko‘chasida (haqiqiysi shimolroqda, Senat yaqinida).

Qashqar jangi: Qashqar darvozasidan vaqti-vaqti bilan tuyali karvon chiqadi (`dunyo.js`: `KARVON`, `jang.js`: `karvonYur`, `karvon.js`). Yonida qaysi tomon qo‘shini 3 soniya yolg‘iz tursa, karvon o‘sha tomon qo‘rg‘oniga buriladi va yetib borsa 400 so‘m beradi (robotlarga ancha kam). Karvonga o‘q uzilmaydi. Darvozalar o‘rni taxminiy: Qashqar Amir Temur shoh ko‘chasida, Qo‘qon Navoiy ko‘chasining janubida. Karvonlar aynan Qashqar darvozasidan kirgani manbada bor, Qo‘qon darvozasigacha yurishi o‘yin uchun o‘ylangan. Mustaqillik maydoni ataylab maydondan tashqarida qoldirilgan.

Boshliq jangi (yakuniy): Temir to‘da boshlig‘i, 36 metrli robot, teleminora yonida uxlab yotadi (`dunyo.js`: `BOSHLIQ`, `jang.js`: `boshYur`, `boshliq.js`). Vaqti kelganda yoki tegib ketilsa uyg‘onadi va ko‘cha bo‘ylab qo‘rg‘onga yuradi. Ko‘z nuri va tepishi tushadigan joy oldindan yerda qizil bo‘lib ko‘rinadi, qochsa bo‘ladi; nur himoyalangan joylarga tushmaydi. Chidami 2/3 va 1/3 ga kelganda tiz cho‘kadi, 14 soniya zarba ikki baravar. Yiqilsa g‘alaba. Besh Qozon yonida qo‘shin tiklanadi, teleminora esa uzoqni ko‘rsatadi.

Shimol jangi: Qorasaroy, Sag‘bon, Chig‘atoy va Ko‘kcha darvozalari robotlar shtabining qalqoniga quvvat beradi (`dunyo.js`: `QALQON`, `jang.js`: `qalqon`, `qalqon.js`). To‘rttalasi dushmanda bo‘lsa shtab zarar olmaydi, har olingan darvoza qalqonni zaiflashtiradi. Hazrati Imom va Eski Jo‘va himoyalangan: u yerga qurib ham, otib ham bo‘lmaydi. Qorasaroy darvozasi Qorasaroy ko‘chasida, Sag‘bon darvozasi Nurafshon halqasidan shimolda; Chig‘atoyning o‘rni taxminiy, Ko‘kcha esa maydonga sig‘ishi uchun haqiqiy joyidan shimoli-sharqqa surilgan. Mahalla ichidagi bir necha tor yo‘l texnika uchun kengaytirilgan.

Bosh ekran (`menyu.js`): tanlangan jangning darvozasi, qo‘shin, orqada teleminora va boshqa taniqli binolar, Temir to‘da boshlig‘i va u olib qo‘ygan darvoza kaliti. Joylashuvi haqiqiy emas, yig‘ma tasvir.

Qayta turish (`jang.js`: `QAYTA`): shtab birinchi marta qulasa, 3 daqiqa ichida xaroba yonida jangovar qo‘shin dushmansiz 10 soniya tursa, u yarim chidam bilan tiklanadi. Robotlar bazasiga qaytadi (`raqib.js`: `chekin`), shahar 2 guruh askar, egallangan har joy yana bittadan yuboradi. `sinov.mjs` bot necha marta tiklay olganini ko‘rsatadi (`qayta`).

Tarixiy gaplar manbasi (`voqea.js`):

- O‘n ikki darvoza (`darvoza.js`): o‘rinlari va nomlari [Gazeta.uz, 1](https://www.gazeta.uz/oz/2021/05/28/ancient-maps/), [2](https://www.gazeta.uz/oz/2021/06/12/ancient-gates/) (K. Fayzullayev, 1865–1866-yil xaritasi asosida); eshigi, xonalari, kalitlari, 1890-yilda buzilgani [Vikipediya](https://ru.wikipedia.org/wiki/Ворота_Ташкента); darvozaxona [uzbekistan.travel](https://uzbekistan.travel/uz/o/qadimiy-toshkentning-darvozasi/); surati saqlanmagani [mytashkent.uz, 2013](https://mytashkent.uz/2013/08/30/istoriya-o-gorodskih-vorotah/); 8 m gacha paxsa devor va Qashqar karvonlari [mytashkent.uz, 2024](https://mytashkent.uz/2024/06/09/starye-istorii-na-novyj-lad/). Modellar aniq nusxa emas, talqin: har darvozaning alohida belgisi (`r`) nomi yoki o‘rnidan olingan. Nomlarning kelib chiqishi (Kamolon, Sag‘bon, Chig‘atoy) bahsli.
- Eski nomlari, qo‘riqlanishi, kalitlari: D. Azimova, [Toshkent darvozalari](https://einfolib.uz/post/toshkent-darvozalari), Infolib 2021, №3 (Muhammad Solihning “Tarixi jadidayi Toshkand” asari asosida). Eshik yog‘ochi manbalarda turlicha: qarag‘ay yoki tog‘ archasi. Qangli nomini ba’zi manbalar Kamolonga, Muhammad Solih Beshyog‘ochga beradi. Maqoladagi eski suratlar qaysi darvoza ekani yozilmagan, shuning uchun ishlatilmadi.
- O‘n ikki soni va yulduzlar haqidagi taxmin: [Uzbekistan.travel](https://uzbekistan.travel/uz/o/qadimiy-toshkentning-darvozasi/). Kalit modeli (`menyu.js`) Infolib maqolasidagi oltin kalitlar suratiga qarab qo‘lda yasalgan, surat o‘yinga qo‘yilmagan.
- Darvozalar tartibi: [Toshkent shahar hokimiyati](https://tashkent.uz/en/projects/digital/10), [Gates of Tashkent](https://en.wikipedia.org/wiki/Gates_of_Tashkent). Chizmada faqat tartibi, aniq joyi emas.
- Loy jangi, 1365: [historyofwar.org](https://www.historyofwar.org/articles/battles_the_mire.html), [Wikipedia](https://en.wikipedia.org/wiki/Battle_of_Tashkent). Natijasi bahsli, shuning uchun “omadsizlik” deyilgan.
- Jaloliddin, 1221: [Battle of the Indus](https://en.wikipedia.org/wiki/Battle_of_the_Indus), [Iranica](https://iranicaonline.org/articles/jalal-al-din-kvarazmsahi-mengbirni).
- “Rosti rasti”: [Daryo](https://daryo.uz/VDDAkBJY). “Kuch adolatdadir” tarjimasi bahsli, ishlatilmagan.

## O‘z binolarimiz qiyofasi

Shtab: Buxoro Arki uslubidagi qo‘rg‘on-saroy. Elektr stansiya: Kalta Minor singari koshinli ikki minora. Kazarma: karvonsaroy. Zavod: gumbazli toqi. Ombor: tim (yopiq bozor) va yog‘och ayvon. Himoya minorasi: kungurali devor burji. Hech biri aniq bir obidaning nusxasi emas va masjid emas: jangda buziladigan bino ibodatxonaga o‘xshamasin.

## Fayllar

- `dunyo.js`: maydon. Haqiqiy ko‘chalar (`tarmoq.js`), uylar (`binolar.js`), qatorlar (`reja.js`), 4 m li kataklar, yo‘l topish, bazalar, omborlar
- `jang.js`: qoidalar va narxlar (`BINO`, `QOSHIN`, `DARAJA`); `raqib.js`: dushmanni boshqaradigan kompyuter. Uchalasi 3D siz ishlaydi
- `pardoz.js`: rasmga yakuniy ishlov (HDR, burchak soyasi, porlash, rang); `effekt.js`: olov, tutun, kuyik va zanjir izlari. Kompyuter yoki telefon qiynalsa, avval burchak soyasi, keyin aniqlik o‘zi kamayadi
- `sahna.js`: kamera, tuman, effektlar; `shahar.js`: yer, ko‘p qavatli uylar, obidalar; `tabiat.js`: mahalla uylari, hovlilar va daraxtlar; `shakl.js`: qo‘shin va bino modellari; `memor.js`: milliy memorchilik bo‘laklari (peshtoq, gumbaz, burj, ravoq, girih koshin)
- `darvoza.js`: 12 darvozaning tarixiy ma’lumoti; modellari `memor.js` dagi `darvozaYasa` da
- `oyin.js`: boshqaruv, panel, kichik xarita; `voqea.js`: kirish voqeasi va darvozalar chizmasi; `ovoz.js`: tovushlar (WebAudio, yozuvsiz)
- `mashq.js`: o‘rganish mashqi (11 qadam, Chorsu xaritasida, robotlar hujum qilmaydi); `qoida.js`: “Qoidalar” sahifasi, raqamlari `jang.js` dan olinadi

`shahar.js` (game) import qilinmaydi: u butun Tashkent Vibe’ni yuklab yuboradi. `JOYLAR` ning nomi va joylashuvi o‘sha `joylash()` dan olinadi.

## Mualliflar

- Xarita: © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (`tarmoq.js`, `binolar.js`, `xarita.webp`), masofalar 2,5 baravar qisqargan.
- three.js (MIT). Shahar, obida va transport: Tashkent Vibe (`game/README.md`).
- Tashkent Vibe’dagi Sketchfab modellari (CC BY 4.0) hozircha ishlatilmaydi: yo‘l chetidagi mashinalar koddan chizilgan turlar. Ro‘yxat `game/README.md` da va o‘yindagi “Mualliflar” bo‘limida. Modellardan biri qo‘shilsa, shu yerda ham yozilsin.
- Qo‘shin, binolar, tovush va musiqa shu o‘yin uchun yasalgan. Boshqa o‘yinlarning nomi, rasmi, ovozi yoki birliklari ishlatilmagan.

## Domenga qo‘yish

`node strategiya/sayt/yig.mjs <bo‘sh papka> tashkentgates.uz` tayyor sayt papkasini yig‘adi: o‘yin fayllari, shriftlar (Rubik va Unbounded, OFL), belgi, ulashish rasmi, `_headers` (Cloudflare Pages va Netlify) va `.htaccess` (oddiy hosting). Server dasturi kerak emas, papka sayt ildiziga qo‘yiladi. Domen almashsa, yangi nom bilan qayta yig‘iladi.

## Treyler

`treyler/`: bir daqiqalik reklama videosi manbasi. `sahnalar.js` 16 sahnani o‘yin dvigatelida kadrma-kadr chizadi, `suratga-ol.cjs` kadrlarni saqlaydi, `yozuv.html` matn qatlami, `musiqa.mjs` musiqa va tovushlarni hisoblab yasaydi (tayyor namunasiz). Hammasini ffmpeg birlashtiradi. Oxirgi kadrdagi mualliflar yozuvi (OpenStreetMap, Sketchfab CC BY 4.0) olib tashlanmasin.
