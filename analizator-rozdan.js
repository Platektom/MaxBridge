"use strict";

// MAXBRIDGE LAB - ANALIZATOR RĘKI

const KOLORY_ANALIZY = [
    { id: "reka-piki", symbol: "♠", nazwa: "Piki" },
    { id: "reka-kiery", symbol: "♥", nazwa: "Kiery" },
    { id: "reka-kara", symbol: "♦", nazwa: "Kara" },
    { id: "reka-trefle", symbol: "♣", nazwa: "Trefle" }
];

const PUNKTY_HONOROWE = {
    A: 4,
    K: 3,
    D: 2,
    W: 1
};

const DOZWOLONE_KARTY = [
    "A", "K", "D", "W", "10",
    "9", "8", "7", "6", "5",
    "4", "3", "2"
];

function odczytajKarty(tekst) {
    const przygotowany = tekst
        .toUpperCase()
        .replace(/[\s,;]+/g, "");

    const karty = [];

    for (let i = 0; i < przygotowany.length; i++) {
        const znak = przygotowany[i];

        // Dziesiątka zapisana jako 10
        if (znak === "1" && przygotowany[i + 1] === "0") {
            karty.push("10");
            i++;
            continue;
        }

        // Dziesiątka zapisana jako T
        if (znak === "T") {
            karty.push("10");
            continue;
        }

        // Dama: Q lub D
        if (znak === "Q") {
            karty.push("D");
            continue;
        }

        // Walet: J lub W
        if (znak === "J") {
            karty.push("W");
            continue;
        }
        karty.push(znak);
    }

    return karty;
}

function analizujReke() {
    const status = document.getElementById("analiza-status");
    const wynik = document.getElementById("wynik-analizy");

    status.textContent = "";
    wynik.hidden = true;

    let wszystkieKarty = 0;
    let sumaPC = 0;

    const dlugosci = [];
    const szczegoly = [];

    for (const kolor of KOLORY_ANALIZY) {
        const tekst = document.getElementById(kolor.id).value;
        const karty = odczytajKarty(tekst);

        // Sprawdzenie poprawności kart
        for (const karta of karty) {
            if (!DOZWOLONE_KARTY.includes(karta)) {
                status.textContent =
                    `Nieprawidłowa karta "${karta}" w kolorze ${kolor.nazwa}.`;
                return;
            }
        }

        // Sprawdzenie powtarzających się kart
        if (new Set(karty).size !== karty.length) {
            status.textContent =
                `Powtarzające się karty w kolorze ${kolor.nazwa}.`;
            return;
        }

        let punktyKoloru = 0;

        for (const karta of karty) {
            punktyKoloru += PUNKTY_HONOROWE[karta] || 0;
        }

        sumaPC += punktyKoloru;
        wszystkieKarty += karty.length;
        dlugosci.push(karty.length);

        szczegoly.push({
            nazwa: kolor.nazwa,
            symbol: kolor.symbol,
            liczba: karty.length,
            punkty: punktyKoloru
        });
    }

    // Ręka musi zawierać 13 kart
    if (wszystkieKarty !== 13) {
        status.textContent =
            `Ręka zawiera ${wszystkieKarty} kart. Wymagane jest 13.`;
        return;
    }

    // Układ w kolejności: piki, kiery, kara, trefle
    const uklad = dlugosci.join("-");

    // Układ posortowany do oceny charakteru ręki
    const sortowane = [...dlugosci].sort((a, b) => b - a);
    const wzor = sortowane.join("-");

    const ukladyZrownowazone = [
        "4-3-3-3",
        "4-4-3-2",
        "5-3-3-2"
    ];

    const charakter = ukladyZrownowazone.includes(wzor)
        ? "Ręka zrównoważona"
        : "Ręka niezrównoważona";

    // Punkty za długość kolorów
    const punktyDlugosc = dlugosci.reduce(
        (suma, liczba) => suma + Math.max(0, liczba - 4),
        0
    );

    // Punkty za krótkość kolorów
    const punktyKrotkosc = dlugosci.reduce((suma, liczba) => {
        if (liczba === 0) return suma + 3;
        if (liczba === 1) return suma + 2;
        if (liczba === 2) return suma + 1;
        return suma;
    }, 0);

    // Wyświetlanie wyników
    document.getElementById("analiza-pc").textContent =
        `Punkty honorowe: ${sumaPC} PC`;

    // Wyświetlanie punktów dystrybucyjnych
    const wynikPC = document.getElementById("analiza-pc");

    wynikPC.textContent =
        `Punkty honorowe: ${sumaPC} PC`;

    // Usuwamy poprzednie wyniki PD i PK
    document.getElementById("analiza-pd")?.remove();
    document.getElementById("analiza-pk")?.remove();

    // Punkty za długość
    const wynikPD = document.createElement("p");
    wynikPD.id = "analiza-pd";
    wynikPD.textContent =
        `Punkty za długość kolorów: ${punktyDlugosc} PD`;

    // Punkty za krótkość
    const wynikPK = document.createElement("p");
    wynikPK.id = "analiza-pk";
    wynikPK.textContent =
        `Punkty za krótkość kolorów: ${punktyKrotkosc} PK`;

    wynikPC.after(wynikPD, wynikPK);

    document.getElementById("analiza-uklad").textContent =
        `Układ ♠-♥-♦-♣: ${uklad}`;

    document.getElementById("analiza-charakter").textContent =
        charakter;

    const kontener = document.getElementById("analiza-szczegoly");
    kontener.replaceChildren();

    for (const kolor of szczegoly) {
        const wiersz = document.createElement("p");

        wiersz.textContent =
            `${kolor.symbol} ${kolor.nazwa}: ` +
            `${kolor.liczba} kart, ${kolor.punkty} PC`;

        kontener.appendChild(wiersz);
    }

    wynik.hidden = false;
    status.textContent = "Analiza zakończona.";
}

