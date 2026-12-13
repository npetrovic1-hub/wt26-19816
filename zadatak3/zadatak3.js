// Zadatak 3 - POST /provjera: provjera može li se izdati tražena količina artikla
// Tijelo zahtjeva (x-www-form-urlencoded): sifra=A100&kolicina=5
// Provjera NE smanjuje zalihe - datoteka katalog.csv se samo čita.
// Pokretanje (iz foldera u kojem su zadatak3.js i katalog.csv): node zadatak3.js
//
// Odgovori:
//   200 - artikl pronađen (moze_se_izdati = true ili false, tj. dovoljna/nedovoljna količina)
//   400 - nedostaje šifra ili količina nije pozitivan cijeli broj
//   404 - nepoznata šifra (ili nepostojeća ruta)
//   405 - metoda nije POST
//   500 - greška pri čitanju kataloga
const http = require('http');
const fs = require('fs');
const url = require('url');

// Specijalne znakove mijenjamo da korisnički unos ne bi pokvario XML
function escapeXml(tekst) {
  return String(tekst)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Pravi XML od objekta (svaki ključ postaje jedan element) i šalje ga
function posaljiXml(res, status, korijen, polja) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<' + korijen + '>\n';
  for (let kljuc in polja) {
    xml += '  <' + kljuc + '>' + escapeXml(polja[kljuc]) + '</' + kljuc + '>\n';
  }
  xml += '</' + korijen + '>';

  res.writeHead(status, { 'Content-Type': 'application/xml; charset=utf-8' });
  res.end(xml);
}

// Traži artikl u sadržaju katalog.csv (prvi red je zaglavlje: sifra,naziv,dostupno)
// Vraća objekat artikla ili null ako šifra ne postoji
function pronadjiArtikl(sadrzaj, sifra) {
  let linije = sadrzaj.replace(/^﻿/, '').split(/\r?\n/);

  for (let i = 1; i < linije.length; i++) { // i = 1 -> preskačemo zaglavlje
    let kolone = linije[i].split(',');
    if (kolone.length !== 3) continue;

    if (kolone[0].trim() === sifra) {
      return {
        sifra: kolone[0].trim(),
        naziv: kolone[1].trim(),
        dostupno: Number(kolone[2])
      };
    }
  }
  return null;
}

http.createServer(function (req, res) {
  let adresa = new url.URL(req.url, 'http://localhost:8080');

  if (adresa.pathname !== '/provjera') {
    posaljiXml(res, 404, 'greska', { poruka: 'Ruta ne postoji. Koristite POST /provjera.' });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    posaljiXml(res, 405, 'greska', { poruka: 'Dozvoljena je samo POST metoda.' });
    return;
  }

  // Tijelo POST zahtjeva skupljamo kroz evente 'data' i 'end'
  let tijeloZahtjeva = '';
  req.setEncoding('utf8');
  req.on('data', function (dio) {
    tijeloZahtjeva += dio;
  });

  req.on('end', function () {
    let parametri = new url.URLSearchParams(tijeloZahtjeva);
    let sifra = (parametri.get('sifra') || '').trim();
    let kolicinaTekst = (parametri.get('kolicina') || '').trim();

    if (sifra === '') {
      posaljiXml(res, 400, 'greska', { poruka: 'Polje sifra je obavezno.' });
      return;
    }

    // 1) Provjera da je količina pozitivan cijeli broj (odbija npr. 0, -3, 2.5, abc)
    if (!/^\d+$/.test(kolicinaTekst) || Number(kolicinaTekst) <= 0) {
      posaljiXml(res, 400, 'greska', { poruka: 'Količina mora biti pozitivan cijeli broj.' });
      return;
    }
    let kolicina = Number(kolicinaTekst);

    fs.readFile('katalog.csv', function (err, data) {
      // Greška čitanja
      if (err) {
        posaljiXml(res, 500, 'greska', { poruka: 'Greška pri čitanju kataloga.' });
        return;
      }

      // 2) Traženje šifre u datoteci
      let artikl = pronadjiArtikl(data.toString('utf-8'), sifra);

      // Nepoznata šifra
      if (artikl === null) {
        posaljiXml(res, 404, 'greska', {
          poruka: 'Artikl sa traženom šifrom nije pronađen.',
          sifra: sifra
        });
        return;
      }

      // Zapis postoji, ali je dostupna količina u datoteci neispravna
      if (isNaN(artikl.dostupno)) {
        posaljiXml(res, 500, 'greska', { poruka: 'Zapis za ovu šifru u katalogu je neispravan.' });
        return;
      }

      // 3) Poređenje traženog i dostupnog (zalihe se ne mijenjaju)
      let dovoljno = kolicina <= artikl.dostupno;

      posaljiXml(res, 200, 'provjera', {
        sifra: artikl.sifra,
        trazeno: kolicina,
        dostupno: artikl.dostupno,
        moze_se_izdati: dovoljno,
        poruka: dovoljno ? 'Tražena količina je dostupna.' : 'Nedovoljna količina na stanju.'
      });
    });
  });
}).listen(8080);

console.log('Server sluša na http://localhost:8080');
