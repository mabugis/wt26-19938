Univerzitet u Sarajevu  
Elektrotehnički fakultet Sarajevo  
Računarstvo i informatika  
Predmet: Web tehnologije

Laboratorijska vježba br. 7:  
Express

# **1\. *Express***

Na prethodnim vježbama smo vidjeli kako je moguće napraviti server koji će osluškivati zahtjeve od klijenta. Kada klijent uputi zahtjev na neki *endpoint* (tj. URL), potrebno je da se desi neka akcija te da server pošalje klijentu odgovarajući odgovor. Proces određivanja kako će skripta odgovoriti u zavisnosti na koji *endpoint* je zahtjev došao se naziva ***rutiranje***. Rutiranje u običnoj Node.js skripti zna biti dosta naporno (na način koji je rađen na vježbi 6). Zbog toga ćemo, u svrhe rutiranja zahtjeva, koristiti *express framework*.

*Express* instaliramo i uključimo kao i dosadašnje pakete. Uključeni modul pozovemo kako bi dobili našu instancu aplikacije.

Rutiranje se radi korištenjem ***app.METODA(PUTANJA,FUNKCIJA)***, gdje je *app* instanca *express* aplikacije, *METODA* je HTTP metoda, *PUTANJA* je *path* dio URL-a na koji se zahtjev šalje i *FUNKCIJA* je funkcija kojom se detektuje ovakav zahtjev. Parametri *FUNKCIJA* su objekti *request* i *response*.

**Primjer 1:**

Napišimo primjer sa laboratorijske vježbe 6 koristeći *express*.

| const express \= require('express');const fs \= require('fs');const app \= express();// Omogucava citanje podataka poslanih iz HTML formeapp.use(express.urlencoded({ extended: true }));app.post('/', function (req, res) {    let tijelo \= req.body;    let novaLinija \= tijelo.ime \+ ',' \+                     tijelo.prezime \+ ',' \+                     tijelo.adresa \+ ',' \+                     tijelo.broj\_telefona;    fs.appendFile('imenik.txt', novaLinija \+ '\\r\\n', function (err) {        if (err) {            res.status(500).send('Upis nije uspio.');            return;        }        res.json({            message: 'Uspjesno dodan red',            data: novaLinija        });    });});app.listen(8080); |
| :---- |

Jedini dodatno instalirani paket koji se koristi u ovom primjeru je *express*. Sa *app.use* navodimo kakve sve formate podataka očekujemo:

* express.json() je za JSON,  
* express.urlencoded({ extended: true })) za *x-www-form-urlencoded* podatke.

Sa app.post se definira šta će se desiti kada POST zahtjev stigne na adresu *localhost:8080/*. Tijelo zahtjeva u *express*\-u možemo dobiti sa req.body.

Odgovor klijentu šaljemo sa res.json, dok se slanje statusnog koda može uraditi korištenjem metode res.status. Slanje odgovora je moguće uraditi i sa res.send. Više o ovome možete pročitati na [linku](https://expressjs.com/en/api.html#res).

# **2\. Zadaci**

| Zadatke označene zelenom bojom je potrebno uraditi u toku laboratorijske vježbe. Ukoliko studenti tokom laboratorijske vježbe ne urade te zadatke, onda kući (najkasnije 8 sati prije početka naredne laboratorijske vježbe) moraju uraditi i zadatke označene zelenom bojom i zadatke označene narandžastom bojom.  Bez obzira da li se zadaci rade na vježbi ili kod kuće, obavezno ih je postaviti na odgovarajući *GitHub* repozitorij za vježbe. |
| :---- |

**Zadatak 1\.** U prethodni primjer dodajte pravilo da, ukoliko se pošalje GET zahtjev na “localhost:8080/unos”, se ispiše forma za unos koja ima polja: ime, prezime, adresa i broj\_telefona. Kada se uradi *submit* forme, treba se poslati POST zahtjev na *localhost:8080*. Odgovor nakon POST zahtjeva neka bude HTML tabela sa listom svih zapisa iz imenika.

**Napomena**: Formu možete vratiti korisniku korištenjem metode [***response.sendFile***](https://expressjs.com/en/api.html#res.sendFile). Napravite dokument *forma.html* i neka se u njemu nalazi HTML kod forme. Kada korisnik uputi zahtjev na */unos* pozovite metodu *sendFile*. Za rukovanje statičkim datotekama možete posjetiti [link](https://expressjs.com/en/starter/static-files.html).

**Zadatak 2\.** Napravite Express aplikaciju koja sadrži podatke o najmanje četiri ponude, pri čemu svaka ponuda ima jedinstveni identifikator, naziv i cijenu. Aplikacija treba omogućiti vraćanje informacija o pojedinačnoj ponudi putem *GET /ponude/:id*, kao i prikaz zbirnog izvještaja putem *GET /ponude/izvjestaj*. Prilikom početne implementacije registrujte rutu za vraćanje pojedinačne ponude prije rute za izvještaj.

Ako ponuda s traženim identifikatorom ne postoji, server treba vratiti HTTP status 404\. Testirajte pristup ruti */ponude/izvjestaj* i objasnite zbog čega Express može protumačiti riječ *izvjestaj* kao vrijednost parametra *id*, što može dovesti do toga da se zahtjev ne obrađuje očekivanom rutom. Nakon toga ispravite problem odgovarajućim redoslijedom definisanja ruta ili promjenom putanje za izvještaj. Implementirajte jedno od navedenih rješenja, a ukratko objasnite kako bi se problem mogao riješiti drugim pristupom.

Izvještaj treba prikazivati ukupan broj ponuda i njihovu ukupnu vrijednost, dok ruta za dohvat pojedinačne ponude mora nastaviti ispravno raditi i nakon izmjena.

**Zadatak 3\.** Napravite Express aplikaciju koja omogućava procjenu aktivnosti putem POST rute */procjena*. Ruta treba primati naziv aktivnosti i njeno trajanje, pri čemu se podaci mogu slati u JSON ili *application/x-www-form-urlencoded* formatu (recimo putem obične HTML forme). Omogućite obradu oba formata. Primljeno trajanje pretvorite u broj i provjerite da li je riječ o pozitivnoj i konačnoj numeričkoj vrijednosti. Za neispravne podatke server treba vratiti odgovarajući HTTP odgovor sa porukom greške.

Na osnovu unaprijed određenog praga trajanja, aplikacija treba klasifikovati aktivnost kao kratku ili dugu i vratiti JSON odgovor koji sadrži naziv aktivnosti i odgovarajuću oznaku. Osigurajte da aplikacija daje jednaku procjenu za iste podatke, bez obzira na format u kojem su poslani.