document.getElementById("formularz-analizy")
    .addEventListener("submit", function (event) {
        event.preventDefault();
        analizujReke();
    });
// PRZEŁĄCZANIE TRYBU ANALIZY

document.getElementById("tryb-analizy")
    .addEventListener("change", function () {

        const tryb = this.value;

        const panelReka =
            document.getElementById("panel-jedna-reka");

        const panelRozdanie =
            document.getElementById("panel-cale-rozdanie");

        // Pokazujemy odpowiedni panel
        panelReka.hidden = tryb !== "reka";
        panelRozdanie.hidden = tryb !== "rozdanie";

        // Ukrywamy poprzednie wyniki
        document.getElementById("wynik-analizy").hidden = true;
        document.getElementById("wynik-rozdania").hidden = true;
    });
// =====================================
// MAXBRIDGE LAB - CZTERY RĘCE
// =====================================

const KIERUNKI_ROZDANIA = [
    { kod: "N", nazwa: "Północ" },
    { kod: "E", nazwa: "Wschód" },
    { kod: "S", nazwa: "Południe" },
    { kod: "W", nazwa: "Zachód" }
];

const KOLORY_ROZDANIA = [
    { kod: "S", symbol: "♠", nazwa: "Piki" },
    { kod: "H", symbol: "♥", nazwa: "Kiery" },
    { kod: "D", symbol: "♦", nazwa: "Kara" },
    { kod: "C", symbol: "♣", nazwa: "Trefle" }
];

function utworzFormularzRozdania() {
    const kontener = document.getElementById("pola-rozdania");

    kontener.replaceChildren();

    for (const kierunek of KIERUNKI_ROZDANIA) {
        const panel = document.createElement("div");
        panel.className = "conditional-subpanel";

        const naglowek = document.createElement("h3");
        naglowek.textContent =
            `Ręka ${kierunek.kod} – ${kierunek.nazwa}`;

        panel.appendChild(naglowek);

        for (const kolor of KOLORY_ROZDANIA) {
            const pole = document.createElement("div");
            pole.className = "conditional-field";

            const etykieta = document.createElement("label");
            etykieta.textContent =
                `${kolor.symbol} ${kolor.nazwa}`;

            const input = document.createElement("input");
            input.type = "text";
            input.id =
                `rozdanie-${kierunek.kod}-${kolor.kod}`;

            input.autocomplete = "off";

            etykieta.htmlFor = input.id;

            pole.append(etykieta, input);
            panel.appendChild(pole);
        }

        kontener.appendChild(panel);
    }
}

// Tworzymy pola po załadowaniu strony
utworzFormularzRozdania();

// =====================================
// WALIDACJA CAŁEGO ROZDANIA
// =====================================

