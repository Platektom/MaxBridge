"use strict";

const grupy = ["reka1", "reka2", "linia"];

const koloryFormularza = [
    { kod: "S", symbol: "♠", nazwa: "Piki" },
    { kod: "H", symbol: "♥", nazwa: "Kiery" },
    { kod: "D", symbol: "♦", nazwa: "Kara" },
    { kod: "C", symbol: "♣", nazwa: "Trefle" }
];

function utworzPolaKolorow(grupa) {
    const kontener =
        document.getElementById(grupa + "-kolory");

    for (const kolor of koloryFormularza) {
        const wiersz = document.createElement("div");
        wiersz.className = "conditional-suit-row";

        const etykieta = document.createElement("label");
        etykieta.textContent =
            kolor.symbol + " " + kolor.nazwa;

        const zakres = document.createElement("div");
        zakres.className = "range-row";

        const minimum = document.createElement("input");
        minimum.type = "number";
        minimum.id = `${grupa}-${kolor.kod}-min`;
        minimum.min = "0";
        minimum.max = grupa === "linia" ? "26" : "13";
        minimum.value = "0";

        const maksimum = document.createElement("input");
        maksimum.type = "number";
        maksimum.id = `${grupa}-${kolor.kod}-max`;
        maksimum.min = "0";
        maksimum.max = grupa === "linia" ? "26" : "13";
        maksimum.value = grupa === "linia" ? "26" : "13";

        const separator = document.createElement("span");
        separator.textContent = "do";

        zakres.append(minimum, separator, maksimum);
        wiersz.append(etykieta, zakres);
        kontener.appendChild(wiersz);
    }
}

function aktualizujLinie() {
    const linia =
        document.getElementById("wybor-linii").value;

    document.getElementById("tytul-reka1").textContent =
        linia === "NS" ? "♠ Ręka N" : "♠ Ręka E";

    document.getElementById("tytul-reka2").textContent =
        linia === "NS" ? "♥ Ręka S" : "♥ Ręka W";

    document.getElementById("tytul-linia").textContent =
        "🏆 Linia " + linia;
}

for (const grupa of grupy) {
    utworzPolaKolorow(grupa);
}

document
    .getElementById("wybor-linii")
    .addEventListener("change", aktualizujLinie);

aktualizujLinie();
/* =====================================
   MAXBRIDGE LAB - WALIDACJA WARUNKOW
   ===================================== */

function pobierzZakres(grupa, parametr, limit) {
    const minPole = document.getElementById(
        `${grupa}-${parametr}-min`
    );

    const maxPole = document.getElementById(
        `${grupa}-${parametr}-max`
    );

    const min = Number(minPole.value);
    const max = Number(maxPole.value);

    if (
        minPole.value.trim() === "" ||
        maxPole.value.trim() === "" ||
        !Number.isInteger(min) ||
        !Number.isInteger(max) ||
        min < 0 ||
        max > limit ||
        min > max
    ) {
        throw new Error(
            `Nieprawidłowy zakres ${parametr} w panelu ${grupa}.`
        );
    }

    return { min, max };
}

function zakresyZgodne(a, b, suma) {
    return (
        a.min + b.min <= suma.max &&
        a.max + b.max >= suma.min
    );
}

