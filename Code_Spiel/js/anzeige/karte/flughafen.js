// ==========================================================
// SEEKARTE: Flughafen
// ==========================================================

import { istUmgesetzt } from "../../daten/massnahmen.js";
import { FLUGHAFEN_AKTIV } from "../../daten/regeln.js";
import { quaderSvg } from "./gebaeude.js";
import { animStil } from "./sicht.js";

// ---------- Flughafen ----------
// Regionalflughafen rechts oben am Kartenkern. Die rechte Hälfte ragt über den Kern hinaus und darf unter einem
// aufgeklappten Maßnahmen-Fenster liegen. Gezeichnet wird in eigenen Einheiten (Ursprung links oben); FLUGHAFEN.ort
// und FLUGHAFEN.groesse setzen alles auf die Karte. Die Startbahn liegt waagerecht wie die Vorderseiten der Gebäude.
// „Flugverkehr ausbauen“: mehr Flugzeuge auf dem Vorfeld und doppelt so viele Starts.
// „Biokraftstoff für den Flughafen“: grüner Tank neben dem Terminal.
// Ohne Flughafen (FLUGHAFEN_AKTIV = false) zeichnen alle Funktionen nichts, und die Fläche ist leer.
const FLUGHAFEN = {
  ort: { x: 708, y: -78 },           // linke obere Ecke im Kartenmaß
  groesse: 1.7,                      // eigene Einheiten → Kartenmaß
  breite: 112,
  hoehe: 66,
  bahn: { x0: 4, x1: 108, y: 11, breite: 12 },
  vorfeld: { x: 44, y: 24, b: 64, h: 16 },
  boden: 64,                         // Unterkante von Tower, Terminal und Tank
  flugzeug: 0.85                     // Größe der Flugzeuge (Spannweite etwa 13)
};

// Fläche im Kartenmaß (x, y, Breite, Höhe): bleibt frei von Müll, Gras, Bäumen und Tieren
export function flughafenFlaeche() {
  if (!FLUGHAFEN_AKTIV) return [0, 0, 0, 0];
  const f = FLUGHAFEN;
  return [f.ort.x, f.ort.y, f.breite * f.groesse, f.hoehe * f.groesse];
}

function flughafenRahmen(inhalt) {
  return '<g transform="translate(' + FLUGHAFEN.ort.x + "," + FLUGHAFEN.ort.y + ") scale(" + FLUGHAFEN.groesse + ')">' + inhalt + "</g>";
}

// Flugzeug von oben, Nase in Richtung +x, etwa 17 lang und 15 breit
function flugzeugSvg(x, y, winkel, groesse) {
  const kante = ' stroke="#8C9AA4" stroke-width="0.35" stroke-linejoin="round"';
  return '<g transform="translate(' + x + "," + y + ") rotate(" + winkel + ") scale(" + groesse + ')">' +
    '<path d="M1.6,-0.9 L-2.6,-7.6 L-4.4,-7.6 L-2.4,-0.9 Z M1.6,0.9 L-2.6,7.6 L-4.4,7.6 L-2.4,0.9 Z" fill="#DDE3E7"' + kante + "/>" +
    '<path d="M-5.6,-0.6 L-7.6,-3.4 L-8.6,-3.4 L-7.6,-0.6 Z M-5.6,0.6 L-7.6,3.4 L-8.6,3.4 L-7.6,0.6 Z" fill="#DDE3E7"' + kante + "/>" +
    '<rect x="-0.6" y="-4.7" width="2.6" height="1.3" rx="0.6" fill="#9AA7B0"/><rect x="-0.6" y="3.4" width="2.6" height="1.3" rx="0.6" fill="#9AA7B0"/>' +
    '<path d="M8.2,0 C8.2,-1 7,-1.3 5.6,-1.3 L-7.4,-1 C-8.4,-0.8 -8.8,-0.3 -8.8,0 C-8.8,0.3 -8.4,0.8 -7.4,1 L5.6,1.3 C7,1.3 8.2,1 8.2,0 Z" fill="#F7F9FA"' + kante + "/>" +
    '<path d="M6.5,-0.75 Q7.5,0 6.5,0.75" fill="none" stroke="#2F5F86" stroke-width="0.6"/>' +
    '<path d="M-6.4,0 H-8.5" stroke="#E8662A" stroke-width="1.1" stroke-linecap="round"/>' +
    "</g>";
}

