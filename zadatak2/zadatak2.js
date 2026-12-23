// Zadatak 2 - pronalaženje i maskiranje oznaka formata [ABC-1234]

// Grupa 1: tri velika slova, grupa 2: prve dvije cifre, grupa 3: posljednje dvije cifre
const regexOznaka = /\[([A-Z]{3})-(\d{2})(\d{2})\]/g;

// Vraća niz svih oznaka pronađenih u tekstu
function pronadjiOznake(tekst) {
  return tekst.match(regexOznaka) || [];
}

// nacin = "sve"      -> [ABC-1234] postaje [ABC-****]
// nacin = "prveDvije" -> [ABC-1234] postaje [ABC-**34]
function maskirajOznake(tekst, nacin = "sve") {
  if (nacin === "sve") {
    return tekst.replace(regexOznaka, "[$1-****]");
  }
  if (nacin === "prveDvije") {
    return tekst.replace(regexOznaka, "[$1-**$3]");
  }
  throw new Error(`Nepoznat način maskiranja: ${nacin}`);
}

const biljeska =
  "Pacijent [ABC-1234] je premješten, vidi i [XYZ-9876]. " +
  "Neispravne oznake: [abc-1234], [AB-1234], [ABCD-1234], [ABC-123], [ABC-12345], ABC-1234, [ČAB-1234].";

console.log("Original:       ", biljeska);
console.log("Pronađene:      ", pronadjiOznake(biljeska));
console.log("Sve cifre:      ", maskirajOznake(biljeska, "sve"));
console.log("Prve dvije cifre:", maskirajOznake(biljeska, "prveDvije"));
