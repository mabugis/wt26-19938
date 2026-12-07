// Zadatak 3 - pretraga i filtriranje kataloga (naziv + kategorija) putem query parametara
//
// Pokretanje (iz foldera Vjezba7, nakon npm install): node "2 dio/Zadatak3/zadatak3.js"
// Otvoriti u pregledniku: http://localhost:8080/index.html
//
// GET http://localhost:8080/katalog?naziv=ja&kategorija=Voće  -> JSON niz zapisa koji zadovoljavaju OBA kriterija
//   naziv      - dio naziva, bez obzira na velika i mala slova; prazan ili izostavljen ne ogranicava rezultate
//   kategorija - tacan naziv kategorije; "Sve", prazna ili izostavljena ne ogranicava rezultate
//
// Odgovori:
//   200 - JSON niz (moze biti i prazan [] kada nista ne odgovara)
//   400 - parametar je poslan vise puta (npr. ?naziv=a&naziv=b), pa nije tekst

const express = require('express');
const path = require('path');

const app = express();

const KASNJENJE = 500; // ms, samo da bi se na stranici vidjela poruka o ucitavanju

const katalog = [
  { naziv: 'Jabuka', kategorija: 'Voće' },
  { naziv: 'Banana', kategorija: 'Voće' },
  { naziv: 'Šljiva', kategorija: 'Voće' },
  { naziv: 'Jagoda', kategorija: 'Voće' },
  { naziv: 'Mrkva', kategorija: 'Povrće' },
  { naziv: 'Krompir', kategorija: 'Povrće' },
  { naziv: 'Paprika', kategorija: 'Povrće' },
  { naziv: 'Jogurt', kategorija: 'Mliječni proizvodi' },
  { naziv: 'Sir', kategorija: 'Mliječni proizvodi' },
  { naziv: 'Kajmak', kategorija: 'Mliječni proizvodi' },
  { naziv: 'Čokolada', kategorija: 'Slatkiši' },
  { naziv: 'Keks', kategorija: 'Slatkiši' }
];

app.use(express.static(path.join(__dirname, 'public')));

app.get('/katalog', function (req, res) {
  const naziv = req.query.naziv === undefined ? '' : req.query.naziv;
  const kategorija = req.query.kategorija === undefined ? '' : req.query.kategorija;

  if (typeof naziv !== 'string' || typeof kategorija !== 'string') {
    res.status(400).json({ greska: 'Parametri naziv i kategorija smiju biti poslani samo jednom.' });
    return;
  }

  const trazeniNaziv = naziv.trim().toLowerCase();
  const trazenaKategorija = kategorija.trim();

  const rezultati = katalog.filter(function (zapis) {
    // includes('') je uvijek true, pa prazan naziv ne ogranicava rezultate
    const odgovaraNaziv = zapis.naziv.toLowerCase().includes(trazeniNaziv);
    const odgovaraKategorija = trazenaKategorija === '' || trazenaKategorija === 'Sve' ||
      zapis.kategorija === trazenaKategorija;
    return odgovaraNaziv && odgovaraKategorija;
  });

  setTimeout(function () {
    res.json(rezultati);
  }, KASNJENJE);
});

app.listen(8080);

console.log('Server radi na http://localhost:8080/index.html');
