"""TXT, DOCX, PDF fayllarni formatini saqlagan holda o'girish."""
from __future__ import annotations

import io
import os
from typing import Callable

Conv = Callable[[str], str]

FONT_PATH = os.getenv(
    "PDF_FONT", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
)
FONT_BOLD_PATH = os.getenv(
    "PDF_FONT_BOLD", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
)


# ------------------------------------------------------------------ TXT
def convert_txt(data: bytes, conv: Conv) -> bytes:
    for enc in ("utf-8-sig", "utf-8", "cp1251", "utf-16"):
        try:
            text = data.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    else:
        text = data.decode("utf-8", errors="replace")
    return conv(text).encode("utf-8")


# ------------------------------------------------------------------ DOCX
def _convert_paragraph(p, conv: Conv) -> None:
    runs = p.runs
    if not runs:
        return
    # Butun paragraf matnini birga o'giramiz (run'lar orasidagi "s|h" kabi
    # bo'linishlar xato bermasligi uchun), so'ng natijani run'larga
    # proportsional taqsimlaymiz — formatlash (qalin, kursiv) saqlanadi.
    texts = [r.text for r in runs]
    full = "".join(texts)
    if not full.strip():
        return
    converted_parts = [conv(t) for t in texts]
    joined = "".join(converted_parts)
    whole = conv(full)
    if joined == whole:
        for r, t in zip(runs, converted_parts):
            r.text = t
        return
    # Farq bo'lsa (birikma run chegarasida bo'lingan) — run chegaralarini
    # o'girilgan matn bo'yicha qayta hisoblaymiz.
    pos = 0
    for idx, (r, t) in enumerate(zip(runs, texts)):
        if idx == len(runs) - 1:
            r.text = whole[pos:]
        else:
            seg_len = len(conv(full[: sum(len(x) for x in texts[: idx + 1])])) - pos
            r.text = whole[pos:pos + seg_len]
            pos += seg_len


def _walk_container(container, conv: Conv) -> None:
    for p in container.paragraphs:
        _convert_paragraph(p, conv)
    for table in getattr(container, "tables", []):
        for row in table.rows:
            for cell in row.cells:
                _walk_container(cell, conv)


def convert_docx(data: bytes, conv: Conv) -> bytes:
    import docx

    doc = docx.Document(io.BytesIO(data))
    _walk_container(doc, conv)
    for section in doc.sections:
        for part in (
            section.header, section.footer,
            section.first_page_header, section.first_page_footer,
            section.even_page_header, section.even_page_footer,
        ):
            try:
                _walk_container(part, conv)
            except Exception:
                pass
    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()


# ------------------------------------------------------------------ PDF
def convert_pdf(data: bytes, conv: Conv) -> bytes:
    """Har bir matn bo'lagini o'chirib, o'rniga o'girilganini yozadi.

    Rasmlar, chiziqlar va joylashuv saqlanadi. Shrift DejaVu Sans
    (kirill va Ş Ğ Ö Ç ni qo'llaydi) bilan almashtiriladi.
    """
    import pymupdf

    src = pymupdf.open(stream=data, filetype="pdf")
    regular = pymupdf.Font(fontfile=FONT_PATH)
    bold = pymupdf.Font(fontfile=FONT_BOLD_PATH) if os.path.exists(FONT_BOLD_PATH) else regular

    for page in src:
        spans = []
        for block in page.get_text("dict")["blocks"]:
            for line in block.get("lines", []):
                for span in line["spans"]:
                    if span["text"].strip():
                        spans.append(span)
        if not spans:
            continue
        for span in spans:
            page.add_redact_annot(span["bbox"], fill=None)
        page.apply_redactions(
            images=pymupdf.PDF_REDACT_IMAGE_NONE,
            graphics=pymupdf.PDF_REDACT_LINE_ART_NONE,
        )
        writer = pymupdf.TextWriter(page.rect)
        for span in spans:
            text = conv(span["text"])
            font = bold if span["flags"] & 16 else regular
            size = span["size"]
            width = span["bbox"][2] - span["bbox"][0]
            tw = font.text_length(text, fontsize=size)
            if tw > width * 1.02 and tw > 0:
                size = size * width / tw  # sig'masa, biroz kichraytiramiz
            c = span["color"]
            color = ((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255
            writer.append(span["origin"], text, font=font, fontsize=size)
            writer.write_text(page, color=color)
            writer = pymupdf.TextWriter(page.rect)
    out = src.tobytes(garbage=3, deflate=True)
    src.close()
    return out


HANDLERS = {
    ".txt": convert_txt,
    ".docx": convert_docx,
    ".pdf": convert_pdf,
}