function sprawdzNoweWarunki() {
    const grupy = ["reka1", "reka2", "linia"];
    const kolory = ["S", "H", "D", "C"];
    const dane = {};

    for (const grupa of grupy) {
        dane[grupa] = {
            pc: pobierzZakres(
                grupa,
                "pc",
                grupa === "linia" ? 40 : 37
            ),
            kolory: {}
        };

        for (const kolor of kolory) {
            dane[grupa].kolory[kolor] = pobierzZakres(
                grupa,
                kolor,
                grupa === "linia" ? 26 : 13
            );
        }
    }

    // Każda ręka musi mieć dokładnie 13 kart,
    // a cała linia dokładnie 26.
    for (const grupa of grupy) {
        const zakresy = Object.values(dane[grupa].kolory);

        const sumaMin = zakresy.reduce(
            (s, z) => s + z.min, 0
        );

        const sumaMax = zakresy.reduce(
            (s, z) => s + z.max, 0
        );

        const wymagane = grupa === "linia" ? 26 : 13;

        if (sumaMin > wymagane || sumaMax < wymagane) {
            throw new Error(
                `Nie można uzyskać ${wymagane} kart w panelu ${grupa}.`
            );
        }
    }

    // Sprawdzamy zgodność punktów obu rąk z linią.
    if (!zakresyZgodne(
        dane.reka1.pc,
        dane.reka2.pc,
        dane.linia.pc
    )) {
        throw new Error(
            "Zakres PC linii jest sprzeczny z zakresami obu rąk."
        );
    }

    // Sprawdzamy zgodność długości każdego koloru.
    for (const kolor of kolory) {
        const a = dane.reka1.kolory[kolor];
        const b = dane.reka2.kolory[kolor];
        const suma = dane.linia.kolory[kolor];

        if (!zakresyZgodne(a, b, suma)) {
            throw new Error(
                `Sprzeczne zakresy długości koloru ${kolor}.`
            );
        }

        if (a.min + b.min > 13) {
            throw new Error(
                `W obu rękach nie może być więcej niż 13 kart koloru ${kolor}.`
            );
        }
    }

    return dane;
}
const przyciskWarunkowy =
    document.getElementById("generuj-warunkowe");

const statusWarunkowy =
    document.getElementById("warunkowe-status");

przyciskWarunkowy.disabled = false;

przyciskWarunkowy.addEventListener("click", () => {
    const panel = document.getElementById("warunkowe-wynik");
    const eksport = document.getElementById("eksport-warunkowe");
    const druk = document.getElementById("drukuj-warunkowe");

    panel.hidden = true;
    eksport.disabled = true;
    druk.disabled = true;

    wygenerowaneWarunkowe = [];

    try {
        const liczba = pobierzLiczbeRozdan();
        const dane = sprawdzNoweWarunki();
        const uklady = znajdzUkladyLinii(dane);

        if (uklady.length === 0) {
            throw new Error(
                "Nie istnieje układ długości kolorów spełniający warunki."
            );
        }

        const linia =
            document.getElementById("wybor-linii").value;

        statusWarunkowy.textContent =
            "Trwa generowanie zestawu...";

        for (let numer = 1; numer <= liczba; numer++) {
            const losoweUklady = tasujKarty(uklady);

            let partnerzy = null;

            for (const uklad of losoweUklady) {
                partnerzy = przydzielKartyPartnerom(
                    uklad,
                    dane
                );

                if (partnerzy) {
                    break;
                }
            }

            if (!partnerzy) {
                throw new Error(
                    `Nie udało się wygenerować rozdania nr ${numer}.`
                );
            }

            const rece = zbudujPelneRozdanie(
                partnerzy,
                linia
            );

            wygenerowaneWarunkowe.push({
                numer,
                linia,
                rece
            });
        }

        aktualizujListeWarunkowych();
        pokazWybraneWarunkowe();

        statusWarunkowy.textContent =
            `✅ Wygenerowano ${liczba} rozdań spełniających warunki.`;

        eksport.disabled = false;
        druk.disabled = false;

    } catch (blad) {
        wygenerowaneWarunkowe = [];

        statusWarunkowy.textContent =
            "⚠️ " + blad.message;

        console.error(blad);
    }
});
/* =====================================
   MAXBRIDGE LAB - KONSTRUKCJA UKLADOW
   ===================================== */

const KOLORY_UKLADU = ["S", "H", "D", "C"];

function znajdzUkladyReki(zakresy) {
    const wyniki = [];

    function szukaj(indeks, uklad, suma) {
        if (indeks === KOLORY_UKLADU.length) {
            if (suma === 13) {
                wyniki.push({ ...uklad });
            }
            return;
        }

        const kolor = KOLORY_UKLADU[indeks];
        const zakres = zakresy[kolor];

        for (
            let liczba = zakres.min;
            liczba <= zakres.max;
            liczba++
        ) {
            if (suma + liczba > 13) {
                continue;
            }

            uklad[kolor] = liczba;

            szukaj(
                indeks + 1,
                uklad,
                suma + liczba
            );
        }
    }

    szukaj(0, {}, 0);

    return wyniki;
}