// Boden: Grasstreifen, Startbahn mit Markierungen, Rollweg und Vorfeld. Liegt unter Rauch und Gebäuden.
export function flughafenBodenSvg() {
  if (!FLUGHAFEN_AKTIV) return "";
  const b = FLUGHAFEN.bahn;
  const v = FLUGHAFEN.vorfeld;
  const oben = b.y - b.breite / 2;
  const unten = b.y + b.breite / 2;
  const laenge = b.x1 - b.x0;
  let s = '<rect x="' + (b.x0 - 3) + '" y="' + (oben - 3) + '" width="' + (laenge + 6) + '" height="' + (b.breite + 6) +
    '" rx="3" fill="#B9C792" opacity="0.75"/>';
  // Rollweg zum Vorfeld, Vorfeld mit gelber Führungslinie, Bahn
  s += '<path d="M' + (v.x + 26) + "," + b.y + " V" + (v.y + 2) + '" stroke="#7C858B" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="' + v.x + '" y="' + v.y + '" width="' + v.b + '" height="' + v.h + '" rx="2" fill="#A9B1B6"/>' +
    '<path d="M' + (v.x + 4) + "," + (v.y + 3) + " H" + (v.x + v.b - 4) + '" stroke="#E2C14A" stroke-width="0.5"/>' +
    '<rect x="' + b.x0 + '" y="' + oben + '" width="' + laenge + '" height="' + b.breite + '" fill="#6B747A"/>';
  // Randlinien, Schwellenmarkierung an beiden Enden, unterbrochene Mittellinie
  let weiss = "M" + (b.x0 + 2) + "," + (oben + 0.9) + " H" + (b.x1 - 2) + " M" + (b.x0 + 2) + "," + (unten - 0.9) + " H" + (b.x1 - 2);
  [-3.6, -1.2, 1.2, 3.6].forEach(function (q) {
    weiss += " M" + (b.x0 + 2) + "," + (b.y + q) + " h5 M" + (b.x1 - 7) + "," + (b.y + q) + " h5";
  });
  s += '<path d="' + weiss + '" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="0.5"/>' +
    '<path d="M' + (b.x0 + 10) + "," + b.y + " H" + (b.x1 - 10) + '" stroke="#FFFFFF" stroke-width="0.6" stroke-dasharray="4 3"/>';
  return flughafenRahmen(s);
}

