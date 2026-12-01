// ==========================================================
// SEEKARTE: Müll – wo er liegen darf und wie viel
// ==========================================================

import { istUmgesetzt } from "../../daten/massnahmen.js";
import { PERSONEN } from "../../daten/personen.js";
import { EINTRAG_GRUND } from "../../daten/regeln.js";
import { INFOPUNKTE } from "../../daten/wissen.js";
import { begrenzen } from "../../werkzeuge.js";
import { flughafenFlaeche } from "./flughafen.js";
import { flussBreite, flussMitte, flussPunkt } from "./fluss.js";
import { hinweisSchildOrte, muelleimerOrte, muellfaengerLage } from "./massnahmen.js";
import { MUELL_ARTEN, MUELL_AUFRECHT, muellSymbolSvg } from "./muell-symbole.js";
import { imRechteck, KARTE_B, KARTE_H, kuestenlinie, robbeFlaeche, STRAND_BREITE, zufallsfolge } from "./sicht.js";

// ---------- Wo Müll liegen darf ----------
// Hotspots liegen an den Verursachern. Gebäude, Fluss, Infopunkte und Personen bleiben frei.
// Infopunkte und Personen stehen in Prozent der Karte; hier in Karteneinheiten umgerechnet.
export function muellSperrflaechen(z) {
  const flaechen = [
    [612, 26, 74, 54], [434, 16, 76, 76], [508, 72, 44, 33],     // Fabrik, Hotel, Kiosk
    [730, 90, 22, 80], [647, 76, 10, 34], flughafenFlaeche()       // Hafensteg, Abwasserrohr, Flughafen
  ];
  if (istUmgesetzt(z, "gewerbe")) {
    flaechen.push([684, 46, 58, 38], [374, 14, 76, 72], [516, 34, 36, 38], [548, 16, 36, 38]);
  }
  INFOPUNKTE.forEach(function (p) {
    flaechen.push([p.x * 8 - 15, p.y * 3.2 - 14, 30, 38]);       // Knopf und Beschriftung
  });
  if (istUmgesetzt(z, "schilder")) {
    muelleimerOrte().forEach(function (o) { flaechen.push([o.x - 6, o.y - 14, 12, 15]); });
    hinweisSchildOrte().forEach(function (o) { flaechen.push([o.x - 9, o.y - 26, 18, 27]); });
  }
  if (istUmgesetzt(z, "muellfaenger")) {
    const m = muellfaengerLage(istUmgesetzt(z, "aue")).rechts;
    flaechen.push([m[0] - 6, m[1] - 24, 34, 30]);
  }
  Object.keys(PERSONEN).forEach(function (id) {
    const p = PERSONEN[id];
    flaechen.push([p.x * 8 - 13, p.y * 3.2 - 40, 26, 46]);       // Figur mit Sprechblase und Name
  });
  return flaechen;
}

// Abstand zum Ufer (nicht zur Flussmitte), weil der Fluss zur Mündung hin breiter wird
export function abstandZumFluss(x, y, punkte) {
  return Math.min.apply(null, punkte.map(function (p) { return Math.hypot(p.x - x, p.y - y) - flussBreite(p.s) / 2; }));
}

// Gleichmäßig verteilte Stellen zwischen 0 und 1 (Van-der-Corput-Folge, i ab 1). Jeder Anfang der Folge ist
// gleichmäßig verteilt: Bei jeder Menge liegt der Müll überall, und weniger Müll verschwindet überall zugleich.
function gleichverteilt(i, basis) {
  let wert = 0;
  let teil = 1 / basis;
  for (let n = i; n > 0; n = Math.floor(n / basis)) {
    wert += (n % basis) * teil;
    teil /= basis;
  }
  return wert;
}

// Strand: Abschnitte bis zur x-Grenze „bis“ mit den Anteilen der Müllarten des nächsten Verursachers
const STRAND_ABSCHNITTE = [
  { bis: 316,     arten: { plastik: 1 } },                    // Flussmündung
  { bis: 504,     arten: { essen: 0.7, plastik: 0.3 } },      // Hotels
  { bis: 600,     arten: { plastik: 0.85, essen: 0.15 } },    // Kiosk
  { bis: KARTE_B, arten: { glas: 0.75, plastik: 0.25 } }      // Industrie
];
const MUELL_STRAND_MAX = 32;