function znajdzUkladyLinii(dane) {
    const uklady1 = znajdzUkladyReki(
        dane.reka1.kolory
    );

    const uklady2 = znajdzUkladyReki(
        dane.reka2.kolory
    );

    const zgodne = [];

    for (const reka1 of uklady1) {
        for (const reka2 of uklady2) {
            let poprawny = true;

            for (const kolor of KOLORY_UKLADU) {
                const suma =
                    reka1[kolor] + reka2[kolor];

                const zakres =
                    dane.linia.kolory[kolor];

                if (
                    suma < zakres.min ||
                    suma > zakres.max ||
                    suma > 13
                ) {
                    poprawny = false;
                    break;
                }
            }

            if (poprawny) {
                zgodne.push({
                    reka1: { ...reka1 },
                    reka2: { ...reka2 }
                });
            }
        }
    }

    return zgodne;
}
/* =====================================
   MAXBRIDGE LAB - PRZYDZIELANIE KART
   ===================================== */

const FIGURY_KART = "AKQJT98765432";

const PUNKTY_KART = {
    A: 4,
    K: 3,
    Q: 2,
    J: 1
};

const KIERUNKI_KART = ["N", "E", "S", "W"];

const SYMBOLE_KART = {
    S: "♠",
    H: "♥",
    D: "♦",
    C: "♣"
};

function punktyKarty(karta) {
    return PUNKTY_KART[karta.figura] || 0;
}

function punktyReki(reka) {
    return reka.reduce(
        (suma, karta) => suma + punktyKarty(karta),
        0
    );
}

function losujIndeks(max) {
    const bufor = new Uint32Array(1);
    const zakres = 4294967296;
    const limit = Math.floor(zakres / max) * max;

    let liczba;

    do {
        crypto.getRandomValues(bufor);
        liczba = bufor[0];
    } while (liczba >= limit);

    return liczba % max;
}

function tasujKarty(karty) {
    const wynik = [...karty];

    for (let i = wynik.length - 1; i > 0; i--) {
        const j = losujIndeks(i + 1);

        [wynik[i], wynik[j]] = [wynik[j], wynik[i]];
    }

    return wynik;
}

function utworzTalieKart() {
    const talia = [];

    for (const kolor of KOLORY_UKLADU) {
        for (const figura of FIGURY_KART) {
            talia.push({ kolor, figura });
        }
    }

    return talia;
}

/*
 * Dobieramy karty dla dwóch rąk jednocześnie.
 * Dla każdego koloru sprawdzamy kombinacje kart
 * o wymaganych długościach.
 */


function zbudujPelneRozdanie(partnerzy, linia) {
    const rece = {
        N: [],
        E: [],
        S: [],
        W: []
    };

    const kierunek1 = linia === "NS" ? "N" : "E";
    const kierunek2 = linia === "NS" ? "S" : "W";

    rece[kierunek1] = partnerzy.reka1;
    rece[kierunek2] = partnerzy.reka2;

    const wykorzystane = new Set(
        [...partnerzy.reka1, ...partnerzy.reka2]
            .map(karta => karta.kolor + karta.figura)
    );

    const pozostale = tasujKarty(
        utworzTalieKart().filter(
            karta => !wykorzystane.has(
                karta.kolor + karta.figura
            )
        )
    );

    const przeciwnicy = KIERUNKI_KART.filter(
        kierunek =>
            kierunek !== kierunek1 &&
            kierunek !== kierunek2
    );

    rece[przeciwnicy[0]] = pozostale.slice(0, 13);
    rece[przeciwnicy[1]] = pozostale.slice(13, 26);

    return rece;
}
function pokazRekeWarunkowa(kierunek, reka) {
    const element = document.getElementById(
        "warunkowe-" + kierunek
    );

    element.replaceChildren();

    const naglowek = document.createElement("h3");

    naglowek.textContent =
        `${kierunek} | ${punktyReki(reka)} PC`;

    element.appendChild(naglowek);

    for (const kolor of KOLORY_UKLADU) {
        const karty = reka
            .filter(karta => karta.kolor === kolor)
            .sort((a, b) =>
                FIGURY_KART.indexOf(a.figura) -
                FIGURY_KART.indexOf(b.figura)
            );

        const wiersz = document.createElement("div");
        wiersz.className = "suit-row";

        const symbol = document.createElement("span");
        symbol.className =
            kolor === "H" || kolor === "D"
                ? "suit-symbol red-suit"
                : "suit-symbol";

        symbol.textContent = SYMBOLE_KART[kolor];

        const wartosci = document.createElement("span");

        wartosci.textContent = karty.length
            ? karty.map(karta => karta.figura).join(" ")
            : "–";

        wiersz.append(symbol, wartosci);
        element.appendChild(wiersz);
    }
}

