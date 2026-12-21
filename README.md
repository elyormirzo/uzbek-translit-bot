# O‘zbek alifbo o‘giruvchi bot

Lotin ↔ Kirill ↔ Yangi lotin (Ğ, Ö, Ş, Ç) — matn, TXT, DOCX, PDF.

## Ishga tushirish
1. @BotFather dan token oling.
2. `pip install -r requirements.txt`
3. `BOT_TOKEN=... python bot.py`

Docker: `docker build -t uzbot . && docker run -e BOT_TOKEN=... uzbot`

PDF uchun DejaVu Sans shrifti kerak (`fonts-dejavu-core`), yo‘li `PDF_FONT` bilan o‘zgartiriladi.

## Testlar
`python -m unittest discover tests`
