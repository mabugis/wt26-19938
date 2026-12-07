// Zadatak 3 - procjena aktivnosti (kratka/duga) putem POST /procjena, JSON ili x-www-form-urlencoded
//
// Pokretanje (iz foldera Vjezba7, nakon npm install): node "1 dio/Zadatak3/zadatak3.js"
//
// GET  http://localhost:8080/          -> HTML forma (salje x-www-form-urlencoded na /procjena)
// POST http://localhost:8080/procjena
//   JSON:        Content-Type: application/json                   {"naziv": "Trčanje", "trajanje": 45}
//   forma:       Content-Type: application/x-www-form-urlencoded  naziv=Tr%C4%8Danje&trajanje=45
//
// Trajanje je u minutama. Aktivnost je "kratka" ako traje manje od PRAG_TRAJANJA minuta, inace "duga".
//
// Odgovori (uvijek JSON):
//   200 - { naziv, trajanje, oznaka } gdje je oznaka "kratka" ili "duga"
//   400 - nedostaje naziv, trajanje nije pozitivan konacan broj ili je JSON neispravan
//   415 - tijelo nije ni JSON ni x-www-form-urlencoded
//
// Isti podaci daju istu procjenu u oba formata: forma uvijek salje tekst ("45"), a JSON moze poslati
// tekst ili broj (45). Obje vrijednosti se pretvaraju funkcijom Number, pa se dalje radi sa istim brojem.

const express = require('express');
const path = require('path');

const app = express();

const PRAG_TRAJANJA = 60; // minuta

// oba parsera popunjavaju req.body, svaki za svoj Content-Type
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// forma za testiranje slanja u x-www-form-urlencoded formatu
app.use(express.static(path.join(__dirname, 'public')));

function greska(res, status, poruka) {
  res.status(status).json({ greska: poruka });
}

app.post('/procjena', function (req, res) {
  if (!req.is(['application/json', 'application/x-www-form-urlencoded'])) {
    greska(res, 415, 'Podaci se moraju poslati kao JSON ili application/x-www-form-urlencoded.');
    return;
  }

  const tijelo = req.body || {};

  // prihvata se samo tekst, jer forma uvijek salje tekst (npr. JSON broj ili niz se odbija)
  const naziv = typeof tijelo.naziv === 'string' ? tijelo.naziv.trim() : '';
  if (naziv === '') {
    greska(res, 400, 'Naziv aktivnosti je obavezan.');
    return;
  }

  // trajanje smije biti broj (JSON) ili tekst (JSON i forma); true, null, nizovi i objekti se odbijaju
  const ulaz = tijelo.trajanje;
  if (typeof ulaz !== 'number' && (typeof ulaz !== 'string' || ulaz.trim() === '')) {
    greska(res, 400, 'Trajanje je obavezno i mora biti broj.');
    return;
  }

  const trajanje = Number(ulaz);
  // Number.isFinite odbija NaN (npr. "abc") i Infinity, a > 0 odbija nulu i negativne brojeve
  if (!Number.isFinite(trajanje) || trajanje <= 0) {
    greska(res, 400, 'Trajanje mora biti pozitivan konačan broj.');
    return;
  }

  res.json({
    naziv: naziv,
    trajanje: trajanje,
    oznaka: trajanje < PRAG_TRAJANJA ? 'kratka' : 'duga'
  });
});

// neispravan JSON (npr. {"naziv": ) - express.json baca gresku koja se ovdje pretvara u JSON odgovor
app.use(function (err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    greska(res, 400, 'Tijelo zahtjeva nije ispravan JSON.');
    return;
  }
  next(err);
});

app.listen(8080);

console.log('Server radi na http://localhost:8080 (forma) i http://localhost:8080/procjena (POST)');
