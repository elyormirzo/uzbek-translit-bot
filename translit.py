"""O'zbek alifbolari o'rtasida transliteratsiya.

Uch alifbo:
  latin    – amaldagi lotin (oʻ, gʻ, sh, ch)
  cyrillic – kirill
  new      – yangi lotin loyihasi (ö, ğ, ş, ç)

Barcha yo'nalishlar lotin orqali (pivot) bajariladi.
"""
from __future__ import annotations

import re

LATIN, CYRILLIC, NEW = "latin", "cyrillic", "new"

# Lotin yozuvida uchraydigan apostrof variantlari
OKINA = "ʻ"  # oʻ, gʻ uchun (U+02BB)
TUTUQ = "ʼ"  # tutuq belgisi (U+02BC)
APOSTROPHES = "ʻʼ'`‘’´"

CYR_VOWELS = set("аеёиоуўэюяАЕЁИОУЎЭЮЯ")


def _case(src: str, out: str, upper_ctx: bool) -> str:
    """Natijani manba harf registriga moslash."""
    if not src or not out:
        return out
    if src.isupper():
        if len(out) > 1 and not upper_ctx:
            return out[0].upper() + out[1:]
        return out.upper()
    return out


def _upper_ctx(text: str, i: int, length: int) -> bool:
    """Harf atrofidagi harflar katta bo'lsa — butun so'z katta (SHAHAR)."""
    prev = text[i - 1] if i > 0 else ""
    nxt = text[i + length] if i + length < len(text) else ""
    return (prev.isalpha() and prev.isupper()) or (nxt.isalpha() and nxt.isupper())


# ---------------------------------------------------------------- Kirill -> Lotin
CYR2LAT = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "ж": "j", "з": "z",
    "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o",
    "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "x",
    "ч": "ch", "ш": "sh", "щ": "sh", "ы": "i", "э": "e", "ю": "yu", "я": "ya",
    "ё": "yo", "ў": "o" + OKINA, "қ": "q", "ғ": "g" + OKINA, "ҳ": "h",
    "ъ": TUTUQ, "ь": "",
}


def cyr_to_lat(text: str) -> str:
    out = []
    n = len(text)
    for i, ch in enumerate(text):
        low = ch.lower()
        prev = text[i - 1] if i > 0 else ""
        prev_is_letter = prev.isalpha()
        if low == "е":
            # so'z boshida yoki unli / ъ / ь dan keyin -> ye
            if not prev_is_letter or prev in CYR_VOWELS or prev.lower() in "ъь":
                res = "ye"
            else:
                res = "e"
        elif low == "ц":
            res = "ts" if prev in CYR_VOWELS else "s"
        elif low == "с" and text[i + 1:i + 2].lower() == "ҳ":
            res = "s" + TUTUQ  # Исҳоқ -> Isʼhoq (sh bilan adashmasligi uchun)
        elif low in CYR2LAT:
            res = CYR2LAT[low]
        else:
            out.append(ch)
            continue
        out.append(_case(ch, res, _upper_ctx(text, i, 1)) if ch != low else res)
    return "".join(out)


# ---------------------------------------------------------------- Lotin -> Kirill
_LAT2CYR_MULTI = [
    # (pattern, kirill) — uzunroqlari birinchi
    ("sh", "ш"), ("ch", "ч"), ("yo", "ё"), ("yu", "ю"), ("ya", "я"), ("ye", "е"),
]
_LAT2CYR_SINGLE = {
    "a": "а", "b": "б", "d": "д", "e": "е", "f": "ф", "g": "г", "h": "ҳ",
    "i": "и", "j": "ж", "k": "к", "l": "л", "m": "м", "n": "н", "o": "о",
    "p": "п", "q": "қ", "r": "р", "s": "с", "t": "т", "u": "у", "v": "в",
    "x": "х", "y": "й", "z": "з", "c": "с", "w": "в",
}


def _norm_latin(text: str) -> str:
    """Apostrof variantlarini birxillashtirish: oʻ, gʻ -> ʻ ; boshqasi -> ʼ."""
    def repl(m: re.Match) -> str:
        return m.group(1) + OKINA
    text = re.sub(r"([oOgG])[" + re.escape(APOSTROPHES) + "]", repl, text)
    return re.sub(r"(?<=\w)[" + re.escape(APOSTROPHES.replace(OKINA, "")) + r"](?=\w)", TUTUQ, text)


