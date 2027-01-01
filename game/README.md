# Ikki o‘yin: “Tashkent Vibe” va “Qoch, Jasur!”

## Tashkent Vibe (`bekat.html`)

Avvalgi nomi “Oxirgi bekat”. Saqlangan yutuq yo‘qolmasligi uchun fayl nomi va xotira kalitlari (`oxirgi-bekat…`) eskicha qoldirilgan.

Yetti tramvay yo‘li (yashil, oq, sariq va krem 71-619, Vario LF, Tatra T6B5 kunduzi va kechqurun), alohida “Retro reys” (RVZ-6: qizil-sariq 2275, qarshidan ko‘k-oq 2277; `rvz.js`, suratlar uz-electro.narod.ru), sariq avtobus va metro (yer osti, yer usti) haydovchisi haqidagi sokin 3D o‘yin. Bekatda aniq to‘xtash, eshik ochish, yo‘lovchilar hikoyasi.

- `bekat.js`: yo‘nalishlar, haydash, bekatlar, ovoz, interfeys
- `real.js`: PBR materiallar, teksturalar, transport, ko‘cha va metro bekatlari (hammasi kodda yasaladi)
- `kirish.js`: metroga kirish zallari (oltita boshlang‘ich bekatning har biri suratiga qarab), turniket, eskalator, zina, platforma uchlaridagi devor bezaklari
- `atrof.js`: qolgan bekatlar atrofi (vokzal, sirk, Anhor, Muqimiy teatri, Traktor zavodi, xiyobon, planetariy, Minor masjidi, Teleminora, bozorlar, koshinli dahalar), gazeta.uz, mytashkent.uz, advantour.com va sputniknews.uz suratlariga qarab
- `chorsu.js`: Chorsu bozori (katta gumbaz, yettita kichik gumbaz, rastalar) va Ko‘kaldosh madrasasi, gazeta.uz, sputniknews.uz va advantour.com suratlariga qarab
- `tramvay.js`: 71-619, Vario LF va Tatra T6B5 tramvaylari, rang va shakli gazeta.uz, podrobno.uz, mytashkent.uz va sputniknews.uz suratlariga qarab. 9, 13 va 26-yo‘nalishlar 2013-yilgi sxemadan (mytashkent.uz)
- `metro-logo.png`: Toshkent metrosining rasmiy belgisi (poyezd va bekat ustunlarida). Ommaviy yoki tijoriy chiqarishdan oldin ruxsat kerak

Metrodan istalgan bekatda “Tushish” tugmasi (yoki E) bilan chiqsa bo‘ladi: eskalator, turniket, keyin shahardagi o‘sha bekatning eshigi. Shaharda 14 ta metro eshigi bor (`shahar.js` dagi `METROLAR`), har biri haqiqiy joyiga yaqin yo‘lakda; shahar xaritasidan tashqaridagi bekatlarda qaytish poyezdi taklif qilinadi. Poyezd kirilgan bekatdan boshlanadi va ikki tomonga ham yuradi (`yashil~` — `yashil` ning teskarisi).

`avtobus.js`: shahar avtobuslari. Oqimda yashil-oq Mercedes Conecto va O405, kichik Isuzu o‘rnida oq kichik avtobus va sariq Bohdan yuradi; MAN ham oz-ozdan uchraydi (bir vaqtda bittadan oshmaydi, 2009-yilgi ro‘yxatda u yo‘q). Yutong va oq-to‘q sariq avtobus chizilgan, lekin yo‘nalishlarda ishlatilmaydi. Ranglari kun.uz, spot.uz va gazeta.uz suratlariga qarab chizilgan. Shaharda bir vaqtda kompyuterda 24 tagacha, telefonda 11 tagacha mashina yuradi, shundan 9 va 4 tagachasi avtobus.

