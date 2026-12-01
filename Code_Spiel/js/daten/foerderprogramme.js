// ==========================================================
// FÖRDERPROGRAMME (nur Daten)
// ==========================================================

import { istUmgesetzt } from "./massnahmen.js";

// Fördermittel gibt es nicht automatisch für gute Werte, sondern nur unter
// konkreten Bedingungen. Sie werden in jeder Runde gezahlt, in der die
// Bedingung erfüllt ist (geprüft mit den Werten am Rundenende).
export const FOERDERPROGRAMME = [
  {
    id: "meeresschutzfonds", name: "EU-Meeresschutzfonds", betrag: 700,
    bedingung: "Meeresschutzgebiet ist ausgewiesen.",
    pruefen: function (z) { return istUmgesetzt(z, "schutzgebiet"); }
  },
  {
    id: "sauberekueste", name: "Landesprogramm Saubere Küste", betrag: 400,
    bedingung: "Strandmüll unter 60 Teilen pro 100 m.",
    pruefen: function (z) { return z.strandmuell < 60; }
  },
  {
    id: "artenpraemie", name: "Bundesprogramm Biologische Vielfalt", betrag: 500,
    bedingung: "Artenvielfalt mindestens 70 %.",
    pruefen: function (z) { return z.kennzahlen.artenvielfalt >= 70; }
  },
  {
    id: "blauewirtschaft", name: "EU-Programm Blaue Wirtschaft", betrag: 600,
    bedingung: "Wirtschaft mindestens 55 % und Meeresgesundheit mindestens 65 %.",
    pruefen: function (z) { return z.kennzahlen.wirtschaft >= 55 && z.kennzahlen.meeresgesundheit >= 65; }
  }
];