// Land: Hotspots als Ellipse um (x, y) mit Halbachsen rx, ry; „amFluss“ = entlang beider Ufer.
// quelle: welcher Eintrag die Menge steuert (strand = Strandbesucher, land = Hinterland)
const MUELL_HOTSPOTS_LAND = [
  { x: 470, y: 70, rx: 96, ry: 24, arten: { essen: 0.75, plastik: 0.25 }, plaetze: 8, quelle: "strand" },
  { x: 664, y: 80, rx: 86, ry: 30, arten: { glas: 0.65, plastik: 0.35 }, plaetze: 7, quelle: "land" },
  { amFluss: true, arten: { plastik: 0.8, glas: 0.2 }, plaetze: 6, quelle: "land" }
];
const MUELL_ABSTAND = 9;          // Mindestabstand zwischen zwei Symbolen an Land

function formWaehlen(arten, r) {
  let wert = r();
  let art = "plastik";
  Object.keys(arten).some(function (a) {
    wert -= arten[a];
    art = a;
    return wert <= 0;
  });
  const formen = MUELL_ARTEN[art];
  return { art: art, form: formen[Math.floor(r() * formen.length)] };
}

function muellTeil(art, form, x, y, r, groesseLiegend, groesseAufrecht) {
  const aufrecht = MUELL_AUFRECHT.indexOf(form) >= 0;
  return {
    art: art, form: form, x: x, y: y,
    winkel: aufrecht ? (r() - 0.5) * 30 : (r() < 0.5 ? 0 : 180) + (r() - 0.5) * 24,
    groesse: aufrecht ? groesseAufrecht : groesseLiegend
  };
}

// Strand: feste, gleichmäßig verteilte Plätze (gleiche Folge = Müll springt nicht von Runde zu Runde);
// die Anzahl folgt dem Strandmüll (Bestand)
export function strandMuellListe(z) {
  const anzahl = Math.min(MUELL_STRAND_MAX, Math.round(z.strandmuell / 8));
  const sperre = muellSperrflaechen(z);
  const fluss = flussMitte(20, istUmgesetzt(z, "aue"));
  const r = zufallsfolge(7);
  const liste = [];
  for (let i = 1; liste.length < anzahl && i < 4 * MUELL_STRAND_MAX; i++) {
    const x = 8 + gleichverteilt(i, 2) * (KARTE_B - 16);
    const y = kuestenlinie(x) + 7 + r() * 10;
    const wahl = formWaehlen(STRAND_ABSCHNITTE.find(function (a) { return x < a.bis; }).arten, r);
    const teil = muellTeil(wahl.art, wahl.form, x, y, r, 1.1, 1.25);
    if (!imRechteck(x, y, sperre) && abstandZumFluss(x, y, fluss) >= 6) liste.push(teil);
  }
  return liste;
}

// Land: feste Plätze je Hotspot. Rang = Platznummer / Plätze: Bei weniger Müll leeren sich alle Hotspots gleichmäßig.
function landMuellPlaetze(z) {
  const sperre = muellSperrflaechen(z);
  const aue = istUmgesetzt(z, "aue");
  const fluss = flussMitte(20, aue);
  const r = zufallsfolge(13);
  const alle = [];
  MUELL_HOTSPOTS_LAND.forEach(function (h) {
    const eigene = [];
    for (let versuch = 0; versuch < 400 && eigene.length < h.plaetze; versuch++) {
      let x;
      let y;
      if (h.amFluss) {
        // Ufer im Mittel- und Unterlauf, abwechselnd links und rechts
        const stelle = 0.5 + r() * 1.25;
        const p = flussPunkt(stelle, aue);
        const seite = (r() < 0.5 ? -1 : 1) * (14 + r() * 7);
        x = p.x - p.ry * seite;
        y = p.y + p.rx * seite;
      } else {
        const winkel = r() * 2 * Math.PI;
        const radius = Math.sqrt(r());
        x = h.x + Math.cos(winkel) * h.rx * radius;
        y = h.y + Math.sin(winkel) * h.ry * radius;
      }
      if (x < 8 || x > KARTE_B - 8 || y < 10 || y > kuestenlinie(x) - 6) continue;   // nicht im Sand
      if (imRechteck(x, y, sperre)) continue;
      if (abstandZumFluss(x, y, fluss) < 6) continue;                      // nicht im Fluss und nicht direkt am Ufer
      if (eigene.concat(alle).some(function (m) { return Math.hypot(m.x - x, m.y - y) < MUELL_ABSTAND; })) continue;
      const wahl = formWaehlen(h.arten, r);
      const teil = muellTeil(wahl.art, wahl.form, x, y, r, 0.95, 1.1);
      teil.quelle = h.quelle;
      teil.rang = (eigene.length + 0.5) / h.plaetze;
      eigene.push(teil);
    }
    Array.prototype.push.apply(alle, eigene);
  });
  return alle;
}