`marshrut.js`: 2009-yildagi 44 avtobus yo‘nalishi. Raqami, oxirgi bekatlari va avtobus turi [trans-uz.narod.ru](https://trans-uz.narod.ru/avtobus.html) ro‘yxatidan (tuzuvchi Dmitriy Repin). Manbada oraliq ko‘chalar va qatnov soatlari yo‘q: o‘yinda oxirgi bekatlar orasidagi eng qisqa yo‘l olinadi, xaritadan tashqaridagi bekat o‘sha tomonga chiqadigan ko‘cha bilan almashtiriladi.

`salon.js`: avtobus ichi. Bekatda “Avtobusga chiqish” bosilsa, qahramon yo‘lovchi bo‘lib o‘tiradi (1 000 so‘m, puli yo‘q bo‘lsa tekin), ichkaridan yoki tashqaridan qaraydi va bekatda yoki, bekat uzoq bo‘lsa, yo‘l chetida tushadi. Bekatda kutib turilsa, shu yerdan o‘tadigan avtobus keladi. Avtobus to‘xtaydigan bekatlar xaritada yashil belgi bilan ko‘rsatiladi.

Tramvay va trolleybusga ham xuddi shunday chiqiladi (`izli`, `relBek`, `relKut`): vagon ichi kuzovning o‘zida chizilgan, `userData.J` o‘rindiqlar joyi. Yonma-yon turganda ikkinchi “Haydash” tugmasi uni haydashga beradi. Xaritada tramvay bekati qizil, trolleybusniki ko‘k.

`obraz.js`: qahramonlarning kiyimi va buyumlari (`OBRAZ`): qora kostyum-shim, oq kofta va qora yubka, atlas ko‘ylak va lozim, sport kiyimi, kamera, gitara, soat va hokazo. Ippodromdan olingan kiyim o‘sha o‘rindagisini almashtiradi (`toldir`). Uzun etaklar yurishga qulay qilib kesilgan (`kalta`).

Yurish va yugurish `people-kit.js` dagi `qadam` da: oyoq kafti yo‘lidan son va boldir burchagi hisoblanadi.

Odamlar, yegulik rastasi, bozor aravachasi va hovli daraxtlari ham to‘siq (`shahar.js`: `tegish`, `gandir`): turtilgan odam gandiraklab, o‘girilib qaraydi. Piyodalar bir-birini aylanib o‘tadi.

`ulanma.js`: bir transportdan boshqasiga o‘tish. Har qanday reysdan bekatda “Tushish” mumkin: qahramon shahardagi o‘sha bekatda turadi (xaritadan tashqaridagi bekatdan eng yaqin joyga avtobus olib keladi, `ICHKI` va `CHET`). “Transport” tugmasi (T) yaqindagi tramvay, trolleybus, avtobus, metro va mashinalarni ko‘rsatadi, tanlansa navigator yetaklaydi. Metroda Do‘stlik – Halqa va Paxtakor – Sergeli yo‘li orasida ham o‘tiladi (oradagi bekatlar o‘yinda yo‘q).

`tegish.js`: transportlar kuzov to‘rtburchagi bo‘yicha qattiq, bir-biriga kirmaydi. Mashinalar chorrahaga burilish yo‘li bo‘sh bo‘lsagina kiradi (`ruxsat`), yo‘l chetida turgan mashinani chapdan aylanib o‘tadi (`aylanma`).

`jadval.js`: qatnov jadvali. O‘yin soati (shaharda haqiqiy 1 soniya = 12 soniya, reysda 4), tramvay, trolleybus va metro oraliqlari, bekatdagi tablo, haydovchining yo‘l varaqasi. Metroning tig‘iz paytdagi oraliqlari 2026-yil dekabr e’lonidan. 28, 10, 4, 1-tramvay va trolleybuslarning haqiqiy oralig‘i topilmadi, ular 2007-yildagi boshqa tramvaylar oralig‘i (5–17 daqiqa) ichida taxminiy olingan.

`uy.js`: o‘z uyi. Xaritada uy belgilanib, “Uyim qilish” bosiladi; uyda uxlash bepul va quvvatni to‘ldiradi.

Navigator (`navi.js`) piyoda yo‘lni asosiy ko‘chalar va xaritadagi mahalla ko‘chalari bo‘ylab topadi, tanlangan yo‘ldan 14 m chetga chiqilmaguncha uni o‘zgartirmaydi.

`motor.js`: mashina va avtobus motori, vites almashishi, tormoz shig‘illashi va g‘ildirak chiyillashi. Hammasi kodda yasaladi, yozuv ishlatilmagan.

Metro yo‘llari haqiqiy sxema tartibida: O‘zbekiston, Chilonzor, Yunusobod (yer osti) va Halqa hamda Sergeli (yer usti).

To‘rt xil poyezd: yangi oq-ko‘k, eski moviy 81-717, oq-to‘q ko‘k va Chilonzor yo‘lidagi qora yuzli 8755 (`CARS`, `buildCar`). Kamera uch holatda: tashqari, kabina, salon.

Boshqaruv: ekrandagi pedallar yoki ↑ yurish, ↓ tormoz, Probel eshik, B signal, C kamera, P pauza.

`dachchik.js`: tezlik dachchiklari, har transportga o‘z davridagi uslubda. `pult.js`: “Kabina” ko‘rinishidagi pultlar, foydalanuvchi yuborgan suratlarga qarab chizilgan: 71-619 lar (71-412 kabinasi, tagiltram.ru), Vario (uch ekranli zamonaviy pult), Tatra T3 (transphoto.org/photo/503890 va pult chizmasi: A, km/soat, V), ZiU-9, ZiU-682 (qora panel, Škoda uchun) va AKSM-321 ga o‘xshash qora plastik kabina (sariq avtobus uchun); trolleybus suratlari pikabu.ru/story/kabina_voditelya_trolleybusa_6201376. Boshqa asboblarning shkala va ranglari taxminiy. Metro: yangi poyezdlar pulti “Moskva-2020” kabinasi suratidan (techinsider.ru/technologies/1656637), 81-717 larniki modernizatsiya qilingan kabina suratlaridan (photo.unian.net/photo/585119).

Shahardagi rels va simlar (`TRAMLAR`, `TROL`, `tarmoq.js`) 1990-yillar o‘rtasidagi tarmoq xaritasiga moslangan. Tramvay: Navoiy – Amir Temur, Labzak, Rustaveli – Mirobod – Rashidov, vokzal, TashMI. Trolleybus: Abdulla Qodiriy, Sebzor – Olmazor, Kichik halqa, Buyuk Turon – vokzal, Beshyog‘och – Bobur, Qorasaroy, Rashidov shimoli, Mustaqillik. Soddalashtirish: rels bilan sim birga ketgan ko‘chalarda faqat rels; o‘yinda yo‘q ko‘chalar eng yaqiniga ko‘chirilgan (Mirobod, Afrosiyob, Shahrisabz). RVZ-6 pulti Ufa RVZ-6M2 kabinalari suratlariga qarab chizilgan (transphoto.org/photo/508787, 544867). Shahardagi tramvaylar raqami (1, 4, 10, 28) va oxirgi bekatlari uz-electro.narod.ru/year-tash.html dagi 1990–1999 jadvalidan, yo‘li xaritaga qarab tanlangan. Shahardagi trolleybuslar raqami (1, 4, 6, 14, 17) va oxirgi bekatlari uz-electro jadvalidagi 1990–2003 yo‘nalishlaridan; jadvalda ko‘chalar yo‘q, shuning uchun qaysi yo‘ldan yurishi xaritaga qarab tanlangan.

### Saytga chiqarish (`server/`)

Sayt, domen va birga o‘ynash bitta Cloudflare Worker’da: `worker.js` xonani boshqaradi, o‘yin fayllari `game/` dan beriladi.

```bash
cd server
npx wrangler dev
```

Mahalliy sinov `http://localhost:8787` da ochiladi. Saytga chiqarish uchun Cloudflare akkaunti kerak:

```bash
npx wrangler login
```

```bash
npx wrangler deploy
```

Domen Cloudflare panelida ulanadi: Workers → tashkent-vibe → Settings → Domains & Routes → Add custom domain. So‘ng domen `hisob.js` dagi `MANZIL` ro‘yxatiga qo‘shiladi, Google bilan kirish shundagina ishlaydi.

## Qoch, Jasur! (`index.html`)

Toshkent haqidagi 3D yugurish o‘yini (Subway Surfers janrida). Brauzerda, telefonda va kompyuterda ishlaydi, yig‘ish (build) kerak emas.

    cd game && python3 -m http.server 8000   # http://localhost:8000

- `game.js`: o‘yin mantig‘i, boshqaruv, kamera, interfeys
- `world.js`: hududlar (bozor, eski shahar, metro, xiyobon), transport, to‘siqlar, qahramonlar
- `kit.js`: geometriya yig‘uvchi va naqshlar atlasi
- `audio.js`: musiqa va tovushlar (WebAudio, fayllarsiz)
- `vendor/`: three.js 0.180.0 (MIT)

Chipta olinsa, qahramon tramvay, metro yoki avtobusga minadi: to‘rt bekatda sariq yo‘lakka o‘tib yo‘lovchi olinadi (8 o‘rin), oxirgi bekatda har biri 5 tanga to‘laydi, to‘la salon uchun yana 40.

Boshqaruv: surish yoki strelkalar/WASD, `P` pauza. Rekord va tangalar brauzerning o‘zida saqlanadi.

## Odamlar

Yo'lovchilar MakeHuman aktivlaridan yig'ilgan 28 xil suyakli model (`odam/0.js` .. `27.js`, har biri faqat kerak bo‘lganda yuklanadi; 20-23 talaba qizlar, 24-27 bolalar; harakati `people-kit.js`). Qanday yasalgani va litsenziyasi: `tools/people/README.md`. Har kimning yuz tuzilishi alohida (`build.py`: `shakl`), terisi donador, ko‘zi gardishli va nam. Yaqindagi odam ko‘zini yumib-ochadi, gapirganda og‘zi qimirlaydi (`people-kit.js`: `yuz`).

`uylar.js`: yo‘l chetidagi uylar. 9 qavatli ravoqli, 5 qavatli panjarali (torsida koshin mozaika), 4 qavatli g‘ishtin uy va mahalla uylari; naqshlar shu yerda chiziladi, namunalar gazeta.uz va mytashkent.uz suratlari.

`mashina.js`: ko‘chadagi mashinalar. Neksiya 1 va 2, Lasetti, Jentra, Malibu, Kobalt, Matiz, Tiko, Damas, Volga 3110, Jiguli 2107 va VAZ 2110 ga o‘xshash o‘n ikki shakl, zavod belgisiz; ko‘pi oq. Narx va tezliklar ham shu yerda (`MODEL`). Kuzov silliq kesimlardan yasaladi, deraza va g‘ildirak o‘yiqlari unda chinakam kesiladi; ichida salon, `mashina(tur, rang, 1)` da aylanadigan g‘ildirak va haydovchi ham bor (2: faqat haydovchi, ko‘cha oqimi uchun). Yo‘l va devorlardagi kir, dog‘ va oqma izlar `real.js` dagi `kir()` dan.
- `yuz.js`: shu mashinalarning old va orqa yuzi (chiroq, panjara, bamper, davlat raqami). Haqiqiy suratlarga qarab kodda chizilgan, tashqi model yoki rasm ishlatilmagan.

`mozaika.js`: uylar torsidagi 9 ta koshin panno (kosmonavt, samolyotlar, dirijabl, “Suv”, karnaychi, dutorchi va raqqosa, Shirin, Chilonzordagi birinchi mozaika, aeroport naqshi). Namuna: gazeta.uz, “Гид по знаковым мозаикам Ташкента”; suratlar olinmagan, hammasi kodda chizilgan, bitta atlasda.
- `bozor.js`: bozor hayoti (Chorsu, Farg‘ona yo‘li, Farhod): mangal, osh qozoni, tandir, choyxona, sopol laganlar, ziravor, do‘ppi, tarvuz; sotuvchi va xaridorlar, aravakash, non ko‘targan yigit, kaptarlar, tutun, kechki chiroqlar
- `radio.js`: shahardagi radio (`R` yoki nota tugmasi). Kuylar ham, cholg‘ular ham brauzerda yasaladi, yozuv yo‘q. Piyoda quloqchin, mashinada karnay, avtobusda haydovchining past radiosi kabi eshitiladi
- `bozor-ovoz.js`: bozor ovozi. Yozuv emas, brauzerda hisoblanadi (litsenziya masalasi yo‘q): olomon g‘ovuri, mangal jizillashi, kapgir, piyola, kaptarlar; masofa va eshikka qarab o‘zgaradi
- `shahar.js`: “Shahar bo‘ylab” erkin sayr. Toshkent markazining haqiqiy ko‘chalari, 13 qahramon, 13 joy, piyoda yurish va yugurish, Neksiya, Tiko, Damas, Matiz, avtobus, tramvay va trolleybus haydash, metroga tushib qaytish, Teleminoraga chiqish, xarita. To‘siqlar geometriyaning o‘zidan 0,4 m katakli xaritaga olinadi, bo‘laklar yaqinlashganda bittalab yuklanadi. Kvartallar joylashuvi o‘yin uchun ixchamlashtirilgan, haqiqiy xaritaga teng emas
- `vazifa.js`: sayrdagi yordam vazifalari (21 ta): paket ko‘tarishish, bolalar va ko‘zi ojiz kishini yo‘ldan o‘tkazish, kuzatib qo‘yish, yetkazish, bolani topish, sochilganni terish, tramvay va trolleybus haydab berish. Mashinada kira: yo‘l chetidagi yo‘lovchini manziliga eltish. Hamyon, bozor do‘koni, mashina savdosi. Pul va hisob `localStorage`da saqlanadi
- `obida.js`: faqat sayrda bor joylar: Hazrati Imom majmuasi, Alisher Navoiy teatri, Mustaqillik maydoni va Sergeli mashina bozori (mashina sotib olish shu yerda)

`dokon.js`: do‘konlar. 9 xil vitrina (non, dorixona, choyxona, kitob, oshxona, gul, market, sartarosh, meva), 5 xil peshlavha (lotin va kirill) va eshik oldidagi mollar.

`yolka.js`: yo‘lka hayoti. Ariq va ko‘prikchalar, so‘ri, skameyka, tarvuz yoki qovun uyumi (kuzda), kvas bochkasi, gazeta do‘koni, taksofon, non aravachasi, dorda kir.

`jon.js`: shu joylardagi odamlar. So‘rida choy, skameykada suhbat, supurgi, koptok, sotuvchi va xaridor, taksofon. Holatlar `people-kit.js` dagi `jon()` da.

`yomgir.js`: yomg‘ir. Ho‘l yer, ko‘lmak va halqalar, tomchilar, old oyna, soyabonlar. Menyudagi “Ob-havo” tugmasi bilan yoqiladi, yer osti metrosidan tashqari hamma yo‘nalishda ishlaydi.

`trolleybus.js`: Toshkent trolleybuslari. Škoda 14Tr (6-yo‘nalish, 3054) va ZiU-9 (17-yo‘nalish, 3234) haydaladi, 3200 va 2541 qarshidan keladi. Yo‘nalish va sanalar: uz-electro.narod.ru, gazeta.uz (2010-05-01). Oraliq bekatlar uz-electro.narod.ru dagi surat yozuvlaridan (mashina raqami, yo‘nalish, ko‘cha), tramvay bekatlari 2009-yil sxemasidan.

## Tramvay, trolleybus va metro ovozlari

`ovoz.js` (tramvay) va `ovoz2.js` (trolleybus), `ovoz3.js` (metro): egasi yuklagan yozuvlardan kesilgan qisqa bo‘laklar (mp3, base64). Faqat shu transport reysida yuklanadi.

| Bo‘lak | Manba fayl | Qayerda |
|---|---|---|
| `qong` | Tatra T3 qo‘ng‘irog‘i, Krasnodar | hamma tramvay |
| `qongE` | Sound Ideas, One streetcar warning signal | Retro reys |
| `eshik`, `eshik2` | Sound Ideas, Streetcar arrives, stops, drives off | eshik ochilishi va yopilishi |
| `havo` | Sound Ideas, Long air brake release, 1915 streetcar | Retro reys eshigi |
| `elon` | “Ostorojno, dveri zakrivayutsya” | Retro reys va 1998-yilgi Tatra |
| `otdi` | Sound Ideas, Streetcar passing by | qarshidan o‘tgan tramvay |
| `yur`, `yurE` | “Yezda v tramvaye”; “Vagon KM, starogo tramvaya” | yurish ovozi |
| `yurT` | “11 trolleybus” | trolleybusning yurishi |
| `shahar` | Long traffic ambience looping | trolleybus yo‘lidagi shahar shovqini |
| `otdiT` | Trolley bus fast drive-by | qarshidan o‘tgan trolleybus |
| `yurM` | “Metro: zvuk poyezda” | metro yurishi |
| `motorM` | “Ostorojno, dveri zakrivayutsya” (jo‘nash qismi) | tezlikka qarab ko‘tariladigan motor ovozi |
| metro `elon` | “Ostorojno, dveri zakrivayutsya 1” va “Zvuki metro 7” eshigi | 81-717 poyezdlari (eski, chilonzor) eshik yopganda |
| metro `eshik`, `eshik2` | “Zvuki metro 7” | eshik ochilishi va yopilishi |
| metro `shahar` | “Metro, the train leaves the station” (boshi) | bekat shovqini |
| `otdiM`, `otdiM2` | Series 1000, Subway 1025_41; “Metro: the train passes by” | qarshidan o‘tgan poyezd |
| `kelish` | “Metro, train arrival and departure” | eskalatorda: pastda poyezd kirib kelyapti |

**Litsenziya:** Sound Ideas tijorat kutubxonasi, qolganlarining muallifi va sharti noma’lum. O‘yinni ommaga chiqarishdan oldin litsenziya olish yoki erkin yozuvlarga almashtirish kerak.

## Tashkent Vibe: xizmatlar va turmush

- `yhx.js`: YPX xodimi (qizil chiroq, 60 km/soatdan tez, qarama-qarshi tomon, yo‘lka, urilish). Hozir `JARIMA = false`: to‘xtatilmaydi, pul yechilmaydi, ekranda buzilgan belgi (`BELGI`) va og‘zaki ogohlantirish chiqadi, eski qarz kechiladi. `true` bo‘lsa: birinchisi ogohlantirish, keyin jarima; to‘xtamasa patrul quvadi va jarima ikki baravar bo‘ladi. Pul yetmasa, qarz keyingi ish haqidan ushlanadi. Shu faylda `Ppx`: juft yuradigan PPX xodimlari va ularning UAZi.
- `belgilar.js`: yo‘l belgilari. `BELGI` da surati, nomi, ma’nosi; `joylar()` ularni ko‘chaga qo‘yadi; `chek()` shu joydagi tezlik chegarasi (gavjum joyda 40); `kadr()` birinchi uchragan belgini tushuntiradi; `savol()` YPX xodimining savollari.
- `raqam.js`: davlat raqami. Mashina olinganda tasodifiy raqam beriladi, “Avtoraqam” stolida (Sergeli va Amir Temur xiyoboni) o‘yinchi o‘zi terib sotib oladi; narxi raqam chiroyliligiga qarab 10 000 – 200 000 so‘m (`narxi`). Saqlashda `araqam: { jentra: '01A777AA' }`. `taq()` lavhani kuzovga yopishtiradi, balandliklari `Y` jadvalida.
- `patrul.js`: YPX Lasettisi, PPX UAZi, tez yordam mashinasi. `yopish()` yozuvli tasmani kuzov sirtiga yopishtiradi.
- `avariya.js`: to‘qnashuv, pachoqlar, haydovchi, usta chaqirish.
- `zarb.js`: urilish ovozi, kodda hisoblanadi (uch kuch, har biri uch xil).
- `avtosalon.js`: yo‘l bo‘yidagi to‘rtta salon. Oldida turib mashinani ko‘rish va sotib olish mumkin. Joylari `SALON` da.
- `moto.js`: IJ Planeta-5 va Yamaha YBR 125, kodda yasalgan. Haydovchi egarda ko‘rinadi (`egarda()`), burilishda yotadi, dubulg‘a kiyadi.
- “Mashinalarim” (pauza menyusi, `vazifa.js`: `garaj`, `elon`, `sotish`): istalgan joyda o‘z mashinasini narxining 80 foiziga sotish (pachog‘i narxni tushiradi) va e’londan boshqasini olish.
- Kira (`vazifa.js`: `kira`): yo‘lovchi avval so‘raydi, faqat rozilik berilsa o‘tiradi.
- `chiroq.js`: kechasi transport chiroqlari. Har modelning fara va orqa chirog‘i o‘rni `JOY` jadvalida, yangi mashina qo‘shilsa shu yerga ham yoziladi; kuzov sirti bir marta nur otib o‘lchanadi.
- `birga.js`: birga o‘ynash. Faqat `server/` orqali ochilganda ishlaydi: `/birga` javob bermasa tugmasi ko‘rinmaydi. Erkin yozishma faqat do‘stlar xonasida (havola bilan), umumiy shaharda tayyor iboralar.
- Grafika darajasi (`bekat.js`: `daraja`): 0 to‘liq, 1 telefon, 2 yengil, 3 eng yengil. “Avtomatik” rejimda kadr vaqtiga qarab o‘zi tushadi.
- `joylar.webp`: xaritadagi joy rasmlari (4 × 7 katak, o‘yinning o‘zidan olingan), tartibi `xarita.js` dagi `SURAT` da.
- `kiyim.js`: tana ustiga kiyiladigan kiyimlar va xizmat formalari.
- Quvvat kamaysa, eng yaqin yegulik rastalari va mehmonxona ro‘yxati ochiladi (`turmush.js` `toldir`), tanlanganiga navigator olib boradi
- `tarmoq.js`: Toshkent markazining haqiqiy ko‘chalar tarmog‘i — 61 chorraha, burilish va ko‘cha boshi, 81 ko‘cha bo‘lagi (nomlari bilan), Anhor o‘zani, chorraha shakli, svetofor navbati, tramvay va trolleybus yo‘nalishlari, obidalar ramkasi. Burchaklar haqiqiy, masofalar 2,5 baravar qisqargan. Ippodrom, Sergeli bozori va TashMI aslida markazdan tashqarida, o‘yinda shu yo‘nalishdagi eng yaqin ko‘chaga qo‘yilgan
- `reja.js`, `binolar.js`: haqiqiy uylar rejasi — 18 ming bino o‘z joyi, yo‘nalishi, o‘lchami va qavati bilan, 2 ming mahalla ko‘chasi, hovuzlar, bog‘ daraxtlari (`tools/xarita/binolar.mjs` yasaydi). O‘yin ham, xarita ham shu rejadan chiziladi, shuning uchun xaritada uy bor joyda o‘yinda ham uy turadi. Markazda (`markazmi`) xaritada qavati yozilmagan uylar 3–5 qavatli qilinadi, 130 m² dan kichiklari olib tashlanadi
- `xarita.js`, `xarita.webp`: Toshkentning haqiqiy xaritasi — foni shu rejadan `tools/xarita/chiz.py` bilan chizilgan, ustiga asosiy ko‘chalar, Anhor, nomlar va belgilar o‘yinda chiziladi
- `yol.js`: mashina navigatori uchun yo‘l — harakat bo‘laklari, burilishlar, xiyobon krugi
- `navi.js`: navigator (piyoda va haydaganda) — xaritada belgilangan joygacha yo‘lak va zebralar bo‘ylab yo‘l, yerdagi ko‘k o‘qlar, manzil ustidagi lokatsiya belgisi, burilish ko‘rsatmasi
- `sayilgoh.js`: Sayilgoh (Brodvey) — kuzgi chinorlar, rassomlar, yerga terilgan suratlar va noyob buyumlar; Yuridik universitet, Hyatt Regency, Yoshlar ijod saroyi. Xiyobon atrofidagi aylana yo‘l (krug): shakli `atrof.js` dagi `xiyobonBogi`, harakati `shahar.js` dagi `krugYol`.
- Kechki shahar (`save.kech`): Brodvey skameykasi, `N` tugmasi, pauza yoki bosh menyudan yoqiladi. Fonarlar nuri `real.js` dagi `TUNF` da hisoblanadi (qo‘shimcha chiroq manbai yo‘q), derazalarni `oynaTun` yoqadi. Har bo‘lakning tungi qatlami `k.tun` da: kunduzi ko‘rinmaydi. Obidalar devorini pastdan yorituvchi chiroqlar ham shu hisobda (`shahar.js` dagi `YORITMA`: qaysi joy, qancha), neon yozuvlar `oynaTun` ning 5-turi. Kechki bozorda rastalar ustida lampalar, mangal cho‘g‘i va uchqunlari bor (`bozor.js`: `k.tun`, `uchqun`). Senat oldidagi gitarachining kuyi `radio.js` da yasalgan.
- `yangi.js`: Ippodrom bozori va TashMI klinikasi. `xona.js`: mehmonxona xonasi va shifokor qabuli.
- `oshmarkazi.js`: “Besh Qozon” osh markazi (teleminora yonida): katta qozon va yana beshta qozon, likopchali devor, favvora, ayvon, ichki zal va taomlar. Ko‘rinishi [afisha.uz suratlariga](https://www.afisha.uz/ru/gorod/2024/11/21/plove) qarab chizilgan. Taomnoma va narxlar `turmush.js` dagi `OSHLAR` da.
- `turmush.js`: quvvat (bitta ko‘rsatkich: charchoq ham, avariya lati ham shundan kamayadi). Quvvat yurganda sekin, yugurganda tezroq kamayadi; ovqat, xaltadagi somsa va uyqu bilan to‘ladi, bir joyda tursa 50% gacha tiklanadi. Yegulik rastasi hamma 16 joyda bor; sog‘liq avariyada kamayadi, TashMI da tiklanadi. Ikkalasi ham o‘yinni tugatmaydi, faqat yugurishni to‘xtatadi.
- `localStorage` dagi `save`: `yhx {n, qarz}`, `kiyim {bor, kiy}`, `hol {k}`.
- `diqqat.js` va `tirik.js`: shahar xaritasidagi haqiqiy o‘rnida turgan yetti joy. Birinchisi binolarni quradi, ikkinchisi ularni jonlantiradi:
  - Xalqlar do‘stligi saroyi: hilpiragan bayroq, Shomahmudovlar oilasi haykali, kaptarlar;
  - Jasorat monumenti: 1966-yil zilzilasi soati, yoriq, bronza oila, bo‘rtma toshlar;
  - Tarix muzeyi va knyaz Romanov saroyi: ikki favvora;
  - Shayxontohur majmuasi: Yunusxon va Shayx Xovandi Tohur maqbaralari, kaptarlar;
  - Uspenskiy sobori: chayqalib jaranglaydigan qo‘ng‘iroqlar, kaptarlar;
  - Humo Arena: xokkey ko‘rsatadigan ekran, bayroqlar;
  - Tashkent City bog‘i: raqs tushadigan favvoralar, qayiqlar.

  Ko‘rinish uchun namuna suratlar: advantour.com, uzbekistan.travel, orexca.com, podrobno.uz va YouTube (suratlarning o‘zi o‘yinga qo‘yilmagan). Haykallar o‘yindagi odam modellaridan bronza rangda qilingan, asl haykallarning aniq nusxasi emas.

## Tayyor 3D modellar

`model3d.js` tayyor modelni ochadi, fayl yetib kelguncha `mashina.js` chizgan kuzov ko‘rinib turadi. Model `tools/mashina/` dagi dastur bilan tayyorlanadi (`neksiya.py`, `damas.py`, `matiz.py`, `tiko.py`, `malibu.py`, `volga.py` yoki `jiguli.py`, keyin `yig.mjs`; sariq avtobusni `bohdan.py` bir o‘zi yozadi va uni `avtobus.js` ochadi). `shestyorka`, `devyatka`, `niva`, `moskvich` va `aleko` uchta bosqichda tayyorlanadi: `tayyor.py 1`, `korin.mjs` (tashqaridan ko‘rinadigan yuzalar), `tayyor.py 2`, keyin `yig.mjs`. `jentra.py` ham shu tartibda ikki bosqichli (`1`, `korin.mjs`, `2`). `SHIFT=.045` ichki shift qoplamasini tomdan uzoqlashtiradi (Neksiya va Moskvich 2140 shunday yig‘ilgan).

| Fayl | Asli | Muallif | Litsenziya | O‘zgartirildi |
|---|---|---|---|---|
| `neksiya.js` | [Daewoo - Nexia\Cielo](https://sketchfab.com/3d-models/daewoo-nexiacielo-90006f59fd594d2b95f1469f651491f1) | [sMoKi](https://sketchfab.com/SevKa) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zang olib tashlandi, rangi almashadigan qilindi, chiroqlar tozalandi, davlat raqami qo‘shildi, soddalashtirildi |
| `damas.js` | [Chevrolet Damas](https://sketchfab.com/3d-models/chevrolet-damas-70f8556e4b3840e7b975f0e000b54757) | [own.guest](https://sketchfab.com/own.guest) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | ranglari bitta atlasga yig‘ildi, g‘ildiraklari qayta yasaldi, davlat raqami qo‘shildi, soddalashtirildi |
| `matiz.js` | [Daewoo-matiz](https://sketchfab.com/3d-models/daewoo-matiz-61be0476f0d64a9d8b37e4cdbc430fff) | [Serial Designation N-0X0010010](https://sketchfab.com/elijahforonda631) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | tomi kuzov rangida, tyuning qismlari, zavod belgisi va motor olib tashlandi, g‘ildiraklari qayta yasaldi, davlat raqami qo‘shildi, soddalashtirildi |
| `tarmoq.js`, `binolar.js`, `xarita.webp` | [OpenStreetMap](https://www.openstreetmap.org/copyright) | © OpenStreetMap contributors | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) | Toshkent markazi: ko‘chalar to‘g‘ri bo‘laklarga soddalashtirilib, 2,5 baravar qisqartirildi, qolgani xarita foni qilib chizildi |
| `tiko.js` | [Tico car](https://sketchfab.com/3d-models/tico-car-d9c29cddd29847b49682be539fa79cfc) | [Jamshidbek](https://sketchfab.com/Jamshidbek) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zangli bo‘yoq o‘rniga toza bo‘yoq, o‘rindiqlar, panel va rul qo‘shildi, g‘ildiraklari qayta yasaldi, davlat raqami qo‘shildi, soddalashtirildi |
| `malibu.js` | [Chevrolet Malibu 2022](https://sketchfab.com/3d-models/chevrolet-malibu-2022-a155e069dbf84db0b3454ba313d0e79f) | [slavanik24250794](https://sketchfab.com/slavanik24250794) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va yozuvi olib tashlandi, eshik ustunlari qora qilindi, davlat raqami qo‘shildi, soddalashtirildi |
| `jentra.js` | [Gentra](https://sketchfab.com/3d-models/gentra-99f158337e2741ac9af2848675f9128a) | [uzb_rx7](https://sketchfab.com/uzbek_supra) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | tyuning qismlari (antenna, quvurlar, sport disk) olindi, yuzalari silliqlandi, fara, panjara, orqa chiroq va disk qayta chizildi, davlat raqami qo‘shildi, soddalashtirildi |
| `volga.js` | [Volga Gaz 3110 LOW POLY](https://sketchfab.com/3d-models/volga-gaz-3110-low-poly-5e7e4da8b86c4ab5a1ea833f8b93d1fe) | [Royd45](https://sketchfab.com/Royd45) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi olib tashlandi, o‘rindiqlar va panel qo‘shildi, g‘ildiraklari qayta yasaldi, davlat raqami qo‘shildi |
| `jiguli.js` | [Lada 2107](https://sketchfab.com/3d-models/lada-2107-dbe677c06c72447b93a053348f46c4da) | [davidmarton1987](https://sketchfab.com/davidmarton1987) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va ko‘rinmaydigan osti olib tashlandi, o‘rindiqlar va panel qo‘shildi, g‘ildiraklari qayta yasaldi, davlat raqami qo‘shildi, soddalashtirildi |
| `bohdan.js` | [Bohdan bus](https://sketchfab.com/3d-models/bohdan-bus-bb09481350b647219288ca7cfe4f5b1e) | [Vishchun](https://sketchfab.com/vishchun) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod yozuvi, belgisi va xorijiy yo‘nalish taxtasi olib tashlandi, davlat raqami va “Vokzal” yozuvi qo‘yildi, yaltiroqlik xaritasi yasaldi |
| `shestyorka.js` | [vaz 2106](https://sketchfab.com/3d-models/vaz-2106-fe54951ce9b64b4f9cee3168ab477aae) | [mirvaliyev2000](https://sketchfab.com/mirvaliyev2000) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va ko‘rinmaydigan qismlari olib tashlandi, bo‘yog‘i ajratildi, g‘ildirak va davlat raqami qo‘yildi, soddalashtirildi |
| `devyatka.js` | [VAZ 2109](https://sketchfab.com/3d-models/vaz-2109-cae567b477284a0c978da6e68d660200) | [mamont nikita](https://sketchfab.com/mamontnikita62) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va ko‘rinmaydigan qismlari olib tashlandi, bo‘yog‘i ajratildi, g‘ildirak va davlat raqami qo‘yildi, soddalashtirildi |
| `niva.js` | [нива 4х4](https://sketchfab.com/3d-models/44-798179abd1ad4927a5a669d09ac44841) | [Kosmosoff](https://sketchfab.com/kosmosoff) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va ko‘rinmaydigan qismlari olib tashlandi, bo‘yog‘i ajratildi, g‘ildirak va davlat raqami qo‘yildi, soddalashtirildi |
| `moskvich.js` | [AZLH-2140 SL Moskvich](https://sketchfab.com/3d-models/azlh-2140-sl-moskvich-72d8d3694c34453ebc1b99ced63f0ab3) | [zhe_kan](https://sketchfab.com/zhe_kan) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va ko‘rinmaydigan qismlari olib tashlandi, bo‘yog‘i ajratildi, g‘ildirak va davlat raqami qo‘yildi, soddalashtirildi |
| `aleko.js` | [AZLK Moskvich 2141](https://sketchfab.com/3d-models/azlk-moskvich-2141-8b2e431a32334db98613ff43dd620fec) | [Mona x Supercars](https://sketchfab.com/Car2022) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | zavod belgisi va ko‘rinmaydigan qismlari olib tashlandi, bo‘yog‘i ajratildi, g‘ildirak va davlat raqami qo‘yildi, soddalashtirildi |

Muallif nomi o‘yinda ham ko‘rinib turishi shart (to‘xtatish oynasi, “Mualliflar”).

Tramvay va metro yo‘nalishlari dasta bilan haydaladi (`bekat.js`: `dastaQoy`, `keys.n`): yuqoriga 3 pog‘ona yurish, pastga 4 pog‘ona tormoz, qo‘yib yuborilsa joyida qoladi. Shaharda tramvay haydaganda ham shu dasta joystik o‘rniga chiqadi (`dastaShahar`), mashina, avtobus va trolleybusda esa rul va pedal (`rul.js`). Tatra T3, avtobus va trolleybus pedalli, chunki asli ham shunday. Klaviaturada ↑ va ↓ avvalgidek.

`hisob.js`: Google orqali kirish (Firebase Auth, `vendor/firebase`) va yutuqni akkauntda saqlash (Firestore, `saqlov/{uid}`). Qoidalar `firestore.rules` da: har kim faqat o‘z yutug‘ini ko‘radi. `SOZ` ga `firebaseConfig` yozilmaguncha hech narsa yuklanmaydi, `MANZIL` dan boshqa saytda kirib bo‘lmaydi. Bir daqiqada ko‘pi bilan bir marta yoziladi, sahifa yopilayotganda ham yuboriladi.

`safar.js`: ulanma yo‘l. Uzoq manzil belgilansa yoki topshiriq olinsa, piyoda, tramvay, trolleybus, avtobus va metro bitta yo‘lga ulanadi (xaritada ranglari bilan). Navigator har bosqichni (qaysi bekat, qayerda tushish, nimaga o‘tish) ko‘rsatadi, manzil metroga tushganda ham esda qoladi. Paxtakor – Alisher Navoiy va Amir Temur xiyoboni – Yunus Rajabiy orasida yer ostida o‘tiladi. Shahardan tushilganda O‘zbekiston yo‘li Chorsudan Do‘stlikkacha uzluksiz (`ozb`).

Qahramon va sotib olingan mashinalar turgan joyi saqlanadi (`save.turgan`, `save.mjoy`, `shahar.js`: `eslab`). Xaritadagi “Mashinam” tugmasi mashinaga yo‘l ko‘rsatadi.

Kirish majburiy: `hisob.js` dagi `SOZ` to‘ldirilgach, Google hisobisiz o‘yin ochilmaydi (`darvoza`, `#kirOyna`). Eski manzilda (`MANZIL` da yo‘q) yangi manzilga havola chiqadi va yutuq birga o‘tadi (`#olib=`, qabul qilishdan oldin so‘raladi). `SOZ` bo‘sh turganda o‘yin avvalgidek ochiq.
