// Zadatak 2 - ponude: GET /ponude/:id i GET /ponude/izvjestaj (problem redoslijeda ruta)
//
// Pokretanje (iz foldera Vjezba7, nakon npm install):
//   node "1 dio/Zadatak2/zadatak2.js"           -> ispravljena verzija (izvjestaj registrovan prije :id)
//   node "1 dio/Zadatak2/zadatak2.js" pocetno   -> pocetna verzija (:id registrovan prije izvjestaja)
//
// GET http://localhost:8080/ponude/2          -> 200 i JSON ponude sa id 2
// GET http://localhost:8080/ponude/99         -> 404 (ponuda ne postoji)
// GET http://localhost:8080/ponude/izvjestaj  -> 200 i JSON { broj_ponuda, ukupna_vrijednost }
//                                                (u pocetnoj verziji: 404 "Ponuda sa id izvjestaj ne postoji.")
//
// ----------------------------------------------------------------------------------------------
// Objasnjenje problema
//
// Express provjerava rute redoslijedom kojim su registrovane i zahtjev obradjuje PRVA ruta
// cija putanja odgovara URL-u. Putanja '/ponude/:id' znaci "/ponude/ pa bilo koji jedan segment",
// a taj segment se sprema u req.params.id. Express ne zna da id treba biti broj, pa i URL
// '/ponude/izvjestaj' odgovara toj ruti uz req.params.id = 'izvjestaj'.
//
// Ako je '/ponude/:id' registrovana prva, ona "pojede" zahtjev za izvjestaj: trazi se ponuda
// sa id 'izvjestaj', takva ne postoji i server vrati 404. Ruta '/ponude/izvjestaj' se nikada ne
// izvrsi, jer je odgovor vec poslan (handler ne poziva next()).
//
// Implementirano rjesenje: ruta '/ponude/izvjestaj' je registrovana PRIJE rute '/ponude/:id'.
// Tada se zahtjev za izvjestaj obradi odgovarajucom rutom, a svi ostali (/ponude/1, /ponude/2, ...)
// i dalje dolaze do rute sa parametrom.
//
// Drugi pristup: promijeniti putanju izvjestaja tako da se ne poklapa sa '/ponude/:id',
// npr. GET /izvjestaj/ponude ili GET /ponude-izvjestaj (ili samo GET /ponude?izvjestaj=da).
// Tada redoslijed registrovanja vise nije bitan, jer '/ponude/:id' ne moze odgovarati tim URL-ovima.
// (Moguce je i u ruti '/ponude/:id' pozvati next() kada id nije broj, pa Express nastavlja
// trazenje sljedece rute koja odgovara.)
// ----------------------------------------------------------------------------------------------

const express = require('express');

const app = express();

const ponude = [
  { id: 1, naziv: 'Vikend na Jahorini', cijena: 189.90 },
  { id: 2, naziv: 'Izlet u Mostar', cijena: 45.00 },
  { id: 3, naziv: 'Rafting na Neretvi', cijena: 75.50 },
  { id: 4, naziv: 'Obilazak Sarajeva', cijena: 25.00 },
  { id: 5, naziv: 'Kampovanje na Prokoškom jezeru', cijena: 60.00 }
];

function vratiPonudu(req, res) {
  const id = Number(req.params.id);
  const ponuda = ponude.find(p => p.id === id);

  if (ponuda === undefined) {
    res.status(404).json({ greska: 'Ponuda sa id ' + req.params.id + ' ne postoji.' });
    return;
  }

  res.json(ponuda);
}

function vratiIzvjestaj(req, res) {
  let ukupno = 0;
  for (const ponuda of ponude) {
    ukupno += ponuda.cijena;
  }

  res.json({
    broj_ponuda: ponude.length,
    ukupna_vrijednost: Math.round(ukupno * 100) / 100 // zaokruzivanje zbog gresaka u racunu sa decimalama
  });
}

if (process.argv[2] === 'pocetno') {
  // POCETNA implementacija: ruta sa parametrom je prva, pa /ponude/izvjestaj vraca 404
  app.get('/ponude/:id', vratiPonudu);
  app.get('/ponude/izvjestaj', vratiIzvjestaj);
  console.log('Pokrenuta je POČETNA verzija (ruta /ponude/:id je registrovana prije izvještaja).');
} else {
  // ISPRAVLJENO: specificnija (fiksna) putanja se registruje prije putanje sa parametrom
  app.get('/ponude/izvjestaj', vratiIzvjestaj);
  app.get('/ponude/:id', vratiPonudu);
}

app.listen(8080);

console.log('Server radi na http://localhost:8080/ponude/1 i http://localhost:8080/ponude/izvjestaj');