function sprawdzCaleRozdanie() {
    const status = document.getElementById("rozdanie-status");
    status.textContent = "";

    const wszystkieKarty = new Set();
    const rece = {};

    for (const kierunek of KIERUNKI_ROZDANIA) {
        const reka = {};
        let liczbaKart = 0;

        for (const kolor of KOLORY_ROZDANIA) {
            const input = document.getElementById(
                `rozdanie-${kierunek.kod}-${kolor.kod}`
            );

            const karty = odczytajKarty(input.value);

            for (const karta of karty) {
                if (!DOZWOLONE_KARTY.includes(karta)) {
                    status.textContent =
                        `Nieprawidłowa karta ${karta} w ręce ${kierunek.kod}.`;
                    return null;
                }

                const identyfikator = `${kolor.kod}-${karta}`;

                if (wszystkieKarty.has(identyfikator)) {
                    status.textContent =
                        `Karta ${kolor.symbol}${karta} występuje więcej niż raz.`;
                    return null;
                }

                wszystkieKarty.add(identyfikator);
            }

            reka[kolor.kod] = karty;
            liczbaKart += karty.length;
        }

        if (liczbaKart !== 13) {
            status.textContent =
                `Ręka ${kierunek.kod} zawiera ${liczbaKart} kart zamiast 13.`;
            return null;
        }

        rece[kierunek.kod] = reka;
    }

    if (wszystkieKarty.size !== 52) {
        status.textContent =
            `Rozdanie zawiera ${wszystkieKarty.size} różnych kart zamiast 52.`;
        return null;
    }

    status.textContent = "Rozdanie jest poprawne: 52 różne karty.";
    return rece;
}
// =====================================
// OBSŁUGA PRZYCISKU ANALIZUJ ROZDANIE
// =====================================

document.getElementById("formularz-rozdania")
    .addEventListener("submit", function (event) {
        event.preventDefault();

        // Ukrywamy poprzedni wynik
        document.getElementById("wynik-rozdania").hidden = true;

        // Sprawdzamy poprawność kart
        const rece = sprawdzCaleRozdanie();

        if (!rece) {
            return;
        }

        // Obliczamy punkty wszystkich rąk
        const punkty = obliczPunktyRozdania(rece);

        // Przygotowujemy wynik
        const kontener = document.getElementById("rozdanie-bilans");
        kontener.replaceChildren();

        const naglowek = document.createElement("h3");
        naglowek.textContent = "Bilans punktów honorowych";
        kontener.appendChild(naglowek);

        // Punkty poszczególnych rąk
        for (const kierunek of ["N", "E", "S", "W"]) {
            const wiersz = document.createElement("p");

            wiersz.textContent =
                `Ręka ${kierunek}: ${punkty.rece[kierunek]} PC`;

            kontener.appendChild(wiersz);
        }

        // Punkty obu linii
        const liniaNS = document.createElement("h3");
        liniaNS.textContent = `Linia NS: ${punkty.NS} PC`;

        const liniaEW = document.createElement("h3");
        liniaEW.textContent = `Linia EW: ${punkty.EW} PC`;

        kontener.append(liniaNS, liniaEW);

        // Kontrola sumy 40 PC
        const suma = punkty.NS + punkty.EW;

        const kontrola = document.createElement("p");
        kontrola.textContent =
            `Suma punktów całego rozdania: ${suma} PC`;

        kontener.appendChild(kontrola);

        // Wyświetlamy cztery ręce w układzie brydżowym
        pokazReceRozdania(rece, punkty);

        // Pokazujemy wynik
        document.getElementById("wynik-rozdania").hidden = false;
    });
// =====================================
// OBLICZANIE PC CZTERECH RĄK
// =====================================

function obliczPunktyRozdania(rece) {
    const wyniki = {};

    for (const kierunek of KIERUNKI_ROZDANIA) {
        let punkty = 0;

        for (const kolor of KOLORY_ROZDANIA) {
            const karty = rece[kierunek.kod][kolor.kod];

            for (const karta of karty) {
                punkty += PUNKTY_HONOROWE[karta] || 0;
            }
        }

        wyniki[kierunek.kod] = punkty;
    }

    return {
        rece: wyniki,
        NS: wyniki.N + wyniki.S,
        EW: wyniki.E + wyniki.W
    };
}
// =====================================
// LOSOWANIE PEŁNEGO ROZDANIA
// =====================================

