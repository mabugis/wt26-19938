// Zadatak 2 - dugme pokrece dva nezavisna AJAX zahtjeva; svaki azurira samo svoj dio stranice

const dugme = document.getElementById("osvjezi");

// za svaki resurs: URL rute i div u kojem se prikazuju njegovi podaci
const resursi = [
  { url: "/citaonica", element: document.getElementById("citaonica") },
  { url: "/laboratorija", element: document.getElementById("laboratorija") }
];

// postavlja klasu (ucitavanje / uspjeh / greska) i tekst statusa unutar diva jednog resursa
function postaviStatus(element, stanje, poruka) {
  element.classList.remove("ucitavanje", "uspjeh", "greska");
  element.classList.add(stanje);
  element.querySelector(".status").textContent = poruka;
}

function vrijemeSada() {
  return new Date().toLocaleTimeString("bs-BA");
}

// salje jedan asinhroni zahtjev i obradjuje samo odgovor tog resursa;
// poZavrsetku se poziva tacno jednom, bez obzira da li je zahtjev uspio ili ne
function ucitajResurs(resurs, poZavrsetku) {
  const element = resurs.element;
  const vrijednost = element.querySelector(".vrijednost");

  postaviStatus(element, "ucitavanje", "Učitavanje...");

  let ajax = new XMLHttpRequest();

  ajax.onreadystatechange = function () {
    if (ajax.readyState != 4) {
      return;
    }

    if (ajax.status == 200) {
      try {
        const podaci = JSON.parse(ajax.responseText);
        element.querySelector(".naziv").textContent = podaci.naziv;
        vrijednost.textContent = podaci.slobodnaMjesta;
        postaviStatus(element, "uspjeh", "Podaci uspješno učitani (" + vrijemeSada() + ").");
      } catch (e) {
        vrijednost.textContent = "–";
        postaviStatus(element, "greska", "Greška: server je vratio neispravan odgovor.");
      }
    } else {
      // status 0 znaci da odgovor nije ni stigao (server nije pokrenut, mreza, isteklo vrijeme)
      let poruka = "Greška: server nije dostupan.";
      if (ajax.status != 0) {
        poruka = "Greška " + ajax.status + ": podaci nisu dostupni.";
        try {
          poruka = "Greška " + ajax.status + ": " + JSON.parse(ajax.responseText).greska;
        } catch (e) {
          // tijelo nije JSON, ostaje opsta poruka
        }
      }
      vrijednost.textContent = "–"; // stara vrijednost se ne prikazuje kao da je trenutna
      postaviStatus(element, "greska", poruka);
    }

    poZavrsetku();
  };

  ajax.open("GET", resurs.url, true);
  ajax.timeout = 10000; // nakon 10 s zahtjev se prekida (readyState 4, status 0)
  ajax.send();
}

function osvjeziSve() {
  // dugme je onemoguceno dok oba zahtjeva ne zavrse
  dugme.disabled = true;
  let preostalo = resursi.length;

  function jedanZavrsen() {
    preostalo--;
    if (preostalo === 0) {
      dugme.disabled = false;
    }
  }

  // oba zahtjeva se salju odmah, jedan ne ceka drugi;
  // odgovori mogu stici bilo kojim redoslijedom i svaki se prikazuje cim stigne
  for (const resurs of resursi) {
    ucitajResurs(resurs, jedanZavrsen);
  }
}

dugme.addEventListener("click", osvjeziSve);

// podaci se ucitaju i pri otvaranju stranice
osvjeziSve();
