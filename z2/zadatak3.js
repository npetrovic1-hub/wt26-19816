const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

// Dozvoljene kategorije aktivnosti (jedini izvor istine - koristi ih i Pug i validacija)
const KATEGORIJE = [
  { vrijednost: "radionica", naziv: "Radionica" },
  { vrijednost: "predavanje", naziv: "Predavanje" },
  { vrijednost: "sport", naziv: "Sportska aktivnost" },
  { vrijednost: "kultura", naziv: "Kulturna aktivnost" },
  { vrijednost: "volontiranje", naziv: "Volontiranje" }
];

const MAX_NASLOV = 100;
const MAX_OPIS = 500;

app.use(bodyParser.json());
app.use(session({
  secret: "neka tajna sifra",
  resave: true,
  saveUninitialized: true
}));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// Stranica sa formom (Pug)
app.get("/", function (req, res) {
  res.render("nacrt", {
    kategorije: KATEGORIJE,
    maxNaslov: MAX_NASLOV,
    maxOpis: MAX_OPIS
  });
});

// Vraća nacrt iz trenutne korisničke sesije
app.get("/nacrt", function (req, res) {
  res.set("Cache-Control", "no-store");

  if (!req.session.nacrt) {
    return res.json({
      postoji: false,
      nacrt: null,
      poruka: "Nema sačuvanog nacrta."
    });
  }

  return res.json({
    postoji: true,
    nacrt: req.session.nacrt
  });
});

// Čuva nacrt u sesiji (nakon provjere podataka)
app.post("/nacrt", function (req, res) {
  const tijelo = req.body ?? {};

  const naslov = typeof tijelo.naslov === "string" ? tijelo.naslov.trim() : null;
  const opis = typeof tijelo.opis === "string" ? tijelo.opis.trim() : null;
  const kategorija = typeof tijelo.kategorija === "string" ? tijelo.kategorija : null;

  if (naslov === null || opis === null || kategorija === null) {
    return res.status(400).json({
      uspjeh: false,
      poruka: "Neispravan format podataka."
    });
  }

  if (kategorija === "") {
    return res.status(400).json({
      uspjeh: false,
      poruka: "Kategorija nije odabrana."
    });
  }

  const kategorijaIspravna = KATEGORIJE.some(function (k) {
    return k.vrijednost === kategorija;
  });

  if (!kategorijaIspravna) {
    return res.status(400).json({
      uspjeh: false,
      poruka: "Odabrana kategorija nije ispravna."
    });
  }

  if (naslov.length > MAX_NASLOV) {
    return res.status(400).json({
      uspjeh: false,
      poruka: "Naslov može imati najviše " + MAX_NASLOV + " znakova."
    });
  }

  if (opis.length > MAX_OPIS) {
    return res.status(400).json({
      uspjeh: false,
      poruka: "Opis može imati najviše " + MAX_OPIS + " znakova."
    });
  }

  req.session.nacrt = {
    naslov: naslov,
    opis: opis,
    kategorija: kategorija,
    sacuvano: new Date().toISOString()
  };

  return res.json({
    uspjeh: true,
    poruka: "Nacrt je uspješno sačuvan.",
    nacrt: req.session.nacrt
  });
});

// Briše SAMO nacrt iz trenutne sesije (ostatak sesije i drugi korisnici ostaju netaknuti)
app.delete("/nacrt", function (req, res) {
  if (!req.session.nacrt) {
    return res.json({
      uspjeh: true,
      poruka: "Nema sačuvanog nacrta za brisanje."
    });
  }

  delete req.session.nacrt;

  return res.json({
    uspjeh: true,
    poruka: "Nacrt je obrisan."
  });
});

// Neispravan JSON u tijelu zahtjeva -> JSON odgovor umjesto HTML greške
app.use(function (err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      uspjeh: false,
      poruka: "Neispravan JSON u zahtjevu."
    });
  }
  next(err);
});

app.listen(3000, function () {
  console.log("Server radi na http://localhost:3000");
});
