const express = require('express');
const app = express();

const ponude = [
    { id: 1, naziv: 'Laptop', cijena: 1299.99 },
    { id: 2, naziv: 'Monitor', cijena: 349.50 },
    { id: 3, naziv: 'Tastatura', cijena: 79.90 },
    { id: 4, naziv: 'Mis', cijena: 39.99 },
    { id: 5, naziv: 'Slusalice', cijena: 120.00 }
];

app.get('/ponude/izvjestaj', function (req, res) {
    let ukupnaVrijednost = 0;
    for (let i = 0; i < ponude.length; i++) {
        ukupnaVrijednost += ponude[i].cijena;
    }
    ukupnaVrijednost = Math.round(ukupnaVrijednost * 100) / 100;

    res.json({
        ukupanBrojPonuda: ponude.length,
        ukupnaVrijednost: ukupnaVrijednost
    });
});

app.get('/ponude/:id', function (req, res) {
    let id = Number(req.params.id);
    let ponuda = ponude.find(function (p) {
        return p.id === id;
    });

    if (!ponuda) {
        res.status(404).json({ greska: 'Ponuda sa id ' + req.params.id + ' ne postoji.' });
        return;
    }

    res.json(ponuda);
});

app.listen(8080, function () {
    console.log('Server radi na http://localhost:8080');
});
