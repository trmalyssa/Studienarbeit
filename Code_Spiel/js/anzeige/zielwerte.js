// ==========================================================
// ANZEIGE: die sechs Kennzahlen des Nachhaltigkeitsziels
// ==========================================================
// Eine Beschreibung pro Zielwert für die Balken in Einführung und Rundenbericht sowie die Farben der Kopfleiste:
// Name, Einheit, Balkenbreite, Farbe, Zielmarke und ob das Ziel erfüllt ist.

import {
  AKZEPTANZ_SPERRE, AMPEL, AMPEL_ABSTAND, GUTER_ZUSTAND, MUELL_SCHWELLE
} from "../daten/regeln.js";
import { begrenzen } from "../werkzeuge.js";

// Strandmüll: Teile pro 100 m, die einem vollen Balken entsprechen
const MUELL_SKALA = 300;

export function muellProzent(teile) {
  return begrenzen(teile / MUELL_SKALA * 100, 0, 100);
}

// Farbe eines Prozent-Balkens, gemessen am Mindestwert: grün erfüllt, gelb knapp darunter, rot weit entfernt
export function ampelFarbe(wert, mindest) {
  if (wert >= mindest) return AMPEL.gruen;
  return wert >= mindest - AMPEL_ABSTAND ? AMPEL.gelb : AMPEL.rot;
}

function prozentWert(id, name) {
  const mindest = GUTER_ZUSTAND[id];
  return {
    id: id, name: name, einheit: " %",
    zielText: "mind. " + mindest + " %",
    marke: mindest,
    breite: function (x) { return begrenzen(x, 0, 100); },
    farbe: function (x) { return ampelFarbe(x, mindest); },
    erfuellt: function (x) { return x >= mindest; }
  };
}

export const ZIELWERTE = [
  prozentWert("meeresgesundheit", "Meeresgesundheit"),
  prozentWert("artenvielfalt", "Artenvielfalt"),
  {
    id: "strandmuell", name: "Strandmüll", einheit: " Teile",
    zielText: "im Schnitt unter " + MUELL_SCHWELLE + " Teilen",
    marke: muellProzent(MUELL_SCHWELLE),
    breite: muellProzent,
    farbe: function (x) { return x < MUELL_SCHWELLE ? AMPEL.gruen : x < 3 * MUELL_SCHWELLE ? AMPEL.gelb : AMPEL.rot; },
    erfuellt: function (x) { return x < MUELL_SCHWELLE; }
  },
  prozentWert("wirtschaft", "Wirtschaft"),
  prozentWert("tourismus", "Tourismus"),
  // Akzeptanz: gelb bis zur Sperre für einschränkende Maßnahmen, darunter rot
  Object.assign(prozentWert("akzeptanz", "Akzeptanz"), {
    farbe: function (x) {
      if (x >= GUTER_ZUSTAND.akzeptanz) return AMPEL.gruen;
      return x >= AKZEPTANZ_SPERRE ? AMPEL.gelb : AMPEL.rot;
    }
  })
];

export function zielwert(id) {
  return ZIELWERTE.find(function (k) { return k.id === id; });
}

// Wert einer Kennzahl im Spielzustand
export function wertVon(z, id) {
  if (id === "strandmuell") return z.strandmuell;
  if (id === "akzeptanz") return z.akzeptanz;
  return z.kennzahlen[id];
}