// Land: um die Hotels folgt der Müll den Strandbesuchern, um Fabrik und Fluss dem Eintrag aus dem Hinterland
export function landMuellListe(z) {
  const anteil = {
    strand: begrenzen(z.eintrag.strand / EINTRAG_GRUND.strand, 0, 1),
    land: begrenzen(z.eintrag.land / EINTRAG_GRUND.land, 0, 1)
  };
  return landMuellPlaetze(z).filter(function (m) { return m.rang < anteil[m.quelle]; });
}

// Müll im Fluss: treibt mit der Strömung Richtung Meer. Ein wirksamer Müllfänger hält ihn auf.
const FLUSS_MUELL_MAX = 7;

export function flussMuellSvg(z, muellfaengerWirkt) {
  const anzahl = Math.min(FLUSS_MUELL_MAX, Math.round(z.eintrag.land / 3.2));
  const r = zufallsfolge(19);
  const aue = istUmgesetzt(z, "aue");
  let s = "";
  for (let i = 0; i < FLUSS_MUELL_MAX; i++) {
    let lage = 0.1 + (i + r()) / FLUSS_MUELL_MAX * 1.8;                   // 0 bis 2 über beide Abschnitte
    if (muellfaengerWirkt) lage = 0.1 + (lage - 0.1) * (1.22 / 1.9);       // nur oberhalb der Barriere
    const p = flussPunkt(lage, aue);
    const quer = (r() - 0.5) * 6;
    const form = MUELL_ARTEN.plastik[Math.floor(r() * MUELL_ARTEN.plastik.length)];
    const winkel = Math.atan2(p.ry, p.rx) * 180 / Math.PI + (r() - 0.5) * 30;
    if (i >= anzahl) continue;
    s += muellSymbolSvg(form, p.x - p.ry * quer, p.y + p.rx * quer, winkel, 0.8, true);
  }
  return s;
}

// Treibgut: schwimmende Plastikflaschen und -tüten mit kleinen Wellen, gleichmäßig über das ganze Meer vom Strand
// bis zum unteren Kartenrand verteilt; die Anzahl folgt dem Eintrag. Hafen, Boote und Kegelrobbe bleiben frei.
const TREIBGUT_MAX = 24;
const TREIBGUT_FORMEN = ["flasche", "tuete", "flasche", "tuete", "verpackung", "flasche"];

export function treibgutSvg(z) {
  const anzahl = Math.min(TREIBGUT_MAX, Math.round(z.eintrag.gesamt / 4));
  const sperre = muellSperrflaechen(z).concat([
    [672, 112, 128, 160],                                         // Hafen mit Steg, Kutter und Kreuzfahrtschiffen
    robbeFlaeche()
  ]);
  if (istUmgesetzt(z, "quoten")) sperre.push([262, 186, 56, 26], [740, 286, 50, 28]);   // Kutter auf See
  const r = zufallsfolge(31);
  let s = "";
  let gezeigt = 0;
  for (let i = 1; gezeigt < anzahl && i < 4 * TREIBGUT_MAX; i++) {
    const x = 16 + gleichverteilt(i, 2) * (KARTE_B - 32);
    const oben = kuestenlinie(x) + STRAND_BREITE + 9;
    const y = oben + gleichverteilt(i, 3) * (KARTE_H - 12 - oben);
    const form = TREIBGUT_FORMEN[Math.floor(r() * TREIBGUT_FORMEN.length)];
    const winkel = form === "flasche" ? (r() - 0.5) * 30 + (r() < 0.5 ? 180 : 0) : (r() - 0.5) * 50;
    if (imRechteck(x, y, sperre)) continue;
    gezeigt++;
    s += muellSymbolSvg(form, x, y, winkel, 1.2, true) +
      '<path d="M' + (x - 8).toFixed(1) + "," + (y + 5.6).toFixed(1) + " q4,-1.8 8,0 t8,0\" fill=\"none\" " +
      'stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="0.8" stroke-linecap="round"/>';
  }
  return s;
}
