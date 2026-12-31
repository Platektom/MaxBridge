"use strict";

/* =====================================
   MAXBRIDGE LAB - IMPORT PBN
   ===================================== */

let zaimportowaneRozdania = [];

const polePliku = document.getElementById("plik-pbn");
const przyciskImportu = document.getElementById("importuj-pbn");
const komunikat = document.getElementById("pbn-komunikat");

polePliku.addEventListener("change", () => {
    const plik = polePliku.files[0];

    if (plik) {
        przyciskImportu.disabled = false;

        komunikat.textContent =
            "Wybrano plik: " + plik.name;
    } else {
        przyciskImportu.disabled = true;

        komunikat.textContent =
            "Wybierz plik PBN, aby rozpocząć.";
    }
});
/* =====================================
   MAXBRIDGE LAB - ODCZYT PBN
   ===================================== */

const PBN_KIERUNKI = ["N", "E", "S", "W"];
const PBN_KOLORY = ["S", "H", "D", "C"];
const PBN_FIGURY = "AKQJT98765432";

const PBN_ZALOZENIA = {
    None: "Obie przed partią",
    NS: "NS po partii",
    EW: "EW po partii",
    All: "Obie po partii"
};

function odczytajRekePBN(tekst) {
    const kolory = tekst.split(".");

    if (kolory.length !== 4) {
        throw new Error("Nieprawidłowy zapis kolorów.");
    }

    const reka = [];

    kolory.forEach((figury, indeks) => {
        for (const figura of figury) {
            if (!PBN_FIGURY.includes(figura)) {
                throw new Error("Nieznana figura: " + figura);
            }

            reka.push({
                kolor: PBN_KOLORY[indeks],
                figura
            });
        }
    });

    if (reka.length !== 13) {
        throw new Error(
            "Ręka zawiera " + reka.length +
            " kart zamiast 13."
        );
    }

    return reka;
}

