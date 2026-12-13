const http = require('http');
const fs = require('fs');
const url = require('url');

const PODRAZUMIJEVANI_FORMAT = 'json';
const PODRZANI_FORMATI = ['json', 'xml'];

function posaljiGresku(res, status, poruka) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ greska: poruka }));
}

function napraviSazetak(sadrzaj) {
  let linije = sadrzaj.replace(/^﻿/, '').split(/\r?\n/);
  let brojZapisa = 0;
  let ukupnoSati = 0;
  let ukupnoLekcija = 0;

  for (let i = 1; i < linije.length; i++) {
    let linija = linije[i].trim();
    if (linija === '') continue;

    let kolone = linija.split(',');
    if (kolone.length !== 3) continue;

    let sati = Number(kolone[1]);
    let lekcije = Number(kolone[2]);
    if (isNaN(sati) || isNaN(lekcije)) continue;

    brojZapisa++;
    ukupnoSati += sati;
    ukupnoLekcija += lekcije;
  }

  let prosjekSati = 0;
  if (brojZapisa > 0) {
    prosjekSati = Math.round(ukupnoSati / brojZapisa * 100) / 100;
  }

  return {
    broj_zapisa: brojZapisa,
    ukupno_sati: ukupnoSati,
    ukupno_zavrsenih_lekcija: ukupnoLekcija,
    prosjek_sati: prosjekSati
  };
}

function sazetakUXml(sazetak) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<sazetak>\n';
  for (let kljuc in sazetak) {
    xml += '  <' + kljuc + '>' + sazetak[kljuc] + '</' + kljuc + '>\n';
  }
  xml += '</sazetak>';
  return xml;
}

http.createServer(function (req, res) {
  let adresa = new url.URL(req.url, 'http://localhost:8080');

  if (adresa.pathname !== '/sazetak') {
    posaljiGresku(res, 404, 'Ruta ne postoji. Koristite GET /sazetak?format=json ili GET /sazetak?format=xml.');
    return;
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    posaljiGresku(res, 405, 'Dozvoljena je samo GET metoda.');
    return;
  }

  let format = adresa.searchParams.get('format');
  if (format === null || format === '') {
    format = PODRAZUMIJEVANI_FORMAT;
  }
  format = format.toLowerCase();

  if (PODRZANI_FORMATI.indexOf(format) === -1) {
    posaljiGresku(res, 400, 'Format "' + format + '" nije podržan. Podržani formati su: json, xml.');
    return;
  }

  fs.readFile('podaci.csv', function (err, data) {
    if (err) {
      posaljiGresku(res, 500, 'Nije moguće pročitati datoteku podaci.csv.');
      return;
    }

    let sazetak = napraviSazetak(data.toString('utf-8'));

    if (format === 'json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(sazetak));
    } else {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(sazetakUXml(sazetak));
    }
  });
}).listen(8080);

console.log('Server sluša na http://localhost:8080');
