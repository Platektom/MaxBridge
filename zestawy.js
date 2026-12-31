"use strict";

/* =====================================
   MAXBRIDGE LAB - GENERATOR ZESTAWOW
   ===================================== */

const KIERUNKI = ["N", "E", "S", "W"];

const KOLORY = ["S", "H", "D", "C"];

const FIGURY = [
    "A", "K", "Q", "J", "T",
    "9", "8", "7", "6", "5", "4", "3", "2"
];

const ZALOZENIA = [
    "Obie przed partią",
    "NS po partii",
    "EW po partii",
    "Obie po partii",
    "NS po partii",
    "EW po partii",
    "Obie po partii",
    "Obie przed partią",
    "EW po partii",
    "Obie po partii",
    "Obie przed partią",
    "NS po partii",
    "Obie po partii",
    "Obie przed partią",
    "NS po partii",
    "EW po partii"
];

let wygenerowanyZestaw = [];


/* Tworzenie talii */

function utworzTalieZestawu() {
    const talia = [];

    for (const kolor of KOLORY) {
        for (const figura of FIGURY) {
            talia.push({
                kolor,
                figura
            });
        }
    }

    return talia;
}


/* Losowanie liczby */

function losowaLiczbaZestawu(max) {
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


/* Tasowanie */

function tasujTalieZestawu(talia) {
    for (let i = talia.length - 1; i > 0; i--) {
        const j = losowaLiczbaZestawu(i + 1);

        [talia[i], talia[j]] = [talia[j], talia[i]];
    }

    return talia;
}


/* Generowanie pojedynczego rozdania */

function generujJednoRozdanie(numer) {
    const talia = tasujTalieZestawu(
        utworzTalieZestawu()
    );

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

    const rozdający = KIERUNKI[(numer - 1) % 4];

    const założenia = ZALOZENIA[(numer - 1) % 16];

    return {
        numer,
        rozdający,
        założenia,
        rece
    };
}


/* Wyświetlanie tabeli */

function pokazTabeleZestawu() {
    const tabela = document.getElementById("lista-rozd");

    tabela.replaceChildren();

    for (const rozdanie of wygenerowanyZestaw) {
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
            pokazPodgladRozdania(rozdanie);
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

    document.getElementById("suma-rozd").textContent =
        wygenerowanyZestaw.length;

    document.getElementById("status-zestawu").textContent =
        "Wygenerowano";

    document.getElementById("drukuj-zestaw").disabled = false;
}


/* Generowanie całego zestawu */

function generujZestaw() {
    const liczba = Number(
        document.getElementById("liczba-rozd").value
    );

    const pierwszy = Number(
        document.getElementById("pierwsze-rozd").value
    );

    if (
        !Number.isInteger(liczba) ||
        liczba < 1 ||
        liczba > 50
    ) {
        alert("Podaj liczbę rozdań od 1 do 50.");
        return;
    }

    if (
        !Number.isInteger(pierwszy) ||
        pierwszy < 1 ||
        pierwszy > 999
    ) {
        alert("Podaj numer pierwszego rozdania od 1 do 999.");
        return;
    }

    wygenerowanyZestaw = [];
    document.getElementById("podglad-zestawu").hidden = true;
    for (let i = 0; i < liczba; i++) {
        const numer = pierwszy + i;

        wygenerowanyZestaw.push(
            generujJednoRozdanie(numer)
        );
    }

    pokazTabeleZestawu();
    document.getElementById("eksport-zestawu").disabled = false;
    document.querySelector(
        ".tournament-notice"
    ).textContent =
        `Wygenerowano ${liczba} rozdań: ` +
        `od numeru ${pierwszy} do ${pierwszy + liczba - 1}.`;
}


/* Obsługa przycisku */

const przyciskGenerowania =
    document.getElementById("generuj-zestaw");

przyciskGenerowania.disabled = false;

przyciskGenerowania.addEventListener(
    "click",
    generujZestaw
);
/* =====================================
   MAXBRIDGE LAB - PODGLAD ROZDANIA
   ===================================== */

const PUNKTY_PC = {
    A: 4,
    K: 3,
    Q: 2,
    J: 1
};

const SYMBOLE_KOLOROW = {
    S: "♠",
    H: "♥",
    D: "♦",
    C: "♣"
};

function policzPunktyReki(reka) {
    return reka.reduce(
        (suma, karta) =>
            suma + (PUNKTY_PC[karta.figura] || 0),
        0
    );
}

function pokazRekeZestawu(kierunek, reka) {
    const element =
        document.getElementById("preview-" + kierunek);

    element.replaceChildren();

    const naglowek = document.createElement("h3");

    naglowek.textContent =
        kierunek + " | " + policzPunktyReki(reka) + " PC";

    element.appendChild(naglowek);

    for (const kolor of KOLORY) {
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

        symbol.textContent = SYMBOLE_KOLOROW[kolor];

        const wartosci = document.createElement("span");

        wartosci.textContent =
            karty.length
                ? karty.map(k => k.figura).join(" ")
                : "–";

        wiersz.append(symbol, wartosci);
        element.appendChild(wiersz);
    }
}

function pokazPodgladRozdania(rozdanie) {
    const panel = document.getElementById("podglad-zestawu");

    panel.hidden = false;

    document.getElementById("podglad-tytul").textContent =
        "Rozdanie nr " + rozdanie.numer;

    document.getElementById("podglad-informacje").textContent =
        "Rozdaje: " + rozdanie.rozdający +
        " | Założenia: " + rozdanie.założenia;

    for (const kierunek of KIERUNKI) {
        pokazRekeZestawu(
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
   MAXBRIDGE LAB - EKSPORT ZESTAWU PBN
   ===================================== */

function rekaZestawuDoPBN(reka) {

    return KOLORY.map(kolor => {

        const karty = reka
            .filter(karta => karta.kolor === kolor)
            .sort((a, b) =>
                FIGURY.indexOf(a.figura) -
                FIGURY.indexOf(b.figura)
            );

        return karty
            .map(karta => karta.figura)
            .join("");

    }).join(".");
}


function zalozeniaDoPBN(zalozenia) {

    const mapa = {
        "Obie przed partią": "None",
        "NS po partii": "NS",
        "EW po partii": "EW",
        "Obie po partii": "All"
    };

    return mapa[zalozenia];
}


function eksportujZestawPBN() {

    if (wygenerowanyZestaw.length === 0) {
        alert("Najpierw wygeneruj zestaw rozdań.");
        return;
    }

    const linie = [
        "% PBN 2.1",
        "% EXPORT",
        ""
    ];

    for (const rozdanie of wygenerowanyZestaw) {

        const rece = ["N", "E", "S", "W"]
            .map(kierunek =>
                rekaZestawuDoPBN(
                    rozdanie.rece[kierunek]
                )
            )
            .join(" ");

        linie.push(
            '[Event "MaxBridge LAB"]',
            `[Board "${rozdanie.numer}"]`,
            `[Dealer "${rozdanie.rozdający}"]`,
            `[Vulnerable "${zalozeniaDoPBN(rozdanie.założenia)}"]`,
            `[Deal "N:${rece}"]`,
            ""
        );
    }

    const zawartosc = linie.join("\r\n");

    const blob = new Blob(
        [zawartosc],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const pierwszy =
        wygenerowanyZestaw[0].numer;

    const ostatni =
        wygenerowanyZestaw[
            wygenerowanyZestaw.length - 1
        ].numer;

    link.href = url;

    link.download =
        `MaxBridge_zestaw_${pierwszy}-${ostatni}.pbn`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}


/* Obsługa przycisku eksportu */

document
    .getElementById("eksport-zestawu")
    .addEventListener("click", eksportujZestawPBN);
/* =====================================
   MAXBRIDGE LAB - DRUK ZESTAWU
   ===================================== */

function przygotujWydrukZestawu() {
    const kontener = document.getElementById("wydruk-zestawu");

    kontener.replaceChildren();

    for (const rozdanie of wygenerowanyZestaw) {
        const strona = document.createElement("section");
        strona.className = "print-board";

        const tytul = document.createElement("h1");
        tytul.textContent = `MaxBridge LAB | Rozdanie ${rozdanie.numer}`;

        const informacje = document.createElement("p");
        informacje.textContent =
            `Rozdaje: ${rozdanie.rozdający} | ` +
            `Założenia: ${rozdanie.założenia}`;

        const diagram = document.createElement("div");
        diagram.className = "print-deal-grid";

        for (const kierunek of ["N", "W", "E", "S"]) {
            const reka = rozdanie.rece[kierunek];

            const panel = document.createElement("div");
            panel.className = `print-hand print-${kierunek}`;

            const naglowek = document.createElement("h2");
            naglowek.textContent =
                `${kierunek} | ${policzPunktyReki(reka)} PC`;

            panel.appendChild(naglowek);

            for (const kolor of KOLORY) {
                const karty = reka
                    .filter(karta => karta.kolor === kolor)
                    .sort((a, b) =>
                        FIGURY.indexOf(a.figura) -
                        FIGURY.indexOf(b.figura)
                    );

                const wiersz = document.createElement("p");
                wiersz.textContent =
                    `${SYMBOLE_KOLOROW[kolor]} ` +
                    (karty.length
                        ? karty.map(k => k.figura).join(" ")
                        : "–");

                if (kolor === "H" || kolor === "D") {
                    wiersz.className = "print-red";
                }

                panel.appendChild(wiersz);
            }

            diagram.appendChild(panel);
        }

        const srodek = document.createElement("div");
        srodek.className = "print-center";
        srodek.textContent = "N  •  E  •  S  •  W";

        diagram.appendChild(srodek);

        strona.append(tytul, informacje, diagram);
        kontener.appendChild(strona);
    }
}

function drukujZestaw() {
    if (wygenerowanyZestaw.length === 0) {
        alert("Najpierw wygeneruj zestaw.");
        return;
    }

    przygotujWydrukZestawu();
    window.print();
}

document
    .getElementById("drukuj-zestaw")
    .addEventListener("click", drukujZestaw);