// Zadatak 1 - sadrzaj imenik.txt (CSV: ime,prezime,adresa,broj telefona) vraca se kao JSON niz objekata
//
// Pokretanje: node zadatak1.js
// GET http://localhost:8080 (web preglednik ili Postman)

const http = require('http');
const fs = require('fs');
const path = require('path');

// datoteka se trazi pored skripte, pa skripta radi iz bilo kojeg foldera
const putanjaDatoteke = path.join(__dirname, 'imenik.txt');

http.createServer(function (req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Allow': 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Dozvoljena je samo GET metoda.');
    return;
  }

  fs.readFile(putanjaDatoteke, function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Greška pri čitanju datoteke imenik.txt.');
      return;
    }

    // buffer se pretvara u string, svaki neprazan red postaje jedan JSON objekat
    const redovi = data.toString('utf-8').split(/\r?\n/).filter(red => red.trim() !== '');
    const imenik = redovi.map(function (red) {
      const kolone = red.split(',');
      return {
        ime: kolone[0],
        prezime: kolone[1],
        adresa: kolone[2],
        broj_telefona: kolone[3]
      };
    });

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(imenik)); // JSON.stringify daje validan JSON (dvostruki navodnici)
  });
}).listen(8080);

console.log('Server radi na http://localhost:8080');
