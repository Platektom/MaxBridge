async function pobierzAktualnosci() {

    const kontener = document.getElementById("lista-aktualnosci");

    try {

        const odpowiedz = await fetch("aktualnosci.json");

        if (!odpowiedz.ok) {
            throw new Error("Nie udało się pobrać danych");
        }

        const aktualnosci = await odpowiedz.json();

        kontener.innerHTML = "";

        aktualnosci.slice(0, 3).forEach(news => {

            const karta = document.createElement("article");
            karta.className = "card";

            const tytul = document.createElement("h3");
            tytul.textContent = news.tytul;

            const opis = document.createElement("p");
            opis.textContent = news.opis;

            const data = document.createElement("p");
            data.textContent = "Data: " + news.data;

            const link = document.createElement("a");
            link.href = news.link;
            link.textContent = "Czytaj więcej";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            karta.append(tytul, opis, data, link);
            kontener.appendChild(karta);

        });

    } catch (blad) {

        kontener.textContent =
            "Nie udało się wczytać aktualności.";

        console.error(blad);

    }
}

pobierzAktualnosci();