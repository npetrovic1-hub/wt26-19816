const http = require('http');
const fs = require('fs');

http.createServer(function (req, res) {
  
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ greska: 'Dozvoljena je samo GET metoda.' }));
    return;
  }

  fs.readFile('imenik.txt', function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ greska: 'Nije moguće pročitati datoteku imenik.txt.' }));
      return;
    }

    
    let sadrzaj = data.toString('utf-8').replace(/^﻿/, '');
    let linije = sadrzaj.split(/\r?\n/); 
    let imenik = [];

    for (let i = 0; i < linije.length; i++) {
      let linija = linije[i].trim();
      if (linija === '') continue; 

      let kolone = linija.split(',');
      if (kolone.length !== 4) continue; 
      imenik.push({
        ime: kolone[0].trim(),
        prezime: kolone[1].trim(),
        adresa: kolone[2].trim(),
        broj_telefona: kolone[3].trim()
      });
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(imenik));
  });
}).listen(8080);

console.log('Server sluša na http://localhost:8080');