def lat_to_cyr(text: str) -> str:
    text = _norm_latin(text)
    out = []
    i, n = 0, len(text)
    while i < n:
        ch = text[i]
        low = ch.lower()
        nxt = text[i + 1] if i + 1 < n else ""
        prev = text[i - 1] if i > 0 else ""

        # oʻ / gʻ
        if low in "og" and nxt == OKINA:
            res = "ў" if low == "o" else "ғ"
            out.append(res.upper() if ch.isupper() else res)
            i += 2
            continue
        # tutuq belgisi
        if ch == TUTUQ:
            if prev.lower() == "s" and nxt.lower() == "h":
                # sʼh -> сҳ (Isʼhoq): belgi faqat sh birikmasidan ajratadi
                out.append("")
            else:
                # maʼno -> маъно, masʼul -> масъул, sanʼat -> санъат
                upper = prev.isupper() and (not nxt.isalpha() or nxt.isupper())
                out.append("Ъ" if upper else "ъ")
            i += 1
            continue
        # ikki harfli birikmalar
        pair = text[i:i + 2]
        matched = False
        for pat, cyr in _LAT2CYR_MULTI:
            if pair.lower() == pat and not (pat == "yo" and text[i + 2:i + 3] == OKINA):
                out.append(cyr.upper() if ch.isupper() else cyr)
                i += 2
                matched = True
                break
        if matched:
            continue
        if low == "e":
            res = "э" if not prev.isalpha() else "е"
        elif low in _LAT2CYR_SINGLE:
            res = _LAT2CYR_SINGLE[low]
        else:
            out.append(ch)
            i += 1
            continue
        out.append(res.upper() if ch.isupper() else res)
        i += 1
    return "".join(out)


# ---------------------------------------------------------------- Lotin <-> Yangi
def lat_to_new(text: str) -> str:
    text = _norm_latin(text)
    out = []
    i, n = 0, len(text)
    while i < n:
        ch = text[i]
        low = ch.lower()
        nxt = text[i + 1] if i + 1 < n else ""
        if low in "og" and nxt == OKINA:
            res = "ö" if low == "o" else "ğ"
            out.append(res.upper() if ch.isupper() else res)
            i += 2
            continue
        pair = text[i:i + 2].lower()
        if pair in ("sh", "ch"):
            res = "ş" if pair == "sh" else "ç"
            out.append(res.upper() if ch.isupper() else res)
            i += 2
            continue
        out.append(ch)
        i += 1
    return "".join(out)


_NEW2LAT = {"ö": "o" + OKINA, "ğ": "g" + OKINA, "ş": "sh", "ç": "ch"}


def new_to_lat(text: str) -> str:
    out = []
    for i, ch in enumerate(text):
        low = ch.lower()
        if low in _NEW2LAT:
            res = _NEW2LAT[low]
            if ch.isupper():
                if low in "şç":
                    res = _case(ch, res, _upper_ctx(text, i, 1))
                else:
                    res = res[0].upper() + res[1:]
            out.append(res)
        else:
            out.append(ch)
    return "".join(out)


# ---------------------------------------------------------------- Umumiy
def convert(text: str, src: str, dst: str) -> str:
    if src == dst:
        return text
    if src == CYRILLIC:
        latin = cyr_to_lat(text)
    elif src == NEW:
        latin = new_to_lat(text)
    else:
        latin = _norm_latin(text)
    if dst == LATIN:
        return latin
    if dst == CYRILLIC:
        return lat_to_cyr(latin)
    return lat_to_new(latin)


DIRECTIONS = {
    "lat_cyr": (LATIN, CYRILLIC, "Lotin → Kirill"),
    "cyr_lat": (CYRILLIC, LATIN, "Kirill → Lotin"),
    "lat_new": (LATIN, NEW, "Lotin → Yangi"),
    "new_lat": (NEW, LATIN, "Yangi → Lotin"),
    "cyr_new": (CYRILLIC, NEW, "Kirill → Yangi"),
    "new_cyr": (NEW, CYRILLIC, "Yangi → Kirill"),
}
