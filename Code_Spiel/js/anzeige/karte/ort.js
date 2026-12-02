// ==========================================================
// SEEKARTE: Ort – wo Hotels, Kiosk, Gästehäuser und Fabriken stehen
// ==========================================================
// Alle Stellen, die Platz für die Gebäude lassen müssen (Müll, Bäume, Gras, Tiere), lesen die Flächen hier.

import { istUmgesetzt } from "../../daten/massnahmen.js";

// Hotel, Kiosk und Gästehäuser sowie die Fabriken sind deutlich größer gezeichnet als Fische und Tiere,
// damit man sie auf der Karte gut erkennt.
export const ORT_GROESSE = 1.75;
export const FABRIK_GROESSE = 1.4;

// Das Abwasserrohr führt von der Fabrik senkrecht zum Meer
export const ABWASSER_X = 652;

// Umriss der unvergrößerten Zeichnung, gemessen ab (x, unten): Breite b und Höhe h mit Tiefe (Schrägansicht),
// Dachaufbau, Fahne und Schildern (Maße wie in gebaeude.js)
const UMRISS = {
  hotel: { b: 46 + 18 * 0.3, h: 32 + 18 * 0.52 + 13.5 },
  kiosk: { b: 22 + 10 * 0.3 + 6, h: 12 + 10 * 0.52 + 7.6 },
  gast: { b: 18 + 12 * 0.3 + 1.4, h: 10 + 12 * 0.52 + 7.5 }
};

// Hotel und Kiosk stehen nah am Strand: das Hotel an der Dünenkante, der Kiosk direkt am Sand.
// Mit „Gewerbegebiet erweitern“ wächst der Ort um ein zweites Hotel und zwei Gästehäuser.
// x = linke Kante der Vorderseite, unten = Unterkante (Boden)
export function ortGebaeude(z) {
  const liste = [
    { art: "hotel", x: 392, unten: 88 },
    { art: "kiosk", x: 498, unten: 104 }
  ];
  if (istUmgesetzt(z, "gewerbe")) {
    liste.push({ art: "hotel", x: 298, unten: 97 }, { art: "gast", x: 494, unten: 58 }, { art: "gast", x: 542, unten: 46 });
  }
  return liste.map(function (g) {
    const u = UMRISS[g.art];
    return Object.assign({ flaeche: [g.x, g.unten - u.h * ORT_GROESSE, u.b * ORT_GROESSE, u.h * ORT_GROESSE] }, g);
  });
}

// Fabriken: Grundfläche x, y, b, h im Zeichenmaß von fabrikSvg. Auf der Karte wird jede Fabrik um die Mitte
// ihrer Unterkante um FABRIK_GROESSE (bzw. groesse) vergrößert und auf „unten“ gestellt.
// Mit „Gewerbegebiet erweitern“ kommt rechts eine zweite, kleinere Fabrik dazu.
export function fabriken(z) {
  const liste = [{ x: 616, y: 46, b: 62, h: 30, zacken: 4, schrift: 7.6, unten: 84, groesse: FABRIK_GROESSE, rauch: 1 }];
  if (istUmgesetzt(z, "gewerbe")) {
    liste.push({ x: 688, y: 56, b: 46, h: 24, zacken: 3, schrift: 6.2, unten: 100, groesse: 1.15, rauch: 0.75, mitte: 806 });
  }
  return liste.map(function (f) {
    const g = f.groesse;
    const mitte = f.mitte || f.x + f.b / 2;            // Mitte der Unterkante auf der Karte
    const t = Math.round(f.h * 0.75);                  // Tiefe wie in fabrikMasse
    const hoehe = Math.round(f.h * 0.72) + 6 + t * 0.52;
    return Object.assign({
      // Zeichenmaß → Karte: um die Mitte der Unterkante vergrößern und dorthin verschieben
      transform: "translate(" + mitte + "," + f.unten + ") scale(" + g + ") translate(" + (-(f.x + f.b / 2)) + "," + (-(f.y + f.h)) + ")",
      // Punkt im Zeichenmaß auf die Karte umrechnen
      aufKarte: function (px, py) {
        return { x: mitte + (px - f.x - f.b / 2) * g, y: f.unten + (py - f.y - f.h) * g };
      },
      flaeche: [mitte - f.b / 2 * g, f.unten - hoehe * g, (f.b + t * 0.3) * g, hoehe * g]
    }, f);
  });
}

// Flächen aller Gebäude (x, y, Breite, Höhe), optional mit Rand
export function ortFlaechen(z, rand) {
  const r = rand || 0;
  return ortGebaeude(z).concat(fabriken(z)).map(function (g) {
    const f = g.flaeche;
    return [f[0] - r, f[1] - r, f[2] + 2 * r, f[3] + 2 * r];
  });
}
