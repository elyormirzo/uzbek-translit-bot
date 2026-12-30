# Toshkent Qalqoni

Toshkent ko‘chalaridagi real vaqtli strategiya (RTS). Brauzerda, telefonda va kompyuterda ishlaydi, yig‘ish (build) kerak emas.

    python3 -m http.server 8000        # loyiha ildizidan: http://localhost:8000/strategiya/
    node strategiya/sinov.mjs          # brauzersiz sinov: balans, yo‘l topish, obidalar himoyasi (yoki: sinov.mjs oson)

`game/` dagi fayllar faqat o‘qiladi, o‘zgartirilmaydi.

## Birinchi versiya

Chorsu atrofi (740 × 690 m), 4 bino (shtab, elektr stansiya, kazarma, zavod), 3 jangovar tur (raketachi askar, razvedka mashinasi, tank) va yuk mashinasi, bitta dushman bazasi, uch daraja, tuman, to‘rt joyni egallash, g‘alaba va mag‘lubiyat.

- Uchlik: askar > tank > razvedka > askar (`jang.js`: `QOSHIN.*.ust`).
- Pul: yuk mashinalari ombordan shtabga 120 so‘mlik yuk tashiydi. Chorsu +3, Eski Jo‘va +2 so‘m/s. Planetariy atrofni ochadi, sirk yonida qo‘shin tiklanadi.
- Elektr yetmasa, qurilish va ishlab chiqarish 0,4 tezlikda.
- Obida va masjidlar (`dunyo.js`: `HIMOYA`): qurib, kirib yoki ustidan otib bo‘lmaydi, zarar ko‘rmaydi. Qon yo‘q: askarlar tutun ichida olib chiqiladi.

## O‘z binolarimiz qiyofasi

Shtab: Buxoro Arki uslubidagi qo‘rg‘on-saroy. Elektr stansiya: Kalta Minor singari koshinli ikki minora. Kazarma: karvonsaroy. Zavod: gumbazli toqi. Hech biri aniq bir obidaning nusxasi emas va masjid emas: jangda buziladigan bino ibodatxonaga o‘xshamasin.

## Fayllar

- `dunyo.js`: maydon. Haqiqiy ko‘chalar (`tarmoq.js`), uylar (`binolar.js`), qatorlar (`reja.js`), 4 m li kataklar, yo‘l topish, bazalar, omborlar
- `jang.js`: qoidalar va narxlar (`BINO`, `QOSHIN`, `DARAJA`); `raqib.js`: dushmanni boshqaradigan kompyuter. Uchalasi 3D siz ishlaydi
- `pardoz.js`: rasmga yakuniy ishlov (HDR, burchak soyasi, porlash, rang); `effekt.js`: olov, tutun, kuyik va zanjir izlari. Kompyuter yoki telefon qiynalsa, avval burchak soyasi, keyin aniqlik o‘zi kamayadi
- `sahna.js`: kamera, tuman, effektlar; `shahar.js`: yer, ko‘p qavatli uylar, obidalar; `tabiat.js`: mahalla uylari, hovlilar va daraxtlar; `shakl.js`: qo‘shin va bino modellari; `memor.js`: milliy memorchilik bo‘laklari (peshtoq, gumbaz, burj, ravoq, girih koshin)
- `oyin.js`: boshqaruv, panel, kichik xarita; `ovoz.js`: tovushlar (WebAudio, yozuvsiz)

`shahar.js` (game) import qilinmaydi: u butun Tashkent Vibe’ni yuklab yuboradi. `JOYLAR` ning nomi va joylashuvi o‘sha `joylash()` dan olinadi.

## Mualliflar

- Xarita: © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (`tarmoq.js`, `binolar.js`, `xarita.webp`), masofalar 2,5 baravar qisqargan.
- three.js (MIT). Shahar, obida va transport: Tashkent Vibe (`game/README.md`).
- Tashkent Vibe’dagi Sketchfab modellari (CC BY 4.0) hozircha ishlatilmaydi: yo‘l chetidagi mashinalar koddan chizilgan turlar. Ro‘yxat `game/README.md` da va o‘yindagi “Mualliflar” bo‘limida. Modellardan biri qo‘shilsa, shu yerda ham yozilsin.
- Qo‘shin, binolar, tovush va musiqa shu o‘yin uchun yasalgan. Boshqa o‘yinlarning nomi, rasmi, ovozi yoki birliklari ishlatilmagan.