// Abgestellte Flugzeuge, Tower, Terminal und Tank als ein Eintrag für die Gebäudeliste der Karte
export function flughafenGebaeude(z) {
  if (!FLUGHAFEN_AKTIV) return { unten: 0, svg: "" };
  const f = FLUGHAFEN;
  const v = f.vorfeld;
  const flugzeuge = istUmgesetzt(z, "flugverkehr") ? [60, 76, 92] : [76];
  let s = flugzeuge.map(function (x) { return flugzeugSvg(x, v.y + v.h / 2, 90, f.flugzeug); }).join("");
  // Tower: schmaler Schaft mit verglaster Kanzel und Antenne
  s += quaderSvg(36, 38, 4.4, f.boden - 38, 3, { front: "#DDE3E6", seite: "#B6C0C6", dach: "#EEF1F2" }) +
    quaderSvg(34.2, 33.2, 8, 4.8, 4, { front: "#2F5F86", seite: "#244B6B", dach: "#E9EDEF" }) +
    '<path d="M34.8,34.8 H41.6" stroke="#9CC7E0" stroke-width="0.6"/><path d="M39,31 V26.6" stroke="#5E5A52" stroke-width="0.5"/>';
  // Terminal: Glasfront, blaues Schild, Eingang
  const tx = 46;
  const b = 42;
  const oben = f.boden - 18;
  s += quaderSvg(tx, oben, b, 18, 10, { front: "#EEF2F3", seite: "#C3CDD2", dach: "#F7F9FA" }) +
    '<rect x="' + (tx + 1.5) + '" y="' + (oben + 10) + '" width="' + (b - 3) + '" height="5.4" fill="url(#kaGlas)" ' +
    'stroke="#6F8796" stroke-opacity="0.6" stroke-width="0.4"/>';
  let pfosten = "";
  for (let px = tx + 5.5; px < tx + b - 2; px += 4) pfosten += "M" + px + "," + (oben + 10) + " V" + (oben + 15.4) + " ";
  s += '<path d="' + pfosten + '" stroke="#6F8796" stroke-opacity="0.7" stroke-width="0.4"/>' +
    '<rect x="' + (tx + b / 2 - 2.8) + '" y="' + (f.boden - 5.6) + '" width="5.6" height="5.6" fill="#3D4F5E"/>' +
    '<rect x="' + (tx + 4) + '" y="' + (oben + 1.6) + '" width="' + (b - 8) + '" height="6.6" rx="1" fill="#1D4F8C"/>' +
    '<text x="' + (tx + b / 2) + '" y="' + (oben + 6.5) + '" text-anchor="middle" font-size="4.8" font-weight="700" ' +
    'letter-spacing="0.3" fill="#ffffff">FLUGHAFEN</text>';
  if (istUmgesetzt(z, "biokraftstoff")) s += tankSvg(tx + b + 4, f.boden);
  return { unten: f.ort.y + f.boden * f.groesse, svg: flughafenRahmen(s) };
}

// Grüner Tank für nachhaltigen Flugkraftstoff mit weißem Blatt. (x, unten) = linke Kante am Boden
function tankSvg(x, unten) {
  return '<rect x="' + x + '" y="' + (unten - 8) + '" width="7" height="8" fill="#3E8E5A"/>' +
    '<rect x="' + (x + 4.4) + '" y="' + (unten - 8) + '" width="2.6" height="8" fill="#000000" opacity="0.16"/>' +
    '<ellipse cx="' + (x + 3.5) + '" cy="' + (unten - 8) + '" rx="3.5" ry="1.3" fill="#6FB386"/>' +
    '<path d="M' + (x + 2) + "," + (unten - 2.4) + " Q" + (x + 2.2) + "," + (unten - 5.6) + " " + (x + 5) + "," + (unten - 6) +
    " Q" + (x + 4.8) + "," + (unten - 2.8) + " " + (x + 2) + "," + (unten - 2.4) + ' Z" fill="#FFFFFF"/>';
}

// Startendes Flugzeug: wartet am Ostende der Bahn, rollt nach Westen, hebt ab und steigt nach links oben; dabei
// wird es größer (näher am Betrachter) und blasser. Mit ausgebautem Flugverkehr startet doppelt so oft eine Maschine.
// Rollen und Steigen in eigenen Einheiten ab dem Startpunkt; der Steigwinkel steht in style.css (ka-abflug).
export function abflugSvg(z) {
  if (!FLUGHAFEN_AKTIV) return "";
  const b = FLUGHAFEN.bahn;
  const start = b.x1 - 6;
  const dauer = istUmgesetzt(z, "flugverkehr") ? 10 : 20;
  return flughafenRahmen('<g transform="translate(' + start + "," + b.y + ')">' +
    '<g class="ka-abflug" style="--rollen:' + (b.x0 + 26 - start) + "px;--steigen-x:" + (b.x0 - 50 - start) +
    "px;--steigen-y:-30px;" + animStil(dauer) + '">' + flugzeugSvg(0, 0, 180, FLUGHAFEN.flugzeug) + "</g></g>");
}
