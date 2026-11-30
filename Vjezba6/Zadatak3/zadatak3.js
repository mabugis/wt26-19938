// Zadatak 3 - provjera da li se moze izdati trazena kolicina artikla iz katalog.csv
//
// Pokretanje: node zadatak3.js
// POST http://localhost:8080/provjera
// Tijelo (x-www-form-urlencoded): sifra=A100&kolicina=5
//
// Odgovori (uvijek XML):
//   200 - artikl pronadjen, <rezultat> je "dovoljno" ili "nedovoljno" (uz sifru, trazenu i dostupnu kolicinu)
//   400 - nedostaje sifra ili kolicina nije pozitivan cijeli broj
//   404 - nepoznata sifra (artikl ne postoji u katalogu)
//   500 - greska pri citanju datoteke katalog.csv
//   405 - metoda nije POST (zaglavlje Allow: POST)
// Provjera samo cita datoteku, zalihe se ne mijenjaju.

const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');

const putanjaDatoteke = path.join(__dirname, 'katalog.csv');

// sifra dolazi od klijenta, pa se specijalni znakovi moraju zamijeniti da XML ostane validan
function xmlEscape(tekst) {
  return String(tekst)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function posaljiXml(res, status, tijelo) {
  res.writeHead(status, { 'Content-Type': 'application/xml; charset=utf-8' });
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n' + tijelo);
}

function posaljiGresku(res, status, poruka) {
  posaljiXml(res, status, '<greska>' + xmlEscape(poruka) + '</greska>');
}

// vraca dostupnu kolicinu za sifru ili null ako sifra ne postoji
function pronadjiDostupno(sadrzaj, sifra) {
  const redovi = sadrzaj.split(/\r?\n/).filter(red => red.trim() !== '');
  redovi.shift(); // prvi red je zaglavlje
  for (const red of redovi) {
    const kolone = red.split(',');
    if (kolone[0].trim() === sifra) {
      return Number(kolone[2]);
    }
  }
  return null;
}

http.createServer(function (req, res) {
  const adresa = new url.URL(req.url, 'http://localhost');

  if (adresa.pathname !== '/provjera') {
    posaljiGresku(res, 404, 'Ruta ne postoji. Koristite POST /provjera.');
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Allow': 'POST', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Dozvoljena je samo POST metoda.');
    return;
  }

  let tijeloZahtjeva = '';
  req.setEncoding('utf8');
  req.on('data', function (data) {
    tijeloZahtjeva += data;
  });
  req.on('end', function () {
    const parametri = new url.URLSearchParams(tijeloZahtjeva);
    const sifra = (parametri.get('sifra') || '').trim();
    const kolicinaTekst = (parametri.get('kolicina') || '').trim();

    if (sifra === '') {
      posaljiGresku(res, 400, 'Polje sifra je obavezno.');
      return;
    }

    // dozvoljeni su samo pozitivni cijeli brojevi (npr. 0, -3, 2.5, abc i prazno se odbijaju)
    if (!/^[1-9]\d*$/.test(kolicinaTekst)) {
      posaljiGresku(res, 400, 'Količina mora biti pozitivan cijeli broj.');
      return;
    }
    const kolicina = Number(kolicinaTekst);

    fs.readFile(putanjaDatoteke, function (err, data) {
      if (err) {
        posaljiGresku(res, 500, 'Greška pri čitanju datoteke katalog.csv.');
        return;
      }

      const dostupno = pronadjiDostupno(data.toString('utf-8'), sifra);
      if (dostupno === null) {
        posaljiGresku(res, 404, 'Artikl sa šifrom ' + sifra + ' ne postoji.');
        return;
      }

      const rezultat = kolicina <= dostupno ? 'dovoljno' : 'nedovoljno';
      posaljiXml(res, 200,
        '<provjera>\n' +
        '  <sifra>' + xmlEscape(sifra) + '</sifra>\n' +
        '  <trazeno>' + kolicina + '</trazeno>\n' +
        '  <dostupno>' + dostupno + '</dostupno>\n' +
        '  <rezultat>' + rezultat + '</rezultat>\n' +
        '</provjera>');
    });
  });
}).listen(8080);

console.log('Server radi na http://localhost:8080/provjera');
