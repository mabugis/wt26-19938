// Zadatak 3 - pretraga kataloga AJAX-om (GET /katalog?naziv=...&kategorija=...)

const forma = document.getElementById("pretraga");
const poljeNaziv = document.getElementById("naziv");
const listaKategorija = document.getElementById("kategorija");
const poruka = document.getElementById("poruka");
const tabela = document.getElementById("rezultati");
const tijeloTabele = tabela.querySelector("tbody");

// zahtjev koji je u toku; nova pretraga ga prekida da stari rezultati ne bi prebrisali nove
let trenutniZahtjev = null;

function prikaziPoruku(tekst, klasa) {
  poruka.textContent = tekst;
  poruka.className = klasa;
}

function prikaziRezultate(zapisi) {
  tijeloTabele.innerHTML = "";

  if (zapisi.length === 0) {
    tabela.hidden = true;
    prikaziPoruku("Nema pronađenih rezultata.", "");
    return;
  }

  // textContent (a ne innerHTML) da se podaci prikazu kao tekst, a ne kao HTML
  for (const zapis of zapisi) {
    const red = document.createElement("tr");
    const celijaNaziv = document.createElement("td");
    const celijaKategorija = document.createElement("td");
    celijaNaziv.textContent = zapis.naziv;
    celijaKategorija.textContent = zapis.kategorija;
    red.appendChild(celijaNaziv);
    red.appendChild(celijaKategorija);
    tijeloTabele.appendChild(red);
  }

  tabela.hidden = false;
  prikaziPoruku("Pronađeno rezultata: " + zapisi.length, "");
}

function pretrazi() {
  const prethodni = trenutniZahtjev;
  trenutniZahtjev = null;
  if (prethodni !== null) {
    prethodni.abort();
  }

  // vrijednosti se kodiraju jer mogu sadrzavati razmake, &, =, slova sa kvacicama...
  const naziv = encodeURIComponent(poljeNaziv.value);
  const kategorija = encodeURIComponent(listaKategorija.value);

  tabela.hidden = true;
  prikaziPoruku("Učitavanje...", "ucitavanje");

  let ajax = new XMLHttpRequest();
  trenutniZahtjev = ajax;

  ajax.onreadystatechange = function () {
    if (ajax.readyState != 4 || ajax !== trenutniZahtjev) {
      return;
    }
    trenutniZahtjev = null;

    if (ajax.status == 200) {
      try {
        prikaziRezultate(JSON.parse(ajax.responseText));
      } catch (e) {
        prikaziPoruku("Greška: server je vratio neispravan odgovor.", "greska");
      }
    } else if (ajax.status == 0) {
      prikaziPoruku("Greška: server nije dostupan.", "greska");
    } else {
      let tekst = "Greška " + ajax.status + ": pretraga nije uspjela.";
      try {
        tekst = "Greška " + ajax.status + ": " + JSON.parse(ajax.responseText).greska;
      } catch (e) {
        // tijelo nije JSON, ostaje opsta poruka
      }
      prikaziPoruku(tekst, "greska");
    }
  };

  ajax.open("GET", "/katalog?naziv=" + naziv + "&kategorija=" + kategorija, true);
  ajax.timeout = 10000;
  ajax.send();
}

forma.addEventListener("submit", function (dogadjaj) {
  dogadjaj.preventDefault(); // bez ovoga bi forma ponovo ucitala stranicu
  pretrazi();
});
