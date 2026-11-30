// Zadatak 2 - sazetak podataka iz podaci.csv u JSON ili XML formatu
//
// Pokretanje: node zadatak2.js
// GET http://localhost:8080/sazetak?format=json
// GET http://localhost:8080/sazetak?format=xml
// GET http://localhost:8080/sazetak            -> podrazumijevani format je JSON
// GET http://localhost:8080/sazetak?format=csv -> 400 i poruka greske (format nije podrzan)

const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');

// datoteka se trazi pored skripte, pa skripta radi iz bilo kojeg foldera
const putanjaDatoteke = path.join(__dirname, 'podaci.csv');

// od sadrzaja CSV datoteke (predmet,sati,zavrsene_lekcije) pravi sazetak
function napraviSazetak(sadrzaj) {
  const redovi = sadrzaj.split(/\r?\n/).filter(red => red.trim() !== '');
  redovi.shift(); // prvi red je zaglavlje

  let ukupnoSati = 0;
  let ukupnoLekcija = 0;
  for (const red of redovi) {
    const kolone = red.split(',');
    ukupnoSati += Number(kolone[1]);
    ukupnoLekcija += Number(kolone[2]);
  }

  return {
    broj_zapisa: redovi.length,
    ukupno_sati: ukupnoSati,
    ukupno_zavrsenih_lekcija: ukupnoLekcija,
    prosjek_sati: Math.round(ukupnoSati / redovi.length * 100) / 100
  };
}

function uXml(sazetak) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<sazetak>\n';
  for (const kljuc in sazetak) {
    xml += '  <' + kljuc + '>' + sazetak[kljuc] + '</' + kljuc + '>\n';
  }
  return xml + '</sazetak>';
}

http.createServer(function (req, res) {
  // parametri URL-a se citaju pomocu url modula
  const adresa = new url.URL(req.url, 'http://localhost');

  if (adresa.pathname !== '/sazetak') {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Ruta ne postoji. Koristite GET /sazetak?format=json ili GET /sazetak?format=xml');
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { 'Allow': 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Dozvoljena je samo GET metoda.');
    return;
  }

  // kada parametar format nedostaje, koristi se JSON
  const format = (adresa.searchParams.get('format') || 'json').toLowerCase();

  // nepodrzan format se odbija prije citanja datoteke i ne vraca se sazetak
  if (format !== 'json' && format !== 'xml') {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Greška: format "' + format + '" nije podržan. Podržani formati su json i xml.');
    return;
  }

  fs.readFile(putanjaDatoteke, function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Greška pri čitanju datoteke podaci.csv.');
      return;
    }

    const sazetak = napraviSazetak(data.toString('utf-8'));

    if (format === 'xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(uXml(sazetak));
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(sazetak));
    }
  });
}).listen(8080);

console.log('Server radi na http://localhost:8080/sazetak');
