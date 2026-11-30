"""Telegram bot: Lotin ↔ Kirill ↔ Yangi o'zbek alifbosi."""
from __future__ import annotations

import asyncio
import io
import logging
import os
from functools import partial

from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandStart
from aiogram.types import (
    BufferedInputFile,
    CallbackQuery,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    Message,
)

from files import HANDLERS
from translit import DIRECTIONS, convert

logging.basicConfig(level=logging.INFO)

TOKEN = os.environ["BOT_TOKEN"]
MAX_FILE = 20 * 1024 * 1024  # Telegram Bot API yuklab olish chegarasi
TG_TEXT_LIMIT = 4096

bot = Bot(TOKEN)
dp = Dispatcher()

# Tugma bosilishini kutayotgan so'rovlar: (chat_id, keyboard_msg_id) -> ma'lumot
pending: dict[tuple[int, int], dict] = {}

WELCOME = (
    "👋 Assalomu alaykum!\n\n"
    "Men Lotin, Kirill va yangi o‘zbek alifbosi (Ğ, Ö, Ş, Ç) o‘rtasida "
    "matn va fayllarni o‘giraman.\n\n"
    "• Matn yuboring yoki TXT, DOCX, PDF yuklang\n"
    "• 6 ta yo‘nalish: Lotin ↔️ Kirill ↔️ Yangi\n"
    "• Fayl o‘sha formatda qaytadi"
)


def keyboard() -> InlineKeyboardMarkup:
    keys = list(DIRECTIONS.items())
    rows = [
        [InlineKeyboardButton(text=keys[i][1][2], callback_data=keys[i][0]),
         InlineKeyboardButton(text=keys[i + 1][1][2], callback_data=keys[i + 1][0])]
        for i in range(0, len(keys), 2)
    ]
    return InlineKeyboardMarkup(inline_keyboard=rows)


@dp.message(CommandStart())
@dp.message(Command("help"))
async def start(msg: Message) -> None:
    await msg.answer(WELCOME)


@dp.message(F.document)
async def on_document(msg: Message) -> None:
    doc = msg.document
    name = doc.file_name or "file"
    ext = os.path.splitext(name)[1].lower()
    if ext not in HANDLERS:
        await msg.reply("❗ Faqat TXT, DOCX va PDF fayllar qo‘llab-quvvatlanadi.")
        return
    if doc.file_size and doc.file_size > MAX_FILE:
        await msg.reply("❗ Fayl hajmi 20 MB dan oshmasligi kerak.")
        return
    sent = await msg.reply("Yo‘nalishni tanlang:", reply_markup=keyboard())
    pending[(msg.chat.id, sent.message_id)] = {
        "kind": "file", "file_id": doc.file_id, "name": name, "ext": ext,
    }


@dp.message(F.text & ~F.text.startswith("/"))
async def on_text(msg: Message) -> None:
    sent = await msg.reply("Yo‘nalishni tanlang:", reply_markup=keyboard())
    pending[(msg.chat.id, sent.message_id)] = {"kind": "text", "text": msg.text}


@dp.callback_query(F.data.in_(DIRECTIONS.keys()))
async def on_direction(cb: CallbackQuery) -> None:
    key = (cb.message.chat.id, cb.message.message_id)
    job = pending.pop(key, None)
    if job is None:
        await cb.answer("So‘rov eskirgan, qaytadan yuboring.", show_alert=True)
        return
    src, dst, label = DIRECTIONS[cb.data]
    conv = partial(convert, src=src, dst=dst)
    await cb.answer()
    await cb.message.edit_text(f"⏳ {label}…")

    try:
        if job["kind"] == "text":
            result = conv(job["text"])
            await cb.message.delete()
            if len(result) <= TG_TEXT_LIMIT:
                await cb.message.answer(result)
            else:
                await cb.message.answer_document(
                    BufferedInputFile(result.encode("utf-8"), "natija.txt"),
                    caption=label,
                )
        else:
            buf = io.BytesIO()
            await bot.download(job["file_id"], destination=buf)
            handler = HANDLERS[job["ext"]]
            out = await asyncio.to_thread(handler, buf.getvalue(), conv)
            base = os.path.splitext(job["name"])[0]
            suffix = {"latin": "lotin", "cyrillic": "kirill", "new": "yangi"}[dst]
            await cb.message.delete()
            await cb.message.answer_document(
                BufferedInputFile(out, f"{base}_{suffix}{job['ext']}"),
                caption=f"✅ {label}",
            )
    except Exception:
        logging.exception("convert failed")
        await cb.message.edit_text("❌ Faylni o‘girishda xatolik yuz berdi.")


async def main() -> None:
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