function pokazPelneRozdanie(rece, linia) {
    const panel = document.getElementById("warunkowe-wynik");

    panel.hidden = false;

    document.getElementById("warunkowe-informacje").textContent =
        `Wygenerowano rozdanie dla linii ${linia}.`;

    for (const kierunek of KIERUNKI_KART) {
        pokazRekeWarunkowa(kierunek, rece[kierunek]);
    }
}
/* =====================================
   MAXBRIDGE LAB - OPTYMALIZACJA PAMIECI
   ===================================== */

function przydzielKartyPartnerom(uklad, dane) {

    const opcjeKolorow = KOLORY_UKLADU.map(kolor => {

        const karty = tasujKarty(
            utworzTalieKart().filter(
                karta => karta.kolor === kolor
            )
        );

        const ile1 = uklad.reka1[kolor];
        const ile2 = uklad.reka2[kolor];

        // Przechowujemy tylko jedną kombinację
        // dla każdej pary PC.
        const mapa = new Map();

        function wybierzPierwsza(start, wybrane1) {

            if (wybrane1.length === ile1) {

                const pozostale = karty.filter(
                    karta => !wybrane1.includes(karta)
                );

                wybierzDruga(
                    0,
                    [],
                    wybrane1,
                    pozostale
                );

                return;
            }

            for (
                let i = start;
                i <= karty.length - (ile1 - wybrane1.length);
                i++
            ) {
                wybrane1.push(karty[i]);

                wybierzPierwsza(i + 1, wybrane1);

                wybrane1.pop();
            }
        }

        function wybierzDruga(
            start,
            wybrane2,
            wybrane1,
            pozostale
        ) {

            if (wybrane2.length === ile2) {

                const pc1 = punktyReki(wybrane1);
                const pc2 = punktyReki(wybrane2);

                const klucz = `${pc1}-${pc2}`;

                if (!mapa.has(klucz)) {
                    mapa.set(klucz, {
                        reka1: [...wybrane1],
                        reka2: [...wybrane2],
                        pc1,
                        pc2
                    });
                }

                return;
            }

            for (
                let i = start;
                i <= pozostale.length - (ile2 - wybrane2.length);
                i++
            ) {
                wybrane2.push(pozostale[i]);

                wybierzDruga(
                    i + 1,
                    wybrane2,
                    wybrane1,
                    pozostale
                );

                wybrane2.pop();
            }
        }

        wybierzPierwsza(0, []);

        return [...mapa.values()];
    });

    const pamiec = new Map();

    function szukaj(indeks, pc1, pc2) {

        if (indeks === KOLORY_UKLADU.length) {

            const suma = pc1 + pc2;

            return (
                pc1 >= dane.reka1.pc.min &&
                pc1 <= dane.reka1.pc.max &&
                pc2 >= dane.reka2.pc.min &&
                pc2 <= dane.reka2.pc.max &&
                suma >= dane.linia.pc.min &&
                suma <= dane.linia.pc.max
            ) ? [] : null;
        }

        const klucz = `${indeks}-${pc1}-${pc2}`;

        if (pamiec.has(klucz)) {
            return pamiec.get(klucz);
        }

        for (const opcja of opcjeKolorow[indeks]) {

            const nowePC1 = pc1 + opcja.pc1;
            const nowePC2 = pc2 + opcja.pc2;

            if (
                nowePC1 > dane.reka1.pc.max ||
                nowePC2 > dane.reka2.pc.max ||
                nowePC1 + nowePC2 > dane.linia.pc.max
            ) {
                continue;
            }

            const dalsze = szukaj(
                indeks + 1,
                nowePC1,
                nowePC2
            );

            if (dalsze !== null) {

                const wynik = [opcja, ...dalsze];

                pamiec.set(klucz, wynik);

                return wynik;
            }
        }

        pamiec.set(klucz, null);

        return null;
    }

    const wybrane = szukaj(0, 0, 0);

    if (!wybrane) {
        return null;
    }

    return {
        reka1: wybrane.flatMap(opcja => opcja.reka1),
        reka2: wybrane.flatMap(opcja => opcja.reka2)
    };
}
/* =====================================
   MAXBRIDGE LAB - ZESTAWY WARUNKOWE
   ===================================== */

