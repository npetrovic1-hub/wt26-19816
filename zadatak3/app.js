const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const PRAG_TRAJANJA = 60;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));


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
  if (!req.is(['application/json', 'application/x-www-form-urlencoded'])) {
    return res.status(415).json({
      greska: 'Podaci moraju biti poslani kao JSON ili application/x-www-form-urlencoded.'
    });
  }

  const { naziv, trajanje } = req.body;

  if (typeof naziv !== 'string' || naziv.trim() === '') {
    return res.status(400).json({
      greska: 'Naziv aktivnosti je obavezan i mora biti neprazan tekst.'
    });
  }

  if (trajanje === undefined || trajanje === null ||
      (typeof trajanje === 'string' && trajanje.trim() === '')) {
    return res.status(400).json({
      greska: 'Trajanje aktivnosti je obavezno.'
    });
  }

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
