import json
import re
from pathlib import Path
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urljoin
from datetime import datetime

BAZA = "https://www.pzbs.pl/"
STRONA = "https://www.pzbs.pl/nowosci"


class Analizator(HTMLParser):

    def __init__(self):
        super().__init__()
        self.linki = []
        self.link = None
        self.tekst_linku = []
        self.w_metadanych = False
        self.poziom = 0
        self.tekst_daty = []

    def handle_starttag(self, tag, attrs):
        atrybuty = dict(attrs)

        if tag == "a":
            self.link = atrybuty.get("href")
            self.tekst_linku = []

        if tag == "div":
            klasy = atrybuty.get("class", "").split()

            if "art-PostHeaderIcons" in klasy:
                self.w_metadanych = True
                self.poziom = 1

            elif self.w_metadanych:
                self.poziom += 1

    def handle_data(self, data):

        if self.link is not None:
            self.tekst_linku.append(data)

        if self.w_metadanych:
            self.tekst_daty.append(data)

    def handle_endtag(self, tag):

        if tag == "a" and self.link is not None:
            tytul = " ".join(
                " ".join(self.tekst_linku).split()
            )

            if tytul:
                self.linki.append({
                    "tytul": tytul,
                    "link": self.link
                })

            self.link = None
            self.tekst_linku = []

        if tag == "div" and self.w_metadanych:
            self.poziom -= 1

            if self.poziom == 0:
                self.w_metadanych = False


def pobierz_html(adres):
    zapytanie = Request(
        adres,
        headers={"User-Agent": "MaxBridge-Learning/1.0"}
    )

    with urlopen(zapytanie, timeout=15) as odpowiedz:
        return odpowiedz.read().decode(
            "utf-8",
            errors="replace"
        )


def odczytaj_date(adres):
    html = pobierz_html(adres)

    analizator = Analizator()
    analizator.feed(html)

    tekst = " ".join(
        " ".join(analizator.tekst_daty).split()
    )

    return tekst.split("|")[0].strip()

def zamien_date(tekst):

    miesiace = {
        "stycznia": 1,
        "lutego": 2,
        "marca": 3,
        "kwietnia": 4,
        "maja": 5,
        "czerwca": 6,
        "lipca": 7,
        "sierpnia": 8,
        "września": 9,
        "października": 10,
        "listopada": 11,
        "grudnia": 12
    }

    wzorzec = (
        r"(\d{1,2})\s+"
        r"([a-ząćęłńóśźż]+)\s+"
        r"(\d{4})\s+"
        r"(\d{1,2}):(\d{2})"
    )

    wynik = re.search(
        wzorzec,
        tekst.lower()
    )

    if not wynik:
        return datetime.min

    dzien, miesiac, rok, godzina, minuta = wynik.groups()

    numer_miesiaca = miesiace.get(miesiac)

    if not numer_miesiaca:
        return datetime.min

    return datetime(
        int(rok),
        numer_miesiaca,
        int(dzien),
        int(godzina),
        int(minuta)
    )

print("MaxBridge - automatyczna aktualizacja")

try:
    html = pobierz_html(STRONA)

    analizator = Analizator()
    analizator.feed(html)

    aktualnosci = []
    znalezione_adresy = set()

    for element in analizator.linki:

        adres = urljoin(BAZA, element["link"])

        if not adres.startswith(STRONA + "/"):
            continue

        if adres in znalezione_adresy:
            continue

        znalezione_adresy.add(adres)

        print("Pobieram:", element["tytul"])

        try:
            data = odczytaj_date(adres)
        except Exception as blad:
            print("Nie udało się odczytać daty:", blad)
            data = "Nieustalona"

        aktualnosci.append({
            "id": len(aktualnosci) + 1,
            "tytul": element["tytul"],
            "opis": "Aktualność ze strony PZBS.",
            "data": data,
            "link": adres
        })

        if len(aktualnosci) == 15:
            break

    # Sortujemy aktualności według daty
    aktualnosci.sort(
        key=lambda news: zamien_date(news["data"]),
        reverse=True
    )

    # Wybieramy trzy najnowsze
    aktualnosci = aktualnosci[:3]

    # Nadajemy identyfikatory
    for numer, news in enumerate(aktualnosci, start=1):
        news["id"] = numer

    # Zapisujemy aktualności
    if len(aktualnosci) == 3:

        plik = (
            Path(__file__).resolve().parent
            / "aktualnosci.json"
        )

        with open(plik, "w", encoding="utf-8") as f:
            json.dump(
                aktualnosci,
                f,
                ensure_ascii=False,
                indent=4
            )

        print("\nZapisano trzy aktualności!")

        for news in aktualnosci:
            print(news["tytul"])
            print("Data:", news["data"])

    else:
        print("Nie znaleziono trzech aktualności.")
        print("Plik JSON nie został zmieniony.")

except Exception as blad:
    print("Błąd aktualizacji:", blad)        