let wygenerowaneWarunkowe = [];

function pobierzLiczbeRozdan() {
    const pole = document.getElementById("liczba-warunkowych");
    const liczba = Number(pole.value);

    if (
        pole.value.trim() === "" ||
        !Number.isInteger(liczba) ||
        liczba < 1 ||
        liczba > 20
    ) {
        throw new Error(
            "Podaj liczbę rozdań od 1 do 20."
        );
    }

    return liczba;
}
/* =====================================
   MAXBRIDGE LAB - PODGLAD ZESTAWU
   ===================================== */

function aktualizujListeWarunkowych() {
    const wybor = document.getElementById("wybor-warunkowego");

    wybor.replaceChildren();

    wygenerowaneWarunkowe.forEach((rozdanie, indeks) => {
        const opcja = document.createElement("option");

        opcja.value = indeks;
        opcja.textContent = "Rozdanie " + rozdanie.numer;

        wybor.appendChild(opcja);
    });

    wybor.value = "0";
}

function pokazWybraneWarunkowe() {
    const wybor = document.getElementById("wybor-warunkowego");
    const indeks = Number(wybor.value);

    if (
        !Number.isInteger(indeks) ||
        indeks < 0 ||
        indeks >= wygenerowaneWarunkowe.length
    ) {
        return;
    }

    const rozdanie = wygenerowaneWarunkowe[indeks];

    pokazPelneRozdanie(
        rozdanie.rece,
        rozdanie.linia
    );

    document.getElementById("warunkowe-informacje").textContent =
        `Rozdanie nr ${rozdanie.numer} | Linia ${rozdanie.linia}`;

    document.getElementById("licznik-warunkowych").textContent =
        `${indeks + 1} z ${wygenerowaneWarunkowe.length}`;
}

document
    .getElementById("wybor-warunkowego")
    .addEventListener("change", pokazWybraneWarunkowe);
/* =====================================
MAXBRIDGE LAB - EKSPORT WARUNKOWY PBN
===================================== */

function rekaWarunkowaDoPBN(reka) {
    return KOLORY_UKLADU.map(kolor => {
        return reka
            .filter(karta => karta.kolor === kolor)
            .sort((a, b) =>
                FIGURY_KART.indexOf(a.figura) -
                FIGURY_KART.indexOf(b.figura)
            )
            .map(karta => karta.figura)
            .join("");
    }).join(".");
}

function zalozeniaWarunkowePBN(numer) {
    const cykl = [
        "None", "NS", "EW", "All",
        "NS", "EW", "All", "None",
        "EW", "All", "None", "NS",
        "All", "None", "NS", "EW"
    ];

    return cykl[(numer - 1) % 16];
}