function wylosujRozdanie() {
    const figury = [
        "A", "K", "D", "W", "10",
        "9", "8", "7", "6", "5",
        "4", "3", "2"
    ];

    // Tworzymy pełną talię 52 kart
    const talia = [];

    for (const kolor of KOLORY_ROZDANIA) {
        for (const figura of figury) {
            talia.push({
                kolor: kolor.kod,
                figura: figura
            });
        }
    }

    // Tasowanie Fishera-Yatesa
    for (let i = talia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [talia[i], talia[j]] = [talia[j], talia[i]];
    }

    // Rozdajemy po 13 kart
    const rece = {
        N: talia.slice(0, 13),
        E: talia.slice(13, 26),
        S: talia.slice(26, 39),
        W: talia.slice(39, 52)
    };

    // Wypełniamy formularz
    for (const kierunek of KIERUNKI_ROZDANIA) {
        for (const kolor of KOLORY_ROZDANIA) {
            const karty = rece[kierunek.kod]
                .filter(karta => karta.kolor === kolor.kod)
                .map(karta => karta.figura);

            document.getElementById(
                `rozdanie-${kierunek.kod}-${kolor.kod}`
            ).value = karty.join("");
        }
    }

    document.getElementById("rozdanie-status").textContent =
        "Wylosowano kompletne rozdanie.";

    document.getElementById("wynik-rozdania").hidden = true;
}

// Obsługa przycisku losowania
document.getElementById("losuj-rozdanie")
    .addEventListener("click", wylosujRozdanie);

// =====================================
// WYŚWIETLANIE CZTERECH RĄK
// =====================================

function pokazReceRozdania(rece, punkty) {

    for (const kierunek of ["N", "E", "S", "W"]) {

        const kontener = document.getElementById(
            `analiza-${kierunek}`
        );

        kontener.replaceChildren();
        // Analiza układu ręki
        const analizaUkladu = analizujUkladRozdania(
            rece[kierunek]
        );

        const opisUkladu = document.createElement("p");
        opisUkladu.className = "analiza-uklad-reki";

        opisUkladu.textContent =
            `Układ: ${analizaUkladu.uklad}`;

        const opisCharakteru = document.createElement("p");
        opisCharakteru.className = "analiza-charakter-reki";

        opisCharakteru.textContent =
            analizaUkladu.charakter;

        kontener.append(opisUkladu, opisCharakteru);

        // Nagłówek ręki
        const naglowek = document.createElement("h3");
        naglowek.textContent =
            `${kierunek} | ${punkty.rece[kierunek]} PC`;

        kontener.appendChild(naglowek);

        // Cztery kolory
        for (const kolor of KOLORY_ROZDANIA) {

            const kolejnoscKart = [
                "A", "K", "D", "W", "10",
                "9", "8", "7", "6", "5",
                "4", "3", "2"
            ];

            const karty = [...rece[kierunek][kolor.kod]]
                .sort((a, b) =>
                    kolejnoscKart.indexOf(a) -
                    kolejnoscKart.indexOf(b)
                );

            const wiersz = document.createElement("div");
            wiersz.className = "suit-row";

            const symbol = document.createElement("span");
            symbol.className =
                kolor.kod === "H" || kolor.kod === "D"
                    ? "suit-symbol red-suit"
                    : "suit-symbol";

            symbol.textContent = kolor.symbol;

            const wartosci = document.createElement("span");
            wartosci.textContent =
                karty.length ? karty.join(" ") : "–";

            wiersz.append(symbol, wartosci);
            kontener.appendChild(wiersz);
        }
    }
}

// =====================================
// ANALIZA UKŁADU CZTERECH RĄK
// =====================================

function analizujUkladRozdania(reka) {

    const dlugosci = KOLORY_ROZDANIA.map(
        kolor => reka[kolor.kod].length
    );

    // Układ w kolejności ♠ ♥ ♦ ♣
    const uklad = dlugosci.join("-");

    // Układ posortowany do oceny charakteru ręki
    const sortowane = [...dlugosci]
        .sort((a, b) => b - a)
        .join("-");

    const ukladyZrownowazone = [
        "4-3-3-3",
        "4-4-3-2",
        "5-3-3-2"
    ];

    const charakter = ukladyZrownowazone.includes(sortowane)
        ? "Zrównoważona"
        : "Niezrównoważona";

    return {
        uklad,
        charakter
    };
}
// =====================================
// ODCZYT PLIKU PBN
// =====================================

let zawartoscPBN = "";

