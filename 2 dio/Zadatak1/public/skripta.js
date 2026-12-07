// Zadatak 1 - klik na karticu ucitava odgovarajucu stranicu AJAX-om i prikazuje je ispod menija

const linkovi = document.querySelectorAll("#meni a");
const sadrzaj = document.getElementById("sadrzaj");

// zahtjev koji je u toku; pamti se da bi ga novi klik mogao prekinuti
let trenutniZahtjev = null;

function ucitajStranicu(link) {
  // ako korisnik brzo klikne dvije kartice, odgovor na prvi zahtjev bi mogao stici posljednji
  // i prikazati pogresan sadrzaj, pa se prethodni zahtjev prekida.
  // abort() odmah poziva onreadystatechange (readyState 4, status 0), zato se zahtjev prvo
  // "zaboravi", pa njegov handler vidi da vise nije trenutni i ne ispisuje gresku
  const prethodni = trenutniZahtjev;
  trenutniZahtjev = null;
  if (prethodni !== null) {
    prethodni.abort();
  }

  for (const l of linkovi) {
    l.classList.toggle("aktivna", l === link);
  }

  let ajax = new XMLHttpRequest();
  trenutniZahtjev = ajax;

  ajax.onreadystatechange = function () {
    if (ajax.readyState != 4) {
      return;
    }
    // kod abort() readyState postaje 4 sa statusom 0, a taj zahtjev vise nije bitan
    if (ajax !== trenutniZahtjev) {
      return;
    }
    trenutniZahtjev = null;

    if (ajax.status == 200) {
      sadrzaj.innerHTML = ajax.responseText;
    } else if (ajax.status == 404) {
      sadrzaj.innerHTML = '<p class="greska">Greška: nepoznat URL</p>';
    } else {
      sadrzaj.innerHTML = '<p class="greska">Greška: stranicu nije moguće učitati (status ' + ajax.status + ').</p>';
    }
  };

  ajax.open("GET", link.getAttribute("href"), true);
  ajax.send();
}

for (const link of linkovi) {
  link.addEventListener("click", function (dogadjaj) {
    dogadjaj.preventDefault(); // sprjecava odlazak na novu stranicu (reload)
    ucitajStranicu(link);
  });
}

// na pocetku se prikazuje prva kartica
ucitajStranicu(linkovi[0]);