function eksportujWarunkowePBN() {
    if (wygenerowaneWarunkowe.length === 0) {
        alert("Najpierw wygeneruj rozdania.");
        return;
    }

    const linie = [
        "% PBN 2.1",
        "% EXPORT",
        ""
    ];

    for (const rozdanie of wygenerowaneWarunkowe) {
        const numer = rozdanie.numer;

        const rozdający =
            KIERUNKI_KART[(numer - 1) % 4];

        const karty = KIERUNKI_KART
            .map(kierunek =>
                rekaWarunkowaDoPBN(
                    rozdanie.rece[kierunek]
                )
            )
            .join(" ");

        linie.push(
            '[Event "MaxBridge LAB - Generator warunkowy"]',
            `[Board "${numer}"]`,
            `[Dealer "${rozdający}"]`,
            `[Vulnerable "${zalozeniaWarunkowePBN(numer)}"]`,
            `[Deal "N:${karty}"]`,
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

    const ostatni =
        wygenerowaneWarunkowe.length;

    link.href = url;
    link.download =
        `MaxBridge_warunkowe_1-${ostatni}.pbn`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document
    .getElementById("eksport-warunkowe")
    .addEventListener("click", eksportujWarunkowePBN);

document.getElementById("drukuj-warunkowe")
    ?.addEventListener("click", () => {

        if (!wygenerowaneWarunkowe.length) {
            alert("Najpierw wygeneruj rozdania.");
            return;
        }

        const kontener = document.getElementById("wydruk-warunkowe");

        if (!kontener) {
            console.error("Nie znaleziono kontenera wydruku.");
            return;
        }

        kontener.replaceChildren();

        // Pierwsza strona: warunki generowania
        kontener.appendChild(utworzWarunkiDoDruku());

        // Kolejne strony: wygenerowane rozdania
        for (const rozklad of wygenerowaneWarunkowe) {
            kontener.appendChild(
                utworzRozdanieDoDruku(rozklad)
            );
        }

        window.print();
    });
function utworzRekeDoDruku(kierunek, reka) {
    const element = document.createElement("div");
    element.className = "druk-reka";

    const naglowek = document.createElement("h3");
    naglowek.textContent =
        `${kierunek} | ${punktyReki(reka)} PC`;

    element.appendChild(naglowek);

    for (const kolor of KOLORY_UKLADU) {
        const karty = reka
            .filter(karta => karta.kolor === kolor)
            .sort((a, b) =>
                FIGURY_KART.indexOf(a.figura) -
                FIGURY_KART.indexOf(b.figura)
            );

        const wiersz = document.createElement("div");
        wiersz.className = "suit-row";

        const symbol = document.createElement("span");
        symbol.className =
            kolor === "H" || kolor === "D"
                ? "suit-symbol red-suit"
                : "suit-symbol";

        symbol.textContent = SYMBOLE_KART[kolor];

        const wartosci = document.createElement("span");
        wartosci.textContent = karty.length
            ? karty.map(karta => karta.figura).join(" ")
            : "–";

        wiersz.append(symbol, wartosci);
        element.appendChild(wiersz);
    }

    return element;
}
function utworzRozdanieDoDruku(rozklad) {
    const strona = document.createElement("section");
    strona.className = "druk-rozdanie";

    const naglowek = document.createElement("h2");
    naglowek.textContent =
        `Rozdanie nr ${rozklad.numer}`;

    strona.appendChild(naglowek);

    const informacja = document.createElement("p");
    informacja.textContent =
        `Linia: ${rozklad.linia}`;

    strona.appendChild(informacja);

    const stol = document.createElement("div");
    stol.className = "druk-stol";

    for (const kierunek of ["N", "W", "E", "S"]) {
        const reka = utworzRekeDoDruku(
            kierunek,
            rozklad.rece[kierunek]
        );

        reka.classList.add(
            "druk-" + kierunek.toLowerCase()
        );

        stol.appendChild(reka);
    }

    strona.appendChild(stol);

    return strona;
}
function utworzWarunkiDoDruku() {
    const strona = document.createElement("section");
    strona.className = "druk-rozdanie druk-warunki";

    const naglowek = document.createElement("h2");
    naglowek.textContent = "MaxBridge LAB – Warunki generowania";
    strona.appendChild(naglowek);

    const linia = document.getElementById("wybor-linii").value;

    const podtytul = document.createElement("h3");
    podtytul.textContent = `Wybrana linia: ${linia}`;
    strona.appendChild(podtytul);

    function dodajGrupe(nazwa, grupa) {
        const panel = document.createElement("div");
        panel.className = "druk-warunki-grupa";

        const tytul = document.createElement("h3");
        tytul.textContent = nazwa;
        panel.appendChild(tytul);

        const pcMin = document.getElementById(`${grupa}-pc-min`).value;
        const pcMax = document.getElementById(`${grupa}-pc-max`).value;

        const opis = document.createElement("p");
        opis.textContent = `PC: ${pcMin}–${pcMax}`;
        panel.appendChild(opis);

        // Skrócony zapis długości kolorów
        const kolory = document.createElement("p");

        const zakresyKolorow = koloryFormularza.map(kolor => {
            const min = document.getElementById(
                `${grupa}-${kolor.kod}-min`
            ).value;

            const max = document.getElementById(
                `${grupa}-${kolor.kod}-max`
            ).value;

            return `${kolor.symbol} ${min}–${max}`;
        });

        kolory.textContent = zakresyKolorow.join(" | ");
        panel.appendChild(kolory);

        strona.appendChild(panel);
    }

    const reka1 = linia === "NS" ? "Ręka N" : "Ręka E";
    const reka2 = linia === "NS" ? "Ręka S" : "Ręka W";

    dodajGrupe(reka1, "reka1");
    dodajGrupe(reka2, "reka2");
    dodajGrupe(`Linia ${linia}`, "linia");

    return strona;
}