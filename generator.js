"use strict";

const kolory = [
    { symbol: "♠", nazwa: "pik" },
    { symbol: "♥", nazwa: "kier" },
    { symbol: "♦", nazwa: "karo" },
    { symbol: "♣", nazwa: "trefl" }
];

const figury = [
    "A", "K", "D", "W", "10",
    "9", "8", "7", "6", "5", "4", "3", "2"
];

const punkty = {
    A: 4,
    K: 3,
    D: 2,
    W: 1
};

const kierunki = ["N", "E", "S", "W"];
let numerRozdania = 0;
let aktualneRece = null;

const cyklZalozen = [
    "Obie przed partią",  // 1
    "NS po partii",       // 2
    "EW po partii",       // 3
    "Obie po partii",     // 4
    "NS po partii",       // 5
    "EW po partii",       // 6
    "Obie po partii",     // 7
    "Obie przed partią",  // 8
    "EW po partii",       // 9
    "Obie po partii",     // 10
    "Obie przed partią",  // 11
    "NS po partii",       // 12
    "Obie po partii",     // 13
    "Obie przed partią",  // 14
    "NS po partii",       // 15
    "EW po partii"        // 16
];

function aktualizujInformacjeRozdania() {
    const indeks = (numerRozdania - 1) % 16;

    const rozdający = kierunki[(numerRozdania - 1) % 4];
    const założenia = cyklZalozen[indeks];

    document.getElementById("numer-rozdania").textContent =
        numerRozdania;

    document.getElementById("rozdajacy").textContent =
        rozdający;

    document.getElementById("zalozenia").textContent =
        założenia;
}
function utworzTalie() {
    const talia = [];

    for (const kolor of kolory) {
        for (const figura of figury) {
            talia.push({
                kolor: kolor.symbol,
                figura: figura
            });
        }
    }

    return talia;
}

function losowaLiczba(max) {
    // Losowanie bez faworyzowania części indeksów.
    const zakres = 0x100000000;
    const limit = Math.floor(zakres / max) * max;
    const bufor = new Uint32Array(1);

    let liczba;

    do {
        crypto.getRandomValues(bufor);
        liczba = bufor[0];
    } while (liczba >= limit);

    return liczba % max;
}

function tasujTalie(talia) {
    for (let i = talia.length - 1; i > 0; i--) {
        const j = losowaLiczba(i + 1);

        [talia[i], talia[j]] = [talia[j], talia[i]];
    }

    return talia;
}

function policzPC(reka) {
    return reka.reduce(
        (suma, karta) => suma + (punkty[karta.figura] || 0),
        0
    );
}

function pokazReke(kierunek, reka) {
    const element = document.getElementById("hand-" + kierunek);

    element.replaceChildren();

    const naglowek = document.createElement("h3");
    naglowek.textContent =
        kierunek + " | " + policzPC(reka) + " PC";

    element.appendChild(naglowek);

    for (const kolor of kolory) {
        const karty = reka
            .filter(karta => karta.kolor === kolor.symbol)
            .sort((a, b) =>
                figury.indexOf(a.figura) -
                figury.indexOf(b.figura)
            );

        const wiersz = document.createElement("div");
        wiersz.className = "suit-row";

        const symbol = document.createElement("span");
        symbol.className =
            kolor.symbol === "♥" || kolor.symbol === "♦"
                ? "suit-symbol red-suit"
                : "suit-symbol";

        symbol.textContent = kolor.symbol;

        const wartosci = document.createElement("span");
        wartosci.textContent =
            karty.length
                ? karty.map(karta => karta.figura).join(" ")
                : "–";

        wiersz.append(symbol, wartosci);
        element.appendChild(wiersz);
    }
}

function losujRozdanie(numer = null) {
    if (numer !== null) {
        numerRozdania = numer;
    } else {
        numerRozdania++;
    }

    aktualizujInformacjeRozdania();

    const talia = tasujTalie(utworzTalie());

    const rece = {
        N: [],
        E: [],
        S: [],
        W: []
    };

    // Rozdajemy karty kolejno czterem graczom.
    talia.forEach((karta, indeks) => {
        const kierunek = kierunki[indeks % 4];
        rece[kierunek].push(karta);
    });

    // Zapamiętujemy aktualne rozdanie do eksportu PBN
    aktualneRece = rece;

    for (const kierunek of kierunki) {
        pokazReke(kierunek, rece[kierunek]);
    }

    document.getElementById("generator-status").textContent =
        "Wylosowano kompletne rozdanie: 52 karty, po 13 na rękę.";
}

document
    .getElementById("losuj-rozdanie")
    .addEventListener("click", () => losujRozdanie());
document
    .getElementById("generuj-numer")
    .addEventListener("click", () => {
        const input = document.getElementById("wybrany-numer");
        const numer = Number(input.value);

        if (
            !Number.isInteger(numer) ||
            numer < 1 ||
            numer > 999
        ) {
            alert("Wpisz numer rozdania od 1 do 999.");
            return;
        }

        losujRozdanie(numer);
    });
losujRozdanie();
document
    .getElementById("drukuj-rozdanie")
    .addEventListener("click", () => {
        window.print();
    });
/* =====================================
MAXBRIDGE LAB - EKSPORT PBN
===================================== */

function rekaDoPBN(reka) {

    const symbole = ["♠", "♥", "♦", "♣"];

    const zamienFigure = {
        "A": "A",
        "K": "K",
        "D": "Q",
        "W": "J",
        "10": "T"
    };

    return symbole.map(symbol => {

        const karty = reka
            .filter(karta => karta.kolor === symbol)
            .sort((a, b) =>
                figury.indexOf(a.figura) -
                figury.indexOf(b.figura)
            );

        return karty.map(karta =>
            zamienFigure[karta.figura] || karta.figura
        ).join("");

    }).join(".");
}


function eksportujPBN() {

    if (!aktualneRece) {
        alert("Najpierw wygeneruj rozdanie.");
        return;
    }

    const rozdający =
        kierunki[(numerRozdania - 1) % 4];

    const założenia =
        cyklZalozen[(numerRozdania - 1) % 16];

    const mapaZalozen = {
        "Obie przed partią": "None",
        "NS po partii": "NS",
        "EW po partii": "EW",
        "Obie po partii": "All"
    };

    const vulnerability = mapaZalozen[założenia];

    // W PBN ręce zapisujemy w kolejności N, E, S, W.
    const rozdanie = ["N", "E", "S", "W"]
        .map(kierunek =>
            rekaDoPBN(aktualneRece[kierunek])
        )
        .join(" ");

    const pbn = [
        '% PBN 2.1',
        '% EXPORT',
        '[Event "MaxBridge LAB"]',
        `[Board "${numerRozdania}"]`,
        `[Dealer "${rozdający}"]`,
        `[Vulnerable "${vulnerability}"]`,
        `[Deal "N:${rozdanie}"]`,
        ''
    ].join("\r\n");

    const blob = new Blob(
        [pbn],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download =
        `MaxBridge_rozdanie_${numerRozdania}.pbn`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}


document
    .getElementById("eksport-pbn")
    .addEventListener("click", eksportujPBN);