document.getElementById("plik-pbn-analiza")
    .addEventListener("change", async function (event) {

        const plik = event.target.files[0];
        const status = document.getElementById("rozdanie-status");

        if (!plik) {
            return;
        }

        // Ukrywamy poprzednie wyniki i wybór rozdania
        document.getElementById("wynik-rozdania").hidden = true;
        document.getElementById("wybor-rozdania-pbn-panel").hidden = true;

        try {
            zawartoscPBN = await plik.text();

            status.textContent =
                `Wczytano plik: ${plik.name}`;

            // Rozpoznajemy rozdania w pliku
            rozdaniaPBN = znajdzRozdaniaPBN(zawartoscPBN);

            // Przygotowujemy listę wyboru
            const lista = document.getElementById("wybor-rozdania-pbn");
            lista.replaceChildren();

            for (let i = 0; i < rozdaniaPBN.length; i++) {
                const opcja = document.createElement("option");

                opcja.value = String(i);
                opcja.textContent =
                    `Rozdanie ${rozdaniaPBN[i].numer}`;

                lista.appendChild(opcja);
            }

            // Pokazujemy listę, jeśli znaleziono rozdania
            document.getElementById(
                "wybor-rozdania-pbn-panel"
            ).hidden = rozdaniaPBN.length === 0;

            // Automatycznie wczytujemy pierwsze rozdanie
            if (rozdaniaPBN.length > 0) {
                lista.value = "0";
                wczytajWybraneRozdaniePBN();
            }

            status.textContent =
                `Wczytano ${rozdaniaPBN.length} rozdań z pliku ${plik.name}.`;

            console.log(
                "Zawartość pliku PBN:",
                zawartoscPBN
            );

        } catch (blad) {
            zawartoscPBN = "";
            status.textContent =
                "Nie udało się odczytać pliku PBN.";

            console.error(blad);
        }
    });
// =====================================
// ROZPOZNAWANIE ROZDAŃ PBN
// =====================================

let rozdaniaPBN = [];

function znajdzRozdaniaPBN(tekst) {
    const rozdania = [];

    // Rozdzielamy plik na bloki rozdań
    const bloki = tekst.split(
        /(?=\[Board\s+")/i
    );

    for (const blok of bloki) {
        const numer = blok.match(
            /\[Board\s+"([^"]+)"\]/i
        );

        const rozdanie = blok.match(
            /\[Deal\s+"([^"]+)"\]/i
        );

        if (!rozdanie) {
            continue;
        }

        rozdania.push({
            numer: numer ? numer[1] : String(rozdania.length + 1),
            zapis: rozdanie[1]
        });
    }

    return rozdania;
}
// =====================================
// ODCZYT CZTERECH RĄK Z PBN
// =====================================

function odczytajRozdaniePBN(zapis) {

    const czesci = zapis.trim().split(":");

    if (czesci.length !== 2) {
        throw new Error("Nieprawidłowy zapis rozdania PBN.");
    }

    const pierwszyKierunek = czesci[0].toUpperCase();

    const kolejnosc = ["N", "E", "S", "W"];

    const start = kolejnosc.indexOf(pierwszyKierunek);

    if (start === -1) {
        throw new Error("Nieprawidłowy kierunek w PBN.");
    }

    const recePBN = czesci[1].trim().split(/\s+/);

    if (recePBN.length !== 4) {
        throw new Error("PBN musi zawierać cztery ręce.");
    }

    const wynik = {};

    for (let i = 0; i < 4; i++) {
        const kierunek = kolejnosc[(start + i) % 4];

        const kolory = recePBN[i].split(".");

        if (kolory.length !== 4) {
            throw new Error(
                `Nieprawidłowy zapis kolorów ręki ${kierunek}.`
            );
        }

        wynik[kierunek] = {
            S: kolory[0],
            H: kolory[1],
            D: kolory[2],
            C: kolory[3]
        };
    }

    return wynik;
}
// =====================================
// WYBÓR ROZDANIA Z PBN
// =====================================

function wczytajWybraneRozdaniePBN() {
    const lista = document.getElementById("wybor-rozdania-pbn");
    const status = document.getElementById("rozdanie-status");

    const indeks = Number(lista.value);
    const rozdanie = rozdaniaPBN[indeks];

    if (!rozdanie) {
        return;
    }

    try {
        const rece = odczytajRozdaniePBN(rozdanie.zapis);

        for (const kierunek of ["N", "E", "S", "W"]) {
            for (const kolor of ["S", "H", "D", "C"]) {
                document.getElementById(
                    `rozdanie-${kierunek}-${kolor}`
                ).value = rece[kierunek][kolor];
            }
        }

        document.getElementById("wynik-rozdania").hidden = true;

        status.textContent =
            `Wczytano rozdanie ${rozdanie.numer} z pliku PBN.`;

    } catch (blad) {
        status.textContent = blad.message;
    }
}

// Reagujemy na wybór rozdania
document.getElementById("wybor-rozdania-pbn")
    .addEventListener("change", wczytajWybraneRozdaniePBN);