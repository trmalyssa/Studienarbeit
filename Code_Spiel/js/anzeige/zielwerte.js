// ==========================================================
// ANZEIGE: die sechs Kennzahlen des Nachhaltigkeitsziels
// ==========================================================
// Eine Beschreibung pro Kennzahl für alle Balken im Spiel (Zustand der Region, Einführung, Rundenbericht):
// Name, Wert, Einheit, Balkenbreite, Farbe, Zielmarke und ob das Ziel erfüllt ist.

import {
  AKZEPTANZ_SPERRE, AMPEL, AMPEL_ABSTAND, GUTER_ZUSTAND, MUELL_SCHWELLE, SAEULEN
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

function prozentWert(id, name, kurz, saeule) {
  const mindest = GUTER_ZUSTAND[id];
  return {
    id: id, name: name, kurz: kurz, saeule: saeule, einheit: " %", hoeherBesser: true,
    zielText: "mind. " + mindest + " %",
    marke: mindest,
    breite: function (x) { return begrenzen(x, 0, 100); },
    farbe: function (x) { return ampelFarbe(x, mindest); },
    erfuellt: function (x) { return x >= mindest; }
  };
}

export const ZIELWERTE = [
  prozentWert("meeresgesundheit", "Meeresgesundheit", "Meer", "oeko"),
  prozentWert("artenvielfalt", "Artenvielfalt", "Arten", "oeko"),
  {
    id: "strandmuell", name: "Strandmüll", kurz: "Müll", saeule: "oeko", einheit: " Teile", hoeherBesser: false,
    zielText: "im Schnitt unter " + MUELL_SCHWELLE + " Teilen",
    marke: muellProzent(MUELL_SCHWELLE),
    breite: muellProzent,
    farbe: function (x) { return x < MUELL_SCHWELLE ? AMPEL.gruen : x < 3 * MUELL_SCHWELLE ? AMPEL.gelb : AMPEL.rot; },
    erfuellt: function (x) { return x < MUELL_SCHWELLE; }
  },
  prozentWert("wirtschaft", "Wirtschaft", "Wirtschaft", "oekonomie"),
  prozentWert("tourismus", "Tourismus", "Tourismus", "oekonomie"),
  Object.assign(prozentWert("akzeptanz", "Akzeptanz", "Akzeptanz", "sozial"), {
    sperre: AKZEPTANZ_SPERRE,      // darunter sind einschränkende Maßnahmen gesperrt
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

// Gruppen nach Säulen, in der Reihenfolge der Säulen
export function zielwertGruppen() {
  return SAEULEN.map(function (s) {
    return { saeule: s, werte: ZIELWERTE.filter(function (k) { return k.saeule === s.id; }) };
  });
}
