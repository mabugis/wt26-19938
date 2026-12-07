// Zadatak 1 - Primjer 1 (upis u imenik.txt) prosiren formom za unos i HTML tabelom svih zapisa
//
// Pokretanje (iz foldera Vjezba7, nakon npm install): node "1 dio/Zadatak1/zadatak1.js"
// GET  http://localhost:8080/unos -> forma.html (ime, prezime, adresa, broj_telefona)
// POST http://localhost:8080/     -> dodaje red u imenik.txt i vraca HTML tabelu sa svim zapisima
//
// Odgovori na POST:
//   200 - HTML tabela sa svim zapisima iz imenika (ukljucujuci novi)
//   400 - neko polje je prazno ili sadrzi zarez (zarez je separator kolona u imenik.txt)
//   500 - greska pri upisu ili citanju datoteke imenik.txt

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

// datoteke se traze pored skripte, pa skripta radi iz bilo kojeg foldera
const putanjaImenika = path.join(__dirname, 'imenik.txt');
const putanjaForme = path.join(__dirname, 'forma.html');

const POLJA = ['ime', 'prezime', 'adresa', 'broj_telefona'];

// Omogucava citanje podataka poslanih iz HTML forme
app.use(express.urlencoded({ extended: true }));

// vrijednosti dolaze od korisnika, pa se specijalni znakovi moraju zamijeniti prije umetanja u HTML
function htmlEscape(tekst) {
  return String(tekst)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function napraviTabelu(sadrzaj) {
  const redovi = sadrzaj.split(/\r?\n/).filter(red => red.trim() !== '');

  let tabela = '<table border="1">\n' +
    '  <tr><th>Ime</th><th>Prezime</th><th>Adresa</th><th>Broj telefona</th></tr>\n';
  for (const red of redovi) {
    const kolone = red.split(',');
    tabela += '  <tr>';
    for (let i = 0; i < POLJA.length; i++) {
      tabela += '<td>' + htmlEscape(kolone[i] || '') + '</td>';
    }
    tabela += '</tr>\n';
  }
  return tabela + '</table>';
}

function htmlStranica(naslov, tijelo) {
  return '<!DOCTYPE html>\n<html lang="bs">\n<head>\n  <meta charset="UTF-8">\n' +
    '  <title>' + naslov + '</title>\n</head>\n<body>\n' + tijelo + '\n</body>\n</html>';
}

app.get('/unos', function (req, res) {
  // sendFile zahtijeva apsolutnu putanju
  res.sendFile(putanjaForme);
});

app.post('/', function (req, res) {
  let tijelo = req.body || {};

  // svako polje mora postojati, ne smije biti prazno i ne smije sadrzavati zarez ili novi red,
  // jer bi to pokvarilo format imenik.txt (jedan zapis po redu, kolone odvojene zarezom)
  const vrijednosti = [];
  for (const polje of POLJA) {
    const vrijednost = typeof tijelo[polje] === 'string' ? tijelo[polje].trim() : '';
    if (vrijednost === '') {
      res.status(400).send(htmlStranica('Greška',
        '<p>Polje ' + polje + ' je obavezno.</p>\n<p><a href="/unos">Nazad na formu</a></p>'));
      return;
    }
    if (/[,\r\n]/.test(vrijednost)) {
      res.status(400).send(htmlStranica('Greška',
        '<p>Polje ' + polje + ' ne smije sadržavati zarez.</p>\n<p><a href="/unos">Nazad na formu</a></p>'));
      return;
    }
    vrijednosti.push(vrijednost);
  }

  let novaLinija = vrijednosti.join(',');

  fs.appendFile(putanjaImenika, novaLinija + '\r\n', function (err) {
    if (err) {
      res.status(500).send('Upis nije uspio.');
      return;
    }

    // nakon upisa se cita cijeli imenik da bi tabela sadrzavala sve zapise
    fs.readFile(putanjaImenika, function (err, data) {
      if (err) {
        res.status(500).send('Greška pri čitanju datoteke imenik.txt.');
        return;
      }

      res.send(htmlStranica('Imenik',
        '<h1>Imenik</h1>\n' + napraviTabelu(data.toString('utf-8')) +
        '\n<p><a href="/unos">Dodaj novi zapis</a></p>'));
    });
  });
});

app.listen(8080);

console.log('Server radi na http://localhost:8080/unos');
