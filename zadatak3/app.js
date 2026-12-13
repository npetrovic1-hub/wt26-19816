const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Unaprijed određeni prag trajanja (u minutama).
// Aktivnost kraća od praga je "kratka", a aktivnost koja traje prag ili duže je "duga".
const PRAG_TRAJANJA = 60;

// Parseri tijela zahtjeva: JSON i application/x-www-form-urlencoded (HTML forma)
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Statička HTML forma za testiranje (GET /)
app.use(express.static(path.join(__dirname, 'public')));

// Pretvara primljeno trajanje u broj.
// JSON može poslati broj (45) ili string ("45"), a forma uvijek šalje string ("45"),
// pa se oba slučaja svode na istu numeričku vrijednost.
// Sve ostalo (niz, objekat, true/false, null) se smatra neispravnim.
function pretvoriTrajanje(vrijednost) {
  if (typeof vrijednost === 'number') {
    return vrijednost;
  }
  if (typeof vrijednost === 'string') {
    return Number(vrijednost.trim());
  }
  return NaN;
}

// Klasifikacija aktivnosti na osnovu praga
function klasifikuj(trajanje) {
  return trajanje < PRAG_TRAJANJA ? 'kratka' : 'duga';
}

app.post('/procjena', (req, res) => {
  // Dozvoljena su samo dva formata podataka
  if (!req.is(['application/json', 'application/x-www-form-urlencoded'])) {
    return res.status(415).json({
      greska: 'Podaci moraju biti poslani kao JSON ili application/x-www-form-urlencoded.'
    });
  }

  const { naziv, trajanje } = req.body;

  // Provjera naziva
  if (typeof naziv !== 'string' || naziv.trim() === '') {
    return res.status(400).json({
      greska: 'Naziv aktivnosti je obavezan i mora biti neprazan tekst.'
    });
  }

  // Provjera da li je trajanje uopšte poslano
  if (trajanje === undefined || trajanje === null ||
      (typeof trajanje === 'string' && trajanje.trim() === '')) {
    return res.status(400).json({
      greska: 'Trajanje aktivnosti je obavezno.'
    });
  }

  // Pretvaranje u broj i provjera da je vrijednost pozitivna i konačna
  const trajanjeBroj = pretvoriTrajanje(trajanje);
  if (!Number.isFinite(trajanjeBroj) || trajanjeBroj <= 0) {
    return res.status(400).json({
      greska: 'Trajanje mora biti pozitivna i konačna numerička vrijednost.'
    });
  }

  res.json({
    naziv: naziv.trim(),
    oznaka: klasifikuj(trajanjeBroj)
  });
});

// Obrada grešaka parsera (npr. neispravan JSON u tijelu zahtjeva)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ greska: 'Tijelo zahtjeva nije ispravan JSON.' });
  }
  const status = err.status || 500;
  res.status(status).json({
    greska: status < 500 ? 'Neispravan zahtjev.' : 'Greška na serveru.'
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server radi na http://localhost:${PORT}`);
  });
}

module.exports = app;
