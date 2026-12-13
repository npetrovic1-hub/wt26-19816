const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// imenik.txt se nalazi u istom folderu kao i ova skripta
const IMENIK = path.join(__dirname, 'imenik.txt');

// Omogucava citanje podataka poslanih iz HTML forme
app.use(express.urlencoded({ extended: true }));

// GET /unos - vraca formu za unos (forma.html)
app.get('/unos', function (req, res) {
    // sendFile zahtijeva apsolutnu putanju, zato koristimo __dirname
    res.sendFile(path.join(__dirname, 'forma.html'));
});

// Zamjenjuje specijalne HTML znakove da unos ne bi "pokvario" tabelu
function escapeHtml(tekst) {
    return String(tekst)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Pravi HTML tabelu od sadrzaja imenika
function napraviTabelu(sadrzaj) {
    let linije = sadrzaj.split(/\r?\n/).filter(function (linija) {
        return linija.trim() !== '';
    });

    let html = '<!DOCTYPE html>\n' +
        '<html>\n' +
        '<head>\n' +
        '<meta charset="UTF-8">\n' +
        '<title>Imenik</title>\n' +
        '</head>\n' +
        '<body>\n' +
        '<h1>Imenik</h1>\n' +
        '<table border="1">\n' +
        '<tr><th>Ime</th><th>Prezime</th><th>Adresa</th><th>Broj telefona</th></tr>\n';

    for (let i = 0; i < linije.length; i++) {
        let kolone = linije[i].split(',');
        html += '<tr>';
        for (let j = 0; j < 4; j++) {
            html += '<td>' + escapeHtml(kolone[j] || '') + '</td>';
        }
        html += '</tr>\n';
    }

    html += '</table>\n' +
        '<p><a href="/unos">Novi unos</a></p>\n' +
        '</body>\n' +
        '</html>';

    return html;
}

// POST / - dodaje novi red u imenik i vraca tabelu sa svim zapisima
app.post('/', function (req, res) {
    let tijelo = req.body;
    let novaLinija = tijelo.ime + ',' +
        tijelo.prezime + ',' +
        tijelo.adresa + ',' +
        tijelo.broj_telefona;

    fs.appendFile(IMENIK, novaLinija + '\r\n', function (err) {
        if (err) {
            res.status(500).send('Upis nije uspio.');
            return;
        }

        fs.readFile(IMENIK, 'utf8', function (err, sadrzaj) {
            if (err) {
                res.status(500).send('Citanje imenika nije uspjelo.');
                return;
            }
            res.send(napraviTabelu(sadrzaj));
        });
    });
});

app.listen(8080, function () {
    console.log('Server radi na http://localhost:8080 (forma: http://localhost:8080/unos)');
});
