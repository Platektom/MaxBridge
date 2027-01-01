"use strict";

/* MAXBRIDGE LAB - GENERATOR WARUNKOWY */

const przycisk = document.getElementById("generuj-warunkowe");
const status = document.getElementById("warunkowe-status");

const kolory = ["S", "H", "D", "C"];

function pobierzWarunki() {
    const reka = document.getElementById("warunek-reka").value;

    const pcMin = Number(document.getElementById("pc-min").value);
    const pcMax = Number(document.getElementById("pc-max").value);

    const dlugosci = {};

    for (const kolor of kolory) {
        const pole = document.getElementById("dlugosc-" + kolor);

        dlugosci[kolor] = pole.value.trim() === ""
            ? null
            : Number(pole.value);
    }

    return { reka, pcMin, pcMax, dlugosci };
}

function sprawdzWarunki(warunki) {
    const { pcMin, pcMax, dlugosci } = warunki;

    if (
        !Number.isInteger(pcMin) ||
        !Number.isInteger(pcMax) ||
        pcMin < 0 ||
        pcMax > 37 ||
        pcMin > pcMax
    ) {
        return "Podaj prawidłowy zakres PC od 0 do 37.";
    }

    let suma = 0;
    let wszystkieOkreslone = true;

    for (const kolor of kolory) {
        const liczba = dlugosci[kolor];

        if (liczba === null) {
            wszystkieOkreslone = false;
            continue;
        }

        if (
            !Number.isInteger(liczba) ||
            liczba < 0 ||
            liczba > 13
        ) {
            return "Długość koloru musi wynosić od 0 do 13.";
        }

        suma += liczba;
    }

    if (suma > 13) {
        return "Suma długości kolorów przekracza 13 kart.";
    }

    if (wszystkieOkreslone && suma !== 13) {
        return "Suma czterech kolorów musi wynosić 13.";
    }

    return null;
}

/* =====================================
   MAXBRIDGE LAB - LOSOWANIE WARUNKOWE
   ===================================== */

const FIGURY = "AKQJT98765432";
const KIERUNKI = ["N", "E", "S", "W"];

const PUNKTY = {
    A: 4,
    K: 3,
    Q: 2,
    J: 1
};

const SYMBOLE = {
    S: "♠",
    H: "♥",
    D: "♦",
    C: "♣"
};

function utworzTalie() {
    const talia = [];

    for (const kolor of kolory) {
        for (const figura of FIGURY) {
            talia.push({ kolor, figura });
        }
    }

    return talia;
}

function losowyIndeks(max) {
    return Math.floor(Math.random() * max);
}

function tasujTalie(talia) {
    for (let i = talia.length - 1; i > 0; i--) {
        const j = losowyIndeks(i + 1);

        [talia[i], talia[j]] = [talia[j], talia[i]];
    }

    return talia;
}

function policzPC(reka) {
    return reka.reduce(
        (suma, karta) =>
            suma + (PUNKTY[karta.figura] || 0),
        0
    );
}

function policzDlugosc(reka, kolor) {
    return reka.filter(karta => karta.kolor === kolor).length;
}

function rekaSpelniaWarunki(reka, warunki) {
    const pc = policzPC(reka);

    if (pc < warunki.pcMin || pc > warunki.pcMax) {
        return false;
    }

    for (const kolor of kolory) {
        const wymagana = warunki.dlugosci[kolor];

        if (
            wymagana !== null &&
            policzDlugosc(reka, kolor) !== wymagana
        ) {
            return false;
        }
    }

    return true;
}

function wygenerujRozdanie(warunki) {
    const MAKS_PROB = 10000;

    for (let proba = 0; proba < MAKS_PROB; proba++) {
        const talia = tasujTalie(utworzTalie());

        const rece = {
            N: [],
            E: [],
            S: [],
            W: []
        };

        talia.forEach((karta, indeks) => {
            const kierunek = KIERUNKI[indeks % 4];

            rece[kierunek].push(karta);
        });

        if (rekaSpelniaWarunki(
            rece[warunki.reka],
            warunki
        )) {
            return rece;
        }
    }

    return null;
}

function pokazReke(kierunek, reka) {
    const element =
        document.getElementById("warunkowe-" + kierunek);

    element.replaceChildren();

    const naglowek = document.createElement("h3");

    naglowek.textContent =
        kierunek + " | " + policzPC(reka) + " PC";

    element.appendChild(naglowek);

    for (const kolor of kolory) {
        const karty = reka
            .filter(karta => karta.kolor === kolor)
            .sort((a, b) =>
                FIGURY.indexOf(a.figura) -
                FIGURY.indexOf(b.figura)
            );

        const wiersz = document.createElement("div");
        wiersz.className = "suit-row";

        const symbol = document.createElement("span");

        symbol.className =
            kolor === "H" || kolor === "D"
                ? "suit-symbol red-suit"
                : "suit-symbol";

        symbol.textContent = SYMBOLE[kolor];

        const wartosci = document.createElement("span");

        wartosci.textContent = karty.length
            ? karty.map(k => k.figura).join(" ")
            : "–";

        wiersz.append(symbol, wartosci);
        element.appendChild(wiersz);
    }
}

function pokazRozdanie(rece, warunki) {
    const panel = document.getElementById("warunkowe-wynik");

    panel.hidden = false;

    document.getElementById("warunkowe-informacje").textContent =
        "Warunki dotyczą ręki " + warunki.reka +
        " | PC: " + warunki.pcMin +
        "–" + warunki.pcMax;

    for (const kierunek of KIERUNKI) {
        pokazReke(kierunek, rece[kierunek]);
    }
}

/* Obsługa przycisku */

przycisk.disabled = false;

przycisk.addEventListener("click", () => {
    const warunki = pobierzWarunki();
    const blad = sprawdzWarunki(warunki);

    const panel = document.getElementById("warunkowe-wynik");

    panel.hidden = true;

    if (blad) {
        status.textContent = "⚠️ " + blad;
        return;
    }

    status.textContent = "Trwa wyszukiwanie rozdania...";

    const rece = wygenerujRozdanie(warunki);

    if (!rece) {
        status.textContent =
            "Nie znaleziono rozdania w limicie prób. " +
            "Spróbuj zmienić warunki.";
        return;
    }

    pokazRozdanie(rece, warunki);

    status.textContent =
        "✅ Wygenerowano rozdanie spełniające warunki.";
});
/* POPRAWKA DRUKOWANIA GENERATORA WARUNKOWEGO */

@media print {

    body.page - generator - warunkowy > header,
        body.page - generator - warunkowy > .page - title,
        body.page - generator - warunkowy > main,
        body.page - generator - warunkowy > footer {
        display: none!important;
    }

    body.page - generator - warunkowy #wydruk - warunkowe {
        display: block!important;
        visibility: visible!important;
        position: static!important;
        width: 100 % !important;
    }

    body.page - generator - warunkowy {
        background: white!important;
        margin: 0!important;
        padding: 0!important;
    }
}