function odczytajRozdaniePBN(dane) {
    const numer = Number(dane.Board);

    if (!Number.isSafeInteger(numer) || numer < 1) {
        throw new Error("Nieprawidłowy numer rozdania.");
    }

    if (!PBN_KIERUNKI.includes(dane.Dealer)) {
        throw new Error("Nieprawidłowy rozdający.");
    }

    if (!Object.hasOwn(PBN_ZALOZENIA, dane.Vulnerable)) {
        throw new Error("Nieprawidłowe założenia.");
    }

    const dopasowanie =
        /^([NESW]):(.+)$/.exec(dane.Deal || "");

    if (!dopasowanie) {
        throw new Error("Nieprawidłowy znacznik Deal.");
    }

    const pierwszy = dopasowanie[1];
    const zapisyRak = dopasowanie[2].trim().split(/\s+/);

    if (zapisyRak.length !== 4) {
        throw new Error("Rozdanie musi zawierać cztery ręce.");
    }

    const rece = {};
    const wszystkieKarty = new Set();

    const indeksPoczatkowy =
        PBN_KIERUNKI.indexOf(pierwszy);

    zapisyRak.forEach((zapis, indeks) => {
        const kierunek = PBN_KIERUNKI[
            (indeksPoczatkowy + indeks) % 4
        ];

        const reka = odczytajRekePBN(zapis);

        for (const karta of reka) {
            const identyfikator = karta.kolor + karta.figura;

            if (wszystkieKarty.has(identyfikator)) {
                throw new Error(
                    "Powtórzona karta: " + identyfikator
                );
            }

            wszystkieKarty.add(identyfikator);
        }

        rece[kierunek] = reka;
    });

    if (wszystkieKarty.size !== 52) {
        throw new Error("Rozdanie nie zawiera 52 różnych kart.");
    }

    return {
        numer,
        rozdający: dane.Dealer,
        założenia: PBN_ZALOZENIA[dane.Vulnerable],
        rece
    };
}
function parsujPlikPBN(tekst) {
    const linie = tekst.replace(/\r\n?/g, "\n").split("\n");

    const rozdania = [];
    let dane = {};
    let numerBloku = 0;

    function zakonczBlok() {
        if (!Object.keys(dane).length) {
            return;
        }

        numerBloku++;

        if (dane.Deal !== undefined) {
            try {
                rozdania.push(odczytajRozdaniePBN(dane));
            } catch (blad) {
                throw new Error(
                    `Rozdanie ${dane.Board || numerBloku}: ` +
                    blad.message
                );
            }
        }

        dane = {};
    }

    for (const linia of linie) {
        const wiersz = linia.trim();

        if (!wiersz) {
            zakonczBlok();
            continue;
        }

        if (wiersz.startsWith("%") ||
            wiersz.startsWith(";")) {
            continue;
        }

        const dopasowanie =
            /^\[(\w+)\s+"([^"]*)"\]$/.exec(wiersz);

        if (!dopasowanie) {
            throw new Error(
                "Nieobsługiwany wiersz PBN: " + wiersz
            );
        }

        const [, nazwa, wartosc] = dopasowanie;

        if (Object.hasOwn(dane, nazwa)) {
            throw new Error(
                "Powtórzony znacznik: " + nazwa
            );
        }

        dane[nazwa] = wartosc;
    }

    zakonczBlok();

    if (rozdania.length === 0) {
        throw new Error("Nie znaleziono rozdań w pliku.");
    }

    const numery = new Set();

    for (const rozdanie of rozdania) {
        if (numery.has(rozdanie.numer)) {
            throw new Error(
                "Powtórzony numer rozdania: " + rozdanie.numer
            );
        }

        numery.add(rozdanie.numer);
    }

    return rozdania;
}
function pokazZaimportowaneRozdania() {
    const tabela = document.getElementById("pbn-lista");

    tabela.replaceChildren();

    for (const rozdanie of zaimportowaneRozdania) {
        const wiersz = document.createElement("tr");

        const numer = document.createElement("td");
        numer.textContent = rozdanie.numer;

        const rozdający = document.createElement("td");
        rozdający.textContent = rozdanie.rozdający;

        const założenia = document.createElement("td");
        założenia.textContent = rozdanie.założenia;

        const podglad = document.createElement("td");

        const przycisk = document.createElement("button");

        przycisk.type = "button";
        przycisk.className = "preview-button";
        przycisk.textContent = "Podgląd";

        przycisk.addEventListener("click", () => {
            pokazPodgladPBN(rozdanie);
        });

        podglad.appendChild(przycisk);

        wiersz.append(
            numer,
            rozdający,
            założenia,
            podglad
        );

        tabela.appendChild(wiersz);
    }
}

przyciskImportu.addEventListener("click", async () => {
    const plik = polePliku.files[0];

    if (!plik) {
        return;
    }

    przyciskImportu.disabled = true;
    document.getElementById("drukuj-pbn").disabled = true;

    try {
        const tekst = await plik.text();

        const noweRozdania = parsujPlikPBN(tekst);
        document.getElementById("pbn-podglad").hidden = true;
        zaimportowaneRozdania = noweRozdania;
        document.getElementById("drukuj-pbn").disabled = false;
        pokazZaimportowaneRozdania();

        document.getElementById("pbn-nazwa").textContent =
            plik.name;

        document.getElementById("pbn-liczba").textContent =
            noweRozdania.length;

        document.getElementById("pbn-status").textContent =
            "Zaimportowano";

        komunikat.textContent =
            `Pomyślnie zaimportowano ${noweRozdania.length} rozdań.`;

    } catch (blad) {
        zaimportowaneRozdania = [];

        document.getElementById("pbn-nazwa").textContent =
            "Brak";

        document.getElementById("pbn-liczba").textContent =
            "0";

        document.getElementById("pbn-status").textContent =
            "Błąd importu";

        document.getElementById("pbn-lista").replaceChildren();

        komunikat.textContent =
            "Błąd importu: " + blad.message;

        console.error(blad);

    } finally {
        przyciskImportu.disabled = false;
    }
});
/* =====================================
   MAXBRIDGE LAB - PODGLAD PBN
   ===================================== */

const PBN_PUNKTY = {
    A: 4,
    K: 3,
    Q: 2,
    J: 1
};

const PBN_SYMBOLE = {
    S: "♠",
    H: "♥",
    D: "♦",
    C: "♣"
};

