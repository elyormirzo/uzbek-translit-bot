# Qoch, Jasur!

Toshkent haqidagi 3D yugurish o‘yini (Subway Surfers janrida). Brauzerda, telefonda va kompyuterda ishlaydi, yig‘ish (build) kerak emas.

    cd game && python3 -m http.server 8000   # http://localhost:8000

- `game.js`: o‘yin mantig‘i, boshqaruv, kamera, interfeys
- `world.js`: hududlar (bozor, eski shahar, metro, xiyobon), transport, to‘siqlar, qahramonlar
- `kit.js`: geometriya yig‘uvchi va naqshlar atlasi
- `audio.js`: musiqa va tovushlar (WebAudio, fayllarsiz)
- `vendor/`: three.js 0.180.0 (MIT)

Boshqaruv: surish yoki strelkalar/WASD, `P` pauza. Rekord va tangalar brauzerning o‘zida saqlanadi.
