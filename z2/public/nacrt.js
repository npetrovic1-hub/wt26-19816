let naslovElement, opisElement, kategorijaElement, porukaElement;
let sacuvajDugme, obrisiDugme;

window.onload = function () {
  naslovElement = document.getElementById("naslov");
  opisElement = document.getElementById("opis");
  kategorijaElement = document.getElementById("kategorija");
  porukaElement = document.getElementById("poruka");
  sacuvajDugme = document.getElementById("sacuvaj");
  obrisiDugme = document.getElementById("obrisi");

  sacuvajDugme.addEventListener("click", sacuvajNacrt);
  obrisiDugme.addEventListener("click", obrisiNacrt);

  // Pri otvaranju stranice automatski dohvati nacrt iz sesije
  ucitajNacrt();
};

// Opća funkcija za slanje AJAX zahtjeva (XMLHttpRequest)
function posaljiAjax(metoda, url, podaci, fnCallback) {
  const ajax = new XMLHttpRequest();
  postaviZauzeto(true);

  ajax.onreadystatechange = function () {
    if (ajax.readyState !== 4) {
      return;
    }

    postaviZauzeto(false);

    let odgovor = null;
    try {
      odgovor = JSON.parse(ajax.responseText);
    } catch (e) {
      odgovor = null;
    }

    fnCallback(ajax.status, odgovor);
  };

  ajax.open(metoda, url, true);

  if (podaci !== null) {
    ajax.setRequestHeader("Content-Type", "application/json");
    ajax.send(JSON.stringify(podaci));
  } else {
    ajax.send();
  }
}

// GET /nacrt - popuni formu ako nacrt postoji
function ucitajNacrt() {
  posaljiAjax("GET", "/nacrt", null, function (status, odgovor) {
    if (status === 200 && odgovor && odgovor.postoji) {
      popuniFormu(odgovor.nacrt);
      prikaziPoruku("Učitan je prethodno sačuvani nacrt.", "info");
    } else if (status === 200 && odgovor) {
      prikaziPoruku(odgovor.poruka, "info");
    } else {
      prikaziPoruku("Greška pri učitavanju nacrta.", "greska");
    }
  });
}

// POST /nacrt - pošalji podatke forme kao JSON
function sacuvajNacrt() {
  const podaci = {
    naslov: naslovElement.value,
    opis: opisElement.value,
    kategorija: kategorijaElement.value
  };

  posaljiAjax("POST", "/nacrt", podaci, function (status, odgovor) {
    if (status === 200 && odgovor && odgovor.uspjeh) {
      prikaziPoruku(odgovor.poruka, "uspjeh");
    } else if (odgovor && odgovor.poruka) {
      prikaziPoruku(odgovor.poruka, "greska");
    } else {
      prikaziPoruku("Greška pri čuvanju nacrta.", "greska");
    }
  });
}

// DELETE /nacrt - obriši nacrt iz sesije i isprazni formu
function obrisiNacrt() {
  posaljiAjax("DELETE", "/nacrt", null, function (status, odgovor) {
    if (status === 200 && odgovor && odgovor.uspjeh) {
      isprazniFormu();
      prikaziPoruku(odgovor.poruka, "uspjeh");
    } else if (odgovor && odgovor.poruka) {
      prikaziPoruku(odgovor.poruka, "greska");
    } else {
      prikaziPoruku("Greška pri brisanju nacrta.", "greska");
    }
  });
}

function popuniFormu(nacrt) {
  naslovElement.value = nacrt.naslov;
  opisElement.value = nacrt.opis;
  kategorijaElement.value = nacrt.kategorija;
}

function isprazniFormu() {
  naslovElement.value = "";
  opisElement.value = "";
  kategorijaElement.value = "";
}

function prikaziPoruku(tekst, tip) {
  porukaElement.textContent = tekst;
  porukaElement.className = tip;
}

// Onemogući dugmad dok zahtjev traje (sprječava dupli klik)
function postaviZauzeto(zauzeto) {
  sacuvajDugme.disabled = zauzeto;
  obrisiDugme.disabled = zauzeto;
}
