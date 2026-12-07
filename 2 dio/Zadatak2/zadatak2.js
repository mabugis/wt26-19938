// Zadatak 2 - stanje dva nezavisna resursa (citaonica i racunarska laboratorija)
//
// Pokretanje (iz foldera Vjezba7, nakon npm install): node "2 dio/Zadatak2/zadatak2.js"
// Otvoriti u pregledniku: http://localhost:8080/index.html
//
// GET http://localhost:8080/citaonica     -> { "naziv": "Čitaonica", "slobodnaMjesta": 17 }
// GET http://localhost:8080/laboratorija  -> { "naziv": "Računarska laboratorija", "slobodnaMjesta": 4 }
//
// Da bi se vidjelo da su zahtjevi nezavisni, server:
//   - svaki odgovor salje sa slucajnim kasnjenjem (pa odgovori stizu razlicitim redoslijedom),
//   - u priblizno 20% slucajeva vrati gresku 503 (da bi se vidio prikaz greske za jedan resurs),
//   - svaki put vrati drugi broj slobodnih mjesta (simulacija stanja koje se mijenja).

const express = require('express');
const path = require('path');

const app = express();

const VJEROVATNOCA_GRESKE = 0.2;
const MIN_KASNJENJE = 300; // ms
const MAX_KASNJENJE = 2500; // ms

const resursi = {
  citaonica: { naziv: 'Čitaonica', kapacitet: 40 },
  laboratorija: { naziv: 'Računarska laboratorija', kapacitet: 20 }
};

app.use(express.static(path.join(__dirname, 'public')));

function slucajanBroj(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// pravi handler za jedan resurs; svaki resurs ima svoju rutu, ali je logika ista
function napraviHandler(resurs) {
  return function (req, res) {
    setTimeout(function () {
      if (Math.random() < VJEROVATNOCA_GRESKE) {
        res.status(503).json({ greska: 'Podaci za resurs "' + resurs.naziv + '" trenutno nisu dostupni.' });
        return;
      }

      res.json({
        naziv: resurs.naziv,
        slobodnaMjesta: slucajanBroj(0, resurs.kapacitet)
      });
    }, slucajanBroj(MIN_KASNJENJE, MAX_KASNJENJE));
  };
}

app.get('/citaonica', napraviHandler(resursi.citaonica));
app.get('/laboratorija', napraviHandler(resursi.laboratorija));

app.listen(8080);

console.log('Server radi na http://localhost:8080/index.html');
