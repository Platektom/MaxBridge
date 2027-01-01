"use strict";

const formularz = document.getElementById("formularz-zapisu");

formularz.addEventListener("submit", function (event) {
    event.preventDefault();

    const poziom = Number(document.getElementById("poziom").value);
    const kolor = document.getElementById("kolor").value;
    const kontra = Number(document.getElementById("kontra").value);
    const rozgrywajacy = document.getElementById("rozgrywajacy").value;
    const zalozenia = document.getElementById("zalozenia").value;
    const lewy = Number(document.getElementById("lewy").value);

    const linia = ["N", "S"].includes(rozgrywajacy) ? "NS" : "EW";

    const poPartii =
        zalozenia === "both" ||
        (zalozenia === "ns" && linia === "NS") ||
        (zalozenia === "ew" && linia === "EW");

    const wymaganeLewy = poziom + 6;
    const roznica = lewy - wymaganeLewy;

    let punkty = 0;
    const szczegoly = [];

    if (roznica >= 0) {
        // Punkty za zakontraktowane lewy
        let punktyKontraktowe;

        if (kolor === "NT") {
            punktyKontraktowe = 40 + (poziom - 1) * 30;
        } else {
            const wartoscLewy = ["C", "D"].includes(kolor) ? 20 : 30;
            punktyKontraktowe = poziom * wartoscLewy;
        }

        punktyKontraktowe *= kontra;
        punkty += punktyKontraktowe;
        szczegoly.push(`Kontrakt: ${punktyKontraktowe} pkt`);

        // Premia za dograną lub częściówkę
        const premia = punktyKontraktowe >= 100
            ? (poPartii ? 500 : 300)
            : 50;

        punkty += premia;
        szczegoly.push(`Premia: ${premia} pkt`);

        // Premia za szlemika lub szlema
        if (poziom === 6 || poziom === 7) {
            const premiaSzlemowa = poziom === 6
                ? (poPartii ? 750 : 500)
                : (poPartii ? 1500 : 1000);

            punkty += premiaSzlemowa;
            szczegoly.push(`Premia szlemowa: ${premiaSzlemowa} pkt`);
        }

        // Premia za zrealizowanie kontry lub rekontry
        if (kontra > 1) {
            const premiaKontry = kontra === 2 ? 50 : 100;
            punkty += premiaKontry;
            szczegoly.push(`Premia za kontrę: ${premiaKontry} pkt`);
        }

        // Nadróbki
        if (roznica > 0) {
            let wartoscNadrobki;

            if (kontra === 1) {
                wartoscNadrobki =
                    ["C", "D"].includes(kolor) ? 20 : 30;
            } else {
                wartoscNadrobki =
                    (poPartii ? 200 : 100) * (kontra / 2);
            }

            const sumaNadrobek = roznica * wartoscNadrobki;
            punkty += sumaNadrobek;
            szczegoly.push(`Nadróbki: ${sumaNadrobek} pkt`);
        }

    } else {
        // Wpadki
        const wpadki = -roznica;
        let kara = 0;

        if (kontra === 1) {
            kara = wpadki * (poPartii ? 100 : 50);
        } else {
            for (let i = 1; i <= wpadki; i++) {
                if (poPartii) {
                    kara += i === 1 ? 200 : 300;
                } else {
                    kara += i === 1 ? 100 : i <= 3 ? 200 : 300;
                }
            }

            if (kontra === 4) {
                kara *= 2;
            }
        }

        punkty = -kara;
        szczegoly.push(`Kara za ${wpadki} wpadki: ${kara} pkt`);
    }

    const zapisNS = linia === "NS" ? punkty : -punkty;
    const zapisEW = -zapisNS;

    const symbole = {
        C: "♣",
        D: "♦",
        H: "♥",
        S: "♠",
        NT: "BA"
    };

    const oznaczenieKontry =
        kontra === 2 ? "X" : kontra === 4 ? "XX" : "";

    document.getElementById("opis-kontraktu").textContent =
        `${poziom}${symbole[kolor]}${oznaczenieKontry} | ` +
        `Rozgrywający: ${rozgrywajacy} | Lewy: ${lewy}`;

    document.getElementById("wynik-punktowy").textContent =
        `NS: ${zapisNS > 0 ? "+" : ""}${zapisNS} | ` +
        `EW: ${zapisEW > 0 ? "+" : ""}${zapisEW}`;

    document.getElementById("szczegoly-zapisu").replaceChildren(
        ...szczegoly.map(tekst => {
            const p = document.createElement("p");
            p.textContent = tekst;
            return p;
        })
    );

    document.getElementById("wynik-zapisu").hidden = false;
});