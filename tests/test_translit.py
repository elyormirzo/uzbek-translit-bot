"""Transliteratsiya testlari: python -m unittest discover tests"""
import unittest

from translit import CYRILLIC, LATIN, NEW, convert


def lc(t): return convert(t, LATIN, CYRILLIC)
def cl(t): return convert(t, CYRILLIC, LATIN)
def ln(t): return convert(t, LATIN, NEW)
def nc(t): return convert(t, NEW, CYRILLIC)


class TestLatinToCyrillic(unittest.TestCase):
    def check(self, cases):
        for src, want in cases:
            with self.subTest(src=src):
                self.assertEqual(lc(src), want)

    def test_basic(self):
        self.check([
            ("Toshkent", "Тошкент"),
            ("SHAHAR", "ШАҲАР"),
            ("Shahar", "Шаҳар"),
            ("choy", "чой"),
            ("yer", "ер"),
            ("Eshik", "Эшик"),
        ])

    def test_okina(self):
        self.check([
            ("O‘zbekiston", "Ўзбекистон"),
            ("g‘alaba", "ғалаба"),
            ("o'g'il", "ўғил"),
            ("yo‘l", "йўл"),
        ])

    def test_tutuq_after_vowel(self):
        self.check([("ma’no", "маъно"), ("Ma’rifat", "Маърифат"), ("ta'lim", "таълим")])

    def test_tutuq_after_consonant(self):
        self.check([
            ("mas'ul", "масъул"),
            ("mas’uliyat", "масъулият"),
            ("san’at", "санъат"),
            ("sur'at", "суръат"),
            ("in’om", "инъом"),
        ])

    def test_tutuq_uppercase(self):
        self.check([("MAS'UL", "МАСЪУЛ"), ("SAN’AT", "САНЪАТ"), ("Ma’no", "Маъно")])

    def test_s_h_separator(self):
        self.check([("Isʼhoq", "Исҳоқ"), ("Is'hoq", "Исҳоқ")])


class TestCyrillicToLatin(unittest.TestCase):
    def test_cases(self):
        cases = [
            ("Ўзбекистон", "Oʻzbekiston"),
            ("ЕР ЮЗИ", "YER YUZI"),
            ("мева", "meva"),
            ("цирк", "sirk"),
            ("концерт", "konsert"),
            ("Исҳоқ", "Isʼhoq"),
            ("маъно", "maʼno"),
            ("масъул", "masʼul"),
            ("ЁШЛАР", "YOSHLAR"),
            ("Ёшлар", "Yoshlar"),
        ]
        for src, want in cases:
            with self.subTest(src=src):
                self.assertEqual(cl(src), want)

    def test_roundtrip(self):
        for word in ["маъно", "масъул", "санъат", "Исҳоқ", "Ўзбекистон", "ғалаба", "МАСЪУЛ"]:
            with self.subTest(word=word):
                self.assertEqual(lc(cl(word)), word)


class TestNewAlphabet(unittest.TestCase):
    def test_latin_to_new(self):
        self.assertEqual(ln("Toshkent, o‘g‘il, choy, SHAHAR"), "Toşkent, öğil, çoy, ŞAHAR")

    def test_new_to_cyrillic(self):
        self.assertEqual(nc("Ğalaba, Şahar, ŞAHAR, Çoy, öğil"), "Ғалаба, Шаҳар, ШАҲАР, Чой, ўғил")


if __name__ == "__main__":
    unittest.main()
