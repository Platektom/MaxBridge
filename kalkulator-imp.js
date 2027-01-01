"use strict";

// Dolne granice przedziałów standardowej skali IMP.
// Indeks tablicy odpowiada liczbie IMP.
const progiIMP = [
    0, 20, 50, 90, 130,
    170, 220, 270, 320, 370,
    430, 500, 600, 750, 900,
    1100, 1300, 1500, 1750, 2000,
    2250, 2500, 3000, 3500, 4000
];

function przeliczNaIMP(roznica) {
    const wartosc = Math.abs(roznica);
    let imp = 0;

    for (let i = 1; i < progiIMP.length; i++) {
        if (wartosc >= progiIMP[i]) {
            imp = i;
        } else {
            break;
        }
    }

    return Math.sign(roznica) * imp;
}

document.getElementById("formularz-imp")
    .addEventListener("submit", function (event) {
        event.preventDefault();

        const stolik1 = Number(
            document.getElementById("wynik-stolik1").value
        );

        const stolik2 = Number(
            document.getElementById("wynik-stolik2").value
        );

        const roznica = stolik1 - stolik2;
        const imp = przeliczNaIMP(roznica);

        document.getElementById("roznica-punktow").textContent =
            `Różnica zapisów: ${roznica > 0 ? "+" : ""}${roznica} pkt`;

        document.getElementById("liczba-imp").textContent =
            `Wynik: ${imp > 0 ? "+" : ""}${imp} IMP`;

        let opis;

        if (imp > 0) {
            opis = "Korzystniejszy wynik przy stoliku 1 (NS).";
        } else if (imp < 0) {
            opis = "Korzystniejszy wynik przy stoliku 2 (NS).";
        } else {
            opis = "Remis w punktacji IMP.";
        }

        document.getElementById("opis-imp").textContent = opis;
        document.getElementById("wynik-imp").hidden = false;
    });