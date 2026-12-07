// Zadatak 1 - web server za stranicu sa karticama (tab-ovima)
//
// Pokretanje (iz foldera Vjezba7, nakon npm install): node "2 dio/Zadatak1/zadatak1.js"
// Otvoriti u pregledniku: http://localhost:8080/index.html
//
// Server samo posluzuje staticke datoteke iz foldera public (index.html, stranica1-3.html, css, js).
// Sadrzaj kartica ucitava klijentski kod (public/skripta.js) putem XMLHttpRequest objekta,
// zato stranica mora biti otvorena preko servera, a ne dvoklikom na index.html.

const express = require('express');
const path = require('path');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));

app.listen(8080);

console.log('Server radi na http://localhost:8080/index.html');
