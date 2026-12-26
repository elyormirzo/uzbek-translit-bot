# Ikki o‘yin: “Oxirgi bekat” va “Qoch, Jasur!”

## Oxirgi bekat (`bekat.html`)

To‘rt xil tramvay (yashil 71-619, sariq 71-619, Vario LF, eski qizil), sariq avtobus va metro (yer osti, yer usti) haydovchisi haqidagi sokin 3D o‘yin. Bekatda aniq to‘xtash, eshik ochish, yo‘lovchilar hikoyasi.

- `bekat.js`: yo‘nalishlar, haydash, bekatlar, ovoz, interfeys
- `real.js`: PBR materiallar, teksturalar, transport, ko‘cha va metro bekatlari (hammasi kodda yasaladi)
- `kirish.js`: metroga kirish zallari (oltita boshlang‘ich bekatning har biri suratiga qarab), turniket, eskalator, zina, platforma uchlaridagi devor bezaklari
- `tramvay.js`: 71-619 va Vario LF tramvaylari, rang va shakli gazeta.uz va podrobno.uz suratlariga qarab
- `metro-logo.png`: Toshkent metrosining rasmiy belgisi (poyezd va bekat ustunlarida). Ommaviy yoki tijoriy chiqarishdan oldin ruxsat kerak

Metro yo‘llari haqiqiy sxema tartibida: O‘zbekiston, Chilonzor, Yunusobod (yer osti) va Halqa hamda Sergeli (yer usti).

To‘rt xil poyezd: yangi oq-ko‘k, eski moviy 81-717, oq-to‘q ko‘k va Chilonzor yo‘lidagi qora yuzli 8755 (`CARS`, `buildCar`). Kamera uch holatda: tashqari, kabina, salon.

Boshqaruv: ekrandagi pedallar yoki ↑ yurish, ↓ tormoz, Probel eshik, B signal, C kamera, P pauza.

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

Yo'lovchilar MakeHuman aktivlaridan yig'ilgan 12 xil suyakli model (`people.js`, harakati `people-kit.js`). Qanday yasalgani va litsenziyasi: `tools/people/README.md`.