function policzPCPBN(reka) {
    return reka.reduce(
        (suma, karta) =>
            suma + (PBN_PUNKTY[karta.figura] || 0),
        0
    );
}

function pokazRekePBN(kierunek, reka) {
    const element =
        document.getElementById("pbn-hand-" + kierunek);

    element.replaceChildren();

    const naglowek = document.createElement("h3");

    naglowek.textContent =
        kierunek + " | " + policzPCPBN(reka) + " PC";

    element.appendChild(naglowek);

    for (const kolor of PBN_KOLORY) {
        const karty = reka
            .filter(karta => karta.kolor === kolor)
            .sort((a, b) =>
                PBN_FIGURY.indexOf(a.figura) -
                PBN_FIGURY.indexOf(b.figura)
            );

        const wiersz = document.createElement("div");
        wiersz.className = "suit-row";

        const symbol = document.createElement("span");

        symbol.className =
            kolor === "H" || kolor === "D"
                ? "suit-symbol red-suit"
                : "suit-symbol";

        symbol.textContent = PBN_SYMBOLE[kolor];

        const wartosci = document.createElement("span");

        wartosci.textContent =
            karty.length
                ? karty.map(k => k.figura).join(" ")
                : "–";

        wiersz.append(symbol, wartosci);
        element.appendChild(wiersz);
    }
}

function pokazPodgladPBN(rozdanie) {
    const panel = document.getElementById("pbn-podglad");

    panel.hidden = false;

    document.getElementById("pbn-podglad-tytul").textContent =
        "Rozdanie nr " + rozdanie.numer;

    document.getElementById("pbn-podglad-info").textContent =
        "Rozdaje: " + rozdanie.rozdający +
        " | Założenia: " + rozdanie.założenia;

    for (const kierunek of PBN_KIERUNKI) {
        pokazRekePBN(
            kierunek,
            rozdanie.rece[kierunek]
        );
    }

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}
/* =====================================
   MAXBRIDGE LAB - DRUK IMPORTOWANYCH PBN
   ===================================== */

function przygotujWydrukPBN() {
    const kontener = document.getElementById("wydruk-pbn");

    kontener.replaceChildren();

    for (const rozdanie of zaimportowaneRozdania) {
        const strona = document.createElement("section");
        strona.className = "pbn-print-board";

        const tytul = document.createElement("h1");
        tytul.textContent = `MaxBridge LAB | Rozdanie ${rozdanie.numer}`;

        const informacje = document.createElement("p");
        informacje.textContent =
            `Rozdaje: ${rozdanie.rozdający} | ` +
            `Założenia: ${rozdanie.założenia}`;

        const diagram = document.createElement("div");
        diagram.className = "pbn-print-grid";

        for (const kierunek of PBN_KIERUNKI) {
            const reka = rozdanie.rece[kierunek];

            const panel = document.createElement("div");
            panel.className = `pbn-print-hand pbn-print-${kierunek}`;

            const naglowek = document.createElement("h2");
            naglowek.textContent =
                `${kierunek} | ${policzPCPBN(reka)} PC`;

            panel.appendChild(naglowek);

            for (const kolor of PBN_KOLORY) {
                const karty = reka
                    .filter(karta => karta.kolor === kolor)
                    .sort((a, b) =>
                        PBN_FIGURY.indexOf(a.figura) -
                        PBN_FIGURY.indexOf(b.figura)
                    );

                const wiersz = document.createElement("p");

                wiersz.textContent =
                    `${PBN_SYMBOLE[kolor]} ` +
                    (karty.length
                        ? karty.map(k => k.figura).join(" ")
                        : "–");

                if (kolor === "H" || kolor === "D") {
                    wiersz.className = "pbn-print-red";
                }

                panel.appendChild(wiersz);
            }

            diagram.appendChild(panel);
        }

        strona.append(tytul, informacje, diagram);
        kontener.appendChild(strona);
    }
}

function drukujZaimportowanePBN() {
    if (zaimportowaneRozdania.length === 0) {
        alert("Najpierw zaimportuj rozdania.");
        return;
    }

    przygotujWydrukPBN();
    window.print();
}

document
    .getElementById("drukuj-pbn")
    .addEventListener("click", drukujZaimportowanePBN);
